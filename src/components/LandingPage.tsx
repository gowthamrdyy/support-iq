import { motion } from "motion/react";
import { Bot, Shield, Network, Brain, Activity, ArrowRight, Sparkles, MessageSquare, Ticket, BarChart3 } from "lucide-react";

interface LandingPageProps {
  onStartChat: () => void;
  onGoToDashboard: () => void;
}

export default function LandingPage({ onStartChat, onGoToDashboard }: LandingPageProps) {
  const containerVars = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVars = {
    hidden: { y: 25, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } }
  };

  return (
    <motion.div 
      className="max-w-6xl mx-auto px-4 py-8 md:py-16"
      initial="hidden"
      animate="visible"
      variants={containerVars}
    >
      {/* Hero Badge */}
      <motion.div variants={itemVars} className="flex justify-center mb-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-200 shadow-sm font-mono">
          <Sparkles className="w-3.5 h-3.5" /> FLOWZINT CUSTOMER EXCELLENCE PLATFORM
        </span>
      </motion.div>

      {/* Main Hero heading */}
      <motion.div variants={itemVars} className="text-center max-w-4xl mx-auto mb-10">
        <h1 className="text-4xl md:text-6xl font-extrabold font-display tracking-tight text-slate-900 leading-[1.1] mb-6">
          Flowzint Support<span className="text-blue-600">IQ</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-600 leading-relaxed max-w-3xl mx-auto">
          Intelligent customer support agent engine powered by server-side RAG policies, dynamic emotional sentiment tracking, and automatic smart escalations for Flowzint.
        </p>
      </motion.div>

      {/* Primary Action Buttons */}
      <motion.div variants={itemVars} className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-20">
        <button
          onClick={onStartChat}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
        >
          <MessageSquare className="w-5 h-5" /> Start Interactive Customer Chat
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          onClick={onGoToDashboard}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition-all border border-slate-200 cursor-pointer"
        >
          <BarChart3 className="w-5 h-5" /> Access Agent Analytics Dashboard
        </button>
      </motion.div>

      {/* Tech Architecture Diagrams / Presentation Sections */}
      <div className="grid md:grid-cols-2 gap-8 mb-20">
        {/* Core Problem vs. Our Solution */}
        <motion.div 
          variants={itemVars} 
          className="bg-white p-8 rounded-2xl border border-slate-150 shadow-ambient flex flex-col justify-between"
        >
          <div>
            <h3 className="text-xl font-bold font-display text-slate-900 mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-red-500" /> The Problem Statement
            </h3>
            <p className="text-slate-600 leading-relaxed mb-4 text-sm">
              Standard commercial customer support bots are rigid, keyword-based, and frustrate frustrated buyers further. They fail to understand customer distress, leading to unguided cancellations, bad reviews, and lost accounts before agents ever step in.
            </p>
            <p className="text-slate-600 leading-relaxed text-sm">
              Manual support triage delays ticketing response times during high-traffic hackathons and peak shopping events, creating server bottlenecks and lowering customer satisfaction rates.
            </p>
          </div>
          <div className="mt-6 pt-6 border-t border-slate-100 font-mono text-xs text-slate-400 flex items-center gap-2">
            <Activity className="text-red-400 w-4 h-4 animation-pulse" /> Traditional support latency: 2.5 hours
          </div>
        </motion.div>

        {/* Our Solution */}
        <motion.div 
          variants={itemVars} 
          className="bg-slate-900 text-white p-8 rounded-2xl shadow-ambient flex flex-col justify-between"
        >
          <div>
            <h3 className="text-xl font-bold font-display flex items-center gap-2 text-blue-400">
              <Bot className="w-5 h-5" /> Intelligent Flowzint Advantage
            </h3>
            <p className="text-slate-300 leading-relaxed mb-4 text-sm">
              Flowzint SupportIQ leverages a server-side RAG pipeline to source answers dynamically from official company return, refund, and shipping policy sheets.
            </p>
            <p className="text-slate-300 leading-relaxed text-sm">
              Our real-time **Sentiment Analysis & Emotional Escalation System** automatically calculates customer distress metrics, adjusting issue priorities from Low to Critical instantly.
            </p>
          </div>
          <div className="mt-6 pt-6 border-t border-slate-800 font-mono text-xs text-emerald-400 flex items-center gap-2">
            <Brain className="w-4 h-4" /> Flowzint automatic triage timeline: 1.2 seconds
          </div>
        </motion.div>
      </div>

      {/* Hackathon Judging Pillars */}
      <motion.div variants={itemVars} className="mb-20">
        <h3 className="text-2xl font-bold font-display text-center text-slate-900 mb-10">
          Hackathon Judging & Architectural Novelty
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <Bot className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900 mb-2 text-sm">1. Model Innovation</h4>
            <p className="text-slate-500 text-xs leading-relaxed">
              Leverages structured API output schemas via Gemini, running RAG lookups, sentiment extraction, and intent classifications in a single prompt transaction.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
              <Network className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900 mb-2 text-sm">2. Real-World Value</h4>
            <p className="text-slate-500 text-xs leading-relaxed">
              Integrates directly with e-commerce operations. Responders receive clear, accurate policy references, shielding companies from regulatory violations.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <Brain className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900 mb-2 text-sm">3. Smart Escalation</h4>
            <p className="text-slate-500 text-xs leading-relaxed">
              Detects repeated negative experiences over conversational trends. Automatically generates tickets and logs full chat transcripts for agent speed.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <Activity className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900 mb-2 text-sm">4. Deep Analytics</h4>
            <p className="text-slate-500 text-xs leading-relaxed">
              Provides real-time support monitoring dashboard visualizing agent SLA, customer trends, hourly distributions, and frustration peaks.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Tech Pipeline Visual Architecture Block */}
      <motion.div 
        variants={itemVars} 
        className="bg-gradient-to-br from-slate-50 to-slate-100 p-8 rounded-2xl border border-slate-200"
      >
        <h3 className="text-lg font-bold font-display text-slate-800 mb-6 flex items-center gap-2">
          <Network className="w-5 h-5 text-blue-600" /> Flowzint SupportIQ Triage Pipeline
        </h3>
        <div className="flex flex-col md:flex-row items-center gap-4 text-center font-mono text-xs">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm w-full md:w-1/4">
            <div className="font-bold text-blue-600 mb-1">CUSTOMER USER</div>
            <div className="text-slate-500 text-[10px]">Asks policy question & sets tone</div>
          </div>
          <div className="text-slate-400 font-bold rotate-90 md:rotate-0">➔</div>
          
          <div className="bg-blue-600 text-white p-4 rounded-xl shadow-sm w-full md:w-1/4">
            <div className="font-bold mb-1">SERVER EXPRESS + RAG</div>
            <div className="text-blue-100 text-[10px]">Context compilation & schema design</div>
          </div>
          <div className="text-slate-400 font-bold rotate-90 md:rotate-0">➔</div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm w-full md:w-1/4">
            <div className="font-bold text-indigo-600 mb-1">GEMINI COGNITIVE</div>
            <div className="text-slate-500 text-[10px]">Sentiment, Frustration, & Ticket Triage</div>
          </div>
          <div className="text-slate-400 font-bold rotate-90 md:rotate-0">➔</div>

          <div className="bg-slate-900 text-white p-4 rounded-xl shadow-sm w-full md:w-1/4">
            <div className="font-bold text-emerald-400 mb-1">SMART TICKET ENGINE</div>
            <div className="text-slate-400 text-[10px]">Autodesk creation & priority upgrade</div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
