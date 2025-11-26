# 🌡️ APEX HVAC Systems - Intelligent Climate Control

Modern, AI-powered HVAC (Heating, Ventilation, and Air Conditioning) company website with multilingual support, CRM integration, and voice assistant capabilities.

## ✨ Features

- 🌍 **Multilingual Support**: English, Turkish, and Spanish
- 🎨 **Modern UI/UX**: Beautiful gradients, animations, and dark mode
- 🤖 **AI Voice Assistant**: Google Gemini-powered customer service
- 📊 **Built-in CRM**: Customer management with interaction tracking
- 📱 **Responsive Design**: Works perfectly on all devices
- 🔐 **Admin Panel**: Secure dashboard for managing customers and settings
- 🔗 **Integrations**: Baserow database sync, WhatsApp Business
- ✉️ **Email/SMS Verification**: Two-factor authentication for leads
- 🎯 **Particle Network Animation**: Eye-catching background effects

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/apex-hvac-systems.git
cd apex-hvac-systems
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env.local
```

4. Configure your environment variables in `.env.local`:
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
VITE_ADMIN_EMAIL=admin@apexhvac.com
VITE_ADMIN_PASSWORD_HASH=your_hashed_password
```

5. Start development server:
```bash
npm run dev
```

Visit `http://localhost:3000` in your browser.

## 🔐 Security

### Admin Access

- **Default Email**: `admin@apexhvac.com`
- **Default Password**: `demo2024` (CHANGE THIS IN PRODUCTION!)
- **Keyboard Shortcut**: `Ctrl + Shift + A` to open admin panel

### Password Hash Generation

To generate a password hash for production:

```javascript
const simpleHash = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString();
};

console.log(simpleHash('your_secure_password'));
```

⚠️ **IMPORTANT**: This is a demo hash function. For production, use proper backend authentication with bcrypt or similar.

## 📦 Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## 🌐 Deployment

### Netlify (Recommended)

1. Push your code to GitHub
2. Connect your repository to Netlify
3. Configure build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. Add environment variables in Netlify dashboard
5. Deploy!

### Environment Variables for Netlify

Add these in your Netlify dashboard under Site Settings → Environment Variables:

```
VITE_GEMINI_API_KEY=your_actual_key
VITE_ADMIN_EMAIL=your_admin_email
VITE_ADMIN_PASSWORD_HASH=your_hashed_password
```

## 🛠️ Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 6
- **Styling**: Vanilla CSS with Tailwind-like utilities
- **Icons**: Lucide React
- **AI**: Google Gemini API
- **Backend**: Firebase (optional)
- **CRM**: Baserow.io integration

## 📱 Features Breakdown

### Voice Assistant
- Powered by Google Gemini AI
- Multiple voice personas (Kore, Fenrir, Puck, Aoede, Charon)
- Real-time speech recognition and synthesis
- Context-aware responses

### CRM System
- Customer data management
- Interaction logging
- Marketing consent tracking
- Baserow cloud sync

### Admin Panel
- Customer list with activity logs
- System settings configuration
- Integration management
- Voice assistant customization

## 🌍 Supported Languages

- 🇬🇧 English (EN)
- 🇹🇷 Turkish (TR)
- 🇪🇸 Spanish (ES)

## 📄 License

MIT License - feel free to use this project for your own HVAC business!

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For support, email support@apexhvac.com or open an issue on GitHub.

---

**Built with ❤️ for modern HVAC businesses**
