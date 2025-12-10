# Apex HVAC Systems CRM & Landing Page

Modern, high-performance HVAC service website with an integrated CRM and Admin Dashboard. Built with React, Vite, and Twilio for SMS notifications.

## 🚀 Features

*   **Modern Landing Page:** Responsive design, glassmorphism UI, animated sections.
*   **Admin Dashboard:** Manage customers, view logs, and configure site settings.
*   **SMS Integration (Twilio):**
    *   Automatic SMS verification (OTP) for new leads.
    *   Automatic "Registration Received" SMS to customers.
    *   Instant SMS notification to the Manager upon new registration.
*   **Multi-Language Support:** English, Spanish, and Turkish (TR/EN/ES).
*   **Dark Mode:** Fully supported dark/light theme switching.
*   **Manager Profile:** Configure manager contact details directly from the Admin Panel.

## 🛠️ Installation & Local Development

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Environment Variables:**
    Create a `.env` file in the root directory (based on `.env.example`).
    Required for local development if you want to test Gemini AI or other features, but Twilio keys are currently hardcoded in `server.js` for local dev simplicity (ensure security for production!).
    
    *For Vercel Deployment, you MUST add these as Environment Variables:*
    *   `TWILIO_ACCOUNT_SID`
    *   `TWILIO_API_KEY`
    *   `TWILIO_API_SECRET`
    *   `TWILIO_FROM_NUMBER`

3.  **Start Development Server:**
    ```bash
    npm run dev
    ```
    *   **Vite Frontend:** `http://localhost:3000` (Proxies `/api` requests to backend)
    *   **Local Backend:** `http://localhost:3006` (Handles SMS sending locally via `server.js`)

## ☁️ Deployment (Vercel)

1.  Push code to GitHub.
2.  Import project in Vercel.
3.  **Important:** Add the Twilio Environment Variables in Vercel Project Settings.
4.  Deploy!

## ⚠️ Known Limitations

*   **Twilio Trial Account:** If you are using a Twilio Trial account, you can **ONLY** send SMS to verified numbers.
    *   **Error 21608:** If you see this error (or a 400 Bad Request), it means you are trying to message an unverified number.
    *   **Solution:** Verify the number in your Twilio Console or upgrade your account.

## 📂 Project Structure

*   `/components`: React UI components (AdminDashboard, etc.)
*   `/services`: Logic for CRM, LocalStorage, and API calls.
*   `/api`: Serverless functions for Vercel (SMS handling).
*   `server.js`: Local Express server for testing SMS locally.

## 🔄 Recent Updates

*   **Security:** Moved sensitive Twilio credentials from `server.js` to `.env` file to prevent accidental exposure.
*   **Cleanup:** Removed temporary files and unused assets.
*   **Safety:** Added `.env` to `.gitignore`.
