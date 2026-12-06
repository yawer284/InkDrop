import { useEffect, useState } from 'react';
import { FileDown, Truck, RefreshCw, AlertCircle, FileText } from 'lucide-react';
import api from '../api/axios';

const statusStyles = {
  Pending: { pill: 'bg-amber-50 text-amber-700 border-amber-200/70', dot: 'bg-amber-500' },
  Processing: { pill: 'bg-sky-50 text-sky-700 border-sky-200/70', dot: 'bg-sky-500' },
  Printing: { pill: 'bg-indigo-50 text-indigo-700 border-indigo-200/70', dot: 'bg-indigo-500' },
  Out_for_Delivery: { pill: 'bg-violet-50 text-violet-700 border-violet-200/70', dot: 'bg-violet-500' },
  Delivered: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70', dot: 'bg-emerald-500' },
  Cancelled: { pill: 'bg-red-50 text-red-700 border-red-200/70', dot: 'bg-red-500' },
};

export default function OperatorDashboard() {
  const [orders, setOrders] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [ordersRes, agentsRes] = await Promise.all([
        api.get('/orders/'),
        api.get('/accounts/delivery-agents/'),
      ]);
      setOrders(ordersRes.data);
      setAgents(agentsRes.data);
    } catch {
      setError('Failed to load orders or delivery agents.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await api.patch(`/orders/${orderId}/status/`, {
        order_status: newStatus,
      });
      setOrders((prev) => prev.map((o) => (o.order_id === orderId ? res.data : o)));
    } catch (err) {
      alert(err.response?.data?.error || 'Could not update status.');
    }
  };

  const handleAssignAgent = async (orderId, agentId) => {
    if (!agentId) return;
    try {
      const res = await api.patch(`/orders/${orderId}/assign/`, {
        delivery_agent_id: Number(agentId),
      });
      setOrders((prev) => prev.map((o) => (o.order_id === orderId ? res.data : o)));
    } catch (err) {
      alert(err.response?.data?.error || 'Could not assign delivery agent.');
    }
  };

  const activeCount = orders.filter((o) => !['Delivered', 'Cancelled'].includes(o.order_status)).length;
  const deliveredCount = orders.filter((o) => o.order_status === 'Delivered').length;

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-zinc-400">
        Loading print queue...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Top Bar */}
      <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-zinc-400 mb-1">
            Operations Console
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
            Print Queue
          </h1>
        </div>

        <button
          onClick={fetchData}
          className="inline-flex items-center gap-1.5 text-xs font-medium bg-white border border-zinc-200 hover:border-zinc-900 px-3.5 py-2 rounded-xl text-zinc-700 transition cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {/* Minimal Stats Strip */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-4 rounded-2xl border border-zinc-200/80">
          <p className="text-xs text-zinc-400">Total Orders</p>
          <p className="font-mono-num text-2xl font-semibold text-zinc-900 mt-1">{orders.length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-zinc-200/80">
          <p className="text-xs text-zinc-400">In Progress</p>
          <p className="font-mono-num text-2xl font-semibold text-zinc-900 mt-1">{activeCount}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-zinc-200/80">
          <p className="text-xs text-zinc-400">Delivered</p>
          <p className="font-mono-num text-2xl font-semibold text-zinc-900 mt-1">{deliveredCount}</p>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="bg-white p-14 rounded-2xl border border-zinc-200/80 text-center text-sm text-zinc-400">
          No print orders in the queue yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const st = statusStyles[order.order_status] || {
              pill: 'bg-zinc-100 text-zinc-700 border-zinc-200',
              dot: 'bg-zinc-500',
            };

            return (
              <div
                key={order.order_id}
                className="bg-white p-6 rounded-2xl border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.02)]"
              >
                {/* Header */}
                <div className="flex flex-wrap justify-between items-start gap-4 pb-4 mb-4 border-b border-zinc-100">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num font-semibold text-base text-zinc-900">
                        #{String(order.order_id).padStart(4, '0')}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${st.pill}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                        {order.order_status.replaceAll('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500 mt-1.5">
                      <span className="font-medium text-zinc-800">{order.customer_name}</span> •{' '}
                      <span className="font-mono-num">{order.customer_phone}</span> •{' '}
                      <span>{order.delivery_address}</span>
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-mono-num text-base font-bold text-zinc-900">
                      {order.total_amount} EGP
                    </p>
                    {order.payment && (
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {order.payment.payment_method.replaceAll('_', ' ')} •{' '}
                        <span
                          className={
                            order.payment.payment_status === 'Paid'
                              ? 'text-emerald-600 font-medium'
                              : 'text-amber-600 font-medium'
                          }
                        >
                          {order.payment.payment_status}
                        </span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Files */}
                <div className="space-y-2 mb-5">
                  {order.items?.map((item) => (
                    <div
                      key={item.order_item_id}
                      className="flex flex-wrap justify-between items-center gap-3 bg-zinc-50/80 border border-zinc-100 px-4 py-2.5 rounded-xl text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <FileText className="w-4 h-4 text-zinc-400 shrink-0" />
                        <div>
                          <span className="font-medium text-zinc-900">
                            {item.document?.file_name}
                          </span>
                          <span className="text-xs text-zinc-500 ml-2">
                            {item.document?.page_count} pgs × {item.copies} copies •{' '}
                            <strong className="font-medium text-zinc-700">{item.config?.paper_size}</strong>,{' '}
                            {item.config?.color_mode.replaceAll('_', ' ')},{' '}
                            {item.config?.layout.replaceAll('_', ' ')}, {item.config?.binding_type}
                          </span>
                        </div>
                      </div>

                      {item.document?.file_url && (
                        <a
                          href={item.document.file_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-medium bg-white border border-zinc-200 hover:border-zinc-900 text-zinc-800 px-3 py-1.5 rounded-lg transition"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          Download PDF
                        </a>
                      )}
                    </div>
                  ))}
                </div>

                {/* Controls */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-zinc-100">
                  <div className="flex items-center gap-2.5">
                    <label className="text-xs font-medium text-zinc-500">Status</label>
                    <select
                      value={order.order_status}
                      onChange={(e) => handleStatusChange(order.order_id, e.target.value)}
                      className="px-3 py-1.5 border border-zinc-200 rounded-xl text-xs font-medium text-zinc-800 bg-zinc-50/50 focus:bg-white focus:outline-none focus:border-zinc-900 transition"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Printing">Printing</option>
                      <option value="Out_for_Delivery">Out for Delivery</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Truck className="w-3.5 h-3.5 text-zinc-400" />
                    <label className="text-xs font-medium text-zinc-500">Courier</label>
                    <select
                      value={order.delivery_agent || ''}
                      onChange={(e) => handleAssignAgent(order.order_id, e.target.value)}
                      className="px-3 py-1.5 border border-zinc-200 rounded-xl text-xs font-medium text-zinc-800 bg-zinc-50/50 focus:bg-white focus:outline-none focus:border-zinc-900 transition"
                    >
                      <option value="">Unassigned</option>
                      {agents.map((agent) => (
                        <option key={agent.user_id} value={agent.user_id}>
                          {agent.full_name} ({agent.phone_number})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}