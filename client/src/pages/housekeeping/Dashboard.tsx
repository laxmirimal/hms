import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { BedDouble, CheckCircle2, XCircle, AlertCircle, RefreshCw, Hash, Filter } from 'lucide-react';
import PermissionGuard from '../../components/PermissionGuard';

interface Room {
    id: number;
    number: string;
    type: string;
    tariff: number;
    status: string;
}

const HousekeepingDashboard: React.FC = () => {
    const { token, hasPermission } = useAuth();
    const [rooms, setRooms] = useState<Room[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL');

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
            fetchRooms(); // Refresh data
        } catch (err) {
            console.error(err);
            alert('Failed to update room status');
        }
    };

    const getStatusConfig = (status: string) => {
        switch (status) {
            case 'AVAILABLE':
                return { color: 'text-teal-600', bg: 'bg-teal-50', border: 'border-teal-200', icon: CheckCircle2, label: 'Clean' };
            case 'OCCUPIED':
                return { color: 'text-red-500', bg: 'bg-red-50', border: 'border-red-200', icon: XCircle, label: 'Occupied' };
            case 'DIRTY':
                return { color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-200', icon: RefreshCw, label: 'Dirty' };
            case 'MAINTENANCE':
                return { color: 'text-slate-500', bg: 'bg-slate-100', border: 'border-slate-200', icon: AlertCircle, label: 'Maintenance' };
            default:
                return { color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-200', icon: BedDouble, label: status };
        }
    };

    const filteredRooms = filter === 'ALL' ? rooms : rooms.filter(r => r.status === filter);

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600"></div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Housekeeping Status</h2>
                    <p className="text-sm text-slate-500">Monitor room cleanliness and perform updates</p>
                </div>

                <div className="flex p-1 bg-white border border-slate-200 rounded-xl shadow-sm overflow-x-auto">
                    {['ALL', 'DIRTY', 'AVAILABLE', 'OCCUPIED'].map(status => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${filter === status
                                    ? 'bg-teal-700 text-white shadow-md'
                                    : 'text-slate-500 hover:bg-slate-50'
                                }`}
                        >
                            {status === 'ALL' ? 'All Rooms' : status === 'AVAILABLE' ? 'Clean' : status}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredRooms.map(room => {
                    const config = getStatusConfig(room.status);
                    const StatusIcon = config.icon;

                    return (
                        <div key={room.id} className={`bg-white rounded-2xl p-5 shadow-sm border-2 ${config.border} hover:shadow-lg transition-all duration-300 group`}>
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-2">
                                    <div className={`w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center ${config.color}`}>
                                        <Hash className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-800">{room.number}</h3>
                                        <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">{room.type}</p>
                                    </div>
                                </div>
                                <StatusIcon className={`w-5 h-5 ${config.color}`} />
                            </div>

                            <div className="flex items-center justify-between mb-4">
                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${config.bg} ${config.color}`}>
                                    {config.label}
                                </span>
                            </div>

                            {/* Permission Guard for Actions */}
                            <PermissionGuard permission="UPDATE_ROOM" fallback={
                                <div className="pt-4 border-t border-slate-100 text-center text-xs text-slate-400 italic">
                                    View only access
                                </div>
                            }>
                                <div className="pt-4 border-t border-slate-100 flex gap-2">
                                    {room.status === 'DIRTY' && (
                                        <button
                                            onClick={() => updateRoomStatus(room.id, 'AVAILABLE')}
                                            className="flex-1 py-2 text-xs font-bold text-white bg-teal-600 rounded-lg hover:bg-teal-700 transition-colors shadow-sm"
                                        >
                                            Mark Clean
                                        </button>
                                    )}
                                    {room.status === 'AVAILABLE' && (
                                        <button
                                            onClick={() => updateRoomStatus(room.id, 'DIRTY')}
                                            className="flex-1 py-2 text-xs font-bold text-amber-700 bg-amber-50 rounded-lg hover:bg-amber-100 transition-colors border border-amber-200"
                                        >
                                            Mark Dirty
                                        </button>
                                    )}
                                    {room.status === 'OCCUPIED' && (
                                        <div className="w-full py-2 text-center text-xs text-slate-400 bg-slate-50 rounded-lg">
                                            Occupied
                                        </div>
                                    )}
                                    {room.status === 'MAINTENANCE' && (
                                        <button
                                            onClick={() => updateRoomStatus(room.id, 'AVAILABLE')}
                                            className="flex-1 py-2 text-xs font-bold text-white bg-teal-600 rounded-lg hover:bg-teal-700 transition-colors shadow-sm"
                                        >
                                            Resolve Issue
                                        </button>
                                    )}
                                </div>
                            </PermissionGuard>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default HousekeepingDashboard;
