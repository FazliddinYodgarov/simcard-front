import { memo, useEffect, useState } from 'react';
import { Phone, Plus, Search, RefreshCw } from 'lucide-react';

/**
 * Sarlavha + qidiruv + "Qo'shish" tugmasi.
 * Qidiruv qiymati lokal saqlanadi va debounce qilinadi — har bir harf bosilganda
 * faqat shu toolbar re-render bo'ladi, jadval emas.
 */
function PhoneTypeToolbar({ onAdd, onSearchChange, onRefresh, isFetching }) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const t = setTimeout(() => onSearchChange(query.trim()), 350);
    return () => clearTimeout(t);
  }, [query, onSearchChange]);

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/10 dark:bg-indigo-600/20 flex items-center justify-center">
            <Phone size={20} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white leading-tight">
              Telefon raqami turlari
            </h1>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Raqam turlari ro'yxati va boshqaruvi
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onRefresh}
            title="Yangilash"
            className="flex items-center justify-center w-11 h-11 rounded-xl text-gray-500 dark:text-slate-400 border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
          >
            <RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={onAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-md shadow-indigo-600/20"
          >
            <Plus size={16} />
            Qo'shish
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="mb-4 max-w-sm relative">
        <Search size={15} className="absolute left-3.5 top-3 text-gray-400 dark:text-slate-500 pointer-events-none" />
        <input
          type="text"
          placeholder="Tur nomi bo'yicha qidirish..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 outline-none focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors"
        />
      </div>
    </>
  );
}

export default memo(PhoneTypeToolbar);
