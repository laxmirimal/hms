import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LogOut, Menu, LayoutDashboard, CalendarDays,
    Users, BedDouble, Package, Bell, FileSpreadsheet, FileText, LayoutGrid, Ticket
} from 'lucide-react';

const ReceptionLayout: React.FC = () => {
    const { logout, user, hasPermission } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { path: '/reception', label: 'Dashboard', icon: LayoutDashboard, permission: null },
        { path: '/reception/bookings', label: 'Bookings', icon: CalendarDays, permission: null },
        { path: '/reception/guests', label: 'Guests', icon: Users, permission: null },
        { path: '/reception/rooms', label: 'Rooms', icon: BedDouble, permission: null },
        { path: '/reception/purchase-bills', label: 'Purchase Bills', icon: Package, permission: ['VIEW_INVENTORY', 'MANAGE_INVENTORY'] },
        { path: '/reception/parties', label: 'Parties', icon: Users, permission: ['VIEW_INVENTORY', 'MANAGE_INVENTORY'] },
        { path: '/reception/reports', label: 'Reports', icon: FileSpreadsheet, permission: null },
        { path: '/reception/estimate-bills', label: 'Estimate Bills', icon: FileText, permission: 'MANAGE_ESTIMATES' },
        { path: '/reception/tables', label: 'Table Management', icon: LayoutGrid, permission: ['MANAGE_ORDERS', 'VIEW_ORDERS'] },
        { path: '/reception/orders', label: 'Restaurant Orders', icon: Package, permission: ['MANAGE_ORDERS', 'VIEW_ORDERS'] },
        { path: '/reception/discounts', label: 'Discount Management', icon: Ticket, permission: ['MANAGE_ORDERS', 'ADMIN'] },
    ];

    return (
        <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
            {/* Sidebar Overlay for Mobile */}
            {!isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 lg:hidden"
                    onClick={() => setIsSidebarOpen(true)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
                    fixed lg:static inset-y-0 left-0 z-40
                    w-[280px] bg-slate-900 text-white shadow-2xl transform transition-transform duration-300 ease-in-out
                    ${!isSidebarOpen ? '-translate-x-full lg:w-[80px] lg:translate-x-0' : 'translate-x-0'}
                    flex flex-col border-r border-slate-800
                `}
            >
                {/* Logo Area */}
                <div className="h-20 flex items-center px-6 border-b border-slate-800/50 bg-slate-950">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                            <span className="font-bold text-xl">N</span>
                        </div>
                        {isSidebarOpen && (
                            <div className="flex flex-col animate-fade-in">
                                <span className="font-bold text-lg tracking-tight">Narvada</span>
                                <span className="text-[10px] uppercase tracking-widest text-slate-400">Reception</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
                    {navItems.map((item) => {
                        const canAccess = !item.permission || (
                            Array.isArray(item.permission)
                                ? item.permission.some(p => hasPermission(p))
                                : hasPermission(item.permission)
                        );

                        if (!canAccess) return null;

                        const isActive = location.pathname === item.path || (item.path !== '/reception' && location.pathname.startsWith(item.path));

                        return (
                            <button
                                key={item.path}
                                onClick={() => navigate(item.path)}
                                className={`
                                    w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative
                                    ${isActive
                                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                                    }
                                `}
                                title={!isSidebarOpen ? item.label : undefined}
                            >
                                <item.icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}`} />

                                {isSidebarOpen && (
                                    <span className="font-medium text-sm whitespace-nowrap animate-fade-in">
                                        {item.label}
                                    </span>
                                )}

                                {/* Active Indicator Strip */}
                                {isActive && !isSidebarOpen && (
                                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-500 rounded-r-full" />
                                )}
                            </button>
                        );
                    })}
                </nav>

                {/* User Profile Footer */}
                <div className="p-4 border-t border-slate-800 bg-slate-950/50">
                    <div className={`flex items-center gap-3 ${!isSidebarOpen ? 'justify-center' : ''}`}>
                        <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-bold">
                            {user?.name?.[0]}
                        </div>
                        {isSidebarOpen && (
                            <div className="flex-1 min-w-0 animate-fade-in">
                                <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                                <p className="text-xs text-slate-500 truncate">{user?.role}</p>
                            </div>
                        )}
                        {isSidebarOpen && (
                            <button
                                onClick={handleLogout}
                                className="p-2 hover:bg-red-500/10 hover:text-red-400 text-slate-500 rounded-lg transition-colors"
                                title="Logout"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        )}
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col h-screen overflow-hidden bg-slate-50">
                {/* Top Header */}
                <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-20">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors lg:block hidden"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <button
                            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                            className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors lg:hidden block"
                        >
                            <Menu className="w-6 h-6" />
                        </button>

                        <div>
                            <h2 className="text-xl font-bold text-slate-800">
                                {navItems.find(i => i.path === location.pathname)?.label || 'Dashboard'}
                            </h2>
                            <p className="text-xs text-slate-500">Welcome back, {user?.name}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="p-2 relative hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>
                    </div>
                </header>

                {/* Content Scrollable */}
                <div className="flex-1 overflow-auto p-6 md:p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default ReceptionLayout;
