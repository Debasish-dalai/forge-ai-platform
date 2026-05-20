# Forge MVP - Complete Product & Technical Specification

**Product:** Forge - AI Financial Intelligence for Indian Founders
**Version:** 1.0 (MVP)
**Date:** May 2026
**Target Launch:** Q3 2026 (12-week sprint)

---

## 1. Executive Summary

Forge is an AI-native financial intelligence platform built exclusively for Indian founders (seed-funded tech startups, bootstrapped SaaS, agencies, D2C). It provides real-time, CFO-grade financial guidance by parsing standard Indian bank statements (HDFC, ICICI, Axis, Kotak) and accounting exports (Zoho Books, Razorpay CSV).

**Core Insight:** Millions of Indian SMBs and startups cannot afford a CFO. Forge closes this gap by providing an AI-driven financial simulation that factors in India-specific complexities like GST, TDS, and Advance Tax.

**V1 Scope:** Software-only, read-only intelligence overlay. Founders upload documents via drag-and-drop. The product launches with a free trial (14-30 days) and aims for 100 paying customers within 12 weeks.

---

## 2. Problem Statement & Target Users

**The Gap:** Indian founders face a uniquely complex financial environment (GST by the 20th, TDS by the 7th) with tools built for accountants (Tally, Zoho Books), not for them.

**Jobs To Be Done:**
- Know exact runway (factoring in upcoming tax outflows).
- Identify margin leaks.
- Model hiring/pricing scenarios.
- Generate investor updates in under 2 minutes.
- Get proactive warnings on cash flow deterioration.

**Target Personas:**
- **A: Seed-Funded Tech Founder:** Needs real-time burn rate and investor updates.
- **B: Bootstrapped SaaS Operator:** Needs margin visibility and compliance calendar.
- **C: Micro-Agency Owner:** Needs cash flow projection by client.
- **D: D2C/E-commerce Founder:** Needs real-time contribution margin.

---

## 3. Goals & Success Metrics

**North Star:** A founder sees their accurate runway (with GST factored in) within 60 seconds of uploading their first statement.

**Key Metrics (Week 12):**
- Paying Customers: 100
- Trial-to-Paid Conversion: ≥30%
- Statement Parse Accuracy: ≥98%
- Time-to-First-Insight: <60 sec
- NPS Score: ≥45

---

## 4. Product Scope (V1)

**In Scope (V1):**
- Manual drag-and-drop ingestion (PDF, CSV, XLSX).
- AI transaction parsing (UPI, NEFT, IMPS, RTGS).
- Runway simulation engine (compliance-aware).
- Compliance calendar (GST, TDS, Advance Tax).
- "Ask Forge" AI chat (conversational CFO).
- Weekly founder brief (auto-generated investor update).
- Margin breakdown by revenue line.

**Out of Scope (V1):**
- Live bank feeds (V2).
- Accounting write-backs (V2).
- Expense cards (V3).
- Mobile apps (V2+).

---

## 5. Feature Specifications

### F1: Statement Ingestion Engine (P0)
- **Supported Formats:** PDF (native/scanned), CSV, Excel from HDFC, ICICI, Axis, Kotak, SBI, Yes Bank, IndusInd, Federal; exports from Razorpay, Zoho Books, Tally.
- **Capabilities:** Multi-statement merge into a unified ledger, duplicate detection, clear error handling.
- **Data Privacy:** Files processed in-session; no raw PDFs stored beyond active session.

### F2: AI Transaction Parsing (P0)
- **Function:** Converts cryptic narrations (e.g., `INF/NEFT/0029384/RAZORPAY_REVENUE`) into clean, categorized transactions.
- **Taxonomy:** 12 categories (Revenue, Payroll, Tech Infrastructure, Marketing, Regulatory Tax, etc.).
- **Confidence Scoring:** <85% confidence items are flagged for review. User corrections are stored to improve future parses.
- **Compliance Auto-detection:** Automatically tags GST challans, TDS, etc., linking them to the compliance calendar.

### F3: Runway Simulation Engine (P0)
- **Primary Display:** Months-and-days remaining (always visible).
- **Compliance-Aware:** Upcoming tax obligations are embedded as fixed outflows.
- **Scenario Engine:** Toggleable projections (revenue growth, new hire, cost cuts).
- **Alerting:** Automated alerts for runway <9, 6, and 3 months.
- **Integrity:** All financial math is sandboxed code execution (not LLM) to prevent hallucinations.

### F4: Compliance Calendar (P0)
- **Persistent Widget:** Always visible in the sidebar and dashboard header.
- **Calculations:** Auto-calculates GST (GSTR-3B, due 20th), TDS (due 7th), Advance Tax (quarterly).
- **Integration:** Outflows automatically deducted from runway.

### F5: Ask Forge (P1)
- **Capabilities:** Natural language queries (English/Hinglish) grounded in user data. Scenario modelling, root cause analysis, and starter prompts.
- **Guardrail:** Numerical calculations via sandboxed Python.

### F6: Weekly Founder Brief (P1)
- **Delivery:** Every Monday via email and in-app.
- **Format:** 3 prioritized insights with recommended actions. Compliance is always insight #1 if a payment is due. Includes a one-click investor-ready Markdown copy.

---

## 6. Monetisation Model

- **Free Trial:** 21 days (full Pro access, no credit card required).
- **Pricing Tiers:**
    - **Starter (₹999/mo):** 2 statements/mo, 3 months history, 20 Ask Forge queries.
    - **Pro (₹1,999/mo):** 10 statements/mo, 12 months history, unlimited queries.
    - **Scale (₹3,999/mo):** Unlimited statements, unlimited history, up to 5 team seats.
- **Founding Member Offer:** First 200 customers get ₹799/mo for life on Starter.

---

## 7. User Experience (UX) Principles

- **Compliance First:** GST/TDS dues are always visible.
- **India-Native:** Rupee (₹) and lakh/crore notation (`₹9.4L`, `₹2.1Cr`). Terminology: GST, TDS, CA, challan.
- **60-Second Value:** From upload to insight in under a minute. No manual categorization wizard.
- **Decision-Oriented:** Every data point has a recommended action.
- **Design:** Warm and decisive (Saffron `#C85A08`, Ink `#1E1C18`), not cold enterprise SaaS.

---

## 8. Technical Requirements (TRD)

### 8.1 Stack Overview

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend** | Next.js (App Router) | 14.x | Full-stack React framework |
| **UI Library** | React + Tailwind CSS + shadcn/ui | 18.x / 3.x | Component model, styling, primitives |
| **Charts** | Recharts | 2.x | Data visualization |
| **Backend** | Node.js (Next.js API routes) | 20 LTS | API routes, server actions |
| **AI Microservice** | Python / FastAPI | 3.11 / 0.104 | PDF parsing, LLM orchestration, math sandbox |
| **Database** | PostgreSQL | 15+ | Primary data store |
| **ORM** | Prisma (Node) + SQLAlchemy (Python) | 5.x / 2.x | DB access |
| **Cache/Queue** | Redis (ElastiCache) | 7.x | Sessions, rate limiting, job queue |
| **File Storage** | AWS S3 | - | Raw statement PDFs |
| **Auth** | NextAuth.js | 4.x | Email + Google OAuth |
| **Payments** | Razorpay SDK | Latest | Subscription billing |
| **Cloud** | AWS (Mumbai / ap-south-1) | - | All infrastructure (data residency) |
| **LLM** | Google Gemini 1.5 Pro | - | 1M token context window for processing statements |

### 8.2 Core Technical Decisions

- **LLM Choice (Gemini 1.5 Pro):** Decisive due to the 1M token context window, allowing an entire 12-month bank statement to be processed in one call without chunking or RAG.
- **Math Sandbox:** All numerical calculations are executed in a restricted Python subprocess, not by the LLM, to guarantee zero hallucination on financial numbers.
- **Database (PostgreSQL):** Chosen for ACID compliance, `DECIMAL` type for exact monetary math, and Row-Level Security (RLS).

### 8.3 Infrastructure (AWS Mumbai)

- **Containers:** Two ECS Fargate tasks (`forge-web` for Next.js, `forge-ai` for Python/FastAPI).
- **Database:** RDS PostgreSQL (db.t3.micro, 20GB gp3).
- **Cache:** ElastiCache for Redis (cache.t3.micro).
- **Storage:** S3 bucket for statement PDFs (24-month retention).
- **Estimated Monthly Cost (0-500 users):** ~₹7,350 - ₹12,250 ($88 - $147 USD).

### 8.4 API Structure (High-Level)

- **`/api/upload`** (Next.js): Handles file upload to S3 and triggers parse job.
- **`/parse`** (Python/FastAPI): Async endpoint for AI to process the statement.
- **`/chat`** (Python/FastAPI): Streaming SSE endpoint for the "Ask Forge" feature.
- **`/runway`** (Python/FastAPI): Calculates runway with compliance outlays.
- **`/webhooks/razorpay`** (Next.js): Handles subscription lifecycle events.

---

## 9. Database Schema (Core Tables)

**Primary Entities:** Organisation → Statement → Transaction → Category.

**Key Tables:**

- **`users`**: `id`, `email`, `full_name`, `google_oauth_id`.
- **`organisations`**: `id`, `name`, `business_type`, `gst_number`, `pan_number`, `owner_id`.
- **`statements`**: `id`, `org_id`, `file_hash`, `bank_code`, `parse_status`, `raw_file_path`.
- **`transactions`**: `id`, `org_id`, `statement_id`, `transaction_date`, `raw_narration`, `parsed_name`, `amount` (Decimal), `category_id`, `ai_confidence`. **(Raw narration is immutable).**
- **`categories`**: `id`, `org_id`, `name`, `type` (inflow/outflow), `is_compliance`. (12 system categories).
- **`compliance_events`**: `id`, `org_id`, `event_type` (gst_gstr3b, tds_payment), `due_date`, `estimated_amount`, `status`.
- **`subscriptions`**: `id`, `user_id`, `plan` (trial/starter/pro/scale), `status`, `razorpay_subscription_id`.

---

## 10. App Flow (Key Journeys)

**1. Onboarding (Goal: <60 seconds to first insight):**
`/signup` → `/onboard/welcome` → `/onboard/upload` (drag-and-drop statement) → `/onboard/parsing` (progress animation) → `/onboard/reveal` (animated runway number) → `/dashboard`.

**2. Main App Navigation (Persistent Sidebar):**
- **Dashboard (`/dashboard`):** Runway hero, 4 KPI cards, cash flow chart, compliance bar, condensed Ask Forge chat.
- **Runway (`/runway`):** Scenario simulator, projected cash waterfall chart, action recommendations.
- **Transactions (`/transactions`):** Full ledger with search, filters, bulk re-categorization, and a "Needs Review" queue for low-confidence items.
- **Compliance (`/compliance`):** Calendar view of all dues, challan prep panel.
- **Ask Forge (`/ask`):** Full-page conversational AI interface with data citations.

---

## 11. UI/UX Design Specifications

### Colour Palette

| Role | Colour (Hex) | Usage |
| :--- | :--- | :--- |
| **Primary/Brand** | Saffron `#C85A08` | CTAs, active nav, key accents. |
| **Background (Sidebar)** | Ink `#1E1C18` | Primary navigation background. |
| **Background (App)** | Warm White `#F8F6F1` | Main app canvas. |
| **Success** | Green `#0F7B4E` | Revenue, positive deltas. |
| **Danger** | Red `#B02020` | Overdue compliance, negative alerts. |
| **Warning** | Amber `#92520A` | Watch items, approaching limits. |

### Typography

- **Display/Numbers:** Syne Bold (700) - for runway number, KPI values.
- **Interface/Body:** Inter (300/400/500/600) - for all text, labels, navigation.
- **Monospace:** Inter (tabular-nums) - for tables and rupee amounts.

### Spacing & Layout
- **Sidebar Width:** 230px fixed.
- **Content Max-Width:** 1440px.
- **Grid:** 12-column CSS grid.
- **Spacing Scale:** Base `4px` (e.g., `space-4` = `16px`).
- **Border Radius:** `6px` (buttons), `10px` (cards), `14px` (large panels).

---

## 12. Development & Delivery

### Phase Timeline (12-Week Sprint)

- **Weeks 1-2 (Foundation):** Repo setup, CI/CD, file upload infrastructure.
- **Weeks 3-4 (Parsing Engine):** AI categorizer, Indian bank format library.
- **Weeks 5-6 (Core UI):** Dashboard, runway hero, compliance bar, onboarding flow.
- **Weeks 7-8 (Intelligence):** Ask Forge chat, scenario engine, weekly brief generator.
- **Weeks 9-10 (Polish & Test):** Edge cases, beta testing with 20 founders.
- **Week 11 (Soft Launch):** Waitlist open, first 50 beta users.
- **Week 12 (Public Launch):** Product Hunt, press outreach.

### Local Development Setup
- **Prerequisites:** Node.js 20, Python 3.11, Docker Desktop.
- **Quickstart:**
    1.  Clone repo and run `npm install` + `pip install -r requirements.txt`.
    2.  Run `docker compose up -d postgres redis`.
    3.  Run `npx prisma migrate dev` to set up the database.
    4.  Run `docker compose up` to start all services (web on port 3000, AI on port 8000).

---
**Document Version:** 1.0
**Confidential:** © 2026 Forge Technologies Pvt. Ltd. Not for distribution.