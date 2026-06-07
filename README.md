# 🌌 Flowzint SupportIQ AI — Customer Excellence & Emotional Triage Platform

![Flowzint SupportIQ AI Hero Banner](./src/assets/images/flowzint_support_hero_1780838166224.png)

> **Flowzint SupportIQ** is an advanced, production-ready, full-stack customer support engine engineered for modern enterprise environments and developed as a flagship submission for the **Google AI Studio Hackathon**. It integrates **Retrieval-Augmented Generation (RAG)**, **Real-Time Sentiment Analysis**, and a **Dynamic Agent Dispatch System** to redefine how customer relationships are maintained.

---

## 🚀 Key Pillars of SupportIQ

Our application addresses the three major pain points of modern digital support: **response latency**, **agent burnout**, and **unresolved edge cases**.

### 🔍 1. Server-Side Policy RAG Engine
SupportIQ uses a server-side **Retrieval-Augmented Generation (RAG)** pipeline to query from official company documents (represented as a dynamic policy dataset). 
* **Precision Constraints:** The Gemini-powered chatbot restricts its assertions exclusively to established knowledge bases. If a policy is unlisted, it gracefully coordinates a human handoff.
* **Security & Stealth:** All API calls are executed strictly server-side using the `@google/genai` TypeScript SDK. The client never leaks the Gemini credentials.

### 🎭 2. Active Sentiment & Distress Tracking
Every customer message is processed by a secondary semantic analysis pipeline to calculate immediate emotional state.
* **Tracking Metrics:** Calculates a persistent **Frustration Index** (0 to 100%) and a categorized **Sentiment State** (Positive, Neutral, Anxious, Frustrated, Toxic).
* **UI Feedback:** Dynamic visual meters react on the agent dashboard and chat stream to give immediate feedback.

### ⚡ 3. Automated Smart Escalation Queue
When a customer’s frustration score crosses specified triggers, the system initiates an **automatic fallback state**.
* **Zero-Touch Dispatch:** Instantly generates a live support ticket with prioritized status (e.g., *High* or *Critical*) and captures the full message transcript, attaching analytical diagnostic parameters.
* **System State:** Notifies the customer directly and streams the live session to the real-time Support Agent Terminal.

---

## 🎨 System Architecture Illustration

![Support Triage Infographic](./src/assets/images/support_triage_feature_1780838190150.png)

---

## 📂 Project Structure

```bash
├── data/
│   ├── db.json                     # Persistent database storing tickets and analytics
├── server/
│   ├── ai.ts                       # Server-side Gemini API client & system instructions
├── src/
│   ├── components/
│   │   ├── LandingPage.tsx         # Responsive company home and triage visualization
│   │   ├── ChatInterface.tsx       # Live customer chat screen with sentiment telemetry
│   │   ├── AdminDashboard.tsx      # Comprehensive analytics, metrics charts, and system status
│   │   └── TicketManagement.tsx    # Live agent workspace for ticket triage and resolution
│   ├── assets/
│   │   └── images/                 # High-resolution generated branding illustrations
│   ├── App.tsx                     # Main layout & view router (Framer Motion transitions)
│   ├── index.css                   # Global styling configured with Tailwind CSS
│   └── types.ts                    # Consolidated TypeScript definitions and enums
├── server.ts                       # Unified Express server & full-stack API router
├── metadata.json                   # Application identifiers and major capabilities
├── package.json                    # Project configuration and compilation tasks
└── README.md                       # Comprehensive system documentation (This file)
```

---

## 🛠️ Technical Stack

- **Frontend Core:** [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) + [Vite](https://vite.dev/)
- **Visual Styles:** [Tailwind CSS](https://tailwindcss.com/) for fluid, responsive, high-contrast typography
- **Motion Designs:** [Framer Motion (`motion/react`)](https://motion.dev/) for smooth view-switching animations
- **Analytics Visualization:** [Recharts](https://recharts.org/) and custom SVG visualizations of escalation metrics
- **Server Environment:** [Express](https://expressjs.com/) backend, using `tsx` for Type-safe direct dev runs
- **AI Synthesis Pipeline:** [@google/genai](https://www.npmjs.com/package/@google/genai) TypeScript SDK executing server-side Gemini 2.5/Gemini-Flash models securely

---

## 🔧 Installation & Local Setup

### 1. Prerequisites
Ensure you have [Node.js (v18+)](https://nodejs.org/) installed on your machine.

### 2. Clone and Setup Environment
Define a `.env` file in the root directory (using `.env.example` as a template):

```env
# .env
GEMINI_API_KEY=your_google_gemini_api_key_here
PORT=3000
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Running the App in Development Mode
To boot up the unified Express server and run the Vite build engine in parallel, execute:
```bash
npm run dev
```
Open your browser to `http://localhost:3000` to interact with the platform.

### 5. Compiling for Production
Compiles the client-side SPA into static index modules, andbundles the server-side TypeScript code into a single high-performance `dist/server.cjs` engine:
```bash
npm run build
```

### 6. Running Production Build
Runs the self-contained, high-performance production build:
```bash
npm start
```

---

## 📐 Hackathon Showcase Highlights

- **Aesthetic Craftsmanship:** Deep charcoal and oceanic slate tones, meticulous Inter display typography, responsive layout scaling, and fluid entrance transitions.
- **Strict Data Integrity:** Real database synchronization with `data/db.json` ensures tickets, message transcripts, and agent response updates remain persistent.
- **Enterprise-ready Fallbacks:** Zero-key safety checks to prevent node-load crashes if API keys are missing, providing clear configuration guidance.

---

<div align="center">
  <p>© 2026 Flowzint Support Systems. Designed for extreme support efficiency under regulatory compliance guidelines.</p>
</div>
