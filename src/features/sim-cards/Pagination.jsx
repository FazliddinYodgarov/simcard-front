import { memo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PAGE_SIZES } from './constants';

/**
 * Server-side sahifalash boshqaruvi. `memo` bilan o'ralgan.
 * page 0 dan boshlanadi; totalItems/totalPages serverdan keladi.
 */
function Pagination({ page, size, totalItems, totalPages, onPage, onSize }) {
  const pages = Math.max(1, totalPages || 1);

  return (
    <div className="px-4 py-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between flex-wrap gap-3">
      <div className="text-xs text-gray-400 dark:text-slate-500">
        Jami: <span className="font-semibold text-gray-600 dark:text-slate-300">{totalItems}</span> ta SIM karta
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <label className="text-xs text-gray-600 dark:text-slate-400">Ko'rsatish:</label>
          <select
            value={size}
            onChange={(e) => onSize(Number(e.target.value))}
            className="px-2 py-1 rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-xs text-gray-900 dark:text-white outline-none focus:border-indigo-500 dark:focus:border-indigo-500"
          >
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onPage(page - 1)}
            disabled={page === 0}
            className="p-1.5 rounded-lg border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-xs text-gray-600 dark:text-slate-300 font-medium min-w-[80px] text-center">
            {page + 1} / {pages}
          </span>
          <button
            onClick={() => onPage(page + 1)}
            disabled={page >= pages - 1}
            className="p-1.5 rounded-lg border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default memo(Pagination);
