import React, { useState, useEffect } from "react";
import { 
  Ticket, User, ShieldAlert, ArrowLeft, RefreshCw, Layers, Sparkles, Filter, 
  MessageSquare, CircleDot, AlertCircle, PhoneCall, CheckSquare, Save, X
} from "lucide-react";
import { Ticket as TicketType, TicketStatus, PriorityLevel } from "../types";

export default function TicketManagement() {
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Selected single ticket to view/update in detail (CRM Sidebar)
  const [selectedTicket, setSelectedTicket] = useState<TicketType | null>(null);
  
  // Edit variables
  const [editStatus, setEditStatus] = useState<TicketStatus>("Open");
  const [editPriority, setEditPriority] = useState<PriorityLevel>("Medium");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);

  // Filter state
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/tickets");
      if (!res.ok) throw new Error("Could not download support tickets.");
      const data = await res.json();
      setTickets(data);
    } catch (err: any) {
      setError(err.message || "Failed to load tickets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleSelectTicket = (t: TicketType) => {
    setSelectedTicket(t);
    setEditStatus(t.status);
    setEditPriority(t.priority);
    setEditNotes(t.notes || "");
  };

  // Perform ticket preservation and update
  const handleUpdateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/tickets/${selectedTicket.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          priority: editPriority,
          notes: editNotes
        })
      });

      if (!res.ok) throw new Error("Could not preserve ticket metadata.");
      const updated = await res.json();

      // Refresh list
      setTickets(prev => prev.map(t => t.id === updated.id ? updated : t));
      setSelectedTicket(updated);
      
      // Flash temporary feedback
      alert(`Ticket ${updated.id} successfully updated!`);
    } catch (err: any) {
      alert(`Error saving updates: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  // Convert ticket list inside filters
  const filteredTickets = tickets.filter(t => {
    const passStatus = statusFilter === "all" || t.status === statusFilter;
    const passPriority = priorityFilter === "all" || t.priority === priorityFilter;
    return passStatus && passPriority;
  });

  const getPriorityBadgeClass = (p: PriorityLevel) => {
    switch (p) {
      case "Critical": return "bg-red-100 text-red-800 border-red-200";
      case "High": return "bg-orange-100 text-orange-850 border-orange-200";
      case "Medium": return "bg-blue-100 text-blue-800 border-blue-200";
      default: return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const getStatusBadgeClass = (s: TicketStatus) => {
    switch (s) {
      case "Escalated": return "bg-amber-100 text-amber-900 border-amber-300";
      case "Resolved": return "bg-emerald-100 text-emerald-800 border-emerald-250";
      case "In Progress": return "bg-indigo-100 text-indigo-850 border-indigo-250";
      default: return "bg-slate-100 text-slate-700 border-slate-250";
    }
  };

  return (
    <div id="tickets-management-root" className="max-w-6xl mx-auto py-6 px-4 space-y-6">
      {/* Triage Overview Title */}
      <div>
        <h2 className="text-2xl font-extrabold font-display text-slate-900 flex items-center gap-2">
          <Layers className="w-6 h-6 text-indigo-600" /> Active RAG Escalation Queue
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Review escalated client logs, sentiment flags, and resolve order or checkout exceptions.
        </p>
      </div>

      {/* Grid of Work area */}
      <div className="grid lg:grid-cols-3 gap-6 items-start">
        
        {/* Ticket List Section */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Quick Filters */}
          <div className="bg-white p-4 rounded-xl border border-slate-300/60 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-slate-700 text-xs font-bold font-mono">
              <Filter className="w-4 h-4 text-slate-400" /> FILTER QUEUE:
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 font-mono text-[11px] focus:outline-none"
              >
                <option value="all">ANY STATUS</option>
                <option value="Open">OPEN</option>
                <option value="In Progress">IN PROGRESS</option>
                <option value="Escalated">ESCALATED</option>
                <option value="Resolved">RESOLVED</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 font-mono text-[11px] focus:outline-none"
              >
                <option value="all">ANY PRIORITY</option>
                <option value="Critical">CRITICAL</option>
                <option value="High">HIGH</option>
                <option value="Medium">MEDIUM</option>
                <option value="Low">LOW</option>
              </select>

              <button
                onClick={fetchTickets}
                className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 cursor-pointer"
                title="Refresh Table"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Ticket Cards Grid List */}
          {loading ? (
            <div className="text-center py-10 bg-white rounded-xl border border-slate-150 p-6">
              <RefreshCw className="w-6 h-6 animate-spin text-indigo-600 mx-auto mb-2" />
              <div className="text-xs font-mono text-slate-500">Querying real-time database state...</div>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300 p-8">
              <CircleDot className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <h4 className="font-bold text-slate-800 text-sm">Escalation Queue Clear!</h4>
              <p className="text-slate-500 text-xs mt-1">No active unresolved tickets match your filter criteria.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTickets.map(t => {
                const isSelected = selectedTicket?.id === t.id;
                return (
                  <div
                    key={t.id}
                    onClick={() => handleSelectTicket(t)}
                    className={`bg-white p-5 rounded-xl border transition-all cursor-pointer select-none text-left ${
                      isSelected 
                        ? "border-indigo-600 ring-1 ring-indigo-600/30 shadow-md" 
                        : "border-slate-200 hover:border-slate-350 hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-400">TICKET REF {t.id}</span>
                        <h4 className="font-bold text-sm text-slate-900 tracking-tight">{t.subject}</h4>
                      </div>
                      
                      <div className="flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${getPriorityBadgeClass(t.priority)}`}>
                          {t.priority}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${getStatusBadgeClass(t.status)}`}>
                          {t.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 pt-3 border-t border-slate-100 justify-between">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-semibold text-slate-700">{t.customerName}</span>
                        <span className="text-slate-400 font-mono text-[10px]">({t.customerEmail})</span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        Received: {new Date(t.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Detailed Single Ticket Drawer Details */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-ambient overflow-hidden">
          {selectedTicket ? (
            <div className="p-6 space-y-6">
              {/* Drawer header */}
              <div className="flex items-start justify-between pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[10px] font-bold font-mono text-indigo-600 uppercase">Interactive Log Inspector</span>
                  <h3 className="font-extrabold text-lg text-slate-900 tracking-tight mt-1">Ticket {selectedTicket.id}</h3>
                </div>
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="p-1 hover:bg-slate-150 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* CRM Live Metadata and Action Form */}
              <form onSubmit={handleUpdateTicket} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-400 mb-1.5">Update Status SLA</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as TicketStatus)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Escalated">Escalated</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-400 mb-1.5">Assign Escalation Priority</label>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as PriorityLevel)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase text-slate-400 mb-1.5">Internal Resolution Notes</label>
                  <textarea
                    rows={3}
                    placeholder="Provide details about FedEx tracking corrections, refund approvals, etc."
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-indigo-500 font-sans"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-350 text-white font-semibold text-xs rounded-xl shadow-sm cursor-pointer transition-colors"
                >
                  <Save className="w-3.5 h-3.5" /> {saving ? "Saving changes..." : "Save Record Changes"}
                </button>
              </form>

              {/* Chat Timeline Transcript */}
              <div className="pt-4 border-t border-slate-100">
                <span className="text-[10px] font-bold font-mono text-slate-400 uppercase block mb-3">CONVERSATIONAL TRANSCRIPT</span>
                
                <div className="max-h-64 overflow-y-auto space-y-3 bg-slate-50 p-3 rounded-lg border border-slate-150 font-mono text-[11px] leading-relaxed select-text">
                  {selectedTicket.messages?.map((msg, index) => {
                    if (msg.sender === "system") {
                      return (
                        <div key={index} className="text-[9px] text-amber-600 font-bold border-l-2 border-amber-500 pl-1.5 py-0.5">
                          {msg.text}
                        </div>
                      );
                    }
                    const isUser = msg.sender === 'user';
                    return (
                      <div key={index} className="space-y-0.5">
                        <div className="text-[9px] text-slate-400 font-bold">
                          {isUser ? "CUSTOMER" : "SUPPORT_BOT"}:
                        </div>
                        <div className={`p-2 rounded ${isUser ? "bg-indigo-50/70 text-indigo-950" : "bg-white text-slate-850"}`}>
                          {msg.text}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          ) : (
            <div className="p-8 text-center text-slate-400 text-xs py-20 select-none">
              <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              Select a support ticket from the active queue on the left to drill down, inspect conversation logs, and update status SLA.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
