import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  X, ChevronLeft, ChevronRight,
  LayoutDashboard, Car, ShieldCheck,
  FileText, Settings, LogOut, Navigation, Building2, Users, Activity, Signal, Phone, CreditCard
} from 'lucide-react';
import { logout } from '../store/authSlice';
import UngLogo from '../assets/logo.svg';

const Sidebar = ({ isMobileOpen, setIsMobileOpen }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const confirmLogout = () => setShowLogoutConfirm(true);
  const cancelLogout = () => setShowLogoutConfirm(false);

  const getInitials = () => {
    if (auth.user?.firstName && auth.user?.lastName) {
      return `${auth.user.firstName[0]}${auth.user.lastName[0]}`.toUpperCase();
    }
    if (auth.user?.fullName) {
      const parts = auth.user.fullName.split(' ');
      return parts.length >= 2 ? `${parts[0][0]}${parts[1][0]}`.toUpperCase() : parts[0][0].toUpperCase();
    }
    return auth.user?.email?.[0].toUpperCase() || 'U';
  };

  // Barrier Vehicle Menyulari
  const menuGroups = [
    {
      label: 'Asosiy', // Hardcoded for boilerplate, use t() if you add to i18n
      items: [
        { label: 'Dashboard', icon: LayoutDashboard, href: '/' },
        //{ label: 'Tashkilotlar', icon: Building2, href: '/tashkilotlar' },
        //{ label: 'Bo\'limlar', icon: Building2, href: '/bolimlar' },
        { label: 'Xodimlar', icon: Users, href: '/xodimlar' },
        { label: 'Xodim SIM kartalari', icon: CreditCard, href: '/sim-cards' },
        { label: 'Mobil operatorlar', icon: Signal, href: '/mobile-operators' },
        { label: 'Telefon raqami turlari', icon: Phone, href: '/phone-number-types' },
        //{ label: 'Shlagbaumlar', icon: Navigation, href: '#' }, // /barriers
      ],
    },
    /*{
      label: 'Boshqaruv',
      items: [
        { label: 'Ruxsatnomalar', icon: ShieldCheck, href: '#' }, // /access-control
        { label: 'Hisobotlar', icon: FileText, href: '#' }, // /reports
        { label: 'Sozlamalar', icon: Settings, href: '#' }, // /settings
      ],
    },*/
  ];

  let globalIdx = 0;

  return (
    <>
      <aside
        className={`
          fixed left-0 top-0 h-screen flex flex-col
          ${isOpen ? 'w-64' : 'w-16'}
          bg-white dark:bg-slate-900 text-gray-900 dark:text-white
          border-r border-gray-200 dark:border-slate-800
          transition-all duration-300 ease-in-out
          z-40
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 md:static md:transform-none
          overflow-hidden
        `}
      >
        {/* Brand Header */}
        <div className={`flex items-center h-16 flex-shrink-0 ${isOpen ? 'justify-between px-4' : 'justify-center px-2'}`}>
          {isOpen && (
            <div className="flex items-center gap-1">
              {/* UNG Flame Logo */}
              <img 
                src={UngLogo} 
                alt="UNG Logo" 
                className="w-8 h-8 flex-shrink-0"
                style={{
                  animation: 'rotateYWithPause 12s infinite'
                }}
              />
              <style>{`
                @keyframes rotateYWithPause {
                  0% { transform: rotateY(0deg); }
                  25% { transform: rotateY(360deg); }
                  100% { transform: rotateY(360deg); }
                }
              `}</style>
              
              {/* Text */}
              <div className="flex flex-col justify-center gap-[2px] shrink-0" style={{ width: "140px" }}>
                <div
                  className="flex justify-between w-full uppercase leading-none"
                  style={{
                    fontSize: "13px",
                    fontWeight: 900,
                    fontFamily: "'Anton', 'Oswald', 'Arial Narrow', 'Impact', sans-serif",
                    color: "rgba(244, 129, 32, 1)",
                  }}
                >
                  {"UZBEKNEFTEGAZ".split("").map((char, i) => (
                    <span key={i}>{char}</span>
                  ))}
                </div>
                <div
                  className="flex justify-between w-full uppercase leading-none"
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 500,
                    color: "#fff",
                    textShadow: "0 0 8px rgba(0,223,243,0.3)",
                  }}
                >
                  {"MOBILE PHONE SYSTEM".split("").map((char, i) => (
                    <span key={i}>{char === " " ? "\u00A0" : char}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="hidden md:flex flex-shrink-0 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors text-gray-400 dark:text-slate-400 hover:text-gray-700 dark:hover:text-white"
          >
            {isOpen ? <ChevronLeft size={17} /> : <ChevronRight size={17} />}
          </button>

          <button
            onClick={() => setIsMobileOpen(false)}
            className="md:hidden flex p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors text-gray-400 dark:text-slate-400 hover:text-gray-700 dark:hover:text-white"
          >
            <X size={17} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden scrollbar-thin" style={{ scrollbarWidth: 'none' }}>
          {menuGroups.map((group) => (
            <div key={group.label} className="mb-2">
              {isOpen && (
                <p className="px-4 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-slate-500 select-none">
                  {group.label}
                </p>
              )}
              {!isOpen && <div className="my-2 mx-3 border-t border-gray-200 dark:border-slate-800" />}
              {group.items.map((item) => {
                const idx = globalIdx++;
                const Icon = item.icon;
                const isActive = item.href !== '#' && location.pathname === item.href;
                return (
                  <a
                    key={idx}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      if (item.href !== '#') {
                        navigate(item.href);
                        setIsMobileOpen(false);
                      }
                    }}
                    title={!isOpen ? item.label : undefined}
                    className={`
                      flex flex-row items-center gap-3 mx-2 px-3 py-2.5 rounded-lg mb-0.5
                      transition-all duration-150 cursor-pointer select-none
                      ${isActive
                        ? 'bg-indigo-600/10 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 border border-indigo-600/30 dark:border-indigo-500/30'
                        : 'text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-slate-100 border border-transparent'
                      }
                      ${!isOpen ? 'justify-center' : ''}
                    `}
                  >
                    <Icon size={18} className="flex-shrink-0" />
                    {isOpen && (
                      <span className="text-sm font-medium whitespace-nowrap">{item.label}</span>
                    )}
                  </a>
                );
              })}
            </div>
          ))}
        </nav>

        {/* User Footer */}
        <div className={`flex-shrink-0 border-t border-gray-200 dark:border-slate-800 ${isOpen ? 'p-3' : 'p-2'}`}>
          {isOpen ? (
             <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-gray-50 dark:bg-slate-800/60 border border-gray-200 dark:border-slate-700/60">
              <div className="w-9 h-9 rounded-lg bg-indigo-600/15 dark:bg-indigo-500/20 border border-indigo-600/25 dark:border-indigo-500/30 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{getInitials()}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 dark:text-slate-100 truncate leading-tight">
                  {auth.user?.fullName || auth.user?.email || 'Admin'}
                </p>
                {auth.roles?.length > 0 && (
                  <span className="inline-block mt-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded bg-indigo-600/10 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 border border-indigo-600/25 dark:border-indigo-500/30 leading-tight">
                    {auth.roles[0]}
                  </span>
                )}
              </div>
              <button
                onClick={confirmLogout}
                className="flex-shrink-0 p-1.5 rounded-lg text-gray-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
               <div className="w-9 h-9 rounded-lg bg-indigo-600/15 dark:bg-indigo-500/20 border border-indigo-600/25 dark:border-indigo-500/30 flex items-center justify-center cursor-default">
                  <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{getInitials()}</span>
               </div>
               <button
                  onClick={confirmLogout}
                  className="p-1.5 rounded-lg text-gray-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                >
                  <LogOut size={15} />
                </button>
            </div>
          )}
        </div>
      </aside>

      {isMobileOpen && (
        <div className="fixed inset-0 bg-black/60 z-30 md:hidden" onClick={() => setIsMobileOpen(false)} />
      )}

      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={cancelLogout} />
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-700 p-6 flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 flex items-center justify-center">
              <LogOut size={24} className="text-red-500 dark:text-red-400" />
            </div>
            <div className="text-center">
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
                Tizimdan chiqish
              </h3>
              <p className="text-sm text-gray-500 dark:text-slate-400">
                Haqiqatan ham tizimdan chiqmoqchimisiz?
              </p>
            </div>
            <div className="flex gap-3 w-full mt-1">
              <button onClick={cancelLogout} className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                {t('cancel')}
              </button>
              <button onClick={handleLogout} className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-red-500 hover:bg-red-600 text-white transition-colors">
                Chiqish
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
