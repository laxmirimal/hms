import React, { useState, useEffect } from 'react';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';
import { Plus, Edit, Trash2, Eye, LayoutGrid, Users, UtensilsCrossed, Clock } from 'lucide-react';

interface Table {
    id: number;
    number: string;
    capacity: number;
    status: string;
    orders?: any[];
}

const TableManagement: React.FC = () => {
    const [tables, setTables] = useState<Table[]>([]);
    const [activeTab, setActiveTab] = useState<'manage' | 'live'>('manage');
    const [showModal, setShowModal] = useState(false);
    const [editingTable, setEditingTable] = useState<Partial<Table> | null>(null);

    useEffect(() => {
        fetchTables();
        const interval = setInterval(() => fetchTables(true), 10000); // Poll every 10s for live view
        return () => clearInterval(interval);
    }, []);

    const fetchTables = async (silent = false) => {
        try {
            const res = await api.get('tables');
            setTables(res.data);
        } catch (error) {
            if (!silent) toast.error('Failed to fetch tables');
        }
    };

    const handleSaveTable = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingTable?.id) {
                await api.put(`tables/${editingTable.id}`, editingTable);
                toast.success('Table updated');
            } else {
                await api.post('tables', editingTable);
                toast.success('Table added');
            }
            setShowModal(false);
            setEditingTable(null);
            fetchTables();
        } catch (error) {
            toast.error('Failed to save table');
        }
    };

    const handleDeleteTable = async (id: number) => {
        if (!window.confirm('Delete this table?')) return;
        try {
            await api.delete(`tables/${id}`);
            toast.success('Table deleted');
            fetchTables();
        } catch (error) {
            toast.error('Failed to delete table');
        }
    };

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'AVAILABLE':
                return { color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', label: 'Available' };
            case 'OCCUPIED':
                return { color: 'text-orange-500', bg: 'bg-orange-50', border: 'border-orange-200', label: 'Occupied' };
            case 'RESERVED':
                return { color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-200', label: 'Reserved' };
            default:
                return { color: 'text-gray-500', bg: 'bg-gray-50', border: 'border-gray-200', label: status };
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
                <div>
                    <h2 className="text-3xl font-black text-gray-900 tracking-tighter italic uppercase">Manage <span className="text-indigo-600">Tables</span></h2>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Restaurant Seating Layout</p>
                </div>
                <button
                    onClick={() => { setEditingTable({ status: 'AVAILABLE' }); setShowModal(true); }}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-2xl hover:bg-black transition-all shadow-lg shadow-indigo-100 font-black text-xs uppercase tracking-widest flex items-center space-x-2"
                >
                    <Plus className="h-4 w-4" />
                    <span>Add New Table</span>
                </button>
            </div>

            {/* Tabs */}
            <div className="flex space-x-2 bg-white p-1.5 rounded-[1.5rem] shadow-sm border border-gray-100 w-fit">
                <button
                    onClick={() => setActiveTab('manage')}
                    className={`flex items-center space-x-2 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'manage' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400 hover:bg-gray-50'}`}
                >
                    <LayoutGrid className="h-4 w-4" />
                    <span>Grid View</span>
                </button>
                <button
                    onClick={() => setActiveTab('live')}
                    className={`flex items-center space-x-2 px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'live' ? 'bg-emerald-600 text-white shadow-lg' : 'text-gray-400 hover:bg-gray-50'}`}
                >
                    <Eye className="h-4 w-4" />
                    <span>Live Occupancy</span>
                </button>
            </div>

            {/* Manage/Grid Tab */}
            {activeTab === 'manage' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {tables.map(table => {
                        const config = getStatusConfig(table.status);
                        return (
                            <div key={table.id} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 group transition hover:border-indigo-500 hover:shadow-xl">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="h-14 w-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 text-2xl font-black italic">
                                        {table.number}
                                    </div>
                                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${config.bg} ${config.color} border ${config.border}`}>
                                        {config.label}
                                    </span>
                                </div>
                                <div className="mb-8">
                                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1 px-1">Seating Capacity</p>
                                    <div className="flex items-center space-x-2">
                                        <Users className="h-5 w-5 text-gray-400" />
                                        <p className="text-2xl font-black text-gray-800 tracking-tighter italic">{table.capacity} <span className="text-sm font-bold text-gray-400">Persons</span></p>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center pt-6 border-t border-gray-50 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                                    <button
                                        onClick={() => { setEditingTable(table); setShowModal(true); }}
                                        className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline flex items-center space-x-1"
                                    >
                                        <Edit className="h-3.5 w-3.5" />
                                        <span>Modify</span>
                                    </button>
                                    <button
                                        onClick={() => handleDeleteTable(table.id)}
                                        className="text-[10px] font-black text-red-500 uppercase tracking-widest hover:underline flex items-center space-x-1"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        <span>Remove</span>
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Live View Tab */}
            {activeTab === 'live' && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {tables.map(table => {
                        const config = getStatusConfig(table.status);
                        const activeOrder = table.orders?.[0]; // Get most recent non-completed order

                        return (
                            <div key={table.id} className={`bg-white rounded-[2.5rem] overflow-hidden border-2 transition-all duration-300 shadow-sm ${table.status === 'OCCUPIED' ? 'border-orange-200' : 'border-emerald-100 opacity-80 shadow-none'}`}>
                                <div className={`p-6 flex justify-between items-center ${table.status === 'OCCUPIED' ? 'bg-orange-50' : 'bg-emerald-50'}`}>
                                    <div className="flex items-center space-x-4">
                                        <div className={`h-12 w-12 rounded-xl flex items-center justify-center font-black text-xl italic shadow-inner ${table.status === 'OCCUPIED' ? 'bg-orange-100 text-orange-600' : 'bg-emerald-100 text-emerald-600'}`}>
                                            {table.number}
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest leading-none mb-1">Status</p>
                                            <p className={`text-xs font-black uppercase tracking-widest ${config.color}`}>{config.label}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest leading-none mb-1">Capacity</p>
                                        <div className="flex items-center justify-end text-sm font-black text-gray-600">
                                            <Users className="h-3 w-3 mr-1" />
                                            <span>{table.capacity}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-8">
                                    {table.status === 'OCCUPIED' && activeOrder ? (
                                        <div className="space-y-6">
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1 px-1">Current Guest</p>
                                                    <h4 className="text-xl font-black text-gray-800 tracking-tighter italic">{activeOrder.guestName || 'Anonymous Guest'}</h4>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Time Elapsed</p>
                                                    <div className="flex items-center text-xs font-bold text-gray-500 justify-end space-x-1">
                                                        <Clock className="h-3 w-3" />
                                                        <span>{Math.floor((new Date().getTime() - new Date(activeOrder.createdAt).getTime()) / 60000)}m ago</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="bg-orange-50/50 p-6 rounded-3xl border border-dashed border-orange-100">
                                                <div className="flex justify-between items-center mb-3">
                                                    <span className="text-[10px] font-black text-orange-400 uppercase tracking-[0.2em]">Active Bill</span>
                                                    <span className="bg-orange-600 text-[10px] text-white px-2 py-0.5 rounded font-black uppercase tracking-widest">Order #{activeOrder.id}</span>
                                                </div>
                                                <p className="text-4xl font-black text-gray-900 tracking-tighter italic">रु {activeOrder.totalAmount?.toLocaleString()}</p>
                                            </div>

                                            <div className="space-y-3">
                                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">Live Order Items</p>
                                                <div className="flex flex-wrap gap-2">
                                                    {activeOrder.items?.map((item: any, i: number) => (
                                                        <span key={i} className="text-[10px] font-black bg-white border border-gray-100 px-3 py-1.5 rounded-xl flex items-center shadow-sm">
                                                            <UtensilsCrossed className="h-2.5 w-2.5 mr-1.5 text-orange-500" />
                                                            {item.quantity}x {item.menuItem?.name || 'Item'}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-10 opacity-30 select-none">
                                            <UtensilsCrossed className="h-16 w-16 text-emerald-200 mb-4 stroke-1" />
                                            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.3em]">Table Is Vacant</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal for Add/Edit */}
            {showModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
                    <div className="bg-white rounded-[3rem] p-12 w-full max-w-md shadow-2xl animate-pop-in border border-white/20">
                        <header className="mb-10">
                            <h4 className="text-3xl font-black text-gray-900 tracking-tighter italic uppercase">{editingTable?.id ? 'Edit' : 'New'} <span className="text-indigo-600">Table</span></h4>
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1 px-1">Narvada Seating Management</p>
                        </header>

                        <form onSubmit={handleSaveTable} className="space-y-8">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Table Reference</label>
                                <input
                                    required
                                    type="text"
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white outline-none p-5 rounded-2xl transition font-black italic text-xl placeholder-slate-200"
                                    placeholder="e.g. T-10, Window-1"
                                    value={editingTable?.number || ''}
                                    onChange={e => setEditingTable({ ...editingTable, number: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Seating Capacity</label>
                                <div className="relative">
                                    <input
                                        required
                                        type="number"
                                        className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white outline-none p-5 rounded-2xl transition font-black italic text-xl pr-16"
                                        placeholder="0"
                                        value={editingTable?.capacity || ''}
                                        onChange={e => setEditingTable({ ...editingTable, capacity: parseInt(e.target.value) })}
                                    />
                                    <div className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 font-bold text-xs uppercase italic select-none">Persons</div>
                                </div>
                            </div>

                            {editingTable?.id && (
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Current Status</label>
                                    <select
                                        className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white outline-none p-5 rounded-2xl transition font-black uppercase text-sm tracking-widest"
                                        value={editingTable?.status}
                                        onChange={e => setEditingTable({ ...editingTable, status: e.target.value })}
                                    >
                                        <option value="AVAILABLE">Available</option>
                                        <option value="RESERVED">Reserved</option>
                                        <option value="OCCUPIED">Occupied (Automatic)</option>
                                    </select>
                                </div>
                            )}

                            <div className="flex justify-end space-x-4 mt-4 pt-4 border-t border-slate-50">
                                <button type="button" onClick={() => setShowModal(false)} className="px-8 py-4 text-slate-400 font-black text-xs uppercase tracking-widest hover:text-red-500 transition">Discard</button>
                                <button type="submit" className="px-10 py-5 bg-gray-900 text-white rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 shadow-xl shadow-slate-200 transition-all active:scale-95">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TableManagement;
