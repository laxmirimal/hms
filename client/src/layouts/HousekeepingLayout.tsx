import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut } from 'lucide-react';

const HousekeepingLayout: React.FC = () => {
    const { logout, user, hasPermission } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            <header className="bg-teal-600 text-white shadow-md p-4 flex justify-between items-center">
                <h1 className="text-xl font-bold">Housekeeping</h1>
                <nav className="flex space-x-4 items-center">
                    {hasPermission('VIEW_ROOMS') && (
                        <Link to="/housekeeping" className="hover:text-teal-200">Room Status</Link>
                    )}
                    <div className="border-l border-teal-400 h-6 mx-2"></div>
                    <span className="text-sm text-teal-100">{user?.name}</span>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-1 px-3 py-1.5 bg-teal-700 hover:bg-teal-800 rounded transition"
                    >
                        <LogOut className="h-4 w-4" />
                        Logout
                    </button>
                </nav>
            </header>
            <main className="flex-1 p-6 overflow-auto">
                <Outlet />
            </main>
        </div>
    );
};

export default HousekeepingLayout;
