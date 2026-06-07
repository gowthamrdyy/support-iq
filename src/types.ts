export type SentimentType = 'positive' | 'neutral' | 'negative';
export type PriorityLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type TicketStatus = 'Open' | 'In Progress' | 'Escalated' | 'Resolved';

export interface Message {
  id: string;
  sender: 'user' | 'bot' | 'system';
  text: string;
  timestamp: string;
  sentiment?: SentimentType;
  frustrationScore?: number; // 0 to 100
}

export interface Session {
  id: string;
  startTime: string;
  messages: Message[];
  riskLevel: PriorityLevel;
  ticketId?: string;
  customerName?: string;
  customerEmail?: string;
  lastActive: string;
}

export interface Ticket {
  id: string;
  sessionId: string;
  customerName: string;
  customerEmail: string;
  subject: string;
  status: TicketStatus;
  priority: PriorityLevel;
  createdAt: string;
  updatedAt: string;
  messages: Message[]; // Transcript
  notes?: string;
}

export interface KnowledgeItem {
  id: string;
  category: 'policy' | 'faq' | 'returns' | 'shipping' | 'general' | 'account' | 'payment';
  question: string;
  answer: string;
  keywords: string[];
}

export interface SystemAnalytics {
  totalConversations: number;
  totalTickets: number;
  openTickets: number;
  escalatedTickets: number;
  resolvedTickets: number;
  averageSentimentScore: number; // 0 (negative) to 100 (positive)
  sentimentDistribution: {
    positive: number;
    neutral: number;
    negative: number;
  };
  escalationRate: number; // percentage
  hourlyTraffic: { hour: string; count: number }[];
  categoryDistribution: { category: string; count: number }[];
  resolutionRate: number; // percentage
}
