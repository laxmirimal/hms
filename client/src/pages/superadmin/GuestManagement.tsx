import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Search, Mail, Phone, MapPin, User as UserIcon, History, Edit, Trash2, X, Save, ShieldAlert } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface Guest {
    id: number;
    name: string;
    email: string;
    phone: string;
    address?: string;
    idType?: string;
    idNumber?: string;
}

interface Booking {
    id: number;
    room: { number: string; type: string };
    checkIn: string;
    expectedCheckOut: string;
    status: string;
    totalAmount: number;
}

const GuestManagement: React.FC = () => {
    const { token } = useAuth();
    const [guests, setGuests] = useState<Guest[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
    const [guestHistory, setGuestHistory] = useState<Booking[]>([]);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);

    // Edit Form State
    const [editForm, setEditForm] = useState<Partial<Guest>>({});

    useEffect(() => {
        fetchGuests();
    }, []);

    const fetchGuests = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/guests', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setGuests(data);
        } catch (err) {
            console.error(err);
            toast.error('Failed to load guests');
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (guest: Guest) => {
        setSelectedGuest(guest);
        setEditForm(guest);
        setIsEditModalOpen(true);
    };

    const handleDeleteClick = async (guestId: number) => {
        if (!window.confirm('Are you sure you want to delete this guest? This action cannot be undone.')) return;

        try {
            const res = await fetch(`http://localhost:5000/api/guests/${guestId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                toast.success('Guest deleted successfully');
                fetchGuests();
            } else {
                const err = await res.json();
                toast.error(err.message || 'Failed to delete guest');
            }
        } catch (err) {
            console.error(err);
            toast.error('Error deleting guest');
        }
    };

    const handleUpdateGuest = async () => {
        if (!selectedGuest) return;
        try {
            // Sanitize payload: Remove immutable or relation fields
            const { id, documents, bookings, createdAt, updatedAt, ...updateData } = editForm as any;

            const res = await fetch(`http://localhost:5000/api/guests/${selectedGuest.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(updateData)
            });

            if (res.ok) {
                toast.success('Guest updated successfully');
                setIsEditModalOpen(false);
                fetchGuests();
            } else {
                const errorData = await res.json();
                console.error('Update Guest failed:', errorData);
                toast.error(errorData.message || 'Failed to update guest');
            }
        } catch (err) {
            console.error(err);
            toast.error('Error updating guest');
        }
    };

    const handleViewHistory = async (guest: Guest) => {
        setSelectedGuest(guest);
        setIsHistoryModalOpen(true);
        setIsLoadingHistory(true);
        try {
            const res = await fetch(`http://localhost:5000/api/guests/${guest.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setGuestHistory(data.bookings || []);
        } catch (err) {
            console.error(err);
            toast.error('Failed to load history');
        } finally {
            setIsLoadingHistory(false);
        }
    };

    const filteredGuests = guests.filter(guest =>
        guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        guest.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        guest.phone.includes(searchTerm)
    );

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <ShieldAlert className="text-red-500 w-6 h-6" /> Guest Management
                    </h2>
                    <p className="text-sm text-slate-500">Super Admin access to modify or delete guest records</p>
                </div>
            </div>

            {/* Search Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search guests by name, email, or phone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-700"
                    />
                </div>
            </div>

            {/* Guests Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredGuests.map(guest => (
                    <div key={guest.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all group relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-400 to-orange-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></div>

                        <div className="flex items-start justify-between mb-4">
                            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-lg group-hover:bg-red-50 group-hover:text-red-600 transition-colors">
                                {guest.name.charAt(0)}
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleEditClick(guest)}
                                    className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                    title="Edit Profile"
                                >
                                    <Edit className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => handleDeleteClick(guest.id)}
                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Delete Profile"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <h3 className="text-lg font-bold text-slate-800 mb-1">{guest.name}</h3>
                        <p className="text-xs text-slate-400 mb-4 px-2 py-0.5 bg-slate-50 inline-block rounded">ID: #{guest.id}</p>

                        <div className="space-y-3">
                            <div className="flex items-center gap-3 text-sm text-slate-600">
                                <Mail className="w-4 h-4 text-slate-400" />
                                <span className="truncate">{guest.email}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-slate-600">
                                <Phone className="w-4 h-4 text-slate-400" />
                                <span>{guest.phone}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-slate-600">
                                <MapPin className="w-4 h-4 text-slate-400" />
                                <span className="truncate">{guest.address || 'No address provided'}</span>
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-slate-50">
                            <button
                                onClick={() => handleViewHistory(guest)}
                                className="w-full py-2.5 flex items-center justify-center gap-2 text-sm font-medium bg-slate-50 text-slate-600 rounded-xl hover:bg-slate-100 transition-colors"
                            >
                                <History className="w-4 h-4" /> View Full History
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredGuests.length === 0 && (
                <div className="text-center py-12">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <UserIcon className="w-8 h-8 text-slate-400" />
                    </div>
                    <h3 className="text-lg font-medium text-slate-900">No guests found</h3>
                    <p className="text-slate-500">Try adjusting your search terms</p>
                </div>
            )}

            {/* Edit Modal */}
            {isEditModalOpen && selectedGuest && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsEditModalOpen(false)}></div>
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-lg text-slate-800 uppercase tracking-tighter">Super Admin Edit</h3>
                            <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                    value={editForm.name || ''}
                                    onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Phone</label>
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                        value={editForm.phone || ''}
                                        onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email</label>
                                    <input
                                        type="email"
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                        value={editForm.email || ''}
                                        onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Address</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                    value={editForm.address || ''}
                                    onChange={e => setEditForm({ ...editForm, address: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">ID Type</label>
                                    <select
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none bg-white"
                                        value={editForm.idType || 'CITIZENSHIP'}
                                        onChange={e => setEditForm({ ...editForm, idType: e.target.value })}
                                    >
                                        <option value="CITIZENSHIP">Citizenship</option>
                                        <option value="DRIVING_LICENSE">Driving License</option>
                                        <option value="PASSPORT">Passport</option>
                                        <option value="ID_CARD">National ID</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">ID Number</label>
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
                                        value={editForm.idNumber || ''}
                                        onChange={e => setEditForm({ ...editForm, idNumber: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                            <button onClick={() => setIsEditModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
                            <button onClick={handleUpdateGuest} className="px-4 py-2 text-sm font-medium bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors flex items-center gap-2 shadow-lg shadow-red-100">
                                <Save className="w-4 h-4" /> Override & Save
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* History Modal */}
            {isHistoryModalOpen && selectedGuest && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsHistoryModalOpen(false)}></div>
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <div>
                                <h3 className="font-bold text-lg text-slate-800">Complete Historical Records</h3>
                                <p className="text-xs text-slate-500">Reviewing audit-locked history for {selectedGuest.name}</p>
                            </div>
                            <button onClick={() => setIsHistoryModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-0">
                            {isLoadingHistory ? (
                                <div className="flex justify-center items-center h-32">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                </div>
                            ) : guestHistory.length > 0 ? (
                                <table className="w-full text-sm text-left">
                                    <thead className="text-xs text-slate-500 uppercase bg-slate-50 sticky top-0">
                                        <tr>
                                            <th className="px-6 py-3">Room</th>
                                            <th className="px-6 py-3">Check In</th>
                                            <th className="px-6 py-3">Check Out</th>
                                            <th className="px-6 py-3">Status</th>
                                            <th className="px-6 py-3 text-right">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {guestHistory.map(booking => (
                                            <tr key={booking.id} className="hover:bg-slate-50">
                                                <td className="px-6 py-4 font-medium text-slate-800">
                                                    {booking.room ? `Room ${booking.room.number} (${booking.room.type})` : 'N/A'}
                                                </td>
                                                <td className="px-6 py-4 text-slate-600">
                                                    {new Date(booking.checkIn).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 text-slate-600">
                                                    {new Date(booking.expectedCheckOut).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-bold uppercase
                                                        ${booking.status === 'CHECKED_IN' ? 'bg-green-100 text-green-700' :
                                                            booking.status === 'CHECKED_OUT' ? 'bg-gray-100 text-gray-600' :
                                                                'bg-blue-100 text-blue-700'}`}>
                                                        {booking.status.replace('_', ' ')}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right font-medium text-slate-800">
                                                    रू{booking.totalAmount}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="text-center py-12 text-slate-500">
                                    <ShieldAlert className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                                    No booking records found for this guest.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GuestManagement;
