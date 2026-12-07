import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Printer,
  FileText,
  Ruler,
  Truck,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const redirectByRole = (role) => {
    if (role === 'Operator') navigate('/operator');
    else if (role === 'Delivery_Agent') navigate('/delivery');
    else navigate('/customer/new-order');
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
      setError(
        err.response?.data?.error ||
          err.response?.data?.detail ||
          'Invalid email or password.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white text-[#0F172A] font-sans antialiased min-h-screen flex flex-col lg:flex-row">
      {/* Left Panel: Architectural Print Studio (45% on desktop) */}
      <section
        style={{
          backgroundColor: '#F8FAFC',
          backgroundImage:
            'linear-gradient(to right, rgba(226, 232, 240, 0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(226, 232, 240, 0.55) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
        className="w-full lg:w-[45%] border-b lg:border-b-0 lg:border-r border-[#E2E8F0] p-8 sm:p-12 lg:p-14 flex flex-col justify-between min-h-[360px] lg:min-h-screen"
      >
        {/* Top: Blue Logo Mark */}
        <Link to="/login" className="flex items-center gap-3 w-fit">
          <div className="w-9 h-9 rounded-lg bg-[#2563EB] flex items-center justify-center shadow-xs text-white">
            <Printer className="w-5 h-5" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-[#0F172A]">
            InkDrop
          </span>
        </Link>

        {/* Centerpiece: Headline & 3 Minimal Bullet Rows */}
        <div className="my-10 lg:my-0 max-w-md">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A] leading-[1.18] mb-8">
            Precision commercial printing, delivered to your door.
          </h1>

          <ul className="space-y-4">
            <li className="flex items-start gap-3.5">
              <div className="w-7 h-7 rounded-md bg-[#2563EB]/10 flex items-center justify-center shrink-0 mt-0.5 text-[#2563EB]">
                <FileText className="w-4 h-4" />
              </div>
              <span className="text-sm sm:text-[15px] text-[#334155] font-medium leading-snug pt-0.5">
                Instant PDF page detection &amp; live EGP pricing
              </span>
            </li>

            <li className="flex items-start gap-3.5">
              <div className="w-7 h-7 rounded-md bg-[#2563EB]/10 flex items-center justify-center shrink-0 mt-0.5 text-[#2563EB]">
                <Ruler className="w-4 h-4" />
              </div>
              <span className="text-sm sm:text-[15px] text-[#334155] font-medium leading-snug pt-0.5">
                Full A0 to A6 formats, custom dimensions &amp; binding
              </span>
            </li>

            <li className="flex items-start gap-3.5">
              <div className="w-7 h-7 rounded-md bg-[#2563EB]/10 flex items-center justify-center shrink-0 mt-0.5 text-[#2563EB]">
                <Truck className="w-4 h-4" />
              </div>
              <span className="text-sm sm:text-[15px] text-[#334155] font-medium leading-snug pt-0.5">
                Real-time print queue &amp; courier delivery tracking
              </span>
            </li>
          </ul>
        </div>

        {/* Bottom: Subtle Studio Spec Tag */}
        <div className="pt-6 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
          <span>ISO 216 &amp; Custom Architectural Formats</span>
          <span>Egypt Courier Network</span>
        </div>
      </section>

      {/* Right Panel: Pure White Canvas (55% on desktop) */}
      <main className="w-full lg:w-[55%] bg-[#FFFFFF] flex flex-col justify-between p-6 sm:p-10 lg:p-12 min-h-[540px] lg:min-h-screen">
        {/* Top-Right Navigation Links */}
        <header className="w-full flex justify-end items-center gap-6">
          <Link
            to="/login"
            className="text-sm font-semibold text-[#2563EB] border-b-2 border-[#2563EB] pb-1 transition-colors"
          >
            Sign in
          </Link>
          <Link
            to="/register"
            className="text-sm font-medium text-[#64748B] hover:text-[#0F172A] pb-1 transition-colors"
          >
            Get Started
          </Link>
        </header>

        {/* Centered Form (max-width 400px) */}
        <div className="w-full max-w-[400px] mx-auto my-auto py-8">
          <div className="mb-7">
            <h2 className="font-display text-[24px] font-bold tracking-tight text-[#0F172A] mb-1.5">
              Sign in to InkDrop
            </h2>
            <p className="text-sm text-[#64748B]">
              Enter your account credentials to continue.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[13px] flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Address */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kareem@example.com"
                className="w-full h-10 px-3.5 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-[#0F172A] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 pl-3.5 pr-10 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-[18px] h-[18px]" />
                  ) : (
                    <Eye className="w-[18px] h-[18px]" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-1">
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-200 disabled:text-slate-400 text-white text-sm font-semibold rounded-lg transition-all duration-150 active:scale-[0.99] flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <span aria-hidden="true">→</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Bottom Link */}
          <div className="mt-6 pt-6 border-t border-[#E2E8F0] text-center">
            <p className="text-sm text-[#64748B]">
              Don&apos;t have an account?
              <Link
                to="/register"
                className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition-colors ml-1"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>

        {/* Footer Copyright */}
        <footer className="w-full text-center lg:text-right">
          <p className="text-xs text-[#94A3B8]">
            © 2026 InkDrop Egypt. All rights reserved.
          </p>
        </footer>
      </main>
    </div>
  );
}