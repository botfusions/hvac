import React, { useState, useEffect, useMemo } from 'react';
import { Calendar, Clock, Database, User, Globe, Settings, CloudLightning, Speaker, MessageCircle, LogOut, X, CheckCircle, LayoutDashboard, Package, Users, DollarSign, Megaphone, HelpCircle, Search, ChevronRight, ChevronLeft, TrendingUp, TrendingDown, Monitor, MapPin, Mail, Phone, Trash2, FileText, Plus, Edit3 } from 'lucide-react';
import { CrmService } from '../services/crmService';
import { BlogService } from '../services/blogService';
import { Customer, Language, VoiceName, Theme, ManagerConfig, BlogPost } from '../types';

interface AdminDashboardProps {
    lang: Language;
    theme: Theme;
    currentUser: any;
    onLogout: () => void;
    onClose: () => void;
    txt: any;
}

// Helper Components
const SettingsCard: React.FC<{ title: string; desc: string; icon: React.ReactNode; children: React.ReactNode; isDark?: boolean }> = ({ title, desc, icon, children, isDark }) => (
    <div className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} rounded-2xl p-6 border shadow-sm`}>
        <div className="flex items-center gap-3 mb-4">
            <div className={`w-12 h-12 rounded-xl ${isDark ? 'bg-slate-700' : 'bg-slate-50'} flex items-center justify-center`}>{icon}</div>
            <div>
                <h3 className={`font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{title}</h3>
                <p className="text-sm text-slate-400">{desc}</p>
            </div>
        </div>
        {children}
    </div>
);

const ToggleSwitch: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label: string; isDark?: boolean }> = ({ checked, onChange, label, isDark }) => (
    <label className="flex items-center cursor-pointer">
        <div className="relative">
            <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="sr-only peer" />
            <div className={`w-11 h-6 ${isDark ? 'bg-slate-600' : 'bg-slate-200'} rounded-full peer peer-checked:bg-blue-500 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all`}></div>
        </div>
        <span className={`ml-3 text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{label}</span>
    </label>
);

const sidebarItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { id: 'blog', icon: FileText, label: 'Blog Posts' },
    { id: 'customers', icon: Users, label: 'Customers' },
    { id: 'settings', icon: Settings, label: 'Settings' },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ lang, theme, currentUser, onLogout, onClose, txt }) => {
    const [activeTab, setActiveTab] = useState<string>('customers');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest');
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);

    // Settings State
    const [baserowConfig, setBaserowConfig] = useState(CrmService.getBaserowConfig());
    const [waConfig, setWaConfig] = useState(CrmService.getWhatsAppConfig());
    const [selectedVoice, setSelectedVoice] = useState<VoiceName>('Kore');
    const [socialConfig, setSocialConfig] = useState(CrmService.getSocialConfig());
    const [managerConfig, setManagerConfig] = useState<ManagerConfig>(CrmService.getManagerConfig());
    const [saveSuccess, setSaveSuccess] = useState(false);

    // Customer Add/Edit State
    const [isEditingCustomer, setIsEditingCustomer] = useState(false);
    const [currentCustomer, setCurrentCustomer] = useState<Partial<Customer>>({});

    // Blog Edit State
    const [isEditingPost, setIsEditingPost] = useState(false);
    const [currentPost, setCurrentPost] = useState<Partial<BlogPost>>({});

    const itemsPerPage = 8;
    const isDark = theme === 'dark';

    // Get manager display name
    const managerDisplayName = managerConfig.firstName && managerConfig.lastName
        ? `${managerConfig.firstName} ${managerConfig.lastName}`
        : managerConfig.firstName || 'Admin';

    useEffect(() => {
        const saved = localStorage.getItem('regautoai_voice_name') as VoiceName;
        if (saved) setSelectedVoice(saved);
    }, []);

    useEffect(() => {
        const loadCrm = () => setCustomers(CrmService.getAllCustomers());
        const loadBlog = () => setBlogPosts(BlogService.getAllPosts());

        if (activeTab === 'dashboard' || activeTab === 'customers') {
            loadCrm();
            window.addEventListener('crm-updated', loadCrm);
        }
        if (activeTab === 'blog') {
            loadBlog();
            window.addEventListener('blog-updated', loadBlog);
        }

        return () => {
            window.removeEventListener('crm-updated', loadCrm);
            window.removeEventListener('blog-updated', loadBlog);
        };
    }, [activeTab]);

    const handleSaveSettings = () => {
        // ... existing save logic inside render ...
    };

    // Filter and sort customers
    const filteredCustomers = useMemo(() => {
        let result = [...customers];
        if (searchQuery) {
            const adminEmail = import.meta.env.VITE_ADMIN_EMAIL || 'support@regautoai.com';
            const q = searchQuery.toLowerCase();
            result = result.filter(c =>
                (c.firstName || '').toLowerCase().includes(q) ||
                (c.lastName || '').toLowerCase().includes(q) ||
                (c.email || '').toLowerCase().includes(q) ||
                (c.company || '').toLowerCase().includes(q) ||
                (c.zipCode || '').toLowerCase().includes(q) ||
                (c.serviceType || '').toLowerCase().includes(q)
            );
        }
        result = result.filter(c => c.firstName && c.firstName !== 'Unknown' && c.phoneNumber);
        if (sortBy === 'newest') result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        if (sortBy === 'oldest') result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        if (sortBy === 'name') result.sort((a, b) => a.firstName.localeCompare(b.firstName));
        return result;
    }, [customers, searchQuery, sortBy]);

    const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);
    const paginatedCustomers = filteredCustomers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const stats = {
        total: customers.length,
        members: customers.filter(c => c.marketingConsent).length,
        active: customers.filter(c => c.status === 'Active' || c.smsVerified).length,
    };

    const handleSavePost = (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentPost.title || !currentPost.excerpt) return;

        if (currentPost.id) {
            BlogService.updatePost(currentPost.id, currentPost);
        } else {
            BlogService.createPost({
                ...currentPost,
                date: new Date().toISOString().split('T')[0],
                slug: currentPost.title.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''),
                image: currentPost.image || 'https://images.unsplash.com/photo-1631541909061-71e349d1f203?q=80&w=800'
            } as any);
        }
        setBlogPosts(BlogService.getAllPosts());
        setIsEditingPost(false);
        setCurrentPost({});
        window.dispatchEvent(new Event('blog-updated'));
    };

    const handleDeletePost = (id: string) => {
        if (id && window.confirm('Delete this post?')) {
            BlogService.deletePost(id);
            setBlogPosts(BlogService.getAllPosts());
            window.dispatchEvent(new Event('blog-updated'));
        }
    };

    const handleSaveCustomer = async (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        const locale = lang;

        try {
            if (currentCustomer.id) {
                // Update logic if needed in the future
            } else {
                const newCustomer: Customer = {
                    id: crypto.randomUUID(),
                    firstName: formData.get('firstName') as string,
                    lastName: formData.get('lastName') as string,
                    fullName: `${formData.get('firstName')} ${formData.get('lastName')}`,
                    email: formData.get('email') as string,
                    phoneNumber: formData.get('phoneNumber') as string,
                    zipCode: formData.get('zipCode') as string,
                    serviceType: formData.get('serviceType') as string,
                    urgency: formData.get('urgency') as string,
                    status: 'Active',
                    smsVerified: true,
                    marketingConsent: true,
                    language: locale as Language,
                    interactions: [],
                    createdAt: new Date().toISOString(),
                    lastActive: new Date().toISOString()
                };
                await CrmService.createCustomer(newCustomer);
            }
            setCustomers(CrmService.getAllCustomers());
            setIsEditingCustomer(false);
            setCurrentCustomer({});
            window.dispatchEvent(new Event('crm-updated'));
        } catch (error) {
            console.error('Error saving customer:', error);
            alert('Failed to save customer.');
        }
    };


    // ... existing imports ...

    return (
        <div className={`fixed inset-0 z-50 flex ${isDark ? 'bg-slate-900' : 'bg-[#FAFBFF]'}`}>
            {/* Sidebar */}
            <aside className={`w-64 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} border-r flex flex-col shadow-sm transition-all duration-300`}>
                <div className="p-6 flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-cyan-400 rounded-xl flex items-center justify-center shadow-blue-500/20 shadow-lg">
                        <LayoutDashboard className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <span className={`block font-bold text-lg ${isDark ? 'text-white' : 'text-slate-800'}`}>Admin Panel</span>
                        <span className="text-[10px] text-slate-400 font-medium tracking-wider uppercase">V.2.0 Enterprise</span>
                    </div>
                </div>

                <nav className="flex-1 px-4 py-4 space-y-1">
                    {[
                        { id: 'dashboard', icon: LayoutDashboard, label: txt.nav_admin || 'Dashboard' },
                        { id: 'calendar', icon: Calendar, label: 'Calendar' },
                        { id: 'customers', icon: Users, label: txt.admin_tab_crm },
                        { id: 'blog', icon: FileText, label: 'Blog & Content' },
                        { id: 'settings', icon: Settings, label: txt.admin_tab_settings },
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${activeTab === item.id
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30 font-medium'
                                : isDark ? 'text-slate-400 hover:bg-slate-700/50 hover:text-white' : 'text-slate-500 hover:bg-blue-50 hover:text-blue-600'
                                }`}
                        >
                            <item.icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${activeTab === item.id ? 'animate-pulse-slow' : ''}`} />
                            <span className="text-sm">{item.label}</span>
                            {item.id === 'customers' && (
                                <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${activeTab === item.id ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-700'}`}>
                                    {stats.total}
                                </span>
                            )}
                        </button>
                    ))}
                </nav>

                <div className={`p-4 border-t ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
                    {/* ... User Profile ... */}
                    <div className={`p-3 rounded-xl ${isDark ? 'bg-slate-700/50' : 'bg-slate-50'} flex items-center gap-3`}>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
                            {managerConfig.firstName ? managerConfig.firstName[0] : 'A'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className={`text-sm font-semibold truncate ${isDark ? 'text-white' : 'text-slate-900'}`}>{managerDisplayName}</p>
                            <button onClick={onLogout} className="text-xs text-red-500 hover:text-red-600 font-medium flex items-center gap-1 mt-0.5">
                                <LogOut className="w-3 h-3" /> Logout
                            </button>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto bg-slate-50/50 dark:bg-slate-900/50">
                {/* ... Header ... */}
                <header className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white/80 backdrop-blur-md border-slate-200'} border-b px-8 py-5 flex items-center justify-between sticky top-0 z-20`}>
                    <div>
                        <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                            {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                        </h1>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Overview and management</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className={`px-4 py-2 rounded-lg text-sm font-medium ${isDark ? 'bg-slate-700 text-slate-300' : 'bg-blue-50 text-blue-700'}`}>
                            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors text-slate-400">
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </header>

                <div className="p-8 max-w-7xl mx-auto">
                    {/* CALENDAR TAB */}
                    {activeTab === 'calendar' && (
                        <div className="grid lg:grid-cols-3 gap-6">
                            <div className={`lg:col-span-2 ${isDark ? 'bg-slate-800' : 'bg-white'} p-6 rounded-2xl shadow-sm border ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
                                <div className="flex items-center justify-between mb-6">
                                    <h2 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-slate-800'}`}>Appointment Schedule</h2>
                                    <div className="flex gap-2">
                                        <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"><ChevronLeft className="w-5 h-5" /></button>
                                        <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"><ChevronRight className="w-5 h-5" /></button>
                                    </div>
                                </div>
                                {/* Calendar Mock Grid */}
                                <div className="grid grid-cols-7 gap-4 mb-4 text-center text-sm font-medium text-slate-400">
                                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <div key={d}>{d}</div>)}
                                </div>
                                <div className="grid grid-cols-7 gap-4">
                                    {Array.from({ length: 35 }).map((_, i) => (
                                        <div key={i} className={`aspect-square rounded-xl border ${isDark ? 'border-slate-700 hover:bg-slate-700' : 'border-slate-100 hover:bg-blue-50'} p-2 flex flex-col transition-colors cursor-pointer group relative`}>
                                            <span className={`text-sm ${i === 14 ? 'bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/30' : 'text-slate-500'}`}>{i + 1}</span>
                                            {i === 14 && <div className="mt-1 text-[10px] bg-blue-100 text-blue-700 px-1 rounded truncate">Service #123</div>}
                                            {i === 16 && <div className="mt-1 text-[10px] bg-purple-100 text-purple-700 px-1 rounded truncate">Install</div>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-6">
                                <div className={`${isDark ? 'bg-slate-800' : 'bg-white'} p-6 rounded-2xl shadow-sm border ${isDark ? 'border-slate-700' : 'border-slate-200'}`}>
                                    <h3 className={`font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Upcoming</h3>
                                    <div className="space-y-4">
                                        {[1, 2].map(i => (
                                            <div key={i} className="flex gap-4 items-start pb-4 border-b border-slate-100 dark:border-slate-700 last:border-0 last:pb-0">
                                                <div className="w-12 text-center">
                                                    <div className="text-xs font-bold text-slate-400 uppercase">Dec</div>
                                                    <div className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{14 + i}</div>
                                                </div>
                                                <div>
                                                    <div className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>HVAC Maintenance</div>
                                                    <div className="text-xs text-slate-500 flex items-center gap-1 mt-1"><Clock className="w-3 h-3" /> 09:00 AM - 11:00 AM</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* BLOG TAB (Keep existing) */}
                    {activeTab === 'blog' && (
                        <div className="space-y-6">
                            <div className="flex justify-between items-center">
                                <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>Blog Management</h2>
                                <button
                                    onClick={() => { setCurrentPost({}); setIsEditingPost(true); }}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg shadow-blue-600/20"
                                >
                                    <Plus className="w-4 h-4" /> Add Post
                                </button>
                            </div>
                            {isEditingPost && (
                                <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                                    <div className={`${isDark ? 'bg-slate-800' : 'bg-white'} p-6 rounded-2xl shadow-2xl w-full max-w-lg`}>
                                        <h3 className={`text-lg font-bold mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>{currentPost.id ? 'Edit Post' : 'New Post'}</h3>
                                        <form onSubmit={handleSavePost} className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-slate-500 mb-1">Title</label>
                                                <input required className={`w-full p-2 border rounded-lg ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50'}`} value={currentPost.title || ''} onChange={e => setCurrentPost({ ...currentPost, title: e.target.value })} />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-slate-500 mb-1">Excerpt</label>
                                                <textarea required className={`w-full p-2 border rounded-lg ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50'}`} rows={3} value={currentPost.excerpt || ''} onChange={e => setCurrentPost({ ...currentPost, excerpt: e.target.value })} />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-slate-500 mb-1">Image URL</label>
                                                <input className={`w-full p-2 border rounded-lg ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50'}`} value={currentPost.image || ''} onChange={e => setCurrentPost({ ...currentPost, image: e.target.value })} />
                                            </div>
                                            <div className="flex justify-end gap-2 mt-4">
                                                <button type="button" onClick={() => setIsEditingPost(false)} className="px-4 py-2 text-slate-500 hover:bg-slate-100 rounded-lg">Cancel</button>
                                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg">Save</button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            )}
                            <div className="grid gap-4">
                                {blogPosts.map(post => (
                                    <div key={post.id} className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} p-4 rounded-xl border shadow-sm flex gap-4`}>
                                        <img src={post.image} className="w-32 h-20 object-cover rounded-lg bg-slate-200" />
                                        <div className="flex-1">
                                            <h3 className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{post.title}</h3>
                                            <p className="text-xs text-slate-500 line-clamp-2">{post.excerpt}</p>
                                            <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                                                <Calendar className="w-3 h-3" /> {post.date}
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <button onClick={() => { setCurrentPost(post); setIsEditingPost(true); }} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"><Edit3 className="w-4 h-4" /></button>
                                            <button onClick={() => handleDeletePost(post.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* CUSTOMERS TAB (Enhanced) */}
                    {activeTab === 'customers' && (
                        <div className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} rounded-2xl border shadow-sm overflow-hidden`}>
                            <div className={`p-6 border-b ${isDark ? 'border-slate-700' : 'border-slate-100'} flex items-center justify-between`}>
                                <div>
                                    <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>All Customers</h2>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            type="text"
                                            placeholder="Search name, phone, zip or service..."
                                            value={searchQuery}
                                            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                                            className={`pl-10 pr-4 py-2 ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                        />
                                    </div>
                                    <button
                                        onClick={() => { setCurrentCustomer({}); setIsEditingCustomer(true); }}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg shadow-blue-600/20 text-sm font-medium transition-all"
                                    >
                                        <Plus className="w-4 h-4" /> Add Customer
                                    </button>
                                </div>
                            </div>
                            <table className="w-full">
                                <thead className={isDark ? 'bg-slate-700' : 'bg-slate-50'}>
                                    <tr>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Contact</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Service / Zip</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                        <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className={`divide-y ${isDark ? 'divide-slate-700' : 'divide-slate-100'}`}>
                                    {paginatedCustomers.map((customer) => (
                                        <tr key={customer.id} className={`${isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-50'} transition-colors group`}>
                                            <td className="px-6 py-4">
                                                <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-800'}`}>{customer.firstName} {customer.lastName}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{customer.phoneNumber}</span>
                                                    <span className="text-xs text-slate-400">{customer.email}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 hidden md:table-cell">
                                                <div className="flex flex-col">
                                                    <span className={`text-sm font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{customer.serviceType || 'Not specified'}</span>
                                                    <span className="text-xs text-slate-400 capitalize">{customer.zipCode || 'No area'}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex px-3 py-1 rounded-md text-xs font-medium border ${customer.status === 'Inactive' || !customer.smsVerified
                                                    ? isDark ? 'bg-red-900/30 text-red-400 border-red-800' : 'bg-red-50 text-red-600 border-red-200'
                                                    : isDark ? 'bg-green-900/30 text-green-400 border-green-800' : 'bg-green-50 text-green-600 border-green-200'
                                                    }`}>
                                                    {customer.smsVerified ? 'Verified' : 'Pending'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        if (window.confirm('Delete customer?')) {
                                                            CrmService.deleteCustomer(customer.id!);
                                                        }
                                                    }}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {/* Add/Edit Customer Modal */}
                            {isEditingCustomer && (
                                <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                                    <div className={`${isDark ? 'bg-slate-800' : 'bg-white'} p-8 rounded-2xl shadow-2xl w-full max-w-xl border ${isDark ? 'border-slate-700' : 'border-slate-100'}`}>
                                        <div className="flex justify-between items-center mb-6">
                                            <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                                {currentCustomer.id ? 'Edit Customer' : 'Add New Customer'}
                                            </h3>
                                            <button onClick={() => setIsEditingCustomer(false)} className="text-slate-400 hover:text-red-500 transition-colors">
                                                <X className="w-6 h-6" />
                                            </button>
                                        </div>
                                        
                                        <form onSubmit={handleSaveCustomer} className="space-y-5">
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">First Name</label>
                                                    <input name="firstName" required className={`w-full px-4 py-2.5 rounded-xl border ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200 shadow-sm'} focus:ring-2 focus:ring-blue-500 outline-none`} value={currentCustomer.firstName || ''} onChange={e => setCurrentCustomer({ ...currentCustomer, firstName: e.target.value })} />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Last Name</label>
                                                    <input name="lastName" required className={`w-full px-4 py-2.5 rounded-xl border ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200 shadow-sm'} focus:ring-2 focus:ring-blue-500 outline-none`} value={currentCustomer.lastName || ''} onChange={e => setCurrentCustomer({ ...currentCustomer, lastName: e.target.value })} />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Phone Number</label>
                                                    <input name="phoneNumber" required type="tel" className={`w-full px-4 py-2.5 rounded-xl border ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200 shadow-sm'} focus:ring-2 focus:ring-blue-500 outline-none`} value={currentCustomer.phoneNumber || ''} onChange={e => setCurrentCustomer({ ...currentCustomer, phoneNumber: e.target.value })} />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email Address</label>
                                                    <input name="email" type="email" className={`w-full px-4 py-2.5 rounded-xl border ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200 shadow-sm'} focus:ring-2 focus:ring-blue-500 outline-none`} value={currentCustomer.email || ''} onChange={e => setCurrentCustomer({ ...currentCustomer, email: e.target.value })} />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Zip Code / Area</label>
                                                    <input name="zipCode" className={`w-full px-4 py-2.5 rounded-xl border ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200 shadow-sm'} focus:ring-2 focus:ring-blue-500 outline-none`} value={currentCustomer.zipCode || ''} onChange={e => setCurrentCustomer({ ...currentCustomer, zipCode: e.target.value })} placeholder="e.g. 10001" />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Service Type</label>
                                                    <input name="serviceType" className={`w-full px-4 py-2.5 rounded-xl border ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200 shadow-sm'} focus:ring-2 focus:ring-blue-500 outline-none`} value={currentCustomer.serviceType || ''} onChange={e => setCurrentCustomer({ ...currentCustomer, serviceType: e.target.value })} placeholder="e.g. AC Repair" />
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Urgency</label>
                                                <select name="urgency" className={`w-full px-4 py-2.5 rounded-xl border ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200 shadow-sm'} focus:ring-2 focus:ring-blue-500 outline-none`} value={(currentCustomer as any).urgency || 'Normal'} onChange={e => setCurrentCustomer({ ...currentCustomer, urgency: e.target.value } as any)}>
                                                    <option value="Normal">Normal</option>
                                                    <option value="Urgent">Urgent (ASAP)</option>
                                                    <option value="Emergency">Emergency</option>
                                                </select>
                                            </div>

                                            <div className="flex justify-end gap-3 mt-8">
                                                <button type="button" onClick={() => setIsEditingCustomer(false)} className="px-6 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-all">Cancel</button>
                                                <button type="submit" className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:scale-[1.02] active:scale-95">
                                                    {currentCustomer.id ? 'Save Changes' : 'Create Customer'}
                                                </button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* SETTINGS TAB (Fully Restored) */}
                    {activeTab === 'settings' && (
                        <div className="space-y-6 pb-24 animate-in fade-in slide-in-from-bottom-5">
                            <div className="flex items-center justify-between mb-2">
                                <div>
                                    <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{lang === 'tr' ? 'Sistem Ayarları' : 'System Settings'}</h2>
                                    <p className="text-sm text-slate-500">Global configurations for the platform.</p>
                                </div>
                            </div>

                            <div className="grid gap-6 md:grid-cols-2">
                                {/* WhatsApp */}
                                <SettingsCard isDark={isDark} title="WhatsApp Integration" desc="Connect your business WhatsApp Cloud API." icon={<MessageCircle className="w-6 h-6 text-green-500" />}>
                                    <div className="space-y-4">
                                        <ToggleSwitch isDark={isDark} checked={waConfig.enabled} onChange={(v) => setWaConfig({ ...waConfig, enabled: v })} label="Enable WhatsApp Chat" />
                                        <input
                                            type="tel"
                                            value={waConfig.phoneNumber}
                                            onChange={e => setWaConfig({ ...waConfig, phoneNumber: e.target.value })}
                                            className={`w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all`}
                                            placeholder="+90 555 123 4567"
                                        />
                                        <textarea
                                            value={waConfig.welcomeMessage}
                                            onChange={e => setWaConfig({ ...waConfig, welcomeMessage: e.target.value })}
                                            className={`w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all`}
                                            placeholder="support@regautoai.com"
                                            rows={2}
                                        />
                                    </div>
                                </SettingsCard>

                                {/* Manager Profile */}
                                <SettingsCard isDark={isDark} title="Manager Profile" desc="Contact details for notifications." icon={<User className="w-6 h-6 text-blue-500" />}>
                                    <div className="grid grid-cols-2 gap-4">
                                        <input placeholder="First Name" value={managerConfig.firstName} onChange={e => setManagerConfig({ ...managerConfig, firstName: e.target.value })} className={`w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none`} />
                                        <input placeholder="Last Name" value={managerConfig.lastName} onChange={e => setManagerConfig({ ...managerConfig, lastName: e.target.value })} className={`w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none`} />
                                        <input placeholder="Email" value={managerConfig.email} onChange={e => setManagerConfig({ ...managerConfig, email: e.target.value })} className={`col-span-2 w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none`} />
                                        <input placeholder="Phone" value={managerConfig.phone} onChange={e => setManagerConfig({ ...managerConfig, phone: e.target.value })} className={`col-span-2 w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none`} />
                                    </div>
                                </SettingsCard>

                                {/* Social Media Links */}
                                <SettingsCard isDark={isDark} title="Social Connections" desc="Links for the website footer." icon={<Globe className="w-6 h-6 text-purple-500" />}>
                                    <div className="space-y-3">
                                        <div className="relative">
                                            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            <input placeholder="Facebook URL" value={socialConfig.facebook} onChange={e => setSocialConfig({ ...socialConfig, facebook: e.target.value })} className={`w-full pl-10 ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none`} />
                                        </div>
                                        <div className="relative">
                                            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            <input placeholder="Instagram URL" value={socialConfig.instagram} onChange={e => setSocialConfig({ ...socialConfig, instagram: e.target.value })} className={`w-full pl-10 ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none`} />
                                        </div>
                                        <div className="relative">
                                            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            <input placeholder="Twitter/X URL" value={socialConfig.twitter} onChange={e => setSocialConfig({ ...socialConfig, twitter: e.target.value })} className={`w-full pl-10 ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none`} />
                                        </div>
                                    </div>
                                </SettingsCard>

                                <div className={`col-span-2 flex justify-center pt-6`}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            CrmService.setBaserowConfig(baserowConfig);
                                            CrmService.setWhatsAppConfig(waConfig);
                                            CrmService.setSocialConfig(socialConfig);
                                            CrmService.setManagerConfig(managerConfig);
                                            localStorage.setItem('regautoai_voice_name', selectedVoice);
                                            window.dispatchEvent(new Event('config-updated'));
                                            setSaveSuccess(true);
                                            setTimeout(() => setSaveSuccess(false), 3000);
                                        }}
                                        className={`px-12 py-4 ${saveSuccess ? 'bg-green-600 shadow-green-500/30' : 'bg-gradient-to-r from-blue-600 to-cyan-500 shadow-blue-500/30'} text-white font-bold rounded-xl shadow-xl transition-all hover:scale-[1.02] active:scale-95 flex items-center gap-2`}
                                    >
                                        <CheckCircle className="w-5 h-5" />
                                        {saveSuccess ? 'Configuration Saved!' : 'Save All Changes'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
