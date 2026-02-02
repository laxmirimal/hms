import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Package, FileText } from 'lucide-react';

interface Party {
    id: number;
    name: string;
    type: string;
    contactPerson: string;
    phone: string;
    email: string;
    gstNumber: string;
}

interface PurchaseBill {
    id: number;
    billNumber: string;
    party: Party;
    billDate: string;
    totalAmount: number;
    paidAmount: number;
    status: string;
    items: any[];
}

const InventoryOverview: React.FC = () => {
    const { token } = useAuth();
    const [activeTab, setActiveTab] = useState<'parties' | 'bills'>('parties');
    const [parties, setParties] = useState<Party[]>([]);
    const [bills, setBills] = useState<PurchaseBill[]>([]);
    const [selectedParty, setSelectedParty] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);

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
        } finally {
            setLoading(false);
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

    const getPartyBills = (partyId: number) => {
        return bills.filter(bill => bill.party.id === partyId);
    };

    const getPartyStats = (partyId: number) => {
        const partyBills = getPartyBills(partyId);
        const total = partyBills.reduce((sum, bill) => sum + bill.totalAmount, 0);
        const paid = partyBills.reduce((sum, bill) => sum + bill.paidAmount, 0);
        const due = total - paid;
        const paidCount = partyBills.filter(b => b.status === 'PAID').length;
        const pendingCount = partyBills.filter(b => b.status === 'PENDING').length;

        return { total, paid, due, paidCount, pendingCount, totalBills: partyBills.length };
    };

    const filteredBills = selectedParty
        ? bills.filter(bill => bill.party.id === selectedParty)
        : bills;

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6">Inventory & Supplier Oversight</h2>

            {/* Tabs */}
            <div className="flex gap-4 mb-6 border-b">
                <button
                    onClick={() => setActiveTab('parties')}
                    className={`px-4 py-2 font-medium ${activeTab === 'parties'
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-gray-600'
                        }`}
                >
                    <Package className="h-4 w-4 inline mr-2" />
                    Parties / Suppliers
                </button>
                <button
                    onClick={() => setActiveTab('bills')}
                    className={`px-4 py-2 font-medium ${activeTab === 'bills'
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-gray-600'
                        }`}
                >
                    <FileText className="h-4 w-4 inline mr-2" />
                    Purchase Bills
                </button>
            </div>

            {/* Parties Tab */}
            {activeTab === 'parties' && (
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Party Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Bills</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Amount</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due Amount</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {parties.map(party => {
                                const stats = getPartyStats(party.id);
                                return (
                                    <tr key={party.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{party.name}</div>
                                            <div className="text-sm text-gray-500">{party.gstNumber}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {party.type}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{party.contactPerson}</div>
                                            <div className="text-sm text-gray-500">{party.phone}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {stats.totalBills}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            रू{stats.total.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-orange-600">
                                            रू{stats.due.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-xs">
                                                <span className="text-green-600">{stats.paidCount} Paid</span>
                                                {' / '}
                                                <span className="text-orange-600">{stats.pendingCount} Pending</span>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Purchase Bills Tab */}
            {activeTab === 'bills' && (
                <div>
                    {/* Party Filter */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Party</label>
                        <select
                            value={selectedParty || ''}
                            onChange={(e) => setSelectedParty(e.target.value ? parseInt(e.target.value) : null)}
                            className="px-4 py-2 border border-gray-300 rounded"
                        >
                            <option value="">All Parties</option>
                            {parties.map(party => (
                                <option key={party.id} value={party.id}>{party.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="bg-white shadow rounded-lg overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bill No.</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Party</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Paid</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Due</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredBills.map(bill => (
                                    <tr key={bill.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {bill.billNumber}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {bill.party.name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(bill.billDate).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            रू{bill.totalAmount.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600">
                                            रू{bill.paidAmount.toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-orange-600">
                                            रू{(bill.totalAmount - bill.paidAmount).toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${bill.status === 'PAID' ? 'bg-green-100 text-green-800' :
                                                bill.status === 'PENDING' ? 'bg-orange-100 text-orange-800' :
                                                    'bg-blue-100 text-blue-800'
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
        </div>
    );
};

export default InventoryOverview;
