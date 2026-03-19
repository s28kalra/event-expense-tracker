# Event Expense Tracker — Complete Project Planning Document

---

## 1. Project Overview

A full-stack web application where users can create events (e.g., house construction, wedding, trip), track all expenses within those events, collaborate with others, and analyze spending through dashboards and an AI-powered natural language query interface.

---

## 2. Tech Stack

| Layer            | Technology                        | Purpose                                      |
|------------------|-----------------------------------|----------------------------------------------|
| Framework        | Next.js 14+ (App Router)          | Full-stack React framework                   |
| Language         | TypeScript                        | Type safety across frontend and backend      |
| Styling          | Tailwind CSS                      | Utility-first CSS                            |
| UI Components    | shadcn/ui                         | Accessible, unstyled component library       |
| Authentication   | NextAuth.js v5                    | Email/password + Google OAuth                |
| Database         | PostgreSQL (Neon - free tier)     | Relational database                          |
| ORM              | Prisma                            | Type-safe database access                    |
| Charts           | Recharts                          | React-native charting library                |
| AI Query         | Claude API (claude-sonnet-4-6)    | Natural language expense queries             |
| Package Manager  | npm                               | Dependency management                        |
| Deployment       | Vercel                            | Prod/test hosting                            |
| Version Control  | Git + GitHub                      | Source control                               |

---

## 3. Environments

| Environment | Runs On          | Database Branch | Purpose                    |
|-------------|------------------|-----------------|----------------------------|
| dev         | localhost:3000   | Neon `dev`      | Local development          |
| test        | Vercel (staging) | Neon `test`     | QA / staging               |
| prod        | Vercel (prod)    | Neon `main`     | Live production            |

### Environment Files
```
.env.local         ← dev secrets (git-ignored)
.env.test          ← test secrets (git-ignored)
.env.production    ← set directly in Vercel dashboard
```

---

## 4. Database Schema (Prisma)

### Models

#### User
```
id             String   (cuid)
name           String
email          String   (unique)
emailVerified  DateTime?
image          String?  (Google profile picture)
password       String?  (hashed, null for OAuth users)
createdAt      DateTime
updatedAt      DateTime

relations:
  - accounts         Account[]        (NextAuth OAuth accounts)
  - sessions         Session[]        (NextAuth sessions)
  - ownedEvents      Event[]          (events created by user)
  - memberships      EventMember[]    (events user is part of)
  - paidExpenses     Expense[]        (expenses tagged to this user)
```

#### Account (NextAuth)
```
id                String
userId            String
type              String
provider          String   (e.g. "google")
providerAccountId String
access_token      String?
refresh_token     String?
expires_at        Int?
...standard NextAuth fields
```

#### Session (NextAuth)
```
id           String
sessionToken String  (unique)
userId       String
expires      DateTime
```

#### Event
```
id           String   (cuid)
title        String
description  String?
coverImage   String?
createdById  String   → User
createdAt    DateTime
updatedAt    DateTime

relations:
  - createdBy   User
  - members     EventMember[]
  - expenses    Expense[]
```

#### EventMember
```
id        String   (cuid)
eventId   String   → Event
userId    String   → User
role      Enum     (OWNER | EDITOR | VIEWER)
joinedAt  DateTime

unique: [eventId, userId]

relations:
  - event   Event
  - user    User
```

#### Expense
```
id              String    (cuid)
eventId         String    → Event
title           String
amount          Decimal   (precision: 10, scale: 2)
date            DateTime
category        String?   (free text or enum: food, labor, material, travel, other)
paymentMethod   Enum      (CASH | UPI | DEBIT_CARD | CREDIT_CARD | BANK_TRANSFER | OTHER)
paidByUserId    String?   → User  (null if not a registered user)
paidByName      String?           (null if tagged to a registered user)
notes           String?
createdById     String    → User
createdAt       DateTime
updatedAt       DateTime

relations:
  - event        Event
  - paidByUser   User?
  - createdBy    User
```

### Enums
```
Role            = OWNER | EDITOR | VIEWER
PaymentMethod   = CASH | UPI | DEBIT_CARD | CREDIT_CARD | BANK_TRANSFER | OTHER
```

---

## 5. Application Structure

```
/app
  /                        → redirect to /dashboard or /login
  /(auth)
    /login                 → Login page (email/pass + Google)
    /register              → Register page
  /(app)
    /dashboard             → List of all user's events
    /events
      /new                 → Create new event
      /[eventId]
        /                  → Event overview + expenses table
        /expenses/new      → Add new expense
        /expenses/[id]/edit → Edit expense
        /analytics         → Analytics dashboard for this event
        /members           → Manage collaborators
        /query             → AI natural language query for this event

/api
  /auth/[...nextauth]      → NextAuth handler
  /events                  → GET (list), POST (create)
  /events/[id]             → GET, PATCH, DELETE
  /events/[id]/members     → GET, POST, DELETE
  /events/[id]/expenses    → GET, POST
  /expenses/[id]           → GET, PATCH, DELETE
  /query                   → POST (AI query via Claude API)

/components
  /ui                      → shadcn/ui base components
  /layout
    Navbar.tsx
    Sidebar.tsx
    PageHeader.tsx
  /events
    EventCard.tsx
    EventForm.tsx
    MemberSearch.tsx       → user search + tag or free text
  /expenses
    ExpenseTable.tsx
    ExpenseForm.tsx
    ExpenseFilters.tsx
    PaidByInput.tsx        → hybrid user tag / free text
  /charts
    PaymentMethodPie.tsx
    SpendingByPersonBar.tsx
    SpendingOverTimeLine.tsx
    SummaryCards.tsx
  /query
    QueryInput.tsx
    QueryResponse.tsx
    DynamicChart.tsx       → renders chart from AI response

/lib
  prisma.ts                → Prisma client singleton
  auth.ts                  → NextAuth config
  claude.ts                → Claude API client + query handler
  utils.ts                 → shared utilities

/prisma
  schema.prisma
  /migrations

/types
  index.ts                 → shared TypeScript types
```

---

## 6. Feature Specifications

### 6.1 Authentication

- **Register**: Name, email, password (hashed with bcryptjs)
- **Login**: Email/password OR Google OAuth
- **Session**: JWT-based via NextAuth
- **Protected routes**: All `/dashboard` and `/events/*` routes require auth
- **Redirect**: Unauthenticated users → `/login`
- **Post-login redirect**: → `/dashboard`

### 6.2 Event Management

- Create event with title, description, optional cover image
- List all events where user is OWNER or MEMBER
- View event detail with expense table
- Edit event (OWNER only)
- Delete event (OWNER only, with confirmation)
- Event card shows: title, total spent, member count, expense count

### 6.3 Collaborators / Members

- OWNER can invite other users by searching email or name
- Search returns registered users → click to add with a role
- Role options: EDITOR (can add/edit expenses), VIEWER (read-only)
- OWNER can change roles or remove members
- OWNER cannot remove themselves
- Expense "paid by" uses the same hybrid logic:
  - Type a name → system searches registered users in real time
  - If user found → select to tag (stores paidByUserId)
  - If not found → save as plain text (stores paidByName)
  - Display: tagged users show avatar + name; untagged shows name only

### 6.4 Expense Management

- Add expense to an event:
  - Title (what was it for)
  - Amount (decimal, 2 places)
  - Date (date picker)
  - Category (Food / Labor / Material / Travel / Utilities / Other)
  - Payment Method (Cash / UPI / Debit Card / Credit Card / Bank Transfer / Other)
  - Paid By (hybrid: tag user or enter name)
  - Notes (optional)
- Edit and delete expenses (OWNER or EDITOR only)
- Expense table features:
  - Sort by date, amount, category, payment method
  - Filter by: date range, payment method, category, paid-by person
  - Paginated (20 per page)
  - Search by title or notes

### 6.5 Analytics Dashboard (per event)

**Summary Cards**
- Total Amount Spent
- Number of Expenses
- Highest Single Expense
- Most Used Payment Method
- Top Spender (person who paid most)

**Charts**
- Pie Chart: Expenses by Payment Method (amount + %)
- Bar Chart: Expenses by Person (who paid how much)
- Bar Chart: Expenses by Category
- Line Chart: Spending Over Time (daily/weekly/monthly toggle)
- Stacked Bar: Payment Method breakdown per person

All charts are interactive (hover tooltips, click to filter).

### 6.6 AI Query Interface

- Text input inside each event page
- User types natural language: e.g.
  - "Total amount paid by UPI"
  - "How much did Raj spend?"
  - "Show all cash payments above 5000"
  - "Who paid the most this month?"
  - "Create a pie chart of expenses by category"
  - "Compare UPI vs cash spending"
- Backend flow:
  1. POST /api/query with { eventId, query }
  2. Fetch all expenses for the event from DB
  3. Send expenses + query to Claude API
  4. Claude returns: { answer: string, chartType?: string, chartData?: object }
  5. Frontend renders text answer + optional dynamic chart
- Chart types Claude can trigger: pie, bar, line
- Query history is shown below the input (last 5 queries)

---

## 7. API Design

### Authentication
```
POST /api/auth/register          body: { name, email, password }
POST /api/auth/[...nextauth]     NextAuth handler (login, OAuth, session)
```

### Events
```
GET    /api/events               returns all events for current user
POST   /api/events               body: { title, description, coverImage? }
GET    /api/events/[id]          returns event + members + expense summary
PATCH  /api/events/[id]          body: { title?, description?, coverImage? }
DELETE /api/events/[id]          OWNER only
```

### Members
```
GET    /api/events/[id]/members           returns member list
POST   /api/events/[id]/members           body: { userId, role }
PATCH  /api/events/[id]/members/[userId]  body: { role }
DELETE /api/events/[id]/members/[userId]  remove member
GET    /api/users/search?q=               search users by name or email
```

### Expenses
```
GET    /api/events/[id]/expenses   returns paginated expenses with filters
POST   /api/events/[id]/expenses   body: { title, amount, date, category, paymentMethod, paidByUserId?, paidByName?, notes? }
GET    /api/expenses/[id]          single expense
PATCH  /api/expenses/[id]          body: partial expense fields
DELETE /api/expenses/[id]
```

### Analytics
```
GET    /api/events/[id]/analytics  returns pre-aggregated data for all charts
```

### AI Query
```
POST   /api/query    body: { eventId, query }
                     returns: { answer, chartType?, chartData?, executionTime }
```

---

## 8. UI/UX Design Principles

- **Theme**: Clean, minimal, professional — light and dark mode support
- **Color palette**: Neutral base (gray/slate) with a primary accent (blue or indigo)
- **Responsive**: Mobile-first, works on phone, tablet, desktop
- **Loading states**: Skeleton loaders on all data-fetching components
- **Error states**: Inline error messages, toast notifications for actions
- **Empty states**: Helpful illustrations/messages when no data
- **Confirmation dialogs**: For all destructive actions (delete event, delete expense, remove member)

---

## 9. Security Considerations

- All API routes validate session (401 if unauthenticated)
- All event/expense routes check if user is a member + has required role
- Passwords hashed with bcryptjs (never stored plain)
- CSRF protection via NextAuth
- Input validation on all API routes (zod schemas)
- SQL injection prevention via Prisma (parameterized queries)
- Rate limiting on /api/query (Claude API calls) — max 10/minute per user
- Environment variables never exposed to client

---

## 10. Build Phases & Task Breakdown

### Phase 1 — Project Foundation
- [ ] Initialize Next.js 14 project with TypeScript
- [ ] Configure Tailwind CSS
- [ ] Install and configure shadcn/ui
- [ ] Set up Prisma with Neon PostgreSQL (dev branch)
- [ ] Write complete Prisma schema
- [ ] Run initial migration
- [ ] Configure NextAuth (email/password + Google)
- [ ] Build Login and Register pages
- [ ] Set up multi-env config (.env files)
- [ ] Set up GitHub repository with dev/test/main branches

### Phase 2 — Events & Collaborators
- [ ] Dashboard page (list events)
- [ ] Create Event form + API
- [ ] Event detail page layout
- [ ] Member management: invite, role change, remove
- [ ] User search API
- [ ] Role-based access control middleware

### Phase 3 — Expenses
- [ ] Expense table with pagination
- [ ] Add/Edit/Delete expense forms
- [ ] PaidByInput component (hybrid user tag / free text)
- [ ] Filters and sorting
- [ ] Expense detail view

### Phase 4 — Analytics Dashboard
- [ ] Analytics API (aggregations)
- [ ] Summary cards component
- [ ] Pie chart: by payment method
- [ ] Bar chart: by person
- [ ] Bar chart: by category
- [ ] Line chart: over time
- [ ] Stacked bar: method per person

### Phase 5 — AI Query Interface
- [ ] Claude API client setup
- [ ] Query API route
- [ ] Query input UI component
- [ ] Response renderer (text + dynamic chart)
- [ ] Query history

### Phase 6 — Polish & Deployment
- [ ] Dark mode
- [ ] Mobile responsiveness pass
- [ ] Loading skeletons everywhere
- [ ] Error boundaries
- [ ] Deploy to Vercel (prod + test environments)
- [ ] Set up Neon test + main branches
- [ ] Final testing

---

## 11. GitHub Branch Strategy

```
main          ← production code (auto-deploys to Vercel prod)
test          ← staging (auto-deploys to Vercel preview)
dev           ← active development (local only)
feature/*     ← individual features, merge into dev
```

---

## 12. What I Need From You

### A. Neon Database (Free PostgreSQL)

1. Go to https://neon.tech and sign up (free, no credit card)
2. Create a new project — name it `event-expense-tracker`
3. Inside the project, create 3 branches:
   - `dev` (should be created by default as `main`, rename or create new)
   - `test`
   - `main` (production)
4. For each branch, go to the branch → Connection Details → copy the **connection string**
   - It looks like: `postgresql://user:password@host/dbname?sslmode=require`
5. Provide me:
   - `DATABASE_URL` for dev branch
   - `DATABASE_URL` for test branch
   - `DATABASE_URL` for prod (main) branch

### B. Google OAuth Credentials

1. Go to https://console.cloud.google.com
2. Create a new project (or use existing) — name it `event-expense-tracker`
3. Go to **APIs & Services** → **OAuth consent screen**
   - Choose **External**
   - Fill in App name: `Event Expense Tracker`
   - Add your email as support email
   - Save
4. Go to **APIs & Services** → **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
   - Application type: **Web application**
   - Name: `Event Expense Tracker`
   - Authorized redirect URIs — add these 3:
     - `http://localhost:3000/api/auth/callback/google`
     - `https://your-test-domain.vercel.app/api/auth/callback/google`  ← fill in after Vercel deploy
     - `https://your-prod-domain.vercel.app/api/auth/callback/google`  ← fill in after Vercel deploy
5. Provide me:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`

### C. Anthropic API Key (for AI Query feature)

1. Go to https://console.anthropic.com
2. Sign up or log in
3. Go to **API Keys** → **Create Key**
4. Provide me:
   - `ANTHROPIC_API_KEY`

### D. GitHub Repository

1. Create a new repository on GitHub — name it `event-expense-tracker`
2. Keep it **private** (recommended)
3. Do NOT initialize with README (we'll push from local)
4. Provide me:
   - The repository URL (e.g. `https://github.com/yourusername/event-expense-tracker`)

### E. Vercel Account

1. Go to https://vercel.com and sign up with your GitHub account
2. No setup needed yet — I'll guide you through deployment after the code is ready
3. Just confirm you have a Vercel account

### F. Auth Secret

This I'll generate for you — just confirm and I'll include it in the env setup.

---

## Summary Checklist — What To Collect

```
[ ] DATABASE_URL (dev)           ← from Neon dev branch
[ ] DATABASE_URL (test)          ← from Neon test branch
[ ] DATABASE_URL (prod)          ← from Neon main branch
[ ] GOOGLE_CLIENT_ID             ← from Google Cloud Console
[ ] GOOGLE_CLIENT_SECRET         ← from Google Cloud Console
[ ] ANTHROPIC_API_KEY            ← from Anthropic Console
[ ] GitHub repository URL        ← new private repo
[ ] Vercel account confirmed     ← vercel.com
```

---

## Notes

- The `paidByUserId` and `paidByName` fields on Expense are mutually exclusive — exactly one will have a value
- All monetary amounts use Decimal type to avoid floating point issues
- The Claude API query endpoint fetches all expenses for the event and sends them as context — for very large events (1000+ expenses) we may need to summarize before sending
- NextAuth v5 (Auth.js) is used — configuration differs slightly from v4
- All forms use react-hook-form + zod for validation

---

*Document version: 1.0 | Created: 2026-03-18*
