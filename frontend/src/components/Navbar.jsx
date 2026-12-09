import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  FilePlus2,
  PackageCheck,
  Printer,
  Truck,
  Sparkles,
  ChevronDown,
  LogOut,
  Shuffle,
  Check,
  ArrowRight,
  UserCheck,
  History,
  Activity,
  MessageSquare,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import InkDropLogo from './InkDropLogo';

const ACTIVE_WORK_STATUSES = new Set([
  'Pending',
  'Processing',
  'Printing',
  'Out_for_Delivery',
]);

/* -------------------------------------------------------------------------- */
/*  Default Blue Gradient User Silhouette Avatar                              */
/* -------------------------------------------------------------------------- */

function DefaultUserAvatar({ className = 'w-11 h-11' }) {
  const gradId = useRef(`userGrad-${Math.random().toString(36).slice(2, 8)}`).current;

  return (
    <div
      className={`${className} rounded-full bg-white p-0.5 border-2 border-[#181A20] flex items-center justify-center overflow-hidden shrink-0`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
        <defs>
          <linearGradient id={gradId} x1="20" y1="8" x2="82" y2="95" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#63BDFF" />
            <stop offset="55%" stopColor="#3B8BFF" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="30" r="21" fill={`url(#${gradId})`} />
        <path
          d="M12 83C12 67.536 24.536 55 40 55H60C75.464 55 88 67.536 88 83V91C88 93.7614 85.7614 96 83 96H17C14.2386 96 12 93.7614 12 91V83Z"
          fill={`url(#${gradId})`}
        />
      </svg>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  12 Zodiac Avatars + Witty Lighthearted Sarcastic Captions                 */
/* -------------------------------------------------------------------------- */

const ZODIAC_ICONS = [
  {
    id: 'aries',
    ar: 'برج الحمل',
    en: 'Aries',
    symbol: '♈',
    gradient: 'from-[#EF4444] to-[#F97316]',
    caption:
      'مندفع وبتبعت الملف يتطبع قبل ما تراجعه، بس قلبك أبيض وبترجع تعمل أوردر تاني بضحكة.',
  },
  {
    id: 'taurus',
    ar: 'برج الثور',
    en: 'Taurus',
    symbol: '♉',
    gradient: 'from-[#10B981] to-[#047857]',
    caption:
      'لو الورق اتأخر دقيقة واحدة عن ميعاده بتقلب الدنيا، بس أول ما تشوف جودة التغليف بتروق فوراً.',
  },
  {
    id: 'gemini',
    ar: 'برج الجوزاء',
    en: 'Gemini',
    symbol: '♊',
    gradient: 'from-[#F59E0B] to-[#D97706]',
    caption:
      'بتختار الطباعة ألوان، وبعد ثانيتين تغيرها أبيض وأسود، وفي الآخر تطبع الاتنين احتياطي!',
  },
  {
    id: 'cancer',
    ar: 'برج السرطان',
    en: 'Cancer',
    symbol: '♋',
    gradient: 'from-[#06B6D4] to-[#0284C7]',
    caption:
      'بتحافظ على ملازم المحاضرات كأنها ذكريات الطفولة.. ومستحيل ترمي ورقة حتى بعد التخرج.',
  },
  {
    id: 'leo',
    ar: 'برج الأسد',
    en: 'Leo',
    symbol: '♌',
    gradient: 'from-[#F97316] to-[#B45309]',
    caption:
      'لازم غلاف Hardcover فاخر وألوان تشع فخامة، عشان الكل يعرف إن ده بحثك إنت مش أي حد.',
  },
  {
    id: 'virgo',
    ar: 'برج العذراء',
    en: 'Virgo',
    symbol: '♍',
    gradient: 'from-[#14B8A6] to-[#0F766E]',
    caption:
      'بتقيس الهوامش بالمسطرة بالسنتي، ولو دبوس التدبيس مال نص ملي عينك بتلقطه من أول نظرة.',
  },
  {
    id: 'libra',
    ar: 'برج الميزان',
    en: 'Libra',
    symbol: '♎',
    gradient: 'from-[#EC4899] to-[#BE185D]',
    caption:
      'بتقعد نص ساعة محتار بين السلك والـ Thermal، وفي الآخر تسأل صاحبك وتختار عكس رأيه.',
  },
  {
    id: 'scorpio',
    ar: 'برج العقرب',
    en: 'Scorpio',
    symbol: '♏',
    gradient: 'from-[#9F1239] to-[#4C0519]',
    caption:
      'بتطلب الأوردر في صمت تام ومحدش يعرف بتطبع إيه، بس فاهم كل تفصيلة وعينك في وسط راسك.',
  },
  {
    id: 'sagittarius',
    ar: 'برج القوس',
    en: 'Sagittarius',
    symbol: '♐',
    gradient: 'from-[#2D68FE] to-[#3730A3]',
    caption:
      'بتفتكر إن عندك تسليم مشروع قبلها بـ 10 دقايق، وعايز الدليفري يطيرلك بالورق على السريع!',
  },
  {
    id: 'capricorn',
    ar: 'برج الجدي',
    en: 'Capricorn',
    symbol: '♑',
    gradient: 'from-[#334155] to-[#0F172A]',
    caption:
      'منظم حياتك بالثانية، وبتطبع خطة السنة الجاية من دلوقتي عشان مفيش عندك وقت للهزار.',
  },
  {
    id: 'aquarius',
    ar: 'برج الدلو',
    en: 'Aquarius',
    symbol: '♒',
    gradient: 'from-[#0EA5E9] to-[#1D4ED8]',
    caption:
      'دائماً بتختار مقاسات Custom غريبة وأفكار بره الصندوق محدش في الدفعة كلها فكر فيها.',
  },
  {
    id: 'pisces',
    ar: 'برج الحوت',
    en: 'Pisces',
    symbol: '♓',
    gradient: 'from-[#8B5CF6] to-[#5B21B6]',
    caption:
      'بتسرح وإنت بترفع الـ PDF وتنسى عدد النسخ، بس ذوقك في الألوان دايماً بيطلع تحفة فنية.',
  },
];

function ZodiacBadge({ zodiac, size = 'md' }) {
  const dims =
    size === 'lg'
      ? 'w-12 h-12 text-[22px]'
      : size === 'sm'
      ? 'w-10 h-10 text-[18px]'
      : 'w-11 h-11 text-[20px]';

  return (
    <div
      className={`${dims} rounded-full bg-gradient-to-br ${zodiac.gradient} text-white flex flex-col items-center justify-center border-2 border-[#181A20] shrink-0 relative overflow-hidden`}
    >
      <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white/15 pointer-events-none" />
      <span className="leading-none font-bold drop-shadow-2xs">
        {zodiac.symbol}
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Main Navbar Component (Ink & CMYK Brush Studio Style)                     */
/* -------------------------------------------------------------------------- */

export default function Navbar() {
  const auth = useAuth();
  const user = auth?.user;
  const location = useLocation();
  const navigate = useNavigate();

  const dropdownRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [selectedZodiacId, setSelectedZodiacId] = useState('');
  const [workBadgeCount, setWorkBadgeCount] = useState(0);

  const myId = user?.user_id ?? user?.id;
  const isStaff =
    user?.role === 'Operator' || user?.role === 'Delivery_Agent';

  const storageKey = user
    ? `inkdrop_avatar_${user.user_id || user.id || user.email || 'user'}`
    : 'inkdrop_avatar_guest';

  useEffect(() => {
    const saved = localStorage.getItem(storageKey) || '';
    setSelectedZodiacId(saved);
  }, [storageKey]);

  const syncStaffStatusAndBadge = useCallback(async () => {
    if (!isStaff || !myId) {
      setWorkBadgeCount(0);
      return;
    }

    try {
      const [ordersRes] = await Promise.all([
        api.get('/orders/'),
        api.get('/chat/staff/', { params: { user_id: myId } }),
      ]);
      const list = Array.isArray(ordersRes.data) ? ordersRes.data : [];
      const activeCount = list.filter((o) =>
        ACTIVE_WORK_STATUSES.has(o.order_status)
      ).length;
      setWorkBadgeCount(activeCount);
    } catch {
      // Silent retry on next poll
    }
  }, [isStaff, myId]);

  useEffect(() => {
    syncStaffStatusAndBadge();
    if (!isStaff || !myId) return undefined;

    const timer = setInterval(syncStaffStatusAndBadge, 3000);
    return () => clearInterval(timer);
  }, [syncStaffStatusAndBadge, isStaff, myId]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
        setShowIconPicker(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setShowIconPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const closeMenu = () => {
    setMenuOpen(false);
    setShowIconPicker(false);
  };

  const handleSelectZodiac = (id) => {
    setSelectedZodiacId(id);
    if (id) {
      localStorage.setItem(storageKey, id);
    } else {
      localStorage.removeItem(storageKey);
    }
  };

  const handlePickRandomZodiac = () => {
    const pool = ZODIAC_ICONS.filter((z) => z.id !== selectedZodiacId);
    const random = pool[Math.floor(Math.random() * pool.length)];
    if (random) handleSelectZodiac(random.id);
  };

  const handleLogout = () => {
    closeMenu();
    setWorkBadgeCount(0);
    if (typeof auth?.logoutUser === 'function') {
      auth.logoutUser();
    } else if (typeof auth?.logout === 'function') {
      auth.logout();
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;
  const currentZodiac =
    ZODIAC_ICONS.find((z) => z.id === selectedZodiacId) || null;

  const navTabs = [
    ...(isStaff
      ? [
          { to: '/', label: 'My Activity', Icon: Activity, isAnchor: false, badge: 0 },
          { to: '/staff/chat', label: 'Team Chat', Icon: MessageSquare, isAnchor: false, badge: 0 },
        ]
      : [{ to: '/', label: 'Home', Icon: Home, isAnchor: false, badge: 0 }]),
    ...(!user
      ? [
          { to: '/#showcase', label: 'Studio', Icon: Sparkles, isAnchor: true, badge: 0 },
          { to: '/#pricing', label: 'Pricing', Icon: PackageCheck, isAnchor: true, badge: 0 },
        ]
      : []),
    ...(user?.role === 'Customer'
      ? [
          {
            to: '/customer/new-order',
            label: 'New Print Order',
            Icon: FilePlus2,
            isAnchor: false,
            badge: 0,
          },
        ]
      : []),
    ...(user?.role === 'Operator'
      ? [
          {
            to: '/operator',
            label: 'Print Queue',
            Icon: Printer,
            isAnchor: false,
            badge: workBadgeCount,
          },
        ]
      : []),
    ...(user?.role === 'Delivery_Agent'
      ? [
          {
            to: '/delivery',
            label: 'Delivery Route',
            Icon: Truck,
            isAnchor: false,
            badge: workBadgeCount,
          },
        ]
      : []),
  ];

  const ordersDestination =
    user?.role === 'Operator'
      ? '/operator'
      : user?.role === 'Delivery_Agent'
      ? '/delivery'
      : '/customer/orders';

  const ordersMenuLabel =
    user?.role === 'Operator'
      ? 'Print Queue'
      : user?.role === 'Delivery_Agent'
      ? 'Delivery Route'
      : 'My Orders';

  return (
    <>
      <style>{`
        @keyframes profileDropdownPop {
          0% { opacity: 0; transform: translateY(-8px) scale(0.97); }
          100% { opacity: 1; transform: translateY(0px) scale(1); }
        }
        @keyframes captionSlideIn {
          0% { opacity: 0; transform: translateY(4px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <header className="sticky top-0 z-50 w-full bg-[#F3F4F6]/95 backdrop-blur-xl border-b-[2.5px] border-[#181A20]">
        <div className="w-full max-w-[1520px] mx-auto px-4 sm:px-8 lg:px-10 h-[92px] flex items-center justify-between gap-4">
          {/* Left: Crafted Animated Brand Logo + Ink-Outlined Navigation Tabs */}
          <div className="flex items-center gap-6 lg:gap-10">
            <Link to="/" aria-label="InkDrop Home">
              <InkDropLogo size="md" />
            </Link>

            <nav
              aria-label="Primary Navigation"
              className="relative hidden md:flex items-center gap-2 p-1.5 rounded-2xl bg-white border-2 border-[#181A20] shadow-[4px_4px_0px_#181A20]"
            >
              {/* Decorative CMYK Ink Splatters on Nav Bar Corner */}
              <span
                aria-hidden="true"
                className="absolute -top-2 -right-2 w-3.5 h-3.5 rounded-full bg-[#EC4899] border border-[#181A20] pointer-events-none"
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-1.5 -left-1.5 w-2.5 h-2.5 rounded-full bg-[#FFB800] border border-[#181A20] pointer-events-none"
              />

              {navTabs.map((tab) => {
                const TabIcon = tab.Icon;
                const active = !tab.isAnchor && isActive(tab.to);
                const sharedClass = `group relative inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-[16px] font-extrabold tracking-[-0.01em] transition-all duration-200 ${
                  active
                    ? 'bg-[#2D68FE] text-white border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20]'
                    : 'text-[#181A20] hover:bg-[#FFB800]/20 border-2 border-transparent'
                }`;

                if (tab.isAnchor) {
                  return (
                    <a key={tab.to} href={tab.to} className={sharedClass}>
                      <TabIcon className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
                      <span>{tab.label}</span>
                    </a>
                  );
                }

                return (
                  <Link key={tab.to} to={tab.to} className={sharedClass}>
                    <TabIcon
                      className={`w-5 h-5 transition-transform duration-300 ${
                        active
                          ? 'text-white scale-105'
                          : 'text-[#181A20] group-hover:text-[#2D68FE] group-hover:scale-110'
                      }`}
                    />
                    <span>{tab.label}</span>
                    {tab.badge > 0 && (
                      <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-[#FFB800] text-[#181A20] border-[1.5px] border-[#181A20] shadow-[1.5px_1.5px_0px_#181A20] text-[12px] font-black leading-none tabular-nums">
                        +{tab.badge}
                      </span>
                    )}
                    {active && !tab.badge && (
                      <span className="w-2 h-2 rounded-full bg-[#FFB800] border border-[#181A20]" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Ink-Styled Auth Buttons OR Interactive User Avatar Dropdown */}
          {!user ? (
            <div className="flex items-center gap-3.5 sm:gap-4">
              <Link
                to="/login"
                className={`px-5 py-2.5 rounded-xl border-2 border-[#181A20] text-[16px] font-extrabold shadow-[4px_4px_0px_#181A20] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#181A20] transition-all ${
                  isActive('/login')
                    ? 'bg-[#FFB800] text-[#181A20]'
                    : 'bg-white text-[#181A20] hover:bg-[#FFB800]/20'
                }`}
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="relative px-6 py-2.5 rounded-xl bg-[#2D68FE] hover:bg-[#1E56E8] text-white text-[16px] font-extrabold border-2 border-[#181A20] shadow-[4px_4px_0px_#181A20] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#181A20] transition-all"
              >
                <span>Sign up</span>
                <span
                  aria-hidden="true"
                  className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full bg-[#06B6D4] border border-[#181A20]"
                />
              </Link>
            </div>
          ) : (
            <div ref={dropdownRef} className="relative">
              {/* Profile Trigger Pill */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen((prev) => {
                    const next = !prev;
                    if (!next) setShowIconPicker(false);
                    return next;
                  });
                }}
                aria-expanded={menuOpen}
                className={`relative inline-flex items-center gap-3 pl-1.5 pr-4 py-1.5 rounded-full bg-white border-2 border-[#181A20] transition-all duration-200 cursor-pointer ${
                  menuOpen
                    ? 'translate-x-[1px] translate-y-[1px] shadow-[2px_2px_0px_#2D68FE] ring-4 ring-[#2D68FE]/15'
                    : 'shadow-[4px_4px_0px_#181A20] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#181A20]'
                }`}
              >
                {/* CMYK Accent Dots on Profile Trigger */}
                <span
                  aria-hidden="true"
                  className="absolute -top-1.5 right-4 w-3 h-3 rounded-full bg-[#2D68FE] border border-[#181A20] pointer-events-none"
                />
                <span
                  aria-hidden="true"
                  className="absolute -top-2.5 right-8 w-2 h-2 rounded-full bg-[#FFB800] pointer-events-none"
                />

                {currentZodiac ? (
                  <ZodiacBadge zodiac={currentZodiac} size="md" />
                ) : (
                  <DefaultUserAvatar className="w-11 h-11" />
                )}

                <div className="hidden sm:block text-left leading-tight">
                  <span className="block text-[15px] font-extrabold text-[#181A20]">
                    {user.full_name}
                  </span>
                  <span className="block text-[12px] font-extrabold text-[#2D68FE] mt-0.5">
                    {currentZodiac
                      ? `${currentZodiac.ar} • ${currentZodiac.en}`
                      : user.role === 'Delivery_Agent'
                      ? 'Delivery Agent'
                      : user.role}
                  </span>
                </div>

                <ChevronDown
                  className={`w-5 h-5 text-[#181A20] transition-transform duration-300 ${
                    menuOpen ? 'rotate-180 text-[#2D68FE]' : ''
                  }`}
                />
              </button>

              {/* Compact Viewport-Safe Popover Menu */}
              {menuOpen && (
                <div
                  style={{
                    animation:
                      'profileDropdownPop 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  className="absolute right-0 mt-2.5 w-[320px] sm:w-[355px] max-h-[calc(100vh-108px)] flex flex-col rounded-3xl bg-white border-[2.5px] border-[#181A20] shadow-[8px_8px_0px_#181A20] overflow-hidden z-50"
                >
                  {/* 1. Compact Profile Top Summary (Pinned Top) */}
                  <div className="relative px-4 py-3.5 bg-[#F8FAFC] border-b-2 border-[#181A20] shrink-0">
                    {/* CMYK Decorative Dots */}
                    <div className="absolute top-3 right-3.5 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#2D68FE]" />
                      <span className="w-2 h-2 rounded-full bg-[#EC4899]" />
                      <span className="w-2 h-2 rounded-full bg-[#FFB800]" />
                      <span className="w-2 h-2 rounded-full bg-[#06B6D4]" />
                    </div>

                    <div className="flex items-center gap-3 pr-12">
                      {currentZodiac ? (
                        <ZodiacBadge zodiac={currentZodiac} size="lg" />
                      ) : (
                        <DefaultUserAvatar className="w-12 h-12" />
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="font-display font-extrabold text-[17px] text-[#181A20] truncate leading-tight">
                          {user.full_name}
                        </p>
                        <p className="text-[12.5px] font-bold text-[#525866] truncate mt-0.5">
                          {user.email || user.role}
                        </p>
                        <span className="mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#181A20] text-[11.5px] font-extrabold text-[#2D68FE]">
                          {currentZodiac ? (
                            <>
                              <span>{currentZodiac.symbol}</span>
                              <span>{currentZodiac.ar}</span>
                            </>
                          ) : (
                            <span>
                              {user.role === 'Delivery_Agent'
                                ? 'Delivery Agent'
                                : user.role}
                            </span>
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Compact Zodiac Caption Strip (Only if a zodiac is active) */}
                    {currentZodiac && (
                      <div
                        key={currentZodiac.id}
                        dir="rtl"
                        style={{ animation: 'captionSlideIn 0.2s ease-out' }}
                        className="mt-2.5 px-3 py-2 rounded-xl bg-white border border-[#181A20] shadow-[2px_2px_0px_#2D68FE] text-right"
                      >
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <span className="text-[12px] font-extrabold text-[#2D68FE]">
                            {currentZodiac.symbol} {currentZodiac.ar}
                          </span>
                          <button
                            type="button"
                            onClick={handlePickRandomZodiac}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F3F4F6] hover:bg-[#FFB800]/30 text-[11px] font-extrabold text-[#181A20] cursor-pointer transition-colors"
                          >
                            <Shuffle className="w-3 h-3" />
                            <span>عشوائي</span>
                          </button>
                        </div>
                        <p className="text-[12.5px] font-bold text-[#181A20] leading-snug">
                          “{currentZodiac.caption}”
                        </p>
                      </div>
                    )}
                  </div>

                  {/* 2. Scrollable Middle Navigation Rows */}
                  <div className="p-2.5 space-y-1.5 overflow-y-auto flex-1">
                    {isStaff && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            closeMenu();
                            navigate('/');
                          }}
                          className="w-full px-3 py-2.5 rounded-xl bg-white hover:bg-pink-50 border border-[#181A20]/15 hover:border-[#181A20] text-[#181A20] flex items-center justify-between transition-all cursor-pointer group"
                        >
                          <span className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-lg bg-[#EC4899] text-white border border-[#181A20] flex items-center justify-center shrink-0">
                              <Activity className="w-4 h-4" />
                            </span>
                            <span className="text-left">
                              <span className="block text-[14px] font-extrabold leading-tight">
                                My Activity &amp; Profile
                              </span>
                              <span className="block text-[11.5px] font-semibold text-[#525866]">
                                Shift hours &amp; performance
                              </span>
                            </span>
                          </span>
                          <ArrowRight className="w-4 h-4 text-[#525866] group-hover:translate-x-0.5 group-hover:text-[#EC4899] transition-all" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            closeMenu();
                            navigate('/staff/chat');
                          }}
                          className="w-full px-3 py-2.5 rounded-xl bg-white hover:bg-[#EEF3FF] border border-[#181A20]/15 hover:border-[#181A20] text-[#181A20] flex items-center justify-between transition-all cursor-pointer group"
                        >
                          <span className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-lg bg-[#06B6D4] text-white border border-[#181A20] flex items-center justify-center shrink-0">
                              <MessageSquare className="w-4 h-4" />
                            </span>
                            <span className="text-left">
                              <span className="block text-[14px] font-extrabold leading-tight">
                                Team Chat Channels
                              </span>
                              <span className="block text-[11.5px] font-semibold text-[#525866]">
                                Attendance, issues &amp; staff room
                              </span>
                            </span>
                          </span>
                          <ArrowRight className="w-4 h-4 text-[#525866] group-hover:translate-x-0.5 group-hover:text-[#06B6D4] transition-all" />
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        closeMenu();
                        navigate(ordersDestination);
                      }}
                      className="w-full px-3 py-2.5 rounded-xl bg-white hover:bg-[#EEF3FF] border border-[#181A20]/15 hover:border-[#181A20] text-[#181A20] flex items-center justify-between transition-all cursor-pointer group"
                    >
                      <span className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-[#2D68FE] text-white border border-[#181A20] flex items-center justify-center shrink-0">
                          {user?.role === 'Delivery_Agent' ? (
                            <Truck className="w-4 h-4" />
                          ) : (
                            <PackageCheck className="w-4 h-4" />
                          )}
                        </span>
                        <span className="text-[14px] font-extrabold flex items-center gap-2">
                          <span>{ordersMenuLabel}</span>
                          {isStaff && workBadgeCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FFB800] text-[#181A20] border border-[#181A20] text-[11px] font-black leading-none">
                              +{workBadgeCount}
                            </span>
                          )}
                        </span>
                      </span>
                      <ArrowRight className="w-4 h-4 text-[#525866] group-hover:translate-x-0.5 group-hover:text-[#2D68FE] transition-all" />
                    </button>

                    {user?.role === 'Operator' && (
                      <button
                        type="button"
                        onClick={() => {
                          closeMenu();
                          navigate('/operator/history');
                        }}
                        className="w-full px-3 py-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-[#181A20]/15 hover:border-[#181A20] text-[#181A20] flex items-center justify-between transition-all cursor-pointer group"
                      >
                        <span className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-lg bg-emerald-500 text-white border border-[#181A20] flex items-center justify-center shrink-0">
                            <History className="w-4 h-4" />
                          </span>
                          <span className="text-[14px] font-extrabold">
                            Orders History
                          </span>
                        </span>
                        <ArrowRight className="w-4 h-4 text-[#525866] group-hover:translate-x-0.5 group-hover:text-emerald-600 transition-all" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowIconPicker((prev) => !prev)}
                      className={`w-full px-3 py-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                        showIconPicker
                          ? 'bg-[#FFB800]/25 border-[#181A20] text-[#181A20]'
                          : 'bg-white hover:bg-[#F3F4F6] border-[#181A20]/15 hover:border-[#181A20] text-[#181A20]'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-[#FFB800] text-[#181A20] border border-[#181A20] flex items-center justify-center shrink-0">
                          <Sparkles className="w-4 h-4" />
                        </span>
                        <span className="text-[14px] font-extrabold">
                          Change Icon
                        </span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#181A20] transition-transform duration-300 ${
                          showIconPicker ? 'rotate-180 text-[#2D68FE]' : ''
                        }`}
                      />
                    </button>

                    {showIconPicker && (
                      <div className="p-2.5 rounded-2xl bg-[#F3F4F6] border-2 border-[#181A20] space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleSelectZodiac('')}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#181A20] text-[12px] font-extrabold transition-colors cursor-pointer ${
                              !selectedZodiacId
                                ? 'bg-[#2D68FE] text-white'
                                : 'bg-white text-[#181A20] hover:bg-[#FFB800]/20'
                            }`}
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Default</span>
                          </button>

                          <button
                            type="button"
                            onClick={handlePickRandomZodiac}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EC4899] text-white border border-[#181A20] text-[12px] font-extrabold transition-transform active:scale-95 cursor-pointer"
                          >
                            <Shuffle className="w-3 h-3" />
                            <span>Random</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5 max-h-[190px] overflow-y-auto pr-0.5">
                          {ZODIAC_ICONS.map((zodiac) => {
                            const active = selectedZodiacId === zodiac.id;
                            return (
                              <button
                                key={zodiac.id}
                                type="button"
                                onClick={() => handleSelectZodiac(zodiac.id)}
                                className={`relative p-2 rounded-xl border-2 flex flex-col items-center gap-1 text-center transition-all cursor-pointer ${
                                  active
                                    ? 'bg-white border-[#181A20] shadow-[2px_2px_0px_#2D68FE]'
                                    : 'bg-white/85 border-[#181A20]/20 hover:border-[#181A20] hover:bg-white'
                                }`}
                              >
                                {active && (
                                  <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-[#2D68FE] text-white border border-[#181A20] flex items-center justify-center">
                                    <Check className="w-2 h-2 stroke-[3]" />
                                  </span>
                                )}
                                <ZodiacBadge zodiac={zodiac} size="sm" />
                                <span className="text-[12px] font-extrabold text-[#181A20] leading-tight">
                                  {zodiac.ar.replace('برج ', '')}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 3. Always-Visible Sticky Sign Out Footer */}
                  <div className="p-2.5 border-t-2 border-[#181A20] bg-[#F8FAFC] shrink-0">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-red-50 text-red-600 border-2 border-[#181A20] shadow-[3px_3px_0px_#181A20] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none text-[14.5px] font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Ink-Styled Tabs Bar */}
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden px-4 pb-3 flex items-center gap-2 overflow-x-auto"
        >
          {navTabs.map((tab) => {
            const TabIcon = tab.Icon;
            const active = !tab.isAnchor && isActive(tab.to);
            const mobileClass = `inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-[#181A20] text-[15px] font-extrabold whitespace-nowrap transition-all ${
              active
                ? 'bg-[#2D68FE] text-white shadow-[3px_3px_0px_#181A20]'
                : 'bg-white text-[#181A20]'
            }`;

            if (tab.isAnchor) {
              return (
                <a key={tab.to} href={tab.to} className={mobileClass}>
                  <TabIcon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </a>
              );
            }

            return (
              <Link key={tab.to} to={tab.to} className={mobileClass}>
                <TabIcon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.badge > 0 && (
                  <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-full bg-[#FFB800] text-[#181A20] border border-[#181A20] text-[11px] font-black leading-none">
                    +{tab.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </header>
    </>
  );
}