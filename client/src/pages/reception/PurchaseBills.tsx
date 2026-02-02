import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
    Plus, Search, FileText,
    Trash2, Edit, X, Eye
} from 'lucide-react';
import PermissionGuard from '../../components/PermissionGuard';

interface PurchaseItem {
    id?: number;
    itemName: string;
    quantity: number;
    unit: string;
    rate: number;
    amount: number;
}

interface PurchaseBill {
    id: number;
    billNumber: string;
    party: { id: number; name: string };
    billDate: string;
    totalAmount: number;
    paidAmount: number;
    status: string;
    billType: string;
    notes: string;
    items: PurchaseItem[];
}

interface Party {
    id: number;
    name: string;
}

const PurchaseBills: React.FC = () => {
    const { token } = useAuth();
    const [bills, setBills] = useState<PurchaseBill[]>([]);
    const [filteredBills, setFilteredBills] = useState<PurchaseBill[]>([]);
    const [parties, setParties] = useState<Party[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showPartyModal, setShowPartyModal] = useState(false);
    const [viewMode, setViewMode] = useState(false); // For View-Only mode
    const [editId, setEditId] = useState<number | null>(null);

    const [formData, setFormData] = useState({
        billNumber: '',
        partyId: '',
        billDate: new Date().toISOString().split('T')[0],
        status: 'PENDING',
        billType: 'CREDIT', // Default to Credit
        notes: '',
        paidAmount: 0,
        items: [] as PurchaseItem[]
    });

    const [partyFormData, setPartyFormData] = useState({
        name: '',
        type: 'SUPPLIER',
        contactPerson: '',
        phone: '',
        email: '',
        address: '',
        gstNumber: ''
    });

    const [currentItem, setCurrentItem] = useState({
        itemName: '', quantity: '', unit: 'KG', rate: '', amount: 0
    });

    useEffect(() => {
        fetchBills();
        fetchParties();
    }, []);

    useEffect(() => {
        const filtered = bills.filter(bill =>
            bill.billNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            bill.party.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredBills(filtered);
    }, [searchTerm, bills]);

    const fetchBills = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/reception/purchase-bills', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setBills(data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchParties = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/reception/parties', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setParties(data);
        } catch (err) {
            console.error(err);
        }
    };

    const resetForm = () => {
        setFormData({
            billNumber: '', partyId: '', billDate: new Date().toISOString().split('T')[0],
            status: 'PENDING', billType: 'CREDIT', notes: '', paidAmount: 0, items: []
        });
        setEditId(null);
        setViewMode(false);
    };

    const addItem = () => {
        if (!currentItem.itemName || !currentItem.quantity || !currentItem.rate) return;
        const newItem: PurchaseItem = {
            itemName: currentItem.itemName,
            quantity: parseFloat(currentItem.quantity),
            unit: currentItem.unit,
            rate: parseFloat(currentItem.rate),
            amount: parseFloat(currentItem.quantity) * parseFloat(currentItem.rate)
        };
        setFormData({ ...formData, items: [...formData.items, newItem] });
        setCurrentItem({ itemName: '', quantity: '', unit: 'KG', rate: '', amount: 0 });
    };

    const removeItem = (idx: number) => {
        if (viewMode) return;
        const newItems = [...formData.items];
        newItems.splice(idx, 1);
        setFormData({ ...formData, items: newItems });
    };

    const calculateTotal = () => {
        return formData.items.reduce((sum, item) => sum + item.amount, 0);
    };

    const handleSubmit = async () => {
        if (viewMode) {
            setShowModal(false);
            return;
        }

        const payload = {
            ...formData,
            partyId: parseInt(formData.partyId),
            totalAmount: calculateTotal()
        };

        try {
            const url = editId
                ? `http://localhost:5000/api/reception/purchase-bills/${editId}`
                : 'http://localhost:5000/api/reception/purchase-bills';

            const method = editId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                setShowModal(false);
                fetchBills();
                resetForm();
            } else {
                alert('Failed to save bill');
            }
        } catch (err) {
            console.error(err);
            alert('Error saving bill');
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this bill?')) return;
        try {
            const res = await fetch(`http://localhost:5000/api/reception/purchase-bills/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) fetchBills();
            else alert('Failed to delete');
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreateParty = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/reception/parties', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(partyFormData)
            });

            if (res.ok) {
                const newParty = await res.json();
                setParties([...parties, newParty]);
                setFormData({ ...formData, partyId: newParty.id.toString() }); // Auto-select new party
                setShowPartyModal(false);
                setPartyFormData({ name: '', type: 'SUPPLIER', contactPerson: '', phone: '', email: '', address: '', gstNumber: '' });
            } else {
                alert('Failed to create party');
            }
        } catch (err) {
            console.error(err);
            alert('Error creating party');
        }
    };

    const openEdit = (bill: PurchaseBill) => {
        setEditId(bill.id);
        setViewMode(false);
        setFormData({
            billNumber: bill.billNumber,
            partyId: bill.party.id.toString(),
            billDate: new Date(bill.billDate).toISOString().split('T')[0],
            status: bill.status,
            billType: bill.billType,
            notes: bill.notes || '',
            paidAmount: bill.paidAmount || 0,
            items: bill.items.map(i => ({ ...i }))
        });
        setShowModal(true);
    };

    const openView = (bill: PurchaseBill) => {
        setEditId(bill.id);
        setViewMode(true);
        setFormData({
            billNumber: bill.billNumber,
            partyId: bill.party.id.toString(),
            billDate: new Date(bill.billDate).toISOString().split('T')[0],
            status: bill.status,
            billType: bill.billType,
            notes: bill.notes || '',
            paidAmount: bill.paidAmount || 0,
            items: bill.items.map(i => ({ ...i }))
        });
        setShowModal(true);
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Purchase Bills</h2>
                    <p className="text-sm text-slate-500">Manage inventory purchases and expenses</p>
                </div>
                <PermissionGuard permission="MANAGE_INVENTORY" fallback={
                    <span className="text-xs text-rose-500 italic bg-rose-50 px-3 py-1 rounded-full border border-rose-100">
                        Read Only Access
                    </span>
                }>
                    <button
                        onClick={() => { resetForm(); setShowModal(true); }}
                        className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all text-sm font-medium"
                    >
                        <Plus className="w-4 h-4" />
                        New Bill
                    </button>
                </PermissionGuard>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search by bill number or party..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-700"
                    />
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                        <tr>
                            <th className="px-6 py-4">Bill Details</th>
                            <th className="px-6 py-4">Party</th>
                            <th className="px-6 py-4">Amount</th>
                            <th className="px-6 py-4">Type</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredBills.map(bill => (
                            <tr key={bill.id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                                            <FileText className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-800">#{bill.billNumber}</p>
                                            <p className="text-xs text-slate-500">{new Date(bill.billDate).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 font-medium text-slate-700">{bill.party.name}</td>
                                <td className="px-6 py-4 font-bold text-slate-800">रू{bill.totalAmount}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${bill.billType === 'DEBIT' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                                        }`}>
                                        {bill.billType}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${bill.status === 'PAID' ? 'bg-green-50 text-green-700 border-green-200' :
                                        bill.status === 'PARTIAL' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                            bill.status === 'UNPAID' ? 'bg-red-50 text-red-700 border-red-200' :
                                                'bg-slate-50 text-slate-600 border-slate-200'
                                        }`}>
                                        {bill.status} {bill.status === 'PARTIAL' && `(रू${bill.paidAmount})`}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <button
                                            onClick={() => openView(bill)}
                                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            title="View Details"
                                        >
                                            <Eye className="w-4 h-4" />
                                        </button>
                                        <PermissionGuard permission="MANAGE_INVENTORY" fallback={null}>
                                            <button
                                                onClick={() => openEdit(bill)}
                                                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                                                title="Edit"
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(bill.id)}
                                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </PermissionGuard>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Bill Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="text-lg font-bold text-slate-800">
                                {viewMode ? `View Bill #${formData.billNumber}` : (editId ? 'Edit Purchase Bill' : 'New Purchase Bill')}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {/* Bill Header */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <div>
                                    <label className="text-xs font-semibold text-slate-500 uppercase">Bill Number</label>
                                    <input
                                        type="text"
                                        readOnly={viewMode}
                                        className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                                        value={formData.billNumber}
                                        onChange={e => setFormData({ ...formData, billNumber: e.target.value })}
                                    />
                                </div>
                                <div className="relative">
                                    <label className="text-xs font-semibold text-slate-500 uppercase flex justify-between">
                                        Party
                                        {!viewMode && (
                                            <PermissionGuard permission="MANAGE_INVENTORY">
                                                <button
                                                    onClick={() => setShowPartyModal(true)}
                                                    className="text-blue-600 hover:underline flex items-center gap-1"
                                                >
                                                    <Plus className="w-3 h-3" /> New
                                                </button>
                                            </PermissionGuard>
                                        )}
                                    </label>
                                    <select
                                        disabled={viewMode}
                                        className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                                        value={formData.partyId}
                                        onChange={e => setFormData({ ...formData, partyId: e.target.value })}
                                    >
                                        <option value="">Select Party</option>
                                        {parties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-500 uppercase">Date</label>
                                    <input
                                        type="date"
                                        readOnly={viewMode}
                                        className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                                        value={formData.billDate}
                                        onChange={e => setFormData({ ...formData, billDate: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-500 uppercase">Bill Type</label>
                                    <select
                                        disabled={viewMode}
                                        className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                                        value={formData.billType}
                                        onChange={e => setFormData({ ...formData, billType: e.target.value })}
                                    >
                                        <option value="CREDIT">Credit Bill</option>
                                        <option value="DEBIT">Debit Bill</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-500 uppercase">Status</label>
                                    <select
                                        disabled={viewMode}
                                        className="w-full mt-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg"
                                        value={formData.status}
                                        onChange={e => {
                                            const newStatus = e.target.value;
                                            let newPaidAmount = formData.paidAmount;
                                            if (newStatus === 'PAID') newPaidAmount = calculateTotal();
                                            if (newStatus === 'PENDING' || newStatus === 'UNPAID') newPaidAmount = 0;
                                            setFormData({ ...formData, status: newStatus, paidAmount: newPaidAmount });
                                        }}
                                    >
                                        <option value="PENDING">Pending</option>
                                        <option value="PAID">Paid</option>
                                        <option value="UNPAID">Unpaid</option>
                                        <option value="PARTIAL">Partial</option>
                                    </select>
                                </div>
                                {formData.status === 'PARTIAL' && (
                                    <div>
                                        <label className="text-xs font-semibold text-slate-500 uppercase">Paid Amount</label>
                                        <input
                                            type="number"
                                            readOnly={viewMode}
                                            placeholder="Enter amount"
                                            className="w-full mt-1 px-3 py-2 bg-yellow-50 border border-yellow-200 rounded-lg focus:ring-yellow-500"
                                            value={formData.paidAmount}
                                            onChange={e => setFormData({ ...formData, paidAmount: parseFloat(e.target.value) || 0 })}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Items Section */}
                            <div>
                                <h4 className="text-sm font-bold text-slate-800 mb-2">Items</h4>
                                {!viewMode && (
                                    <div className="grid grid-cols-12 gap-2 mb-4 bg-slate-50 p-3 rounded-xl border border-slate-200">
                                        <div className="col-span-4">
                                            <input type="text" placeholder="Item Name" className="w-full px-2 py-1.5 rounded border" value={currentItem.itemName} onChange={e => setCurrentItem({ ...currentItem, itemName: e.target.value })} />
                                        </div>
                                        <div className="col-span-2">
                                            <input type="number" placeholder="Qty" className="w-full px-2 py-1.5 rounded border" value={currentItem.quantity} onChange={e => setCurrentItem({ ...currentItem, quantity: e.target.value })} />
                                        </div>
                                        <div className="col-span-2">
                                            <select className="w-full px-2 py-1.5 rounded border" value={currentItem.unit} onChange={e => setCurrentItem({ ...currentItem, unit: e.target.value })}>
                                                <option value="KG">KG</option>
                                                <option value="LITER">Liter</option>
                                                <option value="PIECE">Pcs</option>
                                            </select>
                                        </div>
                                        <div className="col-span-2">
                                            <input type="number" placeholder="Rate" className="w-full px-2 py-1.5 rounded border" value={currentItem.rate} onChange={e => setCurrentItem({ ...currentItem, rate: e.target.value })} />
                                        </div>
                                        <div className="col-span-2">
                                            <button onClick={addItem} className="w-full py-1.5 bg-slate-800 text-white rounded text-sm font-medium">Add</button>
                                        </div>
                                    </div>
                                )}

                                <table className="w-full text-sm border-collapse">
                                    <thead className="bg-slate-100 text-slate-600">
                                        <tr>
                                            <th className="px-4 py-2 text-left">Item</th>
                                            <th className="px-4 py-2 text-right">Qty</th>
                                            <th className="px-4 py-2 text-center">Unit</th>
                                            <th className="px-4 py-2 text-right">Rate</th>
                                            <th className="px-4 py-2 text-right">Amount</th>
                                            {!viewMode && <th className="px-4 py-2"></th>}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {formData.items.map((item, idx) => (
                                            <tr key={idx}>
                                                <td className="px-4 py-2">{item.itemName}</td>
                                                <td className="px-4 py-2 text-right">{item.quantity}</td>
                                                <td className="px-4 py-2 text-center">{item.unit}</td>
                                                <td className="px-4 py-2 text-right">रू{item.rate}</td>
                                                <td className="px-4 py-2 text-right font-medium">रू{item.amount}</td>
                                                {!viewMode && (
                                                    <td className="px-4 py-2 text-center">
                                                        <button onClick={() => removeItem(idx)} className="text-red-500 hover:text-red-700">
                                                            <X className="w-4 h-4" />
                                                        </button>
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot>
                                        <tr className="bg-slate-50 font-bold text-slate-800 border-t border-slate-200">
                                            <td colSpan={4} className="px-4 py-3 text-right">Total Amount</td>
                                            <td className="px-4 py-3 text-right">रू{calculateTotal()}</td>
                                            {!viewMode && <td></td>}
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>

                        <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
                            <button onClick={() => setShowModal(false)} className="px-5 py-2 rounded-lg text-slate-600 font-medium hover:bg-slate-100">
                                {viewMode ? 'Close' : 'Cancel'}
                            </button>
                            {!viewMode && (
                                <button onClick={handleSubmit} className="px-5 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 shadow-sm">
                                    Save Bill
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )
            }

            {/* Create Party Modal */}
            {
                showPartyModal && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowPartyModal(false)}></div>
                        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                                <h3 className="text-lg font-bold text-slate-800">Add New Party</h3>
                                <button onClick={() => setShowPartyModal(false)} className="text-slate-400 hover:text-slate-600">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Name</label>
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                        value={partyFormData.name}
                                        onChange={e => setPartyFormData({ ...partyFormData, name: e.target.value })}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Type</label>
                                        <select
                                            className="w-full px-3 py-2 border rounded-lg"
                                            value={partyFormData.type}
                                            onChange={e => setPartyFormData({ ...partyFormData, type: e.target.value })}
                                        >
                                            <option value="SUPPLIER">Supplier</option>
                                            <option value="VENDOR">Vendor</option>
                                            <option value="CUSTOMER">Customer</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Contact Person</label>
                                        <input
                                            type="text"
                                            className="w-full px-3 py-2 border rounded-lg"
                                            value={partyFormData.contactPerson}
                                            onChange={e => setPartyFormData({ ...partyFormData, contactPerson: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Phone</label>
                                        <input
                                            type="text"
                                            className="w-full px-3 py-2 border rounded-lg"
                                            value={partyFormData.phone}
                                            onChange={e => setPartyFormData({ ...partyFormData, phone: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email</label>
                                        <input
                                            type="email"
                                            className="w-full px-3 py-2 border rounded-lg"
                                            value={partyFormData.email}
                                            onChange={e => setPartyFormData({ ...partyFormData, email: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Address</label>
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={partyFormData.address}
                                        onChange={e => setPartyFormData({ ...partyFormData, address: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">GST Number</label>
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={partyFormData.gstNumber}
                                        onChange={e => setPartyFormData({ ...partyFormData, gstNumber: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
                                <button onClick={() => setShowPartyModal(false)} className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-200">Cancel</button>
                                <button onClick={handleCreateParty} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Create Party</button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default PurchaseBills;
