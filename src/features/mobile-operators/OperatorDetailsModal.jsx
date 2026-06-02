import { memo } from 'react';
import { Signal, X, RefreshCw, FileSignature, FileText, AlertCircle } from 'lucide-react';
import { useOperator } from './hooks';

function Field({ icon: Icon, label, value, mono }) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700">
      <div className="w-8 h-8 rounded-lg bg-cyan-600/10 dark:bg-cyan-600/20 flex items-center justify-center flex-shrink-0">
        <Icon size={15} className="text-cyan-600 dark:text-cyan-400" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400 dark:text-slate-500">{label}</p>
        <p className={`text-sm text-gray-800 dark:text-slate-200 break-words ${mono ? 'font-mono' : ''}`}>
          {value || '—'}
        </p>
      </div>
    </div>
  );
}

/**
 * Operator tafsilotlari — id bo'yicha alohida so'rov (getById) bilan yangilab
 * ko'rsatadi. `target` null bo'lsa render qilinmaydi.
 */
function OperatorDetailsModal({ target, onClose }) {
  const open = !!target;
  const { data, isLoading, isError } = useOperator(target?.id, open);

  if (!open) return null;
  // So'rov kelguncha ro'yxatdagi ma'lumotni ko'rsatamiz (tez UX).
  const op = data || target;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-700 overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-600/10 dark:bg-cyan-600/20 flex items-center justify-center">
              <Signal size={20} className="text-cyan-600 dark:text-cyan-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white leading-tight">{op.name || 'Operator'}</h2>
              <p className="text-xs text-gray-500 dark:text-slate-400">Mobil operator tafsilotlari</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-3 max-h-[70vh] overflow-y-auto">
          {isError ? (
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-600 dark:text-red-400">
              <AlertCircle size={16} /> Tafsilotlarni yuklashda xatolik
            </div>
          ) : (
            <>
              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <RefreshCw size={12} className="animate-spin" /> Yangilanmoqda...
                </div>
              )}
              <Field icon={Signal} label="Operator nomi" value={op.name} />
              <Field icon={FileSignature} label="Shartnoma raqami" value={op.contractNumber} mono />
              <Field icon={FileText} label="Tavsif" value={op.description} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default memo(OperatorDetailsModal);
