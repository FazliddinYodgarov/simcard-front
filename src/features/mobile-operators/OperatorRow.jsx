import { memo } from 'react';
import { Eye, Pencil, Trash2, FileSignature, Signal } from 'lucide-react';

const getInitials = (name) => {
  if (!name) return '?';
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
};

/**
 * Bitta operator qatori. `memo` bilan o'ralgan — propslar (operator, index,
 * callbacklar) o'zgarmasa qayta render bo'lmaydi. Callbacklar ota-komponentda
 * `useCallback` bilan barqaror, shuning uchun qidiruv/sahifalashda ko'rinmaydigan
 * qatorlar qayta render bo'lmaydi.
 */
function OperatorRow({ operator, index, onView, onEdit, onDelete }) {
  const op = operator;

  return (
    <tr className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors group">
      {/* # */}
      <td className="px-4 py-3 text-xs text-gray-400 dark:text-slate-500 font-mono">
        {index}
      </td>

      {/* Name */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-cyan-600/10 dark:bg-cyan-600/20 border border-cyan-200 dark:border-cyan-800/50 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400">{getInitials(op.name)}</span>
          </div>
          <div className="min-w-0">
            <p className="text-gray-900 dark:text-white text-sm font-medium leading-tight truncate">
              {op.name || '—'}
            </p>
            <p className="text-[11px] text-gray-400 dark:text-slate-500 flex items-center gap-1">
              <Signal size={10} /> Mobil operator
            </p>
          </div>
        </div>
      </td>

      {/* Contract number */}
      <td className="px-4 py-3">
        {op.contractNumber ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-gray-600 dark:text-slate-300">
            <FileSignature size={12} className="text-gray-400" />
            {op.contractNumber}
          </span>
        ) : (
          <span className="text-gray-400 text-xs">—</span>
        )}
      </td>

      {/* Description */}
      <td className="px-4 py-3 max-w-[260px]">
        {op.description ? (
          <span className="text-xs text-gray-500 dark:text-slate-400 line-clamp-2">{op.description}</span>
        ) : (
          <span className="text-gray-400 text-xs">—</span>
        )}
      </td>

      {/* Actions */}
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onView(op)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-cyan-600 dark:hover:text-cyan-400 hover:bg-cyan-50 dark:hover:bg-cyan-900/20 transition-colors"
            title="Batafsil"
          >
            <Eye size={14} />
          </button>
          <button
            onClick={() => onEdit(op)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
            title="Tahrirlash"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => onDelete(op)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            title="O'chirish"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </td>
    </tr>
  );
}

export default memo(OperatorRow);
