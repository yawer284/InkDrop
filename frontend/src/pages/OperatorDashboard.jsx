import { useCallback, useEffect, useState } from 'react';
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
} from 'lucide-react';
import api from '../api/axios';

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

function resolveFileUrl(rawUrl) {
  if (!rawUrl) return null;
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;

  const base = api.defaults?.baseURL || '';
  const origin = base.replace(/\/api\/?$/, '');
  return `${origin}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;
}

function parseItemBadges(item) {
  const doc = item.document || {};
  const cfg = item.configuration || item.config || item;

  const fileName =
    doc.file_name || item.file_name || item.document_name || 'Document.pdf';
  const fileUrl = resolveFileUrl(
    doc.file_url || doc.file || doc.file_path || item.file_url || item.file
  );

  const pages = Number(doc.page_count ?? item.page_count ?? 0);
  const size = String(cfg.paper_size || 'A4').toUpperCase();

  const rawColor = String(cfg.color_mode || 'BW').toLowerCase();
  const color = rawColor.includes('color') ? 'Full Color' : 'B&W';

  const rawLayout = String(cfg.layout || 'Single_Sided').toLowerCase();
  const sides = rawLayout.includes('double') ? 'Both Sides' : 'Single-Sided';

  const isLargeFormat = ['A0', 'A1', 'A2'].includes(size);
  const rawBinding = cfg.binding_type || 'Loose';
  const finishing =
    isLargeFormat && String(rawBinding).toLowerCase() === 'loose'
      ? 'Rolled'
      : rawBinding;

  const copies = Number(item.copies || 1);

  const badges = [
    pages > 0 ? `${pages} ${pages === 1 ? 'Page' : 'Pages'}` : null,
    size,
    color,
    sides,
    finishing,
    `×${copies} ${copies === 1 ? 'Copy' : 'Copies'}`,
  ].filter(Boolean);

  return { fileName, fileUrl, badges };
}

function getAssignedAgentId(order) {
  if (order.delivery_agent && typeof order.delivery_agent === 'object') {
    return String(order.delivery_agent.user_id ?? order.delivery_agent.id ?? '');
  }
  const raw = order.delivery_agent_id ?? order.delivery_agent;
  return raw ? String(raw) : '';
}

export default function OperatorDashboard() {
  const [orders, setOrders] = useState([]);
  const [agents, setAgents] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'Pending' | 'Printing' | 'Processing'
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [assigningId, setAssigningId] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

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

  const pendingCount = queueOrders.filter(
    (o) => normQueueStatus(getRawStatus(o)) === 'Pending'
  ).length;
  const printingCount = queueOrders.filter(
    (o) => normQueueStatus(getRawStatus(o)) === 'Printing'
  ).length;
  const readyCount = queueOrders.filter(
    (o) => normQueueStatus(getRawStatus(o)) === 'Processing'
  ).length;

  const filteredOrders = queueOrders.filter((order) => {
    const status = normQueueStatus(getRawStatus(order));
    if (activeFilter !== 'all' && status !== activeFilter) return false;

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

  const filterTabs = [
    { key: 'all', label: 'All', count: queueOrders.length },
    { key: 'Pending', label: 'Pending', count: pendingCount },
    { key: 'Printing', label: 'Printing', count: printingCount },
    { key: 'Processing', label: 'Ready', count: readyCount },
  ];

  return (
    <div className="min-h-[calc(100vh-92px)] bg-[#F3F4F6] text-[#181A20]">
      <div className="max-w-[1260px] mx-auto px-4 sm:px-8 py-8 space-y-7">
        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-5 py-3.5 rounded-2xl bg-[#181A20] text-white border-2 border-[#2D68FE] shadow-[5px_5px_0px_#2D68FE] text-[15px] font-extrabold">
            <CheckCircle2 className="w-5 h-5 text-[#FFB800] shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Header & Controls */}
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2D68FE]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFB800]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#06B6D4]" />
            </div>
            <h1 className="font-display text-[34px] sm:text-[40px] font-extrabold tracking-tight text-[#181A20]">
              Print Production Queue
            </h1>
            <p className="text-[16px] text-[#525866] font-semibold mt-0.5">
              Download print-ready PDFs, update press status, and assign couriers
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Ink-Outlined Segmented Filter Tabs */}
            <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-white border-2 border-[#181A20] shadow-[4px_4px_0px_#181A20]">
              {filterTabs.map((tab) => {
                const active = activeFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveFilter(tab.key)}
                    className={`px-4 py-2 rounded-xl text-[14px] font-extrabold transition-all cursor-pointer whitespace-nowrap ${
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

            {/* Ink-Styled Search Box */}
            <div className="relative sm:w-68">
              <Search className="w-4 h-4 text-[#181A20] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search #ORD or file..."
                className="ink-input w-full h-12 pl-10 pr-4 text-[15px] font-bold text-[#181A20] placeholder:text-[#525866]"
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
              No print jobs in this queue
            </h2>
            <p className="text-[16px] text-[#525866] font-semibold mt-1">
              {searchQuery
                ? 'No orders match your current search filter.'
                : 'New customer orders will appear here automatically.'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => {
              const id = getOrderId(order);
              const status = normQueueStatus(getRawStatus(order));
              const items = order.items || order.order_items || [];
              const timeAgo = formatTimeAgo(
                order.order_date || order.created_at
              );
              const customerName =
                order.customer_name || order.customer?.full_name;
              const isUpdating = updatingId === id;
              const isAssigning = assigningId === id;
              const assignedAgentId = getAssignedAgentId(order);

              const statusDotColor =
                status === 'Processing'
                  ? '#10B981'
                  : status === 'Printing'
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
                    className="absolute -top-4 right-5 w-2.5 h-2.5 rounded-full bg-[#EC4899]"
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
                            ? `Assigned to ${order.delivery_agent_name || 'Courier'}`
                            : 'Select Courier to Dispatch'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Print Items List */}
                  <div className="space-y-3">
                    {items.length === 0 ? (
                      <p className="text-[15px] text-[#525866] font-semibold">
                        No document items attached.
                      </p>
                    ) : (
                      items.map((item, idx) => {
                        const { fileName, fileUrl, badges } =
                          parseItemBadges(item);
                        return (
                          <div
                            key={item.order_item_id || item.id || idx}
                            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-2xl bg-[#F8FAFC] border-2 border-[#181A20]"
                          >
                            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                              <div className="w-11 h-11 rounded-xl bg-[#2D68FE] text-white border-2 border-[#181A20] flex items-center justify-center shrink-0">
                                <FileText className="w-5 h-5" />
                              </div>

                              <div className="min-w-0">
                                <p className="text-[16px] font-extrabold text-[#181A20] truncate">
                                  {fileName}
                                </p>

                                <div className="flex flex-wrap items-center gap-2 mt-1.5">
                                  {badges.map((badge, bIdx) => (
                                    <span
                                      key={bIdx}
                                      className={`px-2.5 py-0.5 rounded-lg text-[13px] font-extrabold border border-[#181A20] ${
                                        badge.startsWith('×')
                                          ? 'bg-[#FFB800] text-[#181A20] tabular-nums'
                                          : 'bg-white text-[#181A20]'
                                      }`}
                                    >
                                      {badge}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {fileUrl ? (
                              <a
                                href={fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                download={fileName}
                                className="ink-btn-secondary h-11 px-4 text-[14px] inline-flex items-center justify-center gap-2 shrink-0"
                              >
                                <Download className="w-4 h-4" />
                                <span>Download PDF</span>
                              </a>
                            ) : (
                              <span className="text-[14px] font-extrabold text-[#525866] shrink-0">
                                PDF Ready
                              </span>
                            )}
                          </div>
                        );
                      })
                    )}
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