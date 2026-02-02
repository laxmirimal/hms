import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

interface Discount {
    id: number;
    code: string;
    percentage?: number;
    amount?: number;
    description?: string;
    isActive: boolean;
}

const DiscountManagement: React.FC = () => {
    const [discounts, setDiscounts] = useState<Discount[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [editingDiscount, setEditingDiscount] = useState<Partial<Discount> | null>(null);

    useEffect(() => {
        fetchDiscounts();
    }, []);

    const fetchDiscounts = async () => {
        try {
            const res = await axios.get('/api/reception/discounts');
            setDiscounts(res.data);
        } catch (error) {
            toast.error('Failed to load discounts');
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingDiscount?.id) {
                await axios.put(`/api/reception/discounts/${editingDiscount.id}`, editingDiscount);
            } else {
                await axios.post('/api/reception/discounts', editingDiscount);
            }
            toast.success('Discount saved');
            setShowModal(false);
            fetchDiscounts();
        } catch (error) {
            toast.error('Failed to save discount');
        }
    };

    const toggleStatus = async (discount: Discount) => {
        try {
            await axios.put(`/api/reception/discounts/${discount.id}`, { isActive: !discount.isActive });
            fetchDiscounts();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    return (
        <div className="space-y-6">
            <header className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Discount Management</h2>
                    <p className="text-xs text-slate-500 mt-1">Manage global and room-specific discounts</p>
                </div>
                <button
                    onClick={() => { setEditingDiscount({ isActive: true }); setShowModal(true); }}
                    className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold text-xs hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition"
                >
                    Create New Coupon
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {discounts.map(discount => (
                    <div key={discount.id} className={`bg-white p-6 rounded-3xl shadow-sm border-2 transition ${discount.isActive ? 'border-transparent' : 'border-dashed border-slate-200 opacity-60'}`}>
                        <div className="flex justify-between items-start mb-4">
                            <span className="bg-slate-900 text-white px-3 py-1 rounded-full text-xs font-black tracking-widest">{discount.code}</span>
                            <button onClick={() => toggleStatus(discount)} className={`h-4 w-8 rounded-full relative transition-colors ${discount.isActive ? 'bg-green-500' : 'bg-slate-300'}`}>
                                <div className={`absolute top-0.5 h-3 w-3 bg-white rounded-full transition-all ${discount.isActive ? 'right-0.5' : 'left-0.5'}`}></div>
                            </button>
                        </div>
                        <div className="mb-4">
                            <p className="text-3xl font-black text-slate-800">
                                {discount.percentage ? `${discount.percentage}%` : `रु ${discount.amount}`}
                            </p>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Discount Value</p>
                        </div>
                        <p className="text-sm text-slate-600 mb-6">{discount.description || 'Global discount valid for all services.'}</p>
                        <div className="flex justify-end space-x-3">
                            <button onClick={() => { setEditingDiscount(discount); setShowModal(true); }} className="text-xs font-bold text-indigo-600 hover:underline">Edit</button>
                        </div>
                    </div>
                ))}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-[2.5rem] p-10 w-full max-w-md shadow-2xl scale-in">
                        <h3 className="text-2xl font-black text-slate-900 tracking-tighter mb-6">Create Discount</h3>
                        <form onSubmit={handleSave} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Coupon Code</label>
                                <input
                                    required
                                    type="text"
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white p-4 rounded-2xl outline-none transition font-bold"
                                    value={editingDiscount?.code || ''}
                                    onChange={e => setEditingDiscount({ ...editingDiscount, code: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Percentage (%)</label>
                                    <input
                                        type="number"
                                        className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white p-4 rounded-2xl outline-none transition font-bold"
                                        value={editingDiscount?.percentage || ''}
                                        onChange={e => setEditingDiscount({ ...editingDiscount, percentage: parseFloat(e.target.value), amount: undefined })}
                                        disabled={!!editingDiscount?.amount}
                                    />
                                </div>
                                <div className="flex items-center justify-center pt-6 text-slate-300 font-bold italic text-xs">OR</div>
                                <div className="col-span-2">
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Fixed Amount (रु)</label>
                                    <input
                                        type="number"
                                        className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white p-4 rounded-2xl outline-none transition font-bold"
                                        value={editingDiscount?.amount || ''}
                                        onChange={e => setEditingDiscount({ ...editingDiscount, amount: parseFloat(e.target.value), percentage: undefined })}
                                        disabled={!!editingDiscount?.percentage}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Description</label>
                                <textarea
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white p-4 rounded-2xl outline-none transition font-bold h-24"
                                    value={editingDiscount?.description || ''}
                                    onChange={e => setEditingDiscount({ ...editingDiscount, description: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end space-x-3 mt-8">
                                <button type="button" onClick={() => setShowModal(false)} className="px-6 py-3 text-slate-400 font-bold hover:bg-slate-50 rounded-2xl transition">Cancel</button>
                                <button type="submit" className="px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold hover:bg-black shadow-xl shadow-slate-200 transition">Save Discount</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DiscountManagement;
