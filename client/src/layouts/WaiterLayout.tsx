import React, { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { QRCodeSVG } from 'qrcode.react';

const WaiterLayout: React.FC = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const [showQR, setShowQR] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const qrValue = `${window.location.origin}/menu`;

    return (
        <div className="flex flex-col md:flex-row h-screen bg-gray-50 overflow-hidden">
            {/* Sidebar/Mobile Nav */}
            <aside className="w-full md:w-64 bg-gray-900 md:flex flex-col text-white hidden">
                <div className="p-8">
                    <h1 className="text-2xl font-black tracking-tighter italic">NARVADA</h1>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Waiter Panel</p>
                </div>

                <nav className="flex-1 px-4 space-y-2">
                    <Link to="/waiter" className="flex items-center space-x-3 p-4 rounded-2xl hover:bg-gray-800 transition font-bold text-sm">
                        <span>📊</span> <span>Dashboard</span>
                    </Link>
                    <Link to="/waiter/orders" className="flex items-center space-x-3 p-4 rounded-2xl hover:bg-gray-800 transition font-bold text-sm">
                        <span>📋</span> <span>All Orders</span>
                    </Link>
                    <button
                        onClick={() => setShowQR(true)}
                        className="w-full flex items-center space-x-3 p-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 transition font-bold text-sm mt-4"
                    >
                        <span>📱</span> <span>Show QR Menu</span>
                    </button>
                </nav>

                <div className="p-6">
                    <div className="bg-gray-800 p-4 rounded-2xl mb-4">
                        <p className="text-xs text-gray-500 font-bold mb-1">USER</p>
                        <p className="text-sm font-black text-indigo-300">{user?.name}</p>
                    </div>
                    <button onClick={handleLogout} className="w-full p-4 rounded-2xl bg-red-900/20 text-red-500 font-black text-sm hover:bg-red-500 hover:text-white transition">
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto relative">
                <header className="md:hidden bg-gray-900 text-white p-6 flex justify-between items-center">
                    <h1 className="text-xl font-black tracking-tighter italic">NARVADA</h1>
                    <div className="flex space-x-2">
                        <button onClick={() => setShowQR(true)} className="p-2 bg-indigo-600 rounded-lg">📱</button>
                        <button onClick={handleLogout} className="p-2 bg-red-900/20 text-red-500 rounded-lg">🚪</button>
                    </div>
                </header>

                <div className="max-w-6xl mx-auto p-4 md:p-10">
                    <Outlet />
                </div>
            </main>

            {/* QR Modal */}
            {showQR && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-6">
                    <div className="bg-white p-10 rounded-[3rem] max-w-sm w-full text-center space-y-6 shadow-2xl scale-in">
                        <h2 className="text-2xl font-black text-gray-900 tracking-tighter">Guest QR Menu</h2>
                        <div className="bg-gray-50 p-6 rounded-3xl inline-block border-4 border-indigo-600/10 shadow-inner">
                            <QRCodeSVG value={qrValue} size={200} />
                        </div>
                        <p className="text-sm text-gray-400 font-bold leading-relaxed px-4">
                            Ask guests to scan this code to view the menu and place orders from their room or table.
                        </p>
                        <button
                            onClick={() => setShowQR(false)}
                            className="w-full bg-gray-900 text-white py-4 rounded-2xl font-black hover:bg-indigo-600 transition"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WaiterLayout;
