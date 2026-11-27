import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NetworkProvider } from './context/NetworkContext';
import { useAuth } from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';

import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import BalanceEnquiryPage from './pages/BalanceEnquiryPage';
import FundTransferPage from './pages/FundTransferPage';
import TransactionHistoryPage from './pages/TransactionHistoryPage';
import TransactionDetailsPage from './pages/TransactionDetailsPage';
import ProfileSettingsPage from './pages/ProfileSettingsPage';
import DfaVisualizerPage from './pages/DfaVisualizerPage';
import NetworkMonitorPage from './pages/NetworkMonitorPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function RootRedirect() {
  const { isAuthenticated, user, token, loading } = useAuth();
  if (token && loading) {
    return (
      <div className="min-h-screen bank-surface flex items-center justify-center p-6">
        <div className="glass-panel rounded-2xl px-6 py-5 text-sm text-slate-700" role="status">
          Restoring your secure session…
        </div>
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <NetworkProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<ProtectedRoute requiredRole="CUSTOMER"><DashboardPage /></ProtectedRoute>} />
            <Route path="/balance" element={<ProtectedRoute requiredRole="CUSTOMER"><BalanceEnquiryPage /></ProtectedRoute>} />
            <Route path="/transfer" element={<ProtectedRoute requiredRole="CUSTOMER"><FundTransferPage /></ProtectedRoute>} />
            <Route path="/transactions" element={<ProtectedRoute><TransactionHistoryPage /></ProtectedRoute>} />
            <Route path="/transactions/:transactionId" element={<ProtectedRoute><TransactionDetailsPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfileSettingsPage /></ProtectedRoute>} />
            <Route path="/dfa-visualizer" element={<ProtectedRoute><DfaVisualizerPage /></ProtectedRoute>} />
            <Route path="/network-monitor" element={<ProtectedRoute requiredRole="ADMIN"><NetworkMonitorPage /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute requiredRole="ADMIN"><AdminDashboardPage /></ProtectedRoute>} />
            <Route path="*" element={<RootRedirect />} />
          </Routes>
        </BrowserRouter>
      </NetworkProvider>
    </AuthProvider>
  );
}
