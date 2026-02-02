import React, { useState, useEffect } from 'react';
import api from '../../../api/axios';
import { toast } from 'react-hot-toast';
import { Plus, Trash2, Edit, Utensils, Image as ImageIcon, Search, Tag, Settings2 } from 'lucide-react';

interface Category {
    id: number;
    name: string;
}

interface MenuItem {
    id: number;
    name: string;
    price: number;
    categoryId: number;
    description: string;
    isAvailable: boolean;
    image: string;
    stock: number;
}

const MenuManagement: React.FC = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showItemModal, setShowItemModal] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [editingItem, setEditingItem] = useState<Partial<MenuItem> | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

    useEffect(() => {
        fetchCategories();
        fetchItems();
    }, []);

    const fetchCategories = async () => {
        try {
            const res = await api.get('menu/categories');
            setCategories(res.data);
        } catch (error) {
            toast.error('Failed to fetch categories');
        }
    };

    const fetchItems = async () => {
        try {
            const res = await api.get('menu/items');
            setMenuItems(res.data);
        } catch (error) {
            toast.error('Failed to fetch items');
        }
    };

    const handleAddCategory = async () => {
        try {
            if (!newCategoryName) return toast.error('Name is required');
            await api.post('menu/categories', { name: newCategoryName });
            toast.success('Category added');
            setNewCategoryName('');
            setShowCategoryModal(false);
            fetchCategories();
        } catch (error) {
            toast.error('Failed to add category');
        }
    };

    const handleSaveItem = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingItem?.id) {
                await api.put(`menu/items/${editingItem.id}`, editingItem);
                toast.success('Item updated successfully');
            } else {
                await api.post('menu/items', editingItem);
                toast.success('New item added to menu');
            }
            setShowItemModal(false);
            setEditingItem(null);
            fetchItems();
        } catch (error) {
            toast.error('Failed to save item');
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) return toast.error('Image must be under 5MB');
            const reader = new FileReader();
            reader.onloadend = () => {
                setEditingItem({ ...editingItem, image: reader.result as string });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleDeleteItem = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this item?')) return;
        try {
            await api.delete(`/api/menu/items/${id}`);
            toast.success('Item removed');
            fetchItems();
        } catch (error) {
            toast.error('Failed to delete item');
        }
    };

    const filteredItems = menuItems.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory ? item.categoryId === selectedCategory : true;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header section */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tighter italic uppercase">Menu <span className="text-indigo-600">Director</span></h2>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Culinary Asset Management</p>
                </div>
                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={() => setShowCategoryModal(true)}
                        className="bg-slate-900 text-white px-6 py-3 rounded-2xl hover:bg-slate-800 transition-all font-black text-[10px] uppercase tracking-widest flex items-center space-x-2"
                    >
                        <Tag className="h-4 w-4" />
                        <span>Add Category</span>
                    </button>
                    <button
                        onClick={() => { setEditingItem({ isAvailable: true, stock: 100 }); setShowItemModal(true); }}
                        className="bg-indigo-600 text-white px-6 py-3 rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 font-black text-[10px] uppercase tracking-widest flex items-center space-x-2"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Create Menu Item</span>
                    </button>
                </div>
            </header>

            {/* Controls Section */}
            <div className="flex flex-col md:flex-row gap-6">
                {/* Categories Sidebar */}
                <div className="w-full md:w-64 space-y-4">
                    <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100">
                        <div className="flex items-center justify-between mb-6 px-1">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Disciplines</span>
                            <Settings2 className="h-3 w-3 text-slate-300" />
                        </div>
                        <ul className="space-y-1">
                            <li>
                                <button
                                    onClick={() => setSelectedCategory(null)}
                                    className={`w-full text-left px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all ${selectedCategory === null ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-500 hover:bg-slate-50'}`}
                                >
                                    All Platters
                                </button>
                            </li>
                            {categories.map(c => (
                                <li key={c.id}>
                                    <button
                                        onClick={() => setSelectedCategory(c.id)}
                                        className={`w-full text-left px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex justify-between items-center group ${selectedCategory === c.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-slate-500 hover:bg-slate-50'}`}
                                    >
                                        <span className="truncate mr-2">{c.name}</span>
                                        <span
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (confirm('Purge this category?')) api.delete(`/api/menu/categories/${c.id}`).then(fetchCategories);
                                            }}
                                            className={`text-[10px] opacity-0 group-hover:opacity-100 transition-opacity ${selectedCategory === c.id ? 'text-white/60 hover:text-white' : 'text-slate-300 hover:text-red-500'}`}
                                        >
                                            ✕
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 space-y-6">
                    {/* Search bar */}
                    <div className="relative group">
                        <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 transition-colors group-focus-within:text-indigo-600" />
                        <input
                            type="text"
                            placeholder="SEARCH CULINARY ASSETS..."
                            className="w-full bg-white p-6 pl-14 rounded-[2rem] shadow-sm border border-slate-100 outline-none focus:border-indigo-600 transition-all font-black text-xs tracking-widest uppercase placeholder-slate-300"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>

                    {/* Desktop Table View */}
                    <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
                        <table className="min-w-full divide-y divide-slate-50">
                            <thead className="bg-slate-50/50">
                                <tr>
                                    <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Dish & Visual</th>
                                    <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Price (रु)</th>
                                    <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Inventory</th>
                                    <th className="px-8 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Exposure</th>
                                    <th className="px-8 py-5 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Ops</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredItems.map(item => (
                                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-8 py-6 whitespace-nowrap">
                                            <div className="flex items-center space-x-4">
                                                <div className="h-14 w-14 rounded-2xl bg-slate-100 flex-shrink-0 overflow-hidden border border-slate-200">
                                                    {item.image ? (
                                                        <img src={item.image} alt={item.name} className="h-full w-full object-cover transition-transform group-hover:scale-110" />
                                                    ) : (
                                                        <div className="h-full w-full flex items-center justify-center">
                                                            <Utensils className="h-5 w-5 text-slate-300" />
                                                        </div>
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-slate-900 italic tracking-tighter">{item.name}</p>
                                                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mt-1">
                                                        {categories.find(c => c.id === item.categoryId)?.name || 'UNCLASSIFIED'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 whitespace-nowrap">
                                            <p className="text-lg font-black text-slate-900 italic tracking-tighter">रु {item.price.toLocaleString()}</p>
                                        </td>
                                        <td className="px-8 py-6 whitespace-nowrap">
                                            <div className="flex items-center space-x-2">
                                                <div className={`h-1.5 w-1.5 rounded-full ${item.stock < 10 ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`}></div>
                                                <span className={`text-[10px] font-black uppercase tracking-widest ${item.stock < 10 ? 'text-red-500' : 'text-slate-600'}`}>
                                                    {item.stock} Units
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 whitespace-nowrap text-sm">
                                            <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${item.isAvailable ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-500 border-red-100'}`}>
                                                {item.isAvailable ? 'Public' : 'Hidden'}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 whitespace-nowrap text-right">
                                            <div className="flex justify-end space-x-2">
                                                <button
                                                    onClick={() => { setEditingItem(item); setShowItemModal(true); }}
                                                    className="h-9 w-9 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center hover:bg-slate-900 hover:text-white transition-all shadow-sm"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteItem(item.id)}
                                                    className="h-9 w-9 bg-red-50 text-red-500 rounded-xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredItems.length === 0 && (
                            <div className="py-32 text-center">
                                <Utensils className="h-16 w-16 text-slate-100 mx-auto mb-4 stroke-1" />
                                <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em]">No Assets Found</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Category Modal */}
            {showCategoryModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
                    <div className="bg-white rounded-[3rem] p-12 w-full max-w-md shadow-2xl animate-pop-in">
                        <header className="mb-10 text-center">
                            <h4 className="text-3xl font-black text-slate-900 tracking-tighter italic uppercase">Asset <span className="text-indigo-600">Discipline</span></h4>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Define Menu Category</p>
                        </header>
                        <div className="space-y-8">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Discipline Name</label>
                                <input
                                    type="text"
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white p-5 rounded-2xl outline-none transition font-black italic text-xl uppercase placeholder-slate-200"
                                    placeholder="e.g. FINE DINING"
                                    value={newCategoryName}
                                    onChange={e => setNewCategoryName(e.target.value)}
                                />
                            </div>
                            <div className="flex justify-end space-x-4 border-t border-slate-50 pt-8">
                                <button onClick={() => setShowCategoryModal(false)} className="px-8 py-4 text-slate-400 font-black text-xs uppercase tracking-widest hover:text-red-500 transition">Discard</button>
                                <button onClick={handleAddCategory} className="px-10 py-5 bg-gray-900 text-white rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 shadow-xl shadow-slate-200 transition-all">Establish</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Item Modal */}
            {showItemModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
                    <div className="bg-white rounded-[3rem] p-12 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-pop-in custom-scrollbar">
                        <header className="mb-10 flex justify-between items-center">
                            <div>
                                <h4 className="text-3xl font-black text-slate-900 tracking-tighter italic uppercase">{editingItem?.id ? 'Refine' : 'Blueprint'} <span className="text-indigo-600">Asset</span></h4>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Menu Item Configuration</p>
                            </div>
                            <button onClick={() => setShowItemModal(false)} className="text-slate-300 hover:text-red-500 transition-colors text-3xl">✕</button>
                        </header>

                        <form onSubmit={handleSaveItem} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="md:col-span-2">
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Dish Name</label>
                                <input
                                    required
                                    type="text"
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white p-5 rounded-2xl outline-none transition font-black italic text-xl placeholder-slate-200"
                                    placeholder="ASSET NAME..."
                                    value={editingItem?.name || ''}
                                    onChange={e => setEditingItem({ ...editingItem, name: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Discipline</label>
                                <select
                                    required
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white p-5 rounded-2xl outline-none transition font-black text-sm uppercase tracking-widest"
                                    value={editingItem?.categoryId || ''}
                                    onChange={e => setEditingItem({ ...editingItem, categoryId: parseInt(e.target.value) })}
                                >
                                    <option value="">SELECT CLASS</option>
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name.toUpperCase()}</option>)}
                                </select>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Market Price (रु)</label>
                                <input
                                    required
                                    type="number"
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white p-5 rounded-2xl outline-none transition font-black text-xl italic"
                                    value={editingItem?.price || ''}
                                    onChange={e => setEditingItem({ ...editingItem, price: parseFloat(e.target.value) })}
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Initial Reserve (Stock)</label>
                                <input
                                    type="number"
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white p-5 rounded-2xl outline-none transition font-black text-xl italic"
                                    value={editingItem?.stock || ''}
                                    onChange={e => setEditingItem({ ...editingItem, stock: parseInt(e.target.value) })}
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Visual Asset (Image)</label>
                                <div className="space-y-4">
                                    <div className="flex items-center space-x-4">
                                        <div className="h-20 w-20 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden">
                                            {editingItem?.image ? (
                                                <img src={editingItem.image} alt="Preview" className="h-full w-full object-cover" />
                                            ) : (
                                                <ImageIcon className="h-6 w-6 text-slate-300" />
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleFileChange}
                                                className="hidden"
                                                id="item-image-upload"
                                            />
                                            <label
                                                htmlFor="item-image-upload"
                                                className="inline-block px-6 py-3 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest cursor-pointer hover:bg-indigo-600 transition-colors"
                                            >
                                                {editingItem?.image ? 'Change Asset' : 'Upload Asset'}
                                            </label>
                                            {editingItem?.image && (
                                                <button
                                                    type="button"
                                                    onClick={() => setEditingItem({ ...editingItem, image: '' })}
                                                    className="ml-2 px-6 py-3 bg-red-50 text-red-500 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all"
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase">Max size: 5MB. Formats: JPG, PNG, WEBP.</p>
                                </div>
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 px-1">Asset Manifesto (Description)</label>
                                <textarea
                                    className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-600 focus:bg-white p-5 rounded-2xl outline-none transition font-medium text-sm h-32"
                                    placeholder="Describe the culinary experience..."
                                    value={editingItem?.description || ''}
                                    onChange={e => setEditingItem({ ...editingItem, description: e.target.value })}
                                />
                            </div>

                            <div className="md:col-span-2 flex items-center justify-between bg-slate-50 p-6 rounded-3xl border border-dashed border-slate-200">
                                <div>
                                    <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Public Deployment</p>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Visibility on guest terminal menus</p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={editingItem?.isAvailable !== false}
                                        onChange={e => setEditingItem({ ...editingItem, isAvailable: e.target.checked })}
                                    />
                                    <div className="w-14 h-8 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-indigo-600"></div>
                                </label>
                            </div>

                            <div className="md:col-span-2 flex justify-end space-x-4 border-t border-slate-50 pt-8 mt-4">
                                <button type="button" onClick={() => setShowItemModal(false)} className="px-8 py-4 text-slate-400 font-black text-xs uppercase tracking-widest hover:text-red-500 transition">Discard Changes</button>
                                <button type="submit" className="px-12 py-5 bg-gray-900 text-white rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 shadow-xl shadow-slate-200 transition-all active:scale-95">Verify & Deploy Asset</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MenuManagement;
