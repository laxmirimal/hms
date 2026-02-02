import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Plus, X } from 'lucide-react';

interface Party {
    id: number;
    name: string;
    type: string;
    phone?: string;
    email?: string;
}

interface PurchaseBill {
    id: number;
    billNumber: string;
    party: Party;
    billDate: string;
    totalAmount: number;
    paidAmount: number;
    status: string;
}

interface PurchaseItem {
    itemName: string;
    quantity: number;
    unit: string;
    rate: number;
    amount: number;
}

const Inventory: React.FC = () => {
    const { token } = useAuth();
    const [activeTab, setActiveTab] = useState<'parties' | 'bills'>('parties');
    const [parties, setParties] = useState<Party[]>([]);
    const [bills, setBills] = useState<PurchaseBill[]>([]);
    const [showPartyModal, setShowPartyModal] = useState(false);
    const [showBillModal, setShowBillModal] = useState(false);

    const [newParty, setNewParty] = useState({
        name: '',
        type: 'SUPPLIER',
        contactPerson: '',
        phone: '',
        email: '',
        address: '',
        gstNumber: ''
    });

    const [newBill, setNewBill] = useState({
        billNumber: '',
        partyId: '',
        billDate: '',
        paidAmount: 0,
        status: 'PENDING',
        notes: ''
    });

    const [billItems, setBillItems] = useState<PurchaseItem[]>([
        { itemName: '', quantity: 0, unit: 'KG', rate: 0, amount: 0 }
    ]);

    useEffect(() => {
        fetchParties();
        fetchBills();
    }, []);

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

    const handleCreateParty = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/reception/parties', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(newParty)
            });

            if (res.ok) {
                setShowPartyModal(false);
                setNewParty({ name: '', type: 'SUPPLIER', contactPerson: '', phone: '', email: '', address: '', gstNumber: '' });
                fetchParties();
            } else {
                alert('Failed to create party');
            }
        } catch (err) {
            console.error(err);
            alert('Failed to create party');
        }
    };

    const handleCreateBill = async () => {
        const totalAmount = billItems.reduce((sum, item) => sum + item.amount, 0);

        try {
            const res = await fetch('http://localhost:5000/api/reception/purchase-bills', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    ...newBill,
                    partyId: parseInt(newBill.partyId),
                    totalAmount,
                    items: billItems
                })
            });

            if (res.ok) {
                setShowBillModal(false);
                setNewBill({ billNumber: '', partyId: '', billDate: '', paidAmount: 0, status: 'PENDING', notes: '' });
                setBillItems([{ itemName: '', quantity: 0, unit: 'KG', rate: 0, amount: 0 }]);
                fetchBills();
            } else {
                alert('Failed to create purchase bill');
            }
        } catch (err) {
            console.error(err);
            alert('Failed to create purchase bill');
        }
    };

    const addBillItem = () => {
        setBillItems([...billItems, { itemName: '', quantity: 0, unit: 'KG', rate: 0, amount: 0 }]);
    };

    const removeBillItem = (index: number) => {
        setBillItems(billItems.filter((_, i) => i !== index));
    };

    const updateBillItem = (index: number, field: keyof PurchaseItem, value: any) => {
        const updated = [...billItems];
        updated[index] = { ...updated[index], [field]: value };

        // Auto-calculate amount
        if (field === 'quantity' || field === 'rate') {
            updated[index].amount = updated[index].quantity * updated[index].rate;
        }

        setBillItems(updated);
    };

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6">Inventory Management</h2>

            {/* Tabs */}
            <div className="flex border-b mb-6">
                <button
                    onClick={() => setActiveTab('parties')}
                    className={`px-6 py-3 font-medium ${activeTab === 'parties'
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-gray-500 hover:text-gray-700'
                        }`}
                >
                    Parties/Suppliers
                </button>
                <button
                    onClick={() => setActiveTab('bills')}
                    className={`px-6 py-3 font-medium ${activeTab === 'bills'
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-gray-500 hover:text-gray-700'
                        }`}
                >
                    Purchase Bills
                </button>
            </div>

            {/* Parties Tab */}
            {activeTab === 'parties' && (
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold">Suppliers & Vendors</h3>
                        <button
                            onClick={() => setShowPartyModal(true)}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
                        >
                            <Plus className="h-4 w-4" /> Add Party
                        </button>
                    </div>

                    <div className="bg-white shadow rounded-lg overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {parties.map(party => (
                                    <tr key={party.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{party.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{party.type}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{party.phone || 'N/A'}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{party.email || 'N/A'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Purchase Bills Tab */}
            {activeTab === 'bills' && (
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold">Purchase Bills</h3>
                        <button
                            onClick={() => setShowBillModal(true)}
                            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
                        >
                            <Plus className="h-4 w-4" /> New Bill
                        </button>
                    </div>

                    <div className="bg-white shadow rounded-lg overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bill #</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Party</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Paid</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {bills.map(bill => (
                                    <tr key={bill.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{bill.billNumber}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{bill.party.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(bill.billDate).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">रू{bill.totalAmount}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">रू{bill.paidAmount}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${bill.status === 'PAID' ? 'bg-green-100 text-green-800' :
                                                bill.status === 'PARTIAL' ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-red-100 text-red-800'
                                                }`}>
                                                {bill.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Party Modal */}
            {showPartyModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <h3 className="text-lg font-bold mb-4">Add New Party/Supplier</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Name *</label>
                                <input
                                    type="text"
                                    value={newParty.name}
                                    onChange={(e) => setNewParty({ ...newParty, name: e.target.value })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Type</label>
                                <select
                                    value={newParty.type}
                                    onChange={(e) => setNewParty({ ...newParty, type: e.target.value })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                >
                                    <option value="SUPPLIER">Supplier</option>
                                    <option value="VENDOR">Vendor</option>
                                    <option value="CUSTOMER">Customer</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Contact Person</label>
                                <input
                                    type="text"
                                    value={newParty.contactPerson}
                                    onChange={(e) => setNewParty({ ...newParty, contactPerson: e.target.value })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Phone</label>
                                <input
                                    type="tel"
                                    value={newParty.phone}
                                    onChange={(e) => setNewParty({ ...newParty, phone: e.target.value })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Email</label>
                                <input
                                    type="email"
                                    value={newParty.email}
                                    onChange={(e) => setNewParty({ ...newParty, email: e.target.value })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">GST Number</label>
                                <input
                                    type="text"
                                    value={newParty.gstNumber}
                                    onChange={(e) => setNewParty({ ...newParty, gstNumber: e.target.value })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end space-x-2 mt-6">
                            <button
                                onClick={() => setShowPartyModal(false)}
                                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateParty}
                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                            >
                                Add Party
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Purchase Bill Modal */}
            {showBillModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
                    <div className="bg-white rounded-lg p-6 max-w-3xl w-full my-8">
                        <h3 className="text-lg font-bold mb-4">Create Purchase Bill</h3>

                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Bill Number *</label>
                                    <input
                                        type="text"
                                        value={newBill.billNumber}
                                        onChange={(e) => setNewBill({ ...newBill, billNumber: e.target.value })}
                                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Party *</label>
                                    <select
                                        value={newBill.partyId}
                                        onChange={(e) => setNewBill({ ...newBill, partyId: e.target.value })}
                                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                    >
                                        <option value="">Select Party</option>
                                        {parties.map(party => (
                                            <option key={party.id} value={party.id}>{party.name}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Bill Date *</label>
                                    <input
                                        type="date"
                                        value={newBill.billDate}
                                        onChange={(e) => setNewBill({ ...newBill, billDate: e.target.value })}
                                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Paid Amount</label>
                                    <input
                                        type="number"
                                        value={newBill.paidAmount}
                                        onChange={(e) => setNewBill({ ...newBill, paidAmount: parseFloat(e.target.value) })}
                                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Items</label>
                                <div className="space-y-2">
                                    {billItems.map((item, index) => (
                                        <div key={index} className="grid grid-cols-6 gap-2 items-end">
                                            <input
                                                type="text"
                                                placeholder="Item Name"
                                                value={item.itemName}
                                                onChange={(e) => updateBillItem(index, 'itemName', e.target.value)}
                                                className="col-span-2 px-3 py-2 border border-gray-300 rounded-md text-sm"
                                            />
                                            <input
                                                type="number"
                                                placeholder="Qty"
                                                value={item.quantity}
                                                onChange={(e) => updateBillItem(index, 'quantity', parseFloat(e.target.value))}
                                                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                                            />
                                            <select
                                                value={item.unit}
                                                onChange={(e) => updateBillItem(index, 'unit', e.target.value)}
                                                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                                            >
                                                <option value="KG">KG</option>
                                                <option value="LITER">Liter</option>
                                                <option value="PIECE">Piece</option>
                                                <option value="BOX">Box</option>
                                            </select>
                                            <input
                                                type="number"
                                                placeholder="Rate"
                                                value={item.rate}
                                                onChange={(e) => updateBillItem(index, 'rate', parseFloat(e.target.value))}
                                                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                                            />
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium">रू{item.amount.toFixed(2)}</span>
                                                {billItems.length > 1 && (
                                                    <button
                                                        onClick={() => removeBillItem(index)}
                                                        className="text-red-600 hover:text-red-800"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <button
                                    onClick={addBillItem}
                                    className="mt-2 text-sm text-blue-600 hover:text-blue-800"
                                >
                                    + Add Item
                                </button>
                            </div>

                            <div className="text-right">
                                <span className="text-lg font-bold">
                                    Total: रू{billItems.reduce((sum, item) => sum + item.amount, 0).toFixed(2)}
                                </span>
                            </div>
                        </div>

                        <div className="flex justify-end space-x-2 mt-6">
                            <button
                                onClick={() => setShowBillModal(false)}
                                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateBill}
                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                            >
                                Create Bill
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Inventory;
