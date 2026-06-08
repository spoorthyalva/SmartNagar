# 🏙️ SmartNagar

**A modern civic issue reporting platform that empowers citizens to report, track, and resolve local infrastructure problems — and helps government officials manage them efficiently.**

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)](https://vitejs.dev)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?logo=supabase)](https://supabase.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Demo Mode](#demo-mode)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup (Supabase)](#database-setup-supabase)
- [Deployment](#deployment)
- [Pages & Routes](#pages--routes)
- [Key Components](#key-components)
- [AI Integration](#ai-integration)
- [Internationalization](#internationalization)
- [Contributing](#contributing)

---

## Overview

SmartNagar bridges the gap between citizens and municipal authorities. Citizens can report civic issues (potholes, water leaks, broken streetlights, etc.) with photos and precise GPS coordinates. Government officials can review, assign, and resolve these issues through a dedicated admin dashboard.

The app runs in **two modes**:
- **Demo Mode** — fully functional offline experience using mock data stored in localStorage (no backend required)
- **Production Mode** — powered by Supabase for real authentication, a PostgreSQL database, real-time notifications, and media storage

---

## Features

### 👤 Citizen Features
- 📸 **Report Issues** — Submit civic problems with title, description, category, urgency, GPS location, and optional photo/video
- 🤖 **AI Moderation** — Gemini AI automatically analyzes uploaded images to suggest category, urgency, and a caption
- 🗺️ **Interactive Map** — Browse all reported issues on a Leaflet-powered map with status filters
- 📍 **Nearby Issues** — Find issues geographically close to you with duplicate detection when reporting
- ⬆️ **Upvote Issues** — Community voting to prioritize the most impactful problems
- 💬 **Comment** — Engage with issue threads
- 🏆 **Leaderboard & Points** — Earn points for reporting; unlock badges (City Hero, Top Reporter, Problem Solver)
- 📢 **Notifications** — Real-time alerts for status changes, upvote milestones, and badges
- 📊 **Analytics** — City-wide resolution trends, category breakdowns, and regional statistics
- 📖 **Success Stories** — Browse resolved issues to see civic impact
- 📝 **Draft Autosave** — Issue drafts are auto-saved every 5 seconds and restored on return
- 🌐 **Multilingual** — UI available in English, Hindi, Marathi, Kannada, Malayalam, Tamil, and Telugu

### 🏛️ Government / Admin Features
- 🛡️ **Admin Dashboard** — Overview of all issues with real-time status updates
- 🔄 **Status Management** — Move issues through the pipeline: `Reported → In Review → Assigned → In Progress → Resolved`
- ⏰ **SLA Tracking** — Overdue issues are highlighted for accountability
- 📈 **Analytics Access** — Full analytics dashboard with resolution rate over time
- 🖼️ **Before/After Slider** — Visual proof of resolution with a comparison image slider

### 🔐 Auth & Security
- Email/password signup and login
- Google OAuth (when Supabase is configured)
- Row Level Security (RLS) enforced on all Supabase tables
- Account deletion with full data cascade cleanup

---

## Demo Mode

SmartNagar works completely **without a backend** in Demo Mode. All data is stored in `localStorage` and persists between sessions.

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| 🟢 Citizen | `citizen@smartnagar.demo` | `demo123` |
| 🔵 Government Official | `admin@smartnagar.demo` | `demo123` |

> On the Login page, click **"Citizen"** or **"Government"** buttons to auto-fill credentials, then click **Login**.

### Demo Data Includes
- 8 pre-seeded civic issues across multiple categories and statuses
- 4 demo users (2 citizens, 1 government official, 1 extra citizen)
- Timeline events, comments, and notifications
- City-wide analytics data

### Demo Account Deletion
In Demo Mode, deleting your account removes your user record and all associated data from `localStorage`. Refreshing will confirm the account is gone (you'll need to re-login with different credentials or sign up fresh).

---

## Tech Stack

| Category | Technology |
|----------|-----------|
| **Framework** | React 19 + TypeScript 6 |
| **Build Tool** | Vite 8 |
| **Styling** | Tailwind CSS 4 + custom design tokens |
| **Animations** | Framer Motion 12 |
| **Routing** | React Router DOM 7 |
| **Backend/Auth** | Supabase (PostgreSQL + Auth + Realtime + Storage) |
| **Maps** | Leaflet + React-Leaflet |
| **Charts** | Recharts |
| **AI** | Google Gemini API |
| **Icons** | Lucide React |
| **i18n** | i18next + react-i18next |
| **UI Primitives** | Radix UI |
| **QR Code** | qrcode.react |
| **Linting** | ESLint + typescript-eslint |

---

## Project Structure

```
smartnagar/
├── public/
├── src/
│   ├── components/
│   │   ├── civibot/          # AI assistant mascot component
│   │   ├── issues/           # Issue cards, AI reasoning panel, timeline slider
│   │   ├── layout/           # Navbar, Footer
│   │   ├── map/              # Leaflet map wrapper
│   │   └── ui/               # Design system (Button, Card, Input, Badge, etc.)
│   ├── contexts/
│   │   ├── AuthContext.tsx   # Authentication state + demo/Supabase login
│   │   └── NotificationContext.tsx  # Notification state + toast system
│   ├── i18n/                 # Translation files (en, hi, mr, kn, ml, ta, te)
│   ├── lib/
│   │   ├── ai-moderation.ts  # Gemini API integration
│   │   ├── draft-storage.ts  # Report draft autosave/restore
│   │   ├── mock-data.ts      # Demo data + localStorage-backed CRUD store
│   │   ├── supabase.ts       # Supabase client factory
│   │   └── utils.ts          # cn(), formatDate, haversineDistance, etc.
│   ├── pages/
│   │   ├── AdminDashboard.tsx
│   │   ├── AnalyticsPage.tsx
│   │   ├── FeedPage.tsx
│   │   ├── IssueDetailPage.tsx
│   │   ├── LandingPage.tsx
│   │   ├── LeaderboardPage.tsx
│   │   ├── LoginPage.tsx
│   │   ├── MapPage.tsx
│   │   ├── ReportPage.tsx
│   │   ├── SignupPage.tsx
│   │   └── SuccessStoriesPage.tsx
│   ├── types/                # Shared TypeScript types and constants
│   ├── App.tsx               # Root router + providers
│   ├── main.tsx
│   └── index.css             # Global styles + Tailwind directives
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql        # Tables, indexes, RLS policies
│       └── 002_user_deletion_and_triggers.sql  # Account deletion + notification triggers
├── .env.example
├── package.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/smartnagar.git
cd smartnagar

# Install dependencies
npm install

# Start the development server
npm run dev
```

The app will be available at `http://localhost:5173`.

> **No environment variables required for Demo Mode.** Just run `npm run dev` and use the demo credentials above.

---

## Environment Variables

Create a `.env` file in the project root to enable Production Mode with Supabase:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_GEMINI_API_KEY=your-gemini-api-key
```

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_SUPABASE_URL` | For production | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | For production | Supabase anonymous public key |
| `VITE_GEMINI_API_KEY` | Optional | Google Gemini API key for AI image moderation |

> ⚠️ If `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are not set, the app automatically falls back to **Demo Mode**.

---

## Database Setup (Supabase)

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the migration files in order:

```sql
-- Step 1: Core schema
-- Run: supabase/migrations/001_initial_schema.sql

-- Step 2: Account deletion + notification triggers
-- Run: supabase/migrations/002_user_deletion_and_triggers.sql
```

3. In **Storage**, create a public bucket named `issue-media`
4. In **Authentication → Providers**, enable Email and optionally Google OAuth

### Database Schema

```
auth.users (Supabase managed)
    └── public.users (profile)
            ├── public.issues
            │       ├── public.timeline_events
            │       ├── public.comments
            │       ├── public.upvotes
            │       └── public.notifications
            └── public.badges
```

All tables have **Row Level Security (RLS)** enabled:
- Issues are publicly readable; only authors can create/delete their own
- Government/admin users can update any issue's status
- Notifications are private per user
- Badges and upvotes are publicly readable

### Auto Provisioning Demo Accounts (Supabase Mode)

If you're running in Supabase mode and try to log in with the demo credentials (`citizen@smartnagar.demo` / `demo123`), SmartNagar will automatically sign up and provision those accounts in your Supabase project on first login.

---

## Deployment

### Vercel (Recommended)

```bash
npm run build
# Deploy the dist/ folder to Vercel
```

Or connect your GitHub repo directly to Vercel and set environment variables in the Vercel dashboard.

### Other Platforms

The `dist/` folder is a standard static site. Deploy it to Netlify, Cloudflare Pages, or any static host. Make sure to configure SPA redirect rules:

**`vercel.json`** (if deploying to Vercel manually):
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

**Netlify `_redirects`**:
```
/*  /index.html  200
```

---

## Pages & Routes

| Route | Page | Auth Required |
|-------|------|:---:|
| `/` | Landing Page — Hero, features, CTA | No |
| `/login` | Login — email, Google OAuth, demo fill buttons | No |
| `/signup` | Sign Up — create citizen account | No |
| `/nearby` | Feed — paginated issue list with filters | No |
| `/map` | Interactive Map — all issues on Leaflet map | No |
| `/trending` | Trending Issues — sorted by upvotes | No |
| `/analytics` | City Analytics — charts and statistics | No |
| `/stories` | Success Stories — resolved issue highlights | No |
| `/report` | Report Issue — full form with AI analysis | ✅ Citizen |
| `/issues/:id` | Issue Detail — timeline, comments, upvote | No |
| `/leaderboard` | Top Citizens — points rankings | No |
| `/admin` | Admin Dashboard — status management | ✅ Government |

---

## Key Components

### `CiviBot`
The friendly AI mascot that provides contextual tips and guidance throughout the app. Rendered as an animated bot character with speech bubbles.

### `IssuesMap`
Leaflet-based interactive map with custom markers color-coded by urgency. Supports click-to-select-location when reporting and browsing modes.

### `AIReasoningPanel`
Displays the AI moderation results after image upload — category, urgency, confidence score, and reasoning.

### `BeforeAfterSlider`
A drag-to-compare image slider used in issue detail pages to visually demonstrate resolution.

### `ResolutionTimeline`
Step-by-step status tracker showing an issue's journey from `Reported` to `Resolved`.

### `NotificationProvider`
Global context that manages real-time notification updates via Supabase Realtime channels (Production Mode) or a pub/sub mock in Demo Mode. Also powers the toast notification system.

---

## AI Integration

SmartNagar uses **Google Gemini** (`gemini-1.5-flash`) to analyze uploaded issue photos:

- **Civic relevance check** — Is this actually a civic issue?
- **Category suggestion** — Roads, Water, Sanitation, Electricity, etc.
- **Urgency detection** — Low / Medium / High / Critical
- **Auto caption generation** — A descriptive title for the issue
- **Confidence score** — How confident the AI is in its assessment

The AI result is shown in the `AIReasoningPanel` and pre-fills form fields, which the user can override before submitting.

> If `VITE_GEMINI_API_KEY` is not set, a mock AI moderation function is used instead (returns realistic random results).

---

## Internationalization

The UI supports **7 languages** via `i18next`:

| Code | Language |
|------|----------|
| `en` | English |
| `hi` | हिंदी (Hindi) |
| `mr` | मराठी (Marathi) |
| `kn` | ಕನ್ನಡ (Kannada) |
| `ml` | മലയാളം (Malayalam) |
| `ta` | தமிழ் (Tamil) |
| `te` | తెలుగు (Telugu) |

Language can be switched at any time via the 🌐 globe icon in the navbar. The selection persists via `i18next`'s `localStorage` backend.

---

## Scripts

```bash
npm run dev       # Start development server (localhost:5173)
npm run build     # TypeScript compile + Vite production build
npm run lint      # Run ESLint
npm run preview   # Preview production build locally
```

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Run lint and build: `npm run lint && npm run build`
5. Commit: `git commit -m 'feat: add my feature'`
6. Push: `git push origin feature/my-feature`
7. Open a Pull Request

---

## License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">
  <strong>Built with ❤️ to make cities smarter, one issue at a time.</strong>
</div>
