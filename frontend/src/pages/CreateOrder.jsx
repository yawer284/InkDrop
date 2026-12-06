import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  FileText,
  Trash2,
  AlertCircle,
  ArrowRight,
  Plus,
  Minus,
  MapPin,
  CreditCard,
} from 'lucide-react';
import api from '../api/axios';

const DELIVERY_FEE = 20;

export default function CreateOrder() {
  const [configs, setConfigs] = useState([]);
  const [items, setItems] = useState([]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash_on_Delivery');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/orders/configurations/')
      .then((res) => setConfigs(res.data))
      .catch(() => setError('Failed to load print configurations.'));
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');
    setUploading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await api.post('/orders/documents/upload/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setItems((prev) => [
        ...prev,
        {
          document: res.data,
          config_id: configs[0]?.config_id || '',
          copies: 1,
        },
      ]);
    } catch (err) {
      setError(err.response?.data?.error || 'PDF upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const updateItem = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const removeItem = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const getItemSubtotal = (item) => {
    const cfg = configs.find((c) => c.config_id === Number(item.config_id));
    if (!cfg) return 0;
    return item.document.page_count * parseFloat(cfg.price_per_page) * Number(item.copies || 1);
  };

  const itemsTotal = items.reduce((sum, item) => sum + getItemSubtotal(item), 0);
  const grandTotal = items.length > 0 ? itemsTotal + DELIVERY_FEE : 0;

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      setError('Please upload at least one PDF document.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await api.post('/orders/', {
        delivery_address: deliveryAddress,
        payment_method: paymentMethod,
        delivery_fee: DELIVERY_FEE,
        items: items.map((item) => ({
          document_id: item.document.document_id,
          config_id: Number(item.config_id),
          copies: Number(item.copies),
        })),
      });
      navigate('/customer/orders');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not submit order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-medium uppercase tracking-widest text-zinc-400 mb-1">
          Print Studio
        </p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900">
          New Print Order
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Upload your PDF documents, choose paper specifications, and schedule delivery.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-3.5 bg-red-50/80 border border-red-200/80 text-red-700 rounded-xl text-sm flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Upload & Document Configs */}
        <div className="lg:col-span-7 space-y-5">
          <label className="group flex flex-col items-center justify-center border border-dashed border-zinc-300 hover:border-zinc-900 rounded-2xl p-10 bg-white hover:bg-zinc-50/60 transition-all cursor-pointer">
            <div className="w-11 h-11 rounded-xl bg-zinc-100 group-hover:bg-zinc-900 group-hover:text-white text-zinc-700 flex items-center justify-center transition-colors mb-3">
              <Upload className="w-5 h-5" />
            </div>
            <span className="text-sm font-semibold text-zinc-900">
              {uploading ? 'Analyzing PDF & counting pages...' : 'Drop your PDF here or click to browse'}
            </span>
            <span className="text-xs text-zinc-400 mt-1">PDF format only • Up to 25 MB</span>
            <input
              type="file"
              accept=".pdf,application/pdf"
              disabled={uploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          {items.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Documents ({items.length})
                </span>
              </div>

              {items.map((item, idx) => (
                <div
                  key={item.document.document_id}
                  className="bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-[0_1px_2px_rgba(0,0,0,0.02)] space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-zinc-100 text-zinc-700 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-zinc-900 truncate">
                          {item.document.file_name}
                        </p>
                        <p className="text-xs text-zinc-400 font-mono-num mt-0.5">
                          {item.document.page_count} {item.document.page_count === 1 ? 'page' : 'pages'} detected
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="text-zinc-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition cursor-pointer"
                      title="Remove file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-zinc-100">
                    <select
                      value={item.config_id}
                      onChange={(e) => updateItem(idx, 'config_id', e.target.value)}
                      className="flex-1 px-3 py-2 border border-zinc-200 rounded-xl text-xs font-medium text-zinc-700 bg-zinc-50/50 focus:bg-white focus:outline-none focus:border-zinc-900 transition"
                    >
                      {configs.map((cfg) => (
                        <option key={cfg.config_id} value={cfg.config_id}>
                          {cfg.paper_size} • {cfg.color_mode.replaceAll('_', ' ')} • {cfg.layout.replaceAll('_', ' ')} • {cfg.binding_type} ({cfg.price_per_page} EGP/pg)
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      {/* Stepper */}
                      <div className="flex items-center border border-zinc-200 rounded-xl bg-white overflow-hidden">
                        <button
                          type="button"
                          onClick={() => updateItem(idx, 'copies', Math.max(1, Number(item.copies) - 1))}
                          className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 transition cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-semibold font-mono-num text-zinc-900">
                          {item.copies}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateItem(idx, 'copies', Math.min(500, Number(item.copies) + 1))}
                          className="p-2 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 transition cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-mono-num text-sm font-semibold text-zinc-900 min-w-[82px] text-right">
                        {getItemSubtotal(item).toFixed(2)} <span className="text-xs font-normal text-zinc-400">EGP</span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Sticky Order Summary */}
        <form
          onSubmit={handleSubmitOrder}
          className="lg:col-span-5 bg-white p-6 rounded-2xl border border-zinc-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-5 lg:sticky lg:top-24"
        >
          <h2 className="text-base font-semibold text-zinc-900">Delivery & Summary</h2>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-600 mb-1.5">
              <MapPin className="w-3.5 h-3.5 text-zinc-400" />
              Delivery Address
            </label>
            <input
              type="text"
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="District 3, Building 12, El Sheikh Zayed"
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-xl bg-zinc-50/40 focus:bg-white focus:outline-none focus:border-zinc-900 transition"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-600 mb-1.5">
              <CreditCard className="w-3.5 h-3.5 text-zinc-400" />
              Payment Method
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-xl bg-zinc-50/40 focus:bg-white focus:outline-none focus:border-zinc-900 transition"
            >
              <option value="Cash_on_Delivery">Cash on Delivery</option>
              <option value="Vodafone_Cash">Vodafone Cash</option>
              <option value="InstaPay">InstaPay</option>
              <option value="Credit_Card">Credit Card</option>
            </select>
          </div>

          <div className="border-t border-zinc-100 pt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-zinc-500">
              <span>Printing Subtotal</span>
              <span className="font-mono-num text-zinc-800">{itemsTotal.toFixed(2)} EGP</span>
            </div>
            <div className="flex justify-between text-zinc-500">
              <span>Standard Delivery</span>
              <span className="font-mono-num text-zinc-800">
                {items.length > 0 ? DELIVERY_FEE.toFixed(2) : '0.00'} EGP
              </span>
            </div>
            <div className="flex justify-between items-baseline border-t border-zinc-100 pt-3">
              <span className="text-sm font-semibold text-zinc-900">Total</span>
              <span className="font-mono-num text-xl font-bold text-zinc-900">
                {grandTotal.toFixed(2)} <span className="text-xs font-medium text-zinc-400">EGP</span>
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || items.length === 0}
            className="w-full bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-400 text-white text-sm font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <span>{submitting ? 'Placing Order...' : 'Confirm & Place Order'}</span>
            {!submitting && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  );
}