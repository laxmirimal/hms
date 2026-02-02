import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import { X, Search, Plus, Minus, ShoppingCart, Utensils, Hash, User as UserIcon } from 'lucide-react';

interface MenuItem {
    id: number;
    name: string;
    price: number;
    categoryId: number;
    image?: string;
}

interface Category {
    id: number;
    name: string;
}

interface Table {
    id: number;
    number: string;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onOrderPlaced: () => void;
}

const ManualOrderDrawer: React.FC<Props> = ({ isOpen, onClose, onOrderPlaced }) => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [tables, setTables] = useState<Table[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [cart, setCart] = useState<any[]>([]);
    const [guestInfo, setGuestInfo] = useState({
        guestName: '',
        roomNumber: '',
        tableId: ''
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            fetchInitialData();
        }
    }, [isOpen]);

    const fetchInitialData = async () => {
        try {
            const [catRes, itemRes, tableRes] = await Promise.all([
                api.get('menu/categories'),
                api.get('menu/items'),
                api.get('tables')
            ]);
            setCategories(catRes.data);
            setMenuItems(itemRes.data.filter((i: any) => i.isAvailable));
            setTables(tableRes.data.filter((t: any) => t.status === 'AVAILABLE' || t.status === 'OCCUPIED'));
        } catch (error) {
            toast.error('Failed to load menu data');
        }
    };

    const addToCart = (item: MenuItem) => {
        setCart(prev => {
            const existing = prev.find(i => i.id === item.id);
            if (existing) {
                return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
            }
            return [...prev, { ...item, quantity: 1 }];
        });
    };

    const updateQuantity = (itemId: number, delta: number) => {
        setCart(prev => {
            const existing = prev.find(i => i.id === itemId);
            if (!existing) return prev;
            const newQuantity = existing.quantity + delta;
            if (newQuantity <= 0) return prev.filter(i => i.id !== itemId);
            return prev.map(i => i.id === itemId ? { ...i, quantity: newQuantity } : i);
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (cart.length === 0) return toast.error('Add items to order');
        if (!guestInfo.tableId && !guestInfo.roomNumber) return toast.error('Select table or room');

        try {
            setSubmitting(true);
            await api.post('orders', {
                ...guestInfo,
                tableId: guestInfo.tableId ? parseInt(guestInfo.tableId) : null,
                items: cart.map(i => ({ menuItemId: i.id, quantity: i.quantity, price: i.price }))
            });
            toast.success('Order placed successfully');
            setCart([]);
            setGuestInfo({ guestName: '', roomNumber: '', tableId: '' });
            onOrderPlaced();
            onClose();
        } catch (error) {
            toast.error('Failed to place order');
        } finally {
            setSubmitting(false);
        }
    };

    const filteredItems = menuItems.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory ? item.categoryId === selectedCategory : true;
        return matchesSearch && matchesCategory;
    });

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] overflow-hidden">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <div className="absolute inset-y-0 right-0 max-w-2xl w-full bg-white shadow-2xl flex flex-col animate-slide-left">
                {/* Header */}
                <div className="p-6 border-b flex justify-between items-center bg-indigo-600 text-white">
                    <div className="flex items-center space-x-3">
                        <ShoppingCart className="h-6 w-6" />
                        <h2 className="text-2xl font-black tracking-tighter italic uppercase">Manual <span className="text-indigo-200">Order</span></h2>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <div className="flex-1 overflow-hidden flex">
                    {/* Left Side: Menu */}
                    <div className="w-2/3 flex flex-col border-r">
                        <div className="p-4 space-y-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search menu..."
                                    className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-xl outline-none focus:ring-2 ring-indigo-500/20 text-sm font-bold"
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                />
                            </div>

                            <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-none">
                                <button
                                    onClick={() => setSelectedCategory(null)}
                                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition ${!selectedCategory ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                                >
                                    All
                                </button>
                                {categories.map(cat => (
                                    <button
                                        key={cat.id}
                                        onClick={() => setSelectedCategory(cat.id)}
                                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition ${selectedCategory === cat.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                                    >
                                        {cat.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-4">
                            {filteredItems.map(item => (
                                <button
                                    key={item.id}
                                    onClick={() => addToCart(item)}
                                    className="bg-gray-50 p-2 rounded-2xl border border-gray-100 text-left hover:border-indigo-500 transition active:scale-95 group flex flex-col h-fit"
                                >
                                    <div className="h-24 w-full rounded-xl bg-gray-200 mb-2 overflow-hidden border border-gray-100">
                                        {item.image ? (
                                            <img src={item.image} alt={item.name} className="h-full w-full object-cover transition-transform group-hover:scale-110" />
                                        ) : (
                                            <div className="h-full w-full flex items-center justify-center">
                                                <Utensils className="h-6 w-6 text-gray-400" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="px-2 pb-1">
                                        <h4 className="font-bold text-gray-900 group-hover:text-indigo-600 transition truncate text-xs">{item.name}</h4>
                                        <p className="text-[10px] font-black text-indigo-500 mt-0.5">रु {item.price}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Right Side: Cart & Details */}
                    <div className="w-1/3 flex flex-col bg-gray-50/50">
                        <div className="flex-1 overflow-y-auto p-4 space-y-6">
                            <h3 className="font-black text-gray-900 uppercase text-xs tracking-[0.2em] mb-4">Cart ({cart.length})</h3>

                            <div className="space-y-3">
                                {cart.map(item => (
                                    <div key={item.id} className="bg-white p-2 rounded-2xl border border-gray-100 shadow-sm space-y-2">
                                        <div className="flex space-x-3">
                                            <div className="h-10 w-10 rounded-lg bg-gray-100 flex-shrink-0 overflow-hidden border border-gray-50">
                                                {item.image ? (
                                                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                                                ) : (
                                                    <div className="h-full w-full flex items-center justify-center">
                                                        <Utensils className="h-3 w-3 text-gray-300" />
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[10px] font-bold text-gray-800 line-clamp-2 leading-tight">{item.name}</p>
                                                <p className="text-[10px] font-black text-indigo-600 mt-0.5">रु {item.price * item.quantity}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between bg-gray-50 rounded-lg p-1">
                                            <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:text-red-500 transition"><Minus className="h-3 w-3" /></button>
                                            <span className="text-[10px] font-black">{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:text-indigo-600 transition"><Plus className="h-3 w-3" /></button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {cart.length === 0 && (
                                <div className="text-center py-10 opacity-20">
                                    <Utensils className="h-10 w-10 mx-auto mb-2" />
                                    <p className="text-[10px] font-black uppercase">Cart is empty</p>
                                </div>
                            )}
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 bg-white border-t space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase flex items-center"><Hash className="h-2.5 w-2.5 mr-1" /> Table</label>
                                    <select
                                        className="w-full bg-gray-50 p-3 rounded-xl text-xs font-bold outline-none border-2 border-transparent focus:border-indigo-500 transition"
                                        value={guestInfo.tableId}
                                        onChange={e => setGuestInfo({ ...guestInfo, tableId: e.target.value })}
                                    >
                                        <option value="">None</option>
                                        {tables.map(t => <option key={t.id} value={t.id}>T-{t.number}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase flex items-center">🚪 Room</label>
                                    <input
                                        type="text"
                                        placeholder="No."
                                        className="w-full bg-gray-50 p-3 rounded-xl text-xs font-bold outline-none border-2 border-transparent focus:border-indigo-500 transition"
                                        value={guestInfo.roomNumber}
                                        onChange={e => setGuestInfo({ ...guestInfo, roomNumber: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-400 uppercase flex items-center"><UserIcon className="h-2.5 w-2.5 mr-1" /> Guest Name</label>
                                <input
                                    type="text"
                                    placeholder="Optional"
                                    className="w-full bg-gray-50 p-3 rounded-xl text-xs font-bold outline-none border-2 border-transparent focus:border-indigo-500 transition"
                                    value={guestInfo.guestName}
                                    onChange={e => setGuestInfo({ ...guestInfo, guestName: e.target.value })}
                                />
                            </div>

                            <div className="pt-4 space-y-3">
                                <div className="flex justify-between items-end">
                                    <span className="text-[10px] font-black text-gray-400 uppercase">Grand Total</span>
                                    <span className="text-2xl font-black text-indigo-600 italic">रु {total}</span>
                                </div>
                                <button
                                    disabled={submitting || cart.length === 0}
                                    className="w-full bg-gray-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:bg-indigo-600 disabled:opacity-50 disabled:hover:bg-gray-900 transition-all flex items-center justify-center space-x-2"
                                >
                                    {submitting ? 'Placing Order...' : 'Confirm Order'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ManualOrderDrawer;
