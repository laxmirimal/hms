import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import { Plus } from 'lucide-react';
import ManualOrderDrawer from '../../components/waiter/ManualOrderDrawer';

interface OrderItem {
    id: number;
    menuItem: { name: string };
    quantity: number;
    price: number;
}

interface Order {
    id: number;
    guestName?: string;
    roomNumber?: string;
    table?: { number: string };
    status: string;
    totalAmount: number;
    createdAt: string;
    items: OrderItem[];
}

const WaiterDashboard: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 10000); // Polling
        return () => clearInterval(interval);
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await api.get('orders?status=PENDING,PREPARING,READY,SERVED');
            setOrders(res.data);
        } catch (error) {
            toast.error('Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id: number, status: string) => {
        try {
            await api.put(`orders/${id}/status`, { status });
            toast.success(`Order #${id} marked as ${status}`);
            fetchOrders();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING': return 'bg-yellow-100 text-yellow-800 ring-yellow-500/20';
            case 'PREPARING': return 'bg-blue-100 text-blue-800 ring-blue-500/20';
            case 'READY': return 'bg-indigo-100 text-indigo-800 ring-indigo-500/20';
            case 'SERVED': return 'bg-green-100 text-green-800 ring-green-500/20';
            default: return 'bg-gray-100 text-gray-800 ring-gray-500/20';
        }
    };

    return (
        <div className="space-y-10">
            <header className="flex justify-between items-center bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
                <div>
                    <h2 className="text-3xl font-black text-gray-900 tracking-tighter">Active Orders</h2>
                    <p className="text-sm font-bold text-gray-400 mt-1 uppercase tracking-widest">Real-time Service Queue</p>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="text-right hidden sm:block">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Queue Size</p>
                        <p className="text-2xl font-black text-indigo-600 leading-none">{orders.length}</p>
                    </div>
                    <button
                        onClick={fetchOrders}
                        className="h-12 w-12 bg-gray-50 rounded-2xl flex items-center justify-center text-xl hover:bg-white hover:shadow-md transition active:scale-90"
                        title="Refresh Queue"
                    >
                        🔄
                    </button>
                    <button
                        onClick={() => setIsMenuOpen(true)}
                        className="h-12 bg-indigo-600 text-white px-6 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center space-x-2 hover:bg-black transition shadow-lg shadow-indigo-100 active:scale-95"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Create Order</span>
                    </button>
                </div>
            </header>

            <ManualOrderDrawer
                isOpen={isMenuOpen}
                onClose={() => setIsMenuOpen(false)}
                onOrderPlaced={fetchOrders}
            />

            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-4">
                    <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full"></div>
                    <p className="text-gray-400 font-bold animate-pulse">Checking for new orders...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {orders.map(order => (
                        <div key={order.id} className="bg-white rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all duration-500 border border-gray-100 overflow-hidden flex flex-col group active:scale-[0.98]">
                            {/* Card Header */}
                            <div className="p-6 bg-gray-50/50 border-b border-gray-50 flex justify-between items-start">
                                <div>
                                    <div className="flex items-center space-x-3 mb-1">
                                        <h4 className="text-2xl font-black text-gray-900 tracking-tighter">
                                            {order.table ? `Table ${order.table.number}` : `Room ${order.roomNumber}`}
                                        </h4>
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ring-1 ${getStatusColor(order.status)}`}>
                                            {order.status}
                                        </span>
                                    </div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">
                                        {order.guestName || 'Anonymous Guest'}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">#{order.id}</p>
                                    <p className="text-[10px] text-gray-400 font-bold mt-1">{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                </div>
                            </div>

                            {/* Items List */}
                            <div className="p-8 flex-1 space-y-4">
                                <div className="space-y-3">
                                    {order.items.map((item, i) => (
                                        <div key={i} className="flex justify-between items-center group/item">
                                            <div className="flex items-center space-x-3">
                                                <span className="h-6 w-6 rounded-lg bg-gray-100 text-gray-500 flex items-center justify-center text-[10px] font-black group-hover/item:bg-indigo-600 group-hover/item:text-white transition">
                                                    {item.quantity}
                                                </span>
                                                <span className="text-sm font-bold text-gray-700 group-hover/item:text-gray-900">{item.menuItem.name}</span>
                                            </div>
                                            <span className="text-xs font-black text-gray-400">रु {(item.price * item.quantity).toFixed(0)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Footer & Actions */}
                            <div className="p-8 pt-0 mt-auto">
                                <div className="flex justify-between items-end mb-6">
                                    <div>
                                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Subtotal</p>
                                        <p className="text-2xl font-black text-indigo-600 tracking-tighter italic">रु {order.totalAmount.toFixed(0)}</p>
                                    </div>
                                    <div className="flex space-x-2">
                                        {order.status === 'PENDING' && (
                                            <button
                                                onClick={() => updateStatus(order.id, 'PREPARING')}
                                                className="bg-blue-600 text-white p-4 rounded-2xl shadow-lg shadow-blue-100 hover:bg-blue-700 active:scale-90 transition"
                                                title="Start Preparing"
                                            >
                                                👨‍🍳
                                            </button>
                                        )}
                                        {(order.status === 'PREPARING' || order.status === 'PENDING') && (
                                            <button
                                                onClick={() => updateStatus(order.id, 'READY')}
                                                className="bg-indigo-600 text-white p-4 rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-90 transition"
                                                title="Mark as Ready"
                                            >
                                                ✅
                                            </button>
                                        )}
                                        {order.status === 'READY' && (
                                            <button
                                                onClick={() => updateStatus(order.id, 'SERVED')}
                                                className="bg-green-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-green-100 hover:bg-green-700 active:scale-95 transition"
                                            >
                                                Serve Now
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {orders.length === 0 && !loading && (
                <div className="flex flex-col items-center justify-center py-40 bg-white rounded-[3rem] border-4 border-dashed border-gray-50">
                    <span className="text-8xl mb-6 grayscale opacity-20">🧘</span>
                    <h3 className="text-2xl font-black text-gray-300 tracking-tighter">Everything is quiet.</h3>
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mt-2">No active orders in the queue</p>
                </div>
            )}
        </div>
    );
};

export default WaiterDashboard;
