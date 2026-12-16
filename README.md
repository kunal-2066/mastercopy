# Creators.app — Login & Bookings Frontend Assignment

Pixel-accurate implementation of the **Creator Registration & Login** and **Bookings & Availability** flows from the Figma assignment, built with React, Vite, TypeScript, and Tailwind CSS v4.

---

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 6
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`) with centralized design tokens (`src/styles/tokens.css`)
- **Routing:** React Router v7 (`vercel.json` SPA fallback included)
- **Icons & Assets:** Original exported Figma SVG/PNG assets (`src/assets/`) + `lucide-react`
- **Testing:** Playwright (`@playwright/test`) E2E & visual audit suite

---

## Implemented Flows & Screens

### 1. Creator Registration & Login (`src/pages/auth/`)
- **Lo-Fi Landing (`/`)**: Entry navbar (`Sign In`, `Join as a Creator`), hero (`Get Started`, `Learn More`), and blurred backdrop under auth routes.
- **Email & Phone Entry (`/auth`)**: Toggle between `Email` (`Continue with Email` + Google/Apple OAuth buttons) and `Mobile number` (`Send Code`), plus invalid email validation.
- **Existing Account Login (`/auth/password`)**: Editable email pill, back navigation, password visibility toggle, `Forgot password?`, and wrong-password validation.
- **Password Recovery (`/auth/reset-password`)**: `Reset your password` (`Send Reset Link`) → `Check your inbox` (`Back to Log In` + `Didn't get it? Resend link`).
- **New Account Creation (`/auth/create-password`)**: Password strength validation (`8+` characters, letter, number, symbol) with inline error handling.
- **Phone OTP Verification (`/auth/otp`)**: 6-digit auto-advancing/paste-ready OTP boxes, `00:30` resend countdown timer, and incorrect-code error state.
- **Profile Completion & Cropper (`/onboarding/profile`)**: Circular avatar upload with interactive zoom/pan circular photo cropper (`Crop your photo`), file-size (`>5MB`), missing-photo, upload-failed recovery, and taken-username error states with clickable handle suggestions.
- **Website Preview & Customizer (`/onboarding/website`)**: Live browser mockup (`creators.app/<username>`) with interactive theme colors (`Purple`, `Charcoal`, `Orange`, `Red`), font families (`Geist`, `Figtree`, `DM Sans`, `Urbanist`), feed filters, and onboarding completion.

### 2. Bookings & Availability (`src/pages/bookings/`)
- **First-Time Intro (`/bookings/intro`)**: Dark hero card with floating booking preview card and 2-step setup checklist (`Set hours & prices`, optional `Let AI take brand calls` modal).
- **Availability & Pricing (`/bookings/availability`)**:
  - Mon–Sun `Weekly hours` toggle and slot management
  - Inline `+` time-slot editor with `(In use)` conflict grey-out
  - `Copy` hours popover (including `Same hours` already-matched state)
  - `Add unavailable days` calendar range modal with booked-call conflict warnings
  - `Booking rules` (`Break between calls`, `Notice before a booking`, `Book up to`, `Reset to recommended`) & `Barter collaborations` card
  - `Pricing` tab, `Saving...` loading state, green saved toast, floating booking-link pill, and unsaved-changes confirmation modals on back navigation or tab switch
- **Calls Management (`/bookings`)**:
  - 4 top KPI cards + `Brands | Fans` audience switcher + `Past calls` modal
  - `NEEDS YOUR RESPONSE` cards with escrow/slot-race indicators, `View details` 500px slide-over drawer, `Decline` modal (reason pills, 300-char message, booking-link toggle, automatic refund notice), and post-decline green toast with `Undo`
  - `UPCOMING` calls list + `⋯` actions menu + `Cancel all upcoming calls` confirmation + dark `Next call` widget
  - Call timing states: `scheduled` (`Opens at 3:50 PM`), `join-window` (`Starts in 8 min` / `Join call`), and `live` (`• Live` / `Join now`), launching an interactive pre-call lobby/live session modal
- **Global Any-Page Call Notifications (`/home`, `/bookings`, etc.)**: Floating top-right pre-call (`STARTS IN 10 MIN`) and live (`• LIVE NOW`) notifications.
- **Public Booking Link Preview (`/book/:username`)**: Fan/brand booking submission page linked from the sidebar and floating availability pill.

---

## Demo Walkthrough & Simulated States

Authentication and booking persistence run purely on the frontend (`src/services/authService.ts` and `src/data/mockBookings.ts`) with no external backend required:

- **Existing Creator Login (`/auth`):** Enter `aanya@example.com` → password `Creator@123` (any other password triggers the incorrect-password error).
- **New Creator Signup (`/auth`):** Enter any unregistered email (e.g. `new.creator@example.com`) → set a strong password → complete profile & crop photo → customize website → Bookings Intro.
- **Phone OTP (`/auth` → `Use Mobile Number`):** Enter `000000` or `999999` to trigger `"That code didn't match. Try again."`; any other 6-digit code succeeds.
- **Profile Error States (`/onboarding/profile`):**
  - Type username `aanya` to trigger `"This username is already taken."` with clickable suggestions.
  - Submit without a photo to trigger `"A profile photo is required"`.
  - Upload a file `> 5MB` to trigger file-size validation, or a file named `fail.png` to trigger `"Upload failed"` recovery.
- **Call Timing & Global Notifications:** Use the `⋯` menu on an upcoming call row on `/bookings`, the helper controls on `/home`, or query params such as `/bookings?view=calls&state=join-window`, `/bookings?view=calls&state=live`, `/home?notify=upcoming`, and `/home?notify=live`.

---

## Local Development

```bash
# Install dependencies
npm install

# Start Vite dev server
npm run dev

# Typecheck & build for production
npm run lint
npm run build

# Preview production bundle locally
npm run preview
```

---

## Testing (Playwright)

```bash
# Install Playwright Chromium (first time only)
npx playwright install chromium

# Run full E2E & visual audit suite (builds/serves preview automatically)
npm run test:e2e
```

---

## Deployment (Vercel)

`vercel.json` is preconfigured with SPA rewrites (`/(.*) -> /index.html`) so all React Router routes resolve cleanly in production.

1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep the default Vite preset (`Build Command: npm run build`, `Output Directory: dist`).
4. No environment variables are required.
