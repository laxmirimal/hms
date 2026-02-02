import React from 'react';

const KitchenDashboard: React.FC = () => {
    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Active Orders</h2>
                <span className="text-sm bg-green-100 text-green-800 px-3 py-1 rounded-full">-- Orders Pending</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {/* Mock Order Card */}
                <div className="bg-white border rounded shadow-sm overflow-hidden">
                    <div className="bg-yellow-100 p-3 border-b flex justify-between items-center">
                        <span className="font-bold text-gray-800">Table 5</span>
                        <span className="text-xs text-gray-500">2 mins ago</span>
                    </div>
                    <div className="p-3">
                        <ul className="space-y-2 text-sm">
                            <li className="flex justify-between">
                                <span>2x Chicken Burger</span>
                            </li>
                            <li className="flex justify-between">
                                <span>1x French Fries</span>
                            </li>
                        </ul>
                    </div>
                    <div className="p-3 bg-gray-50 border-t">
                        <button className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded text-sm font-medium">
                            Mark Ready
                        </button>
                    </div>
                </div>
            </div>

            {/* Empty State */}
            {/* <div className="text-center py-20 text-gray-500">No active orders</div> */}
        </div>
    );
};

export default KitchenDashboard;
