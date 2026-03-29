
import React, { useState, useEffect, useMemo } from 'react';
import { Phone, Wind, ShieldCheck, Thermometer, Fan, Menu, X, ArrowRight, Database, User, Calendar, Globe, Moon, Sun, Lock, Send, CheckCircle, Loader2, Settings, CloudLightning, Mic, Speaker, MessageCircle, Link as LinkIcon, LogOut, Mail, Smartphone, KeyRound, LayoutDashboard, Package, Users, DollarSign, Megaphone, HelpCircle, Search, ChevronRight, ChevronLeft, TrendingUp, TrendingDown, Monitor, MapPin } from 'lucide-react';
import { VoiceAssistant } from './components/VoiceAssistant';
import { ParticleNetwork } from './components/ParticleNetwork';
import { AdminDashboard } from './components/AdminDashboard';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { BlogSection } from './components/BlogSection';
import { BlogPage } from './components/BlogPage';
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
        form_subtitle: "Book your expert visit today.",
        form_fname: "First Name",
        form_lname: "Last Name",
        form_phone: "Phone Number",
        form_email: "Email Address",
        form_service: "Service Type",
        form_urgency: "Urgency Level",
        form_zip: "ZIP Code",
        form_submit: "Book Appointment",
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
        verify_method: "Contact Method"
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
        form_subtitle: "Randevunuzu hemen planlayın.",
        form_fname: "Adınız",
        form_lname: "Soyadınız",
        form_phone: "Telefon Numarası",
        form_email: "E-posta Adresi",
        form_service: "Servis Tipi",
        form_urgency: "Aciliyet Durumu",
        form_zip: "Posta Kodu",
        form_submit: "Randevuyu Onayla",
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
        verify_method: "İletişim Tercihi"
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
        form_subtitle: "Programe su visita de experto hoy.",
        form_fname: "Nombre",
        form_lname: "Apellido",
        form_phone: "Número de Teléfono",
        form_email: "Correo Electrónico",
        form_service: "Tipo de Servicio",
        form_urgency: "Nivel de Urgencia",
        form_zip: "Código Postal",
        form_submit: "Programar Cita",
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
    const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '', phone: '', consent: false, preference: 'Phone', serviceType: '', urgency: '', zipCode: '' });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const txt = t[lang] || t['en']; // fallback

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        
        const newCustomer = await CrmService.createCustomer({
            firstName: formData.firstName,
            lastName: formData.lastName,
            email: formData.email,
            phoneNumber: formData.phone,
            marketingConsent: formData.consent,
            smsVerified: false,
            preferredContactMethod: formData.preference as any,
            serviceType: formData.serviceType || 'Not Specified',
            urgency: formData.urgency || 'Standard',
            zipCode: formData.zipCode
        });

        CrmService.logInteraction(formData.phone, `Web Form Inquiry. Service: ${formData.serviceType}, Urgency: ${formData.urgency}, ZIP: ${formData.zipCode}`, 'web_form');
        CrmService.sendCustomerConfirmation(newCustomer, lang);
        CrmService.notifyManagerNewCustomer(newCustomer);

        setLoading(false);
        setSuccess(true);
    };

    if (success) {
        return (
            <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur p-8 rounded-2xl shadow-xl text-center border border-green-500/30">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">{lang === 'en' ? 'Request Received' : lang === 'es' ? 'Solicitud Recibida' : 'Talebiniz Alındı'}</h3>
                <p className="text-slate-600 dark:text-slate-300 mb-6">{lang === 'en' ? 'Our team will contact you shortly.' : lang === 'es' ? 'Nuestro equipo se pondrá en contacto pronto.' : 'Ekimiz en kısa sürede sizinle iletişime geçecektir.'}</p>
                <button onClick={() => window.location.reload()} className="text-blue-500 hover:text-blue-600 underline text-sm">
                    {lang === 'tr' ? 'Yeni Form Doldur' : 'Submit New Form'}
                </button>
            </div>
        );
    }

    return (
        <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur p-8 rounded-2xl shadow-xl border border-white/20 relative overflow-hidden transition-colors duration-300">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-400"></div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{txt.form_title}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{txt.form_subtitle}</p>

            <form onSubmit={handleSubmit} className="space-y-4">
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
                
                {/* Contact Information */}
                <div className="grid grid-cols-2 gap-4">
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
                </div>

                {/* Service Specifics */}
                <div className="grid grid-cols-2 gap-4">
                     <select
                        required
                        className="w-full bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white"
                        value={formData.serviceType} onChange={e => setFormData({ ...formData, serviceType: e.target.value })}
                    >
                        <option value="" disabled>{txt.form_service}</option>
                        <option value="Installation">{lang==='tr'?'Kurulum':'Installation'}</option>
                        <option value="Repair">{lang==='tr'?'Tamir/Arıza':'Repair'}</option>
                        <option value="Maintenance">{lang==='tr'?'Bakım':'Maintenance'}</option>
                        <option value="Consultation">{lang==='tr'?'Danışmanlık':'Consultation'}</option>
                    </select>

                    <select
                        required
                        className="w-full bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white"
                        value={formData.urgency} onChange={e => setFormData({ ...formData, urgency: e.target.value })}
                    >
                        <option value="" disabled>{txt.form_urgency}</option>
                        <option value="Emergency">{lang==='tr'?'Acil (Aynı Gün)':'Emergency (Same Day)'}</option>
                        <option value="Standard">{lang==='tr'?'Normal (1-3 Gün)':'Standard (1-3 Days)'}</option>
                        <option value="Flexible">{lang==='tr'?'Esnek Zamanlı':'Flexible'}</option>
                    </select>
                </div>

                <input
                    required placeholder={txt.form_zip}
                    className="w-full bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none text-slate-900 dark:text-white placeholder:text-slate-400"
                    value={formData.zipCode} onChange={e => setFormData({ ...formData, zipCode: e.target.value })}
                />

                <label className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400 cursor-pointer">
                    <input type="checkbox" required checked={formData.consent} onChange={e => setFormData({ ...formData, consent: e.target.checked })} className="mt-1" />
                    {txt.form_marketing}
                </label>

                <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-all">
                    {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <Send className="w-4 h-4" />}
                    {txt.form_submit}
                </button>
            </form>
        </div>
    );
};

// --- Admin Panel Component ---
const AdminPanel = ({ lang, theme, onClose }: { lang: Language, theme: Theme, onClose: () => void }) => {
    const [currentUser, setCurrentUser] = useState<any>(null);

    // Login Form State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    const [isLoggingIn, setIsLoggingIn] = useState(false);

    const txt = t[lang];

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoggingIn(true);
        setLoginError('');

        setTimeout(() => {
            const simpleHash = (str: string) => {
                let hash = 0;
                for (let i = 0; i < str.length; i++) {
                    const char = str.charCodeAt(i);
                    hash = ((hash << 5) - hash) + char;
                    hash = hash & hash;
                }
                return hash.toString();
            };

            const adminEmail = import.meta.env.VITE_ADMIN_EMAIL || 'admin@RegAutoAIhvac.com';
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
                                    placeholder="admin@RegAutoAIhvac.com"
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

    // Logged In - Use new AdminDashboard
    return (
        <AdminDashboard
            lang={lang}
            theme={theme}
            currentUser={currentUser}
            onLogout={handleLogout}
            onClose={onClose}
            txt={txt}
        />
    );
};

// --- Main App ---
function App() {
    const [lang, setLang] = useState<Language>('tr');
    const [theme, setTheme] = useState<Theme>('light');
    const [showAdmin, setShowAdmin] = useState(false);
    const [view, setView] = useState<'home' | 'blog'>('home');
    const [activeBlogSlug, setActiveBlogSlug] = useState<string | null>(null);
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

            {showAdmin && <AdminPanel lang={lang} theme={theme} onClose={() => setShowAdmin(false)} />}

            {/* Navbar */}
            <nav className="fixed w-full z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-slate-200 dark:border-slate-800 transition-colors duration-150">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-20 items-center">
                        <div className="flex items-center gap-2">
                            <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-500/30">
                                <Fan className="w-6 h-6 text-white animate-spin-slow" />
                            </div>
                            <h1 className="text-2xl font-extrabold uppercase tracking-widest text-slate-900 dark:text-white drop-shadow-md">
                                RegAutoAI <span className="text-blue-500">HVAC</span>
                            </h1>
                        </div>

                        <div className="hidden md:flex space-x-8 items-center font-medium text-slate-600 dark:text-slate-300">
                            <button onClick={() => { setView('home'); window.scrollTo(0, 0); }} className="hover:text-blue-500 transition-colors">{txt.nav_services}</button>
                            <button onClick={() => { setView('blog'); setActiveBlogSlug(null); window.scrollTo(0, 0); }} className="hover:text-blue-500 transition-colors">{txt.nav_blog}</button>
                            <button onClick={() => { setView('home'); window.scrollTo(0, 0); }} className="hover:text-blue-500 transition-colors">{txt.nav_about}</button>

                            <div className="h-6 w-px bg-slate-300 dark:bg-slate-700 mx-2"></div>

                            <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-1 border border-slate-200 dark:border-slate-700">
                                {(['en', 'tr', 'es'] as Language[]).map((l) => (
                                    <button
                                        key={l}
                                        onClick={() => setLang(l)}
                                        className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${lang === l
                                            ? 'bg-white dark:bg-slate-600 text-blue-600 dark:text-white shadow-sm'
                                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                            }`}
                                    >
                                        {l.toUpperCase()}
                                    </button>
                                ))}
                            </div>
                            <button
                                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                                className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-150 active:scale-90"
                                title="Toggle Theme"
                            >
                                {theme === 'light' ? <Moon className="w-5 h-5 transition-transform duration-150" /> : <Sun className="w-5 h-5 text-yellow-400 transition-transform duration-150" />}
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {view === 'blog' ? (
                <BlogPage
                    lang={lang}
                    theme={theme}
                    onBack={() => setView('home')}
                    initialSlug={activeBlogSlug}
                />
            ) : (
                <>
                    <section className="relative min-h-screen pt-20 flex items-center overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-150">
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

                    <BlogSection lang={lang} onPostClick={(slug) => { setView('blog'); setActiveBlogSlug(slug); window.scrollTo(0, 0); }} />
                </>
            )}

            {/* Footer */}
            <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <Fan className="w-6 h-6 text-blue-500" />
                        <span className="text-2xl font-bold text-white">RegAutoAI.</span>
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
                    <p className="text-sm">© 2024 RegAutoAI HVAC Systems. {txt.footer_rights}</p>
                </div>
            </footer>



            {/* Voice Assistant */}
            <VoiceAssistant />
        </div>
    );
}

export default App;
