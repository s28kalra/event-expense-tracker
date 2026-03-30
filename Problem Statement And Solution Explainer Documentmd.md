# Event Expense Tracker — Problem Statement, Solution & Architecture

---

## 1. Problem Statement

### The Problem

Managing shared expenses across a group event — a trip, a wedding, a hackathon, a team offsite — is chaotic. Common pain points include:

- **No single source of truth.** Expenses are scattered across WhatsApp chats, handwritten notes, and personal spreadsheets.
- **Manual aggregation is error-prone.** Calculating who paid what, via which method, under which category requires tedious manual work.
- **No role-based collaboration.** Shared Google Sheets have no guardrails — anyone can accidentally overwrite or delete data.
- **Insight is hard to extract.** Even with a spreadsheet, answering questions like "How much did we spend on food vs travel?" or "Who is the top spender?" requires writing formulas.
- **Natural language is not supported.** Non-technical participants cannot easily interrogate the data without knowing how to use filters or pivot tables.

### Who It Affects

- **Event organizers** who need to track a budget and report back to stakeholders.
- **Group travellers** splitting costs across multiple people with varying payment methods.
- **Teams** running events who need to submit expense reports.
- **Finance-conscious groups** who want a clear post-event financial breakdown.

### The Gap

Existing tools like Splitwise focus on debt settlement (who owes whom). Tools like Excel require technical skill. Neither provides AI-powered, natural language interrogation of expense data alongside role-based collaboration in a single, purpose-built interface.

---

## 2. Solution

**Event Expense Tracker** is a full-stack web application that lets groups collaboratively track, visualize, and query event expenses using natural language — powered by Claude AI.

### Core Capabilities

| Capability | Description |
|---|---|
| Event management | Create named events, add members with role-based access |
| Expense tracking | Log expenses with category, payment method, payer, date, and notes |
| Multi-role collaboration | OWNER / EDITOR / VIEWER roles with enforced permissions |
| Analytics dashboard | Visual breakdowns by category, payment method, person, and time |
| AI-powered queries | Ask plain-English questions about expenses; get answers with auto-generated charts |
| Secure authentication | Google OAuth + email/password login with password reset flow |

### Key Differentiator

The **AI Query interface** lets any team member type a question like:

> "How much did we spend on food?"
> "Who paid the most in cash?"
> "Show daily spending over the weekend"

Claude processes the question against the actual expense data and returns a structured answer with an appropriate chart (pie, bar, or line) rendered directly in the UI — no filters, no formulas, no SQL.

---

## 3. Architecture

### 3.1 High-Level Overview

```
┌─────────────────────────────────────────────────────┐
│                    Browser (React)                   │
│  ┌──────────┐  ┌───────────┐  ┌──────────────────┐  │
│  │  Auth UI │  │ Event UI  │  │  Analytics / AI  │  │
│  └──────────┘  └───────────┘  └──────────────────┘  │
└──────────────────────┬──────────────────────────────┘
                       │ HTTPS / REST
┌──────────────────────▼──────────────────────────────┐
│               Next.js 16 (App Router)                │
│                                                      │
│  ┌────────────────────┐   ┌──────────────────────┐   │
│  │   Page Components  │   │     API Routes        │   │
│  │  /app/(app)/...    │   │  /app/api/...         │   │
│  └────────────────────┘   └──────────┬───────────┘   │
│                                      │               │
│  ┌───────────────────────────────────▼─────────────┐ │
│  │               Business Logic Layer               │ │
│  │   auth.ts │ claude.ts │ validations.ts │ prisma │ │
│  └───────────────────────────────────┬─────────────┘ │
└──────────────────────────────────────┼───────────────┘
                                       │
         ┌─────────────────────────────┼──────────────┐
         │                             │              │
         ▼                             ▼              ▼
  ┌─────────────┐            ┌──────────────┐  ┌──────────────┐
  │  PostgreSQL  │            │ Anthropic API│  │ Google OAuth │
  │  (Neon)      │            │  (Claude)    │  │   Provider   │
  └─────────────┘            └──────────────┘  └──────────────┘
```

---

### 3.2 Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Framework | Next.js 16.1.7 (App Router, Turbopack) | Full-stack React with API routes |
| Language | TypeScript | Type safety across frontend and backend |
| Styling | Tailwind CSS v4 + shadcn/ui v4 | Component library and utility-first CSS |
| Charts | Recharts v3 | Declarative data visualization |
| Forms | react-hook-form v7 + Zod v4 | Form state management and schema validation |
| ORM | Prisma v6 | Type-safe database access and migrations |
| Database | PostgreSQL (Neon serverless) | Relational data storage |
| Auth | NextAuth v5 (beta) | OAuth + credentials authentication |
| AI | @anthropic-ai/sdk + Claude CLI fallback | Natural language expense queries |
| Notifications | Sonner | Toast notification system |

---

### 3.3 Database Schema

```
┌──────────────────┐         ┌──────────────────┐
│       User       │         │      Account     │
│──────────────────│         │──────────────────│
│ id               │◄────────│ userId (FK)      │
│ name             │         │ provider         │
│ email (unique)   │         │ providerAccountId│
│ password (hashed)│         └──────────────────┘
│ image            │
│ emailVerified    │         ┌──────────────────┐
└───────┬──────────┘         │ PasswordReset    │
        │                    │ Token            │
        │ 1:N                │──────────────────│
        ▼                    │ email            │
┌──────────────────┐         │ token (unique)   │
│   EventMember    │         │ expiresAt        │
│──────────────────│         └──────────────────┘
│ id               │
│ eventId (FK)  ───┼────────►┌──────────────────┐
│ userId (FK)      │         │      Event       │
│ role             │         │──────────────────│
│   OWNER          │         │ id               │
│   EDITOR         │         │ title            │
│   VIEWER         │         │ description      │
└──────────────────┘         │ createdById (FK) │
                             └────────┬─────────┘
                                      │ 1:N
                                      ▼
                             ┌──────────────────┐
                             │     Expense      │
                             │──────────────────│
                             │ id               │
                             │ eventId (FK)     │
                             │ title            │
                             │ amount (Decimal) │
                             │ date             │
                             │ category         │
                             │   FOOD           │
                             │   LABOR          │
                             │   MATERIAL       │
                             │   TRAVEL         │
                             │   UTILITIES      │
                             │   OTHER          │
                             │ paymentMethod    │
                             │   CASH           │
                             │   UPI            │
                             │   DEBIT_CARD     │
                             │   CREDIT_CARD    │
                             │   BANK_TRANSFER  │
                             │   OTHER          │
                             │ paidByUserId(FK) │ ◄── optional: registered user
                             │ paidByName       │ ◄── optional: free-text name
                             │ notes            │
                             │ createdById (FK) │
                             └──────────────────┘
```

---

### 3.4 Application Pages & Routes

```
/
├── (auth)/
│   ├── login              → Credentials + Google OAuth sign-in
│   ├── register           → New account creation
│   ├── forgot-password    → Request password reset email
│   └── reset-password     → Consume token, set new password
│
└── (app)/                 [requires authentication]
    ├── dashboard          → All events the user belongs to
    ├── events/new         → Create a new event
    └── events/[eventId]/  → Event detail (4 tabs)
        ├── Expenses Tab   → List, add, edit, delete expenses; filter/search
        ├── Analytics Tab  → Summary cards + 4 chart types
        ├── Query Tab      → AI natural language interface
        └── Members Tab    → Add/remove members, change roles
```

---

### 3.5 API Routes

```
/api/auth/
├── register                         POST  Create user (hashed password)
├── forgot-password                  POST  Issue reset token
├── reset-password                   POST  Validate token + update password
└── [...nextauth]                    ALL   NextAuth handler (OAuth + JWT)

/api/events/
├── /                                GET   List events for current user
├── /                                POST  Create event (user becomes OWNER)
├── /[id]                            GET   Event details
├── /[id]                            PATCH Update title/description
├── /[id]                            DELETE Delete event
├── /[id]/expenses                   GET   Paginated + filtered expense list
├── /[id]/expenses                   POST  Create expense (EDITOR/OWNER)
├── /[id]/analytics                  GET   Aggregated analytics data
├── /[id]/members                    GET   Member list
├── /[id]/members                    POST  Add member (OWNER)
├── /[id]/members/[userId]           PATCH Change role (OWNER)
└── /[id]/members/[userId]           DELETE Remove member (OWNER)

/api/expenses/
└── /[id]                            GET/PATCH/DELETE  Single expense CRUD

/api/users/
└── /search?q=                       GET   User search (for member add)

/api/query/
└── /                                POST  AI expense query via Claude
```

---

### 3.6 Role-Based Access Control

```
Action                          VIEWER   EDITOR   OWNER
──────────────────────────────────────────────────────
View event & expenses             ✓        ✓        ✓
View analytics                    ✓        ✓        ✓
Run AI queries                    ✓        ✓        ✓
Create / edit / delete expenses   ✗        ✓        ✓
Add / remove members              ✗        ✗        ✓
Change member roles               ✗        ✗        ✓
Delete event                      ✗        ✗        ✓
```

---

### 3.7 AI Query Flow

```
User types: "How much did we spend on food?"
            │
            ▼
  POST /api/query
  { query: "...", eventId: "..." }
            │
            ▼
  Fetch all expenses for event (Prisma)
            │
            ▼
  Build context payload:
  {
    eventTitle: "...",
    expenses: [{ title, amount, category, paymentMethod, paidBy, date }]
  }
            │
            ▼
  Call Claude (claude-sonnet-4-6)
  System prompt enforces JSON output schema:
  {
    answer: string,
    chartType: "pie" | "bar" | "line" | null,
    chartData: [{ name: string, value: number }]
  }
            │
            ▼
  API returns structured response
            │
            ▼
  QueryInterface renders:
  ┌────────────────────────────────┐
  │ Answer: "Total food spend:     │
  │          ₹4,200"               │
  │                                │
  │  [Bar chart: Food categories]  │
  │                                │
  │ Executed in 1.2s               │
  └────────────────────────────────┘
```

The AI integration has a dual execution path:
- **Primary:** `@anthropic-ai/sdk` with `ANTHROPIC_API_KEY` environment variable
- **Fallback:** `claude -p` CLI subprocess (for local dev without an API key)

---

### 3.8 Authentication Flow

```
                    ┌─────────────────────┐
                    │     /login page      │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼──────────────────┐
              │                │                  │
              ▼                ▼                  ▼
       Google OAuth      Email/Password        Register
              │                │                  │
              │         bcryptjs.compare     bcryptjs.hash
              │                │              (12 rounds)
              └────────────────┼──────────────────┘
                               │
                       NextAuth v5 JWT
                               │
                    ┌──────────▼──────────┐
                    │  Session (userId)    │
                    │  stored in JWT       │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │  Protected routes    │
                    │  check session via   │
                    │  auth() server-side  │
                    └─────────────────────┘
```

---

### 3.9 Component Hierarchy (Event Detail Page)

```
EventDetailPage
├── Tabs (shadcn/ui)
│   ├── ExpensesTab
│   │   ├── FilterBar (category, payment method, date range, search)
│   │   └── ExpenseTable
│   │       ├── ExpenseRow (edit/delete actions)
│   │       └── ExpenseForm (dialog)
│   │           └── PaidByInput (user search or free-text)
│   │
│   ├── AnalyticsTab
│   │   ├── SummaryCards (total, highest, top spender, payment method)
│   │   ├── SpendingOverTimeLine
│   │   ├── CategoryBar
│   │   ├── PaymentMethodPie
│   │   └── SpendingByPersonBar
│   │
│   ├── QueryTab
│   │   └── QueryInterface
│   │       ├── Textarea + Submit
│   │       ├── Example query chips
│   │       ├── QueryResult (answer text + DynamicChart)
│   │       └── QueryHistory (last 5 queries)
│   │
│   └── MembersTab
│       ├── MemberList (avatar, name, role badge)
│       └── AddMemberDialog (user search + role select)
```

---

## 4. Data Flow Summary

```
Browser                   Next.js Server              External Services
  │                            │                              │
  │── Auth request ──────────► │──── NextAuth ──────────────► Google OAuth
  │                            │                              │
  │◄─ JWT session ─────────────│◄───────────────────────────  │
  │                            │
  │── Load dashboard ────────► │──── Prisma query ──────────► PostgreSQL (Neon)
  │◄─ Event list ──────────────│◄─── DB result ─────────────  │
  │                            │
  │── Add expense ───────────► │──── Validate (Zod) ────────► PostgreSQL
  │◄─ Updated expense ─────────│◄─── DB insert ─────────────  │
  │                            │
  │── Load analytics ────────► │──── Prisma aggregate ──────► PostgreSQL
  │◄─ Chart data ──────────────│◄─── Aggregated results ────  │
  │                            │
  │── AI query ──────────────► │──── Fetch expenses ────────► PostgreSQL
  │                            │──── Call Claude ───────────► Anthropic API
  │◄─ Answer + chart ──────────│◄─── JSON response ─────────  │
```

---

## 5. Deployment Architecture

```
Developer machine
  └── git push ──► GitHub
                      │
                      ▼
                   Vercel
                   ├── Next.js build (Node 22)
                   ├── Edge-compatible API routes
                   └── Environment variables:
                       ├── DATABASE_URL (Neon connection string)
                       ├── NEXTAUTH_SECRET
                       ├── NEXTAUTH_URL
                       ├── GOOGLE_CLIENT_ID / SECRET
                       └── ANTHROPIC_API_KEY

                   Neon (PostgreSQL)
                   └── Serverless PostgreSQL
                       └── Auto-scale + connection pooling

                   Anthropic API
                   └── claude-sonnet-4-6
                       └── Natural language query processing
```

---

## 6. Key Design Decisions

| Decision | Rationale |
|---|---|
| Next.js App Router with API routes | Unified full-stack codebase; no separate backend service |
| Prisma ORM | Type-safe queries, auto-generated types, easy migrations |
| NextAuth v5 with JWT | Stateless sessions; no session table required |
| Zod for validation | Single schema shared between form validation and API input parsing |
| `paidByUserId` + `paidByName` dual fields | Supports both registered users and non-registered participants in the same event |
| Claude with JSON-enforced output schema | Guarantees structured response for rendering charts without fragile parsing |
| SDK + CLI fallback for Claude | Enables local development without an API key via `claude` CLI |
| Role enum (OWNER/EDITOR/VIEWER) | Minimal, practical permission model for collaborative expense tracking |
