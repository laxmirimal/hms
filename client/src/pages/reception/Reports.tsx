import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FileDown, Calendar, Database, FileSpreadsheet } from 'lucide-react';

const Reports: React.FC = () => {
    const { token } = useAuth();
    const [exportType, setExportType] = useState('bookings');
    const [exportDate, setExportDate] = useState(new Date().toISOString().split('T')[0]);
    const [loading, setLoading] = useState(false);

    const handleExport = async () => {
        setLoading(true);
        try {
            const queryParams = new URLSearchParams({
                type: exportType,
                ...(exportType !== 'guests' && exportType !== 'parties' && { date: exportDate })
            });

            const response = await fetch(`http://localhost:5000/api/reception/export?${queryParams}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (!response.ok) throw new Error('Export failed');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `export-${exportType}-${exportDate}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error(error);
            alert('Failed to download report');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-slate-800">Reports & Exports</h2>
                <p className="text-sm text-slate-500">Download daily reports and data records</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Export Card */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                            <FileSpreadsheet className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800">Data Export</h3>
                            <p className="text-xs text-slate-500">Download data as CSV format</p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-slate-600">Report Type</label>
                            <select
                                value={exportType}
                                onChange={(e) => setExportType(e.target.value)}
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                            >
                                <option value="bookings">Daily Bookings Report</option>
                                <option value="purchase-bills">Daily Purchase Bills</option>
                                <option value="guests">All Guests List</option>
                                <option value="parties">All Parties List</option>
                            </select>
                        </div>

                        {/* Date Picker (Hidden for non-date types) */}
                        {(exportType === 'bookings' || exportType === 'purchase-bills') && (
                            <div className="space-y-1">
                                <label className="text-xs font-medium text-slate-600">Select Date</label>
                                <div className="relative">
                                    <input
                                        type="date"
                                        value={exportDate}
                                        onChange={(e) => setExportDate(e.target.value)}
                                        className="w-full px-3 py-2 pl-9 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                                    />
                                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                                </div>
                            </div>
                        )}

                        <div className="pt-2">
                            <button
                                onClick={handleExport}
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-sm font-medium transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <FileDown className="w-4 h-4" />
                                )}
                                Download CSV
                            </button>
                        </div>
                    </div>
                </div>

                {/* Info Card */}
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-6 rounded-2xl shadow-lg text-white">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                            <Database className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="font-bold text-lg">Export Information</h3>
                    </div>
                    <p className="text-blue-100 text-sm mb-6 leading-relaxed">
                        Data exports are generated in CSV format which can be opened in Microsoft Excel, Google Sheets, or any spreadsheet software.
                    </p>
                    <ul className="space-y-2 text-sm text-blue-50">
                        <li className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-blue-300 rounded-full"></span>
                            Bookings report includes guest info & payments
                        </li>
                        <li className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-blue-300 rounded-full"></span>
                            Purchase bills include item details
                        </li>
                        <li className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-blue-300 rounded-full"></span>
                            Guest list contains sensitive contact info
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Reports;
