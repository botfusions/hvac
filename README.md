# RegAutoAI HVAC Systems & CRM

RegAutoAI is a modern, AI-powered CRM and dispatcher system for HVAC companies. It features a Gemini 3.1 Live AI Voice Assistant for automated customer calls. Built with React, Vite, and Twilio for SMS notifications.

## 🚀 Features

*   **Modern Landing Page:** Responsive design, glassmorphism UI, animated sections.
*   **Voice Assistant (New!):**
    *   **Real-time AI Voice:** Supports Turkish (TR), English (EN), and Spanish (ES).
    *   **Auto-Detection:** Automatically switches language based on greeting ("Merhaba", "Hello", "Hola").
    *   **Smart Capture:** Collects Name, Surname, Phone, and **Email** (spelling-aware).
    *   **Instant Confirmation:** Sends an SMS confirmation immediately after voice registration.
*   **Admin Dashboard:**
    *   **Supabase Database:** Real-time customer data storage.
    *   **LastActive Tracking:** Automatic timestamping for every customer interaction.
    *   **Blog Management:** Full CRUD for blog posts.
    *   **CRM:** Manage customers and view detailed interaction logs.
    *   **Settings:** Configure WhatsApp, Social Media links, and Manager profiles.
    *   **Calendar:** View upcoming appointments.
*   **Blog System:**
    *   Dedicated Blog Page with rich content view.
    *   Deep linking support (`#blog/slug`).
*   **SMS & Automation:**
    *   **Twilio Integration:** Automatic SMS verification (OTP).
    *   **AI Tool Integration:** Automatic CRM updates via voice assistant tools.
    *   **Manager Notifications:** Instant alerts for new jobs.

## 🛠️ Installation & Local Development

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Environment Variables:**
    Create a `.env` file in the root directory. Required keys:
    *   `VITE_GEMINI_API_KEY`: Google Gemini API Key.
    *   `TWILIO_ACCOUNT_SID`, `TWILIO_API_KEY`, `TWILIO_API_SECRET`, `TWILIO_FROM_NUMBER`.

3.  **Start Development Server:**
    ```bash
    npm run dev
    ```

## ☁️ Deployment (Vercel)

1.  Push code to GitHub.
2.  Import project in Vercel.
3.  Add the Environment Variables in Vercel.
4.  Deploy!

## ⚠️ Notes
*   **Twilio:** Ensure you have a paid upgrade or verified numbers for SMS to work reliably.
*   **Voice AI:** Requires a supported browser and microphone permissions.
