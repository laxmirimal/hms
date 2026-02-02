import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/auth/Login';

// Layouts
import AdminLayout from './layouts/AdminLayout';
import SuperAdminLayout from './layouts/SuperAdminLayout';
import ReceptionLayout from './layouts/ReceptionLayout';
import KitchenLayout from './layouts/KitchenLayout';
import HousekeepingLayout from './layouts/HousekeepingLayout';

// Dashboards
import AdminDashboard from './pages/admin/Dashboard';
import SuperAdminDashboard from './pages/superadmin/Dashboard';
import UserManagement from './pages/superadmin/UserManagement';
import RoomManagement from './pages/superadmin/RoomManagement';
import Reports from './pages/superadmin/Reports';
import InventoryOverview from './pages/superadmin/InventoryOverview';
import PermissionsPage from './pages/superadmin/Permissions';
import GuestManagement from './pages/superadmin/GuestManagement';
import ReceptionDashboard from './pages/reception/Dashboard';
import ReceptionBookings from './pages/reception/Bookings';
import ReceptionGuests from './pages/reception/Guests';
import ReceptionRooms from './pages/reception/Rooms';
// import ReceptionInventory from './pages/reception/Inventory';
import KitchenDashboard from './pages/kitchen/Dashboard';
import HousekeepingDashboard from './pages/housekeeping/Dashboard';
import PurchaseBills from './pages/reception/PurchaseBills';
import Parties from './pages/reception/Parties';
import ReceptionReports from './pages/reception/Reports';
import EstimateBills from './pages/reception/EstimateBills';

// Restaurant Management
import MenuManagement from './pages/superadmin/restaurant/MenuManagement';
import TableManagement from './pages/superadmin/restaurant/TableManagement';
import OrderViewer from './pages/superadmin/restaurant/OrderViewer';
import RestaurantTransactions from './pages/superadmin/restaurant/RestaurantTransactions';
import RestaurantDiscounts from './pages/superadmin/restaurant/DiscountManagement';
import QRMenu from './pages/public/QRMenu';

// Reception
import OrderManagement from './pages/reception/OrderManagement';

// Waiter
import WaiterOrders from './pages/waiter/Orders';
import WaiterCheckout from './pages/waiter/Checkout';
import WaiterDashboard from './pages/waiter/Dashboard';
import WaiterLayout from './layouts/WaiterLayout';





const ProtectedRoute = ({ children, roles }: { children: React.ReactNode, roles?: string[] }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;

  // Superadmin can access everything (optional, or stick to explicit roles)
  if (user.role === 'SUPERADMIN') {
    // Logic to allow superadmin to view other panels if needed, 
    // but for now let's keep them in their own panel unless they navigate explicitly?
    // Actually, standard RBAC often lets higher roles access lower ones.
    // But for distinct panels, we usually want explicit access.
    // Let's just check if the user's role is in the allowed `roles` list.
  }

  if (roles && !roles.includes(user.role) && user.role !== 'SUPERADMIN') {
    return <Navigate to="/unauthorized" />;
  }

  return children;
};

import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<div>Unauthorized</div>} />

        {/* Super Admin Routes */}
        <Route path="/super-admin/*" element={
          <ProtectedRoute roles={['SUPERADMIN']}>
            <SuperAdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<SuperAdminDashboard />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="rooms" element={<RoomManagement />} />
          <Route path="inventory" element={<InventoryOverview />} />
          <Route path="reports" element={<Reports />} />
          <Route path="guests" element={<GuestManagement />} />
          <Route path="permissions" element={<PermissionsPage />} />

          {/* Restaurant Routes */}
          <Route path="restaurant/menu" element={<MenuManagement />} />
          <Route path="restaurant/tables" element={<TableManagement />} />
          <Route path="restaurant/orders" element={<OrderViewer />} />
          <Route path="restaurant/discounts" element={<RestaurantDiscounts />} />
          <Route path="restaurant/transactions" element={<RestaurantTransactions />} />

          <Route path="*" element={<Navigate to="/super-admin" />} />
        </Route>

        {/* Hotel Manager (Admin) Routes */}
        <Route path="/admin/*" element={
          <ProtectedRoute roles={['ADMIN', 'SUPERADMIN']}>
            <AdminLayout>
              <Routes>
                <Route path="/" element={<AdminDashboard />} />
                <Route path="*" element={<Navigate to="/admin" />} />
              </Routes>
            </AdminLayout>
          </ProtectedRoute>
        } />

        {/* Reception Routes */}
        <Route path="/reception/*" element={
          <ProtectedRoute roles={['RECEPTIONIST', 'ADMIN', 'SUPERADMIN']}>
            <ReceptionLayout />
          </ProtectedRoute>
        }>
          <Route index element={<ReceptionDashboard />} />
          <Route path="bookings" element={<ReceptionBookings />} />
          <Route path="guests" element={<ReceptionGuests />} />
          <Route path="rooms" element={<ReceptionRooms />} />
          {/* <Route path="inventory" element={<ReceptionInventory />} /> */}
          <Route path="purchase-bills" element={<PurchaseBills />} /> {/* New Route */}
          <Route path="parties" element={<Parties />} />
          <Route path="reports" element={<ReceptionReports />} />
          <Route path="estimate-bills" element={<EstimateBills />} />
          <Route path="orders" element={<OrderManagement />} />
          <Route path="tables" element={<TableManagement />} />
          <Route path="discounts" element={<RestaurantDiscounts />} />
          <Route path="*" element={<Navigate to="/reception" />} />
        </Route>

        {/* Kitchen Routes */}
        <Route path="/kitchen/*" element={
          <ProtectedRoute roles={['KITCHEN', 'ADMIN', 'SUPERADMIN']}>
            <KitchenLayout />
          </ProtectedRoute>
        }>
          <Route index element={<KitchenDashboard />} />
        </Route>

        {/* Housekeeping Routes */}
        <Route path="/housekeeping/*" element={
          <ProtectedRoute roles={['HOUSEKEEPING', 'ADMIN', 'SUPERADMIN']}>
            <HousekeepingLayout />
          </ProtectedRoute>
        }>
          <Route index element={<HousekeepingDashboard />} />
        </Route>

        {/* Waiter Routes */}
        <Route path="/waiter/*" element={
          <ProtectedRoute roles={['WAITER', 'ADMIN', 'SUPERADMIN']}>
            <WaiterLayout />
          </ProtectedRoute>
        }>
          <Route path="dashboard" element={<WaiterDashboard />} />
          <Route path="orders" element={<WaiterOrders />} />
          <Route path="checkout/:id" element={<WaiterCheckout />} />
          <Route index element={<Navigate to="dashboard" />} />
        </Route>

        {/* Public Routes */}
        <Route path="/menu" element={<QRMenu />} />

        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </>
  );
}

export default App;
