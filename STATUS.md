# Project Build Status
Last updated: 2026-03-18

---

## COMPLETED

### Infrastructure & Setup
- [x] Next.js 16 (App Router) + TypeScript project scaffolded
- [x] Tailwind CSS configured
- [x] shadcn/ui v4 initialized + all components installed
  (card, input, label, form, select, table, dialog, alert-dialog, dropdown-menu,
  badge, avatar, sonner, skeleton, tabs, popover, calendar, separator, sheet, textarea)
- [x] Prisma initialized with full schema (User, Account, Session, Event, EventMember, Expense, PasswordResetToken)
- [x] Prisma client generated + db pushed (Neon PostgreSQL)
- [x] All enums defined: Role, PaymentMethod, ExpenseCategory
- [x] date-fns installed
- [x] Recharts installed
- [x] @anthropic-ai/sdk installed
- [x] next-auth@beta + @auth/prisma-adapter installed
- [x] bcryptjs + @types/bcryptjs installed
- [x] zod + react-hook-form + @hookform/resolvers installed
- [x] lucide-react installed
- [x] .env.example created with all required variable names
- [x] .gitignore updated (env files, prisma generated, etc.)
- [x] .nvmrc set to Node 22
- [x] GitHub Actions CI workflow (.github/workflows/ci.yml)
- [x] GitHub Actions Deploy-to-Prod workflow (.github/workflows/deploy-prod.yml)

### Core Library Files
- [x] src/lib/prisma.ts — Prisma singleton client
- [x] src/lib/auth.ts — NextAuth config (email/password + Google OAuth)
- [x] src/lib/validations.ts — All Zod schemas (login, register, event, expense, member, query)
- [x] src/lib/claude.ts — Claude API integration (SDK if ANTHROPIC_API_KEY set, else local claude CLI)
- [x] src/lib/button-variants.ts — buttonVariants extracted from client component (server-safe)
- [x] src/types/index.ts — Shared TypeScript types

### API Routes
- [x] POST /api/auth/register — user registration
- [x] GET+POST /api/auth/[...nextauth] — NextAuth handler
- [x] POST /api/auth/forgot-password — generate reset token, log link in dev
- [x] POST /api/auth/reset-password — verify token, update password
- [x] GET+POST /api/events — list events, create event
- [x] GET+PATCH+DELETE /api/events/[id] — single event CRUD
- [x] GET+POST /api/events/[id]/expenses — list (with filters/pagination), add expense
- [x] GET+PATCH+DELETE /api/expenses/[id] — single expense CRUD
- [x] GET+POST /api/events/[id]/members — list members, add member
- [x] PATCH+DELETE /api/events/[id]/members/[userId] — change role, remove member
- [x] GET /api/events/[id]/analytics — all aggregated analytics data
- [x] GET /api/users/search — search users by name/email
- [x] POST /api/query — AI natural language query via Claude API

### Authentication Pages
- [x] /login — Email/password + Google OAuth login + "Forgot password?" link
- [x] /register — Registration with auto sign-in
- [x] /forgot-password — Email input, sends reset link (logs to console in dev)
- [x] /reset-password — Token-validated new password form (1hr expiry)
- [x] Auth layout wrapper

### App Pages & Components
- [x] Root page (redirects to /dashboard or /login)
- [x] Proxy (src/proxy.ts) — protects all non-auth routes (Next.js 16 convention)
- [x] App layout with Navbar (user avatar, dropdown, sign out)
- [x] /dashboard — event list page with EventCard grid
- [x] /events/new — Create event form
- [x] /events/[eventId] — Event detail page with 4 tabs:
  - Expenses tab
  - Analytics tab
  - AI Query tab
  - Members tab

### Components
- [x] EventCard — shows total, expense count, member avatars, role badge
- [x] ExpenseTable — full table with edit/delete, add expense button, loading skeletons
- [x] ExpenseForm — full form (title, amount, date, category, payment method, paid-by, notes)
- [x] PaidByInput — hybrid: search registered users OR type free text name
- [x] SummaryCards — 4 stat cards (total, highest, top spender, most used payment)
- [x] PaymentMethodPie — donut chart by payment method
- [x] SpendingByPersonBar — bar chart by person
- [x] SpendingOverTimeLine — line chart over time
- [x] CategoryBar — bar chart by category
- [x] QueryInterface — AI query input, example prompts, response history
- [x] DynamicChart — renders pie/bar/line chart from AI response
- [x] MembersTab — invite users, change roles, remove members

### Build & Runtime Fixes
- [x] Node.js version pinned to 22 via .nvmrc (system node v14 is too old)
- [x] Recharts Tooltip formatter type fixed (Number(value ?? 0)) in all 5 chart files
- [x] next.config.ts — turbopack.root set to silence workspace warning
- [x] src/middleware.ts → renamed to src/proxy.ts (Next.js 16 deprecation)
- [x] buttonVariants moved to src/lib/button-variants.ts (server component safe)
- [x] DropdownMenuLabel wrapped in DropdownMenuGroup in Navbar (Base UI requirement)
- [x] Dev server tested and running on http://localhost:3000

---

## PENDING / IN PROGRESS

### Deployment
- [ ] Create GitHub repository and push code
- [ ] Connect Vercel to GitHub repo for auto-deploy
- [ ] Set all environment variables in Vercel dashboard:
      DATABASE_URL (Neon prod branch), NEXTAUTH_SECRET, NEXTAUTH_URL (prod URL),
      GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, ANTHROPIC_API_KEY
- [ ] Update Google OAuth redirect URIs to include production domain
- [ ] Add VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID to GitHub Secrets
- [ ] Set up Neon prod branch DATABASE_URL separately from dev
- [ ] Final end-to-end test on production URL

### Nice-to-have (post-deploy)
- [ ] Production email service for forgot-password (Resend / Nodemailer + SMTP)
- [ ] Add ANTHROPIC_API_KEY to Vercel env for production AI queries

---

## ENVIRONMENT VARIABLES REFERENCE

| Variable | Dev value | Production |
|---|---|---|
| DATABASE_URL | Neon dev branch | Neon prod branch |
| NEXTAUTH_URL | http://localhost:3000 | https://your-app.vercel.app |
| NEXTAUTH_SECRET | any random string | openssl rand -base64 32 |
| GOOGLE_CLIENT_ID | from Google Console | same |
| GOOGLE_CLIENT_SECRET | from Google Console | same |
| ANTHROPIC_API_KEY | empty (uses local claude CLI) | your Anthropic API key |

---

## FILE TREE (key files)

```
src/
  app/
    (auth)/
      login/page.tsx
      register/page.tsx
      forgot-password/page.tsx
      reset-password/page.tsx
      layout.tsx
    (app)/
      layout.tsx
      dashboard/page.tsx
      events/
        new/page.tsx
        [eventId]/
          page.tsx
          ExpensesTab.tsx
          AnalyticsTab.tsx
          QueryTab.tsx
          MembersTab.tsx
    api/
      auth/
        [...nextauth]/route.ts
        register/route.ts
        forgot-password/route.ts
        reset-password/route.ts
      events/
        route.ts
        [id]/
          route.ts
          expenses/route.ts
          analytics/route.ts
          members/
            route.ts
            [userId]/route.ts
      expenses/[id]/route.ts
      users/search/route.ts
      query/route.ts
    layout.tsx
    page.tsx
  components/
    layout/Navbar.tsx
    events/EventCard.tsx
    expenses/
      ExpenseTable.tsx
      ExpenseForm.tsx
      PaidByInput.tsx
    charts/
      SummaryCards.tsx
      PaymentMethodPie.tsx
      SpendingByPersonBar.tsx
      SpendingOverTimeLine.tsx
      CategoryBar.tsx
    query/
      QueryInterface.tsx
      DynamicChart.tsx
  lib/
    prisma.ts
    auth.ts
    validations.ts
    claude.ts
    button-variants.ts
    utils.ts
  proxy.ts
  types/index.ts
prisma/
  schema.prisma
.env.example
.nvmrc
.github/workflows/
  ci.yml
  deploy-prod.yml
STATUS.md
```
