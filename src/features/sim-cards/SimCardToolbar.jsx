import { memo, useEffect, useState } from 'react';
import { CreditCard, Plus, Search, RefreshCw, Wallet } from 'lucide-react';
import { formatSom } from '../../utils/formatters';

const selectCls =
  'px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-sm text-gray-900 dark:text-white outline-none focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors cursor-pointer';

/**
 * Sarlavha + jami abonent to'lovi + qidiruv + operator/tur filtrlari + tugmalar.
 * Qidiruv lokal saqlanadi va debounce qilinadi (jadval har harfda render bo'lmaydi).
 * `memo` bilan o'ralgan.
 */
function SimCardToolbar({
  operators,
  types,
  operatorId,
  typeId,
  totalFee,
  isFetching,
  onAdd,
  onRefresh,
  onSearchChange,
  onOperatorChange,
  onTypeChange,
}) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const t = setTimeout(() => onSearchChange(query.trim()), 350);
    return () => clearTimeout(t);
  }, [query, onSearchChange]);

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/10 dark:bg-indigo-600/20 flex items-center justify-center">
            <CreditCard size={20} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white leading-tight">Xodim SIM kartalari</h1>
            <p className="text-xs text-gray-500 dark:text-slate-400">Xodimlarga biriktirilgan SIM kartalar boshqaruvi</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button onClick={onRefresh} title="Yangilash"
            className="flex items-center justify-center w-11 h-11 rounded-xl text-gray-500 dark:text-slate-400 border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
            <RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
          </button>
          <button onClick={onAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shadow-md shadow-indigo-600/20">
            <Plus size={16} />
            Qo'shish
          </button>
        </div>
      </div>

      {/* Filtrlar (chapda) + jami abonent to'lovi (o'ngda) — bitta row */}
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative w-72 max-w-full">
            <Search size={15} className="absolute left-3.5 top-3 text-gray-400 dark:text-slate-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Xodim, telefon, tarif, operator..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 outline-none focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors"
            />
          </div>

          <select value={operatorId} onChange={(e) => onOperatorChange(e.target.value)} className={selectCls}>
            <option value="">Barcha operatorlar</option>
            {operators.map((o) => (
              <option key={o.id} value={o.id}>{o.name}</option>
            ))}
          </select>

          <select value={typeId} onChange={(e) => onTypeChange(e.target.value)} className={selectCls}>
            <option value="">Barcha turlar</option>
            {types.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        {/* Jami abonent to'lovi — o'ng tomonda, bir chiziqda */}
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 whitespace-nowrap">
          <Wallet size={15} className="text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
          <span className="text-xs font-medium text-emerald-700/80 dark:text-emerald-400/80">Jami abonent to'lovi:</span>
          <span className="text-sm font-bold text-emerald-700 dark:text-emerald-300 font-mono">{formatSom(totalFee || 0)}</span>
        </div>
      </div>
    </>
  );
}

export default memo(SimCardToolbar);
