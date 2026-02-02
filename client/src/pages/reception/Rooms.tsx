import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
    BedDouble, CheckCircle2, XCircle, AlertCircle, RefreshCw, Hash,
    DoorOpen, DoorClosed, Clock, User, LogIn, LogOut
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Room {
    id: number;
    number: string;
    roomType: { name: string };
    tariff: number;
    status: string;
    bookings?: {
        id: number;
        guest: { name: string };
        totalAmount: number;
        advanceAmount: number;
    }[];
}

const Rooms: React.FC = () => {
    const { token } = useAuth();
    const navigate = useNavigate();
    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL');

    // Checkout Modal State
    const [showCheckoutModal, setShowCheckoutModal] = useState(false);
    const [checkoutData, setCheckoutData] = useState({ roomId: 0, bookingId: 0, guestName: '', amountDue: 0, lateFee: 0, paymentMethod: 'CASH' });

    useEffect(() => {
        fetchRooms();
    }, []);

    const fetchRooms = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/reception/rooms', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setRooms(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const updateRoomStatus = async (roomId: number, newStatus: string) => {
        try {
            await fetch(`http://localhost:5000/api/reception/rooms/${roomId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });
            fetchRooms();
        } catch (err) {
            console.error(err);
            alert('Failed to update room status');
        }
    };

    const handleCheckIn = (roomId: number) => {
        // Navigate to bookings page with query param to open modal for this room? 
        // Or simpler: just go to bookings page for now, or implement a full modal here.
        // For simplicity and reuse, let's navigate to New Booking page (if we had one) or open the modal in Bookings.
        // But Bookings is a separate page.
        // Option B: Just alert user to go to Bookings or implement minimal checkin.
        // LET'S IMPLEMENT REDIRECT TO BOOKINGS for now, or assume Bookings page handles it.
        // Ideally, we navigate to /reception/bookings?action=new&roomId=${roomId}
        navigate('/reception/bookings', { state: { action: 'new', roomId } });
    };

    // Checkout Logic
    const initCheckOut = (room: Room) => {
        if (!room.bookings || room.bookings.length === 0) {
            alert('No active booking found for this room.');
            return;
        }
        const booking = room.bookings[0]; // Assuming only one active check-in per room

        // Calculate Late Fee (Simple logic: after 12 PM = 1 Day rent?)
        const now = new Date();
        const checkOutHour = now.getHours();
        let lateFee = 0;
        if (checkOutHour > 12 || (checkOutHour === 12 && now.getMinutes() > 0)) {
            lateFee = room.tariff || 0;
        }

        const due = booking.totalAmount + lateFee - booking.advanceAmount;

        setCheckoutData({
            roomId: room.id,
            bookingId: booking.id,
            guestName: booking.guest.name,
            amountDue: due,
            lateFee: lateFee,
            paymentMethod: 'CASH'
        });
        setShowCheckoutModal(true);
    };

    const confirmCheckOut = async () => {
        try {
            const res = await fetch(`http://localhost:5000/api/reception/bookings/${checkoutData.bookingId}/check-out`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    lateCheckoutFee: checkoutData.lateFee,
                    paymentMethod: checkoutData.paymentMethod
                })
            });

            if (res.ok) {
                setShowCheckoutModal(false);
                fetchRooms();
            } else {
                alert('Failed to checkout');
            }
        } catch (err) {
            console.error(err);
            alert('Error during checkout');
        }
    };

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'AVAILABLE':
                return { color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', icon: CheckCircle2, label: 'Available' };
            case 'OCCUPIED':
                return { color: 'text-red-500', bg: 'bg-red-50', border: 'border-red-200', icon: XCircle, label: 'Occupied' };
            case 'DIRTY':
                return { color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-200', icon: RefreshCw, label: 'Cleaning' };
            case 'MAINTENANCE':
                return { color: 'text-slate-500', bg: 'bg-slate-100', border: 'border-slate-200', icon: AlertCircle, label: 'Maintenance' };
            default:
                return { color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-200', icon: BedDouble, label: status };
        }
    };

    const filteredRooms = filter === 'ALL' ? rooms : rooms.filter(r => r.status === filter);

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Room Overview</h2>
                    <p className="text-sm text-slate-500">Live status monitoring and housekeeping control</p>
                </div>

                <div className="flex p-1 bg-white border border-slate-200 rounded-xl shadow-sm">
                    {['ALL', 'AVAILABLE', 'OCCUPIED', 'DIRTY'].map(status => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${filter === status
                                ? 'bg-slate-800 text-white shadow-md'
                                : 'text-slate-500 hover:bg-slate-50'
                                }`}
                        >
                            {status === 'ALL' ? 'All Rooms' : status.charAt(0) + status.slice(1).toLowerCase()}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredRooms.map(room => {
                    const config = getStatusConfig(room.status);
                    const StatusIcon = config.icon;
                    const activeBooking = room.bookings && room.bookings.length > 0 ? room.bookings[0] : null;

                    return (
                        <div key={room.id} className={`bg-white rounded-2xl p-5 shadow-sm border-2 ${config.border} hover:shadow-lg transition-all duration-300 group flex flex-col justify-between`}>
                            <div>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center gap-2">
                                        <div className={`w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center ${config.color}`}>
                                            <Hash className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-800">{room.number}</h3>
                                            <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">{room.roomType?.name || 'N/A'}</p>
                                        </div>
                                    </div>
                                    <StatusIcon className={`w-5 h-5 ${config.color}`} />
                                </div>

                                <div className="flex items-end justify-between mb-4">
                                    <div>
                                        <p className="text-xs text-slate-400 mb-0.5">Tariff</p>
                                        <p className="text-lg font-bold text-slate-700">रू{room.tariff}</p>
                                    </div>
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${config.bg} ${config.color}`}>
                                        {config.label}
                                    </span>
                                </div>

                                {room.status === 'OCCUPIED' && activeBooking && (
                                    <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                                        <div className="flex items-center gap-2 mb-1">
                                            <User className="w-3 h-3 text-blue-500" />
                                            <span className="text-sm font-semibold text-blue-900">{activeBooking.guest.name}</span>
                                        </div>
                                        <p className="text-xs text-blue-600 pl-5">Guest in House</p>
                                    </div>
                                )}
                            </div>

                            <div className="pt-4 border-t border-slate-100 mt-2">
                                {room.status === 'AVAILABLE' ? (
                                    <button
                                        onClick={() => handleCheckIn(room.id)}
                                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
                                    >
                                        <LogIn className="w-4 h-4" /> Check In
                                    </button>
                                ) : room.status === 'OCCUPIED' ? (
                                    <button
                                        onClick={() => initCheckOut(room)}
                                        className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-sm font-bold border border-red-200 transition-all active:scale-95"
                                    >
                                        <LogOut className="w-4 h-4" /> Check Out
                                    </button>
                                ) : (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => updateRoomStatus(room.id, 'AVAILABLE')}
                                            className="flex-1 py-2 text-xs font-bold bg-white border border-emerald-200 text-emerald-600 rounded-lg hover:bg-emerald-50"
                                        >
                                            Mark Ready
                                        </button>
                                        <button
                                            onClick={() => updateRoomStatus(room.id, 'MAINTENANCE')}
                                            className="flex-1 py-2 text-xs font-bold bg-white border border-slate-200 text-slate-500 rounded-lg hover:bg-slate-50"
                                        >
                                            Maintenance
                                        </button>
                                    </div>
                                )}

                                {/* Quick Actions for DIRTY/MAINTENANCE */}
                                {room.status === 'DIRTY' && (
                                    <p className="text-[10px] text-center text-slate-400 mt-2">Needs housekeeping</p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Simple Checkout Modal */}
            {showCheckoutModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowCheckoutModal(false)}></div>
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-fade-in-up">
                        <div className="bg-slate-900 px-6 py-4">
                            <h3 className="text-white font-bold text-lg flex items-center gap-2">
                                <LogOut className="w-5 h-5 text-amber-400" /> Express Checkout
                            </h3>
                            <p className="text-slate-400 text-sm">Room checkout processing</p>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase">Guest Name</label>
                                <p className="font-semibold text-slate-800 text-lg">{checkoutData.guestName}</p>
                            </div>
                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Total Due</span>
                                    <span className="font-bold text-slate-800">रू{checkoutData.amountDue}</span>
                                </div>
                                {checkoutData.lateFee > 0 && (
                                    <div className="flex justify-between text-xs text-red-500">
                                        <span>Late Fee Included</span>
                                        <span>+ रू{checkoutData.lateFee}</span>
                                    </div>
                                )}
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-400 uppercase mb-2 block">Payment Method</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {['CASH', 'ONLINE', 'CARD'].map(m => (
                                        <button
                                            key={m}
                                            onClick={() => setCheckoutData({ ...checkoutData, paymentMethod: m })}
                                            className={`py-2 px-2 rounded-lg text-xs font-bold border ${checkoutData.paymentMethod === m
                                                ? 'bg-blue-600 text-white border-blue-600'
                                                : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                                                }`}
                                        >
                                            {m}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-3">
                            <button onClick={() => setShowCheckoutModal(false)} className="flex-1 py-3 text-sm font-bold text-slate-500 hover:bg-slate-200 rounded-xl transition-colors">Cancel</button>
                            <button onClick={confirmCheckOut} className="flex-1 py-3 text-sm font-bold bg-red-500 hover:bg-red-600 text-white rounded-xl shadow-lg shadow-red-500/30 transition-all">Confirm Checkout</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Rooms;
