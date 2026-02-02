import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut } from 'lucide-react';

const KitchenLayout: React.FC = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex flex-col h-screen bg-gray-100">
            <header className="bg-orange-600 text-white shadow-md p-4 flex justify-between items-center">
                <h1 className="text-xl font-bold">Kitchen Display System (KDS)</h1>
                <nav className="flex space-x-4 items-center">
                    <Link to="/kitchen" className="hover:text-orange-200 font-medium">Active Orders</Link>
                    <Link to="/kitchen/history" className="hover:text-orange-200 font-medium">History</Link>
                    <div className="border-l border-orange-400 h-6 mx-2"></div>
                    <span className="text-sm text-orange-100">{user?.name}</span>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-1 px-3 py-1.5 bg-orange-700 hover:bg-orange-800 rounded transition"
                    >
                        <LogOut className="h-4 w-4" />
                        Logout
                    </button>
                </nav>
            </header>
            <main className="flex-1 p-4 overflow-auto">
                <Outlet />
            </main>
        </div>
    );
};

export default KitchenLayout;
