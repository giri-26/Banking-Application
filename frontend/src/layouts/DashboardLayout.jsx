import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Wallet,
  Send,
  History,
  GitBranch,
  Activity,
  UserCheck,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  WalletCards,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function DashboardLayout({ children, title }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user?.role === 'ADMIN';

  const navItems = isAdmin
    ? [
        { to: '/admin', label: 'Admin Dashboard', icon: ShieldCheck },
        { to: '/dfa-visualizer', label: 'DFA Visualizer', icon: GitBranch },
        { to: '/network-monitor', label: 'Network Monitor', icon: Activity },
        { to: '/profile', label: 'Profile Settings', icon: UserCheck },
      ]
    : [
        { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/balance', label: 'Balance Enquiry', icon: Wallet },
        { to: '/transfer', label: 'Fund Transfer', icon: Send },
        { to: '/transactions', label: 'Transaction History', icon: History },
        { to: '/dfa-visualizer', label: 'DFA Visualizer', icon: GitBranch },
        { to: '/profile', label: 'Profile Settings', icon: UserCheck },
      ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white/75 backdrop-blur-xl text-slate-900 border-r border-sky-100">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-sky-100">
        <div className="p-2 bg-blue-50 rounded-lg text-blue-700">
          <WalletCards className="w-6 h-6" />
        </div>
        <div>
          <p className="font-bold text-base tracking-tight">Online Banking</p>
          <p className="text-xs text-slate-500">Account services</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.to || (item.to === '/transactions' && location.pathname.startsWith('/transactions/'));
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-sky-100 text-slate-950 shadow-sm border border-sky-200'
                  : 'text-slate-600 hover:bg-sky-50 hover:text-slate-950'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-sky-100">
        <div className="mb-3 px-2">
          <p className="text-xs font-semibold text-slate-900 truncate">
            {user?.fullName}
          </p>
          <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-sky-100 text-sky-900">
            {user?.role}
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-sky-50 hover:text-slate-950 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 bank-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="fixed inset-y-0 left-0 w-64 shadow-[8px_0_30px_rgba(15,23,42,.04)]">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-64 max-w-xs h-full z-10">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-950"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/75 backdrop-blur-xl border-b border-sky-100 px-4 sm:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-slate-950">
              {title}
            </h1>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-navy-50 text-navy-700 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Secure session
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto animate-fade-up">
          {children}
          <p className="mt-8 text-center text-[11px] text-slate-500">Account information is shown from your banking records.</p>
        </main>
      </div>
    </div>
  );
}
