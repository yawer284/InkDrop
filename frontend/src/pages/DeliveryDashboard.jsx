import { useEffect, useState } from 'react';
import { MapPin, Phone, Check, X, RefreshCw, Navigation } from 'lucide-react';
import api from '../api/axios';

const statusStyles = {
  Pending: { pill: 'bg-amber-50 text-amber-700 border-amber-200/70', dot: 'bg-amber-500' },
  Processing: { pill: 'bg-sky-50 text-sky-700 border-sky-200/70', dot: 'bg-sky-500' },
  Printing: { pill: 'bg-indigo-50 text-indigo-700 border-indigo-200/70', dot: 'bg-indigo-500' },
  Out_for_Delivery: { pill: 'bg-violet-50 text-violet-700 border-violet-200/70', dot: 'bg-violet-500' },
  Delivered: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70', dot: 'bg-emerald-500' },
  Cancelled: { pill: 'bg-red-50 text-red-700 border-red-200/70', dot: 'bg-red-500' },
};

export default function DeliveryDashboard() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAssignedOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders/');
      setOrders(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignedOrders();
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    try {
      const res = await api.patch(`/orders/${orderId}/status/`, {
        order_status: newStatus,
      });
      setOrders((prev) => prev.map((o) => (o.order_id === orderId ? res.data : o)));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update delivery status.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-zinc-400">
        Loading assigned deliveries...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-zinc-400 mb-1">
            Courier Portal
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
            Assigned Deliveries
          </h1>
        </div>

        <button
          onClick={fetchAssignedOrders}
          className="inline-flex items-center gap-1.5 text-xs font-medium bg-white border border-zinc-200 hover:border-zinc-900 px-3.5 py-2 rounded-xl text-zinc-700 transition cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white p-14 rounded-2xl border border-zinc-200/80 text-center">
          <p className="text-sm font-medium text-zinc-700">No deliveries assigned yet</p>
          <p className="text-xs text-zinc-400 mt-1">
            Orders assigned to you by the print operator will appear here.
          </p>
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
                    <p className="text-sm font-medium text-zinc-800 mt-1.5">{order.customer_name}</p>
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-zinc-600 mb-5 bg-zinc-50/70 p-3.5 rounded-xl border border-zinc-100">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-zinc-400 shrink-0" />
                    <span>{order.delivery_address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-zinc-400 shrink-0" />
                    <span className="font-mono-num">{order.customer_phone}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    onClick={() => updateStatus(order.order_id, 'Out_for_Delivery')}
                    disabled={order.order_status === 'Delivered'}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-100 disabled:text-zinc-400 text-white transition cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Start Delivery
                  </button>

                  <button
                    onClick={() => updateStatus(order.order_id, 'Delivered')}
                    disabled={order.order_status === 'Delivered'}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-emerald-600 hover:bg-emerald-700 disabled:bg-zinc-100 disabled:text-zinc-400 text-white transition cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Mark Delivered
                  </button>

                  <button
                    onClick={() => updateStatus(order.order_id, 'Cancelled')}
                    disabled={order.order_status === 'Delivered'}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium bg-white border border-zinc-200 hover:border-red-300 hover:text-red-600 disabled:opacity-40 text-zinc-700 transition cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Cancel
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}