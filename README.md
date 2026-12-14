# StudyFlow — Campus Workspace

**Structured notes for focused university learning.**

* **Live Deployed Application:** <https://studyflow-uni.vercel.app>

* **GitHub Repository:** <https://github.com/Tanzim141/studyflow>

## Student & Course Details

* **Course:** Software Development I (`CSE-2340`)

* **Assessment:** Mini Project 5–6 (Campus Workspace: React SPA, Authentication and Cloud Notes)

* **Institution:** International Islamic University Chittagong (IIUC) — Department of CSE

* **Student Name:** Tanzim Mahmud

* **Student ID:** `C253141` (Section: `3DM`)

## Project Description

**StudyFlow** is a React Single Page Application (SPA) and cloud-synced personal workspace built for university students. It restricts access exclusively to verified institutional email addresses ending in `ac.bd` (such as `student@iiuc.ac.bd`) and provides a private dashboard and personal notes manager backed by Firebase Authentication and Cloud Firestore.

## Features

### Part A — React Single Page Application (MP5)

* **Client-Side SPA Routing:** Built with Vite, React, and React Router supporting `/`, `/login`, `/register`, `/dashboard`, `/notes`, and a `*` fallback not-found route.

* **Reusable Component Architecture:** Modular layout, navigation bar with active route indication and sign-out action, summary cards, note form, and note items powered by React props and state.

* **ShadCN/ui & Responsive Design:** Uses ShadCN/ui components (`Button`, `Input`, `Textarea`, `Dialog`, `Alert`) with Tailwind CSS for a clean, responsive layout on mobile and desktop screens.

### Part B — Firebase Authentication & Firestore (MP6)

* **Institutional Domain Enforcement (`@ac.bd`):** Validates `ac.bd` email addresses during registration and sign-in on both the UI and Firestore Security Rules.

* **Compulsory Email Verification:** Sends a verification email on registration and blocks unverified users from accessing protected routes.

* **Persistent Auth State & Route Protection:** Maintains authentication across browser reloads; restricts `/dashboard` and `/notes` to authenticated, email-verified `@ac.bd` users and prevents access after sign-out.

* **Personal Notes CRUD (`notes` collection):** Create, read, update, and delete personal notes scoped strictly to the authenticated user's `userId` (UID).

### Route Plan

| Path | Access Level | Page Purpose | 
| ----- | ----- | ----- | 
| `/` | Public | Campus Workspace landing page with sign-in and registration links | 
| `/login` | Public | Institutional user sign-in interface | 
| `/register` | Public | New institutional user registration (`@ac.bd`) | 
| `/dashboard` | Protected | Private workspace welcome overview and note summary | 
| `/notes` | Protected | Personal notes management (add, view, edit, delete) | 
| `*` | Public Fallback | Not-found fallback page | 

## Installation Steps

1. **Clone the repository**

   ```
   git clone https://github.com/Tanzim141/studyflow.git
   cd studyflow
   
   ```

2. **Install project dependencies**

   ```
   npm install
   
   ```

3. **Set up environment variables**
   Copy `.env.example` to `.env` in the root directory and configure your Firebase keys (detailed below).

4. **Run the local development server**

   ```
   npm run dev
   
   ```

## Environment-Variable Instructions

All Firebase Web SDK credentials are stored in environment variables so no secrets are exposed in version control or the submission ZIP.

1. Create a `.env` file in the root directory matching `.env.example`:

   ```
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   
   ```

2. Keep `.env.example` with sample placeholders in the repository, and ensure `.env` and `node_modules` are ignored via `.gitignore`.

## Firebase Configuration

1. **Firebase Web SDK Initialization:** Configured in `src/firebase/config.js` (or `src/lib/firebase.js`) reading `import.meta.env.VITE_FIREBASE_*` variables.

2. **Authentication Setup:**

   * Enabled **Email/Password** provider in **Firebase Console → Authentication → Sign-in method**.

   * Enabled email verification workflow using `sendEmailVerification()` upon account registration.

   * Added `studyflow-uni.vercel.app` under **Authentication → Settings → Authorized domains**.

3. **Firestore Database Collection (`notes`):**
   Uses a single Firestore collection named `notes` with the required schema:

   | Field | Type | Expected Value | 
   | ----- | ----- | ----- | 
   | `title` | `String` | Note title | 
   | `content` | `String` | Note body text | 
   | `userId` | `String` | Firebase Authentication UID of the owner | 
   | `createdAt` | `Timestamp` | Firestore server timestamp | 

## Firestore Rules

The following security rules are published in **Firebase Console → Firestore Database → Rules** to enforce authentication, verified email status, the `@ac.bd` domain rule, and user-specific document ownership:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isVerifiedInstitutionalUser() {
      return request.auth != null
        && request.auth.token.email_verified == true
        && request.auth.token.email.matches('.*@(.*\\.)?ac\\.bd$');
    }

    match /notes/{noteId} {
      allow read, update, delete: if isVerifiedInstitutionalUser()
        && resource.data.userId == request.auth.uid;

      allow create: if isVerifiedInstitutionalUser()
        && request.resource.data.userId == request.auth.uid
        && request.resource.data.title is string
        && request.resource.data.content is string;
        && request.resource.data.createdAt is timestamp;
    }
  }
}

```

## Deployment Steps

1. Push the clean source repository (without `node_modules` or `.env`) to GitHub.

2. Import the repository into **Vercel** and configure the `VITE_FIREBASE_*` environment variables under **Project Settings → Environment Variables**.

3. Configure SPA fallback rewrites (`vercel.json` routing all paths to `/index.html`) so direct visits or browser refreshes on `/dashboard` and `/notes` resolve properly.

4. Deploy to production (`https://studyflow-uni.vercel.app`) and authorize the domain in Firebase Authentication.

5. Verify registration, `@ac.bd` domain validation, email verification, login, page refresh persistence, note CRUD operations, and sign-out on the live deployment.
