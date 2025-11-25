# Apex HVAC Systems - AI-Powered Service Platform

A next-generation HVAC service application featuring a real-time **Voice AI Assistant** powered by Google's Gemini Multimodal Live API. This project demonstrates the future of customer service by combining traditional web tools with advanced conversational AI.

![Apex HVAC Hero](https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=1200&q=80)

## 🚀 Key Features

### 🤖 Gemini Live Voice Assistant
- **Real-time Two-Way Audio:** Users can talk to "Apex AI" naturally without pressing buttons after the connection is established.
- **Multilingual Support:** Automatically detects and speaks **Turkish** or **English**.
- **Tool Calling (Function Calling):**
  - `lookupCustomer`: Identifies repeat customers by phone number.
  - `scheduleAppointment`: Real-time booking that syncs with the internal CRM.
- **Audio Visualization:** Dynamic UI bars reacting to voice amplitude.

### 🛠️ Admin Panel & CRM
- **Secure Access:** Custom Email/Password authentication (No external Auth provider required).
- **Dashboard:** View customer data, interaction logs, and marketing consent status.
- **Settings:** Configure Voice Persona (Kore, Fenrir, etc.) and Social Media links.
- **Integrations:** 
  - **Baserow:** Sync customer leads to an external database.
  - **WhatsApp:** Configure the floating quick-chat button.

### 🌐 Modern UI/UX
- **Responsive Design:** Built with Tailwind CSS for mobile and desktop.
- **Dark Mode:** Fully supported system-wide dark theme.
- **Lead Generation:** Interactive form with simulated OTP verification (SMS/Email).

## 🔑 Login Credentials (Admin Panel)

Access the Admin Panel by pressing `Ctrl + Shift + A` or via the secret link/button if enabled.

- **Email:** `admin@apexhvac.com`
- **Password:** `admin123`

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **Styling:** Tailwind CSS, Lucide React (Icons)
- **AI SDK:** `@google/genai` (Gemini 2.5 Flash Native Audio)
- **State Management:** React Hooks + LocalStorage (for persistence)
- **Audio Processing:** Native Web Audio API (PCM 16-bit encoding/decoding)

## 📦 Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/apex-hvac.git
   cd apex-hvac
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory and add your Google Gemini API key:
   ```env
   API_KEY=your_google_ai_studio_api_key_here
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

## 🧩 Architecture Highlights

### Gemini Live Service (`services/geminiLiveService.ts`)
Handles the WebSocket connection to Google's GenAI servers. It manages:
- Microphone stream capture.
- Audio downsampling and PCM conversion.
- Handling `serverContent` (Audio) and `toolCall` (Logic) messages.

### CRM Service (`services/crmService.ts`)
A robust mock-backend service that:
- Persists data to `localStorage`.
- Simulates OTP sending/verifying.
- Syncs data with **Baserow** (if enabled in Admin settings).

## ⚠️ Notes
- **Firebase Removed:** The project previously used Firebase but has migrated to a custom lightweight auth system to avoid configuration overhead and domain errors.
- **Audio Permissions:** The app requires Microphone access (`navigator.mediaDevices.getUserMedia`) to function.

## 📄 License
MIT License - Free for educational and commercial use.
