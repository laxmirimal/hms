import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import BillPrint from '../../components/waiter/BillPrint';

const WaiterCheckout: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchOrder();
    }, [id]);

    const fetchOrder = async () => {
        try {
            const res = await api.get(`orders/${id}`);
            setOrder(res.data);
        } catch (error) {
            toast.error('Failed to load order');
        } finally {
            setLoading(false);
        }
    };

    const handleCheckout = async () => {
        try {
            setSubmitting(true);
            await api.post(`orders/${id}/checkout`, {
                method: 'CASH',
                amount: order.totalAmount
            });
            toast.success('Payment recorded and order completed!');

            // Wait a moment before printing to ensure state is clean
            setTimeout(() => {
                window.print();
                navigate('/waiter/orders');
            }, 500);
        } catch (error) {
            toast.error('Checkout failed. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
            <div className="animate-spin h-8 w-8 border-4 border-indigo-600 border-t-transparent rounded-full"></div>
            <p className="text-gray-400 font-bold">Fetching bill details...</p>
        </div>
    );

    if (!order) return <div className="text-center py-20 text-red-500 font-bold uppercase tracking-widest">Order not found</div>;

    return (
        <div className="max-w-xl mx-auto space-y-8 animate-fade-in pb-20">
            <div className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden border border-gray-100">
                <header className="p-8 pb-4 flex justify-between items-start">
                    <div>
                        <h2 className="text-3xl font-black text-gray-900 tracking-tighter italic">Checkout</h2>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Order #{order.id}</p>
                    </div>
                    <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-[10px] font-black uppercase ring-1 ring-indigo-100">
                        {order.status}
                    </span>
                </header>

                <div className="px-8 pb-8 space-y-6">
                    <div className="bg-gray-50/50 p-6 rounded-3xl border border-dashed border-slate-200">
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Bill</span>
                            <span className="text-sm font-black text-slate-400 italic">Unpaid</span>
                        </div>
                        <p className="text-5xl font-black text-slate-900 tracking-tighter italic">रु {order.totalAmount.toFixed(0)}</p>
                    </div>

                    <div className="space-y-4">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Order Summary</p>
                        <div className="space-y-3 px-2">
                            {order.items.map((item: any, i: number) => (
                                <div key={i} className="flex justify-between items-center text-sm">
                                    <span className="text-slate-600 font-bold">{item.quantity}x {item.menuItem.name}</span>
                                    <span className="font-black text-slate-400">रु {(item.price * item.quantity).toFixed(0)}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="pt-8 border-t border-slate-100 space-y-3">
                        <button
                            onClick={handleCheckout}
                            disabled={submitting}
                            className={`
                                w-full py-5 rounded-[2rem] font-black text-lg transition-all shadow-2xl shadow-indigo-200
                                ${submitting ? 'bg-indigo-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white'}
                            `}
                        >
                            {submitting ? 'Processing...' : 'Confirm Payment & Print Bill'}
                        </button>
                        <button
                            onClick={() => navigate(-1)}
                            className="w-full py-4 text-slate-400 font-bold text-sm hover:text-slate-600 transition"
                        >
                            Go Back
                        </button>
                    </div>
                </div>
            </div>

            <div className="bg-indigo-50/50 p-6 rounded-[2rem] border border-indigo-100/50">
                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest text-center mb-2">Print Preview</p>
                <div className="bg-white p-4 rounded-xl shadow-inner max-h-48 overflow-y-auto opacity-60">
                    <BillPrint order={order} />
                    <p className="text-[10px] text-center text-gray-400 font-mono italic">Bill content will be visible during printing...</p>
                </div>
            </div>

            {/* Hidden area for printing */}
            <div className="hidden print:block fixed inset-0 bg-white">
                <BillPrint order={order} />
            </div>
        </div>
    );
};

export default WaiterCheckout;
