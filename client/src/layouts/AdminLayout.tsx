import React, { useState } from 'react';
import {
    Menu, X, Home, Users, Settings, LogOut,
    BedDouble, CalendarDays, UtensilsCrossed, FileText, UserCheck
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface AdminLayoutProps {
    children: React.ReactNode;
}

const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const { logout, user, hasPermission } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar */}
            <aside
                className={`bg-slate-900 text-slate-300 transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'
                    } flex-shrink-0 min-h-screen fixed left-0 top-0 z-20 shadow-xl`}
            >
                <div className="p-4 flex items-center justify-between border-b border-slate-700/50 bg-slate-950">
                    {isSidebarOpen && (
                        <div className="flex flex-col">
                            <span className="font-bold text-lg text-white tracking-wide">Hotel Narvada</span>
                            <span className="text-xs text-slate-500 uppercase tracking-wider">Admin Panel</span>
                        </div>
                    )}
                    <button
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                    >
                        {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>


                <nav className="p-3 space-y-1 mt-2 overflow-y-auto max-h-[calc(100vh-80px)]">
                    <NavItem
                        icon={<Home size={20} />}
                        label="Dashboard"
                        isOpen={isSidebarOpen}
                        isActive={location.pathname === '/admin'}
                        onClick={() => navigate('/admin')}
                    />

                    <div className="my-4 border-t border-slate-800 mx-2" />

                    {(hasPermission('VIEW_ROOMS') || user?.role === 'ADMIN') && (
                        <NavItem
                            icon={<BedDouble size={20} />}
                            label="Room Management"
                            isOpen={isSidebarOpen}
                            isActive={location.pathname.startsWith('/admin/rooms')}
                            onClick={() => navigate('/admin/rooms')}
                        />
                    )}
                    {(hasPermission('CHECK_IN') || user?.role === 'ADMIN') && (
                        <NavItem
                            icon={<CalendarDays size={20} />}
                            label="Bookings"
                            isOpen={isSidebarOpen}
                            isActive={location.pathname.startsWith('/admin/bookings')}
                            onClick={() => navigate('/admin/bookings')}
                        />
                    )}
                    {(hasPermission('CHECK_IN') || user?.role === 'ADMIN') && (
                        <NavItem
                            icon={<UserCheck size={20} />}
                            label="Guests"
                            isOpen={isSidebarOpen}
                            isActive={location.pathname.startsWith('/admin/guests')}
                            onClick={() => navigate('/admin/guests')}
                        />
                    )}

                    <div className="my-4 border-t border-slate-800 mx-2" />

                    {(hasPermission('TAKE_ORDER') || user?.role === 'ADMIN') && (
                        <NavItem
                            icon={<UtensilsCrossed size={20} />}
                            label="Restaurant"
                            isOpen={isSidebarOpen}
                            isActive={location.pathname.startsWith('/admin/restaurant')}
                            onClick={() => navigate('/admin/restaurant')}
                        />
                    )}

                    <div className="my-4 border-t border-slate-800 mx-2" />

                    {(hasPermission('READ_USER') || user?.role === 'ADMIN') && (
                        <NavItem
                            icon={<Users size={20} />}
                            label="Staff"
                            isOpen={isSidebarOpen}
                            isActive={location.pathname.startsWith('/admin/staff')}
                            onClick={() => navigate('/admin/staff')}
                        />
                    )}
                    {(hasPermission('VIEW_REPORTS') || user?.role === 'ADMIN') && (
                        <NavItem
                            icon={<FileText size={20} />}
                            label="Reports"
                            isOpen={isSidebarOpen}
                            isActive={location.pathname.startsWith('/admin/reports')}
                            onClick={() => navigate('/admin/reports')}
                        />
                    )}
                    {(hasPermission('MANAGE_SETTINGS') || user?.role === 'ADMIN') && (
                        <NavItem
                            icon={<Settings size={20} />}
                            label="Settings"
                            isOpen={isSidebarOpen}
                            isActive={location.pathname.startsWith('/admin/settings')}
                            onClick={() => navigate('/admin/settings')}
                        />
                    )}

                    <div className="mt-8 pt-4 border-t border-slate-800">
                        <NavItem
                            icon={<LogOut size={20} />}
                            label="Logout"
                            isOpen={isSidebarOpen}
                            onClick={handleLogout}
                            className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                        />
                    </div>
                </nav>
            </aside>

            {/* Main Content */}
            <div className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
                <header className="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center sticky top-0 z-10">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
                        <p className="text-sm text-gray-500">Welcome back, {user?.name || 'Admin'}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-semibold text-gray-700">{user?.name}</p>
                            <p className="text-xs text-gray-500">{user?.role}</p>
                        </div>
                        <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md ring-2 ring-indigo-100">
                            {user?.name?.[0]?.toUpperCase() || 'A'}
                        </div>
                    </div>
                </header>
                <main className="p-8">
                    {children}
                </main>
            </div>
        </div>
    );
};

interface NavItemProps {
    icon: React.ReactNode;
    label: string;
    isOpen: boolean;
    isActive?: boolean;
    onClick: () => void;
    className?: string;
}

const NavItem: React.FC<NavItemProps> = ({ icon, label, isOpen, isActive, onClick, className = '' }) => {
    return (
        <button
            onClick={onClick}
            className={`
                w-full flex items-center p-3 rounded-lg transition-all duration-200
                ${isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50'
                    : 'hover:bg-slate-800 text-slate-400 hover:text-white'
                }
                ${className} 
                ${!isOpen ? 'justify-center' : ''}
            `}
            title={!isOpen ? label : undefined}
        >
            <span className={`flex-shrink-0 ${isActive ? 'text-white' : ''}`}>{icon}</span>
            {isOpen && (
                <span className={`ml-3 whitespace-nowrap overflow-hidden font-medium ${isActive ? 'text-white' : ''}`}>
                    {label}
                </span>
            )}
        </button>
    );
};

export default AdminLayout;
