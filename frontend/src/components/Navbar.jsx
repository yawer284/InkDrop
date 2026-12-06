import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Printer, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logoutUser } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logoutUser();
        navigate('/login');
    };

    const navLinkClass = (path) =>
        `px-3 py-1.5 rounded-lg text-xs font-medium transition ${location.pathname === path
            ? 'bg-zinc-100 text-zinc-900'
            : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'
        }`;

    return (
        <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-zinc-200/80">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex justify-between items-center">
                {/* Brand */}
                <Link to="/" className="flex items-center gap-2.5 group">
                    <div className="w-8 h-8 rounded-lg bg-zinc-900 text-white flex items-center justify-center group-hover:bg-zinc-800 transition">
                        <Printer className="w-4 h-4" />
                    </div>
                    <span className="font-semibold tracking-tight text-zinc-900 text-base">
                        InkDrop
                    </span>
                </Link>

                {/* Actions */}
                {user ? (
                    <div className="flex items-center gap-3 sm:gap-5">
                        {user.role === 'Customer' && (
                            <div className="flex items-center gap-1">
                                <Link
                                    to="/customer/new-order"
                                    className={navLinkClass('/customer/new-order')}
                                >
                                    New Order
                                </Link>
                                <Link
                                    to="/customer/orders"
                                    className={navLinkClass('/customer/orders')}
                                >
                                    My Orders
                                </Link>
                            </div>
                        )}

                        <div className="hidden sm:flex items-center gap-2 text-xs bg-zinc-100/80 px-3 py-1.5 rounded-full text-zinc-600 border border-zinc-200/80">
                            <span className="font-medium text-zinc-800">{user.full_name}</span>
                            <span className="text-zinc-300">•</span>
                            <span className="text-zinc-500">{user.role.replaceAll('_', ' ')}</span>
                        </div>

                        <button
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-red-50/70 transition cursor-pointer"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Logout</span>
                        </button>
                    </div>
                ) : (
                    <div className="flex items-center gap-2">
                        <Link
                            to="/login"
                            className="text-xs font-medium text-zinc-600 hover:text-zinc-900 px-3 py-2 rounded-lg transition"
                        >
                            Sign in
                        </Link>
                        <Link
                            to="/register"
                            className="bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium px-3.5 py-2 rounded-xl transition"
                        >
                            Get Started
                        </Link>
                    </div>
                )}
            </div>
        </nav>
    );
}