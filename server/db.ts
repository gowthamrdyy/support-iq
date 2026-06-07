import fs from 'fs';
import path from 'path';
import { Session, Ticket, SystemAnalytics, Message, SentimentType, PriorityLevel } from '../src/types';

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

// Default initial database structure
interface DatabaseStructure {
  sessions: Session[];
  tickets: Ticket[];
  analytics: SystemAnalytics;
}

const defaultDB: DatabaseStructure = {
  sessions: [],
  tickets: [
    {
      id: "SUP-2026-001",
      sessionId: "preload-session-1",
      customerName: "Alex Mercer",
      customerEmail: "alex.mercer@gmail.com",
      subject: "Stuck shipment for order #ORD-88219",
      status: "Escalated",
      priority: "High",
      createdAt: "2026-06-06T10:15:00Z",
      updatedAt: "2026-06-07T11:00:00Z",
      messages: [
        { id: "m1", sender: "user", text: "My shipment has not updated in 5 days! What is going on?", timestamp: "2026-06-06T10:15:00Z", sentiment: "negative", frustrationScore: 80 },
        { id: "m2", sender: "bot", text: "I'm very sorry to hear that. I'm connecting you with an escalation agent to immediately check this shipment tracking error.", timestamp: "2026-06-06T10:15:30Z" }
      ],
      notes: "Customer contacted support regarding shipment stasis. Agent checking with FedEx shipping representative."
    },
    {
      id: "SUP-2026-002",
      sessionId: "preload-session-2",
      customerName: "Eleanor Vance",
      customerEmail: "eleanor.v@yahoo.com",
      subject: "Refund status for returning boots",
      status: "Open",
      priority: "Medium",
      createdAt: "2026-06-07T08:32:00Z",
      updatedAt: "2026-06-07T08:32:00Z",
      messages: [
        { id: "m3", sender: "user", text: "I returned my leather boots last week but haven't seen a refund yet.", timestamp: "2026-06-07T08:32:00Z", sentiment: "neutral", frustrationScore: 40 }
      ],
      notes: "Awaiting inspection of returned item at our primary fulfillment center."
    },
    {
      id: "SUP-2026-003",
      sessionId: "preload-session-3",
      customerName: "Michael Chang",
      customerEmail: "mchang@outlook.com",
      subject: "Cannot complete Affirm finance option",
      status: "Resolved",
      priority: "Low",
      createdAt: "2026-06-05T14:20:00Z",
      updatedAt: "2026-06-06T09:30:00Z",
      messages: [
        { id: "m4", sender: "user", text: "Is Affirm working? My payment failed twice.", timestamp: "2026-06-05T14:20:00Z", sentiment: "negative", frustrationScore: 65 },
        { id: "m5", sender: "bot", text: "Hi Michael, let me help reset your Affirm payment pipeline.", timestamp: "2026-06-05T14:21:00Z" }
      ],
      notes: "Resolved by updating cart state and directing user to Affirm checkout portal directly. Customer verified success."
    }
  ],
  analytics: {
    totalConversations: 12,
    totalTickets: 3,
    openTickets: 1,
    escalatedTickets: 1,
    resolvedTickets: 1,
    averageSentimentScore: 68,
    sentimentDistribution: {
      positive: 4,
      neutral: 5,
      negative: 3
    },
    escalationRate: 25,
    resolutionRate: 33,
    hourlyTraffic: [
      { hour: "08:00 AM", count: 1 },
      { hour: "09:00 AM", count: 3 },
      { hour: "10:00 AM", count: 2 },
      { hour: "11:00 AM", count: 4 },
      { hour: "12:00 PM", count: 2 }
    ],
    categoryDistribution: [
      { category: "returns", count: 4 },
      { category: "shipping", count: 3 },
      { category: "payment", count: 3 },
      { category: "account", count: 2 }
    ]
  }
};

class DBManager {
  private cache: DatabaseStructure;

  constructor() {
    this.cache = this.load();
  }

  private ensureDirExists() {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  private load(): DatabaseStructure {
    try {
      this.ensureDirExists();
      if (!fs.existsSync(DB_PATH)) {
        fs.writeFileSync(DB_PATH, JSON.stringify(defaultDB, null, 2), 'utf-8');
        return defaultDB;
      }
      const dataStr = fs.readFileSync(DB_PATH, 'utf-8');
      return JSON.parse(dataStr);
    } catch (err) {
      console.error("Error loading mock DB: Use internal cache fallback", err);
      return defaultDB;
    }
  }

  private save() {
    try {
      this.ensureDirExists();
      fs.writeFileSync(DB_PATH, JSON.stringify(this.cache, null, 2), 'utf-8');
    } catch (err) {
      console.error("Error saving mock DB", err);
    }
  }

  public getSessions(): Session[] {
    return this.cache.sessions;
  }

  public getSession(id: string): Session | undefined {
    return this.cache.sessions.find(s => s.id === id);
  }

  public saveSession(session: Session) {
    const idx = this.cache.sessions.findIndex(s => s.id === session.id);
    if (idx >= 0) {
      this.cache.sessions[idx] = session;
    } else {
      this.cache.sessions.push(session);
    }
    this.recalculateAnalytics();
    this.save();
  }

  public getTickets(): Ticket[] {
    return this.cache.tickets;
  }

  public saveTicket(ticket: Ticket) {
    const idx = this.cache.tickets.findIndex(t => t.id === ticket.id);
    if (idx >= 0) {
      this.cache.tickets[idx] = { ...this.cache.tickets[idx], ...ticket, updatedAt: new Date().toISOString() };
    } else {
      this.cache.tickets.push(ticket);
    }
    this.recalculateAnalytics();
    this.save();
  }

  public getAnalytics(): SystemAnalytics {
    return this.cache.analytics;
  }

  public recalculateAnalytics() {
    const sessions = this.cache.sessions;
    const tickets = this.cache.tickets;

    const totalConversations = 12 + sessions.length;
    const totalTickets = tickets.length;
    
    const openTickets = tickets.filter(t => t.status === 'Open').length;
    const escalatedTickets = tickets.filter(t => t.status === 'Escalated').length;
    const resolvedTickets = tickets.filter(t => t.status === 'Resolved').length;

    // Collate sentiment distributions
    let positive = 4;
    let neutral = 5;
    let negative = 3;
    let totalScoreSum = 68 * 12; // Preload score sum

    let sentimentMessageCount = 12;

    sessions.forEach(s => {
      s.messages.forEach(m => {
        if (m.sender === 'user' && m.sentiment) {
          if (m.sentiment === 'positive') {
            positive++;
            totalScoreSum += 95;
          } else if (m.sentiment === 'neutral') {
            neutral++;
            totalScoreSum += 60;
          } else if (m.sentiment === 'negative') {
            negative++;
            totalScoreSum += 20;
          }
          sentimentMessageCount++;
        }
      });
    });

    const averageSentimentScore = sentimentMessageCount > 0 
      ? Math.round(totalScoreSum / sentimentMessageCount) 
      : 70;

    const escalationRate = totalConversations > 0 
      ? Math.round((tickets.filter(t => t.status === 'Escalated').length / totalConversations) * 100) 
      : 15;

    const resolutionRate = totalTickets > 0 
      ? Math.round((resolvedTickets / totalTickets) * 100) 
      : 100;

    // Hourly tracking simulation: adjust count based on actual sessions in the hour
    const hourlyTraffic = [...defaultDB.analytics.hourlyTraffic];
    const currentHourStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    // Strip minutes for bucket matching
    const bucket = currentHourStr.substring(0, 2) + ":00 " + currentHourStr.slice(-2);
    const existingBucket = hourlyTraffic.find(h => h.hour === bucket);
    if (existingBucket) {
      existingBucket.count += sessions.length;
    } else {
      hourlyTraffic.push({ hour: bucket, count: sessions.length || 1 });
    }

    this.cache.analytics = {
      totalConversations,
      totalTickets,
      openTickets,
      escalatedTickets,
      resolvedTickets,
      averageSentimentScore,
      sentimentDistribution: { positive, neutral, negative },
      escalationRate,
      resolutionRate,
      hourlyTraffic,
      categoryDistribution: [...defaultDB.analytics.categoryDistribution]
    };
  }
}

export const db = new DBManager();
