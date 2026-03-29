import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, X, Phone, Activity, AlertCircle, MessageSquare, Send, Keyboard, Volume2, Fan } from 'lucide-react';
import { GeminiLiveService } from '../services/geminiLiveService';
import { GeminiChatService, ChatMessage } from '../services/geminiChatService';
import { ConnectionState } from '../types';

type Mode = 'voice' | 'chat';

export const VoiceAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<Mode>('voice');
  
  // Voice State
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.DISCONNECTED);
  const [volume, setVolume] = useState(0);
  const voiceServiceRef = useRef<GeminiLiveService | null>(null);

  // Chat State
  const chatServiceRef = useRef<GeminiChatService | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize Services
  useEffect(() => {
    voiceServiceRef.current = new GeminiLiveService(setConnectionState, setVolume);
    chatServiceRef.current = new GeminiChatService();
    
    // Initial Greeting Message for Chat
    setMessages([{
        id: 'init',
        role: 'model',
        text: 'Hello! I am RegAutoAI AI. How can I assist with your HVAC system today? (Merhaba! Nasıl yardımcı olabilirim?)',
        timestamp: new Date()
    }]);

    return () => {
      voiceServiceRef.current?.disconnect();
    };
  }, []);

  // Auto-scroll chat
  useEffect(() => {
    if (mode === 'chat') {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, mode, isOpen]);

  const toggleAssistant = async () => {
    if (isOpen) {
      await voiceServiceRef.current?.disconnect();
      setIsOpen(false);
    } else {
      setIsOpen(true);
      if (mode === 'voice') {
        await voiceServiceRef.current?.connect();
      }
    }
  };

  const closeAssistant = async () => {
      await voiceServiceRef.current?.disconnect();
      setIsOpen(false);
  }

  const switchMode = async (newMode: Mode) => {
      if (newMode === mode) return;
      setMode(newMode);
      
      if (newMode === 'voice') {
          await voiceServiceRef.current?.connect();
      } else {
          await voiceServiceRef.current?.disconnect();
      }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!inputText.trim() || !chatServiceRef.current) return;

      const userMsg: ChatMessage = {
          id: Date.now().toString(),
          role: 'user',
          text: inputText,
          timestamp: new Date()
      };
      setMessages(prev => [...prev, userMsg]);
      setInputText('');
      setIsTyping(true);

      const responseText = await chatServiceRef.current.sendMessage(userMsg.text);

      const modelMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: responseText,
          timestamp: new Date()
      };
      setMessages(prev => [...prev, modelMsg]);
      setIsTyping(false);
  };

  // Visualizer bars
  const bars = Array.from({ length: 5 });

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <button
          onClick={toggleAssistant}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-brand-accent text-white px-6 py-4 rounded-full shadow-lg hover:bg-orange-600 transition-all transform hover:scale-105"
        >
          <div className="relative">
             <Mic className="w-6 h-6" />
             <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-400"></span>
             </span>
          </div>
          <span className="font-semibold">AI Assistant</span>
        </button>
      )}

      {/* Main Assistant Modal/Panel */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-800 overflow-hidden flex flex-col transition-all animate-in slide-in-from-bottom-10 fade-in duration-300 h-[500px]">
          
          {/* Header & Tabs */}
          <div className="bg-brand-primary p-0">
             <div className="flex justify-between items-center p-4 text-white">
                <div className="flex items-center gap-2">
                    <Fan className="w-5 h-5 text-white animate-spin-slow" />
                    <h3 className="font-bold text-lg">RegAutoAI AI</h3>
                </div>
                <button onClick={closeAssistant} className="text-blue-100 hover:text-white transition-colors">
                    <X className="w-5 h-5" />
                </button>
             </div>
             
             {/* Tabs */}
             <div className="flex w-full bg-blue-600/50 backdrop-blur-sm">
                 <button 
                    onClick={() => switchMode('voice')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${mode === 'voice' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400' : 'text-blue-100 hover:bg-blue-600'}`}
                 >
                    <Mic className="w-4 h-4" /> Voice
                 </button>
                 <button 
                    onClick={() => switchMode('chat')}
                    className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors ${mode === 'chat' ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400' : 'text-blue-100 hover:bg-blue-600'}`}
                 >
                    <MessageSquare className="w-4 h-4" /> Chat
                 </button>
             </div>
          </div>

          {/* Body */}
          <div className="flex-1 flex flex-col bg-slate-50 dark:bg-slate-900/50 overflow-hidden relative">
            
            {/* --- VOICE MODE --- */}
            {mode === 'voice' && (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 animate-in fade-in zoom-in-95 duration-200">
                    {connectionState === ConnectionState.CONNECTING && (
                    <div className="text-gray-500 flex flex-col items-center animate-pulse">
                        <Activity className="w-12 h-12 mb-4 text-brand-accent" />
                        <p>Establishing secure connection...</p>
                    </div>
                    )}

                    {connectionState === ConnectionState.ERROR && (
                    <div className="text-red-500 flex flex-col items-center px-4">
                        <AlertCircle className="w-12 h-12 mb-4" />
                        <p className="font-medium text-lg">Connection Failed</p>
                        <p className="text-sm mt-2 text-slate-600 dark:text-slate-400">Microphone access denied or network error.</p>
                        <button onClick={() => voiceServiceRef.current?.connect()} className="mt-6 px-6 py-2 bg-white dark:bg-slate-800 border border-red-200 dark:border-red-900 rounded-full text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                            Retry Connection
                        </button>
                    </div>
                    )}

                    {connectionState === ConnectionState.CONNECTED && (
                    <div className="space-y-8 w-full">
                        <div className="text-slate-600 dark:text-slate-300">
                            <p className="font-medium text-xl">Listening...</p>
                            <p className="text-sm text-slate-400 mt-2">Speak naturally in Turkish or English.</p>
                        </div>

                        {/* Audio Visualizer */}
                        <div className="h-24 flex items-center justify-center gap-2">
                            {bars.map((_, i) => (
                                <div 
                                    key={i}
                                    className="w-3 bg-gradient-to-t from-brand-accent to-orange-400 rounded-full transition-all duration-75 shadow-lg shadow-orange-500/20"
                                    style={{
                                        height: `${Math.max(15, Math.min(100, volume * 400 * (1 + Math.random())))}%`,
                                        opacity: volume > 0.01 ? 1 : 0.4
                                    }}
                                />
                            ))}
                        </div>
                        
                        <div className="flex justify-center gap-4">
                            <div className="flex items-center gap-2 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs font-semibold">
                                <Volume2 className="w-3 h-3" /> Live Audio
                            </div>
                        </div>
                    </div>
                    )}
                    
                    {connectionState === ConnectionState.DISCONNECTED && (
                        <div className="text-slate-500 dark:text-slate-400">
                            <div className="bg-slate-200 dark:bg-slate-800 p-4 rounded-full inline-block mb-4">
                                <MicOff className="w-8 h-8" />
                            </div>
                            <p>Microphone is off</p>
                            <button onClick={() => voiceServiceRef.current?.connect()} className="mt-4 text-blue-500 font-medium hover:underline">Tap to reconnect</button>
                        </div>
                    )}
                </div>
            )}

            {/* --- CHAT MODE --- */}
            {mode === 'chat' && (
                <div className="flex-1 flex flex-col h-full animate-in fade-in slide-in-from-right-10 duration-200">
                    {/* Message List */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-3 rounded-2xl text-sm shadow-sm ${
                                    msg.role === 'user' 
                                    ? 'bg-blue-600 text-white rounded-tr-none' 
                                    : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none border border-gray-100 dark:border-slate-700'
                                }`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl rounded-tl-none border border-gray-100 dark:border-slate-700 flex gap-1">
                                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></span>
                                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <form onSubmit={handleSendMessage} className="p-3 bg-white dark:bg-slate-800 border-t border-gray-100 dark:border-slate-700 flex gap-2">
                        <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Type a message..."
                            className="flex-1 bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button 
                            type="submit" 
                            disabled={!inputText.trim() || isTyping}
                            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white p-2 rounded-full transition-colors"
                        >
                            <Send className="w-5 h-5" />
                        </button>
                    </form>
                </div>
            )}
          </div>

          {/* Footer controls (Only for Voice Mode) */}
          {mode === 'voice' && (
            <div className="p-4 bg-white dark:bg-slate-800 border-t border-gray-100 dark:border-slate-700 flex justify-between items-center">
                <div className="text-xs text-gray-400 font-mono flex items-center gap-1">
                    <div className={`w-2 h-2 rounded-full ${connectionState === ConnectionState.CONNECTED ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    {connectionState}
                </div>
                <button 
                    onClick={closeAssistant}
                    className="bg-red-50 dark:bg-red-900/20 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/40 p-3 rounded-full transition-colors"
                    title="End Call"
                >
                    <Phone className="w-5 h-5 rotate-[135deg]" />
                </button>
            </div>
          )}
        </div>
      )}
    </>
  );
};
