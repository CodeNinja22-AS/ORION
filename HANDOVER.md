# O.R.I.O.N. – Handover Documentation & Final Phase Audit

**Version:** 1.0.0-alpha
**Date:** 2026-06-27

This document serves as the canonical source of truth for the O.R.I.O.N. architecture as of the conclusion of the Kali Linux environment development phase. It is designed to ensure a seamless transition for developers working on other operating systems.

---

## 1. Complete Project Audit

### 1.1 Architecture & Subsystems Status
| Subsystem | Status | Description | File References |
| :--- | :--- | :--- | :--- |
| **Monorepo Structure** | Implemented | NPM Workspaces for Core, Plugins, Frontend | `/package.json`, `/core/package.json` |
| **Event Bus** | Implemented | Memory-bound `EventEmitter` for decoupling | `core/src/bus/EventBus.ts` |
| **Service Registry (DI)** | Implemented | Dependency Injection container | `core/src/registry/ServiceRegistry.ts` |
| **Capability Registry** | Implemented | Decouples intent from tools | `core/src/capabilities/CapabilityRegistry.ts` |
| **Provider Loader** | Implemented | Dynamically loads capabilities & checks health | `core/src/loader/PluginLoader.ts` |
| **Database Schema** | Implemented | Prisma ORM with PostgreSQL relations | `core/prisma/schema.prisma` |
| **Normalization Engine** | Partially Implemented | Stubs for formatting tool output into Assets | `core/src/normalization/NormalizationEngine.ts` |
| **Execution Engine** | Planned | Missing queues (e.g. BullMQ) and retries | N/A |
| **REST API Layer** | Not Started | Express/Fastify layer missing | N/A |
| **Frontend/Dashboard** | Planned | UI designed in Stitch, code not generated | `/frontend` (Missing) |

---

## 2. Capability Inventory

Capabilities define *what* the platform can do, decoupled from the underlying tools.

* **ASSET_DISCOVER**: Identifies domains, IPs, and initial attack surface. (Status: Implemented; Providers: Amass)
* **DNS_INTELLIGENCE**: Subdomain enumeration and DNS record parsing. (Status: Implemented; Providers: Amass)
* **WEB_CONTENT_DISCOVERY**: Fuzzing for hidden directories and files. (Status: Implemented; Providers: Nuclei, Ffuf)
* **HTTP_ANALYSIS**: Analyzing headers and specific web vulnerabilities. (Status: Implemented; Providers: Nuclei)
* **KNOWLEDGE_SEARCH**: Indexing markdown documentation and notes. (Status: Implemented; Providers: ObsidianKnowledgeProvider)

---

## 3. Provider Inventory

Providers are wrappers that implement `IProvider`. They are dependent on the host OS having the necessary binaries.

| Provider Name | Capability | Execution Model | External Dependency | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Nmap Discovery** | Port Scanning | `child_process.exec` | `nmap` binary | Active/Configured |
| **OWASP Amass** | Asset/DNS | `child_process.exec` | `amass` binary | Active/Configured |
| **PD Nuclei** | Web Content | `child_process.exec` | `nuclei` binary | Active/Configured |
| **Ffuf Fuzzer** | Content Disc. | `child_process.exec` | `ffuf` binary | Active/Configured |
| **Obsidian Indexer**| Knowledge | File System | `/Documents/SecondBrain` | Active/Configured |

> **IMPORTANT PORTABILITY NOTE:** If migrating to Windows or macOS, ensure `nmap`, `amass`, `nuclei`, and `ffuf` are in the system `$PATH`, or the Provider `healthCheck()` will gracefully disable them.

---

## 4. Development Environment Report

* **OS Used:** Kali Linux Rolling (Debian-based)
* **Runtime:** Node.js (via `tsx` / `ts-node`)
* **Language:** TypeScript 5.0+
* **Database Target:** PostgreSQL
* **ORM:** Prisma Client
* **Version Control:** Git (GitHub repository: `CodeNinja22-AS/ORION`)

---

## 5. Deployment Preparation & Developer Guidelines

### Secrets & Configuration
Do **NOT** hardcode secrets. All API keys (e.g., for Amass config or future AI providers) must be passed via environment variables (`.env` file) or fetched via the future `ConfigurationManager`.

### Absolute Paths
The `ObsidianKnowledgeProvider` currently hardcodes the `/home/goodguy/Documents/SecondBrain` path. 
* **Action Required:** Update this provider to read from `process.env.KNOWLEDGE_VAULT_PATH` before deploying to another machine.

### Core Lifecycle Verification
Every integration correctly follows the architecture:
1. Registration in `CapabilityRegistry`
2. `healthCheck()` execution
3. `NormalizationEngine` intercept
4. `EventBus` publish
5. Prisma Storage

---

## 6. Prioritized Development Roadmap

### Milestone 1: Backend Completion & Queues (Next immediate goal)
* **Objectives:** Implement robust task queue (e.g., BullMQ) for the Execution Engine. Handle timeouts, retries, and concurrency.
* **Deliverables:** `ExecutionEngine.ts`

### Milestone 2: REST API Finalization
* **Objectives:** Build the Express/Fastify layer.
* **Deliverables:** Endpoints for `/workspaces`, `/assets`, `/findings`, and `/providers`.

### Milestone 3: Database Client Generation
* **Objectives:** Run `npx prisma generate` and `npx prisma db push` to initialize the local PostgreSQL instance.

### Milestone 4: Asset Intelligence
* **Objectives:** Write logic to merge duplicate assets (e.g., matching IPs to Domains automatically).

### Milestone 5: Frontend Dashboard Initialization
* **Objectives:** Initialize Next.js in the `frontend` workspace. Connect it to the REST APIs to display live capabilities and assets.
