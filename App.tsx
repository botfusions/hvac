
import React, { useState, useEffect, useMemo } from 'react';
import { Phone, Wind, ShieldCheck, Thermometer, Fan, Menu, X, ArrowRight, Database, User, Calendar, Globe, Moon, Sun, Lock, Send, CheckCircle, Loader2, Settings, CloudLightning, Mic, Speaker, MessageCircle, Link as LinkIcon, LogOut, Mail, Smartphone, KeyRound } from 'lucide-react';
import { VoiceAssistant } from './components/VoiceAssistant';
import { ParticleNetwork } from './components/ParticleNetwork';
import { CrmService } from './services/crmService';
import { Customer, Language, Theme, VoiceName, VerificationMethod } from './types';

// --- Translations ---
const t = {
  en: {
    nav_services: "Services",
    nav_about: "About",
    nav_admin: "Admin Panel",
    hero_badge: "Advanced Climate Control",
    hero_title: "Intelligent HVAC Solutions",
    hero_subtitle: "Next-generation heating and cooling. AI-powered diagnostics and 24/7 emergency response.",
    cta_estimate: "Get Free Quote",
    cta_services: "Our Systems",
    stat_exp: "Years Experience",
    stat_proj: "Systems Installed",
    stat_area: "Service Areas",
    stat_rate: "Efficiency Rating",
    form_title: "Schedule Service",
    form_subtitle: "Verification Required",
    form_fname: "First Name",
    form_lname: "Last Name",
    form_phone: "Phone Number",
    form_email: "Email Address",
    form_send_otp: "Send Verification Code",
    form_verify: "Verify & Submit",
    form_marketing: "I agree to receive service notifications and offers.",
    admin_login: "System Login",
    admin_pass: "Password",
    services_title: "Our Expertise",
    footer_rights: "All rights reserved.",
    admin_tab_crm: "CRM Data",
    admin_tab_settings: "System Settings",
    admin_tab_integrations: "Integrations",
    baserow_title: "Baserow Database",
    baserow_desc: "Sync customer data with Baserow.io cloud tables.",
    whatsapp_title: "WhatsApp Business",
    whatsapp_desc: "Configure the WhatsApp Quick Chat button.",
    save: "Save Configuration",
    voice_title: "AI Voice Agent",
    voice_desc: "Select the persona and voice tone for the customer service agent.",
    voice_label: "Select Voice",
    wa_phone_label: "Business Phone Number",
    wa_msg_label: "Welcome Message",
    verify_method: "Verification Method"
  },
  tr: {
    nav_services: "Hizmetler",
    nav_about: "Hakkımızda",
    nav_admin: "Yönetici Paneli",
    hero_badge: "İleri İklimlendirme Teknolojisi",
    hero_title: "Akıllı HVAC Çözümleri",
    hero_subtitle: "Yeni nesil ısıtma ve soğutma sistemleri. Yapay zeka destekli arıza tespiti ve 7/24 acil teknik servis.",
    cta_estimate: "Teklif Al",
    cta_services: "Sistemlerimiz",
    stat_exp: "Yıl Tecrübe",
    stat_proj: "Tamamlanan Proje",
    stat_area: "Hizmet Bölgesi",
    stat_rate: "Müşteri Memnuniyeti",
    form_title: "Servis Randevusu Oluştur",
    form_subtitle: "Doğrulama Gereklidir",
    form_fname: "Adınız",
    form_lname: "Soyadınız",
    form_phone: "Telefon Numarası",
    form_email: "E-posta Adresi",
    form_send_otp: "Doğrulama Kodu Gönder",
    form_verify: "Doğrula ve Randevu Al",
    form_marketing: "Kampanya ve bakım hatırlatmalarını almayı kabul ediyorum.",
    admin_login: "Sistem Girişi",
    admin_pass: "Şifre",
    services_title: "Hizmetlerimiz ve Çözümler",
    footer_rights: "Tüm hakları saklıdır.",
    admin_tab_crm: "Müşteri Verileri",
    admin_tab_settings: "Sistem Ayarları",
    admin_tab_integrations: "Entegrasyonlar",
    baserow_title: "Baserow Veritabanı",
    baserow_desc: "Müşteri verilerini Baserow.io bulut tablolarıyla eşitleyin.",
    whatsapp_title: "WhatsApp Kurumsal",
    whatsapp_desc: "WhatsApp Hızlı Sohbet butonunu yapılandırın.",
    save: "Ayarları Kaydet",
    voice_title: "Yapay Zeka Sesi",
    voice_desc: "Müşteri hizmetleri asistanı için ses tonunu ve karakterini seçin.",
    voice_label: "Ses Seçimi",
    wa_phone_label: "İşletme Telefon Numarası",
    wa_msg_label: "Hoşgeldin Mesajı",
    verify_method: "Doğrulama Yöntemi"
  },
  es: {
    nav_services: "Servicios",
    nav_about: "Acerca de",
    nav_admin: "Panel de Administración",
    hero_badge: "Control Climático Avanzado",
    hero_title: "Soluciones HVAC Inteligentes",
    hero_subtitle: "Calefacción y refrigeración de nueva generación. Diagnósticos con IA y respuesta de emergencia 24/7.",
    cta_estimate: "Obtener Cotización",
    cta_services: "Nuestros Sistemas",
    stat_exp: "Años de Experiencia",
    stat_proj: "Sistemas Instalados",
    stat_area: "Áreas de Servicio",
    stat_rate: "Calificación de Eficiencia",
    form_title: "Programar Servicio",
    form_subtitle: "Verificación Requerida",
    form_fname: "Nombre",
    form_lname: "Apellido",
    form_phone: "Número de Teléfono",
    form_email: "Correo Electrónico",
    form_send_otp: "Enviar Código de Verificación",
    form_verify: "Verificar y Enviar",
    form_marketing: "Acepto recibir notificaciones de servicio y ofertas.",
    admin_login: "Inicio de Sesión del Sistema",
    admin_pass: "Contraseña",
    services_title: "Nuestra Experiencia",
    footer_rights: "Todos los derechos reservados.",
    admin_tab_crm: "Datos CRM",
    admin_tab_settings: "Configuración del Sistema",
    admin_tab_integrations: "Integraciones",
    baserow_title: "Base de Datos Baserow",
    baserow_desc: "Sincronizar datos de clientes con tablas en la nube de Baserow.io.",
    whatsapp_title: "WhatsApp Business",
    whatsapp_desc: "Configurar el botón de Chat Rápido de WhatsApp.",
    save: "Guardar Configuración",
    voice_title: "Agente de Voz IA",
    voice_desc: "Seleccionar la personalidad y el tono de voz para el agente de servicio al cliente.",
    voice_label: "Seleccionar Voz",
    wa_phone_label: "Número de Teléfono Comercial",
    wa_msg_label: "Mensaje de Bienvenida",
    verify_method: "Método de Verificación"
  }
};

// --- Lead Form Component ---
const LeadForm = ({ lang, theme }: { lang: Language, theme: Theme }) => {
  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', phone: '', consent: false, preference: 'Phone' });
  const [verifyMethod, setVerifyMethod] = useState<VerificationMethod>('SMS');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const txt = t[lang];

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Send to Phone or Email based on selection
    const target = verifyMethod === 'SMS' ? formData.phone : formData.email;
    await CrmService.sendOtp(target, verifyMethod);
    setLoading(false);
    setStep('otp');
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const target = verifyMethod === 'SMS' ? formData.phone : formData.email;
    const verified = await CrmService.verifyOtp(target, otp);
    setLoading(false);

    if (verified) {
      CrmService.createCustomer({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phoneNumber: formData.phone,
        marketingConsent: formData.consent,
        smsVerified: true,
        preferredContactMethod: formData.preference as any
      });
      CrmService.logInteraction(formData.phone, `Web Form Inquiry. Pref: ${formData.preference}`, 'web_form');
      setSuccess(true);
    } else {
      alert(lang === 'en' ? 'Invalid Code' : lang === 'es' ? 'Código Inválido' : 'Hatalı Kod');
    }
  };

  if (success) {
    return (
      <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur p-8 rounded-2xl shadow-xl text-center border border-green-500/30">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">{lang === 'en' ? 'Request Received' : lang === 'es' ? 'Solicitud Recibida' : 'Talebiniz Alındı'}</h3>
        <p className="text-slate-600 dark:text-slate-300">{lang === 'en' ? 'Our AI dispatcher will contact you shortly.' : lang === 'es' ? 'Nuestro asistente de IA se pondrá en contacto con usted en breve.' : 'Yapay zeka asistanımız en kısa sürede sizinle iletişime geçecektir.'}</p>
      </div>
    );
  }

  return (
    <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur p-8 rounded-2xl shadow-xl border border-white/20 relative overflow-hidden transition-colors duration-300">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-400"></div>
      <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{txt.form_title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{txt.form_subtitle}</p>

      {step === 'details' ? (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input
              required placeholder={txt.form_fname}
              className="w-full bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
              value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })}
            />
            <input
              required placeholder={txt.form_lname}
              className="w-full bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
              value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })}
            />
          </div>
          <input
            type="email" required placeholder={txt.form_email}
            className="w-full bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
            value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
          />
          <input
            type="tel" required placeholder={txt.form_phone}
            className="w-full bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
            value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
          />

          {/* Verification Method Toggle */}
          <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-600">
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase">{txt.verify_method}</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setVerifyMethod('SMS')}
                className={`flex-1 py-2 text-sm rounded-md flex items-center justify-center gap-2 transition-colors ${verifyMethod === 'SMS' ? 'bg-blue-600 text-white shadow-sm' : 'hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300'}`}
              >
                <Smartphone className="w-4 h-4" /> SMS
              </button>
              <button
                type="button"
                onClick={() => setVerifyMethod('Email')}
                className={`flex-1 py-2 text-sm rounded-md flex items-center justify-center gap-2 transition-colors ${verifyMethod === 'Email' ? 'bg-blue-600 text-white shadow-sm' : 'hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300'}`}
              >
                <Mail className="w-4 h-4" /> Email
              </button>
            </div>
          </div>

          <label className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400 cursor-pointer">
            <input type="checkbox" required checked={formData.consent} onChange={e => setFormData({ ...formData, consent: e.target.checked })} className="mt-1" />
            {txt.form_marketing}
          </label>
          <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-all">
            {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <Send className="w-4 h-4" />}
            {txt.form_send_otp}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerify} className="space-y-4">
          <div className="text-center mb-4">
            <div className="text-sm text-slate-500 dark:text-slate-400">
              Code sent to {verifyMethod === 'SMS' ? formData.phone : formData.email} via {verifyMethod}
            </div>
            <button type="button" onClick={() => setStep('details')} className="text-xs text-blue-500 hover:underline">Change Info</button>
          </div>
          <input
            required placeholder="Enter Code"
            className="w-full bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-lg px-4 py-3 text-center tracking-[0.5em] font-mono text-lg focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white"
            value={otp} onChange={e => setOtp(e.target.value)}
          />
          <button type="submit" disabled={loading} className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-all">
            {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
            {txt.form_verify}
          </button>
        </form>
      )}
    </div>
  );
};

// --- Admin Panel Component ---
const AdminPanel = ({ lang, onClose }: { lang: Language, onClose: () => void }) => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'crm' | 'settings' | 'integrations'>('crm');
  const [customers, setCustomers] = useState<Customer[]>([]);

  // Login Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Settings State
  const [baserowConfig, setBaserowConfig] = useState(CrmService.getBaserowConfig());
  const [waConfig, setWaConfig] = useState(CrmService.getWhatsAppConfig());
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>('Kore');
  const [socialConfig, setSocialConfig] = useState(CrmService.getSocialConfig());

  const txt = t[lang];

  useEffect(() => {
    const saved = localStorage.getItem('apex_voice_name') as VoiceName;
    if (saved) setSelectedVoice(saved);
  }, []);

  useEffect(() => {
    if (currentUser && activeTab === 'crm') {
      const load = () => setCustomers(CrmService.getAllCustomers());
      load();
      window.addEventListener('crm-updated', load);
      return () => window.removeEventListener('crm-updated', load);
    }
  }, [currentUser, activeTab]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError('');

    // Simulate Network Request
    setTimeout(() => {
      // Simple hash function for demo (use proper backend auth in production!)
      const simpleHash = (str: string) => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
          const char = str.charCodeAt(i);
          hash = ((hash << 5) - hash) + char;
          hash = hash & hash;
        }
        return hash.toString();
      };

      // Get credentials from environment or use defaults (DEMO ONLY)
      const adminEmail = import.meta.env.VITE_ADMIN_EMAIL || 'admin@apexhvac.com';
      const adminPasswordHash = import.meta.env.VITE_ADMIN_PASSWORD_HASH || simpleHash('demo2024');

      if (email.toLowerCase() === adminEmail.toLowerCase() && simpleHash(password) === adminPasswordHash) {
        setCurrentUser({ email: email, name: 'Admin User' });
      } else {
        setLoginError(lang === 'tr' ? 'Hatalı email veya şifre.' : lang === 'es' ? 'Correo electrónico o contraseña inválidos.' : 'Invalid email or password.');
      }
      setIsLoggingIn(false);
    }, 800);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setEmail('');
    setPassword('');
  };

  const handleSaveSettings = () => {
    CrmService.setBaserowConfig(baserowConfig);
    CrmService.setWhatsAppConfig(waConfig);
    CrmService.setSocialConfig(socialConfig);
    localStorage.setItem('apex_voice_name', selectedVoice);
    alert(lang === 'tr' ? 'Ayarlar kaydedildi.' : lang === 'es' ? 'Configuración guardada.' : 'Settings saved.');
    window.dispatchEvent(new Event('config-updated'));
  };

  // Not Logged In
  if (!currentUser) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-sm flex items-center justify-center p-4">
        <button onClick={onClose} className="absolute top-8 right-8 text-slate-400 hover:text-white"><X /></button>
        <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl max-w-sm w-full border border-slate-700 animate-in fade-in zoom-in-95">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-slate-700 rounded-full">
              <ShieldCheck className="w-10 h-10 text-blue-400" />
            </div>
          </div>
          <h2 className="text-center text-xl font-bold text-white mb-2">{txt.admin_login}</h2>
          <p className="text-center text-slate-400 text-sm mb-8">Secure Access Portal</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setLoginError('');
                  }}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg py-3 pl-10 pr-4 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600"
                  placeholder="admin@apexhvac.com"
                  required
                  autoFocus
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">{txt.admin_pass}</label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setLoginError('');
                  }}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg py-3 pl-10 pr-4 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {loginError && (
              <div className="text-red-400 text-sm text-center bg-red-900/20 p-2 rounded border border-red-900/50 animate-in fade-in">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center gap-2 mt-2"
            >
              {isLoggingIn ? <Loader2 className="w-5 h-5 animate-spin" /> : "Login"}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-700 pt-6">
            <p className="text-xs text-center text-slate-600">Restricted Access. Authorized Personnel Only.</p>
          </div>
        </div>
      </div>
    );
  }

  // Logged In
  return (
    <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-slate-900 overflow-auto transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div className="flex items-center gap-3">
            <Database className="w-8 h-8 text-blue-500" />
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Apex CRM <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded ml-2">ADMIN</span></h1>
              <p className="text-xs text-slate-500">Logged in as {currentUser.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={handleLogout} className="bg-red-50 dark:bg-red-900/20 text-red-600 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-semibold hover:bg-red-100 transition-colors">
              <LogOut className="w-4 h-4" /> Logout
            </button>
            <button onClick={onClose} className="bg-slate-200 dark:bg-slate-800 p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-300 transition-colors"><X /></button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
          <button
            onClick={() => setActiveTab('crm')}
            className={`pb-3 px-2 font-medium transition-colors whitespace-nowrap ${activeTab === 'crm' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'}`}
          >
            {txt.admin_tab_crm}
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`pb-3 px-2 font-medium transition-colors whitespace-nowrap ${activeTab === 'settings' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'}`}
          >
            {txt.admin_tab_settings}
          </button>
          <button
            onClick={() => setActiveTab('integrations')}
            className={`pb-3 px-2 font-medium transition-colors whitespace-nowrap ${activeTab === 'integrations' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'}`}
          >
            {txt.admin_tab_integrations}
          </button>
        </div>

        {activeTab === 'crm' && (
          <div className="grid gap-6">
            <div className="flex justify-end">
              <button onClick={() => CrmService.createRandomCustomer()} className="text-sm bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-2">
                <User className="w-4 h-4" />
                {lang === 'tr' ? 'Örnek Veri Ekle' : lang === 'es' ? 'Agregar Datos de Ejemplo' : 'Add Sample Data'}
              </button>
            </div>
            {customers.map(customer => (
              <div key={customer.id} className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 mb-6 border-b border-gray-100 dark:border-slate-700 pb-4">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      {customer.firstName} {customer.lastName}
                      {customer.smsVerified && <ShieldCheck className="w-4 h-4 text-green-500" title="Verified" />}
                    </h3>
                    <div className="text-slate-500 dark:text-slate-400 text-sm mt-1 space-y-1">
                      <p className="flex items-center gap-2"><Phone className="w-3 h-3" /> {customer.phoneNumber}</p>
                      {customer.email && <p className="flex items-center gap-2">@ {customer.email}</p>}
                    </div>
                  </div>
                  <div className="flex gap-2 text-xs flex-col items-end">
                    <span className={`px-2 py-1 rounded-full ${customer.marketingConsent ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      Marketing: {customer.marketingConsent ? 'ON' : 'OFF'}
                    </span>
                    <span className="text-blue-500 font-medium">Pref: {customer.preferredContactMethod || 'N/A'}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Activity Log</h4>
                  {customer.interactions.length === 0 ? (
                    <div className="text-sm text-slate-500 italic">No activity recorded.</div>
                  ) : (
                    <div className="space-y-3">
                      {customer.interactions.slice().reverse().map(int => (
                        <div key={int.id} className="flex gap-3 text-sm">
                          <div className="min-w-[120px] text-xs text-slate-400 pt-0.5">
                            {new Date(int.date).toLocaleDateString()} {new Date(int.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          <div className="flex-1 bg-slate-50 dark:bg-slate-700/50 p-3 rounded-lg border-l-2 border-blue-500">
                            <div className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase mb-1">{int.type}</div>
                            <p className="text-slate-700 dark:text-slate-300">{int.notes}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* --- SETTINGS TAB --- */}
        {activeTab === 'settings' && (
          <div className="grid gap-8 md:grid-cols-2">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-8 shadow-sm border border-gray-200 dark:border-slate-700">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-purple-100 dark:bg-purple-900/30 p-3 rounded-lg">
                  <Speaker className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{txt.voice_title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{txt.voice_desc}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{txt.voice_label}</label>
                  <div className="grid grid-cols-2 gap-3">
                    {['Kore', 'Fenrir', 'Puck', 'Aoede', 'Charon'].map((v) => (
                      <button
                        key={v}
                        onClick={() => setSelectedVoice(v as VoiceName)}
                        className={`px-4 py-3 rounded-lg border text-sm font-semibold transition-all flex items-center justify-between ${selectedVoice === v ? 'border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-purple-300'}`}
                      >
                        {v}
                        {selectedVoice === v && <CheckCircle className="w-4 h-4 text-purple-500" />}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-slate-400 mt-2">
                    {selectedVoice === 'Kore' || selectedVoice === 'Aoede' ? 'Female Voice' : 'Male Voice'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl p-8 shadow-sm border border-gray-200 dark:border-slate-700">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-lg">
                  <Globe className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Social Media</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Links for footer icons.</p>
                </div>
              </div>
              <div className="space-y-3">
                <input type="text" placeholder="Facebook URL" value={socialConfig.facebook} onChange={e => setSocialConfig({ ...socialConfig, facebook: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 text-sm outline-none dark:text-white" />
                <input type="text" placeholder="Instagram URL" value={socialConfig.instagram} onChange={e => setSocialConfig({ ...socialConfig, instagram: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 text-sm outline-none dark:text-white" />
                <input type="text" placeholder="Twitter (X) URL" value={socialConfig.twitter} onChange={e => setSocialConfig({ ...socialConfig, twitter: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 text-sm outline-none dark:text-white" />
                <input type="text" placeholder="LinkedIn URL" value={socialConfig.linkedin} onChange={e => setSocialConfig({ ...socialConfig, linkedin: e.target.value })} className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 text-sm outline-none dark:text-white" />
              </div>
            </div>
          </div>
        )}

        {/* --- INTEGRATIONS TAB --- */}
        {activeTab === 'integrations' && (
          <div className="grid gap-8 md:grid-cols-2">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-8 shadow-sm border border-gray-200 dark:border-slate-700">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-lg">
                  <CloudLightning className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{txt.baserow_title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{txt.baserow_desc}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={baserowConfig.enabled}
                      onChange={e => setBaserowConfig({ ...baserowConfig, enabled: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                    <span className="ml-3 text-sm font-medium text-gray-900 dark:text-gray-300">Enable Baserow Sync</span>
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Database API Token</label>
                  <input
                    type="password"
                    value={baserowConfig.apiKey}
                    onChange={e => setBaserowConfig({ ...baserowConfig, apiKey: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                    placeholder="Token..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Table ID</label>
                  <input
                    type="text"
                    value={baserowConfig.tableId}
                    onChange={e => setBaserowConfig({ ...baserowConfig, tableId: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none dark:text-white"
                    placeholder="e.g. 12345"
                  />
                </div>
                <div className="mt-2 text-xs text-slate-500">
                  API: baserow.botfusions.com (Self-Hosted)
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl p-8 shadow-sm border border-gray-200 dark:border-slate-700">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-lg">
                  <MessageCircle className="w-6 h-6 text-[#25D366]" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{txt.whatsapp_title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{txt.whatsapp_desc}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={waConfig.enabled}
                      onChange={e => setWaConfig({ ...waConfig, enabled: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-green-500"></div>
                    <span className="ml-3 text-sm font-medium text-gray-900 dark:text-gray-300">Show WhatsApp Button</span>
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{txt.wa_phone_label}</label>
                  <input
                    type="tel"
                    value={waConfig.phoneNumber}
                    onChange={e => setWaConfig({ ...waConfig, phoneNumber: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none dark:text-white"
                    placeholder="90555..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">{txt.wa_msg_label}</label>
                  <input
                    type="text"
                    value={waConfig.welcomeMessage}
                    onChange={e => setWaConfig({ ...waConfig, welcomeMessage: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:ring-2 focus:ring-green-500 outline-none dark:text-white"
                    placeholder="Hello..."
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab !== 'crm' && (
          <div className="mt-6 flex justify-end">
            <button
              onClick={handleSaveSettings}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-colors flex items-center gap-2 shadow-lg shadow-blue-600/20"
            >
              <Settings className="w-5 h-5" />
              {txt.save}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Main App ---
function App() {
  const [lang, setLang] = useState<Language>('tr');
  const [theme, setTheme] = useState<Theme>('light');
  const [showAdmin, setShowAdmin] = useState(false);
  const [waConfig, setWaConfig] = useState(CrmService.getWhatsAppConfig());
  const [socialConfig, setSocialConfig] = useState(CrmService.getSocialConfig());
  const txt = t[lang];

  // Theme Toggle Effect
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Listen for config updates
  useEffect(() => {
    const handleUpdate = () => {
      setWaConfig(CrmService.getWhatsAppConfig());
      setSocialConfig(CrmService.getSocialConfig());
    };
    window.addEventListener('config-updated', handleUpdate);
    return () => window.removeEventListener('config-updated', handleUpdate);
  }, []);

  // Admin Hotkey (Ctrl + Shift + A)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        setShowAdmin(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Service Data with Images
  const services = useMemo(() => {
    if (lang === 'tr') {
      return [
        {
          image: "/images/cooling.png",
          title: "Endüstriyel Soğutma",
          desc: "Fabrika, ofis ve büyük tesisler için yüksek verimli VRF ve Chiller sistemlerinin projelendirilmesi ve montajı."
        },
        {
          // Industrial heating system
          image: "/images/heating.png",
          title: "Isıtma ve Kazan Sistemleri",
          desc: "Merkezi ısıtma, kazan dairesi bakımı ve ısı pompası entegrasyonu ile kış aylarında kesintisiz konfor."
        },
        {
          // Ventilation ducts
          image: "/images/ventilation.png",
          title: "Havalandırma ve Kanal",
          desc: "İç mekan hava kalitesini artıran HEPA filtreli havalandırma sistemleri ve profesyonel kanal temizliği."
        },
      ];
    } else if (lang === 'es') {
      return [
        {
          image: "/images/cooling.png",
          title: "Refrigeración Industrial",
          desc: "Diseño e instalación de sistemas VRF y Chiller de alta eficiencia para fábricas, oficinas e instalaciones grandes."
        },
        {
          image: "/images/heating.png",
          title: "Sistemas de Calefacción y Calderas",
          desc: "Confort ininterrumpido con calefacción central, mantenimiento de salas de calderas e integración de bombas de calor."
        },
        {
          image: "/images/ventilation.png",
          title: "Ventilación y Conductos",
          desc: "Sistemas de ventilación con filtros HEPA y limpieza profesional de conductos para mejorar la calidad del aire interior."
        },
      ];
    } else {
      return [
        {
          image: "/images/cooling.png",
          title: "Industrial Cooling",
          desc: "High-efficiency VRF and Chiller system design and installation for factories, offices, and large facilities."
        },
        {
          image: "/images/heating.png",
          title: "Heating & Boiler Systems",
          desc: "Uninterrupted comfort with central heating, boiler room maintenance, and heat pump integration."
        },
        {
          image: "/images/ventilation.png",
          title: "Ventilation & Ducts",
          desc: "Ventilation systems with HEPA filters and professional duct cleaning to improve indoor air quality."
        },
      ];
    }
  }, [lang]);

  return (
    <div className={`min-h-screen font-sans ${theme === 'dark' ? 'dark' : ''}`}>

      {showAdmin && <AdminPanel lang={lang} onClose={() => setShowAdmin(false)} />}

      {/* Navbar */}
      <nav className="fixed w-full z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-500/30">
                <Fan className="w-6 h-6 text-white animate-spin-slow" />
              </div>
              <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">APEX<span className="text-blue-500">.</span></span>
            </div>

            <div className="hidden md:flex space-x-8 items-center font-medium text-slate-600 dark:text-slate-300">
              <a href="#services" className="hover:text-blue-500 transition-colors">{txt.nav_services}</a>
              <a href="#about" className="hover:text-blue-500 transition-colors">{txt.nav_about}</a>

              <div className="h-6 w-px bg-slate-300 dark:bg-slate-700 mx-2"></div>

              <button
                onClick={() => {
                  const langs: Language[] = ['en', 'tr', 'es'];
                  const currentIndex = langs.indexOf(lang);
                  const nextIndex = (currentIndex + 1) % langs.length;
                  setLang(langs[nextIndex]);
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-700"
                title="Switch Language"
              >
                <Globe className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                <span className="text-sm font-bold uppercase text-slate-700 dark:text-slate-200">
                  {lang === 'en' && 'EN'}
                  {lang === 'tr' && 'TR'}
                  {lang === 'es' && 'ES'}
                </span>
              </button>
              <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" title="Toggle Theme">
                {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5 text-yellow-400" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen pt-20 flex items-center overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        {/* Particle Network Background */}
        <ParticleNetwork />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 animate-in slide-in-from-left-10 duration-700">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 text-sm font-semibold backdrop-blur-sm">
              <Thermometer className="w-4 h-4" />
              <span>{txt.hero_badge}</span>
            </div>

            <h1 className="text-5xl lg:text-7xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {lang === 'en' ? 'Intelligent' : lang === 'es' ? 'Soluciones' : 'Akıllı'} <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-400">HVAC</span> {lang === 'en' ? 'Solutions' : lang === 'es' ? 'Inteligentes' : 'Çözümleri'}
            </h1>

            <p className="text-xl text-slate-600 dark:text-slate-400 max-w-lg leading-relaxed">
              {txt.hero_subtitle}
            </p>

            <div className="flex flex-wrap gap-4">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25">
                {txt.cta_estimate} <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="relative z-10 animate-in slide-in-from-right-10 duration-1000 delay-200">
            <LeadForm lang={lang} theme={theme} />
            {/* Decorative Elements */}
            <div className="absolute -z-10 -top-10 -right-10 w-64 h-64 bg-cyan-500/30 rounded-full blur-3xl animate-pulse-slow"></div>
            <div className="absolute -z-10 -bottom-10 -left-10 w-64 h-64 bg-blue-600/30 rounded-full blur-3xl animate-pulse-slow delay-1000"></div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <div className="bg-white dark:bg-slate-900 border-y border-slate-100 dark:border-slate-800 py-12 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: txt.stat_exp, value: '25+' },
            { label: txt.stat_proj, value: '15k+' },
            { label: txt.stat_area, value: '18' },
            { label: txt.stat_rate, value: '98%' },
          ].map((stat, idx) => (
            <div key={idx} className="text-center">
              <div className="text-4xl font-extrabold text-slate-900 dark:text-white mb-1 tracking-tight">{stat.value}</div>
              <div className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Services Section */}
      <section id="services" className="py-24 bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">{txt.services_title}</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {services.map((svc, i) => (
              <div key={i} className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-xl border border-gray-100 dark:border-slate-800 group hover:shadow-2xl transition-all duration-300">
                {/* Image Area - Clean, no text */}
                <div className="h-56 w-full overflow-hidden relative">
                  <img
                    src={svc.image}
                    alt={svc.title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1504381153258-177110684c95?auto=format&fit=crop&w=800&q=80";
                    }}
                  />
                  <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-10 transition-opacity"></div>
                </div>

                {/* Text Area - Below Image */}
                <div className="p-8 flex-1 flex flex-col">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{svc.title}</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed flex-1">
                    {svc.desc}
                  </p>
                  <div className="mt-6 pt-4 border-t border-gray-100 dark:border-slate-800 flex items-center text-blue-600 dark:text-blue-400 font-semibold text-sm">
                    {lang === 'en' ? 'Learn more' : 'Detaylı bilgi'} <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Fan className="w-6 h-6 text-blue-500" />
            <span className="text-2xl font-bold text-white">APEX.</span>
          </div>
          <div className="flex justify-center gap-6 mb-6">
            {socialConfig.facebook && (
              <a href={socialConfig.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 transition-colors">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.791-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>
              </a>
            )}
            {socialConfig.instagram && (
              <a href={socialConfig.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-pink-500 transition-colors">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" /></svg>
              </a>
            )}
            {socialConfig.twitter && (
              <a href={socialConfig.twitter} target="_blank" rel="noopener noreferrer" className="hover:text-blue-400 transition-colors">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
              </a>
            )}
            {socialConfig.linkedin && (
              <a href={socialConfig.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-blue-700 transition-colors">
                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
              </a>
            )}
          </div>
          <p className="text-sm">© 2024 Apex HVAC Systems. {txt.footer_rights}</p>
        </div>
      </footer>

      {/* WhatsApp Button */}
      {waConfig.enabled && (
        <a
          href={`https://wa.me/${waConfig.phoneNumber}?text=${encodeURIComponent(waConfig.welcomeMessage)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-6 left-6 z-40 bg-[#25D366] text-white p-4 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center gap-2 group"
        >
          <MessageCircle className="w-6 h-6" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-in-out whitespace-nowrap font-bold">WhatsApp</span>
        </a>
      )}

      {/* Voice Assistant */}
      <VoiceAssistant />
    </div>
  );
}

export default App;
