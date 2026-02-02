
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
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar */}
            <aside className="w-64 bg-gray-900 text-white">
                <div className="p-4 border-b border-gray-800">
                    <h1 className="text-xl font-bold">Narvada SuperAdmin</h1>
                    <p className="text-sm text-gray-400 mt-1">Welcome, {user?.name}</p>
                </div>
                <nav className="p-4">
                    <ul className="space-y-2">
                        <li>
                            <Link to="/super-admin" className="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-800 hover:text-white">
                                Dashboard Overview
                            </Link>
                        </li>
                        <li>
                            <Link to="/super-admin/users" className="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-800 hover:text-white">
                                User Management
                            </Link>
                        </li>
                        <li>
                            <Link to="/super-admin/rooms" className="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-800 hover:text-white">
                                Room Management
                            </Link>
                        </li>
                        <li>
                            <Link to="/super-admin/guests" className="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-800 hover:text-white">
                                Guest Management
                            </Link>
                        </li>
                        <li>
                            <Link to="/super-admin/inventory" className="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-800 hover:text-white">
                                Inventory Oversight
                            </Link>
                        </li>
                        <li>
                            <Link to="/super-admin/reports" className="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-800 hover:text-white">
                                Financial Reports
                            </Link>
                        </li>
                        <li>
                            <Link to="/super-admin/permissions" className="block py-2.5 px-4 rounded transition duration-200 hover:bg-gray-800 hover:text-white">
                                Permissions
                            </Link>
                        </li>
                    </ul>
                </nav>
                <div className="p-4 border-t border-gray-800 absolute bottom-0 w-64">
                    <button onClick={handleLogout} className="w-full flex items-center justify-center py-2 px-4 rounded hover:bg-red-600 transition duration-200 text-red-100">
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                <header className="bg-white shadow p-4">
                    <h2 className="text-2xl font-semibold text-gray-800">Super Admin Panel</h2>
                </header>
                <div className="p-6">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default SuperAdminLayout;
