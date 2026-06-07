import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Bot, User, Send, ArrowLeft, RefreshCw, AlertTriangle, 
  HelpCircle, UserCheck, Mail, ShieldAlert, Sparkles, Smile, Meh, Frown
} from "lucide-react";
import { Message, Session } from "../types";
import { knowledgeBase } from "../data/knowledgeBase";

interface ChatInterfaceProps {
  onBack: () => void;
}

export default function ChatInterface({ onBack }: ChatInterfaceProps) {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);
  
  const [sessionId] = useState(() => `session-${Date.now()}`);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionState, setSessionState] = useState<Session | null>(null);

  // Suggested quick prompts/questions
  const suggestedQuestions = [
    { label: "Check Return Policy", text: "What is your return policy?" },
    { label: "Damaged Product", text: "I received a damaged package. This service is terrible, please fix." },
    { label: "Standard Shipping Rates", text: "What are your shipping rates and timelines?" },
    { label: "Payment Failed", text: "My card was declined. Why is my billing zip failing?" },
    { label: "Request Human", text: "Please connect me with a human representative." }
  ];

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim()) return;
    setIsRegistered(true);
    
    // Inject warm welcome message
    setMessages([
      {
        id: "sys-welcome",
        sender: "bot",
        text: `Hello **${customerName}**! I am your intelligent Flowzint Assistant.

I can answer questions regarding returns, refunds, international shipping, payments, and account services directly from our verified knowledge documents. 

How can I assist you with your purchase today?`,
        timestamp: new Date().toISOString()
      }
    ]);
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;
    
    // Add user message to state immediately
    const userMessageTemp: Message = {
      id: `temp-usr-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMessageTemp]);
    setInputText("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          message: textToSend,
          customerName,
          customerEmail
        })
      });

      if (!response.ok) throw new Error("API Failure");
      const data = await response.json();

      // Update full message sync with correct analytics
      setMessages(data.session.messages);
      setSessionState(data.session);

    } catch (err) {
      console.error(err);
      // Fallback response inside ui
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "bot",
          text: "⚠️ **System Communication Interrupted**: We encountered a secure communication error. Re-enabling your secure support channel now.",
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Render correct sentiment icon
  const getSentimentBadge = (sentiment?: string, score?: number) => {
    if (!sentiment) return null;
    let icon = <Smile className="w-3.5 h-3.5 text-emerald-500 animate-bounce" />;
    let color = "bg-emerald-50 text-emerald-700 border border-emerald-150";
    let label = "Satisfied";

    if (sentiment === "neutral") {
      icon = <Meh className="w-3.5 h-3.5 text-blue-500" />;
      color = "bg-blue-50 text-blue-700 border border-blue-150";
      label = "Neutral";
    } else if (sentiment === "negative") {
      icon = <Frown className="w-3.5 h-3.5 text-red-500 animate-pulse" />;
      color = "bg-red-50 text-red-700 border border-red-150";
      label = `Frustrated (${score || 0}%)`;
    }

    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${color}`}>
        {icon}
        {label}
      </span>
    );
  };

  const getPriorityColor = (level: string) => {
    switch (level) {
      case "Critical": return "bg-red-500 text-white";
      case "High": return "bg-orange-500 text-white";
      case "Medium": return "bg-blue-500 text-white";
      default: return "bg-slate-400 text-white";
    }
  };

  return (
    <div id="chat-interface-root" className="max-w-4xl mx-auto py-4 px-4 h-[calc(100vh-100px)] flex flex-col">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-4 bg-slate-50/50 p-2 rounded-xl">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Workspace
        </button>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
          <span className="text-xs font-mono font-medium text-slate-500 uppercase">FLOWZINT LIVE ENGINE</span>
        </div>
      </div>

      {!isRegistered ? (
        /* CRM Secure Registration */
        <motion.div 
          className="bg-white p-8 rounded-2xl border border-slate-200 shadow-ambient max-w-md mx-auto my-auto w-full"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex justify-center mb-6">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100">
              <Bot className="w-6 h-6" />
            </div>
          </div>
          
          <h2 className="text-xl font-bold text-center font-display text-slate-900 mb-2">Identify Customer Session</h2>
          <p className="text-xs text-center text-slate-500 mb-6">Register user metadata to tie sentiment reports to CRM tickets and retrieve customer records.</p>
          
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" /> Customer Name
              </label>
              <input
                required
                type="text"
                placeholder="e.g. Rachel Green"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 font-sans text-sm shadow-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" /> Customer Email
              </label>
              <input
                required
                type="email"
                placeholder="e.g. rachel@fashionhub.com"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 font-sans text-sm shadow-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl font-semibold bg-blue-600 hover:bg-blue-700 text-white text-sm transition-all shadow-sm cursor-pointer"
            >
              Initialize Flowzint Support Session
            </button>
          </form>
        </motion.div>
      ) : (
        /* Active Chat Workspace */
        <div className="flex-1 flex flex-col md:flex-row gap-4 overflow-hidden">
          {/* Chat Panel */}
          <div className="flex-1 flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            {/* Conversation Messages Display */}
            <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
              {messages.map((msg) => {
                if (msg.sender === "system") {
                  return (
                    <div key={msg.id} className="flex justify-center my-2 select-none">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full font-mono text-[10px] uppercase font-bold shadow-sm">
                        <ShieldAlert className="w-3.5 h-3.5" /> {msg.text}
                      </span>
                    </div>
                  );
                }

                const isBot = msg.sender === "bot";
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 max-w-[85%] ${isBot ? "mr-auto" : "ml-auto flex-row-reverse"}`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center border font-semibold select-none ${
                      isBot 
                        ? "bg-slate-50 border-slate-200 text-blue-600" 
                        : "bg-blue-600 border-blue-500 text-white"
                    }`}>
                      {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                    </div>

                    <div className="space-y-1">
                      {/* Name Header & Stats */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-bold text-slate-500 font-mono">
                          {isBot ? "Flowzint AI" : customerName}
                        </span>
                        {/* Sentiment reporting */}
                        {!isBot && getSentimentBadge(msg.sentiment, msg.frustrationScore)}
                      </div>

                      {/* Content Bubble */}
                      <div className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                        isBot 
                          ? "bg-slate-50 text-slate-800 rounded-tl-none border border-slate-100" 
                          : "bg-blue-50 text-blue-900 rounded-tr-none border border-blue-100 font-medium"
                      }`}>
                        {/* Render simple simulation of formatted lists / bolding */}
                        <div className="whitespace-pre-wrap select-text">
                          {msg.text}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex gap-3 max-w-[70%] mr-auto">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 text-blue-600 flex items-center justify-center">
                    <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
                  </div>
                  <div className="p-3 bg-slate-50 border border-slate-100 rounded-2xl rounded-tl-none flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
                    <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]" />
                    <span className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.4s]" />
                    <span className="text-xs text-slate-400 font-mono ml-2">Analyzing CRM data...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggested Shortcuts */}
            <div className="p-3 bg-slate-50/50 border-t border-slate-100 overflow-x-auto whitespace-nowrap flex gap-2 select-none">
              {suggestedQuestions.map((q, idx) => (
                <button
                  key={idx}
                  disabled={isLoading}
                  onClick={() => handleSendMessage(q.text)}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-xs font-medium text-slate-600 hover:text-blue-600 transition-colors shadow-sm inline-flex items-center gap-1 cursor-pointer flex-shrink-0"
                >
                  <Sparkles className="w-3 h-3 text-amber-500" /> {q.label}
                </button>
              ))}
            </div>

            {/* Input form */}
            <div className="p-4 border-t border-slate-150 bg-white">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ask Flowzint Support about returns, failed payments, reset options..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage(inputText)}
                  disabled={isLoading}
                  className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 text-sm shadow-inner"
                />
                <button
                  onClick={() => handleSendMessage(inputText)}
                  disabled={isLoading || !inputText.trim()}
                  className="px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center transition-all shadow-md hover:-translate-y-0.5 cursor-pointer disabled:bg-slate-300 disabled:translate-y-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Side Info Panel / Live Escalation Report */}
          <div className="w-full md:w-64 space-y-4">
            {/* Session Monitor card */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h4 className="text-xs font-bold font-mono text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <HelpCircle className="w-3.5 h-3.5" /> Customer Identity
              </h4>
              <div className="space-y-2">
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Name</div>
                  <div className="text-sm font-semibold text-slate-800">{customerName}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Email Address</div>
                  <div className="text-xs font-mono font-medium text-slate-600 overflow-ellipsis overflow-hidden">{customerEmail}</div>
                </div>
              </div>
            </div>

            {/* Live AI Analytics feedback */}
            {sessionState ? (
              <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-sm space-y-4">
                <h4 className="text-[10px] font-bold font-mono text-indigo-400 tracking-wider flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5 animate-pulse" /> LIVE COGNITIVE INSIGHT
                </h4>
                
                <div className="space-y-3">
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase">Active Risk Priority</div>
                    <span className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-mono font-bold mt-1 shadow-sm ${getPriorityColor(sessionState.riskLevel)}`}>
                      {sessionState.riskLevel}
                    </span>
                  </div>

                  <div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase">SCRM Ticket Association</div>
                    <div className="text-xs font-mono font-semibold mt-1">
                      {sessionState.ticketId ? (
                        <span className="text-amber-400 font-bold flex items-center gap-1 border border-dashed border-amber-500/40 p-1.5 rounded bg-slate-950">
                          <AlertTriangle className="w-3.5 h-3.5 animate-bounce" /> {sessionState.ticketId}
                        </span>
                      ) : (
                        <span className="text-emerald-400 font-semibold">Pre-Escalation Clear Mode</span>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 leading-relaxed">
                    Emotion-aware filters continuously grade distress. If the thread transitions to Negative Sentiment, a priority SLA ticket triggers automatically.
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 p-5 rounded-2xl border border-dashed border-slate-300 text-center text-slate-500 text-xs">
                Awaiting first customer message to report cognitive risk scores...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
