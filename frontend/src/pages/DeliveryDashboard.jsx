import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Banknote,
  MapPin,
  User,
  Phone,
  Package,
  CheckCircle2,
  Truck,
  AlertCircle,
  Loader2,
  KeyRound,
} from 'lucide-react';
import api from '../api/axios';

function getOrderId(order) {
  return order.order_id ?? order.id;
}

function getRawStatus(order) {
  return order.order_status || order.status || 'Processing';
}

function normStatus(status) {
  const s = String(status || '')
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  if (s.includes('deliver') && !s.includes('out')) return 'completed';
  if (s.includes('out') || s.includes('transit') || s.includes('picked')) {
    return 'active';
  }
  if (
    s === 'processing' ||
    s.includes('ready') ||
    s === 'pending' ||
    s === 'printing'
  ) {
    return 'pickup';
  }
  return 'other';
}

function isCashPayment(order) {
  const method =
    order.payment?.payment_method ||
    order.payment_method ||
    'Cash_on_Delivery';
  const m = String(method).toLowerCase();
  return m.includes('cash') || m === 'cod';
}

function summarizePackage(order) {
  const items = order.items || order.order_items || [];
  if (items.length === 0) {
    return 'Printed Order Package';
  }

  const totalCount = items.reduce((sum, it) => sum + Number(it.copies || 1), 0);
  const itemWord = totalCount === 1 ? 'Printed Item' : 'Printed Items';

  const details = items.slice(0, 2).map((it) => {
    const cfg = it.configuration || it.config || it;
    const size = cfg.paper_size || 'A4';
    const binding = cfg.binding_type || 'Loose';
    const copies = Number(it.copies || 1);

    if (['A0', 'A1', 'A2'].includes(String(size).toUpperCase())) {
      return `${copies} ${size} Rolled Tube`;
    }
    if (String(binding).toLowerCase() === 'loose') {
      return `${copies} ${size} Loose Set`;
    }
    return `${copies} ${binding} Bound`;
  });

  const extra = items.length > 2 ? ` +${items.length - 2} more` : '';
  return `${totalCount} ${itemWord} • ${details.join(' + ')}${extra}`;
}

export default function DeliveryDashboard() {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState('pickup'); // 'pickup' | 'active' | 'completed'
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [verifyingOrderId, setVerifyingOrderId] = useState(null);
  const [pinDigits, setPinDigits] = useState(['', '', '', '']);
  const [pinError, setPinError] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const inputRefs = useRef([]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 3000);
  };

  const fetchDeliveries = useCallback(async (silent = false) => {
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
            'Failed to load delivery route.'
        );
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeliveries(false);
    const interval = setInterval(() => fetchDeliveries(true), 10000);
    return () => clearInterval(interval);
  }, [fetchDeliveries]);

  const pickupOrders = orders.filter(
    (o) => normStatus(getRawStatus(o)) === 'pickup'
  );
  const activeOrders = orders.filter(
    (o) => normStatus(getRawStatus(o)) === 'active'
  );
  const completedOrders = orders.filter(
    (o) => normStatus(getRawStatus(o)) === 'completed'
  );

  useEffect(() => {
    if (
      !loading &&
      pickupOrders.length === 0 &&
      activeOrders.length > 0 &&
      activeTab === 'pickup'
    ) {
      setActiveTab('active');
    }
  }, [loading, pickupOrders.length, activeOrders.length, activeTab]);

  const displayedOrders =
    activeTab === 'pickup'
      ? pickupOrders
      : activeTab === 'active'
      ? activeOrders
      : completedOrders;

  const openPinVerification = (orderId) => {
    setVerifyingOrderId(orderId);
    setPinDigits(['', '', '', '']);
    setPinError('');
    setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 50);
  };

  const handleDigitChange = (index, value) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...pinDigits];
    next[index] = clean;
    setPinDigits(next);
    setPinError('');

    if (clean && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !pinDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePinPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 4);
    if (!pasted) return;
    const next = ['', '', '', ''];
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i];
    }
    setPinDigits(next);
    setPinError('');
    const nextFocus = Math.min(pasted.length, 3);
    inputRefs.current[nextFocus]?.focus();
  };

  const handleStatusUpdate = async (orderId, nextStatus, deliveryPin = '') => {
    setUpdatingId(orderId);
    setError('');
    setPinError('');
    try {
      const payload = { order_status: nextStatus };
      if (nextStatus === 'Delivered') {
        payload.delivery_pin = deliveryPin;
      }

      const res = await api.patch(`/orders/${orderId}/status/`, payload);
      setOrders((prev) =>
        prev.map((o) => (getOrderId(o) === orderId ? res.data : o))
      );
      showToast(
        nextStatus === 'Out_for_Delivery'
          ? `Order #ORD-${orderId} is now Out for Delivery`
          : `Order #ORD-${orderId} verified & delivered`
      );
      if (nextStatus === 'Out_for_Delivery') setActiveTab('active');
      if (nextStatus === 'Delivered') {
        setVerifyingOrderId(null);
        setPinDigits(['', '', '', '']);
        setActiveTab('completed');
      }
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        err.response?.data?.detail ||
        'Could not update delivery status.';
      if (nextStatus === 'Delivered') {
        setPinError(msg);
      } else {
        setError(msg);
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const tabs = [
    { key: 'pickup', label: 'Ready for Pickup', count: pickupOrders.length },
    { key: 'active', label: 'Out for Delivery', count: activeOrders.length },
    { key: 'completed', label: 'Delivered', count: completedOrders.length },
  ];

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#FFFFFF]">
      <div className="max-w-[960px] mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Toast Feedback */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#0F172A] text-white text-[13px] font-medium shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Header & Segmented Tabs */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display text-[24px] font-bold tracking-tight text-[#0F172A]">
              Courier Delivery Route
            </h1>
            <p className="text-[14px] text-[#64748B] mt-0.5">
              Pick up ready print batches and verify customer PIN at handoff
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] self-start">
            {tabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap ${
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
        </div>

        {/* Error Banner */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[13px] flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-44 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/60 animate-pulse"
              />
            ))}
          </div>
        ) : displayedOrders.length === 0 ? (
          <div className="py-16 px-6 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/40 text-center">
            <div className="w-12 h-12 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center mx-auto text-[#64748B] mb-3">
              <Truck className="w-6 h-6" />
            </div>
            <h2 className="font-display text-[16px] font-semibold text-[#0F172A]">
              No orders in {tabs.find((t) => t.key === activeTab)?.label}
            </h2>
            <p className="text-[13px] text-[#64748B] mt-1">
              Orders assigned to you by the print studio will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {displayedOrders.map((order) => {
              const id = getOrderId(order);
              const rawStatus = getRawStatus(order);
              const status = normStatus(rawStatus);
              const isReadyForPickup =
                String(rawStatus).toLowerCase() === 'processing' ||
                String(rawStatus).toLowerCase().includes('ready');
              const cod = isCashPayment(order);
              const amount = Number(order.total_amount || 0).toFixed(2);
              const customerName =
                order.customer_name ||
                order.customer?.full_name ||
                'Customer';
              const customerPhone =
                order.customer_phone ||
                order.customer?.phone_number ||
                order.phone_number ||
                '';
              const isUpdating = updatingId === id;
              const isVerifying = verifyingOrderId === id;
              const fullPin = pinDigits.join('');

              return (
                <article
                  key={id}
                  className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 space-y-4 transition-colors hover:border-slate-300"
                >
                  {/* Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[#E2E8F0]">
                    <div className="flex items-center gap-2.5">
                      <span className="font-display text-[15px] font-bold text-[#0F172A] tabular-nums">
                        #ORD-{id}
                      </span>

                      {status === 'pickup' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                          {isReadyForPickup
                            ? 'Ready for Pickup'
                            : 'Assigned • Printing'}
                        </span>
                      )}

                      {status === 'active' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-[#EFF6FF] text-[#2563EB] border border-[#DBEAFE]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-pulse" />
                          Out for Delivery
                        </span>
                      )}

                      {status === 'completed' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Delivered
                        </span>
                      )}
                    </div>

                    {cod ? (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[12px] font-semibold tabular-nums">
                        <Banknote className="w-3.5 h-3.5 text-amber-600" />
                        <span>Collect {amount} EGP (Cash)</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[12px] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Prepaid Online ({amount} EGP)</span>
                      </div>
                    )}
                  </div>

                  {/* Destination & Recipient */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-[#2563EB] shrink-0 mt-1" />
                        <p className="font-display text-[17px] font-bold text-[#0F172A] leading-snug">
                          {order.delivery_address || 'Local Delivery Address'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pl-6 text-[13px] text-[#64748B]">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#0F172A]">
                          <User className="w-3.5 h-3.5 text-[#64748B]" />
                          {customerName}
                        </span>
                        {customerPhone && (
                          <span className="tabular-nums">{customerPhone}</span>
                        )}
                      </div>
                    </div>

                    {customerPhone && (
                      <a
                        href={`tel:${customerPhone}`}
                        className="h-9 px-3.5 rounded-xl bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#2563EB] text-[#0F172A] hover:text-[#2563EB] text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors shrink-0 self-start sm:self-center"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Call Customer</span>
                      </a>
                    )}
                  </div>

                  {/* Package Summary */}
                  <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]/80 text-[13px] text-[#0F172A]">
                    <Package className="w-4 h-4 text-[#64748B] shrink-0" />
                    <span className="font-medium">
                      {summarizePackage(order)}
                    </span>
                  </div>

                  {/* Primary Action Button */}
                  {status === 'pickup' && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() =>
                        handleStatusUpdate(id, 'Out_for_Delivery')
                      }
                      className="w-full h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-[14px] flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
                    >
                      {isUpdating ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Truck className="w-4 h-4" />
                      )}
                      <span>Confirm Pickup →</span>
                    </button>
                  )}

                  {status === 'active' && !isVerifying && (
                    <button
                      type="button"
                      onClick={() => openPinVerification(id)}
                      className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[14px] flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
                    >
                      <KeyRound className="w-4 h-4" />
                      <span>Enter Customer PIN to Deliver →</span>
                    </button>
                  )}

                  {/* 4-Digit PIN Verification Drawer */}
                  {status === 'active' && isVerifying && (
                    <div className="p-4 sm:p-5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[14px] font-bold text-[#0F172A]">
                            Verify Customer Delivery PIN
                          </p>
                          <p className="text-[12px] text-[#64748B] mt-0.5">
                            Ask {customerName} for the 4-digit code shown on their InkDrop order screen.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setVerifyingOrderId(null);
                            setPinError('');
                          }}
                          className="text-[12px] font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div
                        className="flex items-center justify-center gap-3"
                        onPaste={handlePinPaste}
                      >
                        {pinDigits.map((digit, idx) => (
                          <input
                            key={idx}
                            ref={(el) => {
                              inputRefs.current[idx] = el;
                            }}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={(e) =>
                              handleDigitChange(idx, e.target.value)
                            }
                            onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                            aria-label={`PIN digit ${idx + 1}`}
                            className="w-12 h-13 text-center font-display text-[22px] font-bold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-xl focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 outline-none tabular-nums"
                          />
                        ))}
                      </div>

                      {pinError && (
                        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[12px] flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                          <span>{pinError}</span>
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={isUpdating || fullPin.length !== 4}
                        onClick={() =>
                          handleStatusUpdate(id, 'Delivered', fullPin)
                        }
                        className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-[14px] flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
                      >
                        {isUpdating ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                        <span>Confirm Delivery ✓</span>
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}