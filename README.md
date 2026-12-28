# Poppix AI

**Marketing that pops. Where marketers pop.**

Poppix AI is a free community platform built for the marketing ecosystem—digital marketers, content creators, influencers, YouTubers, social media managers, agencies, and freelancers.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **Styling:** Modular CSS (`src/styles/`) with Light theme by default and an optional Dark theme toggle (`[data-theme="dark"]`)
- **Backend & Database:** Supabase (PostgreSQL, Row Level Security, `@supabase/ssr`, Storage, Realtime) using the Publishable (`sb_publishable_...`) and Secret (`sb_secret_...`) API key model
- **Icons & Charts:** `lucide-react` and `recharts`
- **Validation:** `zod`

---

## Key Features

### Public Website
- **Landing Page (`/`):** Hero with interactive P-bubble pop animation, role selector, 5-space interactive platform explorer, Story/Vision/Mission, Why Poppix, Pop Crew, CTA band, and Contact Us form (`/api/contact`).
- **Careers (`/careers`):** Overview with *See Open Roles* jump link.
- **Dedicated Legal Pages:** `/privacy-policy`, `/terms-of-service`, `/community-guidelines`, `/cookie-policy`, `/content-policy`, `/data-policy`, `/reporting-policy`, `/privacy-guidelines`, `/security`, and `/copyright`.

### Community App (LinkedIn-Style 3-Column Layout)
- **Authentication & Onboarding:** `/signup`, `/login`, `/forgot-password`, `/reset-password`, and `/onboarding` with admin-managed designation categories.
- **Pop Space Feed (`/feed` & `/my-posts`):** Create posts with text, up to **3 photos**, or **1 video**; image zoom lightbox; Like (Pop), Comment, Share (generates public `/post/[id]` links viewable without logging in), and Report.
- **Pop Connect (`/connect`):** Discover and search marketers, send/accept/decline connection requests, and view live pending request count badges in the navigation bar.
- **Real-Time Chat (`/chat`):** 1-to-1 messaging restricted to accepted connections, powered by Supabase Realtime.
- **Content Lab (`/content-lab`):** Admin-curated AI marketing videos with captions, Likes, Comments, and Share.
- **Insights (`/insights`):** Read-only **Product Updates** and **Marketing Insights** (blogs & case studies).
- **Profile (`/profile` & `/profile/[username]`):** Profile details, avatar/cover uploads, **Campaign Highlights**, **Skill Badges** (with peer endorsements), **Marketing Toolkit**, and user posts.
- **POP Care Widget & Settings (`/settings`):** Bottom-right support ticket widget, password change, and sign out.

### Super Admin Console (`/admin`)
Server-gated (`role = 'super_admin'`) console with:
- **Overview (`/admin`):** KPI cards and 7-day activity charts (`recharts`).
- **Users (`/admin/users`):** Search and ban/unban members.
- **Categories (`/admin/categories`):** Full CRUD for signup/profile designation categories.
- **Content Lab (`/admin/content-lab`):** Upload AI videos with captions and view Likes/Comments stats.
- **Insights CMS (`/admin/cms`):** Publish or save drafts for Product Updates and Marketing Insights (with Rich Text Editor).
- **Moderation & Support (`/admin/moderation`, `/admin/support`):** Review flagged reports, POP Care tickets, and Contact Us submissions.

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
SUPABASE_SECRET_KEY=sb_secret_your_key_here
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 3. Set Up Supabase Database & Storage
Run the SQL files in `DB SQL Queries/` **in numerical order (`001` through `013`)** inside your **Supabase Dashboard → SQL Editor**:
1. `001_extensions_and_enums.sql`
2. `002_profiles_and_career_sections.sql`
3. `003_posts_likes_comments_shares.sql`
4. `004_connections_blocks_chat.sql`
5. `005_content_lab_insights_care.sql`
6. `006_admin_moderation_audit.sql`
7. `007_storage_buckets_and_policies.sql`
8. `008_role_grants.sql`
9. `009_public_post_shares_and_multi_images.sql`
10. `010_chat_requires_connection.sql`
11. `011_enable_realtime_messages.sql`
12. `012_content_lab_insights_categories.sql`
13. `013_profile_proof_skills_tools.sql`

To grant Super Admin access to an account, set `role = 'super_admin'` on that user's row in `public.profiles` via the Supabase Table Editor.

### 4. Run Locally & Verify
```bash
npm run dev      # Start development server at http://localhost:3000
npm run lint     # Run ESLint
npm run build    # Create production build
```
