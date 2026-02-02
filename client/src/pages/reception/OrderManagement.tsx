import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import BillPrint from '../../components/waiter/BillPrint';
import {
    Package, RefreshCw, Printer, CheckCircle2,
    Trash2, User, MapPin, Receipt, Clock, Filter
} from 'lucide-react';

const OrderManagement: React.FC = () => {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);
    const [filter, setFilter] = useState('ALL');

    useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 30000); // 30s refresh for reception
        return () => clearInterval(interval);
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await api.get('orders');
            setOrders(res.data);
        } catch (error) {
            toast.error('Failed to load system ledger');
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = (order: any) => {
        setSelectedOrder(order);
        setTimeout(() => {
            window.print();
        }, 500);
    };

    const deleteOrder = async (id: number) => {
        if (!window.confirm('IRREVERSIBLE: Purge this order record?')) return;
        try {
            await api.delete(`orders/${id}`);
            toast.success('Order record purged');
            fetchOrders();
        } catch (error) {
            toast.error('Deletion protocol failed');
        }
    };

    const updateStatus = async (id: number, status: string) => {
        try {
            await api.put(`orders/${id}/status`, { status });
            toast.success(`Order #${id} status: ${status}`);
            fetchOrders();
        } catch (error) {
            toast.error('State transition failed');
        }
    };

    const filteredOrders = orders.filter(o => {
        if (filter === 'ALL') return true;
        if (filter === 'ACTIVE') return o.status !== 'COMPLETED' && o.status !== 'CANCELLED';
        if (filter === 'COMPLETED') return o.status === 'COMPLETED';
        return true;
    });

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'PENDING': return 'bg-amber-50 text-amber-600 ring-amber-100';
            case 'COMPLETED': return 'bg-emerald-50 text-emerald-600 ring-emerald-100';
            case 'CANCELLED': return 'bg-red-50 text-red-500 ring-red-100';
            default: return 'bg-indigo-50 text-indigo-600 ring-indigo-100';
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header Section */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tighter italic uppercase">Order <span className="text-indigo-600">Ledger</span></h2>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Reception Operations Portal</p>
                </div>
                <div className="flex gap-3">
                    <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                        {['ALL', 'ACTIVE', 'COMPLETED'].map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === f ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                    <button
                        onClick={fetchOrders}
                        className="bg-indigo-600 text-white px-6 py-3 rounded-2xl hover:bg-black transition-all shadow-lg shadow-indigo-100 font-black text-[10px] uppercase tracking-widest flex items-center space-x-2"
                    >
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        <span>Sync</span>
                    </button>
                </div>
            </header>

            {/* Main Table Layer */}
            <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
                <table className="min-w-full divide-y divide-slate-50">
                    <thead className="bg-slate-50/50">
                        <tr>
                            <th className="px-8 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Ticket Ref</th>
                            <th className="px-8 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Destination</th>
                            <th className="px-8 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Entity Info</th>
                            <th className="px-8 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Status State</th>
                            <th className="px-8 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Value</th>
                            <th className="px-8 py-6 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Operations</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {filteredOrders.map(order => (
                            <tr key={order.id} className="hover:bg-indigo-50/30 transition-colors group">
                                <td className="px-8 py-6 whitespace-nowrap">
                                    <div className="flex items-center space-x-3">
                                        <div className="h-10 w-10 bg-slate-900 rounded-xl flex items-center justify-center text-white text-xs font-black shadow-lg">
                                            #{order.id}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Created At</p>
                                            <div className="flex items-center text-xs font-bold text-slate-500 italic">
                                                <Clock className="h-3 w-3 mr-1" />
                                                {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-6 whitespace-nowrap">
                                    <div className="flex items-center space-x-2">
                                        <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-500">
                                            <MapPin className="h-3.5 w-3.5" />
                                        </div>
                                        <span className="text-xs font-black text-slate-800 uppercase tracking-tighter italic">
                                            {order.table ? `TABLE ${order.table.number}` : (order.roomNumber ? `ROOM ${order.roomNumber}` : 'GENERAL')}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-8 py-6 whitespace-nowrap">
                                    <div className="flex items-center space-x-3">
                                        <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 border border-slate-200">
                                            <User className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-black text-slate-700 italic tracking-tight">{order.guestName || 'WALK-IN GUEST'}</p>
                                            {order.bookingId && (
                                                <div className="flex items-center text-[10px] text-emerald-500 font-black uppercase tracking-widest mt-0.5">
                                                    <Receipt className="h-2.5 w-2.5 mr-1" />
                                                    Linked to Folio
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-8 py-6 whitespace-nowrap">
                                    <select
                                        value={order.status}
                                        onChange={(e) => updateStatus(order.id, e.target.value)}
                                        className={`
                                            text-[10px] font-black px-4 py-2 rounded-full border-none outline-none ring-2 ring-transparent transition-all cursor-pointer
                                            ${getStatusStyle(order.status)}
                                            focus:ring-indigo-600
                                        `}
                                    >
                                        <option value="PENDING">QUEUED</option>
                                        <option value="PREPARING">KITCHEN</option>
                                        <option value="READY">READY</option>
                                        <option value="SERVED">SERVED</option>
                                        <option value="COMPLETED">SETTLED</option>
                                        <option value="CANCELLED">VOID</option>
                                    </select>
                                </td>
                                <td className="px-8 py-6 whitespace-nowrap">
                                    <p className="text-lg font-black text-slate-900 italic tracking-tighter">रु {order.totalAmount.toLocaleString()}</p>
                                </td>
                                <td className="px-8 py-6 whitespace-nowrap text-right">
                                    <div className="flex justify-end items-center space-x-4">
                                        <button
                                            onClick={() => handlePrint(order)}
                                            className="p-2.5 rounded-xl bg-slate-50 text-slate-400 hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                                            title="Print Bill"
                                        >
                                            <Printer className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={() => updateStatus(order.id, 'COMPLETED')}
                                            className="p-2.5 rounded-xl bg-emerald-50 text-emerald-500 hover:bg-emerald-600 hover:text-white transition-all shadow-sm"
                                            title="Settle Order"
                                        >
                                            <CheckCircle2 className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={() => deleteOrder(order.id)}
                                            className="p-2.5 rounded-xl bg-red-50 text-red-400 hover:bg-red-500 hover:text-white opacity-0 group-hover:opacity-100 transition-all shadow-sm"
                                            title="Purge Record"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredOrders.length === 0 && !loading && (
                    <div className="py-40 text-center">
                        <Package className="h-20 w-20 text-slate-100 mx-auto mb-6 stroke-1" />
                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">No Records in Ledger</p>
                    </div>
                )}
            </div>

            {/* Hidden Print Content */}
            {selectedOrder && (
                <div className="hidden print:block fixed inset-0 bg-white z-[200]">
                    <BillPrint order={selectedOrder} />
                </div>
            )}
        </div>
    );
};

export default OrderManagement;
