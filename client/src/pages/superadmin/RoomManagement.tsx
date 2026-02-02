import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Plus, Edit, Trash2, Lock, Unlock, Tag, Eye, Hash, User, BedDouble, CheckCircle2, XCircle, RefreshCw, AlertCircle } from 'lucide-react';
import { toast, Toaster } from 'react-hot-toast';

interface RoomType {
    id: number;
    name: string;
    description?: string;
    basePrice?: number;
    _count?: {
        rooms: number;
    };
}

interface Room {
    id: number;
    number: string;
    roomTypeId: number;
    roomType?: { name: string };
    tariff: number;
    status: string;
    isBlocked: boolean;
    blockReason?: string;
    bookings?: {
        id: number;
        guest: { name: string };
        totalAmount: number;
        advanceAmount: number;
    }[];
}

const RoomManagement: React.FC = () => {
    const { token } = useAuth();
    const [activeTab, setActiveTab] = useState<'rooms' | 'types' | 'view'>('rooms');

    // Room state
    const [rooms, setRooms] = useState<Room[]>([]);
    const [showRoomModal, setShowRoomModal] = useState(false);
    const [showBlockModal, setShowBlockModal] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
    const [filterStatus, setFilterStatus] = useState<string>('');

    // Room Type state
    const [roomTypes, setRoomTypes] = useState<RoomType[]>([]);
    const [showTypeModal, setShowTypeModal] = useState(false);
    const [selectedType, setSelectedType] = useState<RoomType | null>(null);

    const [roomForm, setRoomForm] = useState({
        number: '',
        roomTypeId: 0,
        tariff: 0
    });

    const [typeForm, setTypeForm] = useState({
        name: '',
        description: '',
        basePrice: 0
    });

    const [blockForm, setBlockForm] = useState({
        isBlocked: false,
        blockReason: ''
    });

    useEffect(() => {
        fetchRoomTypes();
        if (activeTab === 'rooms') {
            fetchRooms();
        }
    }, [filterStatus, activeTab]);

    const fetchRoomTypes = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/room-types', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setRoomTypes(data);
        } catch (err) {
            console.error(err);
            toast.error('Failed to fetch room types');
        }
    };

    const fetchRooms = async () => {
        try {
            const query = filterStatus ? `?status=${filterStatus}` : '';
            // If in 'view' tab, use the reception rooms API which includes guest/booking info
            const url = activeTab === 'view'
                ? `http://localhost:5000/api/reception/rooms`
                : `http://localhost:5000/api/rooms${query}`;

            const res = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setRooms(data);
        } catch (err) {
            console.error(err);
            toast.error('Failed to fetch rooms');
        }
    };

    // Room Type CRUD
    const handleCreateType = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/room-types', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(typeForm)
            });

            if (res.ok) {
                toast.success('Room type created successfully');
                setShowTypeModal(false);
                setTypeForm({ name: '', description: '', basePrice: 0 });
                fetchRoomTypes();
            } else {
                const data = await res.json();
                toast.error(data.message || 'Failed to create room type');
            }
        } catch (err) {
            console.error(err);
            toast.error('Failed to create room type');
        }
    };

    const handleUpdateType = async () => {
        if (!selectedType) return;

        try {
            const res = await fetch(`http://localhost:5000/api/room-types/${selectedType.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(typeForm)
            });

            if (res.ok) {
                toast.success('Room type updated successfully');
                setShowTypeModal(false);
                setSelectedType(null);
                setTypeForm({ name: '', description: '', basePrice: 0 });
                fetchRoomTypes();
            } else {
                const data = await res.json();
                toast.error(data.message || 'Failed to update room type');
            }
        } catch (err) {
            console.error(err);
            toast.error('Failed to update room type');
        }
    };

    const handleDeleteType = async (id: number) => {
        if (!confirm('Are you sure you want to delete this room type?')) return;

        try {
            const res = await fetch(`http://localhost:5000/api/room-types/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                toast.success('Room type deleted successfully');
                fetchRoomTypes();
            } else {
                const data = await res.json();
                toast.error(data.message || 'Failed to delete room type');
            }
        } catch (err) {
            console.error(err);
            toast.error('Failed to delete room type');
        }
    };

    // Room CRUD
    const handleCreateRoom = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/rooms', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(roomForm)
            });

            if (res.ok) {
                toast.success('Room created successfully');
                setShowRoomModal(false);
                setRoomForm({ number: '', roomTypeId: 0, tariff: 0 });
                fetchRooms();
            } else {
                const data = await res.json();
                toast.error(data.message || 'Failed to create room');
            }
        } catch (err) {
            console.error(err);
            toast.error('Failed to create room');
        }
    };

    const handleUpdateRoom = async () => {
        if (!selectedRoom) return;

        try {
            const res = await fetch(`http://localhost:5000/api/rooms/${selectedRoom.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(roomForm)
            });

            if (res.ok) {
                toast.success('Room updated successfully');
                setShowRoomModal(false);
                setSelectedRoom(null);
                setRoomForm({ number: '', roomTypeId: 0, tariff: 0 });
                fetchRooms();
            } else {
                const data = await res.json();
                toast.error(data.message || 'Failed to update room');
            }
        } catch (err) {
            console.error(err);
            toast.error('Failed to update room');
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
            toast.success('Room status updated');
        } catch (err) {
            console.error(err);
            toast.error('Failed to update room status');
        }
    };

    const handleDeleteRoom = async (id: number) => {
        if (!confirm('Are you sure you want to delete this room?')) return;

        try {
            const res = await fetch(`http://localhost:5000/api/rooms/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                toast.success('Room deleted successfully');
                fetchRooms();
            } else {
                const data = await res.json();
                toast.error(data.error || 'Failed to delete room');
            }
        } catch (err) {
            console.error(err);
            toast.error('Failed to delete room');
        }
    };

    const handleBlockRoom = async () => {
        if (!selectedRoom) return;

        try {
            const res = await fetch(`http://localhost:5000/api/rooms/${selectedRoom.id}/block`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(blockForm)
            });

            if (res.ok) {
                toast.success(`Room ${blockForm.isBlocked ? 'blocked' : 'unblocked'} successfully`);
                setShowBlockModal(false);
                setSelectedRoom(null);
                setBlockForm({ isBlocked: false, blockReason: '' });
                fetchRooms();
            } else {
                toast.error('Failed to block/unblock room');
            }
        } catch (err) {
            console.error(err);
            toast.error('Failed to block/unblock room');
        }
    };

    const openEditRoomModal = (room: Room) => {
        setSelectedRoom(room);
        setRoomForm({
            number: room.number,
            roomTypeId: room.roomTypeId,
            tariff: room.tariff
        });
        setShowRoomModal(true);
    };

    const openEditTypeModal = (type: RoomType) => {
        setSelectedType(type);
        setTypeForm({
            name: type.name,
            description: type.description || '',
            basePrice: type.basePrice || 0
        });
        setShowTypeModal(true);
    };

    const openBlockModal = (room: Room) => {
        setSelectedRoom(room);
        setBlockForm({
            isBlocked: !room.isBlocked,
            blockReason: room.blockReason || ''
        });
        setShowBlockModal(true);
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

    return (
        <div>
            <Toaster position="top-right" />

            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Room Management</h2>
                <div className="flex gap-4">
                    {activeTab === 'rooms' && (
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="px-4 py-2 border border-gray-300 rounded"
                        >
                            <option value="">All Rooms</option>
                            <option value="AVAILABLE">Available</option>
                            <option value="OCCUPIED">Occupied</option>
                            <option value="DIRTY">Dirty</option>
                            <option value="MAINTENANCE">Maintenance</option>
                        </select>
                    )}
                    <button
                        onClick={() => {
                            if (activeTab === 'rooms') {
                                setSelectedRoom(null);
                                setRoomForm({ number: '', roomTypeId: roomTypes[0]?.id || 0, tariff: 0 });
                                setShowRoomModal(true);
                            } else {
                                setSelectedType(null);
                                setTypeForm({ name: '', description: '', basePrice: 0 });
                                setShowTypeModal(true);
                            }
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        {activeTab === 'rooms' ? 'Add Room' : 'Add Room Type'}
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="mb-6 border-b border-gray-200">
                <nav className="-mb-px flex space-x-8">
                    <button
                        onClick={() => setActiveTab('rooms')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'rooms'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Rooms
                    </button>
                    <button
                        onClick={() => setActiveTab('view')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${activeTab === 'view'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        <Eye className="h-4 w-4" />
                        View Live
                    </button>
                    <button
                        onClick={() => setActiveTab('types')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${activeTab === 'types'
                            ? 'border-blue-500 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        <Tag className="h-4 w-4" />
                        Room Types
                    </button>
                </nav>
            </div>

            {/* Rooms Tab */}
            {activeTab === 'rooms' && (
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Room No.</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tariff</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Blocked</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {rooms.map(room => (
                                <tr key={room.id} className={room.isBlocked ? 'bg-red-50' : ''}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{room.number}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{room.roomType?.name || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">रू{room.tariff}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${room.status === 'AVAILABLE' ? 'bg-green-100 text-green-800' :
                                            room.status === 'OCCUPIED' ? 'bg-blue-100 text-blue-800' :
                                                room.status === 'DIRTY' ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-gray-100 text-gray-800'
                                            }`}>
                                            {room.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        {room.isBlocked ? (
                                            <span className="text-red-600 font-medium">
                                                <Lock className="h-4 w-4 inline mr-1" />
                                                Blocked
                                            </span>
                                        ) : (
                                            <span className="text-green-600">Active</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                        <button
                                            onClick={() => openEditRoomModal(room)}
                                            className="text-blue-600 hover:text-blue-900"
                                        >
                                            <Edit className="h-4 w-4 inline" />
                                        </button>
                                        <button
                                            onClick={() => openBlockModal(room)}
                                            className={`${room.isBlocked ? 'text-green-600 hover:text-green-900' : 'text-orange-600 hover:text-orange-900'}`}
                                        >
                                            {room.isBlocked ? <Unlock className="h-4 w-4 inline" /> : <Lock className="h-4 w-4 inline" />}
                                        </button>
                                        <button
                                            onClick={() => handleDeleteRoom(room.id)}
                                            className="text-red-600 hover:text-red-900"
                                        >
                                            <Trash2 className="h-4 w-4 inline" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* View Live Tab */}
            {activeTab === 'view' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-6 mt-4">
                    {rooms.map(room => {
                        const config = getStatusConfig(room.status);
                        const StatusIcon = config.icon;
                        const activeBooking = room.bookings && room.bookings.length > 0 ? room.bookings[0] : null;

                        return (
                            <div key={room.id} className={`bg-white rounded-2xl p-5 shadow-sm border-2 ${config.border} hover:shadow-lg transition-all duration-300 flex flex-col justify-between`}>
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
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => {
                                                updateRoomStatus(room.id, room.status === 'OCCUPIED' ? 'DIRTY' : 'AVAILABLE');
                                            }}
                                            className="flex-1 py-2 text-xs font-bold bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                                        >
                                            Update Status
                                        </button>
                                        <button
                                            onClick={() => openEditRoomModal(room)}
                                            className="px-3 py-2 bg-slate-50 text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
                                        >
                                            <Edit className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Room Types Tab */}
            {activeTab === 'types' && (
                <div className="bg-white shadow rounded-lg overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Base Price</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rooms Count</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {roomTypes.map(type => (
                                <tr key={type.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{type.name}</td>
                                    <td className="px-6 py-4 text-sm text-gray-500">{type.description || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {type.basePrice ? `रू${type.basePrice}` : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {type._count?.rooms || 0} rooms
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                        <button
                                            onClick={() => openEditTypeModal(type)}
                                            className="text-blue-600 hover:text-blue-900"
                                        >
                                            <Edit className="h-4 w-4 inline" />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteType(type.id)}
                                            className="text-red-600 hover:text-red-900"
                                        >
                                            <Trash2 className="h-4 w-4 inline" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Create/Edit Room Modal */}
            {showRoomModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <h3 className="text-lg font-bold mb-4">{selectedRoom ? 'Edit Room' : 'Add New Room'}</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Room Number *</label>
                                <input
                                    type="text"
                                    value={roomForm.number}
                                    onChange={(e) => setRoomForm({ ...roomForm, number: e.target.value })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Room Type *</label>
                                <select
                                    value={roomForm.roomTypeId}
                                    onChange={(e) => setRoomForm({ ...roomForm, roomTypeId: parseInt(e.target.value) })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                >
                                    <option value={0}>Select Type</option>
                                    {roomTypes.map(type => (
                                        <option key={type.id} value={type.id}>{type.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Tariff (per night) *</label>
                                <input
                                    type="number"
                                    value={roomForm.tariff}
                                    onChange={(e) => setRoomForm({ ...roomForm, tariff: parseFloat(e.target.value) })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end space-x-2 mt-6">
                            <button
                                onClick={() => {
                                    setShowRoomModal(false);
                                    setSelectedRoom(null);
                                }}
                                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={selectedRoom ? handleUpdateRoom : handleCreateRoom}
                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                            >
                                {selectedRoom ? 'Update' : 'Create'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Create/Edit Room Type Modal */}
            {showTypeModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <h3 className="text-lg font-bold mb-4">{selectedType ? 'Edit Room Type' : 'Add New Room Type'}</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Name *</label>
                                <input
                                    type="text"
                                    value={typeForm.name}
                                    onChange={(e) => setTypeForm({ ...typeForm, name: e.target.value })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                    placeholder="e.g., Presidential Suite"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Description</label>
                                <textarea
                                    value={typeForm.description}
                                    onChange={(e) => setTypeForm({ ...typeForm, description: e.target.value })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                    rows={3}
                                    placeholder="Brief description of this room type"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Base Price (Optional)</label>
                                <input
                                    type="number"
                                    value={typeForm.basePrice}
                                    onChange={(e) => setTypeForm({ ...typeForm, basePrice: parseFloat(e.target.value) })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                    placeholder="Default price for this type"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end space-x-2 mt-6">
                            <button
                                onClick={() => {
                                    setShowTypeModal(false);
                                    setSelectedType(null);
                                }}
                                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={selectedType ? handleUpdateType : handleCreateType}
                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                            >
                                {selectedType ? 'Update' : 'Create'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Block/Unblock Modal */}
            {showBlockModal && selectedRoom && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full">
                        <h3 className="text-lg font-bold mb-4">
                            {selectedRoom.isBlocked ? 'Unblock Room' : 'Block Room'}
                        </h3>

                        <p className="mb-4 text-gray-600">
                            Room: <strong>{selectedRoom.number}</strong>
                        </p>

                        {!selectedRoom.isBlocked && (
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700">Reason for Blocking</label>
                                <textarea
                                    value={blockForm.blockReason}
                                    onChange={(e) => setBlockForm({ ...blockForm, blockReason: e.target.value })}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                                    rows={3}
                                    placeholder="e.g., Maintenance, Renovation, etc."
                                />
                            </div>
                        )}

                        <div className="flex justify-end space-x-2 mt-6">
                            <button
                                onClick={() => {
                                    setShowBlockModal(false);
                                    setSelectedRoom(null);
                                }}
                                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleBlockRoom}
                                className={`px-4 py-2 text-white rounded ${selectedRoom.isBlocked
                                    ? 'bg-green-600 hover:bg-green-700'
                                    : 'bg-red-600 hover:bg-red-700'
                                    }`}
                            >
                                {selectedRoom.isBlocked ? 'Unblock Room' : 'Block Room'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RoomManagement;
