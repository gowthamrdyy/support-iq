import { useEffect, useState } from "react";
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, AreaChart, Area, CartesianGrid, Legend 
} from "recharts";
import { 
  TrendingUp, Layers, CheckCircle2, Ticket, Users, AlertCircle, 
  Percent, ArrowRight, ShieldAlert, Sparkles, AlertTriangle
} from "lucide-react";
import { SystemAnalytics } from "../types";

const COLORS = ["#10b981", "#3b82f6", "#ef4444"]; // Positive, Neutral, Negative

interface AdminDashboardProps {
  onGoToTickets: () => void;
}

export default function AdminDashboard({ onGoToTickets }: AdminDashboardProps) {
  const [data, setData] = useState<SystemAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/analytics");
        if (!res.ok) throw new Error("Could not pull engine KPI stats.");
        const json = await res.json();
        setData(json);
      } catch (err: any) {
        setError(err.message || "Unknown analytics error.");
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <div className="w-8 h-8 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin" />
        <span className="text-slate-500 font-mono text-xs">Recalculating RAG and ticket state models...</span>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-md mx-auto my-10 p-6 bg-red-50 text-red-800 rounded-2xl border border-red-150 shadow-sm text-center">
        <ShieldAlert className="w-10 h-10 text-red-600 mx-auto mb-3" />
        <h3 className="font-bold mb-1">Failed to Load Metrics Engine</h3>
        <p className="text-xs text-red-700 leading-relaxed">{error || "Ensure secure network setup."}</p>
      </div>
    );
  }

  // Prep Recharts-compatible arrays
  const pieSentimentData = [
    { name: "Positive Sentiment", value: data.sentimentDistribution.positive },
    { name: "Neutral Sentiment", value: data.sentimentDistribution.neutral },
    { name: "Negative/Escalated", value: data.sentimentDistribution.negative }
  ];

  return (
    <div id="admin-dashboard-root" className="space-y-8 max-w-6xl mx-auto py-6 px-4">
      {/* Page Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold font-display text-slate-950 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-blue-600" /> Operational Metrics Center
          </h2>
          <p className="text-slate-500 text-xs mt-1">Real-time stats tracking RAG resolution accuracy, sentiment distributions, and automatic escalations.</p>
        </div>
        <button
          onClick={onGoToTickets}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white hover:shadow text-xs font-semibold rounded-xl transition-all cursor-pointer overflow-hidden self-start sm:self-auto"
        >
          Manage Escalated Tickets <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Grid of Key Performance Indicators (KPIs) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* KPI 1 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-250 shadow-sm flex flex-col justify-between relative overflow-hidden group hover:border-blue-400 transition-colors">
          <div className="absolute right-3 top-3 opacity-10 select-none text-slate-800 pointer-events-none">
            <Users className="w-14 h-14" />
          </div>
          <div>
            <span className="text-[10px] font-bold font-mono text-slate-400 uppercase tracking-widest block mb-1">Total Conversations</span>
            <div className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight font-display">{data.totalConversations}</div>
          </div>
          <div className="text-[10px] text-emerald-600 font-semibold font-mono flex items-center gap-1 mt-3">
            <Sparkles className="w-3 h-3" /> Live tracking synchronized
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-250 shadow-sm flex flex-col justify-between relative overflow-hidden group hover:border-red-400 transition-colors">
          <div className="absolute right-3 top-3 opacity-10 select-none text-slate-800 pointer-events-none">
            <AlertCircle className="w-14 h-14" />
          </div>
          <div>
            <span className="text-[10px] font-bold font-mono text-slate-400 uppercase tracking-widest block mb-1">Active Tickets</span>
            <div className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight font-display">{data.totalTickets}</div>
          </div>
          <div className="text-[10px] text-red-600 font-semibold font-mono flex items-center gap-1 mt-3">
            <AlertTriangle className="w-3.5 h-3.5" /> {data.escalatedTickets} high priority
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-250 shadow-sm flex flex-col justify-between relative overflow-hidden group hover:border-emerald-400 transition-colors">
          <div className="absolute right-3 top-3 opacity-10 select-none text-slate-800 pointer-events-none">
            <Percent className="w-14 h-14" />
          </div>
          <div>
            <span className="text-[10px] font-bold font-mono text-slate-400 uppercase tracking-widest block mb-1">Escalation Rate</span>
            <div className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight font-display">{data.escalationRate}%</div>
          </div>
          <div className="text-[10px] text-slate-500 font-semibold font-mono mt-3">
            Standard limit is &lt;30%
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-white p-5 rounded-2xl border border-slate-250 shadow-sm flex flex-col justify-between relative overflow-hidden group hover:border-indigo-400 transition-colors">
          <div className="absolute right-3 top-3 opacity-10 select-none text-slate-800 pointer-events-none">
            <CheckCircle2 className="w-14 h-14" />
          </div>
          <div>
            <span className="text-[10px] font-bold font-mono text-slate-400 uppercase tracking-widest block mb-1">Average Sentiment</span>
            <div className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight font-display">{data.averageSentimentScore}/100</div>
          </div>
          <div className="text-[10px] font-mono text-indigo-600 font-semibold mt-3">
            Stable consumer relations
          </div>
        </div>
      </div>

      {/* Main Charts Area */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Hourly Volume Area chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-850 font-display mb-1 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-blue-500" /> Active System Traffic Volume
            </h3>
            <p className="text-slate-400 text-[10px] mb-4">Hourly conversation counts submitted to Gemini cognitive engines.</p>
          </div>
          
          <div className="h-64 mt-4 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.hourlyTraffic}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="hour" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1e293b", borderRadius: "8px", border: "none", color: "#fff" }}
                  labelStyle={{ fontWeight: "bold", fontSize: 11, fontFamily: "monospace" }}
                  itemStyle={{ fontSize: 11, color: "#93c5fd" }}
                />
                <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCount)" name="Chats Started" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sentiment Pie distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-850 font-display mb-1 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-emerald-500" /> Consumer Sentiment Ratios
            </h3>
            <p className="text-slate-400 text-[10px] mb-4">Proportions extracted dynamically during runtime message parsing.</p>
          </div>

          <div className="h-48 flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieSentimentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieSentimentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: "#1e293b", borderRadius: "8px", border: "none", color: "#fff" }}
                  itemStyle={{ fontSize: 11 }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Value display inside ring */}
            <div className="absolute flex flex-col items-center">
              <span className="text-2xl font-extrabold text-slate-900 tracking-tight font-display">{data.averageSentimentScore}%</span>
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Avg Happy</span>
            </div>
          </div>

          {/* Color Legend Custom */}
          <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono mt-4 pt-4 border-t border-slate-100">
            <div>
              <div className="w-2.5 h-2.5 rounded bg-emerald-500 mx-auto mb-1" />
              <div className="font-semibold text-slate-700">Positive: {data.sentimentDistribution.positive}</div>
            </div>
            <div>
              <div className="w-2.5 h-2.5 rounded bg-blue-500 mx-auto mb-1" />
              <div className="font-semibold text-slate-700">Neutral: {data.sentimentDistribution.neutral}</div>
            </div>
            <div>
              <div className="w-2.5 h-2.5 rounded bg-red-500 mx-auto mb-1" />
              <div className="font-semibold text-slate-700">Frustrated: {data.sentimentDistribution.negative}</div>
            </div>
          </div>
        </div>

      </div>

      {/* SLA Triage & Auto-ticket pipeline visualization */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-ambient">
        <h3 className="text-sm font-bold font-display text-blue-400 mb-2 flex items-center gap-1.5">
          <Ticket className="w-4 h-4" /> Smart Escalation SLA Overview
        </h3>
        <p className="text-xs text-slate-400 mb-6 leading-relaxed">
          Customer support agents are notified the second a customer exhibits elevated frustration or requests immediate transfer. The automated emotion tracking upgrades the ticket category instantly.
        </p>

        <div className="grid sm:grid-cols-4 gap-4 font-mono text-[11px] text-center">
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-slate-400 font-bold uppercase mb-1">LOW RISK</div>
            <div className="text-white text-lg font-bold">0% - 25%</div>
            <div className="text-[10px] text-emerald-400 mt-1">Automatic Bot Handle</div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-slate-400 font-bold uppercase mb-1">MEDIUM RISK</div>
            <div className="text-white text-lg font-bold">26% - 55%</div>
            <div className="text-[10px] text-blue-400 mt-1">Active Sentiment Flags</div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-slate-400 font-bold uppercase mb-1">HIGH RISK</div>
            <div className="text-white text-lg font-bold">56% - 75%</div>
            <div className="text-[10px] text-orange-400 mt-1">Proactive Ticket Created</div>
          </div>
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="text-slate-400 font-bold uppercase mb-1">CRITICAL RISK</div>
            <div className="text-white text-lg font-bold">76% - 100%</div>
            <div className="text-[10px] text-red-400 mt-1">SLA Level 1 Intervention</div>
          </div>
        </div>
      </div>
    </div>
  );
}
