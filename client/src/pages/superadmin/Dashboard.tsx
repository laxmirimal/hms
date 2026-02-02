import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Users, Shield, Settings, Database, Activity } from 'lucide-react';

const SuperAdminDashboard: React.FC = () => {
    const { token } = useAuth();
    const [stats, setStats] = useState({
        partyCount: 0,
        roomStats: { total: 0, occupied: 0, available: 0 },
        staffCount: 0,
        inventoryStats: { totalBills: 0 },
        recentActivities: [],
        totalUsers: 0,
        totalPermissions: 0,
        systemHealth: 'Good'
    });

    useEffect(() => {
        fetchStats();
    }, []);


    const fetchStats = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/super-admin/stats/dashboard', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();

            setStats({
                partyCount: data.partyCount,
                roomStats: data.roomStats,
                staffCount: data.staffCount,
                inventoryStats: data.inventoryStats,
                recentActivities: data.recentActivities || [],
                // Mapping legacy fields if any component still relies on them (optional cleanup later)
                totalUsers: data.staffCount,
                totalPermissions: 0, // removed from view
                systemHealth: 'Good'
            });
        } catch (err) {
            console.error('Failed to fetch stats:', err);
        }
    };


    return (
        <div>
            <div className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900">System Overview</h2>
                <p className="text-gray-600 mt-1">Monitor and manage your hotel management system</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Party Summary */}
                <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Total Parties</p>
                            <p className="text-3xl font-bold text-orange-600 mt-2">{stats.partyCount}</p>
                            <p className="text-xs text-gray-500 mt-1">Suppliers & Customers</p>
                        </div>
                        <Users className="h-12 w-12 text-orange-500 opacity-80" />
                    </div>
                </div>

                {/* Rooms Summary */}
                <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Rooms Status</p>
                            <div className="flex gap-4 mt-2">
                                <div>
                                    <span className="text-2xl font-bold text-green-600">{stats.roomStats.available}</span>
                                    <span className="text-xs text-gray-500 block">Avail</span>
                                </div>
                                <div>
                                    <span className="text-2xl font-bold text-red-600">{stats.roomStats.occupied}</span>
                                    <span className="text-xs text-gray-500 block">Occ</span>
                                </div>
                            </div>
                        </div>
                        <Shield className="h-12 w-12 text-blue-500 opacity-80" /> {/* Using Shield as placeholder, ideally 'Bed' icon */}
                    </div>
                </div>

                {/* Staff Summary */}
                <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Total Staff</p>
                            <p className="text-3xl font-bold text-blue-600 mt-2">{stats.staffCount}</p>
                            <p className="text-xs text-gray-500 mt-1">Active Users</p>
                        </div>
                        <Users className="h-12 w-12 text-blue-500 opacity-80" />
                    </div>
                </div>

                {/* Inventory Summary */}
                <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Inventory</p>
                            <p className="text-3xl font-bold text-purple-600 mt-2">{stats.inventoryStats.totalBills}</p>
                            <p className="text-xs text-gray-500 mt-1">Purchase Bills</p>
                        </div>
                        <Database className="h-12 w-12 text-purple-500 opacity-80" />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Local Quick Actions */}
                <div className="bg-white rounded-lg shadow p-6 lg:col-span-2">
                    <h3 className="text-xl font-bold mb-4 flex items-center">
                        <Settings className="h-6 w-6 mr-2 text-gray-700" />
                        Quick Actions
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button
                            onClick={() => window.location.href = '/super-admin/users'}
                            className="p-4 border-2 border-blue-200 rounded-lg hover:bg-blue-50 transition text-left flex items-start space-x-3"
                        >
                            <div className="bg-blue-100 p-2 rounded-full">
                                <Users className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-900">Manage Users</h4>
                                <p className="text-sm text-gray-600">Add staff or update roles</p>
                            </div>
                        </button>

                        <button
                            onClick={() => window.location.href = '/super-admin/permissions'}
                            className="p-4 border-2 border-green-200 rounded-lg hover:bg-green-50 transition text-left flex items-start space-x-3"
                        >
                            <div className="bg-green-100 p-2 rounded-full">
                                <Shield className="h-6 w-6 text-green-600" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-900">Permission Control</h4>
                                <p className="text-sm text-gray-600">Bulk update role permissions</p>
                            </div>
                        </button>

                        <button
                            onClick={() => window.location.href = '/super-admin/inventory'}
                            className="p-4 border-2 border-purple-200 rounded-lg hover:bg-purple-50 transition text-left flex items-start space-x-3"
                        >
                            <div className="bg-purple-100 p-2 rounded-full">
                                <Database className="h-6 w-6 text-purple-600" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-900">Inventory Oversight</h4>
                                <p className="text-sm text-gray-600">View stocks and bills</p>
                            </div>
                        </button>

                        <button
                            onClick={() => window.location.href = '/super-admin/reports'}
                            className="p-4 border-2 border-orange-200 rounded-lg hover:bg-orange-50 transition text-left flex items-start space-x-3"
                        >
                            <div className="bg-orange-100 p-2 rounded-full">
                                <Activity className="h-6 w-6 text-orange-600" />
                            </div>
                            <div>
                                <h4 className="font-semibold text-gray-900">Financial Reports</h4>
                                <p className="text-sm text-gray-600">Check revenue & expenses</p>
                            </div>
                        </button>
                    </div>
                </div>

                {/* Recent Activity Feed */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-xl font-bold mb-4 flex items-center">
                        <Activity className="h-6 w-6 mr-2 text-gray-700" />
                        Recent Activity
                    </h3>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto">
                        {stats.recentActivities.length > 0 ? (
                            stats.recentActivities.map((log: any) => (
                                <div key={log.id} className="border-b border-gray-100 pb-3 last:border-0 last:pb-0">
                                    <p className="text-sm font-semibold text-gray-800">{log.action.replace('_', ' ')}</p>
                                    <p className="text-xs text-gray-500">
                                        by <span className="font-medium text-blue-600">{log.user?.name || 'Unknown'}</span>
                                        <span className="mx-1">•</span>
                                        {new Date(log.timestamp).toLocaleDateString()}
                                    </p>
                                    {log.resource && (
                                        <p className="text-xs text-gray-400 mt-1">
                                            on {log.resource} #{log.resourceId}
                                        </p>
                                    )}
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-gray-500 text-center py-4">No recent activities recorded.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SuperAdminDashboard;
