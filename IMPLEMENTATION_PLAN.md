# Poppix AI (Poppets) — Master Implementation Plan

> [!CAUTION]
> **CRITICAL ENGINEERING MANDATE (READ BEFORE WRITING ANY CODE)**
>
> **1. ZERO RAW CODE OR SYSTEM ERRORS SHOWN TO USERS:**
> EVERY SINGLE FEATURE, API ROUTE, SERVER ACTION, FORM, AND UI INTERACTION MUST CATCH ALL EXCEPTIONS AND MAP THEM TO CLEAR, HUMAN-READABLE ERROR MESSAGES (E.G., *"Couldn't upload your image — please use a JPG, PNG, or WebP file under 5 MB."*). NEVER EXPOSE STACK TRACES, POSTGRES/SUPABASE ERROR CODES, `TypeError`, OR RAW JSON ERRORS IN THE UI.
>
> **2. UTMOST DEPTH & FULL EDGE-CASE HANDLING — NO SURFACE-LEVEL IMPLEMENTATIONS:**
> EVERY FEATURE MUST WORK END-TO-END WITH REAL SUPABASE DATA AND HANDLE ALL EDGE CASES: EXPIRED SESSIONS, DOUBLE-CLICKS / DUPLICATE SUBMISSIONS, FILE SIZE & MIME VALIDATION, EMPTY STATES, LOADING SKELETONS, OPTIMISTIC UI ROLLBACK ON FAILURE, BLOCKED-USER ISOLATION, PAGINATION BOUNDARIES, AND MOBILE/DESKTOP RESPONSIVENESS.
>
> **3. STRICT THEME, FONT & ANIMATION PRESERVATION:**
> THE ENTIRE APP MUST USE THE EXACT SAME COLOR PALETTE (`#121211`, `#181817`, `#222220`, `#2a2a28`, `#97c459`, `#a8e05f`, `#5f9e23`, `#f3f2ee`, `#a9a9a3`), `Plus Jakarta Sans` TYPOGRAPHY, AND MOTION/ANIMATION LANGUAGE AS THE POPPIX AI LANDING PAGE — APPLIED TO A RESPONSIVE **LINKEDIN-STYLE 3-COLUMN COMMUNITY LAYOUT**.

---

## 1. Product Overview & Architecture Decisions

**Poppix AI** is a **100% free community platform for the marketing ecosystem** (marketers, content creators, influencers, YouTubers, SMMs, agencies, freelancers, SEO & paid media pros).

### Core Architectural Decisions
1. **Separate Repository:** All application code, SQL migrations, and documentation live inside `d:\Visual Code\BrandCliqs\poppix` (separate Git repo from `BrandCliqs`).
2. **Codebase Rules (`RULES.md`):**
   - Every code file **<= 250–300 lines** (hyper-modular folder and file structure).
   - **`lucide-react`** for all UI icons.
   - **`recharts`** for Super Admin analytics and charts.
   - All database SQL files stored in `poppix/DB SQL Queries/` with strict numeric prefixes (`001_...sql`, `002_...sql`, etc.), ready for sequential execution in the **Supabase Web SQL Editor**.
3. **Latest Supabase Authentication & API Key Architecture (Future-Proof — No Legacy Migration Needed):**
   - Supabase is deprecating legacy JWT-based `anon` and `service_role` keys. We will **exclusively** use the new key model from Day 1:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`) — client/browser & RLS-bound server calls.
     - `SUPABASE_SECRET_KEY` (`sb_secret_...`) — strictly server-only (`src/lib/supabase/admin.ts`), never imported in client components (returns `401` if leaked to browser).
   - Use `@supabase/ssr` (`createBrowserClient` and `createServerClient` with Next.js `cookies()`) + Next.js session-refresh proxy/middleware.
   - Always verify identity on the server with `supabase.auth.getUser()` (never trust `getSession()` alone on the server).
4. **Storage Buckets (Supabase S3-Compatible Storage):**
   - `avatars` (Public read, authenticated owner write/delete, max 5 MB, images only): Profile pictures & cover banners.
   - `post-media` (Public read, authenticated owner write/delete, max 10 MB images / 50 MB videos): User post images and videos.
   - `curated-media` (Public read, Super Admin write/delete only): Content Lab & Pop Insights media.
5. **Shared Pages Between Landing Page & Product:**
   - **Legal Pages** (`/legal/privacy-policy`, `/legal/terms-of-service`, `/legal/community-guidelines`, `/legal/cookie-policy`, `/legal/content-policy`, `/legal/data-policy`, `/legal/reporting-policy`, `/legal/security`, `/legal/copyright`) are shared by both the landing page footer and the in-app footer/links.
   - **SMM Links** (Instagram, LinkedIn, X/Twitter, YouTube, Facebook) appear consistently in the shared footer/SMM bar across pages.
   - **POP Care** is a **persistent bottom-right corner support chatbot/widget** inside the app (no separate landing page).

---

## 2. Target Hyper-Modular Folder Structure

```text
poppix/
├── DB SQL Queries/
│   ├── 001_extensions_and_enums.sql
│   ├── 002_profiles_and_career_sections.sql
│   ├── 003_posts_likes_comments_shares.sql
│   ├── 004_connections_blocks_chat.sql
│   ├── 005_content_lab_insights_care.sql
│   ├── 006_admin_moderation_audit.sql
│   └── 007_storage_buckets_and_policies.sql
├── src/
│   ├── app/
│   │   ├── (public)/                    # Landing page + shared legal pages
│   │   ├── (auth)/                      # /login, /signup, /forgot-password, /reset-password
│   │   ├── (app)/                       # Authenticated LinkedIn-style 3-column shell
│   │   │   ├── feed/                    # Pop Space Feed (For You / Network)
│   │   │   ├── connect/                 # Pop Connect (Discover, Requests, Connections)
│   │   │   ├── chat/                    # Direct Messaging
│   │   │   ├── my-posts/                # Dedicated user posts view
│   │   │   ├── profile/[username]/      # Public & editable profile
│   │   │   ├── content-lab/             # Static/Admin-curated AI marketing videos & media
│   │   │   ├── insights/                # Static/Admin-curated Internal & External insights
│   │   │   └── settings/                # Change password, Blocked members, Logout
│   │   ├── (admin)/admin/               # Super Admin Console (server-gated)
│   │   └── api/                         # Route handlers (auth callback, upload, health, etc.)
│   ├── lib/
│   │   ├── supabase/                    # browser.ts, server.ts, admin.ts, middleware.ts
│   │   ├── errors/                      # errorMap.ts, safeAction.ts, apiResponse.ts
│   │   └── validators/                  # zod / input & file validation helpers
│   ├── services/                        # Pure server/DB query modules per domain
│   ├── components/
│   │   ├── app-shell/                   # TopNav, LeftProfileRail, RightRail, PopCareWidget
│   │   ├── feed/                        # PostComposer, PostCard, CommentDrawer, ShareModal
│   │   ├── profile/                     # ProfileHeader, ExperienceList, EducationList, etc.
│   │   ├── connect/                     # MemberCard, RequestList
│   │   ├── chat/                        # ConversationList, ChatThread
│   │   ├── admin/                       # AdminSidebar, AnalyticsCharts (recharts), ModerationQueue
│   │   └── ui/                          # Reusable buttons, modals, toasts, skeletons, ErrorBanner
│   └── styles/                          # Modular CSS extending landing page tokens
└── IMPLEMENTATION_PLAN.md
```

---

## 3. Sequential Implementation Phases

### Phase 0: Environment, Latest Supabase Setup & Error Infrastructure
**Goal:** Configure `@supabase/ssr`, latest `sb_publishable_` / `sb_secret_` keys, and the global error-handling layer before building any feature.
1. Install `@supabase/supabase-js`, `@supabase/ssr`, `zod`, and `recharts`.
2. Create `.env.example` and configure `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SECRET_KEY`
   - `NEXT_PUBLIC_SITE_URL`
3. Build `src/lib/supabase/`:
   - `browser.ts` (`createBrowserClient` using publishable key)
   - `server.ts` (`createServerClient` using publishable key + `cookies()`)
   - `admin.ts` (`createClient` using `SUPABASE_SECRET_KEY`, `persistSession: false`, server-only guard)
   - `session.ts` (Next.js proxy/middleware refreshing auth cookies & protecting `(app)` and `(admin)` routes)
4. **Build Global Error & Edge-Case Layer (`src/lib/errors/`):**
   - `errorMap.ts`: Maps Supabase Auth errors (`invalid_credentials`, `email_not_confirmed`, `user_already_exists`, `weak_password`, `over_request_rate_limit`), Postgres codes (`23505` duplicate, `23503` FK, `42501` RLS), Storage errors (file too large, unsupported MIME), and network timeouts to **friendly, actionable user messages**.
   - `safeAction.ts`: Wrapper for all Server Actions & API routes returning `{ ok: true, data } | { ok: false, message, fieldErrors? }` — logs technical details server-side only, never to the client.
   - `ErrorBoundary.tsx` & `app/error.tsx` & `app/not-found.tsx`: Branded dark/lime fallback screens with "Try again" / "Go home" actions.

---

### Phase 1: Database Schema, RLS Policies & Storage (`DB SQL Queries/`)
**Goal:** Run sequenced SQL files `001`–`007` in Supabase Web SQL Editor with strict Row Level Security (RLS) on every table.
1. `001_extensions_and_enums.sql`: `pgcrypto`, enums for `user_role` (`member`, `super_admin`), `connection_status` (`pending`, `accepted`, `declined`), `media_type` (`image`, `video`), `report_status` (`open`, `reviewed`, `resolved`, `dismissed`), `insight_scope` (`internal`, `external`), `lab_category`.
2. `002_profiles_and_career_sections.sql`:
   - `profiles` (`id` FK `auth.users`, `username` unique, `full_name`, `headline`, `bio`, `marketing_role`, `marketing_interests text[]`, `avatar_url`, `cover_url`, `contact_email`, `website_url`, `role`, `is_banned`, `profile_views`, `created_at`, `updated_at`)
   - Auto-create `profiles` row trigger on `auth.users` insert.
   - `profile_experiences`, `profile_education`, `profile_certifications`, `profile_skills`, `profile_honors` (all linked to `profile_id` with RLS: public read for non-banned profiles, owner write/edit/delete).
3. `003_posts_likes_comments_shares.sql`:
   - `posts` (`id`, `author_id`, `content`, `media_url`, `media_type`, `repost_of_id`, `likes_count`, `comments_count`, `shares_count`, `is_hidden`, `created_at`, `updated_at`)
   - `post_likes` (`post_id`, `user_id`, unique constraint) + trigger updating `likes_count`.
   - `post_comments` (`id`, `post_id`, `author_id`, `content`, `created_at`) + trigger updating `comments_count`.
   - `post_shares` (`id`, `post_id`, `user_id`, `created_at`) + trigger updating `shares_count`.
   - RLS: Exclude posts from blocked users and banned authors.
4. `004_connections_blocks_chat.sql`:
   - `connections` (`id`, `requester_id`, `addressee_id`, `status`, unique pair constraint).
   - `blocked_users` (`blocker_id`, `blocked_id`, unique constraint) — prevents seeing each other's posts, profiles, or sending messages.
   - `conversations` & `conversation_participants` & `messages` (`id`, `conversation_id`, `sender_id`, `body`, `read_at`, `created_at`) with RLS enforcing only accepted connections (and non-blocked) can message.
5. `005_content_lab_insights_care.sql`:
   - `content_lab_items` (`id`, `title`, `description`, `category`, `media_type`, `media_url`, `thumbnail_url`, `is_published`, `created_by`, `created_at`) — Super Admin managed.
   - `pop_insights` (`id`, `title`, `summary`, `body`, `scope` [`internal`|`external`], `source_label`, `is_published`, `created_by`, `created_at`) — Super Admin managed.
   - `care_tickets` (`id`, `user_id`, `topic`, `message`, `status`, `admin_reply`, `created_at`) + `contact_submissions` (wires the landing page Contact Us form to real DB storage!).
6. `006_admin_moderation_audit.sql`:
   - `reports` (`id`, `reporter_id`, `target_type` [`post`|`comment`|`user`], `target_id`, `reason`, `status`, `reviewed_by`, `created_at`).
   - `admin_audit_logs` (`id`, `admin_id`, `action`, `target_type`, `target_id`, `metadata`, `created_at`).
7. `007_storage_buckets_and_policies.sql`:
   - Create `avatars`, `post-media`, and `curated-media` buckets + MIME/size/owner RLS policies.

---

### Phase 2: Authentication & Onboarding
**Goal:** Seamless, secure auth matching the Poppix dark/lime theme.
1. **Pages:** `/signup`, `/login`, `/forgot-password`, `/reset-password`, `/api/auth/callback`.
2. **Flows & Edge Cases:**
   - Signup creates `auth.users` + `profiles` (via trigger) and routes to `/onboarding` if profile is incomplete (`full_name` / `marketing_role` missing).
   - Clear inline validation (email format, password strength, matching confirm password) + friendly server error banners.
   - Disable submit buttons with loading spinners to prevent duplicate requests.
   - Redirect authenticated users away from `/login` and `/signup` to `/feed`; redirect unauthenticated users away from `(app)` routes to `/login` with `?next=...`.
   - Wire the landing page Header/Hero/CTA `Login`, `Sign Up`, and `Get the App` buttons to real routes (`/login`, `/signup`, and an app-install/PWA info modal).

---

### Phase 3: LinkedIn-Style App Shell, Theme & Shared Legal/SMM Pages
**Goal:** Build the authenticated 3-column responsive shell preserving exact landing page colors, typography, and animations.
1. **Top Sticky Header (`TopNav.tsx`):**
   - Poppix logo, global search bar (search members & posts), 4 primary nav tabs with `lucide-react` icons: **Pop Space Feed**, **Pop Connect**, **Chat** (with live unread badge), **Me** (Profile / My Posts / Settings / Logout; plus **Admin Console** link if `super_admin`).
   - Mobile bottom navigation bar (`<= 768px`) for thumb-friendly switching between Feed, Connect, Chat, and Profile.
2. **3-Column LinkedIn Layout (`(app)/layout.tsx`):**
   - **Left Rail:** User profile card (cover banner, avatar, name, headline, bio snippet, quick stats, **My Posts** link, **Settings** icon). Collapses cleanly on tablet/mobile.
   - **Center Column:** Active page content (Feed, Connect, Chat, My Posts).
   - **Right Rail:** **Pop Insights** quick card (latest internal/external highlights) + **Content Lab** spotlight + **SMM Tags** (Instagram, LinkedIn, X, YouTube, Facebook) + **Legal links**.
3. **POP Care Corner Widget (`PopCareWidget.tsx`):**
   - Floating bottom-right lime/charcoal chat bubble on all `(app)` pages: interactive FAQ/guide chatbot + direct "Submit a Care Ticket" form saved to `care_tickets`.
4. **Shared Legal Pages (`/legal/[slug]`):**
   - Single source of truth for Privacy Policy, Terms of Service, Community Guidelines, Cookie Policy, Content Policy, Data Policy, Reporting Policy, Security, and Copyright Information — linked from both Landing Page and App Shell.

---

### Phase 4: User Profile, Career Sections, My Posts & Settings
**Goal:** Full profile management, media uploads, dedicated My Posts view, and account settings.
1. **Profile Page (`/profile/[username]` & `/profile`):**
   - Owner can edit: Avatar & Cover image (uploaded to `avatars` bucket with client-side crop/preview, MIME & 5 MB validation, old file cleanup), Full Name, Username (live availability check), Headline, Bio, Marketing Role, Marketing Interests, and Contact Info (owner-editable).
   - Career sections (Add / Edit / Delete modals with optimistic updates & rollback):
     - **Experience**
     - **Education**
     - **Marketing Specialized Courses & Certificates**
     - **Skills**
     - **Honors & Awards**
   - Public view for other members: Connect / Pending / Connected / Message / Block / Report actions.
2. **Dedicated My Posts (`/my-posts`):**
   - Shows all posts authored or shared by the current user, with Edit, Delete (with confirmation modal & media cleanup from `post-media`), and engagement counts.
3. **Settings (`/settings`):**
   - **Change Password** (verifies current password, enforces strength, friendly feedback).
   - **Blocked Members** (list of blocked users with one-click Unblock).
   - **Logout** (clears session & redirects cleanly).

---

### Phase 5: Pop Space Feed (Posts, Images, Videos, Likes, Comments, Shares)
**Goal:** Core dynamic community feed with zero raw errors and complete edge-case coverage.
1. **Post Composer (`PostComposer.tsx`):**
   - Create text posts with optional **Image** (JPG/PNG/WebP/GIF up to 10 MB) or **Video** (MP4/WebM up to 50 MB) uploaded directly to `post-media` bucket with upload progress indicator, cancel/remove preview, and error recovery.
   - Empty-post guard (must have text or media).
2. **Feed Stream (`FeedList.tsx`):**
   - `For You` (all community posts) and `Network` (posts from accepted connections + self) tabs.
   - Cursor-based pagination ("Load more" / infinite scroll) so large feeds stay fast.
   - Excludes blocked users and hidden/banned content via RLS.
3. **Post Interactions (`PostCard.tsx`):**
   - **Pop (Like):** Optimistic toggle with rollback on failure.
   - **Comment:** Expandable comment drawer with real-time/persisted comments, delete own comment, character limit.
   - **Share / Repost:** Repost to your own feed with optional commentary + "Copy post link" with toast confirmation.
   - **Owner Actions:** Edit post text, Delete post (deletes storage media too).
   - **Safety Actions:** Report post or Block author (immediately removes author's content from feed).

---

### Phase 6: Pop Connect & Real-Time Chat
**Goal:** Networking and 1-to-1 messaging for marketers.
1. **Pop Connect (`/connect`):**
   - **Discover Marketers:** Filter by marketing role (Digital Marketers, Creators, Influencers, YouTubers, SMMs, Agencies, etc.) or search by name/skills.
   - **Requests:** Incoming requests (Accept / Decline) and Sent requests (Withdraw).
   - **My Network:** List of accepted connections + quick "Message" button + "Remove connection".
   - Edge cases: Prevent duplicate requests, prevent connecting with blocked users, handle simultaneous requests gracefully.
2. **Chat (`/chat`):**
   - Left conversation list + right message thread (responsive split-view on mobile).
   - Powered by **Supabase Realtime** (`postgres_changes` on `messages`) for instant delivery + unread badge in `TopNav`.
   - Enforces connection & block status (if a user is blocked, messaging is disabled with a clear notice).

---

### Phase 7: Content Lab, Pop Insights & Landing Page Contact Wiring
**Goal:** Deliver the static/curated spaces and connect the landing page Contact Us form.
1. **Content Lab (`/content-lab`):**
   - Browse Super Admin-curated AI marketing videos, images, and GIFs filtered by category, with clean modal media player and zero broken media states.
2. **Pop Insights (`/insights`):**
   - Toggle between **Internal Insights** (within Poppix community) and **External Insights** (wider marketing world), with detail reader drawer.
3. **Landing Page Contact Form:**
   - Wire `ContactSection.tsx` on the landing page to `/api/contact` -> `contact_submissions` table (with rate limiting & friendly confirmation).

---

### Phase 8: Super Admin Console (`/admin`)
**Goal:** Complete platform governance and analytics, strictly server-gated (`role = 'super_admin'`).
1. **Admin Overview (`/admin`):**
   - KPI cards (Total Users, Posts Today, Active Connections, Open Reports, Care Tickets).
   - **`recharts`** analytics charts (Daily Signups, Posts & Engagement trend, Role distribution).
2. **User Management (`/admin/users`):**
   - Search members, view profile details, Ban / Unban user, Promote/Demote admin (with audit log entry).
3. **Moderation Queue (`/admin/moderation`):**
   - Review reported posts, comments, and users; Hide/Delete content, Dismiss report, or Ban offender.
4. **Content Lab & Pop Insights CMS (`/admin/content-lab`, `/admin/insights`):**
   - Create, edit, publish/unpublish, and delete Content Lab media items (uploading to `curated-media` bucket) and Pop Insights articles.
5. **POP Care & Contact Inbox (`/admin/support`):**
   - View and reply to user `care_tickets` and landing page `contact_submissions`.

---

### Phase 9: Comprehensive Edge-Case QA, Responsive Testing & Verification
1. Verify every file in `src/` is **<= 250–300 lines**.
2. Verify `npm run build`, `npm run lint`, and TypeScript strict checks pass with zero errors.
3. Test all flows across **Desktop (1440px)**, **Tablet (768px)**, and **Mobile (375px)**:
   - Auth flows, expired session handling, wrong password/email feedback.
   - Image & video upload limits, invalid file types, network failure recovery.
   - Post CRUD, Like/Comment/Share, My Posts sync.
   - Connect/Accept/Block isolation across Feed, Profile, and Chat.
   - Super Admin gating (non-admin redirected cleanly with 403/redirect, zero data leak).
