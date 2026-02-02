import React from 'react';

interface Props {
    order: any;
}

const BillPrint: React.FC<Props> = ({ order }) => {
    if (!order) return null;

    return (
        <div id="bill-print-area" className="hidden print:block w-[75mm] text-black font-mono p-2 bg-white antialiased">
            <div className="text-center mb-2 border-b-2 pb-2 border-black border-dashed">
                <h2 className="text-lg font-black tracking-tighter italic">HOTEL NARVADA</h2>
                <p className="text-[10px] font-bold uppercase tracking-widest leading-none mt-1">Gourmet Experience</p>
                <p className="text-[8px] mt-1 opacity-70">Tax Invoice / Bill</p>
            </div>

            <div className="text-[9px] space-y-0.5 mb-2 py-1">
                <div className="flex justify-between">
                    <span className="font-bold">Bill NO: #{order.id}</span>
                    <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between font-black">
                    <span className="uppercase">{order.table ? `Table: ${order.table.number}` : `Room: ${order.roomNumber}`}</span>
                    <span>{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                {order.guestName && (
                    <div className="border-t border-black/10 pt-1 mt-1">
                        <span className="font-bold">Guest:</span> {order.guestName}
                    </div>
                )}
            </div>

            <table className="w-full text-[9px] border-y-2 border-black border-dashed mb-3">
                <thead>
                    <tr className="border-b border-black border-dashed">
                        <th className="text-left py-1 uppercase font-black">Item</th>
                        <th className="text-center py-1 uppercase font-black">Qty</th>
                        <th className="text-right py-1 uppercase font-black">Total</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                    {order.items.map((item: any, i: number) => (
                        <tr key={i}>
                            <td className="py-1.5 leading-tight font-medium uppercase">{item.menuItem.name}</td>
                            <td className="text-center py-1.5 font-bold">x{item.quantity}</td>
                            <td className="text-right py-1.5 font-black">{(item.price * item.quantity).toFixed(0)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="text-[10px] font-black space-y-1">
                <div className="flex justify-between items-center bg-black/5 p-1">
                    <span className="uppercase tracking-widest text-[8px]">Net Amount</span>
                    <span className="text-sm italic">रु {order.totalAmount.toFixed(0)}</span>
                </div>
                <div className="flex justify-between items-center border-t-2 border-black border-dashed pt-2 mt-2">
                    <span className="text-xs uppercase tracking-tighter">Grand Total</span>
                    <span className="text-lg font-black tracking-tighter italic">रु {order.totalAmount.toFixed(0)}</span>
                </div>
            </div>

            <div className="text-center mt-6 pt-3 border-t-2 border-black border-dashed opacity-80">
                <p className="text-[8px] font-bold italic tracking-wider">THANKS FOR VISITING NARVADA!</p>
                <div className="flex justify-center items-center space-x-1 mt-2">
                    <div className="h-0.5 w-4 bg-black rounded-full"></div>
                    <p className="text-[6px] font-black uppercase text-gray-500">Service by Sabin</p>
                    <div className="h-0.5 w-4 bg-black rounded-full"></div>
                </div>
            </div>
        </div>
    );
};

export default BillPrint;
