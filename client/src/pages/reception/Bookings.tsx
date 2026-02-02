import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
    User, DoorOpen, DoorClosed, Clock, Plus, Search,
    Calendar, CreditCard, ChevronDown, FileText, Eye,
    CheckCircle, RotateCcw
} from 'lucide-react';
import { useLocation } from 'react-router-dom';
import DocumentUpload from '../../components/DocumentUpload';

interface Booking {
    id: number;
    guest: { id: number; name: string; email: string };
    room: { id: number; number: string; roomType: { name: string }; tariff: number };
    checkIn: string;
    expectedCheckOut: string;
    status: string;
    totalAmount: number;
    advanceAmount: number;
    lateCheckoutFee: number;
}

interface Room {
    id: number;
    number: string;
    roomType: { name: string };
    tariff: number;
    status: string;
    isBlocked: boolean;
}

const Bookings: React.FC = () => {
    const { token } = useAuth();
    const location = useLocation();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [rooms, setRooms] = useState<Room[]>([]);
    const [filteredBookings, setFilteredBookings] = useState<Booking[]>([]);
    const [showNewBookingModal, setShowNewBookingModal] = useState(false);
    const [showCheckoutModal, setShowCheckoutModal] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
    const [loading, setLoading] = useState(true);
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');

    const [newBooking, setNewBooking] = useState({
        guestName: '',
        guestEmail: '',
        guestPhone: '',
        guestAddress: '',
        documentImage: '',
        documentType: 'CITIZENSHIP',
        documentNumber: '',
        roomId: '',
        checkIn: '',
        expectedCheckOut: '',
        totalAmount: 0,
        advanceAmount: 0
    });

    // Guest Search State
    const [guestSearchTerm, setGuestSearchTerm] = useState('');
    const [guestSearchResults, setGuestSearchResults] = useState<any[]>([]);
    const [selectedGuestId, setSelectedGuestId] = useState<number | null>(null);
    const [showResults, setShowResults] = useState(false);

    const [checkoutData, setCheckoutData] = useState({
        paymentMethod: 'CASH',
        lateCheckoutFee: 0
    });

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        filterBookings();
    }, [bookings, filterStatus, searchTerm]);

    // Handle Quick Check-in from Rooms page
    useEffect(() => {
        if (location.state && location.state.action === 'new' && location.state.roomId && rooms.length > 0) {
            const room = rooms.find(r => r.id === location.state.roomId);
            if (room) {
                setNewBooking(prev => ({
                    ...prev,
                    roomId: room.id.toString(),
                    totalAmount: room.tariff
                }));
                setShowNewBookingModal(true);
                // Auto-populate tariff when room is selected
                const roomValue = rooms.find(r => r.id === parseInt(newBooking.roomId));
                if (roomValue && newBooking.totalAmount === 0) {
                    setNewBooking(prev => ({ ...prev, totalAmount: roomValue.tariff }));
                }
                // Clear state to avoid reopening on refresh (optional, depends on router)
                window.history.replaceState({}, document.title);
            }
        }
    }, [location.state, rooms, newBooking.roomId]);

    const fetchData = async () => {
        setLoading(true);
        await Promise.all([fetchBookings(), fetchRooms()]);
        setLoading(false);
    };

    const fetchBookings = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/reception/bookings', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setBookings(data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchRooms = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/rooms?status=AVAILABLE', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setRooms(data.filter((r: Room) => !r.isBlocked));
        } catch (err) {
            console.error(err);
        }
    };

    const filterBookings = () => {
        let result = bookings;
        if (filterStatus !== 'ALL') {
            result = result.filter(b => b.status === filterStatus);
        }
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(b =>
                b.guest.name.toLowerCase().includes(term) ||
                b.room.number.includes(term)
            );
        }
        setFilteredBookings(result);
    };

    const handleGuestSearch = async (query: string) => {
        setGuestSearchTerm(query);
        if (query.length < 2) {
            setGuestSearchResults([]);
            setShowResults(false);
            return;
        }

        try {
            const res = await fetch(`http://localhost:5000/api/guests/search?query=${query}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setGuestSearchResults(data);
            setShowResults(true);
        } catch (err) {
            console.error('Guest search error:', err);
        }
    };

    const selectGuest = (guest: any) => {
        // Find document if it exists
        const doc = guest.documents && guest.documents.length > 0
            ? guest.documents.find((d: any) => d.type === guest.idType) || guest.documents[0]
            : null;

        setNewBooking({
            ...newBooking,
            guestName: guest.name,
            guestEmail: guest.email || '',
            guestPhone: guest.phone || '',
            guestAddress: guest.address || '',
            documentNumber: guest.idNumber || '',
            documentType: guest.idType || 'CITIZENSHIP',
            documentImage: doc ? doc.documentImage || '' : ''
        });
        setSelectedGuestId(guest.id);
        setShowResults(false);
        setGuestSearchTerm('');
    };

    const handleCreateBooking = async () => {
        // Validation
        if (!newBooking.roomId || !newBooking.checkIn || !newBooking.expectedCheckOut) {
            alert('Please select a room, check-in date, and check-out date.');
            return;
        }
        if (!newBooking.guestName || !newBooking.guestPhone || !newBooking.documentNumber) {
            alert('Please enter guest name, phone number, and document number.');
            return;
        }

        try {
            let guestId = selectedGuestId;

            // Only create new guest if none selected
            if (!guestId) {
                const guestRes = await fetch('http://localhost:5000/api/guests', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify({
                        name: newBooking.guestName,
                        email: newBooking.guestEmail,
                        phone: newBooking.guestPhone,
                        address: newBooking.guestAddress,
                        idNumber: newBooking.documentNumber,
                        idType: newBooking.documentType,
                        documentImage: newBooking.documentImage,
                        documentType: newBooking.documentType
                    })
                });

                if (guestRes.ok) {
                    const guest = await guestRes.json();
                    guestId = guest.id;
                } else {
                    const err = await guestRes.json();
                    alert('Failed to create guest: ' + (err.error || 'Unknown error'));
                    return;
                }
            }

            const res = await fetch('http://localhost:5000/api/reception/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    guestId,
                    roomId: parseInt(newBooking.roomId),
                    checkIn: newBooking.checkIn,
                    expectedCheckOut: newBooking.expectedCheckOut,
                    totalAmount: newBooking.totalAmount || 0,
                    advanceAmount: newBooking.advanceAmount || 0
                })
            });

            if (res.ok) {
                setShowNewBookingModal(false);
                resetBookingForm();
                fetchBookings();
                fetchRooms();
                alert('Booking created successfully!');
            } else {
                const err = await res.json();
                alert('Failed to create booking: ' + (err.error || 'Unknown error'));
            }
        } catch (err) {
            console.error(err);
            alert('Failed to create booking. Server might be down.');
        }
    };

    const resetBookingForm = () => {
        setNewBooking({
            guestName: '', guestEmail: '', guestPhone: '', guestAddress: '',
            documentImage: '', documentType: 'CITIZENSHIP', documentNumber: '', roomId: '',
            checkIn: '', expectedCheckOut: '', totalAmount: 0, advanceAmount: 0
        });
        setSelectedGuestId(null);
        setGuestSearchTerm('');
        setGuestSearchResults([]);
    };

    const handleCheckIn = async (id: number) => {
        try {
            await fetch(`http://localhost:5000/api/reception/bookings/${id}/check-in`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchBookings();
        } catch (err) {
            alert('Failed to check-in');
        }
    };

    const openCheckoutModal = (booking: Booking) => {
        setSelectedBooking(booking);
        const now = new Date();
        const checkOutHour = now.getHours();
        let lateFee = 0;
        if (checkOutHour > 12 || (checkOutHour === 12 && now.getMinutes() > 0)) {
            lateFee = booking.room.tariff || 0;
        }
        setCheckoutData({ paymentMethod: 'CASH', lateCheckoutFee: lateFee });
        setShowCheckoutModal(true);
    };

    const handleCheckOut = async () => {
        if (!selectedBooking) return;
        try {
            await fetch(`http://localhost:5000/api/reception/bookings/${selectedBooking.id}/check-out`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    lateCheckoutFee: checkoutData.lateCheckoutFee,
                    paymentMethod: checkoutData.paymentMethod
                })
            });
            setShowCheckoutModal(false);
            setSelectedBooking(null);
            fetchBookings();
        } catch (err) {
            alert('Failed to check-out');
        }
    };

    const handleDocumentCapture = (base64: string, type: string) => {
        setNewBooking({ ...newBooking, documentImage: base64, documentType: type });
    };

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Bookings Management</h2>
                    <p className="text-sm text-slate-500">View and manage guest reservations</p>
                </div>
                <button
                    onClick={() => setShowNewBookingModal(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all active:scale-95 text-sm font-medium"
                >
                    <Plus className="w-4 h-4" />
                    New Booking
                </button>
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex items-center bg-slate-100 rounded-lg px-3 py-2 w-full md:w-80">
                    <Search className="w-5 h-5 text-slate-400 mr-2" />
                    <input
                        type="text"
                        placeholder="Search guest or room..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-transparent border-none outline-none text-sm w-full placeholder-slate-400 text-slate-700"
                    />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
                    {['ALL', 'RESERVED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED'].map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status)}
                            className={`px-4 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${filterStatus === status
                                ? 'bg-slate-800 text-white'
                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                        >
                            {status.replace('_', ' ')}
                        </button>
                    ))}
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-500 uppercase bg-slate-50/50 border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4 font-semibold">Guest Details</th>
                                <th className="px-6 py-4 font-semibold">Room Info</th>
                                <th className="px-6 py-4 font-semibold">Schedule</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                                <th className="px-6 py-4 font-semibold">Payment</th>
                                <th className="px-6 py-4 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredBookings.map(booking => (
                                <tr key={booking.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                                                {booking.guest.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-800">{booking.guest.name}</p>
                                                <p className="text-xs text-slate-400">{booking.guest.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="font-bold text-slate-700">Room {booking.room.number}</span>
                                            <span className="text-xs text-slate-500 badge badge-ghost capitalize">{booking.room.roomType?.name || 'N/A'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center text-xs text-slate-600">
                                                <span className="w-12 text-slate-400">In:</span>
                                                {new Date(booking.checkIn).toLocaleDateString()}
                                            </div>
                                            <div className="flex items-center text-xs text-slate-600">
                                                <span className="w-12 text-slate-400">Out:</span>
                                                {new Date(booking.expectedCheckOut).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`
                                            px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider
                                            ${booking.status === 'CHECKED_IN' ? 'bg-green-100 text-green-700' :
                                                booking.status === 'CHECKED_OUT' ? 'bg-gray-100 text-gray-600' :
                                                    booking.status === 'RESERVED' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}
                                        `}>
                                            {booking.status.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-slate-700">रू{booking.totalAmount}</div>
                                        <div className="text-xs text-slate-400">Adv: रू{booking.advanceAmount}</div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {booking.status === 'RESERVED' && (
                                            <button
                                                onClick={() => handleCheckIn(booking.id)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors border border-emerald-200"
                                            >
                                                <DoorOpen className="w-3.5 h-3.5" />
                                                Check In
                                            </button>
                                        )}
                                        {booking.status === 'CHECKED_IN' && (
                                            <button
                                                onClick={() => openCheckoutModal(booking)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-lg transition-colors border border-amber-200"
                                            >
                                                <DoorClosed className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                        <button
                                            onClick={() => setSelectedBooking(booking)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors border border-blue-200 ml-2"
                                        >
                                            <Eye className="w-3.5 h-3.5" />
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {filteredBookings.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400 text-sm">
                                        No bookings found matching your filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* New Booking Modal (Redesigned) */}
            {
                showNewBookingModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowNewBookingModal(false)}></div>
                        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-800">New Reservation</h3>
                                    <p className="text-xs text-slate-500">Enter guest details and room selection</p>
                                </div>
                                <button onClick={() => setShowNewBookingModal(false)} className="text-slate-400 hover:text-slate-600">
                                    <span className="sr-only">Close</span>
                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 space-y-8">
                                {/* Guest Section */}
                                <section>
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                                        <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                                            <User className="w-4 h-4 text-blue-500" /> Guest Information
                                        </h4>
                                        <div className="relative w-full md:w-64">
                                            <div className="flex items-center bg-blue-50 border border-blue-200 rounded-lg px-2 py-1">
                                                <Search className="w-3.5 h-3.5 text-blue-500 mr-2" />
                                                <input
                                                    type="text"
                                                    placeholder="Search returning guest..."
                                                    className="bg-transparent border-none outline-none text-xs w-full text-slate-700 placeholder:text-blue-300"
                                                    value={guestSearchTerm}
                                                    onChange={(e) => handleGuestSearch(e.target.value)}
                                                />
                                            </div>
                                            {showResults && guestSearchResults.length > 0 && (
                                                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl z-20 max-h-48 overflow-y-auto">
                                                    {guestSearchResults.map(guest => (
                                                        <button
                                                            key={guest.id}
                                                            onClick={() => selectGuest(guest)}
                                                            className="w-full text-left px-3 py-2 hover:bg-slate-50 border-b border-slate-100 last:border-none transition-colors"
                                                        >
                                                            <p className="text-xs font-bold text-slate-800">{guest.name}</p>
                                                            <div className="flex justify-between text-[10px] text-slate-500">
                                                                <span>{guest.phone}</span>
                                                                <span>{guest.idNumber}</span>
                                                            </div>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-slate-600 flex justify-between">
                                                Full Name
                                                {selectedGuestId && (
                                                    <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded flex items-center gap-1">
                                                        <CheckCircle className="w-2.5 h-2.5" /> Returning Guest
                                                    </span>
                                                )}
                                            </label>
                                            <input
                                                type="text"
                                                className={`w-full px-3 py-2 border rounded-lg focus:outline-none transition-all ${selectedGuestId ? 'bg-blue-50 border-blue-200' : 'bg-slate-50 border-slate-200'}`}
                                                value={newBooking.guestName}
                                                onChange={(e) => {
                                                    setNewBooking({ ...newBooking, guestName: e.target.value });
                                                    if (selectedGuestId) setSelectedGuestId(null); // Clear selection if modified
                                                }}
                                                placeholder="John Doe"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-slate-600">Phone</label>
                                            <input
                                                type="tel"
                                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                                value={newBooking.guestPhone}
                                                onChange={(e) => setNewBooking({ ...newBooking, guestPhone: e.target.value })}
                                                placeholder="+91 ...."
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-slate-600">Email</label>
                                            <input
                                                type="email"
                                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                                value={newBooking.guestEmail}
                                                onChange={(e) => setNewBooking({ ...newBooking, guestEmail: e.target.value })}
                                                placeholder="john@example.com"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-slate-600">Address</label>
                                            <input
                                                type="text"
                                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                                value={newBooking.guestAddress}
                                                onChange={(e) => setNewBooking({ ...newBooking, guestAddress: e.target.value })}
                                                placeholder="City, Country"
                                            />
                                        </div>
                                    </div>
                                </section>

                                <div className="h-px bg-slate-100"></div>

                                {/* ID Proof Section */}
                                <section>
                                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-purple-500" /> Identity Proof
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-slate-600">Document Type</label>
                                            <select
                                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                                                value={newBooking.documentType}
                                                onChange={(e) => setNewBooking({ ...newBooking, documentType: e.target.value })}
                                            >
                                                <option value="CITIZENSHIP">Citizenship</option>
                                                <option value="DRIVING_LICENSE">Driving License</option>
                                                <option value="PASSPORT">Passport</option>
                                                <option value="ID_CARD">National ID Card</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-slate-600">Document Number *</label>
                                            <input
                                                type="text"
                                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                                                value={newBooking.documentNumber}
                                                onChange={(e) => setNewBooking({ ...newBooking, documentNumber: e.target.value })}
                                                placeholder="Enter document ID number"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-slate-600">Document Scan</label>
                                            <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 hover:border-purple-400 transition-colors bg-slate-50/50">
                                                <DocumentUpload
                                                    onDocumentCapture={handleDocumentCapture}
                                                    documentType={newBooking.documentType}
                                                    initialImage={newBooking.documentImage}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                <div className="h-px bg-slate-100"></div>

                                {/* Booking Details */}
                                <section>
                                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                                        <Calendar className="w-4 h-4 text-emerald-500" /> Stay Details
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-slate-600">Select Room</label>
                                            <div className="relative">
                                                <select
                                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all appearance-none"
                                                    value={newBooking.roomId}
                                                    onChange={(e) => {
                                                        const room = rooms.find(r => r.id === parseInt(e.target.value));
                                                        setNewBooking({ ...newBooking, roomId: e.target.value, totalAmount: room?.tariff || 0 });
                                                    }}
                                                >
                                                    <option value="">-- Choose Room --</option>
                                                    {rooms.map(room => (
                                                        <option key={room.id} value={room.id}>
                                                            Room {room.number} ({room.roomType?.name} - रू{room.tariff})
                                                        </option>
                                                    ))}
                                                </select>
                                                <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-slate-600">Check In</label>
                                            <input
                                                type="datetime-local"
                                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                                                value={newBooking.checkIn}
                                                onChange={(e) => setNewBooking({ ...newBooking, checkIn: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-slate-600">Check Out</label>
                                            <input
                                                type="datetime-local"
                                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                                                value={newBooking.expectedCheckOut}
                                                onChange={(e) => setNewBooking({ ...newBooking, expectedCheckOut: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-slate-600">Total Tariff</label>
                                            <input
                                                type="number"
                                                className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-slate-500"
                                                value={newBooking.totalAmount}
                                                readOnly
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-medium text-slate-600">Advance Payment</label>
                                            <input
                                                type="number"
                                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                                                value={newBooking.advanceAmount}
                                                onChange={(e) => setNewBooking({ ...newBooking, advanceAmount: parseFloat(e.target.value) })}
                                            />
                                        </div>
                                    </div>
                                </section>
                            </div>

                            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                                <button
                                    onClick={resetBookingForm}
                                    className="mr-auto flex items-center gap-2 px-4 py-2 text-red-600 font-medium hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
                                >
                                    <RotateCcw className="w-4 h-4" />
                                    Clear Form
                                </button>
                                <button
                                    onClick={() => setShowNewBookingModal(false)}
                                    className="px-5 py-2 rounded-lg text-slate-600 font-medium hover:bg-slate-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleCreateBooking}
                                    className="px-5 py-2 bg-blue-600 text-white rounded-lg font-medium shadow-lg shadow-blue-500/30 hover:bg-blue-700 active:scale-95 transition-all"
                                >
                                    Confirm Booking
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Checkout Modal (Redesigned) */}
            {
                showCheckoutModal && selectedBooking && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowCheckoutModal(false)}></div>
                        <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
                            <div className="p-6 bg-slate-900 text-white">
                                <h3 className="text-lg font-bold flex items-center gap-2">
                                    <DoorClosed className="w-5 h-5 text-amber-400" /> Confirm Checkout
                                </h3>
                                <p className="text-slate-400 text-sm mt-1">Room {selectedBooking.room.number} • {selectedBooking.guest.name}</p>
                            </div>

                            <div className="p-6 space-y-4">
                                <div className="bg-slate-50 rounded-lg p-4 space-y-2 border border-slate-100">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">Room Charges</span>
                                        <span className="font-medium">रू{selectedBooking.totalAmount}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">Advance Paid</span>
                                        <span className="font-medium text-emerald-600">-रू{selectedBooking.advanceAmount}</span>
                                    </div>
                                    {checkoutData.lateCheckoutFee > 0 && (
                                        <div className="flex justify-between text-sm text-red-600 bg-red-50 p-2 rounded">
                                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Late Checkout Fee</span>
                                            <span className="font-bold">+रू{checkoutData.lateCheckoutFee}</span>
                                        </div>
                                    )}
                                    <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-lg text-slate-800">
                                        <span>Total Due</span>
                                        <span>रू{(selectedBooking.totalAmount + checkoutData.lateCheckoutFee - selectedBooking.advanceAmount).toFixed(2)}</span>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Payment Method</label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {['CASH', 'ONLINE', 'CARD'].map((method) => (
                                            <button
                                                key={method}
                                                onClick={() => setCheckoutData({ ...checkoutData, paymentMethod: method })}
                                                className={`py-2 rounded-lg text-sm font-medium border transition-all ${checkoutData.paymentMethod === method
                                                    ? 'bg-blue-50 border-blue-500 text-blue-700'
                                                    : 'border-slate-200 text-slate-600 hover:border-slate-300'
                                                    }`}
                                            >
                                                {method}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-3">
                                <button onClick={() => setShowCheckoutModal(false)} className="flex-1 py-2.5 rounded-lg font-medium text-slate-600 hover:bg-slate-200 transition-colors">Cancel</button>
                                <button onClick={handleCheckOut} className="flex-1 py-2.5 rounded-lg font-medium bg-red-600 text-white shadow-lg shadow-red-500/30 hover:bg-red-700 transition-all">Complete Checkout</button>
                            </div>
                        </div>
                    </div>
                )
            }
            {/* View Booking Details Modal */}
            {
                selectedBooking && !showCheckoutModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSelectedBooking(null)}></div>
                        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                            <div className="px-6 py-4 bg-slate-900 text-white flex justify-between items-center">
                                <h3 className="font-bold text-lg">Booking Details</h3>
                                <button onClick={() => setSelectedBooking(null)} className="text-slate-400 hover:text-white">✕</button>
                            </div>

                            <div className="p-6 overflow-y-auto space-y-6">
                                <div className="flex items-center gap-4 bg-blue-50 p-4 rounded-xl border border-blue-100">
                                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl">
                                        {selectedBooking.guest.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 text-lg">{selectedBooking.guest.name}</h4>
                                        <div className="flex gap-4 text-sm text-slate-600">
                                            <span>{selectedBooking.guest.email}</span>
                                            <span>•</span>
                                            <span className="font-mono">ID: #{selectedBooking.id}</span>
                                        </div>
                                    </div>
                                    <div className="ml-auto text-right">
                                        <div className="text-xs font-bold uppercase text-slate-500">Status</div>
                                        <div className={`font-bold ${selectedBooking.status === 'CHECKED_IN' ? 'text-green-600' : 'text-slate-700'}`}>
                                            {selectedBooking.status.replace('_', ' ')}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Room Information</label>
                                        <div className="font-medium text-slate-800">Room {selectedBooking.room.number}</div>
                                        <div className="text-sm text-slate-500 capitalize">{selectedBooking.room.roomType?.name || 'N/A'}</div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-slate-500 uppercase">Stay Duration</label>
                                        <div className="text-sm text-slate-700">
                                            <div className="flex justify-between w-full max-w-[200px]">
                                                <span>In:</span> <span>{new Date(selectedBooking.checkIn).toLocaleDateString()}</span>
                                            </div>
                                            <div className="flex justify-between w-full max-w-[200px]">
                                                <span>Out:</span> <span>{new Date(selectedBooking.expectedCheckOut).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">Room Tariff</span>
                                        <span className="font-medium">रू{selectedBooking.room.tariff} / night</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">Total Amount</span>
                                        <span className="font-bold text-slate-800">रू{selectedBooking.totalAmount}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">Advance Paid</span>
                                        <span className="font-medium text-emerald-600">-रू{selectedBooking.advanceAmount}</span>
                                    </div>
                                    <div className="border-t border-slate-200 pt-2 flex justify-between font-bold text-lg text-slate-800">
                                        <span>Balance Due</span>
                                        <span>रू{selectedBooking.totalAmount - selectedBooking.advanceAmount}</span>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => {
                                            // Simple CSV Download for this booking
                                            const csv = `Booking ID,Guest Name,Room,Check In,Check Out,Total,Advance,Status\n${selectedBooking.id},"${selectedBooking.guest.name}",${selectedBooking.room.number},${new Date(selectedBooking.checkIn).toLocaleDateString()},${new Date(selectedBooking.expectedCheckOut).toLocaleDateString()},${selectedBooking.totalAmount},${selectedBooking.advanceAmount},${selectedBooking.status}`;
                                            const blob = new Blob([csv], { type: 'text/csv' });
                                            const url = window.URL.createObjectURL(blob);
                                            const a = document.createElement('a');
                                            a.href = url;
                                            a.download = `booking-${selectedBooking.id}.csv`;
                                            a.click();
                                        }}
                                        className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-medium transition"
                                    >
                                        <FileText className="w-4 h-4" /> Download Details
                                    </button>
                                    <button
                                        onClick={() => {
                                            // Navigate to Estimate Bills with pre-filled data using state (if using router navigation)
                                            // Or just show alert for now as linking pages requires useNavigate which is available
                                            // But passing state requires the target page to read it. 
                                            // TODO: Implement navigation with state if needed, or simple redirect.
                                            window.location.href = `/reception/estimate-bills`; // Simplest way for now, usually use navigate
                                        }}
                                        className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition"
                                    >
                                        <CreditCard className="w-4 h-4" /> Create Estimate
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default Bookings;
