
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, Save, RefreshCw } from 'lucide-react';

interface Permission {
    id: number;
    code: string;
    description: string;
}

const ROLES = ['ADMIN', 'SUB_ADMIN', 'RECEPTIONIST', 'WAITER', 'KITCHEN', 'HOUSEKEEPING'];

const PermissionsPage: React.FC = () => {
    const { token } = useAuth();
    const [permissions, setPermissions] = useState<Permission[]>([]);
    const [selectedRole, setSelectedRole] = useState('WAITER');
    const [rolePermissions, setRolePermissions] = useState<number[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    useEffect(() => {
        fetchPermissions();
    }, []);

    // Fetch available system permissions
    const fetchPermissions = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/super-admin/permissions', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setPermissions(data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    // When role changes, we could ideally fetch existing permissions for that role.
    // However, since permissions are per-user, this "Bulk Update" tool allows setting a standard.
    // For UI clarity, we'll start with empty or we could fetch ONE user of that role to show 'current typical' state.
    // To keep it simple and robust as a "Reset/Enforce" tool, we will start fresh or maintain selection.
    // Let's implement a "Load from Role" feature later if needed. For now, it's an enforcement tool.

    const togglePermission = (id: number) => {
        setRolePermissions(prev =>
            prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]
        );
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage(null);
        try {
            const res = await fetch('http://localhost:5000/api/super-admin/permissions/bulk-update', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    role: selectedRole,
                    permissionIds: rolePermissions
                })
            });

            const data = await res.json();

            if (res.ok) {
                setMessage({ type: 'success', text: data.message });
            } else {
                setMessage({ type: 'error', text: data.error || 'Failed to update' });
            }
        } catch (err) {
            console.error(err);
            setMessage({ type: 'error', text: 'Failed to connect to server' });
        } finally {
            setSaving(false);
        }
    };

    const handleSelectAll = () => {
        setRolePermissions(permissions.map(p => p.id));
    };

    const handleDeselectAll = () => {
        setRolePermissions([]);
    };

    if (loading) return <div>Loading...</div>;

    // Group permissions by category (inferred from code prefix)
    const groupedPermissions: { [key: string]: Permission[] } = {};
    permissions.forEach(p => {
        const prefix = p.code.split('_')[1] || 'OTHER'; // Simple heuristic
        if (!groupedPermissions[prefix]) groupedPermissions[prefix] = [];
        groupedPermissions[prefix].push(p);
    });

    return (
        <div className="max-w-6xl mx-auto">
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center">
                        <Shield className="mr-2 h-6 w-6 text-blue-600" />
                        Permission Control
                    </h2>
                    <p className="text-gray-600 text-sm mt-1">
                        Enforce permissions for all users in a specific role.
                    </p>
                </div>

                <div className="flex bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
                    {ROLES.slice(0, 3).map(role => (
                        <button
                            key={role}
                            onClick={() => setSelectedRole(role)}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition ${selectedRole === role
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            {role}
                        </button>
                    ))}
                    {/* Dropdown for others if list is long, or just list all if short enough */}
                    {ROLES.slice(3).map(role => (
                        <button
                            key={role}
                            onClick={() => setSelectedRole(role)}
                            className={`px-4 py-2 text-sm font-medium rounded-md transition ${selectedRole === role
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            {role}
                        </button>
                    ))}
                </div>
            </div>

            {message && (
                <div className={`p-4 rounded-lg mb-6 ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
                    }`}>
                    {message.text}
                </div>
            )}

            <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                    <h3 className="font-semibold text-gray-700">
                        Configure Permissions for <span className="text-blue-600 font-bold">{selectedRole}</span>
                    </h3>
                    <div className="space-x-2">
                        <button onClick={handleSelectAll} className="text-xs text-blue-600 hover:underline">Select All</button>
                        <span className="text-gray-300">|</span>
                        <button onClick={handleDeselectAll} className="text-xs text-gray-500 hover:underline">Deselect All</button>
                    </div>
                </div>

                <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {Object.entries(groupedPermissions).map(([category, perms]) => (
                            <div key={category} className="border rounded-lg p-4 bg-gray-50/50">
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                                    {category === 'OTHER' ? 'General' : category} Management
                                </h4>
                                <div className="space-y-3">
                                    {perms.map(p => (
                                        <label key={p.id} className="flex items-start cursor-pointer group">
                                            <div className="relative flex items-center h-5">
                                                <input
                                                    type="checkbox"
                                                    checked={rolePermissions.includes(p.id)}
                                                    onChange={() => togglePermission(p.id)}
                                                    className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 rounded transition"
                                                />
                                            </div>
                                            <div className="ml-3 text-sm">
                                                <span className={`font-medium block ${rolePermissions.includes(p.id) ? 'text-gray-900' : 'text-gray-500'}`}>
                                                    {p.code}
                                                </span>
                                                <span className="text-gray-500 text-xs block mt-0.5">
                                                    {p.description}
                                                </span>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex justify-end">
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className={`flex items-center px-6 py-2.5 rounded-lg text-white font-medium shadow-sm transition
                            ${saving ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'}
                        `}
                    >
                        {saving ? (
                            <>
                                <RefreshCw className="animate-spin h-5 w-5 mr-2" />
                                Applying...
                            </>
                        ) : (
                            <>
                                <Save className="h-5 w-5 mr-2" />
                                Apply to All {selectedRole}s
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PermissionsPage;
