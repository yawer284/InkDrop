import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Truck,
  Send,
  KeyRound,
  ChevronDown,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

export default function CustomerOrderChatWidget() {
  const { user } = useAuth() || {};
  const myId = user?.user_id ?? user?.id;
  const isCustomer = user?.role === 'Customer';

  const [activeOrder, setActiveOrder] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [minimized, setMinimized] = useState(false);
  const [sending, setSending] = useState(false);

  const endRef = useRef(null);
  const prevCountRef = useRef(0);

  const fetchOrderChat = useCallback(async () => {
    if (!isCustomer || !myId) {
      setActiveOrder(null);
      return;
    }
    try {
      const res = await api.get('/chat/order-chat/', {
        params: { user_id: myId },
      });
      const order = res.data?.active_order || null;
      const list = Array.isArray(res.data?.messages) ? res.data.messages : [];

      setActiveOrder(order);
      setMessages(list);

      if (list.length > prevCountRef.current) {
        setTimeout(() => {
          endRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      }
      prevCountRef.current = list.length;
    } catch {
      // Silent retry
    }
  }, [isCustomer, myId]);

  useEffect(() => {
    fetchOrderChat();
    if (!isCustomer || !myId) return undefined;
    const timer = setInterval(fetchOrderChat, 2500);
    return () => clearInterval(timer);
  }, [fetchOrderChat, isCustomer, myId]);

  if (!isCustomer || !activeOrder) return null;

  const sendMessage = async (text, isPin = false) => {
    const clean = String(text || '').trim();
    if (!clean || sending) return;

    setSending(true);
    try {
      const res = await api.post('/chat/order-chat/', {
        user_id: myId,
        content: clean,
        is_pin: isPin,
      });
      setMessages((prev) => [...prev, res.data]);
      setDraft('');
      setTimeout(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 50);
    } finally {
      setSending(false);
    }
  };

  if (minimized) {
    return (
      <button
        type="button"
        onClick={() => setMinimized(false)}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#181A20] text-white border-[2.5px] border-[#181A20] shadow-[5px_5px_0px_#2D68FE] hover:translate-y-[-2px] transition-all cursor-pointer"
      >
        <div className="relative">
          <div className="w-9 h-9 rounded-xl bg-[#FFB800] text-[#181A20] flex items-center justify-center">
            <Truck className="w-4 h-4" />
          </div>
          <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#181A20]" />
        </div>
        <div className="text-left">
          <p className="text-[12.5px] font-extrabold leading-tight">
            Chat with Courier
          </p>
          <p className="text-[11px] font-semibold text-white/75">
            Order #{activeOrder.order_id} • {activeOrder.delivery_agent_name}
          </p>
        </div>
        <MessageCircle className="w-4 h-4 text-[#FFB800] ml-1" />
      </button>
    );
  }

  return (
    <div
      dir="ltr"
      className="fixed bottom-5 right-5 z-50 w-[355px] max-w-[calc(100vw-2rem)] bg-white rounded-3xl border-[2.5px] border-[#181A20] shadow-[6px_6px_0px_#181A20] overflow-hidden flex flex-col"
    >
      {/* Top Header */}
      <div className="px-4 py-3 bg-[#181A20] text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative shrink-0">
            <div className="w-9 h-9 rounded-xl bg-[#FFB800] text-[#181A20] flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#181A20]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-[13.5px] font-extrabold truncate">
                {activeOrder.delivery_agent_name}
              </p>
              <span className="px-1.5 py-0.5 rounded-md bg-white/15 text-[10px] font-bold">
                #{activeOrder.order_id}
              </span>
            </div>
            <p className="text-[11px] font-semibold text-emerald-300">
              Assigned Courier • Live Handoff
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMinimized(true)}
          title="Minimize chat"
          className="p-1.5 rounded-xl hover:bg-white/15 text-white/80 hover:text-white cursor-pointer transition-colors"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {/* 1-Click Delivery PIN Banner */}
      {activeOrder.delivery_pin && (
        <div className="px-3.5 py-2.5 bg-[#FFFBEB] border-b-2 border-[#181A20] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <KeyRound className="w-4 h-4 text-[#D97706] shrink-0" />
            <div className="min-w-0">
              <p className="text-[10.5px] font-bold text-[#92400E] uppercase tracking-wide">
                Delivery PIN
              </p>
              <p className="font-mono text-[15px] font-black text-[#181A20] tracking-widest">
                {activeOrder.delivery_pin}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={sending}
            onClick={() =>
              sendMessage(
                `🔐 Delivery PIN: ${activeOrder.delivery_pin}`,
                true
              )
            }
            className="px-3 py-1.5 rounded-xl bg-[#FFB800] hover:bg-[#f5b000] text-[#181A20] border-2 border-[#181A20] shadow-[2px_2px_0px_#181A20] text-[11.5px] font-extrabold cursor-pointer transition-transform active:translate-y-[1px] shrink-0"
          >
            Send PIN
          </button>
        </div>
      )}

      {/* Messages Area */}
      <div className="h-[225px] overflow-y-auto p-3.5 space-y-2.5 bg-[#F8FAFC]">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-3">
            <div className="w-10 h-10 rounded-xl bg-white border-2 border-[#181A20] flex items-center justify-center mb-2">
              <Sparkles className="w-4 h-4 text-[#2D68FE]" />
            </div>
            <p className="text-[12.5px] font-extrabold text-[#181A20]">
              Your courier is assigned!
            </p>
            <p className="text-[11px] font-semibold text-[#525866] mt-0.5">
              Message {activeOrder.delivery_agent_name} or tap{' '}
              <span className="font-extrabold text-[#181A20]">Send PIN</span> at
              delivery.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = Number(msg.sender_id) === Number(myId);
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isMine ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[82%] px-3 py-2 rounded-2xl border-2 border-[#181A20] text-[12.5px] font-bold leading-snug ${
                    msg.is_pin
                      ? 'bg-[#FFB800] text-[#181A20] shadow-[2px_2px_0px_#181A20]'
                      : isMine
                      ? 'bg-[#2D68FE] text-white'
                      : 'bg-white text-[#181A20]'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
                <span className="text-[9.5px] font-semibold text-[#525866] mt-0.5 px-1">
                  {formatTime(msg.created_at)}
                </span>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      {/* Input Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(draft, false);
        }}
        className="p-2.5 bg-white border-t-2 border-[#181A20] flex items-center gap-2"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Message your courier..."
          className="flex-1 h-10 px-3 rounded-xl bg-[#F3F4F6] border-2 border-[#181A20]/20 focus:border-[#181A20] focus:outline-none text-[12.5px] font-bold text-[#181A20]"
        />
        <button
          type="submit"
          disabled={!draft.trim() || sending}
          className="w-10 h-10 rounded-xl bg-[#2D68FE] text-white border-2 border-[#181A20] flex items-center justify-center cursor-pointer disabled:opacity-50 shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}