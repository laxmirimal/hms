import React, { useState, useEffect } from 'react';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';
import { RefreshCw, Clock, MapPin, Receipt, CheckCircle2, UtensilsCrossed, History, ListFilter } from 'lucide-react';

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

const OrderViewer: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCompleted, setShowCompleted] = useState(false);

    useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 10000);
        return () => clearInterval(interval);
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await api.get('orders');
            setOrders(res.data);
        } catch (error) {
            toast.error('Failed to fetch orders');
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id: number, status: string) => {
        try {
            await api.put(`orders/${id}/status`, { status });
            toast.success(`Order #${id} marked as ${status.toLowerCase()}`);
            fetchOrders();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'PENDING': return { color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-200', label: 'Queued' };
            case 'PREPARING': return { color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-200', label: 'In Kitchen' };
            case 'READY': return { color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-200', label: 'Ready' };
            case 'SERVED': return { color: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-200', label: 'Served' };
            case 'COMPLETED': return { color: 'text-slate-400', bg: 'bg-slate-50', border: 'border-slate-200', label: 'Completed' };
            case 'CANCELLED': return { color: 'text-red-500', bg: 'bg-red-50', border: 'border-red-200', label: 'Cancelled' };
            default: return { color: 'text-gray-500', bg: 'bg-gray-50', border: 'border-gray-200', label: status };
        }
    };

    const filteredOrders = orders.filter(o => showCompleted ? (o.status === 'COMPLETED' || o.status === 'CANCELLED') : (o.status !== 'COMPLETED' && o.status !== 'CANCELLED'));

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header section */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tighter italic uppercase">Order <span className="text-indigo-600">Command</span></h2>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Real-time Culinary Log</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setShowCompleted(!showCompleted)}
                        className={`px-6 py-3 rounded-2xl transition-all font-black text-[10px] uppercase tracking-widest flex items-center space-x-2 border-2 ${showCompleted ? 'bg-slate-900 text-white border-transparent' : 'bg-white text-slate-500 border-slate-100 hover:bg-slate-50'}`}
                    >
                        {showCompleted ? <ListFilter className="h-4 w-4" /> : <History className="h-4 w-4" />}
                        <span>{showCompleted ? 'Active Orders' : 'Order History'}</span>
                    </button>
                    <button
                        onClick={fetchOrders}
                        className="bg-indigo-600 text-white px-6 py-3 rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 font-black text-[10px] uppercase tracking-widest flex items-center space-x-2"
                    >
                        <RefreshCw className="h-4 w-4" />
                        <span>Refresh</span>
                    </button>
                </div>
            </header>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-40 animate-pulse">
                    <UtensilsCrossed className="h-12 w-12 text-slate-200 mb-4 stroke-1" />
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Intercepting Order Flows...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredOrders.map(order => {
                        const config = getStatusConfig(order.status);
                        return (
                            <div key={order.id} className={`bg-white rounded-[2.5rem] shadow-sm border-2 transition-all hover:shadow-xl ${config.border} flex flex-col`}>
                                {/* Ticket Header */}
                                <div className={`p-6 flex justify-between items-center ${config.bg} border-b ${config.border} rounded-t-[2.5rem]`}>
                                    <div>
                                        <h4 className="text-sm font-black text-slate-900 tracking-tighter italic">CHKT #{order.id}</h4>
                                        <div className="flex items-center text-[10px] text-slate-400 font-bold mt-1">
                                            <Clock className="h-3 w-3 mr-1" />
                                            {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border border-white/50 ${config.bg} ${config.color}`}>
                                        {config.label}
                                    </span>
                                </div>

                                {/* Ticket Body */}
                                <div className="p-8 flex-1 space-y-6">
                                    {/* Destination */}
                                    <div className="flex items-start space-x-3">
                                        <div className={`mt-1 p-2 rounded-lg ${config.bg} ${config.color}`}>
                                            <MapPin className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Destination</p>
                                            <p className="text-lg font-black text-slate-800 italic tracking-tighter">
                                                {order.table ? `TABLE ${order.table.number}` : `ROOM ${order.roomNumber}`}
                                            </p>
                                            {order.guestName && <p className="text-[10px] text-indigo-500 font-black uppercase tracking-widest mt-0.5">{order.guestName}</p>}
                                        </div>
                                    </div>

                                    {/* Items */}
                                    <div className="space-y-3 pt-2">
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Manifest</p>
                                        <div className="bg-slate-50/50 rounded-2xl p-4 space-y-3 border border-slate-100">
                                            {order.items.map((item, i) => (
                                                <div key={i} className="flex justify-between items-center text-sm">
                                                    <div className="flex items-center space-x-3">
                                                        <span className="text-[10px] font-black bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-600">{item.quantity}×</span>
                                                        <span className="font-bold text-slate-700">{item.menuItem.name}</span>
                                                    </div>
                                                    <span className="text-xs font-black text-slate-400">रु {(item.price * item.quantity).toLocaleString()}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Ticket Footer */}
                                <div className="p-8 border-t border-slate-50 mt-auto bg-slate-50/30 rounded-b-[2.5rem]">
                                    <div className="flex justify-between items-center mb-6">
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Value</p>
                                            <div className="flex items-baseline space-x-1">
                                                <span className="text-xs font-bold text-slate-400 italic">रु</span>
                                                <span className="text-3xl font-black text-slate-900 tracking-tighter italic leading-none">{order.totalAmount.toLocaleString()}</span>
                                            </div>
                                        </div>
                                        <Receipt className="h-8 w-8 text-slate-100" />
                                    </div>

                                    {/* Action Panel */}
                                    {!showCompleted ? (
                                        <div className="grid grid-cols-2 gap-3">
                                            <select
                                                className="bg-white border-2 border-slate-100 text-[10px] font-black uppercase tracking-widest p-3 rounded-xl focus:border-indigo-600 outline-none transition-all"
                                                value={order.status}
                                                onChange={(e) => updateStatus(order.id, e.target.value)}
                                            >
                                                <option value="PENDING">PENDING</option>
                                                <option value="PREPARING">PREPARING</option>
                                                <option value="READY">READY</option>
                                                <option value="SERVED">SERVED</option>
                                                <option value="CANCELLED">CANCEL</option>
                                            </select>
                                            <button
                                                className="bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest py-3 rounded-xl hover:bg-indigo-600 transition-all shadow-lg active:scale-95 flex items-center justify-center space-x-2"
                                                onClick={() => updateStatus(order.id, 'SERVED')}
                                            >
                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                <span>Deploy Serve</span>
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-center py-2">
                                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] italic">Archive Record Locked</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {filteredOrders.length === 0 && !loading && (
                <div className="text-center py-40 bg-white rounded-[3rem] shadow-sm border border-dashed border-slate-200">
                    <UtensilsCrossed className="h-20 w-20 text-slate-100 mx-auto mb-6 stroke-1" />
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">No {showCompleted ? 'Archived Records' : 'Active Flow'} Detected</p>
                </div>
            )}
        </div>
    );
};

export default OrderViewer;
