import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

interface Order {
    id: number;
    guestName?: string;
    roomNumber?: string;
    table?: { number: string };
    status: string;
    totalAmount: number;
    createdAt: string;
}

const WaiterOrders: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await api.get('orders');
            setOrders(res.data);
        } catch (error) {
            toast.error('Failed to load orders');
        }
    };

    return (
        <div className="space-y-8">
            <header className="flex justify-between items-center bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
                <div>
                    <h2 className="text-3xl font-black text-gray-900 tracking-tighter">Order History</h2>
                    <p className="text-sm font-bold text-gray-400 mt-1 uppercase tracking-widest">All restaurant activities</p>
                </div>
                <button
                    onClick={fetchOrders}
                    className="h-12 w-12 bg-gray-50 rounded-2xl flex items-center justify-center text-xl hover:bg-white hover:shadow-md transition active:scale-90"
                >
                    🔄
                </button>
            </header>

            <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-50">
                    <thead className="bg-gray-50/50">
                        <tr>
                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">ID</th>
                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Source</th>
                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Guest</th>
                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                            <th className="px-8 py-5 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Amount</th>
                            <th className="px-8 py-5 text-right text-[10px] font-black text-gray-400 uppercase tracking-widest">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {orders.map(order => (
                            <tr key={order.id} className="hover:bg-indigo-50/20 transition-colors">
                                <td className="px-8 py-6 whitespace-nowrap text-sm font-black text-gray-900">#{order.id}</td>
                                <td className="px-8 py-6 whitespace-nowrap">
                                    <span className="text-xs font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded-lg">
                                        {order.table ? `Table ${order.table.number}` : `Room ${order.roomNumber}`}
                                    </span>
                                </td>
                                <td className="px-8 py-6 whitespace-nowrap text-sm font-bold text-gray-500">{order.guestName || 'N/A'}</td>
                                <td className="px-8 py-6 whitespace-nowrap uppercase tracking-widest">
                                    <span className={`text-[10px] font-black px-3 py-1 rounded-full ${order.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                        {order.status}
                                    </span>
                                </td>
                                <td className="px-8 py-6 whitespace-nowrap text-sm font-black text-indigo-600">रु {order.totalAmount}</td>
                                <td className="px-8 py-6 whitespace-nowrap text-right">
                                    <button
                                        onClick={() => navigate(`/waiter/checkout/${order.id}`)}
                                        className="text-[10px] font-black text-indigo-600 uppercase border-2 border-indigo-600/10 px-4 py-2 rounded-xl hover:bg-indigo-600 hover:text-white transition"
                                    >
                                        View/Checkout
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default WaiterOrders;
