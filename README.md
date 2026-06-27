<div align="center">
  <!-- Placeholder for Logo -->
  <h1>O.R.I.O.N.</h1>
  <p><strong>An Autonomous, AI-Driven Command & Control Framework for Offensive Security Reconnaissance and Weaponization.</strong></p>
  
  [![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
  [![Made with](https://img.shields.io/badge/Made_with-Next.js-black.svg)]()
  [![Backend](https://img.shields.io/badge/Backend-Fastify-white.svg)]()
  [![AI Engine](https://img.shields.io/badge/AI-Llama--3-orange.svg)]()
</div>

## 🌐 Live Demo & Video
- **Live Platform:** Local Environment (http://localhost:3001)
- **Pitch Video:** Coming Soon

## 💡 The Vision
O.R.I.O.N. (Offensive Reconnaissance & Intelligence Operations Network) bridges the gap between raw vulnerability scanning and actionable red team exploitation. By leveraging an event-driven architecture and a local Hugging Face AI pipeline (Llama-3), it automatically ingests network discovery data, categorizes findings into the MITRE ATT&CK framework, and generates precise payload recommendations, all visualized on a beautiful Cyber Noir glassmorphic dashboard.

## ✨ Key Features
- 🚀 **Discovery Engine:** Automated target enumeration using mock Nmap / Amass integrations.
- 🧠 **AI Analyzer:** Powered by Hugging Face (Llama-3), automatically analyzing vulnerabilities and mapping them directly to MITRE ATT&CK tactics (e.g., T1190).
- 🔫 **Exploit Recommender:** Automatically generates tool-specific payloads (like Metasploit modules or Nuclei templates) based on the AI's MITRE mapping.
- 💻 **Tactical Dashboard:** A stunning, premium glassmorphic React frontend allowing live interaction, workspace management, and real-time threat feeds.

## 🏗️ System Architecture & Tech Stack
- **Frontend:** Next.js, React, Tailwind CSS (Cyber Noir Aesthetic)
- **Backend:** Node.js, Fastify, TypeScript
- **Database:** Prisma ORM, SQLite
- **Intelligence:** Hugging Face Inference API (Meta-Llama-3-8B-Instruct)

The system is highly decoupled. When the Discovery engine finds an open port, it fires a `FINDING_REPORTED` event onto an asynchronous EventBus. The AI Analyzer hears this, queries the LLM for a MITRE map, updates the local SQLite database, and fires a `MITRE_MAPPING_COMPLETE` event. The Exploit Recommender picks this up and generates weaponization payloads instantly.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Installation
Clone the repository and install dependencies for both the frontend and backend.

```bash
# Clone the repository
git clone <repository_url>
cd ORION

# Install core dependencies
cd core
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Environment Variables
Create a `.env` file in the `core` directory and add the following:
```env
HF_TOKEN="your_hugging_face_token"
DATABASE_URL="file:./dev.db"
```

### Running the App
You will need two terminal windows to run the stack.

**Terminal 1 (Backend):**
```bash
cd core
npx prisma db push
npm run start
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```
Navigate to `http://localhost:3001` in your browser.

## 🧗 Challenges & Triumphs
One of the core challenges was seamlessly connecting asynchronous security scanning tools with a synchronous AI intelligence loop without blocking the main event thread. Building a custom, in-memory asynchronous EventBus in TypeScript solved this, allowing decoupled capabilities (Discovery -> AI -> Weaponization) to scale and interact flawlessly. Additionally, migrating from Redis/PostgreSQL to a zero-config local SQLite stack drastically improved the developer experience.

## 👥 The Team
- **Abhi** - Architecture, Security Integrations, AI Pipeline & UI/UX Design