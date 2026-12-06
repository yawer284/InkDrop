import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, MapPin, CreditCard, FileText } from 'lucide-react';
import api from '../api/axios';

const statusStyles = {
  Pending: { pill: 'bg-amber-50 text-amber-700 border-amber-200/70', dot: 'bg-amber-500' },
  Processing: { pill: 'bg-sky-50 text-sky-700 border-sky-200/70', dot: 'bg-sky-500' },
  Printing: { pill: 'bg-indigo-50 text-indigo-700 border-indigo-200/70', dot: 'bg-indigo-500' },
  Out_for_Delivery: { pill: 'bg-violet-50 text-violet-700 border-violet-200/70', dot: 'bg-violet-500' },
  Delivered: { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/70', dot: 'bg-emerald-500' },
  Cancelled: { pill: 'bg-red-50 text-red-700 border-red-200/70', dot: 'bg-red-500' },
};

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/')
      .then((res) => setOrders(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-zinc-400">
        Loading your orders...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-zinc-400 mb-1">
            Order History
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
            My Print Orders
          </h1>
        </div>

        <Link
          to="/customer/new-order"
          className="bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2.5 rounded-xl text-sm font-medium inline-flex items-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          New Order
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white p-14 rounded-2xl border border-zinc-200/80 text-center">
          <p className="text-sm font-medium text-zinc-700">No print orders yet</p>
          <p className="text-xs text-zinc-400 mt-1">
            Upload your first PDF document to start printing.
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
                className="bg-white p-6 rounded-2xl border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.02)] hover:border-zinc-300 transition"
              >
                <div className="flex flex-wrap justify-between items-center gap-3 pb-4 mb-4 border-b border-zinc-100">
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num font-semibold text-base text-zinc-900">
                      #{String(order.order_id).padStart(4, '0')}
                    </span>
                    <span className="text-xs text-zinc-400">
                      {new Date(order.order_date).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${st.pill}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                    {order.order_status.replaceAll('_', ' ')}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  {order.items?.map((item) => (
                    <div
                      key={item.order_item_id}
                      className="flex flex-wrap justify-between items-center gap-2 text-sm bg-zinc-50/80 px-3.5 py-2.5 rounded-xl border border-zinc-100"
                    >
                      <div className="flex items-center gap-2.5">
                        <FileText className="w-4 h-4 text-zinc-400 shrink-0" />
                        <div>
                          <span className="font-medium text-zinc-800">{item.document?.file_name}</span>
                          <span className="text-xs text-zinc-400 ml-2">
                            {item.document?.page_count} pgs × {item.copies} • {item.config?.paper_size},{' '}
                            {item.config?.color_mode.replaceAll('_', ' ')}, {item.config?.binding_type}
                          </span>
                        </div>
                      </div>
                      <span className="font-mono-num text-xs font-semibold text-zinc-700">
                        {item.subtotal} EGP
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap justify-between items-center text-xs text-zinc-500 pt-1 gap-4">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                      {order.delivery_address}
                    </span>
                    {order.payment && (
                      <span className="inline-flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-zinc-400" />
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
                      </span>
                    )}
                  </div>

                  <div className="text-sm font-semibold text-zinc-900">
                    Total:{' '}
                    <span className="font-mono-num text-base font-bold">{order.total_amount} EGP</span>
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