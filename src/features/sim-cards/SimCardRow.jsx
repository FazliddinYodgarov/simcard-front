import { memo } from 'react';
import {
  User, Phone, Eye, Pencil, Trash2, Download, RefreshCw,
  CheckCircle, FileText,
} from 'lucide-react';
import { formatSom, formatPhone } from '../../utils/formatters';

const EMP_IMG_BASE = 'https://docflow.ung.uz/images/';

/**
 * Bitta SIM karta qatori. `memo` bilan o'ralgan — propslar o'zgarmasa qayta
 * render bo'lmaydi. `isDownloading` faqat shu qator uchun boolean (Table'da
 * hisoblanadi), shuning uchun yuklab olishda boshqa qatorlar render bo'lmaydi.
 */
function SimCardRow({ card, index, isDownloading, onView, onEdit, onDelete, onDownload }) {
  const sc = card;
  const hasFile = !!(sc.fileName || sc.filePath);

  return (
    <tr className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors group">
      <td className="px-4 py-3 text-xs text-gray-400 dark:text-slate-500 font-mono">{index}</td>

      {/* Organization */}
      <td className="px-4 py-3 max-w-[200px]">
        {sc.employeeYurDepName
          ? <span className="text-xs text-gray-600 dark:text-slate-300 line-clamp-2">{sc.employeeYurDepName}</span>
          : <span className="text-gray-400 text-xs">—</span>}
      </td>

      {/* Employee */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2.5">
          {sc.uploadPath ? (
            <img
              src={`${EMP_IMG_BASE}${sc.uploadPath}`}
              alt={sc.employeeFullName || ''}
              className="w-9 h-9 rounded-full object-cover flex-shrink-0 border border-gray-200 dark:border-slate-700"
              onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
            />
          ) : null}
          <div
            className="w-9 h-9 rounded-full bg-indigo-600/10 dark:bg-indigo-600/20 border border-indigo-200 dark:border-indigo-800/50 items-center justify-center flex-shrink-0"
            style={{ display: sc.uploadPath ? 'none' : 'flex' }}
          >
            <User size={15} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="min-w-0 max-w-[210px]">
            <p className="text-gray-900 dark:text-white text-xs font-medium leading-tight truncate">
              {sc.employeeFullName || '—'}
            </p>

              {sc.employeeDepartment && (
                  <p className="text-[10px] text-gray-400 dark:text-slate-500 truncate">{sc.employeeDepartment}</p>
              )}
            {sc.employeePosition && (
              <p className="text-[10px] text-gray-400 dark:text-slate-500 truncate">{sc.employeePosition}</p>
            )}



          </div>
        </div>
      </td>

      {/* Phone */}
      <td className="px-4 py-3">
        {sc.phoneNumber ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-gray-700 dark:text-slate-300 whitespace-nowrap">
            <Phone size={11} className="text-gray-400" />{formatPhone(sc.phoneNumber)}
          </span>
        ) : <span className="text-gray-400 text-xs">—</span>}
      </td>

      {/* Operator */}
      <td className="px-4 py-3">
        {sc.operatorName ? (
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400">
            {sc.operatorName}
          </span>
        ) : <span className="text-gray-400 text-xs">—</span>}
      </td>

      {/* Type */}
      <td className="px-4 py-3">
        {sc.typeName ? (
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400">
            {sc.typeName}
          </span>
        ) : <span className="text-gray-400 text-xs">—</span>}
      </td>

      {/* Tariff */}
      <td className="px-4 py-3 text-xs text-gray-600 dark:text-slate-300 max-w-[140px] truncate">
        {sc.tariff || <span className="text-gray-400">—</span>}
      </td>

      {/* Fee */}
      <td className="px-4 py-3 text-xs font-mono text-gray-800 dark:text-slate-200 whitespace-nowrap">
        {sc.subscriptionFee != null ? formatSom(sc.subscriptionFee) : '—'}
      </td>

      {/* Status */}
      <td className="px-4 py-3">
        {sc.isActive ? (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle size={10} /> Faol
          </span>
        ) : (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400 border border-gray-200 dark:border-slate-700">
            Nofaol
          </span>
        )}
      </td>

      {/* File */}
      <td className="px-4 py-3">
        {hasFile ? (
          <button
            onClick={() => onDownload(sc)}
            disabled={isDownloading}
            className="inline-flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-60"
            title={sc.fileName || 'Faylni yuklab olish'}
          >
            {isDownloading ? <RefreshCw size={12} className="animate-spin" /> : <Download size={12} />}
            <span className="max-w-[90px] truncate">{sc.fileName || 'Yuklab olish'}</span>
          </button>
        ) : (
          <span className="inline-flex items-center gap-1 text-gray-300 dark:text-slate-600 text-xs"><FileText size={12} />—</span>
        )}
      </td>

      {/* Actions */}
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onView(sc)} title="Batafsil"
            className="p-1.5 rounded-lg text-gray-400 hover:text-cyan-600 dark:hover:text-cyan-400 hover:bg-cyan-50 dark:hover:bg-cyan-900/20 transition-colors">
            <Eye size={14} />
          </button>
          <button onClick={() => onEdit(sc)} title="Tahrirlash"
            className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors">
            <Pencil size={14} />
          </button>
          <button onClick={() => onDelete(sc)} title="O'chirish"
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
            <Trash2 size={14} />
          </button>
        </div>
      </td>
    </tr>
  );
}

export default memo(SimCardRow);
