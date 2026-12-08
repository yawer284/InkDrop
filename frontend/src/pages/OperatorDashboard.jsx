import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import {
  Search,
  FileText,
  Download,
  Printer,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Inbox,
  Truck,
  MapPin,
  ArrowRight,
  Receipt,
  ChevronDown,
  X,
  Smartphone,
  Zap,
  CreditCard,
  Banknote,
} from 'lucide-react';
import api from '../api/axios';
import InkDropLogo from '../components/InkDropLogo';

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
      isPrepaid: true,
    };
  }

  if (m.includes('instapay')) {
    return {
      label: 'InstaPay',
      sublabel: 'Instant Bank / IPA Transfer',
      Icon: Zap,
      isPrepaid: true,
    };
  }

  if (m.includes('card') || m.includes('visa') || m.includes('master')) {
    return {
      label: 'Visa / Mastercard',
      sublabel: 'Online Card Payment',
      Icon: CreditCard,
      isPrepaid: true,
    };
  }

  return {
    label: 'Cash on Delivery',
    sublabel: 'Pay Cash to Courier on Arrival',
    Icon: Banknote,
    isPrepaid: false,
  };
}

function getOrderId(order) {
  return order.order_id ?? order.id;
}

function getRawStatus(order) {
  return order.order_status || order.status || 'Pending';
}

function normQueueStatus(status) {
  const s = String(status || 'Pending')
    .toLowerCase()
    .replace(/[\s-]+/g, '_');

  if (s === 'processing' || s.includes('ready')) return 'Processing';
  if (s.includes('print')) return 'Printing';
  if (s === 'pending') return 'Pending';
  if (s.includes('out')) return 'Out_for_Delivery';
  if (s.includes('deliver')) return 'Delivered';
  if (s.includes('cancel')) return 'Cancelled';
  return 'Other';
}

function formatTimeAgo(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return String(dateStr);

  const diffMins = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} ${diffMins === 1 ? 'min' : 'mins'} ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'hr' : 'hrs'} ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function formatInvoiceDate(dateStr) {
  if (!dateStr) return 'N/A';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return String(dateStr);

  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function resolveFileUrl(rawUrl) {
  if (!rawUrl) return null;
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;

  const base = api.defaults?.baseURL || '';
  const origin = base.replace(/\/api\/?$/, '');
  return `${origin}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;
}

function parseItemDetails(item) {
  const doc = item.document || {};
  const cfg = item.configuration || item.config || item;

  const fileName =
    doc.file_name || item.file_name || item.document_name || 'Document.pdf';
  const fileUrl = resolveFileUrl(
    doc.file_url || doc.file || doc.file_path || item.file_url || item.file
  );

  const pageCount = Number(doc.page_count ?? item.page_count ?? 1);
  const copies = Number(item.copies || 1);
  const totalSheets = pageCount * copies;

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
    fileUrl,
    pageCount,
    copies,
    totalSheets,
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

function getAssignedAgentId(order) {
  if (order.delivery_agent && typeof order.delivery_agent === 'object') {
    return String(order.delivery_agent.user_id ?? order.delivery_agent.id ?? '');
  }
  const raw = order.delivery_agent_id ?? order.delivery_agent;
  return raw ? String(raw) : '';
}

function OperatorInvoiceModal({ order, onClose }) {
  useEffect(() => {
    if (!order) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  const id = getOrderId(order);
  const status = normQueueStatus(getRawStatus(order));
  const statusLabel =
    status === 'Processing'
      ? 'Ready for Pickup'
      : status === 'Out_for_Delivery'
      ? 'Out for Delivery'
      : status;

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
  const rawPayStatus = String(
    order.payment?.payment_status || order.payment_status || ''
  );

  const customerName =
    order.customer_name ||
    order.user_name ||
    order.customer?.full_name ||
    order.customer?.username ||
    'Valued Customer';

  return createPortal(
    <div
      id="inkdrop-operator-invoice-portal"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Order Invoice & Packing Slip #INV-ORD-${id}`}
      className="fixed inset-0 z-50 bg-[#181A20]/65 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div
        id="inkdrop-operator-invoice-sheet"
        onClick={(e) => e.stopPropagation()}
        style={{ animation: 'operatorInvoicePop 0.2s ease-out forwards' }}
        className="relative w-full max-w-[840px] max-h-[92vh] overflow-y-auto bg-white border-2 border-[#181A20] shadow-[10px_10px_0px_#181A20] text-[#181A20]"
      >
        {/* Top Modal Controls (Hidden on Print) */}
        <div className="no-print px-6 py-3 bg-[#181A20] text-white flex items-center justify-between">
          <span className="text-[12px] font-extrabold uppercase tracking-widest">
            Studio Invoice &amp; Order Packing Slip
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-lg bg-[#2D68FE] hover:bg-[#1D54E8] text-white text-[13px] font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Invoice</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>

        {/* Corporate Invoice Document Body */}
        <div className="p-6 sm:p-10 space-y-6 bg-white">
          {/* 1. Corporate Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b-2 border-[#181A20]">
            <div className="space-y-2">
              <InkDropLogo size="md" />
              <div className="text-[13px] font-semibold text-[#525866] leading-relaxed">
                <p className="font-extrabold text-[#181A20]">
                  InkDrop Commercial Print Studio
                </p>
                <p>Sheikh Zayed City, Giza, Egypt</p>
                <p>support@inkdrop.studio • Daily 9:00 AM – 11:00 PM</p>
              </div>
            </div>

            <div className="sm:text-right space-y-2">
              <h2 className="font-display text-[36px] sm:text-[42px] font-extrabold tracking-tight leading-none text-[#181A20]">
                INVOICE
              </h2>
              <div className="text-[13px] space-y-1 pt-1">
                <p className="font-bold text-[#525866]">
                  Invoice No:{' '}
                  <span className="font-extrabold text-[#181A20] tabular-nums">
                    #INV-ORD-{id}
                  </span>
                </p>
                <p className="font-bold text-[#525866]">
                  Order Date:{' '}
                  <span className="font-extrabold text-[#181A20]">
                    {formatInvoiceDate(order.order_date || order.created_at)}
                  </span>
                </p>
                <p className="font-bold text-[#525866]">
                  Production Status:{' '}
                  <span className="font-extrabold text-[#2D68FE]">
                    {statusLabel}
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* 2. Two-Column Payment & Customer Delivery Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-2 text-[13px]">
            <div className="space-y-1.5">
              <h3 className="text-[12px] font-extrabold uppercase tracking-wider text-[#525866] border-b border-[#181A20]/20 pb-1">
                Payment &amp; Dispatch Details
              </h3>
              <p className="font-extrabold text-[15px] text-[#181A20]">
                {paymentBrand.label}
              </p>
              <p className="font-semibold text-[#525866]">
                {paymentBrand.sublabel}
              </p>
              <p className="font-bold text-[#181A20]">
                Payment Status:{' '}
                <span className="uppercase">
                  {rawPayStatus
                    ? rawPayStatus.replace(/_/g, ' ')
                    : paymentBrand.isPrepaid
                    ? 'Paid'
                    : 'Collect Cash on Delivery'}
                </span>
              </p>
              {order.delivery_agent_name && (
                <p className="font-bold text-[#181A20]">
                  Assigned Courier: {order.delivery_agent_name}
                </p>
              )}
              {order.delivery_pin && (
                <p className="font-bold text-[#181A20]">
                  Customer Delivery PIN:{' '}
                  <span className="font-extrabold tracking-widest tabular-nums">
                    {order.delivery_pin}
                  </span>
                </p>
              )}
            </div>

            <div className="space-y-1.5 sm:text-right">
              <h3 className="text-[12px] font-extrabold uppercase tracking-wider text-[#525866] border-b border-[#181A20]/20 pb-1">
                Deliver To / Customer Info
              </h3>
              <p className="font-extrabold text-[15px] text-[#181A20]">
                {customerName}
              </p>
              <p className="font-semibold text-[#181A20] leading-relaxed">
                {order.delivery_address || 'Studio Pickup'}
              </p>
              <p className="font-bold text-[#525866]">
                Order Reference: #ORD-{id}
              </p>
            </div>
          </div>

          {/* 3. Structured Corporate Invoice Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border-[1.5px] border-[#181A20] text-left text-[13px]">
              <thead>
                <tr className="bg-[#F3F4F6] border-b-[1.5px] border-[#181A20] text-[#181A20] font-extrabold uppercase tracking-wider text-[12px]">
                  <th className="py-3 px-3 border-r border-[#181A20] w-10 text-center">
                    #
                  </th>
                  <th className="py-3 px-4 border-r border-[#181A20]">
                    Document &amp; Print Specifications
                  </th>
                  <th className="py-3 px-3 border-r border-[#181A20] text-center whitespace-nowrap">
                    Qty / Sheets
                  </th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">
                    Amount (EGP)
                  </th>
                </tr>
              </thead>

              <tbody>
                {parsedItems.map((spec, idx) => (
                  <tr
                    key={rawItems[idx]?.order_item_id || rawItems[idx]?.id || idx}
                    className="border-b border-[#181A20] align-top"
                  >
                    <td className="py-3.5 px-3 border-r border-[#181A20] text-center font-extrabold tabular-nums">
                      {idx + 1}
                    </td>

                    <td className="py-3.5 px-4 border-r border-[#181A20] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-extrabold text-[14px] text-[#181A20]">
                          {spec.fileName}
                        </p>
                        {spec.fileUrl && (
                          <a
                            href={spec.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            download={spec.fileName}
                            className="no-print inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EEF3FF] hover:bg-[#2D68FE] text-[#2D68FE] hover:text-white border border-[#181A20] text-[11px] font-extrabold transition-colors shrink-0"
                          >
                            <Download className="w-3 h-3" />
                            <span>PDF</span>
                          </a>
                        )}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-[12px] text-[#525866]">
                        <p>
                          <span className="font-bold text-[#181A20]">Size:</span>{' '}
                          {spec.paperSize} ({spec.dimensions})
                        </p>
                        <p>
                          <span className="font-bold text-[#181A20]">
                            Orientation:
                          </span>{' '}
                          {spec.orientation}
                        </p>
                        <p>
                          <span className="font-bold text-[#181A20]">
                            Ink Mode:
                          </span>{' '}
                          {spec.colorLabel}
                        </p>
                        <p>
                          <span className="font-bold text-[#181A20]">
                            Print Sides:
                          </span>{' '}
                          {spec.layoutLabel}
                        </p>
                        <p className="col-span-2">
                          <span className="font-bold text-[#181A20]">
                            Finishing:
                          </span>{' '}
                          {spec.bindingLabel}
                        </p>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 border-r border-[#181A20] text-center font-bold tabular-nums whitespace-nowrap">
                      <p className="font-extrabold text-[#181A20]">
                        {spec.copies} {spec.copies === 1 ? 'Copy' : 'Copies'}
                      </p>
                      <p className="text-[12px] text-[#525866]">
                        {spec.pageCount}p × {spec.copies} = {spec.totalSheets}{' '}
                        sheets
                      </p>
                    </td>

                    <td className="py-3.5 px-4 text-right font-extrabold text-[14px] text-[#181A20] tabular-nums whitespace-nowrap">
                      {spec.subtotal} EGP
                    </td>
                  </tr>
                ))}

                {/* Totals Rows */}
                <tr className="border-b border-[#181A20] bg-[#FAFBFC]">
                  <td
                    colSpan={3}
                    className="py-2.5 px-4 border-r border-[#181A20] text-right font-extrabold text-[#525866]"
                  >
                    Prints Subtotal
                  </td>
                  <td className="py-2.5 px-4 text-right font-extrabold text-[#181A20] tabular-nums whitespace-nowrap">
                    {itemsSubtotal.toFixed(2)} EGP
                  </td>
                </tr>

                <tr className="border-b-[1.5px] border-[#181A20] bg-[#FAFBFC]">
                  <td
                    colSpan={3}
                    className="py-2.5 px-4 border-r border-[#181A20] text-right font-extrabold text-[#525866]"
                  >
                    Courier Delivery Fee
                  </td>
                  <td className="py-2.5 px-4 text-right font-extrabold text-[#181A20] tabular-nums whitespace-nowrap">
                    {deliveryFee > 0
                      ? `${deliveryFee.toFixed(2)} EGP`
                      : '0.00 EGP (FREE)'}
                  </td>
                </tr>

                <tr className="bg-[#F3F4F6] text-[15px]">
                  <td
                    colSpan={3}
                    className="py-3 px-4 border-r border-[#181A20] text-right font-display font-extrabold uppercase tracking-wide text-[#181A20]"
                  >
                    Grand Total (EGP)
                  </td>
                  <td className="py-3 px-4 text-right font-display font-extrabold text-[17px] text-[#2D68FE] tabular-nums whitespace-nowrap">
                    {totalAmount.toFixed(2)} EGP
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 4. Corporate Footer: Studio QC Notes & Authorized Signature */}
          <div className="pt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-6 text-[12px] text-[#525866]">
            <div className="space-y-1.5 max-w-[460px]">
              <h4 className="font-extrabold uppercase tracking-wider text-[#181A20]">
                Studio Quality &amp; Packing Notes
              </h4>
              <ul className="list-disc pl-4 space-y-1 font-semibold leading-relaxed">
                <li>
                  Verify page count, paper size, color mode, and finishing before sealing the package.
                </li>
                <li>
                  Enclose this invoice inside the package for customer verification upon 4-digit PIN delivery.
                </li>
                <li>
                  Reference <span className="font-extrabold text-[#181A20]">#INV-ORD-{id}</span> for studio dispatch logs.
                </li>
              </ul>
            </div>

            <div className="sm:text-right space-y-1 shrink-0">
              <svg
                viewBox="0 0 180 56"
                fill="none"
                className="w-36 h-12 sm:ml-auto text-[#181A20]"
                aria-hidden="true"
              >
                <path
                  d="M16 42 C 28 14, 42 10, 38 44 C 36 48, 52 24, 62 28 C 68 31, 64 42, 74 38 C 84 34, 94 22, 102 36 C 110 46, 126 18, 146 32 C 154 37, 162 34, 168 31"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M24 48 Q 92 43 158 46"
                  stroke="#2D68FE"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              <p className="font-extrabold text-[#181A20]">
                Authorized Studio Signatory
              </p>
              <p className="font-semibold">InkDrop Commercial Print Studio</p>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function OperatorDashboard({ view = 'queue' }) {
  const location = useLocation();
  const isHistory =
    view === 'history' || location.pathname === '/operator/history';

  const [orders, setOrders] = useState([]);
  const [agents, setAgents] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [assigningId, setAssigningId] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  useEffect(() => {
    setActiveFilter('all');
  }, [isHistory]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const fetchQueue = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [ordersRes, agentsRes] = await Promise.all([
        api.get('/orders/'),
        api.get('/accounts/delivery-agents/'),
      ]);

      const orderList = Array.isArray(ordersRes.data)
        ? ordersRes.data
        : ordersRes.data?.results || [];
      const agentList = Array.isArray(agentsRes.data)
        ? agentsRes.data
        : agentsRes.data?.results || [];

      setOrders(orderList);
      setAgents(agentList);
      setError('');
    } catch (err) {
      if (!silent) {
        setError(
          err.response?.data?.error ||
            err.response?.data?.detail ||
            'Failed to load print production queue.'
        );
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQueue(false);
    const interval = setInterval(() => fetchQueue(true), 10000);
    return () => clearInterval(interval);
  }, [fetchQueue]);

  const handleStatusUpdate = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    setError('');
    try {
      const res = await api.patch(`/orders/${orderId}/status/`, {
        order_status: nextStatus,
      });
      setOrders((prev) =>
        prev.map((o) => (getOrderId(o) === orderId ? res.data : o))
      );
      showToast(
        nextStatus === 'Printing'
          ? `Order #ORD-${orderId} moved to Printing`
          : `Order #ORD-${orderId} is Ready for Pickup`
      );
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.detail ||
          'Could not update order status.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAssignAgent = async (orderId, agentId) => {
    if (!agentId) return;
    setAssigningId(orderId);
    setError('');
    try {
      const res = await api.patch(`/orders/${orderId}/assign/`, {
        delivery_agent_id: Number(agentId),
      });
      setOrders((prev) =>
        prev.map((o) => (getOrderId(o) === orderId ? res.data : o))
      );
      const selectedAgent = agents.find(
        (a) => String(a.user_id ?? a.id) === String(agentId)
      );
      showToast(
        `Assigned #ORD-${orderId} to ${selectedAgent?.full_name || 'Courier'}`
      );
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.detail ||
          'Could not assign delivery agent.'
      );
    } finally {
      setAssigningId(null);
    }
  };

  const queueOrders = orders.filter((o) =>
    ['Pending', 'Printing', 'Processing'].includes(
      normQueueStatus(getRawStatus(o))
    )
  );

  const baseOrders = isHistory ? orders : queueOrders;

  const pendingCount = queueOrders.filter(
    (o) => normQueueStatus(getRawStatus(o)) === 'Pending'
  ).length;
  const printingCount = queueOrders.filter(
    (o) => normQueueStatus(getRawStatus(o)) === 'Printing'
  ).length;
  const readyCount = queueOrders.filter(
    (o) => normQueueStatus(getRawStatus(o)) === 'Processing'
  ).length;

  const outCount = orders.filter(
    (o) => normQueueStatus(getRawStatus(o)) === 'Out_for_Delivery'
  ).length;
  const deliveredCount = orders.filter(
    (o) => normQueueStatus(getRawStatus(o)) === 'Delivered'
  ).length;

  const filteredOrders = baseOrders.filter((order) => {
    const status = normQueueStatus(getRawStatus(order));

    if (activeFilter !== 'all') {
      if (activeFilter === 'InQueue') {
        if (!['Pending', 'Printing', 'Processing'].includes(status)) return false;
      } else if (status !== activeFilter) {
        return false;
      }
    }

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    const id = getOrderId(order);
    const idStr = `ord-${id} #ord-${id} ${id}`;
    const customerName = String(
      order.customer_name || order.customer?.full_name || ''
    ).toLowerCase();
    const address = String(order.delivery_address || '').toLowerCase();
    const items = order.items || order.order_items || [];
    const fileMatch = items.some((it) =>
      String(it.document?.file_name || it.file_name || '')
        .toLowerCase()
        .includes(q)
    );

    return (
      idStr.includes(q) ||
      customerName.includes(q) ||
      address.includes(q) ||
      fileMatch
    );
  });

  const filterTabs = isHistory
    ? [
        { key: 'all', label: 'All', count: orders.length },
        { key: 'InQueue', label: 'In Queue', count: queueOrders.length },
        { key: 'Out_for_Delivery', label: 'Dispatched', count: outCount },
        { key: 'Delivered', label: 'Delivered', count: deliveredCount },
      ]
    : [
        { key: 'all', label: 'All', count: queueOrders.length },
        { key: 'Pending', label: 'Pending', count: pendingCount },
        { key: 'Printing', label: 'Printing', count: printingCount },
        { key: 'Processing', label: 'Ready', count: readyCount },
      ];

  return (
    <>
      <style>{`
        @keyframes operatorInvoicePop {
          0% { opacity: 0; transform: translateY(12px) scale(0.97); }
          100% { opacity: 1; transform: translateY(0px) scale(1); }
        }
        @media print {
          @page {
            size: A4 portrait;
            margin: 12mm;
          }
          html,
          body {
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          body > *:not(#inkdrop-operator-invoice-portal) {
            display: none !important;
          }
          #inkdrop-operator-invoice-portal {
            position: static !important;
            inset: auto !important;
            display: block !important;
            width: 100% !important;
            height: auto !important;
            overflow: visible !important;
            background: #ffffff !important;
            padding: 0 !important;
          }
          #inkdrop-operator-invoice-sheet {
            position: static !important;
            width: 100% !important;
            max-width: 100% !important;
            max-height: none !important;
            overflow: visible !important;
            border: 1.5px solid #181A20 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="min-h-[calc(100vh-92px)] bg-[#F3F4F6] text-[#181A20]">
        <div className="max-w-[1260px] mx-auto px-4 sm:px-8 py-8 space-y-7">
          {/* Toast Notification */}
          {toast && (
            <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-5 py-3.5 rounded-2xl bg-[#181A20] text-white border-2 border-[#2D68FE] shadow-[5px_5px_0px_#2D68FE] text-[15px] font-extrabold">
              <CheckCircle2 className="w-5 h-5 text-[#FFB800] shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          {/* Header & Controls: Single-Row Sorting Tabs + Search Bar Directly Underneath */}
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2D68FE]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#FFB800]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4]" />
              </div>
              <h1 className="font-display text-[34px] sm:text-[40px] font-extrabold tracking-tight text-[#181A20]">
                {isHistory ? 'Orders History' : 'Print Production Queue'}
              </h1>
              <p className="text-[16px] text-[#525866] font-semibold mt-0.5">
                {isHistory
                  ? 'Complete archive of all customer print orders, dispatches, and invoices'
                  : 'Download print-ready PDFs, update press status, and assign couriers'}
              </p>
            </div>

            {/* Right Controls Stack: Row 1 = Single-Line Sorting Tabs | Row 2 = Search Input Underneath */}
            <div className="flex flex-col items-stretch lg:items-end gap-3 shrink-0">
              <div className="inline-flex flex-nowrap items-center gap-1.5 p-1.5 rounded-2xl bg-white border-2 border-[#181A20] shadow-[4px_4px_0px_#181A20] overflow-x-auto max-w-full">
                {filterTabs.map((tab) => {
                  const active = activeFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveFilter(tab.key)}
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

              <div className="relative w-full">
                <Search className="w-4 h-4 text-[#181A20] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search #ORD, customer, or file..."
                  className="ink-input w-full h-11 pl-10 pr-4 text-[14px] font-bold text-[#181A20] placeholder:text-[#525866]"
                />
              </div>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="p-4 rounded-2xl bg-red-50 border-2 border-[#181A20] shadow-[4px_4px_0px_#EF4444] text-red-700 text-[16px] font-extrabold flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Loading / Empty / List */}
          {loading ? (
            <div className="space-y-5">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-44 rounded-3xl bg-white border-2 border-[#181A20]/20 animate-pulse"
                />
              ))}
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="ink-card py-16 px-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#EEF3FF] border-2 border-[#181A20] text-[#2D68FE] flex items-center justify-center mx-auto mb-4 shadow-[3px_3px_0px_#181A20]">
                <Inbox className="w-8 h-8" />
              </div>
              <h2 className="font-display text-[24px] font-extrabold text-[#181A20]">
                {isHistory
                  ? 'No orders found in history'
                  : 'No print jobs in this queue'}
              </h2>
              <p className="text-[16px] text-[#525866] font-semibold mt-1">
                {searchQuery
                  ? 'No orders match your current search filter.'
                  : isHistory
                  ? 'Completed and dispatched customer orders will appear here.'
                  : 'New customer orders will appear here automatically.'}
              </p>
              {isHistory && (
                <Link
                  to="/operator"
                  className="ink-btn-primary mt-6 px-6 py-3 text-[15px] inline-flex items-center gap-2"
                >
                  <Printer className="w-4 h-4" />
                  <span>Back to Print Queue</span>
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {filteredOrders.map((order) => {
                const id = getOrderId(order);
                const status = normQueueStatus(getRawStatus(order));
                const rawItems = order.items || order.order_items || [];
                const parsedItems = rawItems.map(parseItemDetails);
                const totalSheets = parsedItems.reduce(
                  (acc, it) => acc + it.totalSheets,
                  0
                );

                const timeAgo = formatTimeAgo(
                  order.order_date || order.created_at
                );
                const customerName =
                  order.customer_name || order.customer?.full_name;
                const isUpdating = updatingId === id;
                const isAssigning = assigningId === id;
                const assignedAgentId = getAssignedAgentId(order);
                const isFinishedOrder =
                  status === 'Out_for_Delivery' ||
                  status === 'Delivered' ||
                  status === 'Cancelled';

                const statusDotColor =
                  status === 'Delivered' || status === 'Processing'
                    ? '#10B981'
                    : status === 'Printing' || status === 'Out_for_Delivery'
                    ? '#2D68FE'
                    : status === 'Cancelled'
                    ? '#EF4444'
                    : '#FFB800';

                return (
                  <article
                    key={id}
                    className="relative bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[6px_6px_0px_#181A20] p-6 space-y-4 transition-all"
                  >
                    {/* CMYK Status Ink Splatter on Card Top-Right */}
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: statusDotColor }}
                      className="absolute -top-2.5 right-4 w-5 h-5 rounded-full border-2 border-[#181A20]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -top-2 right-11 w-3.5 h-3.5 rounded-full bg-[#EC4899] border border-[#181A20]"
                    />

                    {/* Card Top Bar */}
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b-2 border-[#181A20]">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="px-3 py-1 rounded-xl bg-[#181A20] text-white font-display text-[19px] font-extrabold tabular-nums">
                            #ORD-{id}
                          </span>

                          {status === 'Pending' && (
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[13px] font-extrabold bg-[#FFF6DB] text-[#92400E] border-2 border-[#181A20]">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#FFB800] border border-[#181A20]" />
                              Pending
                            </span>
                          )}

                          {status === 'Printing' && (
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[13px] font-extrabold bg-[#EEF3FF] text-[#2D68FE] border-2 border-[#181A20]">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#2D68FE] animate-ping" />
                              Printing
                            </span>
                          )}

                          {status === 'Processing' && (
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[13px] font-extrabold bg-emerald-50 text-emerald-800 border-2 border-[#181A20]">
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-[#181A20]" />
                              Ready for Pickup
                            </span>
                          )}

                          {status === 'Out_for_Delivery' && (
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[13px] font-extrabold bg-[#EEF3FF] text-[#2D68FE] border-2 border-[#181A20]">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#2D68FE] border border-[#181A20]" />
                              Out for Delivery
                            </span>
                          )}

                          {status === 'Delivered' && (
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[13px] font-extrabold bg-emerald-100 text-emerald-900 border-2 border-[#181A20]">
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 border border-[#181A20]" />
                              Delivered
                            </span>
                          )}

                          {status === 'Cancelled' && (
                            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[13px] font-extrabold bg-red-50 text-red-700 border-2 border-[#181A20]">
                              <span className="w-2.5 h-2.5 rounded-full bg-red-500 border border-[#181A20]" />
                              Cancelled
                            </span>
                          )}

                          {customerName && (
                            <span className="text-[16px] font-extrabold text-[#181A20]">
                              • {customerName}
                            </span>
                          )}

                          {timeAgo && (
                            <span className="px-2.5 py-0.5 rounded-lg bg-[#F3F4F6] text-[13px] font-bold text-[#525866]">
                              {timeAgo}
                            </span>
                          )}
                        </div>

                        {order.delivery_address && (
                          <div className="flex items-center gap-1.5 text-[15px] text-[#181A20] font-bold">
                            <MapPin className="w-4 h-4 text-[#2D68FE] shrink-0" />
                            <span>{order.delivery_address}</span>
                          </div>
                        )}
                      </div>

                      {/* Right Action Controls */}
                      <div className="flex flex-wrap items-center gap-3">
                        {isFinishedOrder ? (
                          <span className="h-11 px-4 rounded-xl bg-[#F3F4F6] text-[#181A20] border-2 border-[#181A20] font-extrabold text-[14px] inline-flex items-center gap-2">
                            <Truck className="w-4 h-4 text-[#2D68FE]" />
                            <span>
                              Courier: {order.delivery_agent_name || 'Assigned'}
                            </span>
                          </span>
                        ) : (
                          <div
                            className={`inline-flex items-center gap-2 px-3.5 h-11 rounded-xl border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20] transition-colors ${
                              assignedAgentId ? 'bg-[#EEF3FF]' : 'bg-[#F3F4F6]'
                            }`}
                          >
                            <Truck className="w-4 h-4 text-[#2D68FE] shrink-0" />
                            <select
                              aria-label={`Assign courier for order ${id}`}
                              disabled={isAssigning}
                              value={assignedAgentId}
                              onChange={(e) =>
                                handleAssignAgent(id, e.target.value)
                              }
                              className="bg-transparent text-[14px] font-extrabold text-[#181A20] outline-none cursor-pointer pr-1"
                            >
                              <option value="">Assign Courier...</option>
                              {agents.map((agent) => {
                                const agentId = agent.user_id ?? agent.id;
                                return (
                                  <option key={agentId} value={agentId}>
                                    {agent.full_name}
                                  </option>
                                );
                              })}
                            </select>
                            {isAssigning && (
                              <Loader2 className="w-4 h-4 animate-spin text-[#2D68FE]" />
                            )}
                          </div>
                        )}

                        {status === 'Pending' && (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => handleStatusUpdate(id, 'Printing')}
                            className="ink-btn-primary h-11 px-5 text-[14px] inline-flex items-center justify-center gap-2 cursor-pointer"
                          >
                            {isUpdating ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Printer className="w-4 h-4" />
                            )}
                            <span>Start Printing</span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        )}

                        {status === 'Printing' && (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => handleStatusUpdate(id, 'Processing')}
                            className="h-11 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-200 disabled:text-gray-400 text-[#181A20] font-extrabold text-[14px] border-2 border-[#181A20] shadow-[4px_4px_0px_#181A20] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#181A20] inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                          >
                            {isUpdating ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-4 h-4" />
                            )}
                            <span>Mark Ready ✓</span>
                          </button>
                        )}

                        {status === 'Processing' && (
                          <span className="h-11 px-4 rounded-xl bg-emerald-100 text-emerald-900 border-2 border-[#181A20] font-extrabold text-[14px] inline-flex items-center">
                            {assignedAgentId
                              ? `Assigned to ${
                                  order.delivery_agent_name || 'Courier'
                                }`
                              : 'Select Courier to Dispatch'}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Collapsed Print Specifications & Printable Invoice Trigger Bar */}
                    <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(order)}
                        className="flex-1 p-4 rounded-2xl bg-[#F8FAFC] hover:bg-[#EEF3FF] border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20] hover:shadow-[4px_4px_0px_#2D68FE] transition-all flex items-center justify-between gap-4 text-left cursor-pointer group"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-11 h-11 rounded-xl bg-[#2D68FE] text-white border-2 border-[#181A20] flex items-center justify-center shrink-0">
                            <FileText className="w-5 h-5" />
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[15px] font-extrabold uppercase tracking-wider text-[#181A20]">
                                Print Specifications
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#181A20] text-[12px] font-extrabold text-[#2D68FE]">
                                {parsedItems.length}{' '}
                                {parsedItems.length === 1
                                  ? 'Document'
                                  : 'Documents'}{' '}
                                • {totalSheets} Sheets
                              </span>
                            </div>
                            <p className="text-[13px] font-bold text-[#525866] truncate mt-0.5">
                              {parsedItems.length > 0
                                ? parsedItems
                                    .map((it) => it.fileName)
                                    .join(', ')
                                : 'No document items attached'}
                            </p>
                          </div>
                        </div>

                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white group-hover:bg-[#FFB800] border-2 border-[#181A20] shadow-[2px_2px_0px_#181A20] text-[13px] font-extrabold text-[#181A20] shrink-0 transition-colors">
                          <Receipt className="w-4 h-4 text-[#2D68FE] group-hover:text-[#181A20]" />
                          <span className="hidden sm:inline">
                            Invoice &amp; Specs
                          </span>
                          <ChevronDown className="w-4 h-4 stroke-[2.75] transition-transform duration-200 group-hover:translate-y-0.5" />
                        </div>
                      </button>

                      {/* Direct PDF Download Button(s) */}
                      {parsedItems.some((it) => it.fileUrl) && (
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {parsedItems.map(
                            (spec, idx) =>
                              spec.fileUrl && (
                                <a
                                  key={
                                    rawItems[idx]?.order_item_id ||
                                    rawItems[idx]?.id ||
                                    idx
                                  }
                                  href={spec.fileUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  download={spec.fileName}
                                  title={`Download ${spec.fileName}`}
                                  className="ink-btn-secondary h-14 px-4 text-[13px] inline-flex items-center justify-center gap-2"
                                >
                                  <Download className="w-4 h-4 text-[#2D68FE]" />
                                  <span>
                                    {parsedItems.length === 1
                                      ? 'Download PDF'
                                      : `PDF #${idx + 1}`}
                                  </span>
                                </a>
                              )
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Corporate Invoice & Packing Slip Popup Modal */}
      <OperatorInvoiceModal
        order={invoiceOrder}
        onClose={() => setInvoiceOrder(null)}
      />
    </>
  );
}