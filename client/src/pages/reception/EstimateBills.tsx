import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Plus, Search, Printer, Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface EstimateItem {
    id: number;
    description: string;
    quantity: number;
    rate: number;
    amount: number;
}

interface EstimateBill {
    id: number;
    guestName: string;
    guestPhone: string;
    billDate: string;
    totalAmount: number;
    notes: string;
    items: EstimateItem[];
    bookingId?: number | null;
    staff?: { name: string };
    booking?: Booking;
}

interface Booking {
    id: number;
    guest: { name: string; phone: string };
    room: { number: string; roomType: { name: string }; tariff: number };
    checkIn: string;
    expectedCheckOut: string;
}

const EstimateBills: React.FC = () => {
    const { token } = useAuth();
    const [bills, setBills] = useState<EstimateBill[]>([]);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [printMode, setPrintMode] = useState(false);
    const [selectedBill, setSelectedBill] = useState<EstimateBill | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        bookingId: '' as string | number,
        guestName: '',
        guestPhone: '',
        notes: '',
        items: [] as { description: string; quantity: number; rate: number; amount: number }[]
    });
    const [editingId, setEditingId] = useState<number | null>(null);

    // Item Input State
    const [currentItem, setCurrentItem] = useState({ description: '', quantity: 1, rate: 0 });
    const billRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        fetchBills();
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/reception/bookings', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setBookings(data);
        } catch (err) {
            console.error('Failed to fetch bookings', err);
        }
    };

    const fetchBills = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/reception/estimate-bills', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setBills(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleBookingSelect = (bookingId: string) => {
        const booking = bookings.find(b => b.id === parseInt(bookingId));
        if (!booking) {
            setFormData({ ...formData, bookingId: '', guestName: '', guestPhone: '' });
            return;
        }

        // Calculate nights stay
        const checkIn = new Date(booking.checkIn);
        const checkOut = new Date(booking.expectedCheckOut);
        const nights = Math.max(1, Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24)));

        const roomItem = {
            description: `Room ${booking.room.number} (${booking.room.roomType.name}) - ${nights} nights`,
            quantity: nights,
            rate: booking.room.tariff,
            amount: nights * booking.room.tariff
        };

        setFormData({
            ...formData,
            bookingId: booking.id,
            guestName: booking.guest.name,
            guestPhone: booking.guest.phone,
            items: [roomItem]
        });
    };

    const handleDownload = async () => {
        if (!billRef.current || !selectedBill) {
            alert('Bill data not ready for download.');
            return;
        }

        try {
            const element = billRef.current;
            const canvas = await html2canvas(element, {
                scale: 2, // Higher quality
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff',
                height: element.scrollHeight,
                windowHeight: element.scrollHeight
            });

            const imgData = canvas.toDataURL('image/png');

            // For 80mm POS width
            const pdf = new jsPDF({
                unit: 'mm',
                format: [80, (canvas.height * 80) / canvas.width],
                orientation: 'portrait'
            });

            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Estimate-Bill-${selectedBill.id}.pdf`);
            alert('PDF Downloaded successfully!');
        } catch (error) {
            console.error('Error generating PDF:', error);
            alert('Failed to generate PDF. Error: ' + (error instanceof Error ? error.message : String(error)));
        }
    };
    const handleAddItem = () => {
        if (!currentItem.description || currentItem.rate <= 0) return;
        const amount = currentItem.quantity * currentItem.rate;
        setFormData({
            ...formData,
            items: [...formData.items, { ...currentItem, amount }]
        });
        setCurrentItem({ description: '', quantity: 1, rate: 0 });
    };

    const handleRemoveItem = (index: number) => {
        const newItems = formData.items.filter((_, i) => i !== index);
        setFormData({ ...formData, items: newItems });
    };

    const calculateTotal = () => {
        return formData.items.reduce((sum, item) => sum + item.amount, 0);
    };

    const handleSubmit = async () => {
        if (!formData.guestName || formData.items.length === 0) {
            alert('Please fill required fields');
            return;
        }

        try {
            const url = editingId
                ? `http://localhost:5000/api/reception/estimate-bills/${editingId}`
                : 'http://localhost:5000/api/reception/estimate-bills';

            const method = editingId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    ...formData,
                    totalAmount: calculateTotal()
                })
            });

            if (res.ok) {
                setShowModal(false);
                resetForm();
                fetchBills();
            } else {
                alert('Failed to save estimate');
            }
        } catch (err) {
            console.error(err);
            alert('Error saving estimate');
        }
    };

    const handleView = (bill: EstimateBill) => {
        setFormData({
            bookingId: bill.bookingId || '',
            guestName: bill.guestName || '',
            guestPhone: bill.guestPhone || '',
            notes: bill.notes || '',
            items: bill.items.map(i => ({ ...i }))
        });
        setEditingId(bill.id);
        setShowModal(true);
    };

    const resetForm = () => {
        setFormData({ bookingId: '', guestName: '', guestPhone: '', notes: '', items: [] });
        setEditingId(null);
        setPrintMode(false);
        setSelectedBill(null);
    };

    const handlePreviewBill = (bill: EstimateBill) => {
        setSelectedBill(bill);
        setPrintMode(true);
    };

    const filteredBills = bills.filter(b =>
        b.guestName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.guestPhone?.includes(searchTerm)
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Estimate Bills</h2>
                    <p className="text-sm text-slate-500">Create and manage guest quotations</p>
                </div>
                <button
                    onClick={() => { resetForm(); setShowModal(true); }}
                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl shadow-lg hover:bg-blue-700 transition"
                >
                    <Plus className="w-4 h-4" /> Create Estimate
                </button>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search estimates..."
                        className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBills.map(bill => (
                    <div key={bill.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold">
                                    {bill.guestName?.[0] || 'G'}
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800">{bill.guestName}</h3>
                                    <p className="text-xs text-slate-500">{new Date(bill.billDate).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs font-bold">
                                #{bill.id}
                            </span>
                        </div>

                        <div className="space-y-2 mb-4">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Items</span>
                                <span className="font-medium text-slate-800">{bill.items.length}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Total Amount</span>
                                <span className="font-bold text-blue-600">रू{bill.totalAmount}</span>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex gap-2">
                            <button
                                onClick={() => handleView(bill)}
                                className="flex-1 py-2 text-sm font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg transition"
                            >
                                View / Edit
                            </button>
                            <button
                                onClick={() => handlePreviewBill(bill)}
                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                                title="Preview / Download"
                            >
                                <Download className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="px-6 py-4 bg-slate-900 text-white flex justify-between items-center">
                            <h3 className="font-bold text-lg">{editingId ? 'Edit Estimate' : 'New Estimate'}</h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">✕</button>
                        </div>

                        <div className="p-6 overflow-y-auto space-y-6 flex-1">
                            {!editingId && (
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Select Active Booking (Optional)</label>
                                    <select
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                                        value={formData.bookingId}
                                        onChange={e => handleBookingSelect(e.target.value)}
                                    >
                                        <option value="">-- Choose Booking --</option>
                                        {bookings.map(b => (
                                            <option key={b.id} value={b.id}>
                                                #{b.id} - {b.guest.name} (Room {b.room.number})
                                            </option>
                                        ))}
                                    </select>
                                    <p className="text-[10px] text-slate-400 italic">Selecting a booking will auto-fill details and room charges.</p>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Guest Name</label>
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                                        value={formData.guestName}
                                        onChange={e => setFormData({ ...formData, guestName: e.target.value })}
                                        placeholder="Full Name"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-xs font-bold text-slate-500 uppercase">Phone</label>
                                    <input
                                        type="tel"
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                                        value={formData.guestPhone}
                                        onChange={e => setFormData({ ...formData, guestPhone: e.target.value })}
                                        placeholder="Phone Number"
                                    />
                                </div>
                            </div>

                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                                <h4 className="font-bold text-sm text-slate-700 mb-3">Add Items</h4>
                                <div className="flex gap-2 mb-2">
                                    <input
                                        placeholder="Description"
                                        className="flex-[2] px-3 py-2 text-sm border border-slate-200 rounded-lg"
                                        value={currentItem.description}
                                        onChange={e => setCurrentItem({ ...currentItem, description: e.target.value })}
                                    />
                                    <input
                                        type="number" placeholder="Qty"
                                        className="w-16 px-3 py-2 text-sm border border-slate-200 rounded-lg"
                                        value={currentItem.quantity}
                                        onChange={e => setCurrentItem({ ...currentItem, quantity: parseFloat(e.target.value) })}
                                    />
                                    <input
                                        type="number" placeholder="Rate"
                                        className="w-24 px-3 py-2 text-sm border border-slate-200 rounded-lg"
                                        value={currentItem.rate}
                                        onChange={e => setCurrentItem({ ...currentItem, rate: parseFloat(e.target.value) })}
                                    />
                                    <button
                                        onClick={handleAddItem}
                                        className="px-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                    >
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </div>

                                <div className="space-y-2 max-h-40 overflow-y-auto mt-4">
                                    {formData.items.map((item, idx) => (
                                        <div key={idx} className="flex justify-between items-center bg-white p-2 rounded border border-slate-100 text-sm">
                                            <span>{item.description} ({item.quantity} x {item.rate})</span>
                                            <div className="flex items-center gap-3">
                                                <span className="font-bold">रू{item.amount}</span>
                                                <button onClick={() => handleRemoveItem(idx)} className="text-red-400 hover:text-red-500">✕</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex justify-end text-xl font-bold text-slate-800">
                                Total: रू{calculateTotal()}
                            </div>
                        </div>

                        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
                            <button onClick={() => setShowModal(false)} className="px-5 py-2 text-slate-600 hover:bg-slate-200 rounded-lg">Cancel</button>
                            <button onClick={handleSubmit} className="px-5 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg shadow-lg">Save Estimate</button>
                        </div>
                    </div>
                </div>
            )}
            {/* Print Preview Modal */}
            {printMode && selectedBill && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setPrintMode(false)}></div>
                    <div className="relative bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-hidden flex flex-col">
                        <div className="p-6 border-b flex justify-between items-center bg-slate-50 print:hidden text-slate-900">
                            <h3 className="font-black text-lg flex items-center gap-2">
                                <Printer size={20} className="text-blue-600" />
                                Preview Quotation
                            </h3>
                            <div className="flex gap-3">
                                <button
                                    onClick={handleDownload}
                                    className="px-6 py-2 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition flex items-center gap-2 shadow-lg shadow-green-100"
                                >
                                    <Download size={18} /> Download PDF
                                </button>
                                <button onClick={() => setPrintMode(false)} className="p-2 hover:bg-slate-200 rounded-lg transition text-slate-400">✕</button>
                            </div>
                        </div>

                        <div ref={billRef} className="p-10 overflow-y-auto bg-white print:p-0 print:m-0" id="printable-bill" style={{ color: '#0f172a', backgroundColor: '#ffffff' }}>
                            <style>
                                {`
                                /* Use standard colors for html2canvas compatibility */
                                #printable-bill * {
                                    color-scheme: light;
                                }
                                @media print {
                                    @page {
                                        margin: 0;
                                        size: 80mm auto;
                                    }
                                    /* Hide everything by default */
                                    body * {
                                        visibility: hidden;
                                    }
                                    /* Show only the printable bill and its content */
                                    #printable-bill, #printable-bill * {
                                        visibility: visible;
                                    }
                                    /* Position the printable bill at the very top left */
                                    #printable-bill {
                                        position: absolute !important;
                                        left: 0 !important;
                                        top: 0 !important;
                                        width: 80mm !important;
                                        margin: 0 !important;
                                        padding: 5mm !important;
                                        visibility: visible !important;
                                        background: white !important;
                                    }
                                    /* Hide the modal background, buttons, and close icon */
                                    .fixed, .bg-slate-900\/60, .print\:hidden {
                                        display: none !important;
                                    }
                                }
                                `}
                            </style>
                            {/* POS Bill Header */}
                            <div className="text-center border-b-2 pb-4 mb-4" style={{ borderColor: '#0f172a' }}>
                                <h1 className="text-xl font-black uppercase tracking-tighter mb-1" style={{ color: '#0f172a' }}>Hotel Narvada INN</h1>
                                <p className="text-[11px] font-bold" style={{ color: '#475569' }}>Krishna Mandir Damak</p>
                                <p className="text-[11px]" style={{ color: '#475569' }}>9804907539</p>
                                <div className="mt-2 inline-block px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest" style={{ backgroundColor: '#0f172a', color: '#ffffff' }}>
                                    Quotation
                                </div>
                            </div>

                            {/* Guest & Bill Details */}
                            <div className="space-y-1.5 mb-4 text-[11px]">
                                <div className="flex justify-between">
                                    <span className="font-bold uppercase tracking-tighter" style={{ color: '#64748b' }}>Bill No:</span>
                                    <span className="font-black" style={{ color: '#0f172a' }}>EST-{selectedBill.id.toString().padStart(4, '0')}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="font-bold uppercase tracking-tighter" style={{ color: '#64748b' }}>Date:</span>
                                    <span className="font-medium" style={{ color: '#0f172a' }}>{new Date(selectedBill.billDate).toLocaleDateString()}</span>
                                </div>
                                <div className="mt-2 pt-2 border-t" style={{ borderTopColor: '#e2e8f0' }}>
                                    <div className="flex justify-between">
                                        <span className="font-bold uppercase tracking-tighter" style={{ color: '#64748b' }}>Guest:</span>
                                        <span className="font-black text-right" style={{ color: '#0f172a' }}>{selectedBill.guestName}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="font-bold uppercase tracking-tighter" style={{ color: '#64748b' }}>Contact:</span>
                                        <span className="font-medium" style={{ color: '#0f172a' }}>{selectedBill.guestPhone}</span>
                                    </div>
                                </div>
                            </div>

                            {/* POS Items Table */}
                            <table className="w-full mb-6 text-[11px]">
                                <thead className="border-b-2" style={{ borderColor: '#0f172a' }}>
                                    <tr className="text-left font-black uppercase text-[9px] tracking-widest" style={{ color: '#0f172a' }}>
                                        <th className="py-2">Description</th>
                                        <th className="py-2 text-right">Qty</th>
                                        <th className="py-2 text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedBill.items.map((item, idx) => (
                                        <tr key={idx} className="border-b" style={{ borderBottomColor: '#f1f5f9' }}>
                                            <td className="py-2.5 pr-2 leading-tight font-medium" style={{ color: '#1e293b' }}>
                                                {item.description}
                                                <div className="text-[9px] mt-0.5" style={{ color: '#94a3b8' }}>Rate: रू{item.rate}</div>
                                            </td>
                                            <td className="py-2.5 text-right align-top font-medium" style={{ color: '#1e293b' }}>{item.quantity}</td>
                                            <td className="py-2.5 text-right font-black align-top" style={{ color: '#0f172a' }}>रू{item.amount}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {/* POS Totals */}
                            <div className="border-t-2 pt-3 mb-8" style={{ borderTopColor: '#0f172a' }}>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs font-black uppercase tracking-widest" style={{ color: '#0f172a' }}>Grand Total</span>
                                    <span className="text-xl font-black" style={{ color: '#0f172a' }}>रू{selectedBill.totalAmount}</span>
                                </div>
                            </div>

                            {/* POS Footer */}
                            <div className="text-center">
                                <div className="pt-4 pb-6 border-t" style={{ borderTopColor: '#e2e8f0' }}>
                                    <div className="h-10 mb-2"></div>
                                    <p className="text-[9px] font-black uppercase tracking-widest" style={{ color: '#94a3b8' }}>Authorized Sign</p>
                                </div>
                                <div className="py-3 rounded" style={{ backgroundColor: '#f8fafc' }}>
                                    <p className="text-[10px] font-bold uppercase tracking-tighter mb-1" style={{ color: '#1e293b' }}>Thank You!</p>
                                    <p className="text-[8px] uppercase tracking-widest" style={{ color: '#64748b' }}>Visit Us Again</p>
                                </div>
                                <p className="text-[7px] mt-4 uppercase tracking-widest font-medium" style={{ color: '#94a3b8' }}>
                                    Computer Generated Quotation
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EstimateBills;
