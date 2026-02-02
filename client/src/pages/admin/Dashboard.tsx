import React from 'react';
import {
    BedDouble, CalendarCheck, Utensils,
    TrendingUp, AlertCircle, Plus, ArrowRight,
    UserCheck, FileText
} from 'lucide-react';

const AdminDashboard = () => {
    return (
        <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Rooms Occupied"
                    value="12 / 45"
                    subtext="2 Checking out today"
                    icon={<BedDouble className="text-white" size={24} />}
                    color="bg-blue-600"
                />
                <StatCard
                    title="Today's Check-ins"
                    value="8"
                    subtext="3 Arrived, 5 Pending"
                    icon={<CalendarCheck className="text-white" size={24} />}
                    color="bg-emerald-600"
                />
                <StatCard
                    title="Pending Orders"
                    value="5"
                    subtext="Restaurant & Room Service"
                    icon={<Utensils className="text-white" size={24} />}
                    color="bg-orange-500"
                />
                <StatCard
                    title="Total Revenue"
                    value="$2,450"
                    subtext="Today's earnings"
                    icon={<TrendingUp className="text-white" size={24} />}
                    color="bg-indigo-600"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Activity Area */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Quick Actions */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <QuickActionBtn label="New Booking" icon={<Plus size={20} />} color="bg-blue-50 text-blue-700 hover:bg-blue-100" />
                            <QuickActionBtn label="Check In" icon={<UserCheck size={20} />} color="bg-emerald-50 text-emerald-700 hover:bg-emerald-100" />
                            <QuickActionBtn label="Room Service" icon={<Utensils size={20} />} color="bg-orange-50 text-orange-700 hover:bg-orange-100" />
                            <QuickActionBtn label="Add Expense" icon={<FileText size={20} />} color="bg-red-50 text-red-700 hover:bg-red-100" />
                        </div>
                    </div>

                    {/* Recent Bookings Table Placeholder */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-800">Recent Bookings</h3>
                            <button className="text-indigo-600 text-sm font-medium hover:text-indigo-800 flex items-center gap-1">
                                View All <ArrowRight size={16} />
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-gray-50 text-gray-500 font-medium">
                                    <tr>
                                        <th className="px-6 py-4">Guest</th>
                                        <th className="px-6 py-4">Room</th>
                                        <th className="px-6 py-4">Check-in</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    <tr className="hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium text-gray-800">John Doe</td>
                                        <td className="px-6 py-4">101 (Deluxe)</td>
                                        <td className="px-6 py-4">Today, 2:00 PM</td>
                                        <td className="px-6 py-4"><span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-semibold">Checked In</span></td>
                                        <td className="px-6 py-4">$450</td>
                                    </tr>
                                    <tr className="hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium text-gray-800">Sarah Smith</td>
                                        <td className="px-6 py-4">205 (Suite)</td>
                                        <td className="px-6 py-4">Today, 4:30 PM</td>
                                        <td className="px-6 py-4"><span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">Reserved</span></td>
                                        <td className="px-6 py-4">$1,200</td>
                                    </tr>
                                    <tr className="hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium text-gray-800">Mike Johnson</td>
                                        <td className="px-6 py-4">104 (Single)</td>
                                        <td className="px-6 py-4">Yesterday</td>
                                        <td className="px-6 py-4"><span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-semibold">Checked Out</span></td>
                                        <td className="px-6 py-4">$320</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Right Column: Room Status & Alerts */}
                <div className="space-y-8">
                    {/* Room Status Summary */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-800 mb-4">Room Status</h3>
                        <div className="space-y-4">
                            <RoomStatusRow label="Available" count={28} color="bg-emerald-500" width="60%" />
                            <RoomStatusRow label="Occupied" count={12} color="bg-blue-500" width="30%" />
                            <RoomStatusRow label="Reserved" count={3} color="bg-indigo-500" width="10%" />
                            <RoomStatusRow label="Maintenance" count={2} color="bg-red-500" width="5%" />
                        </div>
                    </div>

                    {/* Alerts/Notifications */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <AlertCircle className="text-orange-500" size={20} />
                            <h3 className="text-lg font-bold text-gray-800">Attention Needed</h3>
                        </div>
                        <div className="space-y-3">
                            <div className="p-3 bg-orange-50 rounded-lg text-orange-800 text-sm border border-orange-100">
                                <strong>Room 302</strong> requires housekeeping (Guest Checked Out).
                            </div>
                            <div className="p-3 bg-red-50 rounded-lg text-red-800 text-sm border border-red-100">
                                <strong>Table 5</strong> order pending for &gt; 20 mins.
                            </div>
                            <div className="p-3 bg-blue-50 rounded-lg text-blue-800 text-sm border border-blue-100">
                                <strong>Low Inventory:</strong> Bottled Water (50 remaining).
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Helper Components ---

const StatCard = ({ title, value, subtext, icon, color }: {
    title: string, value: string, subtext: string, icon: React.ReactNode, color: string
}) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 relative overflow-hidden group hover:shadow-md transition-all">
        <div className="flex justify-between items-start z-10 relative">
            <div>
                <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
                <h3 className="text-3xl font-bold text-gray-800">{value}</h3>
                <p className="text-xs text-gray-400 mt-2">{subtext}</p>
            </div>
            <div className={`p-3 rounded-lg ${color} shadow-lg shadow-${color}/30 transform group-hover:scale-110 transition-transform`}>
                {icon}
            </div>
        </div>
        {/* Decorative background circle */}
        <div className={`absolute -bottom-4 -right-4 w-24 h-24 rounded-full ${color} opacity-5`}></div>
    </div>
);

const QuickActionBtn = ({ label, icon, color }: { label: string, icon: React.ReactNode, color: string }) => (
    <button className={`flex flex-col items-center justify-center p-4 rounded-xl transition-all ${color} font-medium text-sm gap-2 active:scale-95`}>
        {icon}
        {label}
    </button>
);

const RoomStatusRow = ({ label, count, color, width }: { label: string, count: number, color: string, width: string }) => (
    <div>
        <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600 font-medium">{label}</span>
            <span className="font-bold text-gray-800">{count}</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
            <div className={`h-full rounded-full ${color}`} style={{ width }}></div>
        </div>
    </div>
);



export default AdminDashboard;
