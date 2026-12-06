import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Printer,
  User,
  Headphones,
  Truck,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const ROLES = [
  {
    value: 'Customer',
    label: 'Customer',
    desc: 'Upload & order prints',
    icon: User,
  },
  {
    value: 'Operator',
    label: 'Operator',
    desc: 'Manage print queue',
    icon: Headphones,
  },
  {
    value: 'Delivery_Agent',
    label: 'Courier',
    desc: 'Deliver print orders',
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
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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
        typeof errData === 'object'
          ? Object.values(errData).flat().join(' ')
          : 'Registration failed.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Studio Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-zinc-950 text-white p-12 flex-col justify-between">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-zinc-300 text-xs font-medium mb-8">
            <Printer className="w-3.5 h-3.5" />
            <span>InkDrop Workspace</span>
          </div>

          <h2 className="text-3xl font-semibold tracking-tight leading-snug text-white">
            One platform for customers, print operators, and couriers.
          </h2>
          <p className="text-sm text-zinc-400 mt-4 leading-relaxed">
            Create an account tailored to your role to start submitting print jobs, managing production queues, or fulfilling local deliveries.
          </p>
        </div>

        <div className="border-t border-white/10 pt-6">
          <p className="text-xs text-zinc-400">
            Supports Cash on Delivery, Vodafone Cash, InstaPay, and Card payments.
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 flex items-center justify-center px-4 sm:px-8 py-10 bg-[#FAFAFA]">
        <div className="w-full max-w-lg">
          <div className="mb-7">
            <p className="text-xs font-medium uppercase tracking-widest text-zinc-400 mb-1.5">
              Get Started
            </p>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
              Create your account
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              Choose your role and fill in your details below.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 bg-red-50/80 border border-red-200/80 text-red-700 rounded-xl text-sm flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-zinc-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Role Selector Cards */}
              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-2">
                  Select Role
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {ROLES.map((item) => {
                    const Icon = item.icon;
                    const active = formData.role === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, role: item.value })}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                          active
                            ? 'border-zinc-900 bg-zinc-900 text-white'
                            : 'border-zinc-200 bg-zinc-50/50 hover:border-zinc-300 text-zinc-800'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 mb-2 ${
                            active ? 'text-white' : 'text-zinc-500'
                          }`}
                        />
                        <p className="text-xs font-semibold">{item.label}</p>
                        <p
                          className={`text-[11px] mt-0.5 leading-tight ${
                            active ? 'text-zinc-300' : 'text-zinc-400'
                          }`}
                        >
                          {item.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    required
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="Abdallah Mohamed"
                    className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-xl bg-zinc-50/40 focus:bg-white focus:outline-none focus:border-zinc-900 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    name="phone_number"
                    required
                    value={formData.phone_number}
                    onChange={handleChange}
                    placeholder="01012345678"
                    className="w-full px-3.5 py-2.5 text-sm font-mono-num border border-zinc-200 rounded-xl bg-zinc-50/40 focus:bg-white focus:outline-none focus:border-zinc-900 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-600 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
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
                  name="password"
                  required
                  minLength={4}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-xl bg-zinc-50/40 focus:bg-white focus:outline-none focus:border-zinc-900 transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 text-white text-sm font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer mt-2"
              >
                <span>{loading ? 'Creating account...' : 'Create Account'}</span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          </div>

          <p className="mt-6 text-center text-xs text-zinc-500">
            Already have an account?{' '}
            <Link to="/login" className="text-zinc-900 font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}