# AI-Assisted Development Log — StudyFlow

* **Course:** Software Development I (`CSE-2340`)
* **Assessment:** Mini Project 5–6 (Campus Workspace: React SPA, Authentication and Cloud Notes)
* **Student:** Tanzim Mahmud (`C253141`, Section `3DM`)
* **Institution:** International Islamic University Chittagong (IIUC) — Department of CSE
* **Live URL:** <https://studyflow-uni.vercel.app>
* **GitHub Repository:** <https://github.com/Tanzim141/studyflow>

---

## 1. Task Understanding

The objective of Mini Project 5–6 was to extend our earlier Secure Login Portal and Notes work into a complete, campus-facing **React Single Page Application (SPA)** called **StudyFlow**. The application needed to provide:

* A public landing page (`/`) introducing the workspace with clear sign-in and registration entry points.
* Institutional authentication (`/login`, `/register`) restricted strictly to verified `ac.bd` email addresses (including university subdomains such as `student@iiuc.ac.bd`).
* A private workspace (`/dashboard`, `/notes`, `/notes/new`, `/notes/:id/edit`) protected by persistent auth state and email-verification checks, backed by a single Cloud Firestore collection (`notes`) with user-scoped security rules.
* A clean, responsive UI built with reusable components and ShadCN/ui primitives, deployed to Vercel with environment-variable safety.

---

## 2. AI Assistance Used

AI coding assistance was used as a productivity and review partner throughout development, while all architecture, Firebase setup, and final verification were checked manually:

* **Component & UI Structuring:** Assisting with responsive layout structure (`Layout`, `Navbar`, `Footer`), dark/light theme support, and integrating ShadCN/ui components (`Button`, `Input`, `Textarea`, `Alert`, `Dialog`) consistently across pages.
* **Authentication & Route Guarding:** Reviewing `AuthContext.jsx` logic for `onAuthStateChanged` persistence, `sendEmailVerification()`, `reload()` verification refresh, and institutional domain regex validation (`/@([a-z0-9-]+\.)*ac\.bd$/i`).
* **Firestore CRUD & Security Rules:** Drafting and verifying user-scoped Firestore queries (`where("userId", "==", user.uid)`), document schema (`title`, `content`, `userId`, `createdAt`), and matching Firestore Security Rules.
* **Requirement Audit & Documentation:** Cross-checking the codebase against the `MP5_MP6_Combined_Mini_Project.pdf` rubric and structuring `README.md` and this development log.

---

## 3. Implementation Decisions

* **Client-Side Routing (`App.jsx`, `vercel.json`):** Implemented React Router with `/`, `/about`, `/login`, `/register`, protected routes (`/dashboard`, `/notes`, `/notes/new`, `/notes/:id/edit`), and a `*` fallback (`NotFound`). Added `vercel.json` rewrites (`/(.*) -> /index.html`) so direct visits and page refreshes on nested routes work on Vercel.
* **Firebase Authentication (`src/firebase.js`, `AuthContext.jsx`):** Stored all Firebase Web SDK keys in `VITE_FIREBASE_*` environment variables (with `.env` excluded via `.gitignore` and `.env.example` committed). Enforced `.ac.bd` domain validation and compulsory `emailVerified` status before granting access to protected routes.
* **Firestore `notes` Schema (`Notes.jsx`, `NoteForm.jsx`, `Dashboard.jsx`):** Used a single `notes` collection where every note stores `title` (String), `content` (String), `userId` (Firebase UID), and `createdAt` (`serverTimestamp()`), plus an optional `course` tag for Dashboard filtering. Queries filter by `userId == user.uid` and are reinforced by Firestore Security Rules.
* **ShadCN/ui Integration:** Used ShadCN/ui `Button` for actions, `Input` and `Textarea` for forms/search, `Alert` for error and verification feedback, and `Dialog` in `Notes.jsx` to replace `window.confirm()` with an accessible delete confirmation modal.

---

## 4. Testing Performed

The following end-to-end checks were performed locally and on the live Vercel deployment:

* **Registration & Domain Validation:** Verified that non-`ac.bd` emails are rejected with an inline `Alert` message, while valid institutional emails create an account and trigger `sendEmailVerification()`.
* **Email Verification Gate:** Confirmed that unverified accounts cannot access `/dashboard` or `/notes` and are redirected/prompted until the verification link is clicked and status is refreshed.
* **Login & Page Refresh Persistence:** Verified sign-in with a verified `.ac.bd` account and confirmed that refreshing the browser on `/dashboard` or `/notes` preserves the authenticated session via `onAuthStateChanged`.
* **Notes CRUD & Isolation:** Tested creating, viewing, editing, searching, and deleting notes (via the ShadCN `Dialog` confirmation), confirming changes persist in Firestore and only belong to the signed-in user's `userId`.
* **Sign-Out Protection:** Verified that signing out clears the session and immediately blocks access to `/dashboard` and `/notes`, redirecting back to `/login`.

---

## 5. One Error Investigated and Fixed

* **Error Encountered:** After deploying the application to Vercel at `https://studyflow-uni.vercel.app`, Firebase Authentication threw `auth/unauthorized-domain` when attempting authentication actions on the live URL.
* **Root Cause:** Firebase Authentication blocks requests from custom or production hostnames unless the domain is explicitly whitelisted in the project's authorized domains list (by default only `localhost` and Firebase's default hosting domains are authorized).
* **Resolution:** Opened **Firebase Console → Authentication → Settings → Authorized domains**, added `studyflow-uni.vercel.app`, and re-tested registration, login, and password reset on the live Vercel deployment—confirming the error was resolved.

---

## 6. Personal Reflection

Building StudyFlow connected frontend SPA architecture with real-world cloud authentication and security boundaries. I learned how client-side route guards (`ProtectedRoute`) and UI validation only improve user experience, while true data protection relies on **Firestore Security Rules** verifying `request.auth`, `email_verified`, the `@ac.bd` domain, and document ownership (`userId == request.auth.uid`). Integrating ShadCN/ui components cleanly and troubleshooting deployment-specific issues like `auth/unauthorized-domain` and SPA rewrites on Vercel gave me practical confidence in shipping production React applications.
