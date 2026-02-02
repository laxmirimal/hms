import React, { useState, useEffect } from 'react';
import {
    CalendarCheck, LogIn, LogOut, BedDouble,
    ChevronRight, Clock, UserPlus, MoreHorizontal
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface DashboardStats {
    arrivalsToday: number;
    departuresToday: number;
    inHouseGuests: number;
    totalRooms: number;
    availableRooms: number;
    occupiedRooms: number;
    dirtyRooms: number;
    maintenanceRooms: number;
}

interface Booking {
    id: number;
    guest: { name: string };
    room: { number: string; type: string };
    checkIn: string;
    status: string;
}

const ReceptionDashboard: React.FC = () => {
    const navigate = useNavigate();
    const { token } = useAuth();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [upcomingArrivals, setUpcomingArrivals] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/reception/dashboard-stats', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const data = await res.json();
                if (res.ok) {
                    setStats(data.stats);
                    setUpcomingArrivals(data.upcomingArrivals);
                }
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [token]);

    if (loading) return <div className="p-8 text-center">Loading dashboard...</div>;

    // Calculate occupancy percentage
    const totalRooms = stats?.totalRooms || 1; // avoid division by zero
    const occupiedCount = stats?.occupiedRooms || 0;
    const occupancyRate = Math.round((occupiedCount / totalRooms) * 100);

    // Derived stats for UI
    const statCards = [
        {
            title: 'Arrivals Today',
            value: stats?.arrivalsToday.toString() || '0',
            sub: 'Expected Check-ins',
            icon: LogIn,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50'
        },
        {
            title: 'Departures Today',
            value: stats?.departuresToday.toString() || '0',
            sub: 'Expected Check-outs',
            icon: LogOut,
            color: 'text-orange-600',
            bg: 'bg-orange-50'
        },
        {
            title: 'Available Rooms',
            value: stats?.availableRooms.toString() || '0',
            sub: 'Ready for Guests',
            icon: BedDouble,
            color: 'text-blue-600',
            bg: 'bg-blue-50'
        },
        {
            title: 'In-House Guests',
            value: stats?.inHouseGuests.toString() || '0',
            sub: 'Currently Staying',
            icon: CalendarCheck,
            color: 'text-indigo-600',
            bg: 'bg-indigo-50'
        },
    ];

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, idx) => (
                    <div key={idx} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow duration-300">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-slate-500">{stat.title}</p>
                                <h3 className="text-3xl font-bold text-slate-800 mt-2">{stat.value}</h3>
                                <p className="text-xs font-medium text-slate-400 mt-1">{stat.sub}</p>
                            </div>
                            <div className={`p-3 rounded-xl ${stat.bg}`}>
                                <stat.icon className={`w-6 h-6 ${stat.color}`} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Action Center */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Quick Actions */}
                    <section>
                        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <Clock className="w-5 h-5 text-blue-500" />
                            Quick Actions
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <button
                                onClick={() => navigate('/reception/bookings')}
                                className="flex flex-col items-center justify-center p-6 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-transform active:scale-95 group"
                            >
                                <CalendarCheck className="w-8 h-8 mb-3 group-hover:scale-110 transition-transform" />
                                <span className="font-semibold text-sm">New Booking</span>
                            </button>
                            <button
                                onClick={() => navigate('/reception/guests')}
                                className="flex flex-col items-center justify-center p-6 bg-white border border-slate-200 rounded-2xl text-slate-700 hover:border-blue-300 hover:bg-blue-50 transition-all active:scale-95 group"
                            >
                                <UserPlus className="w-8 h-8 mb-3 text-blue-500 group-hover:scale-110 transition-transform" />
                                <span className="font-medium text-sm">Register Guest</span>
                            </button>
                            <button
                                onClick={() => navigate('/reception/rooms')}
                                className="flex flex-col items-center justify-center p-6 bg-white border border-slate-200 rounded-2xl text-slate-700 hover:border-teal-300 hover:bg-teal-50 transition-all active:scale-95 group"
                            >
                                <BedDouble className="w-8 h-8 mb-3 text-teal-500 group-hover:scale-110 transition-transform" />
                                <span className="font-medium text-sm">View Rooms</span>
                            </button>
                            <button className="flex flex-col items-center justify-center p-6 bg-white border border-slate-200 rounded-2xl text-slate-700 hover:border-purple-300 hover:bg-purple-50 transition-all active:scale-95 group">
                                <MoreHorizontal className="w-8 h-8 mb-3 text-purple-500 group-hover:scale-110 transition-transform" />
                                <span className="font-medium text-sm">More</span>
                            </button>
                        </div>
                    </section>

                    {/* Today's Arrivals */}
                    <section className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                        <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                            <h3 className="font-bold text-slate-800">Arrivals expected today</h3>
                            <button onClick={() => navigate('/reception/bookings')} className="text-sm text-blue-600 font-medium hover:underline">View All</button>
                        </div>
                        <div className="divide-y divide-slate-50">
                            {upcomingArrivals.length > 0 ? (
                                upcomingArrivals.map((booking) => (
                                    <div key={booking.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-sm">
                                                {booking.guest.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-slate-800">{booking.guest.name}</p>
                                                <p className="text-xs text-slate-500">Room {booking.room.number} • {booking.room.type}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                                                {booking.status}
                                            </span>
                                            <div className="text-right">
                                                <p className="text-sm font-medium text-slate-700">
                                                    {new Date(booking.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                                <p className="text-xs text-slate-400">Time</p>
                                            </div>
                                            <button
                                                onClick={() => navigate('/reception/bookings')}
                                                className="p-2 hover:bg-slate-200 rounded-lg text-slate-400"
                                            >
                                                <ChevronRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-8 text-center text-slate-400 text-sm">
                                    No arrivals expected for the rest of the day.
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                {/* Side Panel Info */}
                <div className="space-y-6">
                    {/* Room Status Summary */}
                    <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl shadow-slate-900/20">
                        <h3 className="font-bold text-lg mb-4">Room Occupancy</h3>
                        <div className="flex items-end gap-2 mb-2">
                            <span className="text-4xl font-bold">{occupancyRate}%</span>
                            <span className="text-slate-400 mb-1">Occupied</span>
                        </div>
                        <div className="w-full bg-slate-700 rounded-full h-2 mb-6">
                            <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${occupancyRate}%` }}></div>
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-400">Clean (Available)</span>
                                <span className="font-medium text-emerald-400">{stats?.availableRooms || 0} Rooms</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-400">Dirty</span>
                                <span className="font-medium text-red-400">{stats?.dirtyRooms || 0} Rooms</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-400">Maintenance</span>
                                <span className="font-medium text-yellow-400">{stats?.maintenanceRooms || 0} Rooms</span>
                            </div>
                        </div>
                        <button
                            onClick={() => navigate('/reception/rooms')}
                            className="w-full mt-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-medium transition-colors"
                        >
                            View Room Matrix
                        </button>
                    </div>

                    {/* Messages / Notes */}
                    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
                        <h3 className="font-bold mb-2">Shift Notes</h3>
                        <p className="text-sm text-indigo-100 leading-relaxed mb-4">
                            System updated to show real-time stats. Please verify room status physically if discrepancies occur.
                        </p>
                        <div className="flex items-center gap-2 text-xs text-indigo-200">
                            <span className="bg-white/20 px-2 py-1 rounded">Info</span>
                            <span>System Admin</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReceptionDashboard;
