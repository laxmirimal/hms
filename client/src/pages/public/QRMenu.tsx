import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

interface MenuItem {
    id: number;
    name: string;
    description: string;
    price: number;
    image?: string;
}

interface Category {
    id: number;
    name: string;
    items: MenuItem[];
}

const QRMenu: React.FC = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [cart, setCart] = useState<any[]>(() => {
        const saved = localStorage.getItem('guest_cart');
        return saved ? JSON.parse(saved) : [];
    });
    const [showOrderForm, setShowOrderForm] = useState(false);
    const [guestInfo, setGuestInfo] = useState({
        guestName: '',
        roomNumber: '',
        tableId: '',
        waiterId: ''
    });
    const [waiters, setWaiters] = useState<any[]>([]);

    useEffect(() => {
        fetchMenu();
        fetchWaiters();
    }, []);

    useEffect(() => {
        localStorage.setItem('guest_cart', JSON.stringify(cart));
    }, [cart]);

    const fetchMenu = async () => {
        try {
            const res = await axios.get('/api/menu/public');
            setCategories(res.data);
        } catch (error) {
            toast.error('Failed to load menu');
        }
    };

    const fetchWaiters = async () => {
        try {
            const res = await axios.get('/api/auth/waiters/public');
            setWaiters(res.data);
        } catch (error) {
            console.error('Failed to load waiters');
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
        toast.success(`${item.name} added to cart`);
    };

    const removeFromCart = (itemId: number) => {
        setCart(prev => prev.filter(i => i.id !== itemId));
    };

    const updateQuantity = (itemId: number, q: number) => {
        if (q < 1) return removeFromCart(itemId);
        setCart(prev => prev.map(i => i.id === itemId ? { ...i, quantity: q } : i));
    };

    const submitOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (cart.length === 0) return toast.error('Cart is empty');

            const orderData = {
                ...guestInfo,
                items: cart
            };
            await axios.post('/api/orders/public', orderData);
            toast.success('Order placed successfully! We are preparing your delicious meal.');
            setCart([]);
            setShowOrderForm(false);
            setGuestInfo({ guestName: '', roomNumber: '', tableId: '', waiterId: '' });
        } catch (error) {
            toast.error('Failed to place order. Please try again.');
        }
    };

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    return (
        <div className="min-h-screen bg-gray-50 pb-20 font-sans">
            {/* Header */}
            <header className="bg-indigo-600 text-white p-6 sticky top-0 z-40 shadow-lg rounded-b-3xl">
                <h1 className="text-3xl font-black italic tracking-tighter">NARVADA</h1>
                <p className="text-[10px] opacity-80 font-bold uppercase tracking-[0.3em] mt-1">Gourmet Digital Menu</p>
            </header>

            {/* Menu Items */}
            <div className="p-4 space-y-10 max-w-2xl mx-auto mt-4">
                {categories.map(cat => (
                    <div key={cat.id}>
                        <h2 className="text-xl font-black text-gray-800 mb-6 flex items-center">
                            <span className="h-6 w-1.5 bg-indigo-600 mr-3 rounded-full"></span>
                            {cat.name}
                        </h2>
                        <div className="grid grid-cols-1 gap-5">
                            {cat.items.map(item => (
                                <div key={item.id} className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex gap-4 transition active:scale-95 duration-200">
                                    <div className="w-24 h-24 bg-gray-100 rounded-2xl overflow-hidden flex-shrink-0 shadow-inner">
                                        {item.image ? (
                                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-4xl bg-indigo-50">🍛</div>
                                        )}
                                    </div>
                                    <div className="flex-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="font-bold text-gray-900 leading-tight mb-1">{item.name}</h3>
                                            <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">{item.description || 'A delicious treat prepared with special Narvada recipes.'}</p>
                                        </div>
                                        <div className="flex justify-between items-center mt-2">
                                            <span className="font-black text-indigo-600 text-lg">रु {item.price.toFixed(0)}</span>
                                            <button
                                                onClick={() => addToCart(item)}
                                                className="bg-indigo-600 text-white px-5 py-2 rounded-xl font-black text-[11px] uppercase tracking-wider hover:bg-black transition shadow-lg shadow-indigo-100"
                                            >
                                                Add
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {categories.length === 0 && (
                <div className="flex flex-col items-center justify-center h-64 text-gray-300">
                    <span className="text-6xl mb-4">🍽️</span>
                    <p className="font-bold">No items available right now.</p>
                </div>
            )}

            {/* Floating Cart Button */}
            {cart.length > 0 && (
                <div className="fixed bottom-8 left-0 right-0 px-6 z-50 animate-bounce-subtle">
                    <button
                        onClick={() => setShowOrderForm(true)}
                        className="w-full bg-gray-900 text-white py-5 rounded-3xl shadow-2xl font-black flex justify-between px-8 items-center border-4 border-indigo-600/20"
                    >
                        <div className="flex items-center">
                            <div className="relative mr-4">
                                <span className="bg-indigo-600 text-white h-7 w-7 rounded-full flex items-center justify-center text-xs font-black ring-4 ring-gray-900">
                                    {cart.reduce((s, i) => s + i.quantity, 0)}
                                </span>
                            </div>
                            <span className="text-sm uppercase tracking-widest">Review Order</span>
                        </div>
                        <span className="text-xl">रु {total.toFixed(0)}</span>
                    </button>
                </div>
            )}

            {/* Order Form Modal */}
            {showOrderForm && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex flex-col px-4">
                    <div className="bg-white flex-1 mt-12 mb-4 rounded-[40px] shadow-2xl overflow-hidden flex flex-col animate-slide-up">
                        <div className="p-8 pb-4 flex justify-between items-center border-b border-gray-50">
                            <h2 className="text-3xl font-black text-gray-900 tracking-tighter">Your Order</h2>
                            <button onClick={() => setShowOrderForm(false)} className="text-gray-300 hover:text-red-500 text-4xl font-light transition">&times;</button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 space-y-6">
                            {/* Cart Items */}
                            <div className="space-y-4">
                                {cart.map(item => (
                                    <div key={item.id} className="flex justify-between items-center bg-gray-50/50 p-4 rounded-3xl border border-gray-100">
                                        <div className="flex-1">
                                            <p className="font-bold text-gray-900">{item.name}</p>
                                            <p className="text-xs text-indigo-600 font-black mt-0.5">रु {item.price.toFixed(0)}</p>
                                        </div>
                                        <div className="flex items-center space-x-4 bg-white shadow-sm p-1 rounded-2xl border border-gray-100">
                                            <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="h-10 w-10 text-gray-400 hover:text-indigo-600 font-black text-xl transition">&minus;</button>
                                            <span className="font-black text-sm w-4 text-center text-gray-900">{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="h-10 w-10 text-gray-400 hover:text-indigo-600 font-black text-xl transition">+</button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-between items-center pt-4 border-t-2 border-dashed border-gray-100">
                                <span className="font-bold text-gray-400 text-sm uppercase tracking-widest">Total Payable</span>
                                <span className="text-3xl font-black text-indigo-600 tracking-tighter">रु {total.toFixed(0)}</span>
                            </div>

                            {/* Guest Details */}
                            <form onSubmit={submitOrder} className="space-y-6 pt-6">
                                <h3 className="font-black text-gray-900 text-xl tracking-tighter">Where should we deliver?</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Full Name</label>
                                        <input
                                            required
                                            type="text"
                                            placeholder="Enter your name"
                                            className="w-full bg-gray-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white p-4 rounded-2xl outline-none transition font-bold"
                                            value={guestInfo.guestName}
                                            onChange={e => setGuestInfo({ ...guestInfo, guestName: e.target.value })}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Room No</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. 101"
                                                className="w-full bg-gray-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white p-4 rounded-2xl outline-none transition font-bold"
                                                value={guestInfo.roomNumber}
                                                onChange={e => setGuestInfo({ ...guestInfo, roomNumber: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 px-1">Waiter</label>
                                            <select
                                                className="w-full bg-gray-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white p-4 rounded-2xl outline-none transition font-bold appearance-none"
                                                value={guestInfo.waiterId}
                                                onChange={e => setGuestInfo({ ...guestInfo, waiterId: e.target.value })}
                                            >
                                                <option value="">Any Waiter</option>
                                                {waiters.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    type="submit"
                                    className="w-full bg-indigo-600 text-white py-5 rounded-[2rem] shadow-2xl shadow-indigo-200 font-black text-xl mt-4 hover:scale-[1.02] active:scale-95 transition-all"
                                >
                                    Confirm & Place Order
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default QRMenu;
