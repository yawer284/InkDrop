import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Printer,
  Calculator,
  Ruler,
  Truck,
  User,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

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
    desc: 'Manage print production',
    icon: Printer,
  },
  {
    value: 'Delivery_Agent',
    label: 'Delivery Agent',
    desc: 'Deliver orders to customers',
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
    <div className="bg-white text-[#0F172A] font-sans antialiased selection:bg-[#EFF6FF] selection:text-[#2563EB]">
      <main className="min-h-screen w-full flex flex-col lg:flex-row">
        {/* Left Panel: 45% width on desktop, #F8FAFC with subtle hairline architectural grid */}
        <section
          style={{
            backgroundColor: '#F8FAFC',
            backgroundImage:
              'linear-gradient(to right, rgba(226, 232, 240, 0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(226, 232, 240, 0.55) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
          className="w-full lg:w-[45%] border-b lg:border-b-0 lg:border-r border-[#E2E8F0] flex flex-col justify-between p-8 md:p-12 lg:p-14"
        >
          {/* Top: InkDrop Blue Logo Mark */}
          <Link to="/login" className="flex items-center gap-3 w-fit">
            <div className="w-9 h-9 rounded-xl bg-[#2563EB] flex items-center justify-center shadow-xs text-white">
              <Printer className="w-5 h-5" />
            </div>
            <span className="font-display text-[20px] font-bold tracking-tight text-[#0F172A]">
              InkDrop
            </span>
          </Link>

          {/* Centerpiece: Headline & 3 Minimal Bullet Rows */}
          <div className="my-12 lg:my-0 max-w-md">
            <h1 className="font-display text-[32px] lg:text-[38px] leading-[1.18] font-bold tracking-[-0.025em] text-[#0F172A]">
              Precision commercial printing, delivered to your door.
            </h1>

            <ul className="mt-8 space-y-5">
              <li className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] flex items-center justify-center shrink-0 mt-0.5 text-[#2563EB]">
                  <Calculator className="w-[18px] h-[18px]" />
                </div>
                <span className="text-[15px] leading-6 text-[#334155] font-medium pt-1">
                  Instant PDF page detection &amp; live EGP pricing
                </span>
              </li>

              <li className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] flex items-center justify-center shrink-0 mt-0.5 text-[#2563EB]">
                  <Ruler className="w-[18px] h-[18px]" />
                </div>
                <span className="text-[15px] leading-6 text-[#334155] font-medium pt-1">
                  Full A0 to A6 formats, custom dimensions &amp; binding
                </span>
              </li>

              <li className="flex items-start gap-3.5">
                <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] flex items-center justify-center shrink-0 mt-0.5 text-[#2563EB]">
                  <Truck className="w-[18px] h-[18px]" />
                </div>
                <span className="text-[15px] leading-6 text-[#334155] font-medium pt-1">
                  Real-time print queue &amp; courier delivery tracking
                </span>
              </li>
            </ul>
          </div>

          {/* Subtle Architectural Footer Note */}
          <div className="text-[12px] text-[#64748B] font-medium">
            InkDrop Print Studio • Cairo &amp; Giza Fulfillment Network
          </div>
        </section>

        {/* Right Panel: 55% width, pure #FFFFFF canvas */}
        <section className="w-full lg:w-[55%] bg-white flex flex-col justify-between p-6 md:p-10 lg:p-12">
          {/* Top-Right Navigation Links */}
          <header className="flex justify-end items-center gap-6">
            <Link
              to="/login"
              className="text-[14px] font-medium text-[#475569] hover:text-[#0F172A] pb-1 transition-colors"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="text-[14px] text-[#2563EB] font-semibold border-b-2 border-[#2563EB] pb-1"
            >
              Get Started
            </Link>
          </header>

          {/* Centered Form Container (max-width 440px) */}
          <div className="flex-1 flex items-center justify-center py-8">
            <div className="w-full max-w-[440px]">
              <h2 className="font-display text-[24px] leading-[32px] font-bold text-[#0F172A] tracking-[-0.015em]">
                Create your InkDrop account
              </h2>
              <p className="mt-1.5 text-[14px] text-[#64748B]">
                Choose your workspace role to get started.
              </p>

              {error && (
                <div className="mt-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[13px] flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Role Selector: 3 Clean Stacked Selectable Tiles */}
              <div className="mt-6">
                <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#475569] mb-2.5">
                  Workspace Role
                </label>
                <div
                  role="radiogroup"
                  aria-label="Workspace Role"
                  className="space-y-2.5"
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
                        className={`w-full flex items-center gap-3.5 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#EFF6FF] border-[#2563EB]'
                            : 'bg-white border-[#E2E8F0] hover:border-[#CBD5E1]'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                            selected
                              ? 'bg-white border-[#DBEAFE] text-[#2563EB]'
                              : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                          }`}
                        >
                          <RoleIcon className="w-5 h-5" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="text-[14px] font-semibold text-[#0F172A]">
                            {item.label}
                          </div>
                          <div
                            className={`text-[12px] ${
                              selected ? 'text-[#475569]' : 'text-[#64748B]'
                            }`}
                          >
                            {item.desc}
                          </div>
                        </div>

                        {selected && (
                          <CheckCircle2 className="w-[18px] h-[18px] text-[#2563EB] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Registration Form */}
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="full-name"
                    className="block text-[13px] font-medium text-[#0F172A] mb-1.5"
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
                    className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#E2E8F0] text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-shadow"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-[13px] font-medium text-[#0F172A] mb-1.5"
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
                    className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#E2E8F0] text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-shadow"
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-[13px] font-medium text-[#0F172A] mb-1.5"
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
                    className="w-full h-10 px-3.5 rounded-xl bg-white border border-[#E2E8F0] text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-shadow tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="block text-[13px] font-medium text-[#0F172A] mb-1.5"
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
                      className="w-full h-10 pl-3.5 pr-10 rounded-xl bg-white border border-[#E2E8F0] text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-shadow"
                    />
                    <button
                      type="button"
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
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

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 mt-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-200 disabled:text-slate-400 text-white text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Creating Account...</span>
                    </>
                  ) : (
                    <span>Create Account →</span>
                  )}
                </button>
              </form>

              {/* Footer Link */}
              <p className="mt-6 text-center text-[14px] text-[#64748B]">
                Already have an account?
                <Link
                  to="/login"
                  className="font-semibold text-[#2563EB] hover:underline ml-1"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>

          <div className="h-4" />
        </section>
      </main>
    </div>
  );
}