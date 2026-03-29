import React, { useState } from 'react';
import { MessageCircle, X, Send, Phone } from 'lucide-react';
import { CrmService } from '../services/crmService';
import { Language, Theme } from '../types';

interface WhatsAppWidgetProps {
    lang: Language;
    theme: Theme;
}

export const WhatsAppWidget: React.FC<WhatsAppWidgetProps> = ({ lang, theme }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState('');
    const [name, setName] = useState('');
    const waConfig = CrmService.getWhatsAppConfig();
    const managerConfig = CrmService.getManagerConfig();

    const isDark = theme === 'dark';

    // Get manager name or company name
    const agentName = managerConfig.firstName || 'RegAutoAI';

    const handleSendToWhatsApp = () => {
        if (!message.trim()) return;

        const fullMessage = name
            ? `Merhaba, ben ${name}. ${message}`
            : message;

        const encodedMessage = encodeURIComponent(fullMessage);
        const phoneNumber = waConfig.phoneNumber.replace(/\D/g, '');

        // Check if mobile device
        const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        const baseUrl = isMobile ? 'https://api.whatsapp.com/send' : 'https://web.whatsapp.com/send';

        const whatsappUrl = `${baseUrl}?phone=${phoneNumber}&text=${encodedMessage}`;

        window.open(whatsappUrl, '_blank');
        setIsOpen(false);
        setMessage('');
        setName('');
    };

    const quickMessages = lang === 'tr'
        ? ['Fiyat bilgisi almak istiyorum', 'Servis randevusu almak istiyorum', 'Teknik destek lazım']
        : ['I need a price quote', 'I want to schedule service', 'I need technical support'];

    if (!waConfig.enabled) return null;

    return (
        <>
            {/* Floating Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`fixed bottom-6 left-6 z-50 w-16 h-16 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 ${isOpen
                    ? 'bg-red-500 hover:bg-red-600 rotate-90'
                    : 'bg-[#25D366] hover:bg-[#128C7E]'
                    }`}
                style={{ boxShadow: isOpen ? '0 8px 32px rgba(239, 68, 68, 0.4)' : '0 8px 32px rgba(37, 211, 102, 0.4)' }}
            >
                {isOpen ? (
                    <X className="w-7 h-7 text-white" />
                ) : (
                    <MessageCircle className="w-8 h-8 text-white" />
                )}
            </button>

            {/* Chat Widget */}
            {isOpen && (
                <div className={`fixed bottom-24 left-6 z-50 w-[360px] rounded-2xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-5 duration-300 ${isDark ? 'bg-slate-800' : 'bg-white'
                    }`}>
                    {/* Header */}
                    <div className="bg-[#075E54] p-4 text-white">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                                <MessageCircle className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">{agentName} HVAC</h3>
                                <p className="text-sm text-green-200 flex items-center gap-1">
                                    <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                                    {lang === 'tr' ? 'Çevrimiçi' : 'Online'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Chat Body */}
                    <div className={`p-4 min-h-[200px] ${isDark ? 'bg-slate-700' : 'bg-[#ECE5DD]'}`}>
                        {/* Welcome Message Bubble */}
                        <div className={`${isDark ? 'bg-slate-600' : 'bg-white'} rounded-lg rounded-tl-none p-3 shadow-sm max-w-[85%] mb-4`}>
                            <p className={`text-sm ${isDark ? 'text-white' : 'text-slate-800'}`}>
                                {lang === 'tr'
                                    ? `Merhaba! 👋 Ben ${agentName}, size nasıl yardımcı olabilirim?`
                                    : `Hello! 👋 I'm ${agentName}, how can I help you?`}
                            </p>
                            <span className="text-xs text-slate-400 mt-1 block">
                                {new Date().toLocaleTimeString(lang === 'tr' ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>

                        {/* Quick Reply Buttons */}
                        <div className="flex flex-wrap gap-2 mb-4">
                            {quickMessages.map((msg, i) => (
                                <button
                                    key={i}
                                    onClick={() => setMessage(msg)}
                                    className={`text-xs px-3 py-2 rounded-full border transition-colors ${isDark
                                        ? 'border-slate-500 text-slate-300 hover:bg-slate-600'
                                        : 'border-[#25D366] text-[#075E54] hover:bg-[#25D366]/10'
                                        }`}
                                >
                                    {msg}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Input Area */}
                    <div className={`p-4 border-t ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
                        {/* Name Input */}
                        <input
                            type="text"
                            placeholder={lang === 'tr' ? 'Adınız (opsiyonel)' : 'Your name (optional)'}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className={`w-full px-4 py-2 rounded-lg mb-2 text-sm outline-none ${isDark
                                ? 'bg-slate-700 text-white placeholder-slate-400 border-slate-600'
                                : 'bg-slate-100 text-slate-800 placeholder-slate-400'
                                }`}
                        />

                        {/* Message Input */}
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder={lang === 'tr' ? 'Mesajınızı yazın...' : 'Type your message...'}
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSendToWhatsApp()}
                                className={`flex-1 px-4 py-3 rounded-full text-sm outline-none ${isDark
                                    ? 'bg-slate-700 text-white placeholder-slate-400'
                                    : 'bg-slate-100 text-slate-800 placeholder-slate-400'
                                    }`}
                            />
                            <button
                                onClick={handleSendToWhatsApp}
                                disabled={!message.trim()}
                                className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${message.trim()
                                    ? 'bg-[#25D366] hover:bg-[#128C7E] text-white'
                                    : isDark ? 'bg-slate-700 text-slate-500' : 'bg-slate-200 text-slate-400'
                                    }`}
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </div>

                        {/* WhatsApp Branding */}
                        <p className="text-center text-xs text-slate-400 mt-3 flex items-center justify-center gap-1">
                            <Phone className="w-3 h-3" />
                            {lang === 'tr' ? 'WhatsApp ile devam edeceksiniz' : 'You will continue on WhatsApp'}
                        </p>
                    </div>
                </div>
            )}
        </>
    );
};
