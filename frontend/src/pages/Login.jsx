import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Printer, FileCheck2, Truck } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const redirectByRole = (role) => {
    if (role === 'Operator') navigate('/operator');
    else if (role === 'Delivery_Agent') navigate('/delivery');
    else navigate('/customer/orders');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/accounts/login/', { email, password });
      loginUser(res.data.token, res.data.user);
      redirectByRole(res.data.user.role);
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Studio Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-zinc-950 text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-zinc-300 text-xs font-medium mb-8">
            <Printer className="w-3.5 h-3.5" />
            <span>InkDrop Print & Logistics</span>
          </div>

          <h2 className="text-3xl font-semibold tracking-tight leading-snug text-white">
            Precision printing, delivered straight to your door.
          </h2>
          <p className="text-sm text-zinc-400 mt-4 leading-relaxed">
            Upload PDFs with instant page detection, customize paper & binding specs, and track every step from press to doorstep.
          </p>
        </div>

        <div className="relative z-10 space-y-4 border-t border-white/10 pt-8">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
              <FileCheck2 className="w-4 h-4 text-zinc-200" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Automated Page & Price Calculation</p>
              <p className="text-xs text-zinc-400 mt-0.5">Instant quotes across A4, A3, and A1 formats.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
              <Truck className="w-4 h-4 text-zinc-200" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">Live Fulfillment Pipeline</p>
              <p className="text-xs text-zinc-400 mt-0.5">Real-time handoff between print operators and couriers.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 flex items-center justify-center px-4 sm:px-8 py-12 bg-[#FAFAFA]">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <p className="text-xs font-medium uppercase tracking-widest text-zinc-400 mb-1.5">
              Welcome Back
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
              Sign in to InkDrop
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              Enter your credentials to access your workspace.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3.5 bg-red-50/80 border border-red-200/80 text-red-700 rounded-xl text-sm flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-zinc-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-xl bg-zinc-50/40 focus:bg-white focus:outline-none focus:border-zinc-900 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-xl bg-zinc-50/40 focus:bg-white focus:outline-none focus:border-zinc-900 transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 text-white text-sm font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>{loading ? 'Signing in...' : 'Continue'}</span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          </div>

          <p className="mt-6 text-center text-xs text-zinc-500">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-zinc-900 font-semibold hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}