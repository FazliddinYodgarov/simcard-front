import { memo } from 'react';
import { Pencil, Trash2, Phone } from 'lucide-react';

/**
 * Bitta tur qatori. `memo` bilan o'ralgan — propslar (type, index, callbacklar)
 * o'zgarmasa qayta render bo'lmaydi. Callbacklar ota-komponentda `useCallback`
 * bilan barqaror.
 */
function PhoneTypeRow({ type, index, onEdit, onDelete }) {
  return (
    <tr className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors group">
      {/* # */}
      <td className="px-4 py-3 text-xs text-gray-400 dark:text-slate-500 font-mono w-12">
        {index}
      </td>

      {/* Name */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-600/10 dark:bg-indigo-600/20 border border-indigo-200 dark:border-indigo-800/50 flex items-center justify-center flex-shrink-0">
            <Phone size={15} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <span className="text-gray-900 dark:text-white text-sm font-medium">
            {type.name || '—'}
          </span>
        </div>
      </td>

      {/* Actions */}
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(type)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
            title="Tahrirlash"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => onDelete(type)}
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

export default memo(PhoneTypeRow);
