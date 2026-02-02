import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Search, Mail, Phone, MapPin, User as UserIcon, History, Edit, Trash2, X, Save, FileText } from 'lucide-react';
import { toast } from 'react-hot-toast';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface GuestDocument {
    id: number;
    type: string;
    url: string;
    documentImage?: string;
}

interface Guest {
    id: number;
    name: string;
    email: string;
    phone: string;
    address?: string;
    idType?: string;
    idNumber?: string;
    documents?: GuestDocument[];
    bookings?: any[];
}

interface Booking {
    id: number;
    room: { number: string; roomType: { name: string } };
    checkIn: string;
    expectedCheckOut: string;
    status: string;
    totalAmount: number;
}

const Guests: React.FC = () => {
    const { token } = useAuth();
    const [guests, setGuests] = useState<Guest[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
    const [guestHistory, setGuestHistory] = useState<Booking[]>([]);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
    const profileRef = React.useRef<HTMLDivElement>(null);

    // Edit Form State
    const [editForm, setEditForm] = useState<Partial<Guest>>({});

    useEffect(() => {
        fetchGuests();
    }, []);

    const handleDownloadPDF = async (guest: Guest) => {
        setIsGeneratingPDF(true);
        const loadingToast = toast.loading(`Fetching full profile for ${guest.name}...`);

        try {
            // Fetch full guest details including bookings
            const res = await fetch(`http://localhost:5000/api/guests/${guest.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const fullGuest = await res.json();
            setSelectedGuest(fullGuest);

            toast.loading(`Generating PDF...`, { id: loadingToast });

            // Give extra time for images and state to stabilize
            await new Promise(resolve => setTimeout(resolve, 1200));

            if (!profileRef.current) {
                throw new Error('PDF Template not found in DOM');
            }

            const element = profileRef.current;
            const canvas = await html2canvas(element, {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                logging: false,
                backgroundColor: '#ffffff'
            });

            const imgData = canvas.toDataURL('image/jpeg', 0.8);
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Guest-Profile-${guest.name.replace(/\s+/g, '-')}.pdf`);

            toast.dismiss(loadingToast);
            toast.success('PDF Generated successfully');
        } catch (err: any) {
            console.error('PDF Generation Error:', err);
            toast.dismiss(loadingToast);
            toast.error(`Failed to generate PDF: ${err.message || 'Unknown error'}`);
        } finally {
            setIsGeneratingPDF(false);
        }
    };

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
                    <h2 className="text-2xl font-bold text-slate-800">Guests Directory</h2>
                    <p className="text-sm text-slate-500">Manage guest profiles and view history</p>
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
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 to-indigo-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></div>

                        <div className="flex items-start justify-between mb-4">
                            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold text-lg group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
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

                        <div className="mt-6 pt-4 border-t border-slate-50 flex gap-2">
                            <button
                                onClick={() => handleViewHistory(guest)}
                                className="flex-[2] py-2.5 flex items-center justify-center gap-2 text-sm font-medium bg-slate-50 text-slate-600 rounded-xl hover:bg-slate-100 transition-colors"
                            >
                                <History className="w-4 h-4" /> History
                            </button>
                            <button
                                onClick={() => handleDownloadPDF(guest)}
                                disabled={isGeneratingPDF}
                                className={`flex-1 py-2.5 flex items-center justify-center gap-2 text-sm font-medium rounded-xl transition-colors ${isGeneratingPDF ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}
                                title="Download Profile PDF"
                            >
                                <FileText className="w-4 h-4" /> {isGeneratingPDF ? '...' : 'PDF'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Hidden Printable Profile Template */}
            <div style={{ position: 'fixed', left: '-5000px', top: 0, zIndex: -100, opacity: 0, pointerEvents: 'none' }}>
                <div ref={profileRef} id="printable-guest-profile" className="p-12" style={{ width: '210mm', minHeight: '297mm', color: '#1e293b', backgroundColor: '#ffffff', colorScheme: 'light' }}>
                    <div className="flex justify-between items-start border-b-4 pb-8 mb-10" style={{ borderColor: '#0f172a' }}>
                        <div>
                            <h1 className="text-4xl font-black uppercase tracking-tighter mb-2" style={{ color: '#0f172a' }}>Guest Profile</h1>
                            <p className="font-bold uppercase tracking-widest text-sm" style={{ color: '#64748b' }}>Hotel Narvada INN - Official Record</p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-bold uppercase" style={{ color: '#94a3b8' }}>Exported On</p>
                            <p className="font-black" style={{ color: '#0f172a' }}>{new Date().toLocaleDateString()}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-12 mb-12">
                        <div className="space-y-6">
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] mb-4 pb-2 border-b" style={{ color: '#2563eb', borderColor: '#dbeafe' }}>Personal Information</h3>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-[10px] font-black uppercase mb-1" style={{ color: '#94a3b8' }}>Full Name</p>
                                    <p className="text-xl font-bold" style={{ color: '#0f172a' }}>{selectedGuest?.name}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-[10px] font-black uppercase mb-1" style={{ color: '#94a3b8' }}>Phone Number</p>
                                        <p className="font-bold" style={{ color: '#1e293b' }}>{selectedGuest?.phone}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase mb-1" style={{ color: '#94a3b8' }}>Email Address</p>
                                        <p className="font-bold" style={{ color: '#1e293b' }}>{selectedGuest?.email || 'N/A'}</p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black uppercase mb-1" style={{ color: '#94a3b8' }}>Permanent Address</p>
                                    <p className="font-bold" style={{ color: '#1e293b' }}>{selectedGuest?.address || 'Not Provided'}</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] mb-4 pb-2 border-b" style={{ color: '#2563eb', borderColor: '#dbeafe' }}>Identity Verification</h3>
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-[10px] font-black uppercase mb-1" style={{ color: '#94a3b8' }}>ID Type</p>
                                        <p className="font-bold uppercase" style={{ color: '#1e293b' }}>{selectedGuest?.idType?.replace('_', ' ') || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black uppercase mb-1" style={{ color: '#94a3b8' }}>ID Number</p>
                                        <p className="font-bold" style={{ color: '#1e293b' }}>{selectedGuest?.idNumber || 'N/A'}</p>
                                    </div>
                                </div>

                                {selectedGuest?.documents && selectedGuest.documents.length > 0 && (
                                    <div className="mt-4">
                                        <p className="text-[10px] font-black uppercase mb-2" style={{ color: '#94a3b8' }}>Document Image</p>
                                        <div className="border-4 rounded-2xl overflow-hidden" style={{ borderColor: '#f1f5f9', backgroundColor: '#f8fafc' }}>
                                            {selectedGuest.documents[0].documentImage || selectedGuest.documents[0].url ? (
                                                <img
                                                    src={selectedGuest.documents[0].documentImage || `http://localhost:5000/${selectedGuest.documents[0].url}`}
                                                    alt="Identity Document"
                                                    className="w-full h-48 object-contain"
                                                    crossOrigin="anonymous"
                                                />
                                            ) : (
                                                <div className="h-48 flex items-center justify-center" style={{ color: '#cbd5e1' }}>
                                                    <FileText size={48} />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="mb-12">
                        <h3 className="text-xs font-black uppercase tracking-[0.2em] mb-4 pb-2 border-b" style={{ color: '#2563eb', borderColor: '#dbeafe' }}>Booking History Summary</h3>
                        {selectedGuest?.bookings && selectedGuest.bookings.length > 0 ? (
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b font-black uppercase text-[10px]" style={{ borderColor: '#f1f5f9', color: '#94a3b8' }}>
                                        <th className="py-3 px-2">Room Details</th>
                                        <th className="py-3 px-2 text-center">Dates</th>
                                        <th className="py-3 px-2 text-center">Status</th>
                                        <th className="py-3 px-2 text-right">Bill Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y" style={{ borderColor: '#f8fafc' }}>
                                    {(selectedGuest as any).bookings.map((booking: any) => (
                                        <tr key={booking.id}>
                                            <td className="py-3 px-2 font-bold" style={{ color: '#1e293b' }}>
                                                {booking.room ? `Room ${booking.room.number} (${booking.room.roomType?.name || booking.room.type})` : 'N/A'}
                                            </td>
                                            <td className="py-3 px-2 text-center" style={{ color: '#475569' }}>
                                                {new Date(booking.checkIn).toLocaleDateString()} - {new Date(booking.expectedCheckOut).toLocaleDateString()}
                                            </td>
                                            <td className="py-3 px-2 text-center">
                                                <span className="font-bold text-[10px] uppercase" style={{ color: '#64748b' }}>{booking.status}</span>
                                            </td>
                                            <td className="py-3 px-2 text-right font-black" style={{ color: '#0f172a' }}>
                                                रू{booking.totalAmount}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <p className="text-sm italic" style={{ color: '#94a3b8' }}>No booking records found for this guest.</p>
                        )}
                    </div>

                    <div className="mt-auto pt-10 border-t flex justify-between items-center" style={{ borderTopColor: '#f1f5f9', opacity: 0.5 }}>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest mb-1" style={{ color: '#94a3b8' }}>Office Signature</p>
                            <div className="h-10 w-48 border-b-2" style={{ borderBottomColor: '#e2e8f0' }}></div>
                        </div>
                        <div className="text-right">
                            <p className="text-[8px] font-medium uppercase tracking-widest" style={{ color: '#94a3b8' }}>Hotel Narvada INN Management System</p>
                            <p className="text-[8px] capitalize" style={{ color: '#94a3b8' }}>Guest ID: #{selectedGuest?.id}</p>
                        </div>
                    </div>
                </div>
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
                            <h3 className="font-bold text-lg text-slate-800">Edit Guest Profile</h3>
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
                            <button onClick={handleUpdateGuest} className="px-4 py-2 text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-2">
                                <Save className="w-4 h-4" /> Save Changes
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
                                <h3 className="font-bold text-lg text-slate-800">Booking History</h3>
                                <p className="text-xs text-slate-500">{selectedGuest.name}</p>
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
                                    <History className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                                    No booking history found for this guest.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Guests;
