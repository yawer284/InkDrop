import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import CustomerOrderChatWidget from './components/CustomerOrderChatWidget';
import LandingPage from './pages/LandingPage';
import StaffHome from './pages/StaffHome';
import Login from './pages/Login';
import Register from './pages/Register';
import CreateOrder from './pages/CreateOrder';
import MyOrders from './pages/MyOrders';
import OperatorDashboard from './pages/OperatorDashboard';
import DeliveryDashboard from './pages/DeliveryDashboard';
import StaffChat from './pages/StaffChat';

function HomeGateway() {
  const auth = useAuth();
  const role = auth?.user?.role;

  if (role === 'Operator' || role === 'Delivery_Agent') {
    return <StaffHome />;
  }

  return <LandingPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#FFFFFF] text-[#14161F]">
          <Navbar />
          <Routes>
            <Route path="/" element={<HomeGateway />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route
              path="/customer/new-order"
              element={
                <ProtectedRoute allowedRoles={['Customer']}>
                  <CreateOrder />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customer/orders"
              element={
                <ProtectedRoute allowedRoles={['Customer']}>
                  <MyOrders />
                </ProtectedRoute>
              }
            />

            <Route
              path="/operator"
              element={
                <ProtectedRoute allowedRoles={['Operator']}>
                  <OperatorDashboard view="queue" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/operator/history"
              element={
                <ProtectedRoute allowedRoles={['Operator']}>
                  <OperatorDashboard view="history" />
                </ProtectedRoute>
              }
            />

            <Route
              path="/delivery"
              element={
                <ProtectedRoute allowedRoles={['Delivery_Agent']}>
                  <DeliveryDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/staff/chat"
              element={
                <ProtectedRoute allowedRoles={['Operator', 'Delivery_Agent']}>
                  <StaffChat />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <CustomerOrderChatWidget />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}