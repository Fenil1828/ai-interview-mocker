<div align="center">
  <img src="./client/public/logo.svg" alt="Kovai Logo" width="210" />

  <h1>Kovai — AI Interview Coach (MERN Stack)</h1>

  <p>
    An end-to-end, AI-powered mock interview platform built with the <strong>MERN Stack</strong> (MongoDB, Express.js, React + Vite, Node.js), <strong>Clerk Core 3</strong> authentication, <strong>Google Gemini AI</strong>, <strong>Razorpay</strong> billing, real-time speech analytics, PDF resume personalization, interactive progress charts, and an animated personal AI assistant.
  </p>

  <p>
    <a href="https://github.com/Fenil1828/ai-interview-mocker"><img src="https://img.shields.io/badge/Stack-MERN-4845D2?style=flat-square" alt="MERN Stack" /></a>
    <img src="https://img.shields.io/badge/Auth-Clerk%20Core%203-6C47FF?style=flat-square" alt="Clerk Core 3" />
    <img src="https://img.shields.io/badge/AI-Gemini%203.5%20Flash%20Lite-4285F4?style=flat-square" alt="Gemini AI" />
    <img src="https://img.shields.io/badge/Payments-Razorpay%20(INR)-0C2451?style=flat-square" alt="Razorpay" />
    <img src="https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel" alt="Vercel" />
  </p>

  <p>
    <strong>Created by:</strong> Fenil Jasani &bull;
    <a href="mailto:jasanifenil18@gmail.com">jasanifenil18@gmail.com</a> &bull;
    <a href="https://github.com/Fenil1828/ai-interview-mocker">GitHub Repository</a>
  </p>
</div>

---

## Table of Contents

1. [Overview](#overview)
2. [Complete Feature List](#complete-feature-list)
3. [System Architecture](#system-architecture)
4. [Tech Stack & Packages](#tech-stack--packages)
5. [Project Folder Structure](#project-folder-structure)
6. [Component-by-Component Reference](#component-by-component-reference)
7. [Frontend Routes](#frontend-routes)
8. [Backend REST API Reference](#backend-rest-api-reference)
9. [MongoDB Database Schemas](#mongodb-database-schemas)
10. [Environment Variables](#environment-variables)
11. [Local Development Setup (Step-by-Step)](#local-development-setup-step-by-step)
12. [Razorpay Test Mode Setup](#razorpay-test-mode-setup)
13. [Gmail Contact Email Setup (Nodemailer)](#gmail-contact-email-setup-nodemailer)
14. [Deploy to Vercel (Backend + Frontend)](#deploy-to-vercel-backend--frontend)
15. [Performance & Code-Splitting](#performance--code-splitting)
16. [Troubleshooting](#troubleshooting)
17. [Author & Contact](#author--contact)

---

## Overview

**Kovai** was migrated from a Next.js / Drizzle / Neon PostgreSQL prototype into a full, scalable **MERN Stack** application with a clean separation between:

- **`client/`** — React 18 + Vite 6 + Tailwind CSS + Framer Motion + Recharts + Clerk Core 3 (`@clerk/react`)
- **`server/`** — Node.js + Express 4 + Mongoose 8 + Clerk JWKS RS256 verification + Google Gemini AI + Razorpay + Nodemailer

All sensitive credentials (MongoDB URI, Gemini API key, Razorpay Secret, Gmail SMTP App Password) stay strictly on the Express backend.

---

## Complete Feature List

### Authentication & Security
- **Clerk Core 3 (`@clerk/react` v6)** — full sign-in, sign-up, user avatar menu, and protected routes using `<ClerkProvider>`, `<Show when="signed-in|signed-out">`, `<SignIn />`, `<SignUp />`, `<UserButton />`, and `<RedirectToSignIn />`.
- **Server-side RS256 JWT Verification** — Express verifies every protected request against Clerk's public JWKS endpoint (`/.well-known/jwks.json`) using Node's built-in `crypto.createPublicKey` + `jsonwebtoken` (no `CLERK_SECRET_KEY` required).
- **Owner-scoped Data Isolation** — users can only view, delete, or analyze their own mock interviews and subscriptions.

### Personalized AI Mock Interviews
- **Role, Tech Stack & Experience Input** — generate tailored Q&A sets powered by **Google Gemini (`gemini-3.5-flash-lite`)**.
- **Resume PDF → Personalized Questions** — drag-and-drop PDF resume upload parsed **privately in the browser** via `pdfjs-dist` (up to 6 pages, max 8 MB). Gemini asks deep, specific follow-ups based on the candidate's real projects, internships, and technical choices.
- **Interview Modes** — choose:
  - **Round Type:** `Technical`, `HR / Behavioral`, `System Design`, `Rapid Fire`
  - **Difficulty:** `Beginner`, `Intermediate`, `Senior`
  - **Countdown Timer:** `Off`, `60s`, `90s`, `120s` per question with Pause, Resume, Reset, smooth Framer Motion progress bar, and color shift (`#4845D2` → amber `< 30s` → pulsing red `< 10s`).
- **Delete Mock Interviews** — top-right `×` button on every Dashboard card opens a confirmation modal and permanently removes both the interview (`mockinterviews`) and its linked answers (`useranswers`) from MongoDB.

### Live Interview Experience
- **Smart Laptop Webcam Selector (`CameraView`)** — automatically detects and skips virtual camera drivers (`DroidCam`, `Iriun`, `OBS Virtual`, `Snap Camera`, `ManyCam`, etc.) and selects your real laptop camera. Includes a manual dropdown switcher and remembers your choice in `localStorage`. Video is **never** recorded or uploaded.
- **Instant Real-Time Speech-to-Text (`useInstantSpeechToText`)** — uses the browser's native Web Speech API (`continuous: true`, `interimResults: true`) for zero-debounce live typing directly inside the answer box, complete with:
  - Pulsing **`LIVE`** badge
  - Animated **5-bar voice-wave equalizer**
  - Glowing `#4845D2` border animation while recording
  - Blinking typing cursor + auto-scroll
  - Editable transcript & manual typing fallback
  - Auto-restart if the browser drops listening mid-sentence
- **Text-to-Speech Interviewer** — click **Listen Question** to hear the active question read aloud via `window.speechSynthesis`.
- **Auto-Save Protection** — answers are automatically evaluated and saved to MongoDB when stopping recording (> 10 characters), when clicking **Save Answer**, or when clicking **Next Question / Previous Question / Question Chip / End Interview** so no answer is ever lost.

### Real-Time Speech Analytics
- Live calculation while speaking and persisted per answer in MongoDB:
  - **Speaking Duration** (`mm:ss`)
  - **Speaking Pace (WPM)** with color-coded status (`Optimal` 105–160 WPM / `Too Slow` / `Too Fast`)
  - **Filler Word Detection** (`um`, `uh`, `er`, `ah`, `like`, `actually`, `basically`, `literally`, `you know`, `sort of`, `kind of`, `i mean`, `so yeah`) with pill breakdown (`"like" ×2`)
  - **Clarity Score (`0–100%`)** with animated progress bar

### Feedback & Executive PDF Reports
- **KPI Summary Grid** — Overall Avg Rating, Answered Count, Avg Pace (WPM), Total Filler Words, and Avg Clarity %.
- **Question-by-Question Evaluation** — collapsible cards showing your rating, speech metrics pills, your answer, ideal sample answer, and Gemini improvement feedback.
- **Empty-State Helpful View** — if an interview has no answered questions yet, displays its generated questions & sample answers alongside an **Answer Questions Now** CTA.
- **Downloadable PDF Report (`jsPDF`)** — dynamically imported on click (zero initial bundle bloat) to generate a branded, multi-page `kovai-report-<role>.pdf` with header band, role metadata, KPI strip, question-by-question evaluations, speech stats, and page numbers.

### Analytics & Progress Charts (`/dashboard/analytics`)
- **Real MongoDB Aggregation API (`GET /api/analytics`)** powering:
  - **5 KPI Cards:** Avg Rating, Mock Rounds (with resume-based count), Avg Pace (WPM), Avg Clarity %, Total Fillers
  - **Practice Streak Badge** (`X-day streak`) computed from real timestamps
  - **Strongest Round vs. Focus Area** insight cards
  - **4 Interactive Recharts Visualizations:**
    1. Rating Trend Across Rounds (`AreaChart`)
    2. Speaking Pace Trend with shaded Optimal 105–160 WPM band (`LineChart`)
    3. Average Rating by Round Type (`BarChart`)
    4. Most Frequent Filler Words (horizontal `BarChart`)

### Practice Question Bank (`/dashboard/questions`)
- Displays every generated question and sample answer grouped by mock interview, with collapsible cards and a one-click **Retake Interview** button.

### Dashboard Workspace (`/dashboard`)
- Personalized Clerk greeting (`Welcome back, <FirstName>`).
- Live **Free Plan `X / 3` usage badge** with animated progress bar (or **`Pro Plan · Unlimited`** when upgraded).
- 3 real KPI cards (Mock Interviews, Practice Questions, Current Plan).
- Primary **Start a New Mock Interview** hero card + **Quick Actions** panel.
- Instant live **Search Bar** filtering previous interviews by role or tech stack.

### Freemium Limit & Razorpay Test Mode Billing (`/dashboard/upgrade`)
- **Free Plan (`₹0/month`):** up to **3 mock interviews** with unlimited retakes. Enforced on **both frontend and backend** (`HTTP 403 LIMIT_REACHED` triggers a clean Upgrade modal).
- **Pro Plan (`₹699/month` or `₹559/month` billed yearly at `₹6,708/year`, Save 20%):** unlimited mock interviews, full Practice Question Bank, exclusive templates, and priority email support.
- **Interactive Billing Toggle** (`Monthly` / `Annual Save 20%`).
- **Real Razorpay Checkout (INR):**
  - Server calculates price safely and calls `https://api.razorpay.com/v1/orders`.
  - Frontend dynamically loads Razorpay Checkout SDK (`#4845D2` theme, prefilled Clerk user email & name).
  - Backend cryptographically verifies HMAC-SHA256 signature with `crypto.timingSafeEqual` and activates **Pro** in MongoDB (`subscriptions`).

### Personal AI Assistant Chatbot (`ChatbotWidget`)
- Floats on **every page** in the bottom-right corner using **Framer Motion**.
- Powered by server-side Gemini (`POST /api/chat`) with Kovai-aware system knowledge (features, plans, pricing, routes, creator Fenil Jasani) and conversation history.
- **Smooth letter-by-letter typewriter streaming** with blinking cursor and bouncing thinking dots.
- **Trendy floating nudge pill** above the launcher button that adapts to the current route (e.g., `"Have a doubt? Ask me"` on `/`, `"Need role ideas?"` on `/dashboard`, `"Questions on Pro?"` on `/dashboard/upgrade`, `"Need score insights?"` on `/dashboard/analytics`).
- **Page-aware quick-prompt suggestion chips** + Clear Chat button + dismissible nudge pill.

### Landing Page, Live Reviews & Contact Us
- **Landing Page (`/`):** Hero with smooth staggered entrance, `FEATURED IN` (vertical stacked on mobile, horizontal on desktop), 3-step `How it Works?` flow, Stats Strip (`200+` sessions, `95%` confidence boost, `0ms` live voice sync, `24/7` coaching), 6 Feature cards, floating Live AI Feedback preview mockup, 12 clickable Role chips, FAQ accordion, minimalist CTA card, and Footer.
- **Live Testimonials Slider & Manual Review Submission (`ReviewSection`):** Infinite right-to-left marquee slider that **pauses on hover** with sleek dark card highlight. Visitors can submit their own 1–5 star review saved in MongoDB (`reviews`), which appears live in the slider immediately.
- **Contact Us Page (`/contact`):** Owner card for **Fenil Jasani** (`jasanifenil18@gmail.com`) with one-click copy email, topic selector cards, interactive validated form (`X / 1500` counter), MongoDB backup (`contactmessages`), **Nodemailer Gmail HTML email delivery**, and animated confirmation state.
- **Mobile Hamburger Menu:** Sticky blurred Header with Framer Motion animated slide-down drawer and smooth icon transitions on mobile screens (`md:hidden`).
- **Dedicated `/dashboard/how` Guide:** 4-step animated timeline, Pro Interview Tips, and Quick Setup Checklist.

---

## System Architecture

```mermaid
flowchart LR
  subgraph Client["React + Vite Client (Vercel)"]
    UI["Pages & Components\n(Framer Motion + Tailwind)"]
    ClerkC["Clerk Core 3\n(@clerk/react)"]
    Speech["Web Speech API\n+ Speech Analytics"]
    Webcam["Smart CameraView\n(react-webcam)"]
    PDFParse["Resume Parser\n(pdfjs-dist)"]
    PDFGen["PDF Report\n(jsPDF lazy-loaded)"]
  end

  subgraph Server["Node.js + Express API (Vercel Serverless)"]
    CORS["CORS + JSON Middleware"]
    AuthMW["Clerk JWKS Auth Middleware\n(RS256 Verification)"]
    Routes["REST Routes\n/interviews • /answers • /analytics\n/payments • /reviews • /chat • /contact"]
  end

  subgraph External["Cloud Services"]
    Mongo["MongoDB Atlas\n(Mongoose)"]
    Gemini["Google Gemini API\n(gemini-3.5-flash-lite)"]
    Razorpay["Razorpay Orders API\n(INR Test Mode)"]
    Gmail["Gmail SMTP\n(Nodemailer)"]
    ClerkJWKS["Clerk JWKS\n(/.well-known/jwks.json)"]
  end

  UI --> ClerkC
  UI --> Speech
  UI --> Webcam
  UI --> PDFParse
  UI --> PDFGen
  ClerkC -->|"Bearer JWT"| CORS
  UI --> CORS
  CORS --> AuthMW
  AuthMW -->|"Verify RS256"| ClerkJWKS
  AuthMW --> Routes
  Routes --> Mongo
  Routes --> Gemini
  Routes --> Razorpay
  Routes --> Gmail
```

---

## Tech Stack & Packages

### Frontend (`client/package.json`)
| Package | Purpose |
| --- | --- |
| `react` / `react-dom` `^18.3.1` | UI rendering |
| `vite` `^6.0.7` | Dev server, HMR, build & manual chunk code-splitting |
| `react-router-dom` `^6.28.1` | Client-side routing with `React.lazy()` |
| `@clerk/react` `^6.22.4` | Clerk Core 3 authentication & session tokens |
| `tailwindcss` `^3.4.17` | Utility-first styling (`#4845D2` primary theme) |
| `tailwindcss-animate` `^1.0.7` | Radix dialog & transition animations |
| `framer-motion` | Smooth page, drawer, modal, card & chatbot animations |
| `recharts` | Interactive analytics charts (`AreaChart`, `LineChart`, `BarChart`) |
| `pdfjs-dist` | Private in-browser PDF resume text extraction |
| `jspdf` | Lazy-loaded executive PDF interview report generator |
| `react-webcam` `^7.2.0` | Live laptop webcam preview |
| `lucide-react` `^0.469.0` | Crisp icon library |
| `@radix-ui/react-dialog` | Accessible modals (Create Interview, Limit Reached, Delete Confirm) |
| `@radix-ui/react-collapsible` | Expandable accordions (Feedback, Question Bank, FAQ) |
| `@radix-ui/react-slot` | Polymorphic UI button composition |
| `class-variance-authority`, `clsx`, `tailwind-merge` | Conditional Tailwind class merging (`cn` utility) |
| `sonner` `^1.7.1` | Toast notifications |
| `react-hook-speech-to-text` | Legacy dependency (replaced at runtime by custom `useInstantSpeechToText`) |

### Backend (`server/package.json`)
| Package | Purpose |
| --- | --- |
| `express` `^4.21.2` | REST API framework (also exported for Vercel serverless) |
| `mongoose` `^8.9.5` | MongoDB Atlas ODM & schema modeling |
| `@google/generative-ai` `^0.21.0` | Google Gemini AI SDK (`gemini-3.5-flash-lite`) |
| `jsonwebtoken` `^9.0.2` | Clerk RS256 JWT decoding & cryptographic verification |
| `nodemailer` | Direct HTML email delivery via Gmail SMTP |
| `cors` `^2.8.5` | Configured CORS for localhost, `CLIENT_URL`, and Vercel app URLs |
| `dotenv` `^16.4.7` | Environment variable loading |
| `moment` `^2.30.1` | Human-readable `DD-MM-yyyy` date formatting |
| `uuid` `^11.0.5` | Unique `mockId` generation per interview |
| `nodemon` `^3.1.9` *(dev)* | Auto-reload backend server during local development |

*(Built-in Node.js modules also used: `crypto` for Clerk JWKS public key conversion & Razorpay HMAC-SHA256 verification, and native `fetch` for Razorpay Orders API and Clerk JWKS lookup.)*

---

## Project Folder Structure

```text
ai-interview-mocker/
├── package.json                        # Root helper scripts (install:all, dev:server, dev:client)
├── .gitignore                          # Excludes node_modules, dist, .env files
├── README.md                           # Full project documentation (this file)
│
├── client/                             # React + Vite frontend
│   ├── .env.example                    # Frontend env template
│   ├── index.html                      # Loads Outfit font, favicon.svg, page title "Kovai"
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js              # Theme tokens & primary #4845D2
│   ├── vercel.json                     # SPA rewrite to /index.html
│   ├── vite.config.js                  # @ alias, /api proxy, manualChunks code-splitting
│   ├── public/
│   │   ├── favicon.svg                 # Custom Kovai voice-wave AI spark favicon
│   │   ├── logo.svg                    # Custom Kovai vector logo
│   │   ├── grid.svg                    # Subtle hero background grid
│   │   └── webcam.png                  # Camera frame placeholder behind video
│   └── src/
│       ├── main.jsx                    # ClerkProvider + React root
│       ├── App.jsx                     # React Router + lazy-loaded pages + global ChatbotWidget
│       ├── index.css                   # Tailwind base, Outfit font, wave/glow/marquee/reveal keyframes
│       ├── data/
│       │   └── planData.js             # Free (₹0) and Pro (₹699/mo, ₹559/mo annual) plan definitions
│       ├── hooks/
│       │   └── useInstantSpeechToText.js  # Direct native Web Speech API hook with auto-restart
│       ├── lib/
│       │   ├── api.js                  # apiRequest() + useApi() Clerk Bearer token hook
│       │   ├── camera.js               # Virtual camera detection, preferred device persistence, error text
│       │   ├── pdfReport.js            # Multi-page executive jsPDF interview report builder
│       │   ├── razorpay.js             # Dynamic Razorpay Checkout SDK loader
│       │   ├── resumeParser.js         # Client-side PDF text extractor using pdfjs-dist worker
│       │   ├── speechAnalytics.js      # Filler word detector, WPM pace, clarity score, duration helper
│       │   └── utils.js                # cn() class-merging helper
│       ├── components/
│       │   ├── CameraView.jsx          # Reusable webcam viewer with auto laptop selection & dropdown
│       │   ├── ChatbotWidget.jsx       # Floating Framer Motion Kovai Assistant + page-aware nudge pill
│       │   ├── Header.jsx              # Sticky navbar + Clerk UserButton + animated mobile drawer
│       │   ├── LandingExtras.jsx       # Stats, Features, Live Preview, Role Chips, FAQ, CTA, Footer
│       │   ├── ProtectedRoute.jsx      # Clerk auth guard for /dashboard/*
│       │   ├── Reveal.jsx              # IntersectionObserver scroll-reveal wrapper
│       │   ├── ReviewSection.jsx       # Infinite RTL marquee slider + manual MongoDB review form
│       │   └── ui/
│       │       ├── button.jsx          # Styled button variants (default, outline, ghost, destructive)
│       │       ├── collapsible.jsx     # Radix Collapsible wrapper
│       │       ├── dialog.jsx          # Radix Dialog modal wrapper
│       │       ├── input.jsx           # Styled input field
│       │       ├── sonner.jsx          # Configured toast notifications
│       │       └── textarea.jsx        # Styled textarea
│       └── pages/
│           ├── Home.jsx                # Landing page (Hero, Featured In, 3-step How it Works, Extras)
│           ├── SignInPage.jsx          # Split-screen Clerk <SignIn /> page
│           ├── SignUpPage.jsx          # Centered Clerk <SignUp /> page
│           ├── DashboardLayout.jsx     # Authenticated shell with Header + centered container
│           ├── Dashboard.jsx           # KPIs, Free/Pro usage bar, Add New card, Quick Actions, List
│           ├── Questions.jsx           # Full Practice Question Bank with collapsible sample answers
│           ├── Analytics.jsx           # Recharts progress graphs, streak badge, round insights
│           ├── Upgrade.jsx             # INR pricing page with billing toggle & Razorpay checkout
│           ├── HowItWorks.jsx          # 4-step guide, Pro Tips, Setup Checklist, minimalist CTA
│           ├── Contact.jsx             # Fenil Jasani owner card, topic selector, direct email form
│           ├── Interview.jsx           # Pre-interview webcam/mic check & role summary
│           ├── StartInterview.jsx      # Live interview studio (Questions + Recording + auto-save)
│           ├── Feedback.jsx            # Executive feedback KPIs, Q&A cards, PDF download
│           ├── NotFound.jsx            # Clean 404 fallback page
│           └── components/
│               ├── AddNewInterview.jsx     # Modal with Resume PDF dropzone, Round/Difficulty/Timer & limit modal
│               ├── InterviewItemCard.jsx   # Card with badges, top-right delete modal, Start/Feedback
│               ├── InterviewList.jsx       # Searchable responsive grid of previous interviews
│               ├── PlanItemCard.jsx        # Pricing card with Free & Razorpay Pro states
│               ├── QuestionsSection.jsx    # Question pills, animated countdown timer, text-to-speech
│               └── RecordAnswerSection.jsx # Webcam + instant voice typing + live speech analytics
│
└── server/                             # Express + MongoDB backend
    ├── .env.example                    # Backend env template
    ├── package.json
    ├── vercel.json                     # Serverless @vercel/node route config
    └── src/
        ├── index.js                    # Express app, smart CORS, cached MongoDB connect, route mounts
        ├── middleware/
        │   └── auth.js                 # Clerk RS256 JWKS token verifier middleware
        ├── models/
        │   ├── MockInterview.js        # Interview schema (includes roundType, difficulty, timer, resume)
        │   ├── UserAnswer.js           # Answer + Gemini feedback + speechMetrics schema
        │   ├── Subscription.js         # Free/Pro plan & Razorpay payment record schema
        │   ├── Review.js               # Landing page user reviews schema
        │   └── ContactMessage.js       # Contact Us inbox backup schema
        ├── routes/
        │   ├── interviews.js           # Create (with 3-free limit & resume prompt), list, get, delete
        │   ├── answers.js              # Evaluate answer via Gemini + save speechMetrics, get feedback
        │   ├── analytics.js            # Aggregate real trends, WPM, fillers, rounds & streak
        │   ├── payments.js             # Plan status, Razorpay create-order & HMAC verify
        │   ├── reviews.js              # Public list & submit landing page reviews
        │   ├── chat.js                 # Gemini-powered Kovai Assistant endpoint
        │   └── contact.js              # Save to MongoDB + Nodemailer HTML email to owner
        └── utils/
            └── gemini.js               # GoogleGenerativeAI wrapper + safe JSON extraction helper
```

---

## Component-by-Component Reference

| Component / Module | Responsibility |
| --- | --- |
| `Header.jsx` | Sticky translucent top bar with Kovai logo, desktop links (`Home`, `Dashboard`, `Questions`, `Analytics`, `Upgrade`, `How it Works?`, `Contact`), Clerk `<UserButton />` / Sign In button, and smooth Framer Motion mobile slide-down menu. |
| `ChatbotWidget.jsx` | Bottom-right global AI assistant with page-aware floating nudge pill, spring open/close panel, quick-prompt chips, thinking dots, and letter-by-letter typewriter streaming. |
| `CameraView.jsx` | Wraps `react-webcam`, detects & skips virtual drivers (e.g., DroidCam), auto-selects real laptop camera, displays switcher dropdown when >1 camera exists, saves preference in `localStorage`, and reports clear errors. |
| `useInstantSpeechToText.js` | Custom hook wrapping native `SpeechRecognition` / `webkitSpeechRecognition` for zero-debounce live typing, interim results, auto-restart, and speaking-activity pulses. |
| `speechAnalytics.js` | Pure analyzer computing `wordCount`, `durationSec`, `wpm`, `paceLabel`, `fillerCount`, `fillerWords`, and `clarityScore` (`0–100`). |
| `resumeParser.js` | Dynamically imported `pdfjs-dist` utility extracting clean text from up to 6 PDF pages entirely in the browser. |
| `pdfReport.js` | Dynamically imported `jsPDF` generator producing a multi-page branded executive report PDF. |
| `AddNewInterview.jsx` | Handles Free-plan limit modal (`3/3`), Resume PDF drag-and-drop, Round Type, Difficulty, Timer selection, and `POST /api/interviews`. |
| `QuestionsSection.jsx` | Renders clickable question chips, Round/Difficulty badges, animated countdown timer (`Pause` / `Resume` / `Reset`), and browser text-to-speech playback. |
| `RecordAnswerSection.jsx` | Combines `CameraView`, instant voice-to-text textbox, live wave equalizer, blinking cursor, real-time Speech Analytics strip, and auto-save flush ref for `StartInterview.jsx`. |
| `InterviewList.jsx` & `InterviewItemCard.jsx` | Live search bar + responsive cards showing badges, tech stack, experience, date, top-right delete confirmation modal, Feedback, and Start buttons. |
| `ReviewSection.jsx` | Infinite right-to-left scrolling marquee that pauses & highlights cards dark on hover, paired with an animated expandable form posting live to MongoDB. |
| `Reveal.jsx` | Lightweight `IntersectionObserver` wrapper triggering smooth fade-and-rise scroll animations. |
| `ProtectedRoute.jsx` | Checks Clerk `isLoaded` / `isSignedIn` and redirects signed-out visitors to `/sign-in`. |

---

## Frontend Routes

| Route | Auth | Page | Description |
| --- | --- | --- | --- |
| `/` | Public | `Home.jsx` | Landing page, hero, `FEATURED IN`, 3-step flow, stats, features, live preview, role chips, review slider & form, FAQ, CTA, footer |
| `/sign-in/*` | Public | `SignInPage.jsx` | Split-screen Clerk sign-in page |
| `/sign-up/*` | Public | `SignUpPage.jsx` | Clerk sign-up page |
| `/contact` | Public | `Contact.jsx` | Owner card (Fenil Jasani) + direct email contact form |
| `/dashboard` | Protected | `Dashboard.jsx` | Workspace overview, KPIs, plan usage bar, Add New modal, Quick Actions, searchable interview list |
| `/dashboard/questions` | Protected | `Questions.jsx` | Practice Question Bank of all generated Q&As |
| `/dashboard/analytics` | Protected | `Analytics.jsx` | Recharts rating, WPM pace, round breakdown, filler words, streak |
| `/dashboard/upgrade` | Protected | `Upgrade.jsx` | INR pricing cards (Free vs Pro) & Razorpay Test Mode checkout |
| `/dashboard/how` | Protected | `HowItWorks.jsx` | 4-step walkthrough, Pro tips, setup checklist |
| `/dashboard/interview/:interviewId` | Protected | `Interview.jsx` | Pre-interview camera check & job details |
| `/dashboard/interview/:interviewId/start` | Protected | `StartInterview.jsx` | Live interview studio with timer, webcam, voice typing & speech analytics |
| `/dashboard/interview/:interviewId/feedback` | Protected | `Feedback.jsx` | Executive feedback KPIs, Q&A evaluation & PDF download |
| `*` | Public | `NotFound.jsx` | Clean 404 page |

---

## Backend REST API Reference

Base URL: `http://localhost:5000` (local) or your deployed Vercel API URL.

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Basic API running message |
| `GET` | `/api/health` | Public | Health check returning `{ status: "ok", dbState }` (`1` = connected) |
| `POST` | `/api/interviews` | Clerk JWT | Generate AI questions (supports `roundType`, `difficulty`, `timerSeconds`, `resumeText`). Enforces Free limit (`403 LIMIT_REACHED` after 3) |
| `GET` | `/api/interviews` | Clerk JWT | List signed-in user's mock interviews (newest first) |
| `GET` | `/api/interviews/:mockId` | Clerk JWT | Fetch single interview details by `mockId` |
| `DELETE` | `/api/interviews/:mockId` | Clerk JWT | Delete interview & all its `useranswers` (owner-scoped) |
| `POST` | `/api/answers` | Clerk JWT | Evaluate answer via Gemini JSON + save answer & `speechMetrics` |
| `GET` | `/api/answers/:mockId` | Clerk JWT | Fetch all saved answers & feedback for an interview |
| `GET` | `/api/analytics` | Clerk JWT | Return overview KPIs, streak, trend series, round/difficulty stats & top fillers |
| `GET` | `/api/payments/status` | Clerk JWT | Return `plan`, `isPro`, `interviewCount`, `freeLimit`, `limitReached`, `razorpayConfigured` |
| `POST` | `/api/payments/create-order` | Clerk JWT | Create server-side Razorpay INR order (`monthly`: ₹699, `annual`: ₹6,708) |
| `POST` | `/api/payments/verify` | Clerk JWT | Verify Razorpay HMAC-SHA256 signature & activate Pro subscription in MongoDB |
| `GET` | `/api/reviews` | Public | Fetch latest 30 user-submitted landing page reviews |
| `POST` | `/api/reviews` | Public | Validate and save a new 1–5 star review |
| `POST` | `/api/chat` | Public | Send message + recent history + current route to Gemini Kovai Assistant |
| `POST` | `/api/contact` | Public | Save message to MongoDB & send HTML email via Gmail SMTP to `CONTACT_TO_EMAIL` |

---

## MongoDB Database Schemas

| Collection / Model | Key Fields |
| --- | --- |
| `mockinterviews` (`MockInterview`) | `mockId` (unique), `jsonMockResp`, `jobPosition`, `jobDesc`, `jobExperience`, `roundType`, `difficulty`, `timerSeconds`, `hasResume`, `resumeFileName`, `createdBy`, `createdAt`, timestamps |
| `useranswers` (`UserAnswer`) | `mockIdRef`, `question`, `correctAns`, `userAns`, `feedback`, `rating`, `userEmail`, `speechMetrics { wordCount, durationSec, wpm, fillerCount, fillerWords[], paceLabel, clarityScore }`, `createdAt`, timestamps |
| `subscriptions` (`Subscription`) | `userId` (unique Clerk ID), `email`, `plan` (`free`/`pro`), `billing` (`monthly`/`annual`), `amount`, `currency` (`INR`), `status`, `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature`, `purchasedAt`, timestamps |
| `reviews` (`Review`) | `name`, `role`, `quote`, `rating` (1–5), `initials`, timestamps |
| `contactmessages` (`ContactMessage`) | `name`, `email`, `topic`, `message`, `emailSent`, timestamps |

---

## Environment Variables

> **Never commit `.env` files to Git.** Both `server/.env` and `client/.env` are listed in `.gitignore`.

### `server/.env` (see `server/.env.example`)
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/ai-interview-mocker?retryWrites=true&w=majority
CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_publishable_key
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
INTERVIEW_QUESTION_COUNT=5
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_secret
CONTACT_TO_EMAIL=jasanifenil18@gmail.com
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_16_char_gmail_app_password
CLIENT_URL=http://localhost:5173
```

### `client/.env` (see `client/.env.example`)
```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_clerk_publishable_key
VITE_API_URL=
VITE_INFORMATION=Enable Video Web Cam and Microphone to Start your AI Generated Mock Interview, It Has 5 question which you can answer and at the last you will get the report on the basis of your answer. NOTE: We never record your video , Web cam access you can disable at any time if you want
VITE_QUESTION_NOTE=Click on Record Answer when you want to answer the question. At the end of interview we will give you the feedback along with correct answer for each of question and your answer to compare it.
```

> Leave `VITE_API_URL=` empty during local dev so Vite proxies `/api` cleanly to `http://localhost:5000`. Set it to your live backend URL (without trailing `/`) in production.

---

## Local Development Setup (Step-by-Step)

### Prerequisites
- **Node.js** `20.9+` *(required by Clerk Core 3)*
- **MongoDB Atlas** free cluster (or local MongoDB)
- **Clerk** application (publishable key)
- **Google AI Studio** Gemini API key
- **Chrome or Edge** browser (for best Web Speech API real-time voice typing)

### 1. Clone the repository
```bash
git clone https://github.com/Fenil1828/ai-interview-mocker.git
cd ai-interview-mocker
```

### 2. Install all dependencies
```bash
npm run install:all
```
*(Or separately: `npm install --prefix server` and `npm install --prefix client`.)*

### 3. Configure environment files
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```
Fill in `MONGODB_URI`, `CLERK_PUBLISHABLE_KEY`, `GEMINI_API_KEY` in `server/.env`, and `VITE_CLERK_PUBLISHABLE_KEY` in `client/.env`.

### 4. Start the backend server
```bash
npm run dev:server
```
Backend runs at **http://localhost:5000** — verify health at `http://localhost:5000/api/health` (`{"status":"ok","dbState":1}`).

### 5. Start the frontend (in a second terminal)
```bash
npm run dev:client
```
Open **http://localhost:5173** in Chrome or Edge.

### Root Scripts
| Command | Action |
| --- | --- |
| `npm run install:all` | Install both `server/` and `client/` dependencies |
| `npm run dev:server` | Run Express backend with `nodemon` |
| `npm run dev:client` | Run Vite React frontend with HMR |
| `npm run build:client` | Build production frontend into `client/dist/` |
| `npm run start:server` | Start production Express server (`node src/index.js`) |

---

## Razorpay Test Mode Setup

1. Sign in to **Razorpay Dashboard** and toggle the top switch to **Test Mode**.
2. Go to **Settings → API Keys → Generate Test Key**.
3. Copy **Key ID** (`rzp_test_...`) and **Key Secret** into `server/.env` (and your Backend Vercel Environment Variables):
   - `RAZORPAY_KEY_ID=rzp_test_...`
   - `RAZORPAY_KEY_SECRET=...`
4. Restart the backend. On `/dashboard/upgrade`, clicking **Upgrade to Pro** opens the real Razorpay Test Checkout modal (no real money is charged in Test Mode).

---

## Gmail Contact Email Setup (Nodemailer)

Messages submitted on `/contact` are **always saved** in MongoDB (`contactmessages`). To also receive each submission directly in your Gmail inbox:

1. Open your **Google Account → Security → 2-Step Verification** (ensure it's enabled).
2. Open **App passwords**, create one named `Kovai`, and copy the 16-character password.
3. Add to `server/.env` (and Backend Vercel Environment Variables):
   - `CONTACT_TO_EMAIL=jasanifenil18@gmail.com`
   - `SMTP_USER=jasanifenil18@gmail.com`
   - `SMTP_PASS=<your_16_char_app_password>`
4. Restart the backend. Emails include `replyTo` set to the sender's email so hitting **Reply** in Gmail responds straight to them.

---

## Deploy to Vercel (Backend + Frontend)

### Step 0 — Allow Vercel IPs in MongoDB Atlas
- **MongoDB Atlas → Network Access → Add IP Address → Allow Access from Anywhere (`0.0.0.0/0`)**.

### Step 1 — Deploy Backend (`server`)
1. Import `Fenil1828/ai-interview-mocker` on https://vercel.com/new.
2. Set **Root Directory** to **`server`** and **Framework Preset** to **`Other`**.
3. Add all variables from `server/.env` (do **not** set `PORT` — Vercel assigns it automatically).
4. Click **Deploy** and test `https://<your-backend>.vercel.app/api/health` → `{"status":"ok","dbState":1}`.

### Step 2 — Deploy Frontend (`client`)
1. Import the same repo again on https://vercel.com/new.
2. Set **Root Directory** to **`client`** and **Framework Preset** to **`Vite`**.
3. Add all variables from `client/.env` and set:
   - `VITE_API_URL=https://<your-backend>.vercel.app` *(no trailing `/`)*
4. Click **Deploy**. (`client/vercel.json` automatically handles SPA route refreshes.)

### Step 3 — Set CORS Origin on Backend
- In your **Backend** Vercel project → **Settings → Environment Variables**, set:
  ```env
  CLIENT_URL=https://<your-frontend>.vercel.app,http://localhost:5173
  ```
- **Redeploy** the backend project. *(Vercel deployments matching `https://ai-interview-mocker*.vercel.app` and `https://kovai*.vercel.app` are already allowed automatically.)*

---

## Performance & Code-Splitting

`client/vite.config.js` and `client/src/App.jsx` use `React.lazy()` + dynamic imports + `manualChunks`:
- **Initial app entry chunk:** ~`144 kB` (~`44.6 kB` gzip) — over **11× smaller** than the unsplit bundle.
- **Lazy-loaded on demand:**
  - `pdfReport.js` (`jsPDF` + `html2canvas` + `DOMPurify`) loads only when clicking **Download PDF Report**.
  - `resumeParser.js` (`pdfjs-dist` + worker) loads only when uploading a PDF resume.
  - `recharts` loads only on `/dashboard/analytics`.
  - Every secondary route and the `ChatbotWidget` load asynchronously in small chunks.

---

## Troubleshooting

| Issue | Solution |
| --- | --- |
| **Webcam shows black or "Start DroidCam"** | Kovai automatically skips virtual cameras and shows a **Camera** dropdown below the video. Pick your laptop's Integrated/HD Webcam, or set it as default in browser Site Settings → Camera. |
| **Camera doesn't open at all** | Open via `http://localhost:5173` (or HTTPS), allow Camera permission in the address bar, check Windows Settings → Privacy & security → Camera, and close Zoom/Teams/Camera apps. |
| **Live voice-to-text doesn't type** | Use **Google Chrome** or **Microsoft Edge** (Web Speech API has limited support in other browsers), allow Microphone access, or type manually into the textbox. |
| **Clerk says "outdated version / Core 2"** | Ensure `client/package.json` uses **`@clerk/react`** (Core 3) with `<Show when="signed-in|signed-out">` — not the deprecated `@clerk/clerk-react`. |
| **Chatbot or API fails on Vercel (CORS)** | Confirm `VITE_API_URL` on the Frontend Vercel project points to your Backend Vercel URL (no trailing `/`), and set `CLIENT_URL` on the Backend Vercel project to your Frontend URL, then redeploy. |
| **Gemini returns `404 Not Found` for model** | Set `GEMINI_MODEL=gemini-3.5-flash-lite` in `server/.env` (older `1.5-flash` / `2.5-flash` models are unavailable on newer keys). |
| **MongoDB Compass can't connect** | Use your Atlas `mongodb+srv://...` URI (not `localhost:27017`), replace `<db_password>` without `< >` brackets, and ensure your IP is allowed in Atlas Network Access. |

---

## Author & Contact

<div align="left">
  <strong>Fenil Jasani</strong> — Founder &amp; Full Stack Developer<br />
  Location: Gujarat, India (IST · UTC+5:30)<br />
  Email: <a href="mailto:jasanifenil18@gmail.com">jasanifenil18@gmail.com</a><br />
  GitHub: <a href="https://github.com/Fenil1828/ai-interview-mocker">github.com/Fenil1828/ai-interview-mocker</a><br />
  In-App Contact Form: <code>/contact</code>
</div>

---

<p align="center">
  Built with care for job seekers everywhere &bull; <strong>Kovai.</strong>
</p>
