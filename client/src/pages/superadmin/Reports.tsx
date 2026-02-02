import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { TrendingUp, TrendingDown, DollarSign, CreditCard, Calendar } from 'lucide-react';

interface FinancialData {
    income: number;
    expense: number;
    profit: number;
    credits: number;
    debits: number;
    bookingsCount: number;
    purchaseBillsCount: number;
}

const Reports: React.FC = () => {
    const { token } = useAuth();
    const [data, setData] = useState<FinancialData>({
        income: 0,
        expense: 0,
        profit: 0,
        credits: 0,
        debits: 0,
        bookingsCount: 0,
        purchaseBillsCount: 0
    });
    const [loading, setLoading] = useState(true);
    const [dateFilter, setDateFilter] = useState('month');
    const [customDates, setCustomDates] = useState({
        startDate: '',
        endDate: ''
    });

    useEffect(() => {
        fetchFinancialData();
    }, [dateFilter, customDates]);

    const getDateRange = () => {
        const now = new Date();
        let startDate, endDate;

        switch (dateFilter) {
            case 'today':
                startDate = new Date(now.setHours(0, 0, 0, 0));
                endDate = new Date(now.setHours(23, 59, 59, 999));
                break;
            case 'week':
                startDate = new Date(now.setDate(now.getDate() - 7));
                endDate = new Date();
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
                break;
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1);
                endDate = new Date(now.getFullYear(), 11, 31);
                break;
            case 'custom':
                if (customDates.startDate && customDates.endDate) {
                    startDate = new Date(customDates.startDate);
                    endDate = new Date(customDates.endDate);
                } else {
                    return {};
                }
                break;
            default:
                return {};
        }

        return {
            startDate: startDate?.toISOString(),
            endDate: endDate?.toISOString()
        };
    };

    const fetchFinancialData = async () => {
        try {
            const dateRange = getDateRange();
            const params = new URLSearchParams();
            if (dateRange.startDate) params.append('startDate', dateRange.startDate);
            if (dateRange.endDate) params.append('endDate', dateRange.endDate);

            const res = await fetch(`http://localhost:5000/api/reports/financial?${params}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const result = await res.json();
            setData(result);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <div className="mb-6">
                <h2 className="text-2xl font-bold mb-4">Financial Reports</h2>

                {/* Date Filter */}
                <div className="bg-white p-4 rounded-lg shadow mb-6">
                    <div className="flex items-center gap-4 flex-wrap">
                        <Calendar className="h-5 w-5 text-gray-600" />
                        <div className="flex gap-2">
                            <button
                                onClick={() => setDateFilter('today')}
                                className={`px-4 py-2 rounded ${dateFilter === 'today' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                            >
                                Today
                            </button>
                            <button
                                onClick={() => setDateFilter('week')}
                                className={`px-4 py-2 rounded ${dateFilter === 'week' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                            >
                                This Week
                            </button>
                            <button
                                onClick={() => setDateFilter('month')}
                                className={`px-4 py-2 rounded ${dateFilter === 'month' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                            >
                                This Month
                            </button>
                            <button
                                onClick={() => setDateFilter('year')}
                                className={`px-4 py-2 rounded ${dateFilter === 'year' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                            >
                                This Year
                            </button>
                            <button
                                onClick={() => setDateFilter('custom')}
                                className={`px-4 py-2 rounded ${dateFilter === 'custom' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
                            >
                                Custom
                            </button>
                        </div>

                        {dateFilter === 'custom' && (
                            <div className="flex gap-2 items-center">
                                <input
                                    type="date"
                                    value={customDates.startDate}
                                    onChange={(e) => setCustomDates({ ...customDates, startDate: e.target.value })}
                                    className="px-3 py-2 border border-gray-300 rounded"
                                />
                                <span>to</span>
                                <input
                                    type="date"
                                    value={customDates.endDate}
                                    onChange={(e) => setCustomDates({ ...customDates, endDate: e.target.value })}
                                    className="px-3 py-2 border border-gray-300 rounded"
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {/* Total Income */}
                    <div className="bg-white p-6 rounded-lg shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Income</p>
                                <p className="text-3xl font-bold text-green-600 mt-2">रू{data.income.toFixed(2)}</p>
                                <p className="text-xs text-gray-500 mt-1">{data.bookingsCount} bookings</p>
                            </div>
                            <TrendingUp className="h-12 w-12 text-green-500 opacity-80" />
                        </div>
                    </div>

                    {/* Total Expense */}
                    <div className="bg-white p-6 rounded-lg shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Expense</p>
                                <p className="text-3xl font-bold text-red-600 mt-2">रू{data.expense.toFixed(2)}</p>
                                <p className="text-xs text-gray-500 mt-1">{data.purchaseBillsCount} bills</p>
                            </div>
                            <TrendingDown className="h-12 w-12 text-red-500 opacity-80" />
                        </div>
                    </div>

                    {/* Profit/Loss */}
                    <div className="bg-white p-6 rounded-lg shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Profit / Loss</p>
                                <p className={`text-3xl font-bold mt-2 ${data.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    रू{data.profit.toFixed(2)}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    {data.profit >= 0 ? 'Profit' : 'Loss'}
                                </p>
                            </div>
                            <DollarSign className={`h-12 w-12 opacity-80 ${data.profit >= 0 ? 'text-green-500' : 'text-red-500'}`} />
                        </div>
                    </div>

                    {/* Credits & Debits */}
                    <div className="bg-white p-6 rounded-lg shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Credits (Unpaid)</p>
                                <p className="text-2xl font-bold text-orange-600 mt-2">रू{data.credits.toFixed(2)}</p>
                                <p className="text-sm font-medium text-gray-600 mt-3">Debits (Advances)</p>
                                <p className="text-2xl font-bold text-blue-600">रू{data.debits.toFixed(2)}</p>
                            </div>
                            <CreditCard className="h-12 w-12 text-purple-500 opacity-80" />
                        </div>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h3 className="text-lg font-bold mb-4">Financial Summary</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center pb-2 border-b">
                                <span className="text-gray-600">Revenue (Income)</span>
                                <span className="font-semibold text-green-600">रू{data.income.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center pb-2 border-b">
                                <span className="text-gray-600">Expenses</span>
                                <span className="font-semibold text-red-600">-रू{data.expense.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center pb-2 border-b font-bold">
                                <span className="text-gray-900">Net Profit/Loss</span>
                                <span className={data.profit >= 0 ? 'text-green-600' : 'text-red-600'}>
                                    रू{data.profit.toFixed(2)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center pt-2">
                                <span className="text-gray-600">Profit Margin</span>
                                <span className="font-semibold">
                                    {data.income > 0 ? ((data.profit / data.income) * 100).toFixed(1) : 0}%
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow">
                        <h3 className="text-lg font-bold mb-4">Outstanding Amounts</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center pb-2 border-b">
                                <span className="text-gray-600">Unpaid Purchase Bills</span>
                                <span className="font-semibold text-orange-600">रू{data.credits.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center pb-2 border-b">
                                <span className="text-gray-600">Advance Payments Received</span>
                                <span className="font-semibold text-blue-600">रू{data.debits.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center pt-2">
                                <span className="text-gray-600">Net Outstanding</span>
                                <span className="font-semibold">
                                    रू{(data.credits - data.debits).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Reports;
