import { useCallback, useEffect, useRef, useState } from 'react';
import {
  MessageSquare,
  Clock,
  AlertTriangle,
  Send,
  CheckCircle2,
  Circle,
  Printer,
  Truck,
  Hash,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const CHANNEL_META = {
  attendance: {
    Icon: Clock,
    badgeBg: 'bg-emerald-500',
    quickReplies: [
      { label: '🟢 وصلت الفرع وبدأت الشيفت', type: 'attendance_in' },
      { label: '🔴 خلصت الشيفت وماشي دلوقتي', type: 'attendance_out' },
      { label: '⏱️ هأتأخر 15 دقيقة بسبب الطريق', type: 'text' },
    ],
  },
  issues: {
    Icon: AlertTriangle,
    badgeBg: 'bg-[#EC4899]',
    quickReplies: [
      { label: '🖨️ عطل / تحشير ورق في الماكينة', type: 'issue' },
      { label: '📄 محتاجين تزويد ورق A4 / أحبار', type: 'issue' },
      { label: '🚚 مشكلة في عنوان أو رقم عميل دليفري', type: 'issue' },
    ],
  },
  general: {
    Icon: MessageSquare,
    badgeBg: 'bg-[#2D68FE]',
    quickReplies: [
      { label: '✅ الأوردرات المستعجلة جاهزة للاستلام', type: 'text' },
      { label: '📦 استلمت أوردرات التوصيل وطالع على الطريق', type: 'text' },
    ],
  },
};

function formatMsgTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatMsgDay(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return 'Today';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function StaffChat() {
  const { user } = useAuth() || {};
  const myId = user?.user_id ?? user?.id;

  const [channels, setChannels] = useState([]);
  const [activeSlug, setActiveSlug] = useState('attendance');
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [loadingChannels, setLoadingChannels] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef(null);
  const lastIdRef = useRef(0);

  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? 'smooth' : 'auto',
    });
  };

  const fetchChannels = useCallback(async () => {
    try {
      const res = await api.get('/chat/channels/');
      const list = Array.isArray(res.data) ? res.data : [];
      setChannels(list);
    } catch {
      // Handled gracefully
    } finally {
      setLoadingChannels(false);
    }
  }, []);

  const fetchInitialMessages = useCallback(async (slug) => {
    setLoadingMessages(true);
    lastIdRef.current = 0;
    try {
      const res = await api.get(`/chat/channels/${slug}/messages/`);
      const list = Array.isArray(res.data) ? res.data : [];
      setMessages(list);
      if (list.length > 0) {
        lastIdRef.current = list[list.length - 1].id;
      }
      setTimeout(() => scrollToBottom(false), 60);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  const pollNewMessages = useCallback(async () => {
    if (document.visibilityState !== 'visible') return;
    try {
      const since = lastIdRef.current;
      const res = await api.get(
        `/chat/channels/${activeSlug}/messages/?since_id=${since}`
      );
      const incoming = Array.isArray(res.data) ? res.data : [];
      if (incoming.length > 0) {
        setMessages((prev) => {
          const existingIds = new Set(prev.map((m) => m.id));
          const unique = incoming.filter((m) => !existingIds.has(m.id));
          return unique.length > 0 ? [...prev, ...unique] : prev;
        });
        lastIdRef.current = incoming[incoming.length - 1].id;
        setTimeout(() => scrollToBottom(true), 50);
        fetchChannels();
      }
    } catch {
      // Silent retry on next interval
    }
  }, [activeSlug, fetchChannels]);

  useEffect(() => {
    fetchChannels();
  }, [fetchChannels]);

  useEffect(() => {
    fetchInitialMessages(activeSlug);
  }, [activeSlug, fetchInitialMessages]);

  useEffect(() => {
    const timer = setInterval(pollNewMessages, 3000);
    return () => clearInterval(timer);
  }, [pollNewMessages]);

  const sendMessage = async (textToSend, messageType = 'text') => {
    const clean = String(textToSend || '').trim();
    if (!clean || sending) return;

    setSending(true);
    try {
      const res = await api.post(`/chat/channels/${activeSlug}/messages/`, {
        sender_id: myId,
        content: clean,
        message_type:
          activeSlug === 'issues' && messageType === 'text'
            ? 'issue'
            : messageType,
      });
      setMessages((prev) => {
        if (prev.some((m) => m.id === res.data.id)) return prev;
        return [...prev, res.data];
      });
      lastIdRef.current = res.data.id;
      setDraft('');
      setTimeout(() => scrollToBottom(true), 40);
      fetchChannels();
    } finally {
      setSending(false);
    }
  };

  const handleToggleResolve = async (msgId) => {
    try {
      const res = await api.patch(`/chat/messages/${msgId}/resolve/`, {
        sender_id: myId,
      });
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? res.data : m))
      );
    } catch {
      // Ignore error
    }
  };

  const activeChannel = channels.find((c) => c.slug === activeSlug) || {
    slug: activeSlug,
    name:
      activeSlug === 'attendance'
        ? 'الحضور والانصراف'
        : activeSlug === 'issues'
        ? 'المشاكل والأعطال'
        : 'تواصل الموظفين',
    description: '',
  };

  const meta = CHANNEL_META[activeSlug] || CHANNEL_META.general;
  const ActiveIcon = meta.Icon;

  return (
    <div className="min-h-[calc(100vh-92px)] bg-[#F3F4F6] text-[#181A20]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-148px)] min-h-[600px]">
          {/* LEFT SIDEBAR: CHANNELS LIST */}
          <aside className="lg:col-span-4 bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[6px_6px_0px_#181A20] p-5 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b-2 border-[#181A20]">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2D68FE]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFB800]" />
                  </div>
                  <h1 className="font-display text-[22px] font-extrabold text-[#181A20]">
                    Staff Channels
                  </h1>
                  <p className="text-[12px] font-semibold text-[#525866]">
                    غرف التواصل الداخلية لفريق العمل
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-[11px] font-extrabold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  Live
                </span>
              </div>

              <div className="space-y-3">
                {loadingChannels
                  ? [1, 2, 3].map((n) => (
                      <div
                        key={n}
                        className="h-20 rounded-2xl bg-[#F8FAFC] animate-pulse"
                      />
                    ))
                  : channels.map((ch) => {
                      const chMeta =
                        CHANNEL_META[ch.slug] || CHANNEL_META.general;
                      const Icon = chMeta.Icon;
                      const isSelected = ch.slug === activeSlug;

                      return (
                        <button
                          key={ch.slug}
                          type="button"
                          onClick={() => setActiveSlug(ch.slug)}
                          className={`w-full p-4 rounded-2xl border-2 text-right transition-all cursor-pointer flex items-start gap-3.5 ${
                            isSelected
                              ? 'bg-[#EEF3FF] border-[#181A20] shadow-[4px_4px_0px_#181A20]'
                              : 'bg-white border-[#181A20]/20 hover:border-[#181A20] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <div
                            className={`w-11 h-11 rounded-xl ${chMeta.badgeBg} text-white border-2 border-[#181A20] flex items-center justify-center shrink-0`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>

                          <div dir="rtl" className="min-w-0 flex-1 text-right">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display text-[16px] font-extrabold text-[#181A20] truncate">
                                {ch.name}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-white border border-[#181A20]/25 text-[11px] font-extrabold text-[#525866] tabular-nums">
                                {ch.message_count || 0}
                              </span>
                            </div>

                            <p className="text-[12px] font-semibold text-[#525866] truncate mt-1">
                              {ch.last_message
                                ? `${ch.last_message.sender_name}: ${ch.last_message.content}`
                                : ch.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#181A20]/15 flex items-center justify-between text-[12px]">
              <span className="font-bold text-[#525866]">Signed in as:</span>
              <span className="font-extrabold text-[#181A20] inline-flex items-center gap-1.5">
                {user?.role === 'Operator' ? (
                  <Printer className="w-3.5 h-3.5 text-[#2D68FE]" />
                ) : (
                  <Truck className="w-3.5 h-3.5 text-[#FFB800]" />
                )}
                {user?.full_name}
              </span>
            </div>
          </aside>

          {/* RIGHT AREA: ACTIVE CHANNEL MESSAGES & COMPOSER */}
          <section className="lg:col-span-8 bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[6px_6px_0px_#181A20] flex flex-col overflow-hidden">
            {/* Channel Top Header */}
            <div className="px-6 py-4 bg-[#F8FAFC] border-b-2 border-[#181A20] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl ${meta.badgeBg} text-white border-2 border-[#181A20] flex items-center justify-center shrink-0`}
                >
                  <ActiveIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-[20px] font-extrabold text-[#181A20]">
                      {activeChannel.name}
                    </h2>
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-white border border-[#181A20]/20 text-[11px] font-extrabold text-[#525866]">
                      <Hash className="w-3 h-3" />
                      {activeSlug}
                    </span>
                  </div>
                  <p className="text-[12px] font-semibold text-[#525866]">
                    {activeChannel.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => fetchInitialMessages(activeSlug)}
                title="Refresh messages"
                className="p-2.5 rounded-xl bg-white hover:bg-[#FFB800]/20 border-2 border-[#181A20] text-[#181A20] cursor-pointer transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 bg-[#F8FAFC]/60">
              {loadingMessages ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-16 w-2/3 rounded-2xl bg-white border border-[#181A20]/10 animate-pulse"
                    />
                  ))}
                </div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-14 h-14 rounded-2xl bg-white border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20] flex items-center justify-center mb-3">
                    <Sparkles className="w-6 h-6 text-[#2D68FE]" />
                  </div>
                  <p className="font-display text-[18px] font-extrabold text-[#181A20]">
                    لا توجد رسائل في {activeChannel.name} بعد
                  </p>
                  <p className="text-[13px] font-semibold text-[#525866] mt-1">
                    ابدأ أول رسالة أو اختر من الردود السريعة بالأسفل
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine = Number(msg.sender_id) === Number(myId);
                  const isAttendance =
                    msg.message_type === 'attendance_in' ||
                    msg.message_type === 'attendance_out';
                  const isIssue =
                    activeSlug === 'issues' || msg.message_type === 'issue';

                  if (isAttendance) {
                    const isIn = msg.message_type === 'attendance_in';
                    return (
                      <div
                        key={msg.id}
                        dir="rtl"
                        className={`p-3.5 rounded-2xl border-2 border-[#181A20] flex items-center justify-between gap-3 ${
                          isIn ? 'bg-emerald-50' : 'bg-amber-50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-3 h-3 rounded-full shrink-0 ${
                              isIn ? 'bg-emerald-500' : 'bg-red-500'
                            }`}
                          />
                          <div>
                            <p className="text-[14px] font-extrabold text-[#181A20]">
                              {msg.content}
                            </p>
                            <p className="text-[11px] font-bold text-[#525866]">
                              {msg.sender_name} •{' '}
                              {msg.sender_role === 'Operator'
                                ? 'Print Operator'
                                : 'Delivery Courier'}
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-extrabold text-[#525866] tabular-nums shrink-0">
                          {formatMsgDay(msg.created_at)} •{' '}
                          {formatMsgTime(msg.created_at)}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        isMine ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1 px-1">
                        <span className="text-[12px] font-extrabold text-[#181A20]">
                          {isMine ? 'You' : msg.sender_name}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                            msg.sender_role === 'Operator'
                              ? 'bg-[#EEF3FF] text-[#2D68FE]'
                              : 'bg-[#FFF6DB] text-[#92400E]'
                          }`}
                        >
                          {msg.sender_role === 'Operator'
                            ? 'Operator'
                            : 'Courier'}
                        </span>
                        <span className="text-[11px] font-semibold text-[#525866] tabular-nums">
                          {formatMsgTime(msg.created_at)}
                        </span>
                      </div>

                      <div
                        dir="auto"
                        className={`max-w-[85%] sm:max-w-[75%] p-4 rounded-2xl border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20] space-y-2.5 ${
                          isIssue && msg.is_resolved
                            ? 'bg-emerald-50/90 text-[#181A20]'
                            : isMine
                            ? 'bg-[#2D68FE] text-white'
                            : 'bg-white text-[#181A20]'
                        }`}
                      >
                        <p className="text-[15px] font-bold leading-relaxed whitespace-pre-wrap">
                          {msg.content}
                        </p>

                        {isIssue && (
                          <div className="pt-2 border-t border-current/15 flex items-center justify-between gap-3">
                            <span
                              className={`text-[11px] font-extrabold ${
                                msg.is_resolved
                                  ? 'text-emerald-700'
                                  : isMine
                                  ? 'text-white/90'
                                  : 'text-[#EC4899]'
                              }`}
                            >
                              {msg.is_resolved
                                ? '✓ تم حل المشكلة'
                                : '● قيد المتابعة'}
                            </span>

                            <button
                              type="button"
                              onClick={() => handleToggleResolve(msg.id)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#181A20] text-[11px] font-extrabold cursor-pointer transition-colors ${
                                msg.is_resolved
                                  ? 'bg-white text-[#181A20] hover:bg-gray-100'
                                  : 'bg-emerald-500 text-white hover:bg-emerald-600'
                              }`}
                            >
                              {msg.is_resolved ? (
                                <>
                                  <Circle className="w-3 h-3" />
                                  <span>إعادة فتح</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>تم الحل</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Action Chips + Input Composer */}
            <div className="p-4 bg-white border-t-2 border-[#181A20] space-y-3">
              <div
                dir="rtl"
                className="flex items-center gap-2 overflow-x-auto pb-1"
              >
                {meta.quickReplies.map((qr) => (
                  <button
                    key={qr.label}
                    type="button"
                    onClick={() => sendMessage(qr.label, qr.type)}
                    className="px-3 py-1.5 rounded-xl bg-[#F3F4F6] hover:bg-[#FFB800]/25 border border-[#181A20]/25 text-[12px] font-extrabold text-[#181A20] whitespace-nowrap cursor-pointer transition-colors"
                  >
                    {qr.label}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(draft, 'text');
                }}
                className="flex items-center gap-3"
              >
                <input
                  type="text"
                  dir="auto"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`اكتب رسالة في ${activeChannel.name}...`}
                  className="ink-input flex-1 h-12 px-4 text-[15px] font-bold text-[#181A20]"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || sending}
                  className="ink-btn-primary h-12 px-5 text-[15px] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <span>إرسال</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}