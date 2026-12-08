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
  ArrowRight,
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
  if (items.length === 0) return 'Printed Order Package';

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
  const [activeTab, setActiveTab] = useState('pickup');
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
    setTimeout(() => inputRefs.current[0]?.focus(), 50);
  };

  const handleDigitChange = (index, value) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...pinDigits];
    next[index] = clean;
    setPinDigits(next);
    setPinError('');
    if (clean && index < 3) inputRefs.current[index + 1]?.focus();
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
    for (let i = 0; i < pasted.length; i += 1) next[i] = pasted[i];
    setPinDigits(next);
    setPinError('');
    inputRefs.current[Math.min(pasted.length, 3)]?.focus();
  };

  const handleStatusUpdate = async (orderId, nextStatus, deliveryPin = '') => {
    setUpdatingId(orderId);
    setError('');
    setPinError('');
    try {
      const payload = { order_status: nextStatus };
      if (nextStatus === 'Delivered') payload.delivery_pin = deliveryPin;

      const res = await api.patch(`/orders/${orderId}/status/`, payload);
      setOrders((prev) =>
        prev.map((o) => (getOrderId(o) === orderId ? res.data : o))
      );
      showToast(
        nextStatus === 'Out_for_Delivery'
          ? `Order #ORD-${orderId} is Out for Delivery`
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
      if (nextStatus === 'Delivered') setPinError(msg);
      else setError(msg);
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
    <div className="min-h-[calc(100vh-92px)] bg-[#F3F4F6] text-[#181A20]">
      <div className="max-w-[1220px] mx-auto px-4 sm:px-8 py-8 space-y-7">
        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-5 py-3.5 rounded-2xl bg-[#181A20] text-white border-2 border-[#2D68FE] shadow-[5px_5px_0px_#2D68FE] text-[15px] font-extrabold">
            <CheckCircle2 className="w-5 h-5 text-[#FFB800] shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Header & Single-Row Ink Segmented Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2D68FE]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFB800]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4]" />
            </div>
            <h1 className="font-display text-[34px] sm:text-[40px] font-extrabold tracking-tight text-[#181A20]">
              Courier Delivery Route
            </h1>
            <p className="text-[16px] text-[#525866] font-semibold mt-0.5">
              Pick up sealed print parcels and verify 4-digit PIN on arrival
            </p>
          </div>

          <div className="inline-flex flex-nowrap items-center gap-1.5 p-1.5 rounded-2xl bg-white border-2 border-[#181A20] shadow-[4px_4px_0px_#181A20] overflow-x-auto max-w-full self-start lg:self-auto shrink-0">
            {tabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2 rounded-xl text-[14px] font-extrabold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#2D68FE] text-white border-2 border-[#181A20] shadow-[2px_2px_0px_#181A20]'
                      : 'text-[#181A20] hover:bg-[#FFB800]/20 border-2 border-transparent'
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
          <div className="p-4 rounded-2xl bg-red-50 border-2 border-[#181A20] shadow-[4px_4px_0px_#EF4444] text-red-700 text-[16px] font-extrabold flex items-center gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Orders List */}
        {loading ? (
          <div className="space-y-5">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-48 rounded-3xl bg-white border-2 border-[#181A20]/20 animate-pulse"
              />
            ))}
          </div>
        ) : displayedOrders.length === 0 ? (
          <div className="ink-card py-16 px-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#EEF3FF] border-2 border-[#181A20] text-[#2D68FE] flex items-center justify-center mx-auto mb-4 shadow-[3px_3px_0px_#181A20]">
              <Truck className="w-8 h-8" />
            </div>
            <h2 className="font-display text-[24px] font-extrabold text-[#181A20]">
              No orders in {tabs.find((t) => t.key === activeTab)?.label}
            </h2>
            <p className="text-[16px] text-[#525866] font-semibold mt-1">
              Assigned print deliveries will show up here automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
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

              const statusDotColor =
                status === 'completed'
                  ? '#10B981'
                  : status === 'active'
                  ? '#2D68FE'
                  : '#FFB800';

              return (
                <article
                  key={id}
                  className="relative bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[6px_6px_0px_#181A20] p-6 space-y-5 transition-all"
                >
                  {/* CMYK Status Ink Splatter on Card Top-Right */}
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: statusDotColor }}
                    className="absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full border-2 border-[#181A20]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -top-4 right-5 w-2.5 h-2.5 rounded-full bg-[#06B6D4]"
                  />

                  {/* Top Row: Order ID, Status & Payment Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-[#181A20]">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="px-3 py-1 rounded-xl bg-[#181A20] text-white font-display text-[19px] font-extrabold tabular-nums">
                        #ORD-{id}
                      </span>

                      {status === 'pickup' && (
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[13px] font-extrabold bg-[#FFF6DB] text-[#92400E] border-2 border-[#181A20]">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#FFB800] border border-[#181A20]" />
                          {isReadyForPickup
                            ? 'Ready for Pickup'
                            : 'Assigned • Printing'}
                        </span>
                      )}

                      {status === 'active' && (
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[13px] font-extrabold bg-[#EEF3FF] text-[#2D68FE] border-2 border-[#181A20]">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#2D68FE] animate-ping" />
                          Out for Delivery
                        </span>
                      )}

                      {status === 'completed' && (
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[13px] font-extrabold bg-emerald-50 text-emerald-800 border-2 border-[#181A20]">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-[#181A20]" />
                          Delivered
                        </span>
                      )}
                    </div>

                    {cod ? (
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFB800] text-[#181A20] border-2 border-[#181A20] shadow-[2px_2px_0px_#181A20] text-[14px] font-extrabold tabular-nums">
                        <Banknote className="w-4 h-4" />
                        <span>Collect {amount} EGP (Cash)</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-900 border-2 border-[#181A20] shadow-[2px_2px_0px_#181A20] text-[14px] font-extrabold">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Prepaid ({amount} EGP)</span>
                      </div>
                    )}
                  </div>

                  {/* Address & Customer Contact */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-start gap-2.5">
                        <MapPin className="w-5 h-5 text-[#2D68FE] shrink-0 mt-1" />
                        <p className="font-display text-[20px] font-extrabold text-[#181A20]">
                          {order.delivery_address || 'Local Delivery Address'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pl-7 text-[15px] text-[#525866] font-bold">
                        <span className="inline-flex items-center gap-1.5 font-extrabold text-[#181A20]">
                          <User className="w-4 h-4 text-[#2D68FE]" />
                          {customerName}
                        </span>
                        {customerPhone && (
                          <span className="px-2.5 py-0.5 rounded-lg bg-[#F3F4F6] text-[#181A20] tabular-nums">
                            {customerPhone}
                          </span>
                        )}
                      </div>
                    </div>

                    {customerPhone && (
                      <a
                        href={`tel:${customerPhone}`}
                        className="ink-btn-secondary px-4 py-2.5 text-[14px] inline-flex items-center gap-2 shrink-0 self-start sm:self-center"
                      >
                        <Phone className="w-4 h-4 text-[#2D68FE]" />
                        <span>Call Customer</span>
                      </a>
                    )}
                  </div>

                  {/* Package Summary Box */}
                  <div className="flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-[#F8FAFC] border-2 border-[#181A20] text-[15px] text-[#181A20]">
                    <div className="w-9 h-9 rounded-xl bg-[#2D68FE] text-white border border-[#181A20] flex items-center justify-center shrink-0">
                      <Package className="w-4 h-4" />
                    </div>
                    <span className="font-extrabold">{summarizePackage(order)}</span>
                  </div>

                  {/* Action Buttons */}
                  {status === 'pickup' && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() =>
                        handleStatusUpdate(id, 'Out_for_Delivery')
                      }
                      className="ink-btn-primary w-full py-3.5 text-[16px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isUpdating ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Truck className="w-5 h-5" />
                      )}
                      <span>Confirm Pickup</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  {status === 'active' && !isVerifying && (
                    <button
                      type="button"
                      onClick={() => openPinVerification(id)}
                      className="ink-btn-primary w-full py-3.5 text-[16px] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <KeyRound className="w-5 h-5" />
                      <span>Enter Customer PIN</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  {/* 4-Digit PIN Verification Panel */}
                  {status === 'active' && isVerifying && (
                    <div className="p-5 rounded-2xl bg-[#EEF3FF] border-2 border-[#181A20] shadow-[4px_4px_0px_#2D68FE] space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[18px] font-extrabold text-[#181A20]">
                            Enter 4-Digit Delivery PIN
                          </p>
                          <p className="text-[14px] text-[#525866] font-semibold">
                            Ask {customerName} for their order verification code.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setVerifyingOrderId(null);
                            setPinError('');
                          }}
                          className="px-3 py-1 rounded-xl bg-white border border-[#181A20] text-[13px] font-extrabold text-[#181A20] hover:bg-[#FFB800]/20 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>

                      <div
                        className="flex items-center justify-center gap-3.5"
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
                            className="w-15 h-15 text-center font-display text-[28px] font-extrabold text-[#181A20] bg-white border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20] rounded-2xl focus:border-[#2D68FE] focus:shadow-[3px_3px_0px_#2D68FE] outline-none tabular-nums"
                          />
                        ))}
                      </div>

                      {pinError && (
                        <div className="p-3.5 rounded-xl bg-red-50 border-2 border-[#181A20] text-red-700 text-[14px] font-extrabold flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{pinError}</span>
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={isUpdating || fullPin.length !== 4}
                        onClick={() =>
                          handleStatusUpdate(id, 'Delivered', fullPin)
                        }
                        className="ink-btn-primary w-full py-3.5 text-[16px] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {isUpdating ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-5 h-5" />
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