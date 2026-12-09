import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MessageSquare,
  AlertTriangle,
  Send,
  CheckCircle2,
  Circle,
  Printer,
  Truck,
  Hash,
  Sparkles,
  RefreshCw,
  Users,
  UserCheck,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const CHANNEL_META = {
  issues: {
    name: 'Issues & Escalations',
    description: 'Machine faults, paper/toner shortages & delivery blockers',
    Icon: AlertTriangle,
    badgeBg: 'bg-[#EC4899]',
    quickReplies: [
      { label: '🖨️ Printer paper jam / hardware fault', type: 'issue' },
      { label: '📄 Low on A4 paper or toner ink', type: 'issue' },
      { label: '🚚 Customer unreachable / wrong delivery address', type: 'issue' },
    ],
  },
  general: {
    name: 'Team General',
    description: 'Daily shift handoffs & operator-courier coordination',
    Icon: MessageSquare,
    badgeBg: 'bg-[#2D68FE]',
    quickReplies: [
      { label: '✅ Rush orders are printed & ready for pickup', type: 'text' },
      { label: '📦 Picked up orders — heading out on route', type: 'text' },
      { label: '🔄 Shift handoff complete, queue is clear', type: 'text' },
    ],
  },
  customer: {
    name: 'Customer Chat',
    description: 'Direct handoff chat with your current active delivery customer',
    Icon: UserCheck,
    badgeBg: 'bg-[#10B981]',
    quickReplies: [
      { label: '📦 I arrived at your address — please share your 4-digit PIN', type: 'text' },
      { label: '🚚 On my way with your print order!', type: 'text' },
      { label: '✅ PIN received, completing your delivery now', type: 'text' },
    ],
  },
};

function isOperatorRole(role) {
  return String(role || '').toLowerCase() === 'operator';
}

function isDeliveryRole(role) {
  const r = String(role || '').toLowerCase();
  return r === 'delivery_agent' || r === 'delivery agent' || r === 'delivery';
}

function formatMsgTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function StaffChat() {
  const { user } = useAuth() || {};
  const myId = user?.user_id ?? user?.id;
  const isCourier = isDeliveryRole(user?.role);

  const [channels, setChannels] = useState([]);
  const [activeSlug, setActiveSlug] = useState('issues');
  const [messages, setMessages] = useState([]);
  const [customerOrder, setCustomerOrder] = useState(null);
  const [customerMessages, setCustomerMessages] = useState([]);
  const [staffDirectory, setStaffDirectory] = useState([]);
  const [draft, setDraft] = useState('');
  const [loadingChannels, setLoadingChannels] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef(null);
  const lastIdRef = useRef(0);
  const prevCustomerMsgCountRef = useRef(0);

  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({
      behavior: smooth ? 'smooth' : 'auto',
    });
  };

  const fetchChannels = useCallback(async () => {
    try {
      const res = await api.get('/chat/channels/');
      const list = Array.isArray(res.data) ? res.data : [];
      setChannels(list.filter((ch) => ch.slug !== 'attendance'));
    } catch {
      // Fallback handled below
    } finally {
      setLoadingChannels(false);
    }
  }, []);

  const fetchStaffDirectory = useCallback(async () => {
    try {
      const res = await api.get('/chat/staff/', {
        params: myId ? { user_id: myId } : {},
      });
      const list = Array.isArray(res.data) ? res.data : [];
      const regularStaff = list.filter(
        (u) => isOperatorRole(u.role) || isDeliveryRole(u.role)
      );
      setStaffDirectory(regularStaff);
    } catch {
      // Silent retry
    }
  }, [myId]);

  const fetchActiveCustomerChat = useCallback(async () => {
    if (!isCourier || !myId) {
      setCustomerOrder(null);
      setCustomerMessages([]);
      return;
    }
    try {
      const res = await api.get('/chat/order-chat/', {
        params: { user_id: myId },
      });
      const order = res.data?.active_order || null;
      const list = Array.isArray(res.data?.messages) ? res.data.messages : [];

      setCustomerOrder(order);
      setCustomerMessages(list);

      if (!order) {
        prevCustomerMsgCountRef.current = 0;
        setActiveSlug((prev) => (prev === 'customer' ? 'issues' : prev));
        return;
      }

      if (list.length > prevCustomerMsgCountRef.current) {
        setTimeout(() => scrollToBottom(true), 50);
      }
      prevCustomerMsgCountRef.current = list.length;
    } catch {
      // Silent retry
    }
  }, [isCourier, myId]);

  const fetchInitialMessages = useCallback(async (slug) => {
    if (slug === 'customer') {
      setLoadingMessages(false);
      setTimeout(() => scrollToBottom(false), 60);
      return;
    }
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
    if (activeSlug === 'customer') return;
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
      // Silent retry
    }
  }, [activeSlug, fetchChannels]);

  useEffect(() => {
    fetchChannels();
    fetchStaffDirectory();
    fetchActiveCustomerChat();
  }, [fetchChannels, fetchStaffDirectory, fetchActiveCustomerChat]);

  useEffect(() => {
    fetchInitialMessages(activeSlug);
  }, [activeSlug, fetchInitialMessages]);

  useEffect(() => {
    const timer = setInterval(() => {
      pollNewMessages();
      fetchStaffDirectory();
      fetchActiveCustomerChat();
    }, 2500);
    return () => clearInterval(timer);
  }, [pollNewMessages, fetchStaffDirectory, fetchActiveCustomerChat]);

  const { orderedSections, activeStaffCount } = useMemo(() => {
    const map = new Map();

    staffDirectory.forEach((member) => {
      const id = member.user_id ?? member.id;
      if (!id) return;
      map.set(Number(id), {
        id: Number(id),
        full_name: member.full_name,
        role: member.role,
        isOnline: Boolean(member.is_online),
      });
    });

    if (myId && (isOperatorRole(user?.role) || isDeliveryRole(user?.role))) {
      map.set(Number(myId), {
        id: Number(myId),
        full_name: user.full_name,
        role: user.role,
        isOnline: true,
      });
    }

    const sortMembers = (arr) =>
      [...arr].sort((a, b) => {
        if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
        return String(a.full_name).localeCompare(String(b.full_name));
      });

    const allMembers = Array.from(map.values());
    const couriers = sortMembers(allMembers.filter((m) => isDeliveryRole(m.role)));
    const operators = sortMembers(allMembers.filter((m) => isOperatorRole(m.role)));

    const deliverySection = {
      key: 'Delivery_Agent',
      title: 'Delivery Couriers',
      Icon: Truck,
      accentBg: 'bg-[#FFB800] text-[#181A20]',
      emptyText: 'No delivery couriers listed yet',
      members: couriers,
    };

    const operatorSection = {
      key: 'Operator',
      title: 'Print Operators',
      Icon: Printer,
      accentBg: 'bg-[#2D68FE] text-white',
      emptyText: 'No print operators listed yet',
      members: operators,
    };

    const sections = isDeliveryRole(user?.role)
      ? [deliverySection, operatorSection]
      : [operatorSection, deliverySection];

    return {
      orderedSections: sections,
      activeStaffCount: allMembers.filter((s) => s.isOnline).length,
    };
  }, [staffDirectory, myId, user]);

  const sendMessage = async (textToSend, messageType = 'text') => {
    const clean = String(textToSend || '').trim();
    if (!clean || sending) return;

    setSending(true);
    try {
      if (activeSlug === 'customer') {
        const res = await api.post('/chat/order-chat/', {
          user_id: myId,
          content: clean,
          is_pin: false,
        });
        setCustomerMessages((prev) => [...prev, res.data]);
        setDraft('');
        setTimeout(() => scrollToBottom(true), 40);
        return;
      }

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

  const displayChannels = useMemo(() => {
    const base =
      channels.length > 0
        ? channels
        : [
            { slug: 'issues', message_count: 0, last_message: null },
            { slug: 'general', message_count: 0, last_message: null },
          ];

    return base.map((ch) => {
      const preset = CHANNEL_META[ch.slug];
      return {
        ...ch,
        name: preset ? preset.name : ch.name,
        description: preset ? preset.description : ch.description,
      };
    });
  }, [channels]);

  const activeChannel =
    activeSlug === 'customer' && customerOrder
      ? {
          slug: `order-${customerOrder.order_id}`,
          name: `Customer Chat • ${customerOrder.customer_name}`,
          description: `Order #${customerOrder.order_id} • ${customerOrder.delivery_address}`,
        }
      : displayChannels.find((c) => c.slug === activeSlug) || {
          slug: activeSlug,
          name: CHANNEL_META[activeSlug]?.name || 'Team General',
          description: CHANNEL_META[activeSlug]?.description || '',
        };

  const meta = CHANNEL_META[activeSlug] || CHANNEL_META.general;
  const ActiveIcon = meta.Icon;
  const renderedMessages =
    activeSlug === 'customer' ? customerMessages : messages;

  return (
    <div dir="ltr" className="min-h-[calc(100vh-92px)] bg-[#F3F4F6] text-[#181A20]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-[calc(100vh-148px)] min-h-[600px]">
          {/* LEFT SIDEBAR: STAFF CHANNELS + ACTIVE CUSTOMER TAB */}
          <aside className="lg:col-span-3 bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[6px_6px_0px_#181A20] p-5 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b-2 border-[#181A20]">
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#2D68FE]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFB800]" />
                  </div>
                  <h1 className="font-display text-[21px] font-extrabold text-[#181A20]">
                    Staff Channels
                  </h1>
                  <p className="text-[12px] font-semibold text-[#525866]">
                    Internal workspace for shift coordination
                  </p>
                </div>

                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-[11px] font-extrabold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                  Live
                </span>
              </div>

              <div className="space-y-3">
                {/* Ephemeral Customer Chat Tab (Visible ONLY for Courier with active order) */}
                {isCourier && customerOrder && (
                  <button
                    type="button"
                    onClick={() => setActiveSlug('customer')}
                    className={`w-full p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start gap-3 ${
                      activeSlug === 'customer'
                        ? 'bg-emerald-50 border-[#181A20] shadow-[4px_4px_0px_#181A20]'
                        : 'bg-emerald-50/50 border-emerald-600/40 hover:border-[#181A20]'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white border-2 border-[#181A20] flex items-center justify-center shrink-0">
                      <UserCheck className="w-5 h-5" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-display text-[14.5px] font-extrabold text-[#181A20] truncate">
                          Customer Chat
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-extrabold shrink-0">
                          #{customerOrder.order_id}
                        </span>
                      </div>

                      <p className="text-[12px] font-extrabold text-emerald-900 truncate mt-0.5">
                        {customerOrder.customer_name}
                      </p>
                      <p className="text-[11px] font-semibold text-[#525866] truncate mt-0.5">
                        {customerMessages.length > 0
                          ? customerMessages[customerMessages.length - 1].content
                          : 'Active delivery handoff'}
                      </p>
                    </div>
                  </button>
                )}

                {loadingChannels
                  ? [1, 2].map((n) => (
                      <div
                        key={n}
                        className="h-20 rounded-2xl bg-[#F8FAFC] animate-pulse"
                      />
                    ))
                  : displayChannels.map((ch) => {
                      const chMeta =
                        CHANNEL_META[ch.slug] || CHANNEL_META.general;
                      const Icon = chMeta.Icon;
                      const isSelected = ch.slug === activeSlug;

                      return (
                        <button
                          key={ch.slug}
                          type="button"
                          onClick={() => setActiveSlug(ch.slug)}
                          className={`w-full p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start gap-3 ${
                            isSelected
                              ? 'bg-[#EEF3FF] border-[#181A20] shadow-[4px_4px_0px_#181A20]'
                              : 'bg-white border-[#181A20]/20 hover:border-[#181A20] hover:bg-[#F8FAFC]'
                          }`}
                        >
                          <div
                            className={`w-10 h-10 rounded-xl ${chMeta.badgeBg} text-white border-2 border-[#181A20] flex items-center justify-center shrink-0`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display text-[15px] font-extrabold text-[#181A20] truncate">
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
              <span className="font-extrabold text-[#181A20] inline-flex items-center gap-1.5 truncate max-w-[160px]">
                {isOperatorRole(user?.role) ? (
                  <Printer className="w-3.5 h-3.5 text-[#2D68FE] shrink-0" />
                ) : (
                  <Truck className="w-3.5 h-3.5 text-[#FFB800] shrink-0" />
                )}
                <span className="truncate">{user?.full_name}</span>
              </span>
            </div>
          </aside>

          {/* CENTER AREA: MESSAGES & COMPOSER */}
          <section className="lg:col-span-6 bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[6px_6px_0px_#181A20] flex flex-col overflow-hidden">
            <div className="px-5 py-4 bg-[#F8FAFC] border-b-2 border-[#181A20] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-11 h-11 rounded-2xl ${meta.badgeBg} text-white border-2 border-[#181A20] flex items-center justify-center shrink-0`}
                >
                  <ActiveIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-[19px] font-extrabold text-[#181A20] truncate">
                      {activeChannel.name}
                    </h2>
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-white border border-[#181A20]/20 text-[11px] font-extrabold text-[#525866] shrink-0">
                      <Hash className="w-3 h-3" />
                      {activeChannel.slug}
                    </span>
                  </div>
                  <p className="text-[12px] font-semibold text-[#525866] truncate flex items-center gap-1">
                    {activeSlug === 'customer' && (
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    )}
                    <span className="truncate">{activeChannel.description}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  activeSlug === 'customer'
                    ? fetchActiveCustomerChat()
                    : fetchInitialMessages(activeSlug)
                }
                title="Refresh messages"
                className="p-2.5 rounded-xl bg-white hover:bg-[#FFB800]/20 border-2 border-[#181A20] text-[#181A20] cursor-pointer transition-colors shrink-0"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#F8FAFC]/60">
              {loadingMessages && activeSlug !== 'customer' ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-16 w-2/3 rounded-2xl bg-white border border-[#181A20]/10 animate-pulse"
                    />
                  ))}
                </div>
              ) : renderedMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                  <div className="w-14 h-14 rounded-2xl bg-white border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20] flex items-center justify-center mb-3">
                    <Sparkles className="w-6 h-6 text-[#2D68FE]" />
                  </div>
                  <p className="font-display text-[18px] font-extrabold text-[#181A20]">
                    No messages in {activeChannel.name} yet
                  </p>
                  <p className="text-[13px] font-semibold text-[#525866] mt-1">
                    {activeSlug === 'customer'
                      ? 'Ask the customer for their 4-digit PIN when you arrive'
                      : 'Send the first message or pick a quick reply below'}
                  </p>
                </div>
              ) : (
                renderedMessages.map((msg) => {
                  const isMine = Number(msg.sender_id) === Number(myId);
                  const isIssue =
                    activeSlug === 'issues' || msg.message_type === 'issue';
                  const isCustomerSender = msg.sender_role === 'Customer';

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
                            isCustomerSender
                              ? 'bg-emerald-100 text-emerald-900'
                              : isOperatorRole(msg.sender_role)
                              ? 'bg-[#EEF3FF] text-[#2D68FE]'
                              : 'bg-[#FFF6DB] text-[#92400E]'
                          }`}
                        >
                          {isCustomerSender
                            ? 'Customer'
                            : isOperatorRole(msg.sender_role)
                            ? 'Operator'
                            : 'Courier'}
                        </span>
                        <span className="text-[11px] font-semibold text-[#525866] tabular-nums">
                          {formatMsgTime(msg.created_at)}
                        </span>
                      </div>

                      <div
                        dir="auto"
                        className={`max-w-[85%] sm:max-w-[78%] p-4 rounded-2xl border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20] space-y-2.5 ${
                          msg.is_pin
                            ? 'bg-[#FFB800] text-[#181A20]'
                            : isIssue && msg.is_resolved
                            ? 'bg-emerald-50/90 text-[#181A20]'
                            : isMine
                            ? 'bg-[#2D68FE] text-white'
                            : 'bg-white text-[#181A20]'
                        }`}
                      >
                        <p className="text-[14.5px] font-bold leading-relaxed whitespace-pre-wrap">
                          {msg.content}
                        </p>

                        {isIssue && activeSlug !== 'customer' && (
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
                              {msg.is_resolved ? '✓ Resolved' : '● Open Issue'}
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
                                  <span>Reopen</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Mark Resolved</span>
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

            <div className="p-4 bg-white border-t-2 border-[#181A20] space-y-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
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
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${activeChannel.name}...`}
                  className="ink-input flex-1 h-12 px-4 text-[14.5px] font-bold text-[#181A20]"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || sending}
                  className="ink-btn-primary h-12 px-5 text-[14.5px] inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <span>Send</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </section>

          {/* RIGHT SIDEBAR: DELIVERY & OPERATOR TABS */}
          <aside className="lg:col-span-3 bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[6px_6px_0px_#181A20] p-4 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between pb-3 mb-4 border-b-2 border-[#181A20] shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#FFB800] text-[#181A20] border-2 border-[#181A20] flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display text-[17px] font-extrabold text-[#181A20] leading-tight">
                    Team Status
                  </h2>
                  <p className="text-[11px] font-semibold text-[#525866]">
                    Shift roster by role
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-900 text-[11px] font-extrabold tabular-nums shrink-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                {activeStaffCount} Active
              </span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-5 pr-0.5">
              {orderedSections.map((section, idx) => {
                const SectionIcon = section.Icon;
                const activeInGroup = section.members.filter(
                  (m) => m.isOnline
                ).length;

                return (
                  <div
                    key={section.key}
                    className={
                      idx > 0
                        ? 'pt-4 border-t-2 border-dashed border-[#181A20]/20'
                        : ''
                    }
                  >
                    <div className="flex items-center justify-between mb-2.5 px-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-6 h-6 rounded-lg border border-[#181A20] flex items-center justify-center ${section.accentBg}`}
                        >
                          <SectionIcon className="w-3.5 h-3.5" />
                        </span>
                        <span className="font-display text-[13px] font-extrabold text-[#181A20]">
                          {section.title}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#F3F4F6] border border-[#181A20]/15 text-[10.5px] font-extrabold text-[#525866] tabular-nums">
                        {activeInGroup}/{section.members.length}
                      </span>
                    </div>

                    {section.members.length === 0 ? (
                      <div className="p-3 rounded-2xl bg-[#F8FAFC] border border-dashed border-[#181A20]/20 text-center text-[11.5px] font-semibold text-[#525866]">
                        {section.emptyText}
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {section.members.map((member) => {
                          const operator = isOperatorRole(member.role);
                          const RoleIcon = operator ? Printer : Truck;
                          const isMe = Number(member.id) === Number(myId);

                          return (
                            <div
                              key={member.id}
                              className={`p-2.5 rounded-2xl flex items-center justify-between gap-2 transition-all ${
                                member.isOnline
                                  ? 'bg-white border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20]'
                                  : 'bg-[#F8FAFC] border border-[#181A20]/15 opacity-60'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <div className="relative shrink-0">
                                  <div
                                    className={`w-8 h-8 rounded-xl flex items-center justify-center border transition-all ${
                                      member.isOnline
                                        ? operator
                                          ? 'bg-[#2D68FE] text-white border-[#181A20]'
                                          : 'bg-[#FFB800] text-[#181A20] border-[#181A20]'
                                        : 'bg-slate-200/80 text-slate-400 border-slate-300 grayscale'
                                    }`}
                                  >
                                    <RoleIcon className="w-3.5 h-3.5" />
                                  </div>

                                  <span
                                    title={
                                      member.isOnline ? 'Active now' : 'Offline'
                                    }
                                    className={`absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-white ${
                                      member.isOnline
                                        ? 'bg-emerald-500'
                                        : 'bg-slate-400'
                                    }`}
                                  />
                                </div>

                                <div className="min-w-0">
                                  <p
                                    className={`text-[12.5px] font-extrabold truncate leading-tight ${
                                      member.isOnline
                                        ? 'text-[#181A20]'
                                        : 'text-[#525866]'
                                    }`}
                                  >
                                    {member.full_name}
                                  </p>
                                  <p className="text-[10.5px] font-bold text-[#525866] mt-0.5 truncate">
                                    {operator ? 'Operator' : 'Courier'}
                                    {isMe ? ' • You' : ''}
                                  </p>
                                </div>
                              </div>

                              <span
                                className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-extrabold shrink-0 ${
                                  member.isOnline
                                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                    : 'bg-slate-200/80 text-slate-500'
                                }`}
                              >
                                {member.isOnline ? 'Active' : 'Offline'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}