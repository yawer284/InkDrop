import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Play,
  Square,
  CheckCircle2,
  Printer,
  Truck,
  TrendingUp,
  Layers,
  Banknote,
  Mail,
  Phone,
  Building2,
  BadgeCheck,
  ArrowRight,
  CalendarDays,
  History,
  FileText,
  Package,
  AlertCircle,
  BarChart3,
  ChevronDown,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

function getOrderId(order) {
  return order.order_id ?? order.id;
}

function getRawStatus(order) {
  return order.order_status || order.status || 'Pending';
}

function normStatus(status) {
  const s = String(status || 'Pending')
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  if (s.includes('deliver') && !s.includes('out')) return 'Delivered';
  if (s.includes('out') || s.includes('transit') || s.includes('picked')) {
    return 'Out_for_Delivery';
  }
  if (s === 'processing' || s.includes('ready')) return 'Processing';
  if (s.includes('print')) return 'Printing';
  if (s === 'pending') return 'Pending';
  if (s.includes('cancel')) return 'Cancelled';
  return 'Other';
}

function isCashPayment(order) {
  const method =
    order.payment?.payment_method ||
    order.payment_method ||
    'Cash_on_Delivery';
  const m = String(method).toLowerCase();
  return m.includes('cash') || m === 'cod';
}

function toDateKey(dateInput) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function formatClockTime(isoOrDate) {
  if (!isoOrDate) return '--:--';
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return '--:--';
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDurationMs(ms) {
  const totalMins = Math.max(0, Math.floor(ms / 60000));
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hrs === 0) return `${mins}m`;
  return `${hrs}h ${String(mins).padStart(2, '0')}m`;
}

function getOrderSheets(order) {
  const items = order.items || order.order_items || [];
  let total = 0;
  let color = 0;
  let bw = 0;

  items.forEach((it) => {
    const doc = it.document || {};
    const cfg = it.configuration || it.config || it;
    const pages = Number(doc.page_count ?? it.page_count ?? 1);
    const copies = Number(it.copies || 1);
    const sheets = pages * copies;
    total += sheets;
    if (String(cfg.color_mode || '').toLowerCase().includes('color')) {
      color += sheets;
    } else {
      bw += sheets;
    }
  });

  return { total, color, bw };
}

export default function StaffHome() {
  const auth = useAuth();
  const user = auth?.user || {};
  const isOperator = user.role === 'Operator';
  const staffId = user.user_id ?? user.id ?? '01';

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [nowTick, setNowTick] = useState(() => Date.now());

  // Interactive UI controls
  const [chartMetric, setChartMetric] = useState('orders'); // 'orders' | 'volume' | 'amount'
  const [chartDays, setChartDays] = useState(7); // 7 | 14
  const [selectedDayKey, setSelectedDayKey] = useState(() =>
    toDateKey(new Date())
  );
  const [profileExpanded, setProfileExpanded] = useState(false);

  const shiftStorageKey = `inkdrop_staff_shifts_${staffId}`;
  const todayKey = toDateKey(new Date());

  const [shiftMap, setShiftMap] = useState(() => {
    try {
      const raw = localStorage.getItem(shiftStorageKey);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    setShiftMap((prev) => {
      if (prev[todayKey]?.startTime) return prev;
      const updated = {
        ...prev,
        [todayKey]: {
          startTime: new Date().toISOString(),
          endTime: null,
        },
      };
      localStorage.setItem(shiftStorageKey, JSON.stringify(updated));
      return updated;
    });
  }, [todayKey, shiftStorageKey]);

  useEffect(() => {
    const timer = setInterval(() => setNowTick(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const fetchStaffOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders/');
      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.results || [];
      setOrders(list);
      setError('');
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.detail ||
          'Could not load staff performance metrics.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaffOrders();
  }, [fetchStaffOrders]);

  const todayShift = shiftMap[todayKey] || {
    startTime: new Date().toISOString(),
    endTime: null,
  };
  const isShiftActive = Boolean(todayShift.startTime && !todayShift.endTime);

  const handleToggleShift = async () => {
    const current = shiftMap[todayKey];
    const isEnding = Boolean(current && !current.endTime);
    const nowIso = new Date().toISOString();
    const timeFormatted = formatClockTime(nowIso);

    const nextToday = isEnding
      ? { ...current, endTime: nowIso }
      : {
          startTime: current?.startTime || nowIso,
          endTime: null,
        };

    const updated = { ...shiftMap, [todayKey]: nextToday };
    setShiftMap(updated);
    localStorage.setItem(shiftStorageKey, JSON.stringify(updated));

    try {
      await api.post('/chat/channels/attendance/messages/', {
        sender_id: staffId,
        content: isEnding
          ? `🔴 ${user.full_name || 'Staff'} أنهى الشيفت — الساعة ${timeFormatted}`
          : `🟢 ${user.full_name || 'Staff'} بدأ / استأنف الشيفت — الساعة ${timeFormatted}`,
        message_type: isEnding ? 'attendance_out' : 'attendance_in',
      });
    } catch {
      // Silent fallback if backend is unreachable
    }
  };

  // Shift duration & 8-hour visual progress
  const shiftElapsedMs = todayShift.startTime
    ? (todayShift.endTime
        ? new Date(todayShift.endTime).getTime()
        : nowTick) - new Date(todayShift.startTime).getTime()
    : 0;
  const targetShiftMs = 8 * 60 * 60 * 1000;
  const shiftProgressPct = Math.min(
    100,
    Math.max(4, Math.round((shiftElapsedMs / targetShiftMs) * 100))
  );

  // Aggregate metrics & daily series for interactive chart
  const { metrics, dailySeries } = useMemo(() => {
    const completedStatuses = isOperator
      ? ['Processing', 'Out_for_Delivery', 'Delivered']
      : ['Delivered'];

    const completedOrders = orders.filter((o) =>
      completedStatuses.includes(normStatus(getRawStatus(o)))
    );

    const todayCompleted = completedOrders.filter(
      (o) => toDateKey(o.order_date || o.created_at) === todayKey
    );

    const activeOrders = orders.filter((o) =>
      isOperator
        ? ['Pending', 'Printing', 'Processing'].includes(
            normStatus(getRawStatus(o))
          )
        : ['Pending', 'Printing', 'Processing', 'Out_for_Delivery'].includes(
            normStatus(getRawStatus(o))
          )
    );

    let totalSheets = 0;
    let colorSheets = 0;
    let bwSheets = 0;
    let totalAmount = 0;
    let cashAmount = 0;
    let codCount = 0;
    let prepaidCount = 0;

    completedOrders.forEach((o) => {
      const amt = Number(o.total_amount || 0);
      totalAmount += amt;

      if (isOperator) {
        const s = getOrderSheets(o);
        totalSheets += s.total;
        colorSheets += s.color;
        bwSheets += s.bw;
      } else if (isCashPayment(o)) {
        cashAmount += amt;
        codCount += 1;
      } else {
        prepaidCount += 1;
      }
    });

    const validTotal = orders.filter(
      (o) => normStatus(getRawStatus(o)) !== 'Cancelled'
    ).length;
    const efficiencyRate =
      validTotal > 0
        ? Math.round((completedOrders.length / validTotal) * 100)
        : 100;

    // Build N-day series ending today
    const series = [];
    for (let i = chartDays - 1; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = toDateKey(d);

      const dayOrders = orders.filter(
        (o) => toDateKey(o.order_date || o.created_at) === key
      );
      const dayCompleted = dayOrders.filter((o) =>
        completedStatuses.includes(normStatus(getRawStatus(o)))
      );

      let daySheets = 0;
      let dayCash = 0;
      let dayRevenue = 0;
      let firstTs = null;
      let lastTs = null;

      dayOrders.forEach((o) => {
        const ts = new Date(o.order_date || o.created_at).getTime();
        if (!Number.isNaN(ts)) {
          firstTs = firstTs === null ? ts : Math.min(firstTs, ts);
          lastTs = lastTs === null ? ts : Math.max(lastTs, ts);
        }
      });

      dayCompleted.forEach((o) => {
        const amt = Number(o.total_amount || 0);
        dayRevenue += amt;
        if (isOperator) {
          daySheets += getOrderSheets(o).total;
        } else if (isCashPayment(o)) {
          dayCash += amt;
        }
      });

      const savedShift = shiftMap[key];
      const startLabel = savedShift?.startTime
        ? formatClockTime(savedShift.startTime)
        : firstTs
        ? formatClockTime(firstTs)
        : null;
      const endLabel = savedShift?.endTime
        ? formatClockTime(savedShift.endTime)
        : key === todayKey
        ? 'Active Now'
        : lastTs
        ? formatClockTime(lastTs)
        : null;

      series.push({
        key,
        shortDay: d.toLocaleDateString('en-US', { weekday: 'short' }),
        shortDate: d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        orders: dayCompleted.length,
        totalHandled: dayOrders.length,
        volume: isOperator ? daySheets : Math.round(dayCash),
        amount: Math.round(dayRevenue),
        startLabel,
        endLabel,
      });
    }

    return {
      metrics: {
        completedCount: completedOrders.length,
        todayCount: todayCompleted.length,
        activeCount: activeOrders.length,
        totalSheets,
        colorSheets,
        bwSheets,
        totalAmount,
        cashAmount,
        codCount,
        prepaidCount,
        efficiencyRate,
      },
      dailySeries: series,
    };
  }, [orders, isOperator, todayKey, chartDays, shiftMap]);

  const activeMetricConfig = useMemo(() => {
    if (chartMetric === 'volume') {
      return {
        label: isOperator ? 'Sheets Printed' : 'Cash Collected (COD)',
        unit: isOperator ? 'sheets' : 'EGP',
        color: '#FFB800',
      };
    }
    if (chartMetric === 'amount') {
      return {
        label: isOperator ? 'Production Value' : 'Total Order Value',
        unit: 'EGP',
        color: '#10B981',
      };
    }
    return {
      label: isOperator ? 'Completed Print Orders' : 'Delivered Orders',
      unit: 'orders',
      color: '#2D68FE',
    };
  }, [chartMetric, isOperator]);

  const maxChartValue = useMemo(() => {
    const vals = dailySeries.map((d) => d[chartMetric] || 0);
    return Math.max(1, ...vals);
  }, [dailySeries, chartMetric]);

  const avgChartValue = useMemo(() => {
    if (dailySeries.length === 0) return 0;
    const sum = dailySeries.reduce((acc, d) => acc + (d[chartMetric] || 0), 0);
    return (sum / dailySeries.length).toFixed(1);
  }, [dailySeries, chartMetric]);

  const inspectedDay =
    dailySeries.find((d) => d.key === selectedDayKey) ||
    dailySeries[dailySeries.length - 1];

  const recentOrders = useMemo(() => {
    return [...orders]
      .sort((a, b) => {
        const ta = new Date(a.order_date || a.created_at || 0).getTime();
        const tb = new Date(b.order_date || b.created_at || 0).getTime();
        return tb - ta;
      })
      .slice(0, 5);
  }, [orders]);

  const activeWorkDays = useMemo(() => {
    return [...dailySeries]
      .filter((d) => d.totalHandled > 0 || d.key === todayKey)
      .reverse()
      .slice(0, 5);
  }, [dailySeries, todayKey]);

  // Ratio bar percentages
  const primaryRatioPct = useMemo(() => {
    if (isOperator) {
      return metrics.totalSheets > 0
        ? Math.round((metrics.colorSheets / metrics.totalSheets) * 100)
        : 0;
    }
    const totalDel = metrics.codCount + metrics.prepaidCount;
    return totalDel > 0 ? Math.round((metrics.codCount / totalDel) * 100) : 0;
  }, [isOperator, metrics]);

  return (
    <div className="min-h-[calc(100vh-92px)] bg-[#F3F4F6] text-[#181A20]">
      <div className="max-w-[1220px] mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* ------------------------------------------------------------------ */}
        {/* 1. CLEAN HEADER + STAFF IDENTITY & SHIFT BAR                       */}
        {/* ------------------------------------------------------------------ */}
        <section className="bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[6px_6px_0px_#181A20] p-6 sm:p-7 space-y-5">
          {/* Top Row: Staff Identity + Primary Action */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#2D68FE] text-white border-2 border-[#181A20] flex items-center justify-center font-display text-[22px] font-extrabold shrink-0">
                {String(user.full_name || 'S')
                  .trim()
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-[24px] sm:text-[28px] font-extrabold text-[#181A20] leading-tight">
                    {user.full_name || 'Staff Member'}
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[12px] font-extrabold">
                    <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
                    {isOperator ? 'Operator' : 'Courier'} • #EMP-{staffId}
                  </span>
                </div>
                <p className="text-[14px] font-semibold text-[#525866] mt-0.5">
                  InkDrop Studio — Sheikh Zayed •{' '}
                  {isOperator
                    ? 'Print Production & Finishing'
                    : 'Express Field Delivery'}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setProfileExpanded((prev) => !prev)}
                className="h-11 px-4 rounded-xl bg-[#F8FAFC] hover:bg-[#EEF3FF] border-2 border-[#181A20] text-[14px] font-extrabold text-[#181A20] inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <User className="w-4 h-4 text-[#2D68FE]" />
                <span>Profile Details</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    profileExpanded ? 'rotate-180 text-[#2D68FE]' : ''
                  }`}
                />
              </button>

              {isOperator && (
                <Link
                  to="/operator/history"
                  className="h-11 px-4 rounded-xl bg-white hover:bg-emerald-50 border-2 border-[#181A20] text-[14px] font-extrabold text-[#181A20] inline-flex items-center gap-2 transition-colors"
                >
                  <History className="w-4 h-4 text-emerald-600" />
                  <span>Orders History</span>
                </Link>
              )}

              <Link
                to={isOperator ? '/operator' : '/delivery'}
                className="ink-btn-primary h-11 px-5 text-[14px] inline-flex items-center gap-2"
              >
                {isOperator ? (
                  <Printer className="w-4 h-4" />
                ) : (
                  <Truck className="w-4 h-4" />
                )}
                <span>
                  {isOperator ? 'Open Print Queue' : 'Open Delivery Route'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Expandable Full Staff Profile Details (Clean, borderless grid) */}
          {profileExpanded && (
            <div className="pt-4 border-t border-[#181A20]/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[13px]">
              <div className="p-3.5 rounded-2xl bg-[#F8FAFC] flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#2D68FE] shrink-0" />
                <div className="min-w-0">
                  <span className="block text-[11px] font-bold uppercase text-[#525866]">
                    Email Address
                  </span>
                  <span className="block font-extrabold text-[#181A20] truncate">
                    {user.email || 'staff@inkdrop.eg'}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F8FAFC] flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#FFB800] shrink-0" />
                <div>
                  <span className="block text-[11px] font-bold uppercase text-[#525866]">
                    Phone Number
                  </span>
                  <span className="block font-extrabold text-[#181A20] tabular-nums">
                    {user.phone_number || 'Registered in HR'}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F8FAFC] flex items-center gap-3">
                <Building2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="block text-[11px] font-bold uppercase text-[#525866]">
                    Work Location
                  </span>
                  <span className="block font-extrabold text-[#181A20]">
                    Sheikh Zayed Main Branch
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F8FAFC] flex items-center gap-3">
                <Clock className="w-4 h-4 text-[#EC4899] shrink-0" />
                <div>
                  <span className="block text-[11px] font-bold uppercase text-[#525866]">
                    Official Schedule
                  </span>
                  <span className="block font-extrabold text-[#181A20] tabular-nums">
                    09:00 AM – 06:00 PM
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Clean Interactive Shift Strip (من كام لكام + Progress Bar) */}
          <div className="p-4 sm:px-5 rounded-2xl bg-[#F8FAFC] border border-[#181A20]/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <div className="flex items-center gap-2.5">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    isShiftActive ? 'bg-emerald-500 animate-ping' : 'bg-gray-400'
                  }`}
                />
                <span className="text-[13px] font-extrabold uppercase tracking-wider text-[#525866]">
                  Today&apos;s Shift
                </span>
              </div>

              <div className="flex items-center gap-3 text-[15px] font-extrabold text-[#181A20] tabular-nums">
                <span className="px-3 py-1 rounded-xl bg-white border border-[#181A20]/20">
                  From: {formatClockTime(todayShift.startTime)}
                </span>
                <span className="text-[#525866]">→</span>
                <span className="px-3 py-1 rounded-xl bg-white border border-[#181A20]/20">
                  To:{' '}
                  {todayShift.endTime
                    ? formatClockTime(todayShift.endTime)
                    : 'Active Now'}
                </span>
              </div>

              <span className="px-3 py-1 rounded-full bg-[#EEF3FF] text-[#2D68FE] text-[13px] font-extrabold tabular-nums">
                Duration: {formatDurationMs(shiftElapsedMs)}
              </span>
            </div>

            {/* Visual Progress Bar + Clock Toggle */}
            <div className="flex items-center gap-4">
              <div className="hidden sm:block w-36">
                <div className="flex justify-between text-[11px] font-bold text-[#525866] mb-1">
                  <span>8h Target</span>
                  <span>{shiftProgressPct}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-white border border-[#181A20]/20 overflow-hidden">
                  <div
                    style={{ width: `${shiftProgressPct}%` }}
                    className="h-full rounded-full bg-[#2D68FE] transition-all duration-500"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleToggleShift}
                className={`h-10 px-4 rounded-xl border-2 border-[#181A20] text-[13px] font-extrabold inline-flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                  isShiftActive
                    ? 'bg-[#FFB800] hover:bg-[#f0ad00] text-[#181A20]'
                    : 'bg-emerald-500 hover:bg-emerald-600 text-white'
                }`}
              >
                {isShiftActive ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>End Shift</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Resume Shift</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Error Banner */}
        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border-2 border-[#181A20] text-red-700 text-[14px] font-extrabold flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* 2. INTERACTIVE PERFORMANCE GRAPH + CLEAR SCORECARD SUMMARY         */}
        {/* ------------------------------------------------------------------ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Interactive Performance Chart Card (8 cols) */}
          <section className="lg:col-span-8 bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[6px_6px_0px_#181A20] p-6 sm:p-7 flex flex-col justify-between gap-6">
            {/* Chart Header & Interactive Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#2D68FE]" />
                  <h2 className="font-display text-[22px] font-extrabold text-[#181A20]">
                    Performance Analytics
                  </h2>
                </div>
                <p className="text-[13px] font-semibold text-[#525866] mt-0.5">
                  Click or hover any day bar to inspect daily output &amp; shift hours
                </p>
              </div>

              {/* Timeframe Switcher (7D / 14D) */}
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F3F4F6] border border-[#181A20]/20 self-start">
                {[7, 14].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setChartDays(days)}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-extrabold transition-all cursor-pointer ${
                      chartDays === days
                        ? 'bg-[#181A20] text-white'
                        : 'text-[#525866] hover:text-[#181A20]'
                    }`}
                  >
                    Last {days} Days
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Metric Switcher Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap items-center gap-2">
                {[
                  {
                    key: 'orders',
                    label: isOperator ? 'Orders Printed' : 'Deliveries',
                  },
                  {
                    key: 'volume',
                    label: isOperator ? 'Sheets Output' : 'Cash Collected',
                  },
                  {
                    key: 'amount',
                    label: isOperator ? 'Revenue (EGP)' : 'Order Value (EGP)',
                  },
                ].map((tab) => {
                  const active = chartMetric === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setChartMetric(tab.key)}
                      className={`px-3.5 py-1.5 rounded-xl text-[13px] font-extrabold border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#2D68FE] text-white border-[#181A20] shadow-[2px_2px_0px_#181A20]'
                          : 'bg-[#F8FAFC] text-[#181A20] border-[#181A20]/15 hover:border-[#181A20]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <span className="text-[12px] font-bold text-[#525866]">
                Daily Avg:{' '}
                <strong className="text-[#181A20] tabular-nums">
                  {avgChartValue} {activeMetricConfig.unit}
                </strong>
              </span>
            </div>

            {/* Interactive Bar Graph Canvas */}
            {loading ? (
              <div className="h-56 rounded-2xl bg-[#F8FAFC] animate-pulse" />
            ) : (
              <div className="pt-2">
                <div className="h-52 flex items-end gap-2 sm:gap-3 px-2 pt-6 pb-2 rounded-2xl bg-[#F8FAFC] border border-[#181A20]/10">
                  {dailySeries.map((day) => {
                    const val = day[chartMetric] || 0;
                    const heightPct =
                      val === 0
                        ? 6
                        : Math.max(14, Math.round((val / maxChartValue) * 100));
                    const isSelected = inspectedDay?.key === day.key;

                    return (
                      <button
                        key={day.key}
                        type="button"
                        onMouseEnter={() => setSelectedDayKey(day.key)}
                        onClick={() => setSelectedDayKey(day.key)}
                        className="group flex-1 h-full flex flex-col items-center justify-end gap-1.5 cursor-pointer focus:outline-none"
                      >
                        {/* Value Label Above Bar */}
                        <span
                          className={`text-[11px] font-extrabold tabular-nums transition-opacity ${
                            isSelected || val > 0
                              ? 'opacity-100 text-[#181A20]'
                              : 'opacity-0 group-hover:opacity-100 text-[#525866]'
                          }`}
                        >
                          {val}
                        </span>

                        {/* Interactive Bar */}
                        <div className="w-full max-w-[38px] flex-1 flex items-end">
                          <div
                            style={{
                              height: `${heightPct}%`,
                              backgroundColor: isSelected
                                ? activeMetricConfig.color
                                : val > 0
                                ? '#CBD5E1'
                                : '#E2E8F0',
                            }}
                            className={`w-full rounded-t-xl border-2 transition-all duration-300 ${
                              isSelected
                                ? 'border-[#181A20] shadow-[2px_0px_0px_#181A20] scale-x-105'
                                : 'border-transparent group-hover:border-[#181A20]/40'
                            }`}
                          />
                        </div>

                        {/* Day Axis Label */}
                        <span
                          className={`text-[11px] font-extrabold whitespace-nowrap ${
                            isSelected ? 'text-[#2D68FE]' : 'text-[#525866]'
                          }`}
                        >
                          {chartDays === 7
                            ? day.shortDay
                            : day.shortDate.replace(' ', '')}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Day Live Callout Strip */}
                {inspectedDay && (
                  <div className="mt-3 p-3.5 rounded-2xl bg-[#EEF3FF] border border-[#2D68FE]/30 flex flex-wrap items-center justify-between gap-3 text-[13px]">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#181A20] text-white font-extrabold">
                        {inspectedDay.shortDay}, {inspectedDay.shortDate}
                      </span>
                      <span className="font-bold text-[#525866]">
                        {inspectedDay.startLabel
                          ? `Shift: ${inspectedDay.startLabel} → ${inspectedDay.endLabel}`
                          : 'No shift logged on this day'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 font-extrabold text-[#181A20] tabular-nums">
                      <span>{inspectedDay.orders} Orders</span>
                      <span>
                        {inspectedDay.volume}{' '}
                        {isOperator ? 'Sheets' : 'EGP Cash'}
                      </span>
                      <span className="text-[#2D68FE]">
                        {inspectedDay.amount} EGP Total
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Clean Performance Scorecard Card (4 cols) */}
          <section className="lg:col-span-4 bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[6px_6px_0px_#181A20] p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div>
              <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#525866]">
                Overall Scorecard
              </span>
              <div className="mt-2 flex items-baseline justify-between gap-2">
                <p className="font-display text-[44px] font-extrabold text-[#181A20] tabular-nums leading-none">
                  {metrics.completedCount}
                </p>
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-[12px] font-extrabold">
                  +{metrics.todayCount} today
                </span>
              </div>
              <p className="text-[14px] font-bold text-[#525866] mt-1">
                {isOperator
                  ? 'Total print orders completed'
                  : 'Total orders verified & delivered'}
              </p>
            </div>

            {/* Clean Divider Stats */}
            <div className="space-y-3 py-4 border-y border-[#181A20]/15 text-[14px]">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#525866] flex items-center gap-2">
                  {isOperator ? (
                    <Layers className="w-4 h-4 text-[#FFB800]" />
                  ) : (
                    <Banknote className="w-4 h-4 text-[#FFB800]" />
                  )}
                  {isOperator ? 'Sheets Produced' : 'Cash Collected'}
                </span>
                <span className="font-extrabold text-[#181A20] tabular-nums">
                  {isOperator
                    ? `${metrics.totalSheets} sheets`
                    : `${metrics.cashAmount.toFixed(0)} EGP`}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#525866] flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-600" />
                  {isOperator ? 'Completion Rate' : 'PIN Success Rate'}
                </span>
                <span className="font-extrabold text-emerald-700 tabular-nums">
                  {metrics.efficiencyRate}%
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#525866] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2D68FE]" />
                  {isOperator ? 'Currently in Queue' : 'Active on Route'}
                </span>
                <span className="font-extrabold text-[#2D68FE] tabular-nums">
                  {metrics.activeCount} orders
                </span>
              </div>
            </div>

            {/* Visual Mix Bar (Color vs B&W OR Cash vs Prepaid) */}
            <div className="space-y-2">
              <div className="flex justify-between text-[12px] font-extrabold">
                <span className="text-[#2D68FE]">
                  {isOperator
                    ? `Color (${primaryRatioPct}%)`
                    : `COD Cash (${primaryRatioPct}%)`}
                </span>
                <span className="text-[#525866]">
                  {isOperator
                    ? `B&W (${100 - primaryRatioPct}%)`
                    : `Prepaid (${100 - primaryRatioPct}%)`}
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-[#F3F4F6] overflow-hidden flex">
                <div
                  style={{ width: `${primaryRatioPct}%` }}
                  className="h-full bg-[#2D68FE] transition-all duration-500"
                />
                <div
                  style={{ width: `${100 - primaryRatioPct}%` }}
                  className="h-full bg-[#FFB800] transition-all duration-500"
                />
              </div>
            </div>
          </section>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* 3. CLEAN SHIFT LOG & RECENT ORDERS (NO HEAVY INNER BOXES)          */}
        {/* ------------------------------------------------------------------ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Working Hours Log by Day (5 cols) */}
          <section className="lg:col-span-5 bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[6px_6px_0px_#181A20] p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2.5">
              <CalendarDays className="w-5 h-5 text-[#2D68FE]" />
              <div>
                <h3 className="font-display text-[20px] font-extrabold text-[#181A20]">
                  Daily Shift Windows
                </h3>
                <p className="text-[12px] font-semibold text-[#525866]">
                  Active working hours &amp; orders per day
                </p>
              </div>
            </div>

            {activeWorkDays.length === 0 ? (
              <p className="text-[14px] font-semibold text-[#525866] py-6 text-center">
                No shift activity recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-[#181A20]/10">
                {activeWorkDays.map((day) => (
                  <div
                    key={day.key}
                    onClick={() => setSelectedDayKey(day.key)}
                    className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 cursor-pointer hover:bg-[#F8FAFC] px-2 rounded-xl transition-colors"
                  >
                    <div>
                      <p className="text-[14px] font-extrabold text-[#181A20]">
                        {day.shortDay}, {day.shortDate}
                        {day.key === todayKey && (
                          <span className="ml-2 px-2 py-0.5 rounded-full bg-[#2D68FE] text-white text-[10px] font-extrabold">
                            Today
                          </span>
                        )}
                      </p>
                      <p className="text-[13px] font-semibold text-[#525866] tabular-nums mt-0.5">
                        {day.startLabel || '09:00 AM'} →{' '}
                        {day.endLabel || '05:00 PM'}
                      </p>
                    </div>

                    <span className="px-3 py-1 rounded-full bg-[#F3F4F6] text-[12px] font-extrabold text-[#181A20] tabular-nums">
                      {day.totalHandled}{' '}
                      {day.totalHandled === 1 ? 'Order' : 'Orders'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Orders List (7 cols) */}
          <section className="lg:col-span-7 bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[6px_6px_0px_#181A20] p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {isOperator ? (
                  <FileText className="w-5 h-5 text-[#2D68FE]" />
                ) : (
                  <Package className="w-5 h-5 text-[#2D68FE]" />
                )}
                <div>
                  <h3 className="font-display text-[20px] font-extrabold text-[#181A20]">
                    Recent Orders
                  </h3>
                  <p className="text-[12px] font-semibold text-[#525866]">
                    Latest activity in your workspace
                  </p>
                </div>
              </div>

              <Link
                to={isOperator ? '/operator/history' : '/delivery'}
                className="text-[13px] font-extrabold text-[#2D68FE] hover:underline"
              >
                View All →
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <p className="text-[14px] font-semibold text-[#525866] py-6 text-center">
                No recent orders yet.
              </p>
            ) : (
              <div className="divide-y divide-[#181A20]/10">
                {recentOrders.map((order) => {
                  const id = getOrderId(order);
                  const st = normStatus(getRawStatus(order));
                  const customer =
                    order.customer_name ||
                    order.customer?.full_name ||
                    'Customer';
                  const amount = Number(order.total_amount || 0).toFixed(0);

                  return (
                    <div
                      key={id}
                      className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 px-2 rounded-xl hover:bg-[#F8FAFC] transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[13px] font-extrabold text-[#2D68FE] tabular-nums">
                            #ORD-{id}
                          </span>
                          <span className="text-[14px] font-extrabold text-[#181A20] truncate">
                            {customer}
                          </span>
                        </div>
                        <p className="text-[12px] font-semibold text-[#525866] truncate mt-0.5">
                          {order.delivery_address || 'Studio Pickup'} •{' '}
                          {formatClockTime(
                            order.order_date || order.created_at
                          )}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-[13px] font-extrabold text-[#181A20] tabular-nums">
                          {amount} EGP
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                            st === 'Delivered' || st === 'Processing'
                              ? 'bg-emerald-100 text-emerald-900'
                              : st === 'Out_for_Delivery' || st === 'Printing'
                              ? 'bg-[#EEF3FF] text-[#2D68FE]'
                              : 'bg-[#FFF6DB] text-[#92400E]'
                          }`}
                        >
                          {st.replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}