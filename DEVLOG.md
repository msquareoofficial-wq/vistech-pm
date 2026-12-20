# Vistech Force — Project OS · DEVLOG

## Sprint 7 — 2026-12-19

### Performance Fixes
- Added `connection_limit=1` to DATABASE_URL — prevents Prisma from creating multiple connections per serverless invocation with PgBouncer
- Project detail page: `project.findUnique` + `user.findMany` now run in parallel via `Promise.all`
- Dashboard page: all 5 DB queries (4 counts + recentProjects) now run in one `Promise.all`

---

## Sprint 6 — 2026-12-15

### Bug Fix — 404 on Reports/Documents/Leaves
- Root cause: `cacheComponents: true` in next.config.ts was incompatible with `export const dynamic = "force-dynamic"`, causing build failure for those pages
- Removed `cacheComponents` and `partialPrefetching` from next.config.ts
- Fixed `isAdmin()` called without required `role` argument in leaves page and API route
- Fixed GanttChart Phase type mismatch — updated to use correct Prisma field names (`phase_name`, `start_date`, `end_date` instead of custom names)
- Fixed `/onboard` prerender error — wrapped `useSearchParams()` component in Suspense boundary

---

## Sprint 5 — 2026-12-15

### Team Invite + Onboarding
- Invite flow: admin sends invite by email + role only (no password)
- `/onboard` page: member sets name, designation, uploads profile photo (DP)
- Avatar upload API → Supabase Storage `avatars` bucket (public)
- Team card: shows real DP photo, name, designation, role badge
- Proxy updated: `/onboard` added to PUBLIC_PATHS

---

## Sprint 4 — 2026-12-15

### Speed + Gantt
- Added loading.tsx skeletons for all pages (dashboard, projects, project detail, leaves, reports, settings, documents)
- Gantt chart on project detail page — planned vs actual bars, today marker
- Fixed `export const instant` → `export const dynamic = "force-dynamic"` on project detail page

---

## Sprint 3 — 2026-12-15

### Auth Fix
- Fixed login issue: Vercel env vars had BOM character (0xFEFF) causing Prisma + Supabase auth failures
- Re-set DATABASE_URL, SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_SUPABASE_ANON_KEY on Vercel via CLI
- Admin user recreated with correct email: admin@vistechforce.com

### New Pages
- `/leaves` — Leave calendar: apply, approve/reject, cancel, stats
- `/reports` — Analytics: project status, task completion, priority breakdown, KPIs
- `/settings` — Profile editor: name, phone, department, hourly rates (PKR + USD)
- `/documents` — Global document browser: all AI-generated docs across projects

### New APIs
- `POST /api/leaves` — Apply for leave
- `GET /api/leaves` — List leaves (admin: all, user: own)
- `PATCH /api/leaves/[id]` — Approve / reject / update
- `DELETE /api/leaves/[id]` — Cancel leave
- `POST /api/projects/check-overdue` — Auto-mark overdue projects
- `PATCH /api/profile` — Update user profile

### Cleanup
- Removed temp reset-pass route
- Fixed login placeholder typo (visteachforce → vistechforce)

---

## Sprint 2 — 2026-12-15

### Project Detail Page
- Phase timeline with click-to-advance
- Tasks panel (create, assign, status update)
- Project members panel
- Estimate panel (AI + manual)
- Documents panel (15 AI document types via Claude claude-sonnet-5-5)

### AI APIs
- `POST /api/ai/documents` — Generate 1 of 15 doc types
- `POST /api/ai/analyze` — Analyze proposal, return cost estimate PKR/USD

---

## Sprint 1 — 2026-12-15

### Foundation
- Next.js 16 + Supabase Auth + Prisma 5 + Tailwind v4
- 13 DB tables via Prisma schema
- Login page, proxy.ts (middleware), DashboardLayout
- Dashboard, Projects list, Team page
- Vercel deployment: https://vistech-pm.vercel.app
- GitHub: https://github.com/msquareoofficial-wq/vistech-pm
