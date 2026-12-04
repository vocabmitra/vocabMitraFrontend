# Vocab Mitra (Vocabulary Vault)

**Vocab Mitra** is a competitive-exam vocabulary learning web application built with **React 19**, **TypeScript**, **Vite 8**, **Tailwind CSS v4**, **Zustand v5**, and **Axios**. It helps students preparing for **CAT, CUET, GRE, SSC, and UPSC** master words, phrases, and idioms through visual mnemonics ("Memory Hooks"), interactive flashcard/reel practice, progress tracking, and a **Razorpay-powered Pro subscription model**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework & Build | React 19, TypeScript (~6.0), Vite 8 |
| Styling & UI | Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons |
| Routing | React Router v7 (`BrowserRouter` with lazy-loaded routes) |
| State Management | Zustand v5 (with `persist` middleware for auth, theme, and pricing display config) |
| Forms & Validation | React Hook Form + Zod (`@hookform/resolvers`) |
| HTTP Client | Axios (with JWT Bearer request interceptor & 401/403 response interceptor) |
| Animations & Visuals | GSAP (`@gsap/react`), Lottie (`lottie-react`), OGL |
| Payments | Razorpay Checkout SDK (dynamically loaded on demand) |

---

## Application Features

### 1. Core Learning Platform (Existing Architecture)
- **Public Landing & Catalog**:
  - `/` (`HomePage`) — Marketing showcase, Word of the Day, and deck preview.
  - `/vocabulary` (`VocabPage`) — Paginated vocabulary dictionary (`GET /vocabs/public/all` for guests, `GET /vocabs/private/all/user` for authenticated users) with debounced search, cards-per-page selector, and `OpenVocabCard` modal details.
- **Authentication** (`/auth`, `AuthPage` / `AuthForm`):
  - Sign In (`POST /auth/login`) and Sign Up (`POST /auth/signUp`) with Zod validation and role-based post-login redirects.
- **Learner Workspace** (`/profile/*`, `ProfileLayout`):
  - `/profile` (`DashboardView`) — Learner welcome hub and quick-navigation cards.
  - `/profile/exam-focus` (`CuetFocusPage`) — Exam category hubs (`MBA`, `CUET`, `GOVT`, `DEFENCE`), sub-tabs, and `ShrinkVocabCard` grid.
  - `/profile/bookmarks` (`UserWordListPage`) — Saved words management with search, filtering, and Reel Mode launcher.
  - `/profile/progress` & `/profile/learned` (`ProgressView`) — Revision queue, daily streak, mastery rate, and learned words.
  - `/profile/settings` (`SettingsPage`) — Profile editing (`PATCH /user/update`) and Light/Dark theme switcher (`useThemeStore`).
- **Interactive Practice Modes**:
  - `/practice` (`ReelSessionPage` / `PracticeSessionPage`) — Vertical swipe/wheel/keyboard 3D flip-card reel powered by `usePracticeStore` and Web Speech API pronunciation (`ReelCard`).
  - `/practice/bookmark` (`PracticeBookmarkSessionPage`) — Dedicated flashcard session over bookmarked words with Remembered / Forgot / Skipped stats.

---

### 2. Subscription Model & Razorpay Checkout (Added)
- **Public & Authenticated Pricing Page** (`/plans`, `PlansPage` / `PricingPlansView`):
  - Accessible from the top `Navbar` (**Plans**) for both guests (standalone layout) and logged-in learners (with `ProfileLayout` sidebar).
  - Renders the free starter tier (**Feel It**, `₹0`) alongside dynamic paid plans fetched from `GET /subscription/public`.
  - Highlights the quarterly plan (**Most Popular**) and displays savings badges and effective monthly rates.
  - Displays an active **Vocab Mitra Pro** banner with `subscriptionEndDate` for subscribed users.
- **Server-Driven Razorpay Checkout Flow**:
  1. **Create Order**: Calls `POST /subscription/private/create-order` with `{ subscriptionPlanId }`. Pricing and currency (`amount` in paise) are resolved strictly on the backend.
  2. **Dynamic SDK Loader** (`src/utils/razorpay.ts`): Lazily injects `https://checkout.razorpay.com/v1/checkout.js` only when checkout is initiated.
  3. **Verify Payment & Instant Session Upgrade**: On Razorpay success, calls `POST /subscription/private/verify-payment` with `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature`, and `subscriptionPlanId`. When `verified` is `true`, `useAuthStore.upgradeSubscription()` immediately updates the stored `jwt`, `role` (`SUBSCRIBED_USER`), and `subscriptionEndDate`, preventing stale-JWT `403` errors.
- **Retention Nudge Modal** (`SubscriptionNudgeModal`):
  - Displayed when an unsubscribed user clicks **Start Free** or dismisses the Razorpay checkout modal, offering **"I'll Risk It."** or **"I'll Level Up."** (triggers checkout for the featured plan).
- **Premium Content Gating**:
  - Added `isPremium` support to `Vocab` types, `vocab.api.ts`, and `admin.api.ts`.
  - `VocabCard`, `ShrinkVocabCard`, and `ExamVocabCard` display a `PRO` badge on premium entries.
  - `OpenVocabCard` gates `isPremium` words for unsubscribed/non-admin users with a **View Plans** upgrade prompt.

---

### 3. Admin Console & Pricing Controls (`/admin`, Added & Extended)
Protected by `AdminRoute` (`ADMIN` / `ROLE_ADMIN`), `AdminDashboardPage` provides three management tabs:
1. **Vocabulary Library**:
   - Paginated table (`GET /admin/allVocabs`), create/edit modal (`VocabFormModal` via `POST /admin/addVocab` & `PATCH /admin/update`), delete confirmation (`DELETE /admin/vocabs/:id`), and card preview.
   - **Access Tier Controls**: Filter by **All Tiers / Free Only / Pro Only** and toggle any word's `isPremium` status (`PRO` / `FREE`) in one click directly from the table or inside `VocabFormModal`.
2. **Categories & Taxonomy** (`CategoryTagManager`):
   - View locked system `USE_CASE_TAGS` (`CAT`, `CUET`, `GRE`, `SSC`, `UPSC`) and `VOCAB_TYPES` (`WORD`, `PHRASE`, `IDIOM`).
3. **Subscription Plans & Pricing Model** (`SubscriptionPlanManager`):
   - **KPI Strip**: Active plans count, total orders (`orderCount`), estimated gross revenue, and price range.
   - **Database Plan CRUD**: Create (`POST /admin/addSubscriptionPlan`), edit (`PATCH /admin/updateSubscriptionPlan`), quick inline price update, and delete (`DELETE /admin/deleteSubscriptionPlan`) with OpenAPI constraint validation (`durationInMonths` `1–6`, `planPrice` `>= ₹100`).
   - **Storefront Presentation & Model Overrides** (`useSubscriptionConfigStore`): Customize per-plan subtitles, strikethrough reference prices (for `% OFF` badges), top badges (e.g. `Most Popular`), featured highlighting, CTA labels, feature lists, plan visibility on `/plans`, Free Tier card copy/visibility, and Retention Nudge Modal toggle, plus an inline **Preview `/plans`** modal.

---

## Security Architecture & Hardening

### Token, Session & RBAC Protections
- **Strict JWT Parsing & Fail-Closed Expiry** (`src/utils/jwt.ts`):
  - `parseJwt` validates a 3-segment JWT structure (`header.payload.signature`) and object JSON payload.
  - `isTokenExpired` fails closed (`true`) when a token is missing, malformed, or expired (with a 5-second buffer).
- **Hardened Route Guards** (`src/routes/AdminRoute.tsx`, `src/routes/ProtectedRoute.tsx`, `src/routes/AppRouter.tsx`):
  - `AdminRoute` fails closed unless the JWT payload's own `role` / `roles` / `authorities` claim is `ADMIN` or `ROLE_ADMIN` (never falling back to mutable `localStorage` user objects).
  - Expired-session cleanup (`logout()`) runs inside `useEffect` rather than during render.
  - `AuthRedirect`, `NonAdminRoute`, `Navbar`, `HeroSection`, and `useAuthGate` all validate `!isTokenExpired(token)`.
- **Cross-Tab Session Synchronization** (`src/App.tsx`):
  - Listens for browser `storage` events on `vv-auth-token` and `vv-auth` to immediately log out or rehydrate across open tabs.
- **Axios Auth Interceptor** (`src/api/axiosInstance.ts`):
  - Attaches Bearer JWTs and clears auth state + redirects to `/auth` on `401` (or `403` token-expiry responses).

### Input, XSS, Headers & Logging Hygiene
- **Zod Input Validation & Safe Redirects** (`src/components/auth/AuthForm.tsx`, `src/components/admin/VocabFormModal.tsx`):
  - Client-side length/character limits and post-login `from` redirect validation (`startsWith('/') && !startsWith('//')`).
- **XSS / ReDoS Prevention**:
  - Zero `dangerouslySetInnerHTML`, `innerHTML`, `eval()`, or `document.write()` sinks; external links use `rel="noopener noreferrer"`.
  - `ReelCard.tsx` escapes regex metacharacters in `boldWord()` before constructing `RegExp`.
- **Production-Safe Logging & Error Normalization** (`src/utils/logger.ts`, `src/utils/errorHandler.ts`):
  - Logs are suppressed outside `import.meta.env.DEV`, and API errors are mapped to static user-facing messages (`ERROR_MESSAGES`).
- **Build & HTTP Security Headers** (`vite.config.ts`, `vercel.json`, `index.html`):
  - Production sourcemaps disabled (`build.sourcemap: false`).
  - `vercel.json` enforces `Content-Security-Policy` (allowing `'self'`, Google Fonts, Razorpay Checkout SDK/frames, and HTTPS/local API connections, with `object-src 'none'` and `frame-ancestors 'none'`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Strict-Transport-Security`.

---

## Project Structure

```text
src/
├── api/
│   ├── axiosInstance.ts              # Axios instance + Bearer & 401/403 interceptors
│   ├── endpoints/
│   │   ├── admin.api.ts              # Admin vocab CRUD & subscription plan CRUD
│   │   ├── auth.api.ts               # Login, signup, profile get/update
│   │   ├── subscription.api.ts       # Public plans, Razorpay create-order & verify-payment
│   │   └── vocab.api.ts              # Public/private vocab, bookmark, learned, exam filter
│   └── mock/fixtures/                # Local fallback fixtures when VITE_ENABLE_MOCK_DATA=true
├── components/
│   ├── admin/                        # VocabFormModal, CategoryTagManager, SubscriptionPlanManager
│   ├── auth/                         # AuthForm (Zod login/signup)
│   ├── common/                       # Button, Input, Modal, Skeleton, Toast, ErrorBoundary
│   ├── layout/                       # Navbar, Footer, ProfileLayout & landing sections
│   ├── subscription/                 # PricingPlansView, SubscriptionNudgeModal
│   └── vocab/                        # VocabCard, ShrinkVocabCard, OpenVocabCard, ReelCard, toggles
├── features/                         # UserWordListPage, useVocabList
├── hooks/                            # useAuthGate, useDebounce, useTheme
├── pages/                            # HomePage, VocabPage, PlansPage, AuthPage, Reel/Practice pages
│   ├── admin/                        # AdminDashboardPage
│   └── profile/                      # DashboardView, CuetFocusPage, ProgressView, SettingsPage
├── routes/                           # AppRouter, ProtectedRoute, AdminRoute
├── store/                            # useAuthStore, useVocabStore, usePracticeStore, useThemeStore, useUIStore, useSubscriptionConfigStore
├── types/                            # vocab.types, user.types, subscription.types, api.types
└── utils/                            # constants, jwt, razorpay, logger, errorHandler, errorMessages
```

---

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
# Backend API Base URL
VITE_API_BASE_URL=http://localhost:8080

# Application Metadata
VITE_APP_NAME=Vocab Mitra
VITE_APP_ENV=development

# API Settings
VITE_API_TIMEOUT=10000
# Set to false in production builds
VITE_ENABLE_MOCK_DATA=false

# Razorpay Checkout Public Key
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
```

> **Note:** Make sure the Spring Boot backend enforces JWT signature verification, role checks (`ADMIN` / `SUBSCRIBED_USER`), and server-side stripping of `isPremium` fields (`meaning`, `trick`, `example`) for unsubscribed users—client-side route guards and UI gating are complementary UX/defense-in-depth layers.

---

## Scripts

```bash
# Install dependencies
npm install

# Start Vite dev server
npm run dev

# Type-check & build for production
npm run build

# Run ESLint
npm run lint

# Preview production build
npm run preview
```

### Razorpay Local Testing (Test Mode)
When testing Checkout locally with a Razorpay test key (`rzp_test_...`):
- **Phone / Email**: Any 10 digits (e.g., `9999999999`)
- **Card Number**: `4111 1111 1111 1111`
- **Expiry Date**: Any future date (e.g., `12/28`)
- **CVV**: `123`
- **OTP**: Click **Success** on the Razorpay mock bank page
