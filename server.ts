import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { db } from "./server/db";
import { getIntelligentSupportResponse } from "./server/ai";
import { Message, Session, Ticket, TicketStatus, PriorityLevel, SentimentType } from "./src/types";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for body parsing
  app.use(express.json());

  // ==========================================
  // API ENDPOINTS
  // ==========================================

  // GET /api/health
  app.get("/api/health", (req, res) => {
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      service: "Flowzint SupportIQ Backend"
    });
  });

  // GET /api/analytics
  app.get("/api/analytics", (req, res) => {
    try {
      db.recalculateAnalytics();
      const analytics = db.getAnalytics();
      res.json(analytics);
    } catch (err) {
      console.error("Analytics fetch error:", err);
      res.status(500).json({ error: "Failed to recalculate analytics stats." });
    }
  });

  // GET /api/tickets
  app.get("/api/tickets", (req, res) => {
    try {
      const tickets = db.getTickets();
      // Sort newest and highest priority first
      const sorted = [...tickets].sort((a, b) => {
        const priorityScore: Record<PriorityLevel, number> = { Critical: 4, High: 3, Medium: 2, Low: 1 };
        const statusScore: Record<TicketStatus, number> = { "Escalated": 4, "Open": 3, "In Progress": 2, "Resolved": 1 };
        
        if (statusScore[a.status] !== statusScore[b.status]) {
          return statusScore[b.status] - statusScore[a.status];
        }
        if (priorityScore[a.priority] !== priorityScore[b.priority]) {
          return priorityScore[b.priority] - priorityScore[a.priority];
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      res.json(sorted);
    } catch (err) {
      res.status(500).json({ error: "Failed to retrieve tickets." });
    }
  });

  // POST /api/tickets
  app.post("/api/tickets", (req, res) => {
    try {
      const { customerName, customerEmail, subject, priority, sessionId, initialTranscript } = req.body;
      
      if (!customerName || !customerEmail || !subject) {
        return res.status(400).json({ error: "Missing required fields (customerName, customerEmail, subject)." });
      }

      const tickets = db.getTickets();
      const nextNum = Math.max(...tickets.map(t => {
        const match = t.id.match(/SUP-2026-(\d+)/);
        return match ? parseInt(match[1]) : 1;
      }), 0) + 1;
      const ticketId = `SUP-2026-${nextNum.toString().padStart(3, '0')}`;

      const newTicket: Ticket = {
        id: ticketId,
        sessionId: sessionId || `session-${Date.now()}`,
        customerName,
        customerEmail,
        subject,
        status: "Open",
        priority: priority || "Medium",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: initialTranscript || [],
        notes: "Created manually by support team."
      };

      db.saveTicket(newTicket);
      res.status(201).json(newTicket);
    } catch (err) {
      res.status(500).json({ error: "Failed to manually create support ticket." });
    }
  });

  // POST /api/tickets/:id
  app.post("/api/tickets/:id", (req, res) => {
    try {
      const { id } = req.params;
      const { status, priority, notes } = req.body;
      
      const tickets = db.getTickets();
      const ticket = tickets.find(t => t.id === id);

      if (!ticket) {
        return res.status(404).json({ error: `Ticket ${id} not found.` });
      }

      if (status) ticket.status = status as TicketStatus;
      if (priority) ticket.priority = priority as PriorityLevel;
      if (notes !== undefined) ticket.notes = notes;
      ticket.updatedAt = new Date().toISOString();

      db.saveTicket(ticket);
      res.json(ticket);
    } catch (err) {
      res.status(500).json({ error: "Failed to update ticket status." });
    }
  });

  // POST /api/chat
  app.post("/api/chat", async (req, res) => {
    try {
      const { sessionId, message, customerName, customerEmail } = req.body;

      if (!message) {
        return res.status(400).json({ error: "Message input is required." });
      }

      const actualSessionId = sessionId || `session-${Date.now()}`;
      let session = db.getSession(actualSessionId);

      // Create new session if none exists
      if (!session) {
        session = {
          id: actualSessionId,
          startTime: new Date().toISOString(),
          messages: [],
          riskLevel: "Low",
          customerName: customerName || "An anonymous buyer",
          customerEmail: customerEmail || "buyer@shop.com",
          lastActive: new Date().toISOString()
        };
      } else {
        if (customerName) session.customerName = customerName;
        if (customerEmail) session.customerEmail = customerEmail;
        session.lastActive = new Date().toISOString();
      }

      // Add user message to history
      const userMsg: Message = {
        id: `user-${Date.now()}`,
        sender: "user",
        text: message,
        timestamp: new Date().toISOString()
      };
      session.messages.push(userMsg);

      // Analyze and respond via server-side Gemini RAG + Sentiment Engine
      const aiResponse = await getIntelligentSupportResponse(
        session.messages.slice(0, -1), // historical messages
        message, // the new prompt
        { name: session.customerName, email: session.customerEmail }
      );

      // Save analyzed attributes on user message in history for visualization
      userMsg.sentiment = aiResponse.sentiment;
      userMsg.frustrationScore = aiResponse.frustrationScore;

      // Create bot response
      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: aiResponse.answer,
        timestamp: new Date().toISOString(),
        sentiment: "positive", // Support bot maintains warm sentiment
        frustrationScore: 0
      };

      // Handle Priority Matrix calculation based on frustration trends
      // If frustration >= 76: 'Critical'
      // If frustration >= 56: 'High'
      // If frustration >= 26: 'Medium'
      // Else: 'Low'
      let derivedPriority: PriorityLevel = "Low";
      if (aiResponse.frustrationScore >= 76) {
        derivedPriority = "Critical";
      } else if (aiResponse.frustrationScore >= 56) {
        derivedPriority = "High";
      } else if (aiResponse.frustrationScore >= 26) {
        derivedPriority = "Medium";
      }
      session.riskLevel = derivedPriority;

      // Smart automatic escalation trigger
      let generatedTicketId = session.ticketId;
      let newlyEscalated = false;

      if ((aiResponse.escalated || derivedPriority === "Critical" || derivedPriority === "High") && !generatedTicketId) {
        // Automatically create a support ticket in background!
        const tickets = db.getTickets();
        const nextNum = Math.max(...tickets.map(t => {
          const match = t.id.match(/SUP-2026-(\d+)/);
          return match ? parseInt(match[1]) : 1;
        }), 0) + 1;
        generatedTicketId = `SUP-2026-${nextNum.toString().padStart(3, '0')}`;
        newlyEscalated = true;

        const newTicket: Ticket = {
          id: generatedTicketId,
          sessionId: session.id,
          customerName: session.customerName,
          customerEmail: session.customerEmail,
          subject: `Automated AI Escalation: ${message.substring(0, 40)}${message.length > 40 ? '...' : ''}`,
          status: "Escalated",
          priority: derivedPriority,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          messages: [...session.messages, botMsg],
          notes: `Created automatically by Flowzint Support's Smart Escalation Engine. User frustration score reached ${aiResponse.frustrationScore} (${derivedPriority} level).`
        };

        db.saveTicket(newTicket);
        session.ticketId = generatedTicketId;

        // Inject automated system statement in chat history
        const sysMsg: Message = {
          id: `sys-${Date.now()}`,
          sender: "system",
          text: `Flowzint system: Critical priority detected. Conversation escalated automatically. Ticket ${generatedTicketId} created.`,
          timestamp: new Date().toISOString()
        };
        session.messages.push(sysMsg);

        // Update bot response to reassure is escalated
        botMsg.text += `\n\n💡 **Smart Escalation System**: *Your inquiry has been automatically escalated. Standard Ticket **${generatedTicketId}** (${derivedPriority} priority) has been successfully created. One of our support managers will contact you at ${session.customerEmail} very shortly.*`;
      } else if (generatedTicketId) {
        // If ticket already exists, append transcripts to let agents track live messages in real time!
        const existingTicket = db.getTickets().find(t => t.id === generatedTicketId);
        if (existingTicket) {
          existingTicket.messages.push(userMsg, botMsg);
          existingTicket.priority = derivedPriority; // Adapt based on current sentiment
          existingTicket.updatedAt = new Date().toISOString();
          db.saveTicket(existingTicket);
        }
      }

      // Append bot response to session
      session.messages.push(botMsg);

      // Save session state
      db.saveSession(session);

      res.json({
        sessionId: session.id,
        replyMessage: botMsg.text,
        ticketId: generatedTicketId,
        sentiment: aiResponse.sentiment,
        frustrationScore: aiResponse.frustrationScore,
        escalated: newlyEscalated || !!session.ticketId,
        status: session.riskLevel,
        session
      });

    } catch (err) {
      console.error("Chat routing error:", err);
      res.status(500).json({ error: "Internal chatbot logic error." });
    }
  });

  // ==========================================
  // VITE OR STATIC FILE HOSTING
  // ==========================================

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Flowzint SupportIQ Server live at http://0.0.0.0:${PORT}`);
  });
}

startServer();
