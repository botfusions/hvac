import React, { useState, useEffect, useMemo } from 'react';
import { Database, User, Globe, Settings, CloudLightning, Speaker, MessageCircle, LogOut, X, CheckCircle, LayoutDashboard, Package, Users, DollarSign, Megaphone, HelpCircle, Search, ChevronRight, ChevronLeft, TrendingUp, TrendingDown, Monitor, MapPin, Mail, Phone, Trash2, FileText, Plus, Edit3 } from 'lucide-react';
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
        const saved = localStorage.getItem('apex_voice_name') as VoiceName;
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
            const q = searchQuery.toLowerCase();
            result = result.filter(c =>
                (c.firstName || '').toLowerCase().includes(q) ||
                (c.lastName || '').toLowerCase().includes(q) ||
                (c.email || '').toLowerCase().includes(q) ||
                (c.company || '').toLowerCase().includes(q)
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
        if (window.confirm('Delete this post?')) {
            BlogService.deletePost(id);
            setBlogPosts(BlogService.getAllPosts());
            window.dispatchEvent(new Event('blog-updated'));
        }
    };

    return (
        <div className={`fixed inset-0 z-50 flex ${isDark ? 'bg-slate-900' : 'bg-[#FAFBFF]'}`}>
            {/* Sidebar */}
            <aside className={`w-56 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} border-r flex flex-col shadow-sm`}>
                <div className="p-6 flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center">
                        <Database className="w-4 h-4 text-white" />
                    </div>
                    <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>Dashboard</span>
                    <span className="text-[10px] text-slate-400 ml-0.5">v.01</span>
                </div>

                <nav className="flex-1 px-3 py-2">
                    {sidebarItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-1 transition-all ${activeTab === item.id
                                ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
                                : isDark ? 'text-slate-400 hover:bg-slate-700' : 'text-slate-500 hover:bg-slate-50'
                                }`}
                        >
                            <item.icon className="w-5 h-5" />
                            <span className="flex-1 text-left text-sm font-medium">{item.label}</span>
                        </button>
                    ))}
                </nav>

                <div className={`p-4 border-t ${isDark ? 'border-slate-700' : 'border-slate-100'} flex items-center gap-3`}>
                    <div className={`w-10 h-10 rounded-full ${isDark ? 'bg-gradient-to-br from-slate-600 to-slate-700' : 'bg-gradient-to-br from-slate-200 to-slate-300'} flex items-center justify-center`}>
                        <User className={`w-5 h-5 ${isDark ? 'text-slate-300' : 'text-slate-500'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-800'} truncate`}>{managerDisplayName}</p>
                        <button onClick={onLogout} className="text-xs text-red-400 hover:underline">Logout</button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                <header className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} border-b px-8 py-4 flex items-center justify-between sticky top-0 z-10`}>
                    <h1 className={`text-2xl font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        {lang === 'tr' ? 'Merhaba' : 'Hello'} {managerConfig.firstName || 'Admin'} <span className="inline-block animate-wave">👋</span>
                    </h1>
                    <button onClick={onClose} className={`p-2 ${isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100'} rounded-lg transition-colors`}>
                        <X className={`w-5 h-5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
                    </button>
                </header>

                <div className="p-8">
                    {/* BLOG TAB */}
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

                            {/* Edit/Create Modal */}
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

                            {/* Blog List */}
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

                    {/* CUSTOMERS TAB */}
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
                                            placeholder="Search"
                                            value={searchQuery}
                                            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                                            className={`pl-10 pr-4 py-2 ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                        />
                                    </div>
                                </div>
                            </div>
                            <table className="w-full">
                                <thead className={isDark ? 'bg-slate-700' : 'bg-slate-50'}>
                                    <tr>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer Name</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone</th>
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
                                                <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{customer.phoneNumber}</span>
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
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* SETTINGS TAB */}
                    {activeTab === 'settings' && (
                        <div className="space-y-6 pb-24">
                            <div className="flex items-center justify-between mb-2">
                                <div>
                                    <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{lang === 'tr' ? 'Sistem Ayarları' : 'System Settings'}</h2>
                                </div>
                            </div>

                            <div className="grid gap-6 md:grid-cols-2">
                                {/* WhatsApp Integration */}
                                <SettingsCard isDark={isDark} title="WhatsApp" desc="Configure chat button." icon={<MessageCircle className="w-6 h-6 text-[#25D366]" />}>
                                    <div className="space-y-4">
                                        <ToggleSwitch isDark={isDark} checked={waConfig.enabled} onChange={(v) => setWaConfig({ ...waConfig, enabled: v })} label="Enable" />
                                        <input
                                            type="tel"
                                            value={waConfig.phoneNumber}
                                            onChange={e => setWaConfig({ ...waConfig, phoneNumber: e.target.value })}
                                            className={`w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-2 text-sm`}
                                            placeholder="Phone Number"
                                        />
                                    </div>
                                </SettingsCard>

                                {/* Save Button */}
                                <div className={`col-span-2 flex justify-center pt-6`}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            CrmService.setBaserowConfig(baserowConfig);
                                            CrmService.setWhatsAppConfig(waConfig);
                                            CrmService.setSocialConfig(socialConfig);
                                            CrmService.setManagerConfig(managerConfig);
                                            localStorage.setItem('apex_voice_name', selectedVoice);
                                            window.dispatchEvent(new Event('config-updated'));
                                            setSaveSuccess(true);
                                            setTimeout(() => setSaveSuccess(false), 3000);
                                        }}
                                        className={`px-10 py-4 ${saveSuccess ? 'bg-green-600' : 'bg-blue-600'} text-white font-bold rounded-xl shadow-xl transition-all`}
                                    >
                                        {saveSuccess ? 'Saved!' : 'Save All Settings'}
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
