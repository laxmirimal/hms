
import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SuperAdminLayout: React.FC = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex h-screen bg-gray-100 overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 bg-gray-900 text-white flex flex-col shadow-2xl z-20">
                <div className="p-6 border-b border-gray-800 flex items-center space-x-3">
                    <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center font-black text-white italic">N</div>
                    <div>
                        <h1 className="text-sm font-black tracking-tighter uppercase italic leading-none text-white">Narvada</h1>
                        <p className="text-[10px] text-indigo-400 font-bold tracking-widest uppercase mt-1">SuperAdmin</p>
                    </div>
                </div>

                <nav className="flex-1 p-4 overflow-y-auto custom-scrollbar">
                    <ul className="space-y-1">
                        <li>
                            <Link to="/super-admin" className="block py-2.5 px-4 rounded-xl transition duration-200 hover:bg-gray-800 hover:text-white font-semibold text-sm">
                                Dashboard Overview
                            </Link>
                        </li>
                        <li>
                            <Link to="/super-admin/users" className="block py-2.5 px-4 rounded-xl transition duration-200 hover:bg-gray-800 hover:text-white font-semibold text-sm">
                                User Management
                            </Link>
                        </li>
                        <li>
                            <Link to="/super-admin/rooms" className="block py-2.5 px-4 rounded-xl transition duration-200 hover:bg-gray-800 hover:text-white font-semibold text-sm">
                                Room Management
                            </Link>
                        </li>
                        <li>
                            <Link to="/super-admin/guests" className="block py-2.5 px-4 rounded-xl transition duration-200 hover:bg-gray-800 hover:text-white font-semibold text-sm">
                                Guest Management
                            </Link>
                        </li>
                        <li>
                            <Link to="/super-admin/inventory" className="block py-2.5 px-4 rounded-xl transition duration-200 hover:bg-gray-800 hover:text-white font-semibold text-sm">
                                Inventory Oversight
                            </Link>
                        </li>
                        <li>
                            <Link to="/super-admin/reports" className="block py-2.5 px-4 rounded-xl transition duration-200 hover:bg-gray-800 hover:text-white font-semibold text-sm">
                                Financial Reports
                            </Link>
                        </li>
                        <li>
                            <Link to="/super-admin/permissions" className="block py-2.5 px-4 rounded-xl transition duration-200 hover:bg-gray-800 hover:text-white font-semibold text-sm">
                                Permissions
                            </Link>
                        </li>

                        {/* Manage Restaurant Section */}
                        <li className="pt-6 pb-2 px-4 shadow-sm">
                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Manage Restaurant</span>
                        </li>
                        <li>
                            <Link to="/super-admin/restaurant/tables" className="block py-2.5 px-4 rounded-xl transition duration-200 hover:bg-gray-800 hover:text-white font-semibold text-sm">
                                🛋️ Table Management
                            </Link>
                        </li>
                        <li>
                            <Link to="/super-admin/restaurant/menu" className="block py-2.5 px-4 rounded-xl transition duration-200 hover:bg-gray-800 hover:text-white font-semibold text-sm">
                                🍔 Menu Management
                            </Link>
                        </li>
                        <li>
                            <Link to="/super-admin/restaurant/discounts" className="block py-2.5 px-4 rounded-xl transition duration-200 hover:bg-gray-800 hover:text-white font-semibold text-sm">
                                🏷️ Discount Management
                            </Link>
                        </li>
                        <li>
                            <Link to="/super-admin/restaurant/orders" className="block py-2.5 px-4 rounded-xl transition duration-200 hover:bg-gray-800 hover:text-white font-semibold text-sm">
                                📋 View Total Orders
                            </Link>
                        </li>
                        <li>
                            <Link to="/super-admin/restaurant/transactions" className="block py-2.5 px-4 rounded-xl transition duration-200 hover:bg-gray-800 hover:text-white font-semibold text-sm">
                                💰 View Total Transactions
                            </Link>
                        </li>
                    </ul>
                </nav>

                <div className="p-4 border-t border-gray-800 bg-gray-900 shadow-inner">
                    <div className="flex items-center space-x-3 mb-4 px-2">
                        <div className="h-8 w-8 bg-gray-800 rounded-full flex items-center justify-center text-xs font-bold text-gray-400 border border-gray-700">
                            {user?.name?.[0]}
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="text-xs font-bold text-gray-200 truncate">{user?.name}</p>
                            <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest truncate">{user?.role}</p>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="w-full flex items-center justify-center py-3 px-4 rounded-xl hover:bg-red-600 transition duration-200 text-white font-bold text-sm bg-red-600/10 ring-1 ring-red-600/20">
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto bg-gray-50 custom-scrollbar">
                <header className="bg-white/80 backdrop-blur-md sticky top-0 z-10 border-b border-gray-200 p-4">
                    <div className="flex justify-between items-center max-w-7xl mx-auto px-4">
                        <h2 className="text-xl font-black text-gray-800 tracking-tighter italic uppercase">NARVADA <span className="text-indigo-600">HMS</span></h2>
                        <div className="flex items-center space-x-4">
                            <div className="text-right">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none">Status</p>
                                <p className="text-xs font-bold text-green-500 flex items-center justify-end mt-1">
                                    <span className="h-1.5 w-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
                                    SYSTEM ACTIVE
                                </p>
                            </div>
                            <div className="h-10 w-px bg-gray-200"></div>
                            <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest bg-gray-100 px-4 py-2 rounded-xl">
                                {new Date().toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </div>
                        </div>
                    </div>
                </header>
                <div className="p-8 max-w-7xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default SuperAdminLayout;
