import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
    Plus, Search, Users, Phone, Mail, MapPin,
    Building2, X
} from 'lucide-react';
import PermissionGuard from '../../components/PermissionGuard';

interface Party {
    id: number;
    name: string;
    type: string;
    contactPerson: string;
    phone: string;
    email: string;
    address: string;
    gstNumber: string;
}

const Parties: React.FC = () => {
    const { token } = useAuth();
    const [parties, setParties] = useState<Party[]>([]);
    const [filteredParties, setFilteredParties] = useState<Party[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        type: 'SUPPLIER',
        contactPerson: '',
        phone: '',
        email: '',
        address: '',
        gstNumber: ''
    });

    useEffect(() => {
        fetchParties();
    }, []);

    useEffect(() => {
        const lowerSearch = searchTerm.toLowerCase();
        const filtered = parties.filter(p =>
            p.name.toLowerCase().includes(lowerSearch) ||
            p.contactPerson.toLowerCase().includes(lowerSearch) ||
            p.phone.includes(lowerSearch)
        );
        setFilteredParties(filtered);
    }, [searchTerm, parties]);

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

    const handleCreateParty = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/reception/parties', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                fetchParties();
                setShowModal(false);
                setFormData({ name: '', type: 'SUPPLIER', contactPerson: '', phone: '', email: '', address: '', gstNumber: '' });
            } else {
                alert('Failed to create party');
            }
        } catch (err) {
            console.error(err);
            alert('Error creating party');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Parties & Suppliers</h2>
                    <p className="text-sm text-slate-500">Manage vendors, suppliers, and corporate customers</p>
                </div>
                <PermissionGuard permission="MANAGE_INVENTORY" fallback={
                    <span className="text-xs text-rose-500 italic bg-rose-50 px-3 py-1 rounded-full border border-rose-100">
                        View Only
                    </span>
                }>
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all text-sm font-medium"
                    >
                        <Plus className="w-4 h-4" />
                        Add New Party
                    </button>
                </PermissionGuard>
            </div>

            {/* Search */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search parties by name, contact person, or phone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-slate-700"
                    />
                </div>
            </div>

            {/* Grid of Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredParties.map((party) => (
                    <div key={party.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow relative group">
                        <div className="flex items-start justify-between mb-4">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-600 font-bold text-xl">
                                {party.name[0]}
                            </div>
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${party.type === 'SUPPLIER' ? 'bg-purple-50 text-purple-600 border-purple-100' :
                                party.type === 'VENDOR' ? 'bg-orange-50 text-orange-600 border-orange-100' :
                                    'bg-blue-50 text-blue-600 border-blue-100'
                                }`}>
                                {party.type}
                            </span>
                        </div>

                        <h3 className="font-bold text-lg text-slate-800 mb-1">{party.name}</h3>
                        <p className="text-sm text-slate-500 mb-4 flex items-center gap-1">
                            <Users className="w-3 h-3" /> {party.contactPerson}
                        </p>

                        <div className="space-y-2 text-sm text-slate-600">
                            <div className="flex items-center gap-3">
                                <Phone className="w-4 h-4 text-slate-400" />
                                <span>{party.phone}</span>
                            </div>
                            {party.email && (
                                <div className="flex items-center gap-3">
                                    <Mail className="w-4 h-4 text-slate-400" />
                                    <span className="truncate">{party.email}</span>
                                </div>
                            )}
                            {party.address && (
                                <div className="flex items-center gap-3">
                                    <MapPin className="w-4 h-4 text-slate-400" />
                                    <span className="truncate">{party.address}</span>
                                </div>
                            )}
                            {party.gstNumber && (
                                <div className="flex items-center gap-3">
                                    <Building2 className="w-4 h-4 text-slate-400" />
                                    <span className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded text-slate-500">GST: {party.gstNumber}</span>
                                </div>
                            )}
                        </div>

                        {/* Actions (Mocked for now, can add edit later) */}
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            {/* Add Edit/Delete buttons here later if needed */}
                        </div>
                    </div>
                ))}
            </div>

            {/* Create Party Modal */}
            {showModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="text-lg font-bold text-slate-800">Add New Party</h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Name</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Type</label>
                                    <select
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={formData.type}
                                        onChange={e => setFormData({ ...formData, type: e.target.value })}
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
                                        value={formData.contactPerson}
                                        onChange={e => setFormData({ ...formData, contactPerson: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Phone</label>
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={formData.phone}
                                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email</label>
                                    <input
                                        type="email"
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={formData.email}
                                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Address</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    value={formData.address}
                                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">GST Number</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    value={formData.gstNumber}
                                    onChange={e => setFormData({ ...formData, gstNumber: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
                            <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-200">Cancel</button>
                            <button onClick={handleCreateParty} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm">Create Party</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Parties;
