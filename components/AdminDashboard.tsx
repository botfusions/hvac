import React, { useState, useEffect, useMemo } from 'react';
import { Database, User, Globe, Settings, CloudLightning, Speaker, MessageCircle, LogOut, X, CheckCircle, LayoutDashboard, Package, Users, DollarSign, Megaphone, HelpCircle, Search, ChevronRight, ChevronLeft, TrendingUp, TrendingDown, Monitor, MapPin, Mail, Phone, Trash2 } from 'lucide-react';
import { CrmService } from '../services/crmService';
import { Customer, Language, VoiceName, Theme, ManagerConfig } from '../types';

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
    { id: 'products', icon: Package, label: 'Product', hasArrow: true },
    { id: 'customers', icon: Users, label: 'Customers' },
    { id: 'income', icon: DollarSign, label: 'Income', hasArrow: true },
    { id: 'promote', icon: Megaphone, label: 'Promote', hasArrow: true },
    { id: 'settings', icon: Settings, label: 'Settings' },
    { id: 'help', icon: HelpCircle, label: 'Help' },
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ lang, theme, currentUser, onLogout, onClose, txt }) => {
    const [activeTab, setActiveTab] = useState<string>('customers');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest');
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [baserowConfig, setBaserowConfig] = useState(CrmService.getBaserowConfig());
    const [waConfig, setWaConfig] = useState(CrmService.getWhatsAppConfig());
    const [selectedVoice, setSelectedVoice] = useState<VoiceName>('Kore');
    const [socialConfig, setSocialConfig] = useState(CrmService.getSocialConfig());
    const [managerConfig, setManagerConfig] = useState<ManagerConfig>(CrmService.getManagerConfig());
    const [saveSuccess, setSaveSuccess] = useState(false);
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
        if (activeTab === 'dashboard' || activeTab === 'customers') {
            const load = () => setCustomers(CrmService.getAllCustomers());
            load();
            window.addEventListener('crm-updated', load);
            return () => window.removeEventListener('crm-updated', load);
        }
    }, [activeTab]);

    const handleSaveSettings = () => {
        CrmService.setBaserowConfig(baserowConfig);
        CrmService.setWhatsAppConfig(waConfig);
        CrmService.setSocialConfig(socialConfig);
        CrmService.setManagerConfig(managerConfig);
        localStorage.setItem('apex_voice_name', selectedVoice);
        alert(lang === 'tr' ? 'Ayarlar kaydedildi.' : lang === 'es' ? 'Configuración guardada.' : 'Settings saved.');
        window.dispatchEvent(new Event('config-updated'));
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

        // Filter empty/invalid records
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

    return (
        <div className={`fixed inset-0 z-50 flex ${isDark ? 'bg-slate-900' : 'bg-[#FAFBFF]'}`}>
            {/* Sidebar */}
            <aside className={`w-56 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} border-r flex flex-col shadow-sm`}>
                {/* Logo */}
                <div className="p-6 flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center">
                        <Database className="w-4 h-4 text-white" />
                    </div>
                    <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>Dashboard</span>
                    <span className="text-[10px] text-slate-400 ml-0.5">v.01</span>
                </div>

                {/* Nav Items */}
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
                            {item.hasArrow && <ChevronRight className="w-4 h-4 opacity-50" />}
                        </button>
                    ))}
                </nav>

                {/* User Profile */}
                <div className={`p-4 border-t ${isDark ? 'border-slate-700' : 'border-slate-100'} flex items-center gap-3`}>
                    <div className={`w-10 h-10 rounded-full ${isDark ? 'bg-gradient-to-br from-slate-600 to-slate-700' : 'bg-gradient-to-br from-slate-200 to-slate-300'} flex items-center justify-center`}>
                        <User className={`w-5 h-5 ${isDark ? 'text-slate-300' : 'text-slate-500'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-slate-800'} truncate`}>{managerDisplayName}</p>
                        <p className="text-xs text-slate-400 truncate">{lang === 'tr' ? 'Yönetici' : 'Manager'}</p>
                    </div>
                    <button onClick={onLogout} className="text-slate-400 hover:text-red-500 transition-colors">
                        <LogOut className="w-4 h-4" />
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                {/* Header */}
                <header className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} border-b px-8 py-4 flex items-center justify-between sticky top-0 z-10`}>
                    <h1 className={`text-2xl font-semibold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        {lang === 'tr' ? 'Merhaba' : 'Hello'} {managerConfig.firstName || 'Admin'} <span className="inline-block animate-wave">👋</span>
                    </h1>
                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className={`pl-10 pr-4 py-2 ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                            />
                        </div>
                        <button onClick={onClose} className={`p-2 ${isDark ? 'hover:bg-slate-700' : 'hover:bg-slate-100'} rounded-lg transition-colors`}>
                            <X className={`w-5 h-5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
                        </button>
                    </div>
                </header>

                <div className="p-8">
                    {/* Stats Cards */}
                    {(activeTab === 'dashboard' || activeTab === 'customers') && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <div className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} rounded-2xl p-6 border shadow-sm flex items-center gap-4`}>
                                <div className={`w-16 h-16 rounded-full ${isDark ? 'bg-green-900/30' : 'bg-green-50'} flex items-center justify-center`}>
                                    <Users className="w-7 h-7 text-green-500" />
                                </div>
                                <div>
                                    <p className="text-sm text-slate-400">Total Customers</p>
                                    <p className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{stats.total.toLocaleString()}</p>
                                    <p className="text-xs text-green-500 flex items-center gap-1 mt-1">
                                        <TrendingUp className="w-3 h-3" /> 16% this month
                                    </p>
                                </div>
                            </div>

                            <div className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} rounded-2xl p-6 border shadow-sm flex items-center gap-4`}>
                                <div className={`w-16 h-16 rounded-full ${isDark ? 'bg-blue-900/30' : 'bg-blue-50'} flex items-center justify-center`}>
                                    <User className="w-7 h-7 text-blue-500" />
                                </div>
                                <div>
                                    <p className="text-sm text-slate-400">Members</p>
                                    <p className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{stats.members.toLocaleString()}</p>
                                    <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                                        <TrendingDown className="w-3 h-3" /> 1% this month
                                    </p>
                                </div>
                            </div>

                            <div className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} rounded-2xl p-6 border shadow-sm flex items-center gap-4`}>
                                <div className={`w-16 h-16 rounded-full ${isDark ? 'bg-purple-900/30' : 'bg-purple-50'} flex items-center justify-center`}>
                                    <Monitor className="w-7 h-7 text-purple-500" />
                                </div>
                                <div>
                                    <p className="text-sm text-slate-400">Active Now</p>
                                    <p className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{stats.active}</p>
                                    <div className="flex -space-x-2 mt-2">
                                        {[...Array(Math.min(5, stats.active))].map((_, i) => (
                                            <div key={i} className={`w-6 h-6 rounded-full bg-gradient-to-br ${isDark ? 'from-slate-600 to-slate-700 border-slate-800' : 'from-slate-200 to-slate-300 border-white'} border-2`} />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Customers Table */}
                    {activeTab === 'customers' && (
                        <div className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} rounded-2xl border shadow-sm overflow-hidden`}>
                            <div className={`p-6 border-b ${isDark ? 'border-slate-700' : 'border-slate-100'} flex items-center justify-between`}>
                                <div>
                                    <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>All Customers</h2>
                                    <p className="text-sm text-green-500">Active Members</p>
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
                                    <select
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value as any)}
                                        className={`px-4 py-2 ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg text-sm focus:outline-none`}
                                    >
                                        <option value="newest">Newest</option>
                                        <option value="oldest">Oldest</option>
                                        <option value="name">Name</option>
                                    </select>
                                    <button onClick={() => CrmService.createRandomCustomer()} className="px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition-colors">
                                        + Add Customer
                                    </button>
                                </div>
                            </div>

                            {/* Table */}
                            <table className="w-full">
                                <thead className={isDark ? 'bg-slate-700' : 'bg-slate-50'}>
                                    <tr>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer Name</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Company</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone Number</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</th>
                                        <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Country</th>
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
                                                <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{customer.company || 'N/A'}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{customer.phoneNumber}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-blue-500">{customer.email || 'N/A'}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{customer.country || 'Turkey'}</span>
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
                                                        if (window.confirm('Bu müşteriyi silmek istediğinize emin misiniz? / Are you sure?')) {
                                                            CrmService.deleteCustomer(customer.id!);
                                                        }
                                                    }}
                                                    className="p-2 text-red-500 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 rounded-lg transition-colors"
                                                    title="Delete / Sil"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {/* Pagination */}
                            <div className={`p-4 border-t ${isDark ? 'border-slate-700' : 'border-slate-100'} flex items-center justify-between`}>
                                <p className="text-sm text-slate-500">
                                    Showing data {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredCustomers.length)} of {filteredCustomers.length} entries
                                </p>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                        disabled={currentPage === 1}
                                        className={`p-2 rounded-lg ${isDark ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-slate-100'} disabled:opacity-50 disabled:cursor-not-allowed`}
                                    >
                                        <ChevronLeft className="w-4 h-4" />
                                    </button>
                                    {[...Array(Math.min(4, totalPages))].map((_, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setCurrentPage(i + 1)}
                                            className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${currentPage === i + 1 ? 'bg-blue-500 text-white' : isDark ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-slate-100 text-slate-600'
                                                }`}
                                        >
                                            {i + 1}
                                        </button>
                                    ))}
                                    {totalPages > 4 && <span className="text-slate-400">...</span>}
                                    {totalPages > 4 && (
                                        <button onClick={() => setCurrentPage(totalPages)} className={`w-8 h-8 rounded-lg text-sm font-medium ${isDark ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-slate-100 text-slate-600'}`}>
                                            {totalPages}
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                        disabled={currentPage === totalPages || totalPages === 0}
                                        className={`p-2 rounded-lg ${isDark ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-slate-100'} disabled:opacity-50 disabled:cursor-not-allowed`}
                                    >
                                        <ChevronRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Dashboard View */}
                    {activeTab === 'dashboard' && (
                        <div className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} rounded-2xl border shadow-sm p-6`}>
                            <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-800'} mb-4`}>Recent Activity</h2>
                            <div className="space-y-3">
                                {customers.slice(0, 5).map(c => (
                                    <div key={c.id} className={`flex items-center gap-4 p-3 ${isDark ? 'bg-slate-700' : 'bg-slate-50'} rounded-xl`}>
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-cyan-400 flex items-center justify-center text-white font-bold">
                                            {c.firstName[0]}
                                        </div>
                                        <div className="flex-1">
                                            <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-slate-800'}`}>{c.firstName} {c.lastName}</p>
                                            <p className="text-xs text-slate-400">{c.email || c.phoneNumber}</p>
                                        </div>
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${c.smsVerified ? isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-600' : isDark ? 'bg-slate-600 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>
                                            {c.smsVerified ? 'Verified' : 'Pending'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Settings Tab - Full Integrations */}
                    {activeTab === 'settings' && (
                        <div className="space-y-6 pb-24">
                            <div className="flex items-center justify-between mb-2">
                                <div>
                                    <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{lang === 'tr' ? 'Sistem Ayarları' : 'System Settings'}</h2>
                                    <p className="text-sm text-slate-400">{lang === 'tr' ? 'Entegrasyonları ve tercihleri yapılandırın' : 'Configure integrations and preferences'}</p>
                                </div>
                            </div>

                            <div className="grid gap-6 md:grid-cols-2">
                                {/* WhatsApp Integration */}
                                <SettingsCard isDark={isDark} title={txt.whatsapp_title || "WhatsApp Business"} desc={txt.whatsapp_desc || "Configure WhatsApp chat button."} icon={<MessageCircle className="w-6 h-6 text-[#25D366]" />}>
                                    <div className="space-y-4">
                                        <ToggleSwitch isDark={isDark} checked={waConfig.enabled} onChange={(v) => setWaConfig({ ...waConfig, enabled: v })} label="Show WhatsApp Button" />
                                        <div>
                                            <label className={`block text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'} mb-1`}>{txt.wa_phone_label || "Business Phone Number"}</label>
                                            <input
                                                type="tel"
                                                placeholder="905551234567"
                                                value={waConfig.phoneNumber}
                                                onChange={e => setWaConfig({ ...waConfig, phoneNumber: e.target.value })}
                                                className={`w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none`}
                                            />
                                        </div>
                                        <div>
                                            <label className={`block text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'} mb-1`}>{txt.wa_msg_label || "Welcome Message"}</label>
                                            <input
                                                type="text"
                                                placeholder="Hello! How can we help you?"
                                                value={waConfig.welcomeMessage}
                                                onChange={e => setWaConfig({ ...waConfig, welcomeMessage: e.target.value })}
                                                className={`w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none`}
                                            />
                                        </div>
                                    </div>
                                </SettingsCard>

                                {/* Social Media Links */}
                                <SettingsCard isDark={isDark} title="Social Media" desc="Links for footer social icons." icon={<Globe className="w-6 h-6 text-blue-500" />}>
                                    <div className="space-y-3">
                                        <div>
                                            <label className={`block text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'} mb-1`}>Facebook</label>
                                            <input type="text" placeholder="https://facebook.com/yourpage" value={socialConfig.facebook} onChange={e => setSocialConfig({ ...socialConfig, facebook: e.target.value })} className={`w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none`} />
                                        </div>
                                        <div>
                                            <label className={`block text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'} mb-1`}>Instagram</label>
                                            <input type="text" placeholder="https://instagram.com/yourpage" value={socialConfig.instagram} onChange={e => setSocialConfig({ ...socialConfig, instagram: e.target.value })} className={`w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none`} />
                                        </div>
                                        <div>
                                            <label className={`block text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'} mb-1`}>Twitter (X)</label>
                                            <input type="text" placeholder="https://twitter.com/yourpage" value={socialConfig.twitter} onChange={e => setSocialConfig({ ...socialConfig, twitter: e.target.value })} className={`w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-slate-500 focus:border-transparent outline-none`} />
                                        </div>
                                        <div>
                                            <label className={`block text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'} mb-1`}>LinkedIn</label>
                                            <input type="text" placeholder="https://linkedin.com/company/yourpage" value={socialConfig.linkedin} onChange={e => setSocialConfig({ ...socialConfig, linkedin: e.target.value })} className={`w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none`} />
                                        </div>
                                    </div>
                                </SettingsCard>

                                {/* Baserow Database */}
                                <SettingsCard isDark={isDark} title={txt.baserow_title || "Baserow Database"} desc={txt.baserow_desc || "Sync with Baserow cloud tables."} icon={<CloudLightning className="w-6 h-6 text-green-500" />}>
                                    <div className="space-y-4">
                                        <ToggleSwitch isDark={isDark} checked={baserowConfig.enabled} onChange={(v) => setBaserowConfig({ ...baserowConfig, enabled: v })} label="Enable Baserow Sync" />
                                        <div>
                                            <label className={`block text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'} mb-1`}>Database API Token</label>
                                            <input
                                                type="password"
                                                placeholder="Enter your API token"
                                                value={baserowConfig.apiKey}
                                                onChange={e => setBaserowConfig({ ...baserowConfig, apiKey: e.target.value })}
                                                className={`w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none`}
                                            />
                                        </div>
                                        <div>
                                            <label className={`block text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'} mb-1`}>Table ID</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. 12345"
                                                value={baserowConfig.tableId}
                                                onChange={e => setBaserowConfig({ ...baserowConfig, tableId: e.target.value })}
                                                className={`w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none`}
                                            />
                                        </div>
                                        <p className="text-xs text-slate-400">API: baserow.botfusions.com (Self-Hosted)</p>
                                    </div>
                                </SettingsCard>

                                {/* AI Voice Settings */}
                                <SettingsCard isDark={isDark} title={txt.voice_title || "AI Voice Agent"} desc={txt.voice_desc || "Select voice for AI assistant."} icon={<Speaker className="w-6 h-6 text-purple-500" />}>
                                    <div className="space-y-3">
                                        <label className={`block text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'} mb-2`}>{txt.voice_label || "Select Voice"}</label>
                                        <div className="grid grid-cols-2 gap-3">
                                            {['Kore', 'Fenrir', 'Puck', 'Aoede', 'Charon'].map((v) => (
                                                <button key={v} onClick={() => setSelectedVoice(v as VoiceName)}
                                                    className={`px-4 py-3 rounded-lg border text-sm font-medium flex items-center justify-between transition-all ${selectedVoice === v ? 'border-purple-500 bg-purple-50 text-purple-700' : isDark ? 'border-slate-600 text-slate-300 hover:border-purple-400' : 'border-slate-200 text-slate-600 hover:border-purple-300'}`}>
                                                    {v}
                                                    {selectedVoice === v && <CheckCircle className="w-4 h-4 text-purple-500" />}
                                                </button>
                                            ))}
                                        </div>
                                        <p className="text-xs text-slate-400 mt-2">
                                            {selectedVoice === 'Kore' || selectedVoice === 'Aoede' ? '🎤 Female Voice' : '🎤 Male Voice'}
                                        </p>
                                    </div>
                                </SettingsCard>

                                {/* Manager Profile */}
                                <SettingsCard isDark={isDark} title={lang === 'tr' ? "Yönetici Profili" : "Manager Profile"} desc={lang === 'tr' ? "İşletme yöneticisi bilgileri" : "Business manager information"} icon={<User className="w-6 h-6 text-blue-500" />}>
                                    <div className="space-y-3">
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className={`block text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'} mb-1`}>{lang === 'tr' ? 'Ad' : 'First Name'}</label>
                                                <input
                                                    type="text"
                                                    placeholder="Ahmet"
                                                    value={managerConfig.firstName}
                                                    onChange={e => setManagerConfig({ ...managerConfig, firstName: e.target.value })}
                                                    className={`w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none`}
                                                />
                                            </div>
                                            <div>
                                                <label className={`block text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'} mb-1`}>{lang === 'tr' ? 'Soyad' : 'Last Name'}</label>
                                                <input
                                                    type="text"
                                                    placeholder="Yılmaz"
                                                    value={managerConfig.lastName}
                                                    onChange={e => setManagerConfig({ ...managerConfig, lastName: e.target.value })}
                                                    className={`w-full ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none`}
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className={`block text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'} mb-1`}>{lang === 'tr' ? 'E-posta Adresi' : 'Email Address'}</label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                <input
                                                    type="email"
                                                    placeholder="yonetici@sirket.com"
                                                    value={managerConfig.email}
                                                    onChange={e => setManagerConfig({ ...managerConfig, email: e.target.value })}
                                                    className={`w-full pl-10 ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none`}
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className={`block text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'} mb-1`}>{lang === 'tr' ? 'Telefon (WhatsApp Bildirimleri için)' : 'Phone (For WhatsApp Notifications)'}</label>
                                            <div className="relative">
                                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                                <input
                                                    type="tel"
                                                    placeholder="905551234567"
                                                    value={managerConfig.phone}
                                                    onChange={e => setManagerConfig({ ...managerConfig, phone: e.target.value })}
                                                    className={`w-full pl-10 ${isDark ? 'bg-slate-700 border-slate-600 text-white' : 'bg-slate-50 border-slate-200'} border rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none`}
                                                />
                                            </div>
                                            <p className="text-xs text-slate-400 mt-1">{lang === 'tr' ? '📱 Yeni müşteri kaydında bu numaraya WhatsApp bildirimi gönderilir' : '📱 WhatsApp notification will be sent to this number for new customers'}</p>
                                        </div>
                                    </div>
                                </SettingsCard>
                            </div>

                            {/* Save Button - Fixed at bottom */}
                            <div className={`sticky bottom-0 flex flex-col items-center gap-3 pt-6 pb-4 ${isDark ? 'bg-slate-900' : 'bg-slate-50'}`}>
                                {saveSuccess && (
                                    <div className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg animate-pulse">
                                        <CheckCircle className="w-5 h-5" />
                                        <span className="font-medium">{lang === 'tr' ? 'Ayarlar başarıyla kaydedildi!' : 'Settings saved successfully!'}</span>
                                    </div>
                                )}
                                <button
                                    type="button"
                                    onClick={() => {
                                        CrmService.setBaserowConfig(baserowConfig);
                                        CrmService.setWhatsAppConfig(waConfig);
                                        CrmService.setSocialConfig(socialConfig);
                                        CrmService.setManagerConfig(managerConfig);
                                        localStorage.setItem('apex_voice_name', selectedVoice);
                                        window.dispatchEvent(new Event('config-updated'));

                                        // Show success message
                                        setSaveSuccess(true);
                                        setTimeout(() => setSaveSuccess(false), 3000);
                                    }}
                                    className={`px-10 py-4 ${saveSuccess ? 'bg-green-600' : 'bg-gradient-to-r from-green-500 to-green-600'} text-white font-bold rounded-xl hover:from-green-600 hover:to-green-700 transition-all flex items-center gap-3 shadow-xl shadow-green-500/30 text-lg cursor-pointer active:scale-95`}
                                >
                                    <CheckCircle className="w-6 h-6" />
                                    {saveSuccess
                                        ? (lang === 'tr' ? '✓ Kaydedildi!' : '✓ Saved!')
                                        : (lang === 'tr' ? '💾 Tüm Ayarları Kaydet' : '💾 Save All Settings')}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Help Tab */}
                    {activeTab === 'help' && (
                        <div className={`${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'} rounded-2xl border shadow-sm p-8`}>
                            <div className="text-center max-w-md mx-auto">
                                <div className={`w-16 h-16 ${isDark ? 'bg-blue-900/30' : 'bg-blue-100'} rounded-full flex items-center justify-center mx-auto mb-4`}>
                                    <HelpCircle className="w-8 h-8 text-blue-500" />
                                </div>
                                <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-800'} mb-2`}>Need Help?</h2>
                                <p className="text-slate-500 mb-6">Contact our support team for assistance with your HVAC CRM system.</p>
                                <div className="space-y-3">
                                    <a href="mailto:support@apexhvac.com" className="block w-full px-4 py-3 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors">
                                        📧 Email Support
                                    </a>
                                    <a href="tel:+905551234567" className={`block w-full px-4 py-3 ${isDark ? 'bg-slate-700 text-slate-200 hover:bg-slate-600' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'} rounded-xl font-medium transition-colors`}>
                                        📞 Call Support
                                    </a>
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
