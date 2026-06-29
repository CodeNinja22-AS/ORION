<div align="center">
  <!-- Place standard logo / branding image here if available -->
  <h1>🚀 O.R.I.O.N.</h1>
  <p><strong>Offensive Reconnaissance & Intelligence Orchestration Node</strong></p>
  <p><em>A powerful, modular, AI-assisted vulnerability discovery and offensive security orchestration platform.</em></p>
  
  <!-- Modern badges using shields.io with Simple Icons styling -->
  [![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
  [![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
  [![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
  [![Next.js](https://img.shields.io/badge/Next-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
  [![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white)](https://www.prisma.io/)
  [![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
</div>

<hr />

## 💡 The Vision & Problem Statement

### The Problem
Offensive security professionals and penetration testers often rely on a fragmented suite of command-line tools (Nmap, Amass, Nuclei, Ffuf, etc.). Manually orchestrating these tools, correlating the massive amounts of data they produce, and presenting that data coherently is a tedious, error-prone, and time-consuming process.

### Our Solution
**O.R.I.O.N.** solves this by acting as an intelligent orchestration layer. It seamlessly unifies disparate offensive security tools behind a single, cohesive Event-Driven Architecture. It automatically handles concurrent job execution, data normalization, AI-assisted analysis, and presents real-time intelligence via a modern Next.js dashboard. All tool outputs are ingested, sanitized, and stored locally in a fast SQLite database ensuring absolute data sovereignty and control.

## ✨ Key Features

- 🚀 **Intelligent Orchestration:** Seamlessly coordinates external security tools (`Nmap`, `Amass`, `Nuclei`, `Ffuf`) via an extensible Provider API using safe `child_process.spawn()` architecture.
- ⚡ **Concurrent Job Queue:** Utilizes a robust, non-blocking `fastq` job queue persisted via Prisma & SQLite to handle multiple heavy scans simultaneously without blocking the Node.js event loop.
- 📡 **Real-Time Intelligence:** A modern Next.js React Dashboard utilizing Server-Sent Events (SSE) (safely debounced to prevent cascading renders) to stream live asset discovery and vulnerability findings to the user.
- 🔌 **Extensible EventBus Architecture:** Built on a decoupled pub/sub pattern allowing for easy integration of custom plugins, new security tools, and automated AI analysis hooks.
- 🛡️ **Built for Security:** Features strict regex-based command injection prevention, comprehensive automated test coverage, and a self-contained local database.

## 📁 Directory Structure

```text
.
├── core/
│   ├── prisma/             # SQLite DB schema and migrations
│   ├── src/
│   │   ├── api/            # Express API Server & Routes
│   │   ├── bus/            # Internal EventBus (Pub/Sub)
│   │   ├── execution/      # Background Job Engine (FastQ)
│   │   ├── intelligence/   # Asset merging & Normalization
│   │   ├── interfaces/     # Core TypeScript Definitions
│   │   ├── providers/      # Security Tool Integrations (Nmap, Amass, etc.)
│   │   └── registry/       # Service & Dependency Injection
│   ├── test/               # Jest Unit & Integration Test Suites
│   ├── package.json
│   └── jest.config.js
├── frontend/
│   ├── src/
│   │   └── app/            # Next.js Dashboard UI (React + Tailwind)
│   └── package.json
├── .github/
│   └── workflows/          # Automated CI/CD Pipelines
├── package.json            # Monorepo Workspace Config
└── README.md
```

## 🏗️ System Architecture & Data Flow

O.R.I.O.N. is built around a robust, local-first event-driven system.

```mermaid
graph TD
    A[Next.js Dashboard] -->|Submits Scan Request| B(Node.js API Server)
    B -->|Queues Job| C[(SQLite DB / Prisma)]
    B -->|Triggers| D[Execution Engine]
    D -->|Spawns Safe Processes| E{Security Providers}
    E -->|Nmap| F[Subnets / Ports]
    E -->|Amass| G[Subdomains]
    E -->|Nuclei| H[Vulnerabilities]
    F & G & H -->|Emits OrionEvents| I[EventBus]
    I -->|Normalizes Data| J[Asset Merger]
    I -->|SSE Stream| A
```

## 🚀 Getting Started

### 📋 Prerequisites

- **Node.js:** v18 or higher
- **Security Tools:** Must be installed and accessible in your system `$PATH` (e.g., `nmap`, `amass`, `nuclei`, `ffuf`)
- **Package Manager:** `npm`

### ⚙️ Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/ORION.git
cd ORION

# Install dependencies for the monorepo (core & frontend)
npm install

# Initialize the Prisma database
cd core
npx prisma generate
npx prisma db push
cd ..
```

### 🔒 Environment Setup

Create a `.env` file in the `core` directory. (Note: Since O.R.I.O.N. is local-first, the database is a local SQLite file).

```env
# Database configuration
DATABASE_URL="file:./dev.db"

# API Service configurations
PORT=8000
JWT_SECRET="your_secure_random_string_here"
```

### 🏃 Running the App

```bash
# Terminal 1: Start the Core Backend API
cd core
npm run dev

# Terminal 2: Start the Next.js Dashboard
cd frontend
npm run dev

# Run Backend Test Suites
cd core
npm test
```

## 🛠️ API Reference

O.R.I.O.N.'s Core API handles orchestration and data retrieval.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/v1/health` | API Healthcheck and status |
| GET    | `/api/v1/assets` | Retrieve normalized discovered assets |
| POST   | `/api/v1/scan` | Initiate a new security scan job (Requires Auth) |
| GET    | `/api/v1/events` | Subscribe to live Server-Sent Events (SSE) stream |

## 🧗 Challenges & Triumphs

During development, we faced a critical challenge with **Synchronous Execution Blocking** where long-running network scans (like Nmap) would halt the Node.js event loop and stall the entire application. We successfully resolved this by architecting a custom asynchronous `ExecutionEngine` backed by `fastq` and Prisma. This allows O.R.I.O.N. to orchestrate massive, concurrent external processes natively while gracefully persisting state to a local SQLite database, ensuring no data loss and completely fluid UI updates.

## 🛡️ Security & Vulnerability Reporting

O.R.I.O.N. is designed to find vulnerabilities, but we also take the security of the platform itself seriously. 
If you discover a security vulnerability within this project (e.g., bypasses in our `child_process.spawn` parameter sanitization), please do not open a public issue. Instead, please email us directly at **security@orion.local**.

## 👥 The Team

- **Abhrant Singh (Abhi)** - Lead Architect & Cybersecurity Engineer

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.