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
    <div className="min-h-[calc(100vh-64px)] bg-[#FFFFFF]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-8 space-y-6">
        {/* Toast Notification */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#0F172A] text-white text-[13px] font-medium shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Header & Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="font-display text-[24px] font-bold tracking-tight text-[#0F172A]">
              Print Production Queue
            </h1>
            <p className="text-[14px] text-[#64748B] mt-0.5">
              Download print-ready PDFs, update press status, and assign couriers
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="inline-flex items-center p-1 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              {filterTabs.map((tab) => {
                const active = activeFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveFilter(tab.key)}
                    className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap ${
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

            <div className="relative sm:w-64">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search #ORD or file..."
                className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#FFFFFF] border border-[#E2E8F0] text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition-all"
              />
            </div>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[13px] flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading / Empty / List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-36 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/60 animate-pulse"
              />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-16 px-6 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/40 text-center">
            <div className="w-12 h-12 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center mx-auto text-[#64748B] mb-3">
              <Inbox className="w-6 h-6" />
            </div>
            <h2 className="font-display text-[16px] font-semibold text-[#0F172A]">
              No print jobs in this queue
            </h2>
            <p className="text-[13px] text-[#64748B] mt-1">
              {searchQuery
                ? 'No orders match your current search filter.'
                : 'New customer orders will appear here automatically.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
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

              return (
                <article
                  key={id}
                  className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 transition-colors hover:border-slate-300"
                >
                  {/* Card Top Bar */}
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-display text-[15px] font-bold text-[#0F172A] tabular-nums">
                          #ORD-{id}
                        </span>

                        {status === 'Pending' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            Pending
                          </span>
                        )}

                        {status === 'Printing' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-[#EFF6FF] text-[#2563EB] border border-[#DBEAFE]">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-pulse" />
                            Printing
                          </span>
                        )}

                        {status === 'Processing' && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Ready for Pickup
                          </span>
                        )}

                        {customerName && (
                          <span className="text-[13px] font-medium text-[#0F172A]">
                            • {customerName}
                          </span>
                        )}

                        {timeAgo && (
                          <span className="text-[12px] text-[#64748B]">
                            • {timeAgo}
                          </span>
                        )}
                      </div>

                      {order.delivery_address && (
                        <div className="flex items-center gap-1.5 text-[12px] text-[#64748B]">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span>{order.delivery_address}</span>
                        </div>
                      )}
                    </div>

                    {/* Right Action Controls */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <div
                        className={`inline-flex items-center gap-1.5 px-2.5 h-9 rounded-lg border ${
                          assignedAgentId
                            ? 'border-[#DBEAFE] bg-[#EFF6FF]/60'
                            : 'border-[#E2E8F0] bg-[#F8FAFC]'
                        }`}
                      >
                        <Truck className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                        <select
                          aria-label={`Assign courier for order ${id}`}
                          disabled={isAssigning}
                          value={assignedAgentId}
                          onChange={(e) =>
                            handleAssignAgent(id, e.target.value)
                          }
                          className="bg-transparent text-[13px] font-medium text-[#0F172A] outline-none cursor-pointer pr-1"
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
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2563EB]" />
                        )}
                      </div>

                      {status === 'Pending' && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleStatusUpdate(id, 'Printing')}
                          className="h-9 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-[13px] inline-flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
                        >
                          {isUpdating ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Printer className="w-3.5 h-3.5" />
                          )}
                          <span>Start Printing →</span>
                        </button>
                      )}

                      {status === 'Printing' && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleStatusUpdate(id, 'Processing')}
                          className="h-9 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-[13px] inline-flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
                        >
                          {isUpdating ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          <span>Mark Ready ✓</span>
                        </button>
                      )}

                      {status === 'Processing' && (
                        <span className="h-9 px-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium text-[12px] inline-flex items-center">
                          {assignedAgentId
                            ? `Assigned to ${order.delivery_agent_name || 'Courier'}`
                            : 'Select Courier to Dispatch'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Print Items List */}
                  <div className="pt-4 space-y-3">
                    {items.length === 0 ? (
                      <p className="text-[13px] text-[#64748B]">
                        No document items attached.
                      </p>
                    ) : (
                      items.map((item, idx) => {
                        const { fileName, fileUrl, badges } =
                          parseItemBadges(item);
                        return (
                          <div
                            key={item.order_item_id || item.id || idx}
                            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]/80"
                          >
                            <div className="flex items-start sm:items-center gap-3 min-w-0">
                              <div className="w-9 h-9 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center shrink-0 text-[#2563EB]">
                                <FileText className="w-4 h-4" />
                              </div>

                              <div className="min-w-0">
                                <p className="text-[14px] font-semibold text-[#0F172A] truncate">
                                  {fileName}
                                </p>

                                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                                  {badges.map((badge, bIdx) => (
                                    <span
                                      key={bIdx}
                                      className={`px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                                        badge.startsWith('×')
                                          ? 'bg-[#EFF6FF] text-[#2563EB] border-[#DBEAFE] font-semibold tabular-nums'
                                          : 'bg-white text-[#0F172A] border-[#E2E8F0]'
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
                                className="h-8 px-3 rounded-lg bg-white hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#2563EB] text-[#0F172A] hover:text-[#2563EB] text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors shrink-0"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Download PDF</span>
                              </a>
                            ) : (
                              <span className="text-[12px] text-[#64748B] shrink-0">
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