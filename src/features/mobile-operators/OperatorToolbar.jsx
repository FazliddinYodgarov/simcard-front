import { memo, useEffect, useState } from 'react';
import { Signal, Plus, Search, RefreshCw } from 'lucide-react';

/**
 * Sahifa sarlavhasi + qidiruv + "Qo'shish" tugmasi.
 * Qidiruv qiymati shu komponentda lokal saqlanadi va debounce qilinadi —
 * shuning uchun har bir harf bosilganda faqat shu toolbar re-render bo'ladi,
 * jadval emas.
 */
function OperatorToolbar({ onAdd, onSearchChange, onRefresh, isFetching }) {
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
          <div className="w-10 h-10 rounded-xl bg-cyan-600/10 dark:bg-cyan-600/20 flex items-center justify-center">
            <Signal size={20} className="text-cyan-600 dark:text-cyan-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white leading-tight">
              Mobil operatorlar
            </h1>
            <p className="text-xs text-gray-500 dark:text-slate-400">
              Operatorlar ro'yxati va boshqaruvi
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
          placeholder="Nomi, shartnoma raqami, tavsif..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 outline-none focus:border-cyan-500 dark:focus:border-cyan-500 transition-colors"
        />
      </div>
    </>
  );
}

export default memo(OperatorToolbar);
