import React, { useState, useEffect } from 'react';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';
import { Landmark, TrendingUp, Calendar, CreditCard, ChevronRight, Search, Download } from 'lucide-react';

interface Transaction {
    id: number;
    amount: number;
    method: string;
    createdAt: string;
    order: {
        id: number;
        table?: { number: string };
        guestName?: string;
    }
}

const RestaurantTransactions: React.FC = () => {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {
        try {
            const res = await api.get('orders/transactions/all');
            setTransactions(res.data);
        } catch (error) {
            toast.error('Failed to intercept financial records');
        } finally {
            setLoading(false);
        }
    };

    const filteredTransactions = transactions.filter(t =>
        t.order.id.toString().includes(searchTerm) ||
        (t.order.guestName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        t.method.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalRevenue = transactions.reduce((sum, t) => sum + t.amount, 0);

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header section with Stats */}
            <header className="flex flex-col xl:flex-row justify-between items-stretch bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100 gap-8">
                <div className="flex-1">
                    <h2 className="text-3xl font-black text-slate-900 tracking-tighter italic uppercase">Revenue <span className="text-indigo-600">Analytics</span></h2>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Culinary Financial Audit</p>

                    <div className="mt-8 flex flex-wrap gap-6">
                        <div className="bg-indigo-50/50 p-6 rounded-[2rem] border border-indigo-100 flex-1 min-w-[200px]">
                            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Gross Yield</p>
                            <div className="flex items-baseline space-x-1">
                                <span className="text-sm font-black text-indigo-500 italic">रु</span>
                                <span className="text-4xl font-black text-indigo-600 tracking-tighter italic leading-none">{totalRevenue.toLocaleString()}</span>
                            </div>
                        </div>
                        <div className="bg-emerald-50/50 p-6 rounded-[2rem] border border-emerald-100 flex-1 min-w-[200px]">
                            <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Volume</p>
                            <div className="flex items-baseline space-x-1">
                                <span className="text-4xl font-black text-emerald-600 tracking-tighter italic leading-none">{transactions.length}</span>
                                <span className="text-sm font-black text-emerald-500 italic ml-1">Orders</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="xl:w-80 flex flex-col justify-between gap-4">
                    <button className="w-full bg-slate-900 text-white p-6 rounded-[2rem] hover:bg-black transition-all font-black text-[10px] uppercase tracking-widest flex items-center justify-center space-x-3 shadow-xl shadow-slate-200">
                        <Download className="h-4 w-4" />
                        <span>Export Financial Statement</span>
                    </button>
                    <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 flex items-center justify-between">
                        <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                            <TrendingUp className="h-5 w-5 text-indigo-600" />
                        </div>
                        <div className="text-right">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Market Status</p>
                            <p className="text-xs font-black text-emerald-500 uppercase">Settlement Active</p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Transaction Ledger */}
            <div className="space-y-6">
                <div className="relative group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                    <input
                        type="text"
                        placeholder="FILTER BY ORDER REF, GUEST, OR METHOD..."
                        className="w-full bg-white p-6 pl-14 rounded-[2rem] shadow-sm border border-slate-100 outline-none focus:border-indigo-600 transition-all font-black text-xs tracking-widest uppercase placeholder-slate-300"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
                    <table className="min-w-full divide-y divide-slate-50">
                        <thead className="bg-slate-50/50">
                            <tr>
                                <th className="px-10 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Temporal Log</th>
                                <th className="px-10 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Order Context</th>
                                <th className="px-10 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Settlement</th>
                                <th className="px-10 py-6 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Yield</th>
                                <th className="px-10 py-6 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Trace</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredTransactions.map(t => (
                                <tr key={t.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-10 py-8 whitespace-nowrap">
                                        <div className="flex items-center space-x-4">
                                            <div className="h-10 w-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-white group-hover:text-indigo-600 transition-all shadow-sm">
                                                <Calendar className="h-4 w-4" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900 italic tracking-tighter">{new Date(t.createdAt).toLocaleDateString([], { month: 'short', day: '2-digit', year: 'numeric' })}</p>
                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{new Date(t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8 whitespace-nowrap">
                                        <div className="flex items-center space-x-3">
                                            <div className="h-8 w-8 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-400 font-black text-[10px]">
                                                #{t.order.id}
                                            </div>
                                            <div>
                                                <p className="text-xs font-black text-slate-800 uppercase tracking-widest italic">{t.order.table ? `TABLE ${t.order.table.number}` : (t.order.guestName || 'GUEST-GEN')}</p>
                                                <p className="text-[9px] text-indigo-400 font-black uppercase tracking-widest">Asset Liquidation</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8 whitespace-nowrap">
                                        <div className="flex items-center space-x-2">
                                            <CreditCard className="h-3 w-3 text-slate-300" />
                                            <span className="bg-slate-50 text-slate-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-slate-100">
                                                {t.method}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8 whitespace-nowrap">
                                        <p className="text-xl font-black text-slate-900 italic tracking-tighter">रु {t.amount.toLocaleString()}</p>
                                    </td>
                                    <td className="px-10 py-8 whitespace-nowrap text-right">
                                        <div className="flex items-center justify-end space-x-2">
                                            <span className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                                            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Verified</span>
                                            <ChevronRight className="h-4 w-4 text-slate-200" />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredTransactions.length === 0 && !loading && (
                        <div className="py-40 text-center">
                            <Landmark className="h-20 w-20 text-slate-100 mx-auto mb-6 stroke-1" />
                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">No Financial Trace Detected</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RestaurantTransactions;
