import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  BookOpen,
  Palette,
  Compass,
  CloudUpload,
  FileUp,
  Trash2,
  Layers,
  Book,
  BookMarked,
  Minus,
  Plus,
  ReceiptText,
  Banknote,
  Smartphone,
  Zap,
  CreditCard,
  Loader2,
  AlertCircle,
  Check,
} from 'lucide-react';
import api from '../api/axios';

const DELIVERY_FEE = 20;
const LARGE_FORMAT_SIZES = new Set(['A0', 'A1', 'A2']);

const PRESETS = [
  {
    id: 'lecture',
    label: 'Lecture Notes (A4 • B&W • Both Sides)',
    icon: FileText,
    specs: {
      paper_size: 'A4',
      color_mode: 'Black_White',
      layout: 'Double_Sided',
      binding_type: 'None',
    },
  },
  {
    id: 'thesis',
    label: 'Thesis & Book (A4 • Spiral)',
    icon: BookOpen,
    specs: {
      paper_size: 'A4',
      color_mode: 'Black_White',
      layout: 'Double_Sided',
      binding_type: 'Spiral',
    },
  },
  {
    id: 'color',
    label: 'Color Deck (A4 • Full Color)',
    icon: Palette,
    specs: {
      paper_size: 'A4',
      color_mode: 'Color',
      layout: 'Single_Sided',
      binding_type: 'None',
    },
  },
  {
    id: 'cad',
    label: 'CAD Blueprint (A1 • Rolled)',
    icon: Compass,
    specs: {
      paper_size: 'A1',
      color_mode: 'Black_White',
      layout: 'Single_Sided',
      binding_type: 'None',
    },
  },
];

const PAPER_SIZES = [
  { value: 'A0', label: 'A0', dimensions: '84.1 × 118.9 cm' },
  { value: 'A1', label: 'A1', dimensions: '59.4 × 84.1 cm' },
  { value: 'A2', label: 'A2', dimensions: '42.0 × 59.4 cm' },
  { value: 'A3', label: 'A3', dimensions: '29.7 × 42.0 cm' },
  { value: 'A4', label: 'A4', dimensions: '21.0 × 29.7 cm' },
  { value: 'A5', label: 'A5', dimensions: '14.8 × 21.0 cm' },
];

const SIZE_PREVIEW_DIMENSIONS = {
  A0: { single: { width: 114, height: 158 }, double: { width: 88, height: 124 } },
  A1: { single: { width: 102, height: 144 }, double: { width: 80, height: 114 } },
  A2: { single: { width: 92, height: 130 }, double: { width: 72, height: 102 } },
  A3: { single: { width: 82, height: 116 }, double: { width: 64, height: 92 } },
  A4: { single: { width: 72, height: 102 }, double: { width: 58, height: 82 } },
  A5: { single: { width: 62, height: 86 }, double: { width: 50, height: 70 } },
};

const BINDING_OPTIONS = [
  { value: 'None', label: 'Loose / None', icon: Layers },
  { value: 'Spiral', label: 'Spiral', icon: BookOpen },
  { value: 'Thermal', label: 'Thermal', icon: Book },
  { value: 'Hardcover', label: 'Hardcover', icon: BookMarked },
];

const PAYMENT_METHODS = [
  {
    value: 'Cash_on_Delivery',
    label: 'Cash on Delivery',
    icon: Banknote,
    activeAnim: 'anim-pay-cash',
  },
  {
    value: 'Vodafone_Cash',
    label: 'Vodafone Cash',
    icon: Smartphone,
    activeAnim: 'anim-pay-phone',
  },
  {
    value: 'InstaPay',
    label: 'InstaPay',
    icon: Zap,
    activeAnim: 'anim-pay-zap',
  },
  {
    value: 'Credit_Card',
    label: 'Card',
    icon: CreditCard,
    activeAnim: 'anim-pay-card',
  },
];

function norm(val) {
  const s = String(val || '')
    .toLowerCase()
    .replace(/[\s_&-]+/g, '');
  if (s === 'blackwhite' || s === 'blackandwhite') return 'bw';
  if (s === 'loose') return 'none';
  return s;
}

function findExactConfig(configs, specs) {
  if (!configs || configs.length === 0) return null;
  return (
    configs.find(
      (cfg) =>
        norm(cfg.paper_size) === norm(specs.paper_size) &&
        norm(cfg.color_mode) === norm(specs.color_mode) &&
        norm(cfg.layout) === norm(specs.layout) &&
        norm(cfg.binding_type) === norm(specs.binding_type)
    ) || null
  );
}

function computeUnitRate(configs, specs) {
  const exact = findExactConfig(configs, specs);
  if (exact) {
    return parseFloat(exact.price_per_page);
  }

  const isColor = norm(specs.color_mode) === 'color';
  const size = String(specs.paper_size || 'A4').toUpperCase();
  const baseTable = {
    A5: isColor ? 3.5 : 0.75,
    A4: isColor ? 4.5 : 1.0,
    A3: isColor ? 10.0 : 2.5,
    A2: isColor ? 15.0 : 6.0,
    A1: isColor ? 25.0 : 10.0,
    A0: isColor ? 40.0 : 18.0,
  };

  let price = baseTable[size] ?? (isColor ? 4.5 : 1.0);
  if (norm(specs.layout) === 'doublesided') {
    price *= 1.4;
  }

  const b = norm(specs.binding_type);
  if (b === 'spiral' || b === 'thermal') price += 0.5;
  if (b === 'hardcover') price += 1.5;

  return Math.round(price * 100) / 100;
}

function getPreviewSheetSize(selectedSize, isDouble) {
  const presetDim =
    SIZE_PREVIEW_DIMENSIONS[selectedSize] || SIZE_PREVIEW_DIMENSIONS.A4;
  return isDouble ? presetDim.double : presetDim.single;
}

function formatApiError(err, fallback) {
  const data = err.response?.data;
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.error) return data.error;
  if (data.detail) return data.detail;
  return JSON.stringify(data);
}

export default function CreateOrder() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [configs, setConfigs] = useState([]);
  const [activePreset, setActivePreset] = useState('lecture');
  const [defaultSpecs, setDefaultSpecs] = useState(PRESETS[0].specs);
  const [items, setItems] = useState([]);
  const [expandedDocId, setExpandedDocId] = useState(null);

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash_on_Delivery');

  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/orders/configurations/')
      .then((res) => {
        setConfigs(res.data || []);
      })
      .catch(() => setError('Failed to load print configurations.'));
  }, []);

  const sanitizeSpecs = (specs) => {
    const isLarge = LARGE_FORMAT_SIZES.has(specs.paper_size);
    if (!isLarge) return specs;
    return {
      ...specs,
      layout: 'Single_Sided',
      binding_type: 'None',
    };
  };

  const handleSelectPreset = (preset) => {
    setActivePreset(preset.id);
    const cleanSpecs = sanitizeSpecs(preset.specs);
    setDefaultSpecs(cleanSpecs);

    setItems((prev) =>
      prev.map((it) => {
        const matched = findExactConfig(configs, cleanSpecs);
        return {
          ...it,
          config_id: matched ? matched.config_id : it.config_id,
          paper_size: cleanSpecs.paper_size,
          color_mode: cleanSpecs.color_mode,
          layout: cleanSpecs.layout,
          binding_type: cleanSpecs.binding_type,
        };
      })
    );
  };

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    setUploading(true);
    setError('');

    try {
      const uploadedItems = [];
      for (const file of files) {
        const formData = new FormData();
        formData.append('file', file);
        const res = await api.post('/orders/documents/upload/', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        const doc = res.data;
        const cleanSpecs = sanitizeSpecs(defaultSpecs);
        const matched = findExactConfig(configs, cleanSpecs);

        uploadedItems.push({
          document: doc,
          config_id: matched ? matched.config_id : configs[0]?.config_id || 1,
          paper_size: cleanSpecs.paper_size,
          color_mode: cleanSpecs.color_mode,
          layout: cleanSpecs.layout,
          binding_type: cleanSpecs.binding_type,
          copies: 1,
        });
      }

      setItems((prev) => [...prev, ...uploadedItems]);
      if (uploadedItems.length > 0) {
        setExpandedDocId(
          uploadedItems[uploadedItems.length - 1].document.document_id
        );
      }
    } catch (err) {
      setError(formatApiError(err, 'Failed to upload PDF file.'));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    uploadFiles(e.dataTransfer.files);
  };

  const updateItemSpec = (docId, key, val) => {
    setActivePreset('');
    setItems((prev) =>
      prev.map((item) => {
        if (item.document.document_id !== docId) return item;
        const nextSpecs = sanitizeSpecs({
          paper_size: item.paper_size,
          color_mode: item.color_mode,
          layout: item.layout,
          binding_type: item.binding_type,
          [key]: val,
        });
        const matched = findExactConfig(configs, nextSpecs);
        return {
          ...item,
          ...nextSpecs,
          config_id: matched ? matched.config_id : item.config_id,
        };
      })
    );
  };

  const updateItemCopies = (docId, newCopies) => {
    const safeCopies = Math.max(1, Math.min(500, Number(newCopies) || 1));
    setItems((prev) =>
      prev.map((item) =>
        item.document.document_id === docId
          ? { ...item, copies: safeCopies }
          : item
      )
    );
  };

  const removeItem = (docId) => {
    setItems((prev) => prev.filter((item) => item.document.document_id !== docId));
  };

  const getItemRate = (item) =>
    computeUnitRate(configs, {
      paper_size: item.paper_size,
      color_mode: item.color_mode,
      layout: item.layout,
      binding_type: item.binding_type,
    });

  const getItemSubtotal = (item) => {
    const pages = Number(item.document?.page_count || 0);
    const copies = Number(item.copies || 1);
    return pages * getItemRate(item) * copies;
  };

  const totalPages = items.reduce(
    (sum, it) =>
      sum + Number(it.document?.page_count || 0) * Number(it.copies || 1),
    0
  );
  const printingSubtotal = items.reduce(
    (sum, it) => sum + getItemSubtotal(it),
    0
  );
  const totalDue =
    items.length > 0 ? printingSubtotal + DELIVERY_FEE : 0;

  const handlePlaceOrder = async () => {
    if (items.length === 0) {
      setError('Please upload at least one PDF document.');
      return;
    }
    if (!deliveryAddress.trim()) {
      setError('Please enter your delivery address.');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      await api.post('/orders/', {
        delivery_address: deliveryAddress.trim(),
        payment_method: paymentMethod,
        delivery_fee: DELIVERY_FEE,
        items: items.map((item) => ({
          document_id: item.document.document_id,
          config_id: Number(item.config_id),
          paper_size: item.paper_size,
          color_mode: item.color_mode,
          layout: item.layout,
          binding_type: item.binding_type,
          copies: Number(item.copies),
        })),
      });
      navigate('/customer/orders');
    } catch (err) {
      setError(formatApiError(err, 'Could not submit order.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-[1360px] mx-auto px-4 sm:px-8 py-8 space-y-6">
      <style>{`
        @keyframes bindingPop {
          0% { transform: scaleX(0.4); opacity: 0; }
          100% { transform: scaleX(1); opacity: 1; }
        }
        @keyframes payCash {
          0% { transform: rotate(0deg) scale(1); }
          40% { transform: rotate(-12deg) scale(1.18); }
          75% { transform: rotate(6deg) scale(1.1); }
          100% { transform: rotate(0deg) scale(1); }
        }
        @keyframes payPhone {
          0%, 100% { transform: rotate(0deg) scale(1); }
          20% { transform: rotate(-14deg) scale(1.15); }
          45% { transform: rotate(14deg) scale(1.15); }
          70% { transform: rotate(-8deg) scale(1.08); }
        }
        @keyframes payZap {
          0% { transform: scale(0.85) rotate(0deg); }
          45% { transform: scale(1.3) rotate(-14deg); }
          100% { transform: scale(1) rotate(0deg); }
        }
        @keyframes payCard {
          0% { transform: translateX(0) rotate(0deg); }
          45% { transform: translateX(4px) rotate(-8deg) scale(1.14); }
          100% { transform: translateX(0) rotate(0deg) scale(1); }
        }
        .anim-binding-pop {
          animation: bindingPop 0.28s ease-out forwards;
        }
        .anim-pay-cash {
          animation: payCash 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .anim-pay-phone {
          animation: payPhone 0.45s ease-in-out;
        }
        .anim-pay-zap {
          animation: payZap 0.38s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .anim-pay-card {
          animation: payCard 0.42s cubic-bezier(0.22, 1, 0.36, 1);
        }
      `}</style>

      {/* Top Compact Quick-Start Bar */}
      <section
        aria-label="Quick Presets"
        className="flex flex-wrap items-center gap-2.5 pb-4 border-b border-[#E2E8F0]"
      >
        <span className="text-[12px] font-semibold uppercase tracking-wider text-[#64748B] mr-1">
          Quick Presets:
        </span>

        {PRESETS.map((preset) => {
          const Icon = preset.icon;
          const active = activePreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset)}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[13px] font-medium border transition-all cursor-pointer active:scale-[0.98] ${
                active
                  ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                  : 'border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#0F172A] hover:border-slate-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{preset.label}</span>
            </button>
          );
        })}
      </section>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[13px] flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 2-Column Print Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Upload Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => !uploading && fileInputRef.current?.click()}
            className={`rounded-xl border px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors cursor-pointer ${
              isDragging
                ? 'border-[#2563EB] bg-[#EFF6FF]/40'
                : 'bg-white border-[#E2E8F0] hover:border-slate-300'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              multiple
              className="hidden"
              onChange={(e) => uploadFiles(e.target.files)}
            />

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center text-[#2563EB] shrink-0">
                {uploading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <CloudUpload className="w-5 h-5" />
                )}
              </div>
              <div>
                <p className="text-[14px] font-medium text-[#0F172A]">
                  {uploading
                    ? 'Analyzing PDF & counting pages...'
                    : 'Drop PDF files here or browse to auto-detect page count'}
                </p>
                <p className="text-[12px] text-[#64748B]">
                  Supports multiple PDFs • Instant page &amp; size analysis
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={uploading}
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-slate-100 text-[13px] font-semibold text-[#0F172A] transition-colors shrink-0 cursor-pointer"
            >
              <FileUp className="w-4 h-4" />
              <span>{uploading ? 'Analyzing...' : 'Upload PDF'}</span>
            </button>
          </div>

          {items.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#E2E8F0] p-12 text-center">
              <div className="w-12 h-12 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto mb-3.5">
                <FileText className="w-6 h-6" />
              </div>
              <h2 className="font-display font-semibold text-[16px] text-[#0F172A]">
                No PDF documents uploaded yet
              </h2>
              <p className="text-[13px] text-[#64748B] mt-1 max-w-md mx-auto">
                Upload one or more PDF files above to configure paper size, ink mode, binding, and view live pricing.
              </p>
            </div>
          ) : (
            items.map((item) => {
              const doc = item.document;
              const displaySize = item.paper_size || 'A4';
              const isLargeFormat = LARGE_FORMAT_SIZES.has(displaySize);
              const isColor = norm(item.color_mode) === 'color';
              const isDouble =
                !isLargeFormat && norm(item.layout) === 'doublesided';
              const bindingType = isLargeFormat
                ? 'None'
                : item.binding_type || 'None';
              const bindingLabel =
                bindingType === 'None' ? 'Loose / None' : bindingType;

              const rate = getItemRate(item);
              const subtotal = getItemSubtotal(item);
              const sheetDims = getPreviewSheetSize(displaySize, isDouble);

              const isExpanded =
                expandedDocId === doc.document_id || items.length === 1;

              if (!isExpanded) {
                return (
                  <article
                    key={doc.document_id}
                    onClick={() => setExpandedDocId(doc.document_id)}
                    className="bg-white rounded-xl border border-[#E2E8F0] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-300 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-9 h-9 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#64748B] flex items-center justify-center shrink-0">
                        <FileText className="w-[18px] h-[18px]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display font-semibold text-[14px] text-[#0F172A]">
                            {doc.file_name}
                          </h3>
                          <span className="text-[12px] text-[#64748B] tabular-nums">
                            • {doc.page_count} pages
                          </span>
                        </div>
                        <p className="text-[12px] text-[#64748B] mt-0.5">
                          {displaySize} •{' '}
                          {isColor ? 'Full Color' : 'Black & White'} •{' '}
                          {isDouble ? 'Both Sides' : 'Single-Sided'} •{' '}
                          {bindingLabel}
                        </p>
                      </div>
                    </div>

                    <div
                      className="flex items-center justify-between sm:justify-end gap-5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]/50">
                        <button
                          type="button"
                          aria-label="Decrease copies"
                          onClick={() =>
                            updateItemCopies(doc.document_id, item.copies - 1)
                          }
                          className="w-7 h-7 flex items-center justify-center text-[#64748B] hover:text-[#0F172A] rounded-l-lg cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-7 text-center text-[12px] font-semibold text-[#0F172A] tabular-nums">
                          {item.copies}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase copies"
                          onClick={() =>
                            updateItemCopies(doc.document_id, item.copies + 1)
                          }
                          className="w-7 h-7 flex items-center justify-center text-[#64748B] hover:text-[#0F172A] rounded-r-lg cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right tabular-nums">
                        <span className="font-display font-bold text-[15px] text-[#0F172A]">
                          {subtotal.toFixed(2)} EGP
                        </span>
                      </div>

                      <button
                        type="button"
                        aria-label={`Remove ${doc.file_name}`}
                        onClick={() => removeItem(doc.document_id)}
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                );
              }

              return (
                <article
                  key={doc.document_id}
                  className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden"
                >
                  {/* Card Header */}
                  <div className="px-6 py-4 bg-[#F8FAFC]/60 border-b border-[#E2E8F0] flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                        <FileText className="w-[18px] h-[18px]" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-display font-semibold text-[15px] text-[#0F172A] truncate">
                          {doc.file_name}
                        </h2>
                        <p className="text-[12px] text-[#64748B] tabular-nums">
                          {doc.page_count} {doc.page_count === 1 ? 'page' : 'pages'} •
                          Ready to configure
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(doc.document_id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-[#64748B] hover:text-red-600 hover:bg-red-50 transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Remove</span>
                    </button>
                  </div>

                  {/* Split Body: Controls (Left) + Live Visual Spec Preview (Right) */}
                  <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                    {/* Left Side */}
                    <div className="md:col-span-7 space-y-5">
                      {/* 1. Paper Size (A0 – A5) */}
                      <div>
                        <label className="block text-[12px] font-semibold text-[#64748B] uppercase tracking-wider mb-2">
                          Paper Size
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 p-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] gap-1">
                          {PAPER_SIZES.map((sz) => {
                            const selected = norm(displaySize) === norm(sz.value);
                            return (
                              <button
                                key={sz.value}
                                type="button"
                                onClick={() =>
                                  updateItemSpec(
                                    doc.document_id,
                                    'paper_size',
                                    sz.value
                                  )
                                }
                                className={`py-2 px-2 rounded-md text-center transition-all cursor-pointer active:scale-[0.97] ${
                                  selected
                                    ? 'bg-white border border-[#E2E8F0] shadow-2xs'
                                    : 'border border-transparent hover:text-[#0F172A]'
                                }`}
                              >
                                <div
                                  className={`text-[13px] ${
                                    selected
                                      ? 'font-semibold text-[#2563EB]'
                                      : 'font-medium text-[#64748B]'
                                  }`}
                                >
                                  {sz.label}
                                </div>
                                <div className="text-[10px] text-[#64748B] tabular-nums">
                                  {sz.dimensions}
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {isLargeFormat && (
                          <p className="mt-2 text-[11px] text-[#64748B]">
                            Large format ({displaySize}) prints single-sided as loose rolled sheets only.
                          </p>
                        )}
                      </div>

                      {/* 2. Ink Mode & 3. Print Sides */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[12px] font-semibold text-[#64748B] uppercase tracking-wider mb-2">
                            Ink Mode
                          </label>
                          <div className="grid grid-cols-2 p-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] gap-1">
                            {[
                              { value: 'Black_White', label: 'Black & White' },
                              { value: 'Color', label: 'Full Color' },
                            ].map((mode) => {
                              const selected =
                                (mode.value === 'Color') === isColor;
                              return (
                                <button
                                  key={mode.value}
                                  type="button"
                                  onClick={() =>
                                    updateItemSpec(
                                      doc.document_id,
                                      'color_mode',
                                      mode.value
                                    )
                                  }
                                  className={`py-1.5 px-2.5 rounded-md text-[12px] transition-all cursor-pointer active:scale-[0.97] ${
                                    selected
                                      ? 'bg-white border border-[#E2E8F0] font-semibold text-[#2563EB] shadow-2xs'
                                      : 'border border-transparent font-medium text-[#64748B] hover:text-[#0F172A]'
                                  }`}
                                >
                                  {mode.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label className="block text-[12px] font-semibold text-[#64748B] uppercase tracking-wider mb-2">
                            Print Sides
                          </label>
                          <div className="grid grid-cols-2 p-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] gap-1">
                            {[
                              { value: 'Single_Sided', label: 'Single-Sided' },
                              { value: 'Double_Sided', label: 'Both Sides' },
                            ].map((side) => {
                              const isDisabled =
                                isLargeFormat && side.value === 'Double_Sided';
                              const selected =
                                (side.value === 'Double_Sided') === isDouble;
                              return (
                                <button
                                  key={side.value}
                                  type="button"
                                  disabled={isDisabled}
                                  title={
                                    isDisabled
                                      ? 'Not available for A0–A2 sizes'
                                      : undefined
                                  }
                                  onClick={() =>
                                    updateItemSpec(
                                      doc.document_id,
                                      'layout',
                                      side.value
                                    )
                                  }
                                  className={`py-1.5 px-2.5 rounded-md text-[12px] transition-all ${
                                    isDisabled
                                      ? 'opacity-40 cursor-not-allowed text-[#64748B] border border-transparent'
                                      : selected
                                      ? 'bg-white border border-[#E2E8F0] font-semibold text-[#2563EB] shadow-2xs cursor-pointer'
                                      : 'border border-transparent font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer active:scale-[0.97]'
                                  }`}
                                >
                                  {side.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      {/* 4. Binding & Finishing */}
                      <div>
                        <label className="block text-[12px] font-semibold text-[#64748B] uppercase tracking-wider mb-2">
                          Binding &amp; Finishing
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {BINDING_OPTIONS.map((bind) => {
                            const BindIcon = bind.icon;
                            const isDisabled =
                              isLargeFormat && bind.value !== 'None';
                            const selected =
                              norm(bindingType) === norm(bind.value);
                            return (
                              <button
                                key={bind.value}
                                type="button"
                                disabled={isDisabled}
                                title={
                                  isDisabled
                                    ? 'Only Loose / None is available for A0–A2 sizes'
                                    : undefined
                                }
                                onClick={() =>
                                  updateItemSpec(
                                    doc.document_id,
                                    'binding_type',
                                    bind.value
                                  )
                                }
                                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border text-[12px] transition-all ${
                                  isDisabled
                                    ? 'opacity-40 cursor-not-allowed border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]'
                                    : selected
                                    ? 'border-[#2563EB] bg-[#EFF6FF] font-semibold text-[#2563EB] cursor-pointer'
                                    : 'border-[#E2E8F0] bg-white font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer active:scale-[0.97]'
                                }`}
                              >
                                <BindIcon className="w-4 h-4" />
                                <span>{bind.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Right Side: Live Visual Spec Preview */}
                    <div className="md:col-span-5 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] shrink-0">
                          Live Spec Preview
                        </span>
                        <span className="text-[11px] font-medium text-[#2563EB] bg-[#EFF6FF] px-2 py-0.5 rounded-full truncate">
                          {displaySize} • {isColor ? 'Color' : 'B&W'} •{' '}
                          {bindingType}
                        </span>
                      </div>

                      {/* Animated Architectural Paper Stage */}
                      <div className="h-52 flex items-center justify-center overflow-hidden">
                        <div className="flex items-center justify-center">
                          <div className="relative flex items-center justify-center">
                            <div
                              style={{
                                width: `${sheetDims.width}px`,
                                height: `${sheetDims.height}px`,
                              }}
                              className={`absolute inset-0 bg-white rounded-xs border border-slate-300/90 shadow-2xs pointer-events-none transition-all duration-300 ease-out ${
                                norm(bindingType) === 'none'
                                  ? '-translate-x-2.5 -translate-y-1.5 -rotate-6 opacity-90'
                                  : 'translate-x-0 translate-y-0 rotate-0 opacity-0'
                              }`}
                            />

                            <div
                              style={{
                                width: `${sheetDims.width}px`,
                                height: `${sheetDims.height}px`,
                              }}
                              className={`absolute inset-0 bg-white rounded-xs border border-slate-300/90 shadow-2xs pointer-events-none transition-all duration-300 ease-out ${
                                norm(bindingType) === 'none'
                                  ? 'translate-x-2.5 translate-y-1.5 rotate-6 opacity-95'
                                  : 'translate-x-0 translate-y-0 rotate-0 opacity-0'
                              }`}
                            />

                            {/* Primary Front Sheet */}
                            <div
                              style={{
                                width: `${sheetDims.width}px`,
                                height: `${sheetDims.height}px`,
                              }}
                              className={`bg-white rounded-xs border border-slate-300 shadow-2xs relative p-2.5 flex flex-col gap-1.5 transition-all duration-300 ease-out shrink-0 ${
                                norm(bindingType) === 'none'
                                  ? '-rotate-1'
                                  : 'rotate-0'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span
                                  style={{
                                    background: isColor
                                      ? 'conic-gradient(from 0deg, #EF4444, #F97316, #EAB308, #22C55E, #06B6D4, #3B82F6, #8B5CF6, #EF4444)'
                                      : 'conic-gradient(from 0deg, #0F172A 0deg 90deg, #475569 90deg 180deg, #94A3B8 180deg 270deg, #E2E8F0 270deg 360deg)',
                                  }}
                                  className="w-4 h-4 rounded-full ring-1 ring-slate-300 shadow-2xs transition-all duration-300 shrink-0"
                                />
                              </div>

                              {norm(bindingType) === 'spiral' && (
                                <div className="anim-binding-pop absolute -left-1.5 top-2 bottom-2 flex flex-col justify-between">
                                  {[0, 1, 2, 3, 4].map((dot) => (
                                    <span
                                      key={dot}
                                      className="w-2.5 h-1 rounded-full bg-slate-600 block shadow-2xs"
                                    />
                                  ))}
                                </div>
                              )}

                              {norm(bindingType) === 'thermal' && (
                                <div className="anim-binding-pop absolute left-0 top-0 bottom-0 w-1.5 bg-[#2563EB] rounded-l-xs origin-left" />
                              )}

                              {norm(bindingType) === 'hardcover' && (
                                <div className="anim-binding-pop absolute left-0 top-0 bottom-0 w-2 bg-[#0F172A] rounded-l-xs origin-left" />
                              )}

                              <div
                                className={`h-1.5 w-3/4 rounded-full transition-colors duration-300 ${
                                  isColor ? 'bg-[#2563EB]' : 'bg-[#0F172A]'
                                }`}
                              />
                              <div className="h-1 w-full bg-slate-200 rounded-full" />
                              <div className="h-1 w-4/5 bg-slate-200 rounded-full" />
                              <div
                                className={`mt-1 flex-1 w-full rounded-xs border transition-colors duration-300 ${
                                  isColor
                                    ? 'bg-[#EFF6FF] border-[#BFDBFE]'
                                    : 'bg-slate-100 border-slate-200'
                                }`}
                              />
                            </div>
                          </div>

                          {/* Second Facing Sheet */}
                          <div
                            style={{
                              width: isDouble ? `${sheetDims.width}px` : '0px',
                              height: `${sheetDims.height}px`,
                              marginLeft: isDouble ? '10px' : '0px',
                            }}
                            className={`bg-white rounded-xs border border-slate-300 shadow-2xs relative flex flex-col gap-1.5 transition-all duration-300 ease-out overflow-hidden shrink-0 ${
                              isDouble
                                ? 'opacity-100 scale-100 p-2.5'
                                : 'opacity-0 scale-90 p-0 border-0'
                            }`}
                          >
                            <div className="flex items-center justify-end">
                              <span className="text-[8px] font-semibold uppercase tracking-wider text-slate-400">
                                Back
                              </span>
                            </div>
                            <div className="h-1 w-full bg-slate-200 rounded-full" />
                            <div className="h-1 w-5/6 bg-slate-200 rounded-full" />
                            <div className="h-1 w-full bg-slate-200 rounded-full" />
                            <div
                              className={`mt-1 flex-1 w-full rounded-xs border transition-colors duration-300 ${
                                isColor
                                  ? 'bg-[#EFF6FF]/70 border-[#BFDBFE]'
                                  : 'bg-slate-100 border-slate-200'
                              }`}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Copies Stepper & Live Item Subtotal */}
                      <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
                        <div className="inline-flex items-center rounded-lg border border-[#E2E8F0] bg-white">
                          <button
                            type="button"
                            aria-label="Decrease copies"
                            onClick={() =>
                              updateItemCopies(doc.document_id, item.copies - 1)
                            }
                            className="w-8 h-8 flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] rounded-l-lg transition-colors cursor-pointer"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-8 text-center text-[13px] font-semibold text-[#0F172A] tabular-nums">
                            {item.copies}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase copies"
                            onClick={() =>
                              updateItemCopies(doc.document_id, item.copies + 1)
                            }
                            className="w-8 h-8 flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC] rounded-r-lg transition-colors cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="text-right tabular-nums">
                          <span className="block text-[11px] text-[#64748B]">
                            {rate.toFixed(2)} EGP/pg
                          </span>
                          <span className="font-display font-bold text-[16px] text-[#0F172A]">
                            {subtotal.toFixed(2)} EGP
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Right Column (4 cols) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
              <h2 className="font-display font-bold text-[18px] text-[#0F172A]">
                Order Summary
              </h2>
              <ReceiptText className="w-5 h-5 text-[#64748B]" />
            </div>

            <div>
              <label
                htmlFor="delivery-address"
                className="block text-[12px] font-semibold uppercase tracking-wider text-[#64748B] mb-2"
              >
                Delivery Address
              </label>
              <textarea
                id="delivery-address"
                rows={2}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="District 3, Building 14, Apt 6, El Sheikh Zayed"
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]/50 px-3.5 py-2.5 text-[13px] text-[#0F172A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none resize-none transition-all"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#64748B] mb-2.5">
                Payment Method
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {PAYMENT_METHODS.map((pm) => {
                  const PayIcon = pm.icon;
                  const selected = paymentMethod === pm.value;
                  return (
                    <button
                      key={pm.value}
                      type="button"
                      onClick={() => setPaymentMethod(pm.value)}
                      className={`group relative flex items-center justify-between gap-2 p-2.5 rounded-lg border text-left transition-all duration-200 cursor-pointer active:scale-[0.96] ${
                        selected
                          ? 'border-[#2563EB] bg-[#EFF6FF] shadow-2xs -translate-y-0.5'
                          : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          key={selected ? `${pm.value}-active` : pm.value}
                          className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors shrink-0 ${
                            selected
                              ? `bg-white text-[#2563EB] shadow-2xs ${pm.activeAnim}`
                              : 'bg-[#F8FAFC] text-[#64748B] group-hover:text-[#0F172A] group-hover:scale-105 transition-transform'
                          }`}
                        >
                          <PayIcon className="w-4 h-4" />
                        </span>
                        <span
                          className={`text-[12px] truncate ${
                            selected
                              ? 'font-semibold text-[#2563EB]'
                              : 'font-medium text-[#0F172A]'
                          }`}
                        >
                          {pm.label}
                        </span>
                      </div>

                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center transition-all duration-200 shrink-0 ${
                          selected
                            ? 'bg-[#2563EB] text-white scale-100 opacity-100'
                            : 'scale-50 opacity-0'
                        }`}
                      >
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-dashed border-[#E2E8F0] space-y-2.5 tabular-nums text-[13px]">
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Documents ({items.length})</span>
                <span className="font-medium text-[#0F172A]">
                  {items.length} {items.length === 1 ? 'PDF' : 'PDFs'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Total Pages ({totalPages})</span>
                <span className="font-medium text-[#0F172A]">{totalPages} pages</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Printing Subtotal</span>
                <span className="font-medium text-[#0F172A]">
                  {printingSubtotal.toFixed(2)} EGP
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#64748B]">Courier Delivery</span>
                <span className="font-medium text-[#0F172A]">
                  {items.length > 0 ? `${DELIVERY_FEE.toFixed(2)} EGP` : '0.00 EGP'}
                </span>
              </div>

              <div className="pt-3 mt-1 border-t border-dashed border-[#E2E8F0] flex items-baseline justify-between">
                <span className="font-display font-semibold text-[15px] text-[#0F172A]">
                  Total Due
                </span>
                <span className="font-display font-bold text-[22px] text-[#0F172A]">
                  {totalDue.toFixed(2)} EGP
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={submitting || uploading || items.length === 0}
              onClick={handlePlaceOrder}
              className="w-full py-3 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-[14px] flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
            >
              <span>
                {submitting ? 'Placing Order...' : 'Confirm & Place Order →'}
              </span>
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}