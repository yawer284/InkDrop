import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Printer,
  Truck,
  User,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { HeroClaySculpture } from './LandingPage';

const ROLES = [
  {
    value: 'Customer',
    label: 'Customer',
    desc: 'Order prints & track delivery',
    icon: User,
  },
  {
    value: 'Operator',
    label: 'Print Operator',
    desc: 'Manage print production queue',
    icon: Printer,
  },
  {
    value: 'Delivery_Agent',
    label: 'Delivery Agent',
    desc: 'Deliver & verify 4-digit PIN',
    icon: Truck,
  },
];

export default function Register() {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone_number: '',
    password: '',
    role: 'Customer',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/accounts/register/', formData);
      loginUser(res.data.token, res.data.user);

      const role = res.data.user.role;
      if (role === 'Operator') navigate('/operator');
      else if (role === 'Delivery_Agent') navigate('/delivery');
      else navigate('/customer/new-order');
    } catch (err) {
      const errData = err.response?.data;
      const msg =
        typeof errData === 'object' && errData !== null
          ? Object.values(errData).flat().join(' ')
          : 'Registration failed. Please check your details.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F3F4F6] text-[#181A20] min-h-[calc(100vh-92px)] flex flex-col lg:flex-row">
      {/* Left Panel: Ink & CMYK Studio Showcase */}
      <section className="relative w-full lg:w-[45%] bg-[#F8FAFC] border-b-[2.5px] lg:border-b-0 lg:border-r-[2.5px] border-[#181A20] p-8 sm:p-12 flex flex-col items-center justify-center text-center overflow-hidden">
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

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20] mb-5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#2D68FE]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#FFB800]" />
          <span className="text-[12px] font-extrabold tracking-wider uppercase text-[#181A20]">
            INKDROP STUDIO WORKSPACE
          </span>
        </div>

        <HeroClaySculpture compact />

        <h1 className="font-display text-[32px] sm:text-[38px] font-extrabold tracking-tight text-[#181A20] mt-4 max-w-md leading-tight">
          Start printing in seconds.
        </h1>
        <p className="mt-2 text-[16px] text-[#525866] font-semibold max-w-sm">
          Join customers, press operators, and couriers on one connected print floor.
        </p>
      </section>

      {/* Right Panel: Ink-Outlined Registration Card */}
      <section className="w-full lg:w-[55%] bg-[#F3F4F6] flex flex-col justify-center p-6 sm:p-12">
        <div className="relative w-full max-w-[500px] mx-auto bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[8px_8px_0px_#181A20] p-7 sm:p-9">
          {/* CMYK Corner Dots */}
          <span
            aria-hidden="true"
            className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-[#2D68FE] border-2 border-[#181A20]"
          />
          <span
            aria-hidden="true"
            className="absolute -top-5 right-5 w-3 h-3 rounded-full bg-[#FFB800]"
          />

          <h2 className="font-display text-[32px] font-extrabold text-[#181A20] tracking-tight">
            Create account
          </h2>
          <p className="mt-1 text-[16px] text-[#525866] font-semibold">
            Choose your role to get started.
          </p>

          {error && (
            <div className="mt-5 p-4 rounded-2xl bg-red-50 border-2 border-[#181A20] shadow-[4px_4px_0px_#EF4444] text-red-700 text-[15px] font-extrabold flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Role Selector */}
          <div className="mt-5">
            <div
              role="radiogroup"
              aria-label="Workspace Role"
              className="grid grid-cols-1 sm:grid-cols-3 gap-3"
            >
              {ROLES.map((item) => {
                const RoleIcon = item.icon;
                const selected = formData.role === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, role: item.value }))
                    }
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#EEF3FF] border-[#181A20] shadow-[3px_3px_0px_#2D68FE]'
                        : 'bg-white border-[#181A20]/25 hover:border-[#181A20]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`w-9 h-9 rounded-xl border border-[#181A20] flex items-center justify-center ${
                          selected
                            ? 'bg-[#2D68FE] text-white'
                            : 'bg-[#F3F4F6] text-[#181A20]'
                        }`}
                      >
                        <RoleIcon className="w-4 h-4" />
                      </span>
                      {selected && (
                        <CheckCircle2 className="w-5 h-5 text-[#2D68FE]" />
                      )}
                    </div>
                    <div className="text-[14px] font-extrabold text-[#181A20]">
                      {item.label}
                    </div>
                    <div className="text-[12px] text-[#525866] font-semibold leading-snug mt-0.5">
                      {item.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="full-name"
                className="block text-[14px] font-extrabold text-[#181A20] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="full-name"
                name="full_name"
                type="text"
                required
                autoComplete="name"
                value={formData.full_name}
                onChange={handleChange}
                placeholder="Kareem Tarek"
                className="ink-input w-full h-12 px-4 text-[16px] font-bold text-[#181A20]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-[14px] font-extrabold text-[#181A20] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="kareem@example.com"
                  className="ink-input w-full h-12 px-4 text-[16px] font-bold text-[#181A20]"
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-[14px] font-extrabold text-[#181A20] mb-1.5"
                >
                  Phone Number
                </label>
                <input
                  id="phone"
                  name="phone_number"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={formData.phone_number}
                  onChange={handleChange}
                  placeholder="01001234567"
                  className="ink-input w-full h-12 px-4 text-[16px] font-bold text-[#181A20] tabular-nums"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-[14px] font-extrabold text-[#181A20] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="ink-input w-full h-12 pl-4 pr-12 text-[16px] font-bold text-[#181A20]"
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
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Sign up</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-[15px] text-[#525866] font-semibold">
            Already have an account?
            <Link
              to="/login"
              className="font-extrabold text-[#2D68FE] hover:underline ml-1.5"
            >
              Log in
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}