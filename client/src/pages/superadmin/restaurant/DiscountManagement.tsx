import React, { useState, useEffect } from 'react';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';
import { Plus, Ticket, Info, Edit, ToggleLeft, ToggleRight, Sparkles } from 'lucide-react';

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
            const res = await api.get('reception/discounts');
            setDiscounts(res.data);
        } catch (error) {
            toast.error('Failed to load system coupons');
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingDiscount?.id) {
                await api.put(`reception/discounts/${editingDiscount.id}`, editingDiscount);
                toast.success('Coupon parameters updated');
            } else {
                await api.post('reception/discounts', editingDiscount);
                toast.success('New system coupon established');
            }
            setShowModal(false);
            fetchDiscounts();
        } catch (error) {
            toast.error('Failed to save coupon data');
        }
    };

    const toggleStatus = async (discount: Discount) => {
        try {
            await api.put(`reception/discounts/${discount.id}`, { isActive: !discount.isActive });
            toast.success(`Coupon ${discount.code} ${!discount.isActive ? 'activated' : 'deactivated'}`);
            fetchDiscounts();
        } catch (error) {
            toast.error('Status transition failed');
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header section */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tighter italic uppercase">Market <span className="text-indigo-600">Incentives</span></h2>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Global Promotional Oversight</p>
                </div>
                <button
                    onClick={() => { setEditingDiscount({ isActive: true }); setShowModal(true); }}
                    className="bg-indigo-600 text-white px-8 py-4 rounded-2xl hover:bg-black transition-all shadow-lg shadow-indigo-100 font-black text-[10px] uppercase tracking-[0.2em] flex items-center space-x-2"
                >
                    <Plus className="h-4 w-4" />
                    <span>Generate Coupon</span>
                </button>
            </header>

            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {discounts.map(discount => {
                    const isActive = discount.isActive;
                    return (
                        <div key={discount.id} className={`bg-white p-10 rounded-[3rem] shadow-sm border-2 transition-all duration-500 overflow-hidden relative group ${isActive ? 'border-transparent hover:shadow-2xl' : 'border-dashed border-slate-200 grayscale opacity-60'}`}>
                            {isActive && (
                                <div className="absolute -right-8 -top-8 bg-indigo-50 h-32 w-32 rounded-full opacity-0 group-hover:opacity-100 transition-all blur-2xl"></div>
                            )}

                            <div className="flex justify-between items-start mb-8 relative z-10">
                                <div className="flex items-center space-x-3">
                                    <div className={`p-2 rounded-xl ${isActive ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-400'}`}>
                                        <Ticket className="h-4 w-4" />
                                    </div>
                                    <span className={`text-[11px] font-black tracking-[0.2em] uppercase ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}>
                                        {discount.code}
                                    </span>
                                </div>
                                <button onClick={() => toggleStatus(discount)} className="transition-transform active:scale-95">
                                    {isActive ? (
                                        <ToggleRight className="h-8 w-8 text-indigo-600 hover:text-indigo-700" />
                                    ) : (
                                        <ToggleLeft className="h-8 w-8 text-slate-300 hover:text-slate-400" />
                                    )}
                                </button>
                            </div>

                            <div className="mb-8 relative z-10">
                                <p className="text-5xl font-black text-slate-900 tracking-tighter italic leading-none">
                                    {discount.percentage ? `${discount.percentage}%` : `रु ${discount.amount?.toLocaleString()}`}
                                </p>
                                <div className="flex items-center space-x-2 mt-2">
                                    <div className="h-1px w-4 bg-slate-200"></div>
                                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em]">Reduction</p>
                                </div>
                            </div>

                            <div className="space-y-4 mb-10 relative z-10">
                                <div className="flex items-start space-x-2">
                                    <Info className="h-3 w-3 text-slate-300 mt-1 flex-shrink-0" />
                                    <p className="text-xs text-slate-500 font-medium leading-relaxed italic line-clamp-2">
                                        {discount.description || 'Promotional reduction applicable to all unified restaurant and accommodation settlements.'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex justify-between items-center pt-8 border-t border-slate-50 relative z-10">
                                <div className="flex items-center text-[9px] font-black text-slate-300 uppercase tracking-widest">
                                    <Sparkles className="h-3 w-3 mr-1.5 text-amber-400" />
                                    Active System-wide
                                </div>
                                <button
                                    onClick={() => { setEditingDiscount(discount); setShowModal(true); }}
                                    className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:text-black transition-colors flex items-center space-x-1"
                                >
                                    <Edit className="h-3 w-3" />
                                    <span>Refine</span>
                                </button>
                            </div>
                        </div>
                    );
                })}

                {discounts.length === 0 && (
                    <div className="col-span-full py-40 bg-white rounded-[3.5rem] shadow-sm border border-dashed border-slate-200 text-center">
                        <Ticket className="h-20 w-20 text-slate-100 mx-auto mb-6 stroke-1" />
                        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">No Active Campaigns Detected</p>
                    </div>
                )}
            </div>

            {/* Manage Coupon Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
                    <div className="bg-white rounded-[3.5rem] p-12 w-full max-w-lg shadow-2xl animate-pop-in">
                        <header className="mb-12">
                            <h3 className="text-3xl font-black text-slate-900 tracking-tighter italic uppercase">Incentive <span className="text-indigo-600">Architect</span></h3>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Configure Promotion Parameters</p>
                        </header>

                        <form onSubmit={handleSave} className="space-y-8">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Identifier (Code)</label>
                                <input
                                    required
                                    type="text"
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white p-5 rounded-2xl outline-none transition font-black italic text-2xl uppercase placeholder-slate-200"
                                    placeholder="E.G. HARVEST24"
                                    value={editingDiscount?.code || ''}
                                    onChange={e => setEditingDiscount({ ...editingDiscount, code: e.target.value.toUpperCase() })}
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-slate-50 rounded-3xl border border-slate-100">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Ratio (%)</label>
                                    <input
                                        type="number"
                                        className="w-full bg-white border-2 border-slate-100 focus:border-indigo-600 p-4 rounded-xl outline-none transition font-black text-xl italic"
                                        placeholder="0"
                                        value={editingDiscount?.percentage || ''}
                                        onChange={e => setEditingDiscount({ ...editingDiscount, percentage: parseFloat(e.target.value), amount: undefined })}
                                        disabled={!!editingDiscount?.amount}
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Value (रु)</label>
                                    <input
                                        type="number"
                                        className="w-full bg-white border-2 border-slate-100 focus:border-indigo-600 p-4 rounded-xl outline-none transition font-black text-xl italic"
                                        placeholder="0"
                                        value={editingDiscount?.amount || ''}
                                        onChange={e => setEditingDiscount({ ...editingDiscount, amount: parseFloat(e.target.value), percentage: undefined })}
                                        disabled={!!editingDiscount?.percentage}
                                    />
                                </div>
                                <div className="col-span-full">
                                    <p className="text-[9px] text-slate-400 font-bold uppercase text-center">Note: Define only one reduction metric per coupon</p>
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">Campaign Narrative</label>
                                <textarea
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white p-5 rounded-2xl outline-none transition font-bold text-sm h-32 placeholder-slate-200"
                                    placeholder="Describe the campaign reach..."
                                    value={editingDiscount?.description || ''}
                                    onChange={e => setEditingDiscount({ ...editingDiscount, description: e.target.value })}
                                />
                            </div>

                            <div className="flex justify-end space-x-4 border-t border-slate-50 pt-8 mt-6">
                                <button type="button" onClick={() => setShowModal(false)} className="px-8 py-4 text-slate-400 font-black text-xs uppercase tracking-widest hover:text-red-500 transition">Discard</button>
                                <button type="submit" className="px-12 py-5 bg-gray-900 text-white rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 shadow-xl shadow-indigo-100 transition-all active:scale-95">Establish Incentive</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DiscountManagement;
