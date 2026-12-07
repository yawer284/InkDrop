import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  MapPin,
  Check,
  FileText,
  PackageOpen,
  AlertCircle,
  ShieldCheck,
  Copy,
  Smartphone,
  Zap,
  CreditCard,
  Banknote,
  Maximize2,
  Palette,
  Layers,
  BookOpen,
  Compass,
  UserCheck,
  Receipt,
} from 'lucide-react';
import api from '../api/axios';

const ISO_DIMENSIONS_CM = {
  A0: '84.1 × 118.9 cm',
  A1: '59.4 × 84.1 cm',
  A2: '42.0 × 59.4 cm',
  A3: '29.7 × 42.0 cm',
  A4: '21.0 × 29.7 cm',
  A5: '14.8 × 21.0 cm',
};

function getPaymentBrand(rawMethod) {
  const m = String(rawMethod || 'Cash_on_Delivery').toLowerCase();

  if (m.includes('vodafone')) {
    return {
      label: 'Vodafone Cash',
      sublabel: 'Mobile Wallet Transfer',
      Icon: Smartphone,
      badgeBg: 'bg-[#FFF1F2]',
      textColor: 'text-[#E60000]',
      iconBg: 'bg-[#E60000] text-white',
      dotColor: '#E60000',
      isPrepaid: true,
    };
  }

  if (m.includes('instapay')) {
    return {
      label: 'InstaPay',
      sublabel: 'Instant Bank / IPA Transfer',
      Icon: Zap,
      badgeBg: 'bg-[#F5F3FF]',
      textColor: 'text-[#6D28D9]',
      iconBg: 'bg-[#6D28D9] text-white',
      dotColor: '#7C3AED',
      isPrepaid: true,
    };
  }

  if (m.includes('card') || m.includes('visa') || m.includes('master')) {
    return {
      label: 'Visa / Mastercard',
      sublabel: 'Online Card Payment',
      Icon: CreditCard,
      badgeBg: 'bg-[#EEF3FF]',
      textColor: 'text-[#1E3A8A]',
      iconBg: 'bg-[#2D68FE] text-white',
      dotColor: '#2D68FE',
      isPrepaid: true,
    };
  }

  return {
    label: 'Cash on Delivery',
    sublabel: 'Pay Cash to Courier on Arrival',
    Icon: Banknote,
    badgeBg: 'bg-[#ECFDF5]',
    textColor: 'text-[#047857]',
    iconBg: 'bg-[#059669] text-white',
    dotColor: '#059669',
    isPrepaid: false,
  };
}

function PendingStageIcon({ active, completed }) {
  const stroke = completed ? '#059669' : active ? '#2D68FE' : '#94A3B8';
  const fillSoft = completed ? '#D1FAE5' : active ? '#DBEAFE' : '#F1F5F9';

  return (
    <svg viewBox="0 0 64 64" className="w-11 h-11 overflow-visible" fill="none">
      {active && (
        <circle
          cx="32"
          cy="32"
          r="26"
          stroke="#2D68FE"
          strokeWidth="2"
          strokeDasharray="4 4"
          style={{
            transformOrigin: '32px 32px',
            animation: 'stagePulseRing 2.2s ease-in-out infinite',
          }}
        />
      )}
      <rect
        x="15"
        y="12"
        width="26"
        height="34"
        rx="5"
        fill={fillSoft}
        stroke={stroke}
        strokeWidth="2.6"
      />
      <line x1="21" y1="21" x2="34" y2="21" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="21" y1="27" x2="31" y2="27" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
      <line x1="21" y1="33" x2="27" y2="33" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="43" cy="42" r="11" fill="#FFFFFF" stroke={stroke} strokeWidth="2.6" />
      <line
        x1="43"
        y1="42"
        x2="43"
        y2="36"
        stroke={stroke}
        strokeWidth="2.4"
        strokeLinecap="round"
        style={
          active
            ? {
                transformOrigin: '43px 42px',
                animation: 'clockHandTick 3s linear infinite',
              }
            : undefined
        }
      />
      <line x1="43" y1="42" x2="47.5" y2="42" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

function PrintingStageIcon({ active, completed }) {
  const stroke = completed ? '#059669' : active ? '#2D68FE' : '#94A3B8';
  const bodyFill = completed ? '#D1FAE5' : active ? '#DBEAFE' : '#F1F5F9';

  return (
    <svg viewBox="0 0 64 64" className="w-11 h-11 overflow-visible" fill="none">
      <path
        d="M21 18V12C21 10.9 21.9 10 23 10H41C42.1 10 43 10.9 43 12V18"
        fill="#FFFFFF"
        stroke={stroke}
        strokeWidth="2.5"
      />
      <rect
        x="11"
        y="18"
        width="42"
        height="22"
        rx="6"
        fill={bodyFill}
        stroke={stroke}
        strokeWidth="2.6"
      />
      <circle
        cx="46"
        cy="24"
        r="2.4"
        fill={active ? '#FFB800' : stroke}
        style={active ? { animation: 'printerLedBlink 0.9s ease-in-out infinite' } : undefined}
      />
      <rect x="18" y="33" width="28" height="3.5" rx="1.75" fill={stroke} />
      <g style={active ? { animation: 'paperPrintSlide 1.8s ease-in-out infinite' } : undefined}>
        <rect
          x="20"
          y="34"
          width="24"
          height="19"
          rx="2.5"
          fill="#FFFFFF"
          stroke={stroke}
          strokeWidth="2.4"
        />
        <line x1="24" y1="40" x2="40" y2="40" stroke={active ? '#2D68FE' : stroke} strokeWidth="2.2" strokeLinecap="round" />
        <line x1="24" y1="45" x2="37" y2="45" stroke={active ? '#EC4899' : stroke} strokeWidth="2.2" strokeLinecap="round" />
        <line x1="24" y1="49.5" x2="33" y2="49.5" stroke={active ? '#FFB800' : stroke} strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function ReadyStageIcon({ active, completed }) {
  const stroke = completed ? '#059669' : active ? '#2D68FE' : '#94A3B8';
  const boxFill = completed ? '#D1FAE5' : active ? '#DBEAFE' : '#F1F5F9';

  return (
    <svg viewBox="0 0 64 64" className="w-11 h-11 overflow-visible" fill="none">
      <g
        style={
          active
            ? {
                transformOrigin: '32px 34px',
                animation: 'packageReadyBob 2.2s ease-in-out infinite',
              }
            : undefined
        }
      >
        <rect x="15" y="20" width="34" height="30" rx="6" fill={boxFill} stroke={stroke} strokeWidth="2.6" />
        <line x1="15" y1="29" x2="49" y2="29" stroke={stroke} strokeWidth="2.4" />
        <rect x="29" y="20" width="6" height="30" fill={active ? '#FFB800' : '#FFFFFF'} stroke={stroke} strokeWidth="2" />
        <circle
          cx="45"
          cy="45"
          r="9"
          fill={completed ? '#059669' : active ? '#2D68FE' : '#CBD5E1'}
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <path d="M41.5 45L44 47.5L49 42.5" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path
        d="M14 11L15.4 14.6L19 16L15.4 17.4L14 21L12.6 17.4L9 16L12.6 14.6L14 11Z"
        fill={active ? '#FFB800' : completed ? '#10B981' : '#CBD5E1'}
        style={active ? { transformOrigin: '14px 16px', animation: 'sparkleTwinkleStage 1.6s ease-in-out infinite' } : undefined}
      />
      <path
        d="M50 9L51 11.5L53.5 12.5L51 13.5L50 16L49 13.5L46.5 12.5L49 11.5L50 9Z"
        fill={active ? '#2D68FE' : completed ? '#10B981' : '#CBD5E1'}
        style={active ? { transformOrigin: '50px 12.5px', animation: 'sparkleTwinkleStage 1.6s ease-in-out 0.5s infinite' } : undefined}
      />
    </svg>
  );
}

function MotorcycleStageIcon({ active, completed }) {
  const stroke = completed ? '#059669' : active ? '#2D68FE' : '#94A3B8';
  const accent = completed ? '#10B981' : active ? '#FFB800' : '#CBD5E1';

  return (
    <svg viewBox="0 0 68 64" className="w-12 h-11 overflow-visible" fill="none">
      {active && (
        <g style={{ animation: 'motoWindStreak 1.1s linear infinite' }}>
          <line x1="3" y1="26" x2="11" y2="26" stroke="#2D68FE" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="1" y1="33" x2="9" y2="33" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="4" y1="40" x2="12" y2="40" stroke="#2D68FE" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}
      <g style={active ? { animation: 'motoRiderBounce 0.65s ease-in-out infinite' } : undefined}>
        <rect x="14" y="20" width="11" height="11" rx="2.5" fill={accent} stroke={stroke} strokeWidth="2.2" />
        <circle cx="33" cy="15" r="5.5" fill="#FFFFFF" stroke={stroke} strokeWidth="2.4" />
        <path d="M34.5 13.5H38.5C38.5 16 37 17.5 34.5 17.5V13.5Z" fill={stroke} />
        <path d="M27 32L31 22L38 26L44 26" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M17 38H36L43 24M40 24H46" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <path
          d="M20 34H34L39 39H23L20 34Z"
          fill={completed ? '#D1FAE5' : active ? '#DBEAFE' : '#E2E8F0'}
          stroke={stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </g>
      <g style={active ? { transformOrigin: '19px 46px', animation: 'wheelSpinFast 0.9s linear infinite' } : undefined}>
        <circle cx="19" cy="46" r="7.5" fill="#FFFFFF" stroke={stroke} strokeWidth="2.6" />
        <line x1="19" y1="39.5" x2="19" y2="52.5" stroke={stroke} strokeWidth="1.6" />
        <line x1="12.5" y1="46" x2="25.5" y2="46" stroke={stroke} strokeWidth="1.6" />
      </g>
      <g style={active ? { transformOrigin: '49px 46px', animation: 'wheelSpinFast 0.9s linear infinite' } : undefined}>
        <circle cx="49" cy="46" r="7.5" fill="#FFFFFF" stroke={stroke} strokeWidth="2.6" />
        <line x1="49" y1="39.5" x2="49" y2="52.5" stroke={stroke} strokeWidth="1.6" />
        <line x1="42.5" y1="46" x2="55.5" y2="46" stroke={stroke} strokeWidth="1.6" />
      </g>
      <line x1="10" y1="55.5" x2="58" y2="55.5" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeDasharray="6 5" />
    </svg>
  );
}

function DeliveredHandsStageIcon({ active, completed }) {
  const isLit = active || completed;
  const handStroke = isLit ? '#059669' : '#94A3B8';
  const courierSleeve = isLit ? '#2D68FE' : '#CBD5E1';
  const customerSleeve = isLit ? '#10B981' : '#E2E8F0';
  const parcelFill = isLit ? '#FFB800' : '#F1F5F9';

  return (
    <svg viewBox="0 0 68 64" className="w-12 h-11 overflow-visible" fill="none">
      <g style={isLit ? { animation: 'courierHandOffer 2.4s ease-in-out infinite' } : undefined}>
        <rect x="5" y="23" width="11" height="11" rx="3" fill={courierSleeve} />
        <path
          d="M16 25H26C28 25 29.5 26.5 29.5 28.5C29.5 30.2 28.2 31.5 26.5 31.5H16V25Z"
          fill="#FFFFFF"
          stroke={handStroke}
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <rect x="24" y="16" width="20" height="17" rx="4" fill={parcelFill} stroke={handStroke} strokeWidth="2.4" />
        <line x1="34" y1="16" x2="34" y2="33" stroke="#FFFFFF" strokeWidth="2.4" />
        <line x1="24" y1="24.5" x2="44" y2="24.5" stroke="#FFFFFF" strokeWidth="2.2" />
      </g>
      <g style={isLit ? { animation: 'customerHandReceive 2.4s ease-in-out infinite' } : undefined}>
        <rect x="52" y="37" width="11" height="11" rx="3" fill={customerSleeve} />
        <path
          d="M52 39H36C33.5 39 31.5 40.5 31.5 42.5C31.5 44.5 33.5 46 36 46H52V39Z"
          fill="#FFFFFF"
          stroke={handStroke}
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
      </g>
      {isLit && (
        <g style={{ transformOrigin: '34px 9px', animation: 'sparkleTwinkleStage 2s ease-in-out infinite' }}>
          <circle cx="34" cy="9" r="5.5" fill="#059669" />
          <path d="M31.5 9L33.2 10.7L36.8 7.3" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

const ORDER_STEPS = [
  {
    key: 'pending',
    label: 'Pending',
    statusHeadline: 'Order received & queued at InkDrop Print Studio',
    StageIcon: PendingStageIcon,
  },
  {
    key: 'printing',
    label: 'Printing',
    statusHeadline: 'Commercial printer is actively printing your pages now',
    StageIcon: PrintingStageIcon,
  },
  {
    key: 'ready',
    label: 'Ready for Pickup',
    statusHeadline: 'Printed, bound & sealed — ready for courier dispatch',
    StageIcon: ReadyStageIcon,
  },
  {
    key: 'out_for_delivery',
    label: 'Out for Delivery',
    statusHeadline: 'Courier is on the motorcycle heading to your address',
    StageIcon: MotorcycleStageIcon,
  },
  {
    key: 'delivered',
    label: 'Delivered',
    statusHeadline: 'Handed over safely to customer — print order complete',
    StageIcon: DeliveredHandsStageIcon,
  },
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

function parseItemDetails(item) {
  const doc = item.document || {};
  const cfg = item.configuration || item.config || item;

  const fileName =
    doc.file_name || item.file_name || item.document_name || 'Document.pdf';
  const pageCount = Number(doc.page_count ?? item.page_count ?? 1);
  const copies = Number(item.copies || 1);

  const paperSize = String(cfg.paper_size || 'A4').toUpperCase();
  const customW = cfg.custom_width || cfg.width;
  const customH = cfg.custom_height || cfg.height;
  const dimensions =
    customW && customH
      ? `${customW} × ${customH} cm`
      : ISO_DIMENSIONS_CM[paperSize] || 'Standard Size';

  const rawOrientation = String(cfg.orientation || 'Portrait').toLowerCase();
  const orientation = rawOrientation.includes('land')
    ? 'Landscape'
    : 'Portrait';

  const rawColor = String(cfg.color_mode || 'BW').toLowerCase();
  const isColor = rawColor.includes('color');
  const colorLabel = isColor ? 'Full Color (CMYK)' : 'Black & White';

  const rawLayout = String(cfg.layout || 'Single_Sided').toLowerCase();
  const isDuplex = rawLayout.includes('double') || rawLayout.includes('both');
  const layoutLabel = isDuplex ? 'Both Sides (Duplex)' : 'Single-Sided';

  const isLargeFormat = ['A0', 'A1', 'A2'].includes(paperSize);
  const rawBinding = String(cfg.binding_type || 'Loose');
  const bindingLabel =
    isLargeFormat && rawBinding.toLowerCase() === 'loose'
      ? 'Rolled Tube'
      : rawBinding.toLowerCase() === 'loose'
      ? 'Loose Sheets (No Binding)'
      : rawBinding;

  const subtotalNum = Number(item.subtotal || 0);

  return {
    fileName,
    pageCount,
    copies,
    paperSize,
    dimensions,
    orientation,
    isColor,
    colorLabel,
    isDuplex,
    layoutLabel,
    bindingLabel,
    subtotalNum,
    subtotal: subtotalNum.toFixed(2),
  };
}

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');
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
    <>
      <style>{`
        @keyframes stagePulseRing {
          0%, 100% { transform: scale(0.95); opacity: 0.45; }
          50% { transform: scale(1.07); opacity: 1; }
        }
        @keyframes clockHandTick {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes printerLedBlink {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.35; transform: scale(0.85); }
        }
        @keyframes paperPrintSlide {
          0% { transform: translateY(-6px); opacity: 0.35; }
          55% { transform: translateY(1.5px); opacity: 1; }
          85% { transform: translateY(1.5px); opacity: 1; }
          100% { transform: translateY(-6px); opacity: 0.35; }
        }
        @keyframes packageReadyBob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-3px); }
        }
        @keyframes sparkleTwinkleStage {
          0%, 100% { transform: scale(0.85) rotate(0deg); opacity: 0.65; }
          50% { transform: scale(1.2) rotate(15deg); opacity: 1; }
        }
        @keyframes motoRiderBounce {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-2px) translateX(1.5px); }
        }
        @keyframes wheelSpinFast {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes motoWindStreak {
          0% { transform: translateX(3px); opacity: 0.25; }
          50% { transform: translateX(-2px); opacity: 1; }
          100% { transform: translateX(-5px); opacity: 0.2; }
        }
        @keyframes courierHandOffer {
          0%, 100% { transform: translateX(0px) translateY(0px); }
          50% { transform: translateX(2.5px) translateY(1px); }
        }
        @keyframes customerHandReceive {
          0%, 100% { transform: translateX(0px) translateY(0px); }
          50% { transform: translateX(-2.5px) translateY(-1px); }
        }
      `}</style>

      <div className="min-h-[calc(100vh-92px)] bg-[#F3F4F6] text-[#181A20]">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-8 py-8 space-y-7">
          {/* Header & Controls */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2D68FE]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFB800]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4]" />
              </div>
              <h1 className="font-display text-[34px] sm:text-[40px] font-extrabold tracking-tight text-[#181A20]">
                My Orders
              </h1>
              <p className="text-[16px] text-[#525866] font-semibold mt-0.5">
                Track live print production, paper specs, and courier delivery
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Ink-Outlined Segmented Tab Control */}
              <div className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-white border-2 border-[#181A20] shadow-[4px_4px_0px_#181A20]">
                {tabs.map((tab) => {
                  const active = filter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setFilter(tab.key)}
                      className={`px-4 py-2 rounded-xl text-[15px] font-extrabold transition-all cursor-pointer ${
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

              <Link
                to="/customer/new-order"
                className="ink-btn-primary px-5 py-3 text-[15px] inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5 stroke-[2.5]" />
                <span>New Print Order</span>
              </Link>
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
            <div className="space-y-6">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-72 rounded-3xl bg-white border-2 border-[#181A20]/20 animate-pulse"
                />
              ))}
            </div>
          ) : displayedOrders.length === 0 ? (
            <div className="ink-card py-16 px-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#EEF3FF] border-2 border-[#181A20] text-[#2D68FE] flex items-center justify-center mx-auto mb-4 shadow-[3px_3px_0px_#181A20]">
                <PackageOpen className="w-8 h-8" />
              </div>
              <h2 className="font-display text-[24px] font-extrabold text-[#181A20]">
                No orders found
              </h2>
              <p className="text-[16px] text-[#525866] font-semibold mt-1">
                {filter === 'all'
                  ? 'Upload your first PDF document to start a commercial print order.'
                  : `You don't have any ${filter} print orders right now.`}
              </p>
              <Link
                to="/customer/new-order"
                className="ink-btn-primary mt-6 px-6 py-3.5 text-[16px] inline-flex items-center gap-2"
              >
                <Plus className="w-5 h-5 stroke-[2.5]" />
                <span>Create Print Order</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              {displayedOrders.map((order) => {
                const id = getOrderId(order);
                const normalized = normStatus(
                  order.order_status || order.status
                );
                const currentStep = getStepIndex(normalized);
                const activeStageMeta = ORDER_STEPS[currentStep] || ORDER_STEPS[0];
                const isDelivered = normalized === 'delivered';
                const isCancelled = normalized === 'cancelled';

                const rawItems = order.items || order.order_items || [];
                const parsedItems = rawItems.map(parseItemDetails);

                const itemsSubtotal = parsedItems.reduce(
                  (acc, it) => acc + it.subtotalNum,
                  0
                );
                const totalAmount = Number(order.total_amount || 0);
                const deliveryFee = Math.max(0, totalAmount - itemsSubtotal);

                const paymentMethod =
                  order.payment?.payment_method ||
                  order.payment_method ||
                  'Cash_on_Delivery';
                const paymentBrand = getPaymentBrand(paymentMethod);
                const PaymentIcon = paymentBrand.Icon;
                const rawPayStatus = String(
                  order.payment?.payment_status || order.payment_status || ''
                );

                return (
                  <article
                    key={id}
                    className="relative bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[7px_7px_0px_#181A20] overflow-visible transition-all"
                  >
                    {/* CMYK Ink Splatter Accent Dot on Card Top-Right */}
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: paymentBrand.dotColor }}
                      className="absolute -top-3 -right-2.5 w-6 h-6 rounded-full border-2 border-[#181A20] z-20"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -top-5 right-5 w-3 h-3 rounded-full bg-[#FFB800] z-20"
                    />

                    {/* 1. Order Header */}
                    <div className="px-6 py-5 border-b-2 border-[#181A20] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="px-3 py-1 rounded-xl bg-[#181A20] text-white font-display text-[20px] font-extrabold tabular-nums">
                            #ORD-{id}
                          </span>

                          <span className="px-3 py-1 rounded-full bg-[#F3F4F6] border border-[#181A20]/20 text-[14px] font-extrabold text-[#181A20]">
                            {formatOrderDate(order.order_date)}
                          </span>

                          {/* Brand-Colored Payment Method Pill */}
                          <span
                            className={`inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1 rounded-full border-2 border-[#181A20] ${paymentBrand.badgeBg} ${paymentBrand.textColor} text-[14px] font-extrabold shadow-[2px_2px_0px_#181A20]`}
                          >
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center ${paymentBrand.iconBg}`}
                            >
                              <PaymentIcon className="w-3.5 h-3.5" />
                            </span>
                            <span>{paymentBrand.label}</span>
                          </span>

                          {order.delivery_agent_name && (
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[14px] font-extrabold bg-[#EEF3FF] text-[#2D68FE] border-2 border-[#181A20]">
                              <UserCheck className="w-4 h-4" />
                              <span>Courier: {order.delivery_agent_name}</span>
                            </span>
                          )}
                        </div>

                        {order.delivery_address && (
                          <p className="inline-flex items-center gap-2 text-[15px] text-[#181A20] font-bold">
                            <MapPin className="w-4 h-4 text-[#2D68FE] shrink-0" />
                            <span>{order.delivery_address}</span>
                          </p>
                        )}
                      </div>

                      {/* Total Amount Box */}
                      <div className="flex items-center justify-between lg:justify-end gap-4 pt-2 lg:pt-0 border-t lg:border-t-0 border-black/10">
                        <div className="lg:text-right">
                          <span className="block text-[12px] font-extrabold uppercase tracking-wider text-[#525866]">
                            Total Order Amount
                          </span>
                          <span className="font-display text-[26px] font-extrabold text-[#2D68FE] tabular-nums leading-tight">
                            {totalAmount.toFixed(2)} EGP
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* 2. Expressive 5-Stage Animated Progress Tracker */}
                    {isCancelled ? (
                      <div className="px-6 py-4 bg-red-50 border-b-2 border-[#181A20] text-[15px] font-extrabold text-red-700">
                        This order has been cancelled.
                      </div>
                    ) : (
                      <div className="px-5 sm:px-8 py-6 bg-[#F8FAFC] border-b-2 border-[#181A20] space-y-5">
                        {/* Live Stage Status Banner */}
                        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-white border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20]">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`w-3 h-3 rounded-full border border-[#181A20] ${
                                isDelivered
                                  ? 'bg-emerald-500'
                                  : 'bg-[#2D68FE] animate-ping'
                              }`}
                            />
                            <span className="text-[15px] font-extrabold text-[#181A20]">
                              {activeStageMeta.statusHeadline}
                            </span>
                          </div>
                          <span
                            className={`text-[13px] font-extrabold px-3 py-0.5 rounded-full border border-[#181A20] ${
                              isDelivered
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-[#FFB800] text-[#181A20]'
                            }`}
                          >
                            Stage {currentStep + 1} of 5
                          </span>
                        </div>

                        {/* 5 Stages with Bespoke Animated Illustrations */}
                        <div className="overflow-x-auto pb-1">
                          <div className="relative flex items-start justify-between min-w-[620px]">
                            {ORDER_STEPS.map((step, idx) => {
                              const StageIllustration = step.StageIcon;
                              const completed = isDelivered
                                ? idx < ORDER_STEPS.length - 1
                                : idx < currentStep;
                              const active = isDelivered
                                ? idx === ORDER_STEPS.length - 1
                                : idx === currentStep;
                              const isLast = idx === ORDER_STEPS.length - 1;

                              return (
                                <div
                                  key={step.key}
                                  className="relative flex-1 flex flex-col items-center text-center px-1"
                                >
                                  {!isLast && (
                                    <div
                                      className={`absolute top-8 left-1/2 w-full h-[4px] rounded-full transition-colors ${
                                        isDelivered || idx < currentStep
                                          ? isDelivered
                                            ? 'bg-emerald-500'
                                            : 'bg-[#2D68FE]'
                                          : 'bg-[#181A20]/15'
                                      }`}
                                    />
                                  )}

                                  <div
                                    className={`relative z-10 w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                                      active
                                        ? isDelivered
                                          ? 'bg-emerald-50 border-2 border-[#181A20] shadow-[4px_4px_0px_#059669] scale-105'
                                          : 'bg-white border-2 border-[#181A20] shadow-[4px_4px_0px_#2D68FE] scale-105'
                                        : completed
                                        ? 'bg-emerald-50 border-2 border-[#181A20]'
                                        : 'bg-white border-2 border-[#181A20]/25 opacity-75'
                                    }`}
                                  >
                                    <StageIllustration
                                      active={active}
                                      completed={completed}
                                    />

                                    {completed && (
                                      <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-emerald-600 text-white border border-[#181A20] flex items-center justify-center">
                                        <Check className="w-3 h-3 stroke-[3]" />
                                      </span>
                                    )}
                                  </div>

                                  <span
                                    className={`mt-2.5 text-[14px] leading-tight ${
                                      active
                                        ? isDelivered
                                          ? 'font-extrabold text-emerald-700'
                                          : 'font-extrabold text-[#2D68FE]'
                                        : completed
                                        ? 'font-extrabold text-[#181A20]'
                                        : 'font-bold text-[#525866]'
                                    }`}
                                  >
                                    {step.label}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 3. Delivery Verification PIN Banner */}
                    {order.delivery_pin && normalized === 'out_for_delivery' && (
                      <div className="px-6 py-4 bg-[#EEF3FF] border-b-2 border-[#181A20] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 rounded-xl bg-[#2D68FE] text-white border-2 border-[#181A20] flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="text-[16px] font-extrabold text-[#181A20]">
                              Delivery Verification PIN
                            </p>
                            <p className="text-[14px] text-[#525866] font-semibold mt-0.5">
                              Share this 4-digit code with the courier only after receiving your prints.
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 self-start sm:self-center">
                          <div className="px-4 py-2 rounded-xl bg-white border-2 border-[#181A20] shadow-[3px_3px_0px_#2D68FE] font-display text-[22px] font-extrabold tracking-[0.28em] text-[#2D68FE] tabular-nums select-all">
                            {order.delivery_pin}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyPin(id, order.delivery_pin)}
                            title="Copy PIN"
                            className="ink-btn-secondary h-11 px-4 text-[14px] inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            {copiedId === id ? (
                              <>
                                <Check className="w-4 h-4 text-emerald-600" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-4 h-4" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* 4. Clear, Structured Print Items & Specifications */}
                    <div className="p-6 space-y-4">
                      <h3 className="text-[14px] font-extrabold uppercase tracking-wider text-[#181A20]">
                        Print Specifications ({parsedItems.length}{' '}
                        {parsedItems.length === 1 ? 'Document' : 'Documents'})
                      </h3>

                      <div className="space-y-4">
                        {parsedItems.map((spec, idx) => (
                          <div
                            key={rawItems[idx]?.order_item_id || rawItems[idx]?.id || idx}
                            className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] border-2 border-[#181A20] space-y-4"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                              <div className="flex items-center gap-3.5 min-w-0">
                                <div className="w-12 h-12 rounded-2xl bg-[#2D68FE] text-white border-2 border-[#181A20] flex items-center justify-center shrink-0">
                                  <FileText className="w-6 h-6" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-[17px] font-extrabold text-[#181A20] truncate">
                                    {spec.fileName}
                                  </p>
                                  <p className="text-[14px] font-bold text-[#525866] mt-0.5">
                                    {spec.pageCount}{' '}
                                    {spec.pageCount === 1 ? 'Page' : 'Pages'} ×{' '}
                                    <span className="text-[#2D68FE] font-extrabold">
                                      {spec.copies}{' '}
                                      {spec.copies === 1 ? 'Copy' : 'Copies'}
                                    </span>{' '}
                                    = {spec.pageCount * spec.copies} Total Sheets
                                  </p>
                                </div>
                              </div>

                              <span className="px-3.5 py-1.5 rounded-xl bg-white border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20] font-display text-[17px] font-extrabold text-[#181A20] tabular-nums self-start sm:self-center">
                                {spec.subtotal} EGP
                              </span>
                            </div>

                            {/* Visual Specification Grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                              <div className="p-3 rounded-xl bg-white border-2 border-[#181A20]/20">
                                <span className="flex items-center gap-1.5 text-[12px] font-extrabold text-[#525866]">
                                  <Maximize2 className="w-3.5 h-3.5 text-[#2D68FE]" />
                                  <span>Paper Size</span>
                                </span>
                                <p className="text-[15px] font-extrabold text-[#181A20] mt-1">
                                  {spec.paperSize}
                                </p>
                                <p className="text-[12px] font-bold text-[#525866]">
                                  {spec.dimensions}
                                </p>
                              </div>

                              <div className="p-3 rounded-xl bg-white border-2 border-[#181A20]/20">
                                <span className="flex items-center gap-1.5 text-[12px] font-extrabold text-[#525866]">
                                  <Compass className="w-3.5 h-3.5 text-[#2D68FE]" />
                                  <span>Orientation</span>
                                </span>
                                <p className="text-[15px] font-extrabold text-[#181A20] mt-1">
                                  {spec.orientation}
                                </p>
                                <p className="text-[12px] font-bold text-[#525866]">
                                  {spec.orientation === 'Landscape'
                                    ? 'Horizontal Sheet'
                                    : 'Vertical Sheet'}
                                </p>
                              </div>

                              <div
                                className={`p-3 rounded-xl border-2 ${
                                  spec.isColor
                                    ? 'bg-[#FFB800]/20 border-[#181A20]'
                                    : 'bg-white border-[#181A20]/20'
                                }`}
                              >
                                <span className="flex items-center gap-1.5 text-[12px] font-extrabold text-[#525866]">
                                  <Palette
                                    className={`w-3.5 h-3.5 ${
                                      spec.isColor
                                        ? 'text-[#EC4899]'
                                        : 'text-[#181A20]'
                                    }`}
                                  />
                                  <span>Ink Mode</span>
                                </span>
                                <p className="text-[15px] font-extrabold text-[#181A20] mt-1">
                                  {spec.isColor ? 'Full Color' : 'B&W'}
                                </p>
                                <p className="text-[12px] font-bold text-[#525866]">
                                  {spec.isColor
                                    ? 'CMYK High-Res'
                                    : 'Laser Monochrome'}
                                </p>
                              </div>

                              <div className="p-3 rounded-xl bg-white border-2 border-[#181A20]/20">
                                <span className="flex items-center gap-1.5 text-[12px] font-extrabold text-[#525866]">
                                  <Layers className="w-3.5 h-3.5 text-[#2D68FE]" />
                                  <span>Print Sides</span>
                                </span>
                                <p className="text-[15px] font-extrabold text-[#181A20] mt-1">
                                  {spec.isDuplex ? 'Both Sides' : 'Single-Sided'}
                                </p>
                                <p className="text-[12px] font-bold text-[#525866]">
                                  {spec.isDuplex ? '2-Sided Duplex' : '1-Sided Front'}
                                </p>
                              </div>

                              <div className="p-3 rounded-xl bg-white border-2 border-[#181A20]/20 col-span-2 sm:col-span-1">
                                <span className="flex items-center gap-1.5 text-[12px] font-extrabold text-[#525866]">
                                  <BookOpen className="w-3.5 h-3.5 text-[#2D68FE]" />
                                  <span>Finishing</span>
                                </span>
                                <p className="text-[15px] font-extrabold text-[#181A20] mt-1">
                                  {spec.bindingLabel}
                                </p>
                                <p className="text-[12px] font-bold text-[#525866]">
                                  Studio Finishing
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 5. Color-Coded Payment & Cost Summary Footer */}
                    <div
                      className={`px-6 py-4 border-t-2 border-[#181A20] rounded-b-[21px] ${paymentBrand.badgeBg} flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-11 h-11 rounded-2xl border-2 border-[#181A20] flex items-center justify-center shrink-0 ${paymentBrand.iconBg}`}
                        >
                          <PaymentIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-[16px] font-extrabold ${paymentBrand.textColor}`}
                            >
                              {paymentBrand.label}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-white text-[12px] font-extrabold text-[#181A20] border border-[#181A20]">
                              {rawPayStatus
                                ? rawPayStatus.replace(/_/g, ' ')
                                : paymentBrand.isPrepaid
                                ? 'Digital Transfer'
                                : 'Pay on Delivery'}
                            </span>
                          </div>
                          <p className="text-[13px] font-bold text-[#525866]">
                            {paymentBrand.sublabel}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-[14px]">
                        <div className="flex items-center gap-1.5 text-[#181A20] font-bold">
                          <Receipt className="w-4 h-4" />
                          <span>Prints:</span>
                          <span className="font-extrabold tabular-nums">
                            {itemsSubtotal.toFixed(2)} EGP
                          </span>
                        </div>

                        {deliveryFee > 0 && (
                          <div className="text-[#181A20] font-bold">
                            <span>Delivery: </span>
                            <span className="font-extrabold tabular-nums">
                              +{deliveryFee.toFixed(2)} EGP
                            </span>
                          </div>
                        )}

                        <div className="px-4 py-1.5 rounded-xl bg-white border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20] font-display text-[17px] font-extrabold text-[#2D68FE] tabular-nums">
                          Total: {totalAmount.toFixed(2)} EGP
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}