import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Home, MessageSquare, BarChart3, Ticket, Sparkles, HelpCircle 
} from "lucide-react";

import LandingPage from "./components/LandingPage";
import ChatInterface from "./components/ChatInterface";
import AdminDashboard from "./components/AdminDashboard";
import TicketManagement from "./components/TicketManagement";

type NavigationTab = 'landing' | 'chat' | 'dashboard' | 'tickets';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('landing');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* Universal Sticky Top Bar */}
      <header className="sticky top-0 bg-white border-b border-slate-200 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div 
            onClick={() => setActiveTab('landing')}
            className="flex items-center gap-2 cursor-pointer select-none group"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-extrabold font-display transition-all group-hover:bg-blue-700 shadow-sm">
              F
            </div>
            <div>
              <span className="font-extrabold font-display text-base tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">Flowzint SupportIQ</span>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-indigo-50 text-indigo-600 border border-indigo-200 ml-2">v2026.1</span>
            </div>
          </div>

          {/* Navigation Controls */}
          <nav className="flex items-center gap-1 md:gap-2">
            <button
              onClick={() => setActiveTab('landing')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold font-mono transition-all cursor-pointer ${
                activeTab === 'landing' 
                  ? "bg-slate-100 text-slate-900 shadow-inner" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Home className="w-4 h-4 text-slate-400" />
              <span className="hidden md:inline">Home</span>
            </button>

            <button
              onClick={() => setActiveTab('chat')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold font-mono transition-all cursor-pointer ${
                activeTab === 'chat' 
                  ? "bg-blue-50 text-blue-600 border border-blue-200/50" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <MessageSquare className="w-4 h-4 text-blue-400" />
              <span>Live Chat</span>
            </button>

            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold font-mono transition-all cursor-pointer ${
                activeTab === 'dashboard' 
                  ? "bg-emerald-50 text-emerald-600 border border-emerald-250/50" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              <span>Metric Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('tickets')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold font-mono transition-all cursor-pointer ${
                activeTab === 'tickets' 
                  ? "bg-indigo-50 text-indigo-600 border border-indigo-200/50" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Ticket className="w-4 h-4 text-indigo-400" />
              <span>Escalations</span>
            </button>
          </nav>

        </div>
      </header>

      {/* Main Container View Controller */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15, ease: "easeInOut" }}
          >
            {activeTab === 'landing' && (
              <LandingPage 
                onStartChat={() => setActiveTab('chat')} 
                onGoToDashboard={() => setActiveTab('dashboard')} 
              />
            )}
            
            {activeTab === 'chat' && (
              <ChatInterface onBack={() => setActiveTab('landing')} />
            )}

            {activeTab === 'dashboard' && (
              <AdminDashboard onGoToTickets={() => setActiveTab('tickets')} />
            )}

            {activeTab === 'tickets' && (
              <TicketManagement />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Status Footer */}
      <footer className="border-t border-slate-200 bg-white/50 text-slate-400 text-xs py-4 text-center select-none font-mono">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; 2026 Flowzint Support Systems. All policies active under regulatory compliance.</span>
          <span className="flex items-center gap-1.5 text-blue-600 font-semibold">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Gemini Cogitative Pipeline Active
          </span>
        </div>
      </footer>
    </div>
  );
}
