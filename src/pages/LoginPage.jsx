import { useState, useRef, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { login } from '../store/authSlice';
import { useTheme } from '../hooks/useTheme';
import { authService } from '../services/authService';
import toast from 'react-hot-toast';
import {
  Sun, Moon, Car, User, Lock,
  Globe, ChevronDown, AlertCircle, Eye, EyeOff,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import UngLogo from '../assets/logo.svg';

const LoginPage = () => {
  const { i18n } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { mode, toggleTheme } = useTheme();

  const [error, setError]               = useState('');
  const [loading, setLoading]           = useState(false);
  const [langOpen, setLangOpen]         = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const langRef = useRef(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    mode: 'onBlur',
    defaultValues: {
      username: localStorage.getItem('bv_savedUsername') || '',
      password: '',
      remember: localStorage.getItem('bv_rememberMe') === 'true',
    },
  });

  // Lang dropdown tashqarisiga bosganda yopiladi
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const languages = [
    { code: 'en',          label: 'English' },
    { code: 'ru',          label: 'Русский' },
    { code: 'uz',          label: "O'zbekcha" },
    { code: 'uz-Cyrillic', label: 'Ўзбекча' },
  ];

  const currentLang = languages.find((l) => l.code === i18n.language) || languages[0];

  // ── Form submit ─────────────────────────────────────────
  const onSubmit = async (data) => {
    setError('');
    setLoading(true);
    try {
      // POST http://192.168.95.95:1111/api/v.1/auth-payload
      // Body: { username, password }
      const response = await authService.login(data.username, data.password);

      // Server to'g'ridan-to'g'ri user+token ob'ektini qaytaradi
      if (response && response.token) {
        if (data.remember) {
          localStorage.setItem('bv_rememberMe', 'true');
          localStorage.setItem('bv_savedUsername', data.username);
        } else {
          localStorage.removeItem('bv_rememberMe');
          localStorage.removeItem('bv_savedUsername');
        }

        dispatch(login(response));
        toast.success("Tizimga muvaffaqiyatli kirdingiz!");
        navigate('/');
      } else {
        setError("Login yoki parol noto'g'ri");
      }
    } catch (err) {
      console.error('[Login] Error:', err);
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : null) ||
        "Login yoki parol noto'g'ri";
      setError(typeof msg === 'string' ? msg : "Server bilan bog'lanishda xatolik");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle grid background */}
      <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05]"
        style={{ backgroundImage: 'radial-gradient(circle, #6366f1 1px, transparent 1px)', backgroundSize: '32px 32px' }}
      />

      {/* Top-right controls */}
      <div className="fixed top-6 right-6 flex gap-3 z-10">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          title={mode === 'light' ? 'Dark mode' : 'Light mode'}
          className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 shadow-sm hover:shadow transition-all text-gray-600 dark:text-slate-300"
        >
          {mode === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* Language selector */}
        <div ref={langRef} className="relative">
          <button
            onClick={() => setLangOpen(!langOpen)}
            className="px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 shadow-sm hover:shadow flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-slate-300 transition-all"
          >
            <Globe size={16} />
            <span>{currentLang.code.split('-')[0].toUpperCase()}</span>
            <ChevronDown size={14} className={`transition-transform ${langOpen ? 'rotate-180' : ''}`} />
          </button>
          {langOpen && (
            <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-lg overflow-hidden z-50">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => { i18n.changeLanguage(lang.code); localStorage.setItem('language', lang.code); setLangOpen(false); }}
                  className={`w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-gray-50 dark:hover:bg-slate-800
                    ${lang.code === i18n.language
                      ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-semibold'
                      : 'text-gray-700 dark:text-slate-300'}`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Login Card */}
      <div className="w-full max-w-md relative z-0">

        {/* Logo + Title */}
        <div className="text-center mb-8">
          {/* Logo block */}
          <div className="flex flex-col items-center w-full mb-6" style={{ perspective: "400px" }}>
            <div
              style={{
                animation: "flipLogo 12s linear infinite",
                transformStyle: "preserve-3d",
              }}
            >
              <img
                src={UngLogo}
                alt="Uzbekneftegaz"
                className="object-contain mb-3"
                style={{ width: "60px", height: "auto", backfaceVisibility: "visible" }}
              />
            </div>
            {/* Text Container */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
              {/* UZBEKNEFTEGAZ */}
              <div
                style={{
                  fontSize: "16px",
                  fontWeight: 900,
                  letterSpacing: "0.0em",
                  textTransform: "uppercase",
                  color: "rgba(244, 129, 32, 1)",
                  fontFamily: "'Anton', 'Oswald', 'Arial Narrow', 'Impact', sans-serif",
                  textAlign: "center",
                  display: "flex",
                  justifyContent: "space-between",
                  width: "180px",
                }}
              >
                {"UZBEKNEFTEGAZ".split("").map((char, i) => (
                  <span key={i}>{char}</span>
                ))}
              </div>
              {/* SIM Card System */}
              <div
                style={{
                  fontSize: "15px",
                  fontWeight: 400,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: '#fff',
                  fontFamily: "'Bai Jamjuree', sans-serif",
                  textAlign: "center",
                  display: "flex",
                  justifyContent: "space-between",
                  width: "180px",
                }}
              >
                {"MOBILE PHONE SYSTEM".split("").map((char, i) => (
                  <span key={i}>{char === " " ? "\u00A0" : char}</span>
                ))}
              </div>
            </div>
          </div>
          <style>{`
            @keyframes flipLogo {
              0% { transform: rotateY(0deg); }
              25% { transform: rotateY(360deg); }
              100% { transform: rotateY(360deg); }
            }
          `}</style>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-xl">
          <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-5">

            {/* Error banner */}
            {error && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-xl text-sm flex items-start gap-2">
                <AlertCircle size={17} className="flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Login
              </label>
              <div className="relative">
                <User size={17} className="absolute left-3.5 top-3 text-gray-400 dark:text-slate-500 pointer-events-none" />
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  placeholder="admin"
                  {...register('username', { required: 'Foydalanuvchi nomini kiriting' })}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border outline-none text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 transition-colors
                    ${errors.username
                      ? 'border-red-400 dark:border-red-500 focus:border-red-500'
                      : 'border-gray-300 dark:border-slate-700 focus:border-indigo-500 dark:focus:border-indigo-500'}`}
                />
              </div>
              {errors.username && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.username.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Parol
              </label>
              <div className="relative">
                <Lock size={17} className="absolute left-3.5 top-3 text-gray-400 dark:text-slate-500 pointer-events-none" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...register('password', { required: 'Parolni kiriting' })}
                  className={`w-full pl-10 pr-11 py-2.5 rounded-xl bg-white dark:bg-slate-800 border outline-none text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 transition-colors
                    ${errors.password
                      ? 'border-red-400 dark:border-red-500 focus:border-red-500'
                      : 'border-gray-300 dark:border-slate-700 focus:border-indigo-500 dark:focus:border-indigo-500'}`}
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.password.message}
                </p>
              )}
            </div>



            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-semibold text-sm bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-md shadow-indigo-600/20"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Kirish...
                </span>
              ) : (
                'Tizimga kirish'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
