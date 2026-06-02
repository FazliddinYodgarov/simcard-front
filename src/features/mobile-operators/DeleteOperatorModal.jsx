import { memo } from 'react';
import { Trash2, RefreshCw } from 'lucide-react';

/**
 * O'chirishni tasdiqlash modali. `target` null bo'lsa render qilinmaydi.
 */
function DeleteOperatorModal({ target, isDeleting, onClose, onConfirm }) {
  if (!target) return null;
  const name = target.name || `ID: ${target.id}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-700 p-6 flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 flex items-center justify-center">
          <Trash2 size={22} className="text-red-500 dark:text-red-400" />
        </div>
        <div className="text-center">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">Operatorni o'chirish</h3>
          <p className="text-sm text-gray-500 dark:text-slate-400">
            <span className="font-semibold text-gray-800 dark:text-white">{name}</span> ni o'chirishni tasdiqlaysizmi?
          </p>
        </div>
        <div className="flex gap-3 w-full">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
          >
            Bekor
          </button>
          <button
            onClick={() => onConfirm(target.id)}
            disabled={isDeleting}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-red-500 hover:bg-red-600 text-white transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {isDeleting && <RefreshCw size={14} className="animate-spin" />}
            O'chirish
          </button>
        </div>
      </div>
    </div>
  );
}

export default memo(DeleteOperatorModal);
