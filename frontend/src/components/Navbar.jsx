import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Printer } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const auth = useAuth();
  const user = auth?.user;
  const location = useLocation();
  const navigate = useNavigate();
  if (!user) return null;

  const handleLogout = () => {
    if (typeof auth?.logoutUser === 'function') {
      auth.logoutUser();
    } else if (typeof auth?.logout === 'function') {
      auth.logout();
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    navigate('/login');
  };

  const getInitials = (name = '') => {
    const parts = name.trim().split(/\s+/);
    if (parts.length === 0 || !parts[0]) return 'ID';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 h-16 w-full bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
      <div className="max-w-[1360px] mx-auto h-full px-4 sm:px-8 flex items-center justify-between">
        {/* Left: Brand Mark */}
        <Link
          to={
            !user
              ? '/login'
              : user.role === 'Operator'
              ? '/operator'
              : user.role === 'Delivery_Agent'
              ? '/delivery'
              : '/customer/new-order'
          }
          className="flex items-center gap-2.5 group"
        >
          <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center text-white transition-transform group-hover:scale-105">
            <Printer className="w-[18px] h-[18px]" />
          </div>
          <span className="font-display font-bold text-[18px] tracking-tight text-[#0F172A]">
            InkDrop
          </span>
        </Link>

        {/* Center: Underline Tab Navigation */}
        {user?.role === 'Customer' && (
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center h-full gap-8"
          >
            <Link
              to="/customer/new-order"
              className={`h-full inline-flex items-center border-b-2 text-[14px] font-medium transition-colors ${
                isActive('/customer/new-order')
                  ? 'border-[#2563EB] text-[#2563EB] font-semibold'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              New Print Order
            </Link>
            <Link
              to="/customer/orders"
              className={`h-full inline-flex items-center border-b-2 text-[14px] font-medium transition-colors ${
                isActive('/customer/orders')
                  ? 'border-[#2563EB] text-[#2563EB] font-semibold'
                  : 'border-transparent text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              My Orders
            </Link>
          </nav>
        )}

        {user?.role === 'Operator' && (
          <nav className="hidden md:flex items-center h-full">
            <span className="h-full inline-flex items-center border-b-2 border-[#2563EB] text-[14px] font-semibold text-[#2563EB]">
              Print Production Queue
            </span>
          </nav>
        )}

        {user?.role === 'Delivery_Agent' && (
          <nav className="hidden md:flex items-center h-full">
            <span className="h-full inline-flex items-center border-b-2 border-[#2563EB] text-[14px] font-semibold text-[#2563EB]">
              Courier Delivery Route
            </span>
          </nav>
        )}

        {/* Right: User Pill & Auth Actions */}
        {user ? (
          <div className="flex items-center gap-4">
            <div className="hidden sm:inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="w-6 h-6 rounded-full bg-[#2563EB] text-white text-[11px] font-semibold flex items-center justify-center">
                {getInitials(user.full_name)}
              </div>
              <span className="text-[13px] font-medium text-[#0F172A]">
                {user.full_name}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="text-[13px] font-medium text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link
              to="/login"
              className={`text-[13px] font-medium transition-colors ${
                isActive('/login')
                  ? 'text-[#2563EB] font-semibold'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-semibold transition-colors"
            >
              Create Account
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}