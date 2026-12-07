import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  MapPin,
  Check,
  FileText,
  PackageOpen,
  AlertCircle,
  Truck,
  ShieldCheck,
  Copy,
} from 'lucide-react';
import api from '../api/axios';

const ORDER_STEPS = [
  { key: 'pending', label: 'Pending' },
  { key: 'printing', label: 'Printing' },
  { key: 'ready', label: 'Ready for Pickup' },
  { key: 'out_for_delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
];

function getOrderId(order) {
  return order.order_id ?? order.id;
}

function normStatus(status) {
  const s = String(status || 'Pending')
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  if (s.includes('deliver') && !s.includes('out')) return 'delivered';
  if (s.includes('out') || s.includes('transit') || s.includes('picked')) {
    return 'out_for_delivery';
  }
  if (s === 'processing' || s.includes('ready')) return 'ready';
  if (s.includes('print')) return 'printing';
  if (s.includes('cancel')) return 'cancelled';
  return 'pending';
}

function getStepIndex(normalizedStatus) {
  const idx = ORDER_STEPS.findIndex((st) => st.key === normalizedStatus);
  return idx === -1 ? 0 : idx;
}

function formatPaymentMethod(method) {
  if (!method) return 'Cash on Delivery';
  return String(method)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatOrderDate(dateStr, prefix = 'Placed') {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return String(dateStr);

  const now = new Date();
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (isToday) {
    const time = date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
    return `${prefix} Today, ${time}`;
  }

  const formatted = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return `${prefix} ${formatted}`;
}

function formatItemSpecs(item) {
  const doc = item.document || {};
  const cfg = item.configuration || item.config || item;

  const fileName =
    doc.file_name || item.file_name || item.document_name || 'Document.pdf';
  const pageCount = Number(doc.page_count ?? item.page_count ?? 0);
  const paperSize = cfg.paper_size || 'A4';

  const rawColor = String(cfg.color_mode || 'BW').toLowerCase();
  const colorLabel = rawColor.includes('color') ? 'Full Color' : 'B&W';

  const rawLayout = String(cfg.layout || 'Single_Sided').toLowerCase();
  const layoutLabel = rawLayout.includes('double')
    ? 'Both Sides'
    : 'Single-Sided';

  const isLargeFormat = ['A0', 'A1', 'A2'].includes(
    String(paperSize).toUpperCase()
  );
  const rawBinding = cfg.binding_type || 'Loose';
  const bindingLabel =
    isLargeFormat && String(rawBinding).toLowerCase() === 'loose'
      ? 'Rolled'
      : rawBinding === 'Loose'
      ? 'None'
      : rawBinding;

  const copies = Number(item.copies || 1);

  const parts = [
    pageCount > 0 ? `${pageCount} ${pageCount === 1 ? 'page' : 'pages'}` : null,
    paperSize,
    colorLabel,
    layoutLabel,
    bindingLabel,
    `×${copies} ${copies === 1 ? 'copy' : 'copies'}`,
  ].filter(Boolean);

  return {
    fileName,
    specsLine: parts.join(' • '),
    subtotal: Number(item.subtotal || 0).toFixed(2),
  };
}

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all' | 'active' | 'completed'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const fetchOrders = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api.get('/orders/');
      const list = Array.isArray(res.data)
        ? res.data
        : res.data?.results || [];
      setOrders(list);
      setError('');
    } catch (err) {
      if (!silent) {
        setError(
          err.response?.data?.error ||
            err.response?.data?.detail ||
            'Unable to load your orders.'
        );
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders(false);
    const interval = setInterval(() => fetchOrders(true), 8000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const handleCopyPin = (orderId, pin) => {
    if (!pin) return;
    navigator.clipboard?.writeText(pin);
    setCopiedId(orderId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const activeOrders = orders.filter((o) => {
    const s = normStatus(o.order_status || o.status);
    return s !== 'delivered' && s !== 'cancelled';
  });

  const completedOrders = orders.filter((o) => {
    const s = normStatus(o.order_status || o.status);
    return s === 'delivered' || s === 'cancelled';
  });

  const displayedOrders =
    filter === 'active'
      ? activeOrders
      : filter === 'completed'
      ? completedOrders
      : orders;

  const tabs = [
    { key: 'all', label: 'All', count: orders.length },
    { key: 'active', label: 'Active', count: activeOrders.length },
    { key: 'completed', label: 'Completed', count: completedOrders.length },
  ];

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#FFFFFF]">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Header & Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-[24px] font-bold tracking-tight text-[#0F172A]">
              My Orders
            </h1>
            <p className="text-[14px] text-[#64748B] mt-0.5">
              Track live print production and courier delivery
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Segmented Tab Control */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              {tabs.map((tab) => {
                const active = filter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilter(tab.key)}
                    className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all cursor-pointer ${
                      active
                        ? 'bg-[#FFFFFF] text-[#2563EB] font-semibold shadow-2xs border border-[#E2E8F0]/80'
                        : 'text-[#64748B] hover:text-[#0F172A] border border-transparent'
                    }`}
                  >
                    {tab.label} ({tab.count})
                  </button>
                );
              })}
            </div>

            <Link
              to="/customer/new-order"
              className="h-10 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-[13px] inline-flex items-center gap-1.5 transition-colors shadow-2xs"
            >
              <Plus className="w-4 h-4" />
              <span>New Print Order</span>
            </Link>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[13px] flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Orders List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-48 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/60 animate-pulse"
              />
            ))}
          </div>
        ) : displayedOrders.length === 0 ? (
          <div className="py-16 px-6 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/40 text-center">
            <div className="w-12 h-12 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center mx-auto text-[#64748B] mb-3">
              <PackageOpen className="w-6 h-6" />
            </div>
            <h2 className="font-display text-[16px] font-semibold text-[#0F172A]">
              No orders found
            </h2>
            <p className="text-[13px] text-[#64748B] mt-1">
              {filter === 'all'
                ? 'Upload your first PDF document to start a commercial print order.'
                : `You don't have any ${filter} print orders right now.`}
            </p>
            <Link
              to="/customer/new-order"
              className="mt-4 h-10 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold text-[13px] inline-flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Print Order</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {displayedOrders.map((order) => {
              const id = getOrderId(order);
              const normalized = normStatus(order.order_status || order.status);
              const currentStep = getStepIndex(normalized);
              const isDelivered = normalized === 'delivered';
              const isCancelled = normalized === 'cancelled';
              const items = order.items || order.order_items || [];
              const paymentMethod =
                order.payment?.payment_method ||
                order.payment_method ||
                'Cash_on_Delivery';

              return (
                <article
                  key={id}
                  className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl overflow-hidden transition-colors hover:border-slate-300"
                >
                  {/* Card Header */}
                  <div className="px-5 sm:px-6 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
                      <span className="font-display text-[15px] font-bold text-[#0F172A] tabular-nums">
                        #ORD-{id}
                      </span>

                      <span className="text-[#64748B]">
                        {formatOrderDate(order.order_date)}
                      </span>

                      {order.delivery_address && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="inline-flex items-center gap-1 text-[#64748B]">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />
                            <span>{order.delivery_address}</span>
                          </span>
                        </>
                      )}

                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A]">
                        {formatPaymentMethod(paymentMethod)}
                      </span>

                      {order.delivery_agent_name && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB]">
                          <Truck className="w-3 h-3" />
                          <span>Courier: {order.delivery_agent_name}</span>
                        </span>
                      )}
                    </div>

                    <span className="font-display text-[16px] font-bold text-[#0F172A] tabular-nums">
                      {Number(order.total_amount || 0).toFixed(2)} EGP
                    </span>
                  </div>

                  {/* 5-Stage Horizontal Progress Stepper */}
                  {isCancelled ? (
                    <div className="px-6 py-4 bg-red-50/60 border-b border-[#E2E8F0] text-[13px] font-medium text-red-700">
                      This order has been cancelled.
                    </div>
                  ) : (
                    <div className="px-6 sm:px-10 py-6 bg-[#F8FAFC]/50 border-b border-[#E2E8F0]">
                      <div className="relative flex items-start justify-between">
                        {ORDER_STEPS.map((step, idx) => {
                          const completed = isDelivered || idx < currentStep;
                          const active = !isDelivered && idx === currentStep;
                          const isLast = idx === ORDER_STEPS.length - 1;

                          return (
                            <div
                              key={step.key}
                              className="relative flex-1 flex flex-col items-center text-center"
                            >
                              {!isLast && (
                                <div
                                  className={`absolute top-4 left-1/2 w-full h-[2px] ${
                                    isDelivered || idx < currentStep
                                      ? isDelivered
                                        ? 'bg-emerald-500'
                                        : 'bg-[#2563EB]'
                                      : 'bg-[#E2E8F0]'
                                  }`}
                                />
                              )}

                              <div
                                className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                                  completed
                                    ? isDelivered
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-[#2563EB] text-white'
                                    : active
                                    ? 'bg-white border-2 border-[#2563EB] ring-4 ring-[#2563EB]/15'
                                    : 'bg-white border border-[#E2E8F0]'
                                }`}
                              >
                                {completed ? (
                                  <Check className="w-4 h-4 stroke-[2.5]" />
                                ) : active ? (
                                  <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                                ) : (
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                                )}
                              </div>

                              <span
                                className={`mt-2.5 text-[12px] leading-tight ${
                                  active
                                    ? 'font-semibold text-[#2563EB]'
                                    : completed
                                    ? isDelivered
                                      ? 'font-semibold text-emerald-700'
                                      : 'font-medium text-[#0F172A]'
                                    : 'font-medium text-[#64748B]'
                                }`}
                              >
                                {step.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Delivery Verification PIN Banner (Shown only when Out for Delivery) */}
                  {order.delivery_pin && normalized === 'out_for_delivery' && (
                    <div className="px-5 sm:px-6 py-4 bg-[#EFF6FF] border-b border-[#DBEAFE] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-white border border-[#DBEAFE] flex items-center justify-center shrink-0 text-[#2563EB]">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[13px] font-bold text-[#0F172A]">
                            Delivery Verification PIN
                          </p>
                          <p className="text-[12px] text-[#475569] mt-0.5">
                            Share this 4-digit code with the courier only after receiving and inspecting your prints.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-start sm:self-center">
                        <div className="px-4 py-2 rounded-xl bg-white border border-[#2563EB]/30 font-display text-[20px] font-extrabold tracking-[0.28em] text-[#2563EB] tabular-nums select-all">
                          {order.delivery_pin}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyPin(id, order.delivery_pin)}
                          title="Copy PIN"
                          className="h-10 px-3 rounded-xl bg-white hover:bg-[#F8FAFC] border border-[#DBEAFE] text-[#2563EB] text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          {copiedId === id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Document Items */}
                  <div className="divide-y divide-[#E2E8F0]/70">
                    {items.map((item, idx) => {
                      const formatted = formatItemSpecs(item);
                      return (
                        <div
                          key={item.order_item_id || item.id || idx}
                          className="px-5 sm:px-6 py-3.5 flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] border border-[#DBEAFE] flex items-center justify-center shrink-0 text-[#2563EB]">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[14px] font-semibold text-[#0F172A] truncate">
                                {formatted.fileName}
                              </p>
                              <p className="text-[12px] text-[#64748B] mt-0.5">
                                {formatted.specsLine}
                              </p>
                            </div>
                          </div>

                          <span className="text-[14px] font-semibold text-[#0F172A] tabular-nums shrink-0">
                            {formatted.subtotal} EGP
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}