import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { HeroClaySculpture } from './LandingPage';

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
      if (!err.response) {
        setError('Cannot connect to server. Make sure Django backend is running.');
      } else {
        setError(
          err.response?.data?.error ||
            err.response?.data?.detail ||
            'Invalid email or password.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F3F4F6] text-[#181A20] min-h-[calc(100vh-92px)] flex flex-col lg:flex-row">
      {/* Left Panel: Ink & CMYK Studio Showcase */}
      <section className="relative w-full lg:w-[48%] bg-[#F8FAFC] border-b-[2.5px] lg:border-b-0 lg:border-r-[2.5px] border-[#181A20] p-8 sm:p-12 flex flex-col items-center justify-center text-center overflow-hidden">
        {/* Decorative CMYK Ink Dots */}
        <span
          aria-hidden="true"
          className="hidden sm:block absolute top-10 left-10 w-4 h-4 rounded-full bg-[#2D68FE] border border-[#181A20]"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute top-16 left-16 w-2.5 h-2.5 rounded-full bg-[#EC4899]"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute bottom-12 right-12 w-4 h-4 rounded-full bg-[#FFB800] border border-[#181A20]"
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute bottom-18 right-18 w-2.5 h-2.5 rounded-full bg-[#06B6D4]"
        />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20] mb-5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#2D68FE]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#FFB800]" />
          <span className="text-[12px] font-extrabold tracking-wider uppercase text-[#181A20]">
            INKDROP PRINT STUDIO
          </span>
        </div>

        <HeroClaySculpture compact />

        <h1 className="font-display text-[32px] sm:text-[38px] font-extrabold tracking-tight text-[#181A20] mt-4 max-w-md leading-tight">
          Print smarter. Delivered fast.
        </h1>
        <p className="mt-2 text-[16px] text-[#525866] font-semibold max-w-sm">
          Sign in to upload documents, monitor press status, or manage deliveries.
        </p>
      </section>

      {/* Right Panel: Ink-Outlined Login Card */}
      <main className="w-full lg:w-[52%] bg-[#F3F4F6] flex flex-col justify-center p-6 sm:p-12 lg:p-16">
        <div className="relative w-full max-w-[450px] mx-auto bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[8px_8px_0px_#181A20] p-7 sm:p-10">
          {/* CMYK Corner Dots */}
          <span
            aria-hidden="true"
            className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-[#EC4899] border-2 border-[#181A20]"
          />
          <span
            aria-hidden="true"
            className="absolute -top-5 right-5 w-3 h-3 rounded-full bg-[#FFB800]"
          />

          <div className="mb-7">
            <h2 className="font-display text-[34px] font-extrabold tracking-tight text-[#181A20] mb-1.5">
              Log in
            </h2>
            <p className="text-[16px] text-[#525866] font-semibold">
              Enter your credentials to open InkDrop.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border-2 border-[#181A20] shadow-[4px_4px_0px_#EF4444] text-red-700 text-[15px] font-extrabold flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-[15px] font-extrabold text-[#181A20] mb-2"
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
                className="ink-input w-full h-12 px-4 text-[16px] font-bold text-[#181A20] placeholder:text-[#525866]/60"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-[15px] font-extrabold text-[#181A20] mb-2"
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
                  className="ink-input w-full h-12 pl-4 pr-12 text-[16px] font-bold text-[#181A20] placeholder:text-[#525866]/60"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 px-4 flex items-center text-[#525866] hover:text-[#181A20] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="ink-btn-primary w-full py-3.5 mt-2 text-[16px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-[15px] text-[#525866] font-semibold">
            Don&apos;t have an account?
            <Link
              to="/register"
              className="font-extrabold text-[#2D68FE] hover:underline ml-1.5"
            >
              Sign up
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}