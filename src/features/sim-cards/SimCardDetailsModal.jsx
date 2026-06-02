import { memo } from 'react';
import {
  CreditCard, X, RefreshCw, AlertCircle, User, Building2, Briefcase,
  Phone, Signal, FileSignature, Hash, Wallet, Calendar, Download, CheckCircle, FileText,
} from 'lucide-react';
import { formatSom, formatDate, formatPhone } from '../../utils/formatters';
import { useSimCard, useDownloadFile } from './hooks';

function Field({ icon: Icon, label, value, mono }) {
  return (
    <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700">
      <div className="w-7 h-7 rounded-lg bg-indigo-600/10 dark:bg-indigo-600/20 flex items-center justify-center flex-shrink-0">
        <Icon size={13} className="text-indigo-600 dark:text-indigo-400" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400 dark:text-slate-500">{label}</p>
        <p className={`text-sm text-gray-800 dark:text-slate-200 break-words ${mono ? 'font-mono' : ''}`}>{value || '—'}</p>
      </div>
    </div>
  );
}

/**
 * SIM karta tafsilotlari — id bo'yicha to'liq ma'lumot (getById) + fayl yuklab
 * olish. `target` null bo'lsa render qilinmaydi.
 */
function SimCardDetailsModal({ target, onClose }) {
  const open = !!target;
  const { data, isLoading, isError } = useSimCard(target?.id, open);
  const download = useDownloadFile();

  if (!open) return null;
  const sc = data || target;
  const hasFile = !!(sc.fileName || sc.filePath);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-700 flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 dark:bg-indigo-600/20 flex items-center justify-center">
              <CreditCard size={20} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white leading-tight">{formatPhone(sc.phoneNumber) || 'SIM karta'}</h2>
              <p className="text-xs text-gray-500 dark:text-slate-400">{sc.employeeFullName || 'SIM karta tafsilotlari'}</p>
            </div>
          </div>
          <button onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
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

              {/* Employee section */}
              <div>
                <h3 className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wider mb-2">Xodim</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Field icon={User} label="F.I.O" value={sc.employeeFullName} />
                  <Field icon={Hash} label="INPS" value={sc.employeeInps} mono />
                  <Field icon={Building2} label="Bo'lim" value={sc.employeeDepartment} />
                  <Field icon={Briefcase} label="Lavozim" value={sc.employeePosition} />
                  <Field icon={Building2} label="Tashkilot" value={sc.employeeYurDepName} />
                </div>
              </div>

              {/* SIM section */}
              <div>
                <h3 className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wider mb-2">SIM karta</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <Field icon={Phone} label="Telefon raqami" value={formatPhone(sc.phoneNumber)} mono />
                  <Field icon={Signal} label="Operator" value={sc.operatorName} />
                  <Field icon={FileSignature} label="Operator shartnomasi" value={sc.operatorContractNumber} mono />
                  <Field icon={CreditCard} label="Turi" value={sc.typeName} />
                  <Field icon={FileText} label="Tarif" value={sc.tariff} />
                  <Field icon={Signal} label="Roaming internet" value={sc.roamingInternet} />
                  <Field icon={Wallet} label="Abonent to'lovi" value={sc.subscriptionFee != null ? formatSom(sc.subscriptionFee) : null} mono />
                  <Field icon={CheckCircle} label="Holati" value={sc.isActive ? 'Faol' : 'Nofaol'} />
                  <Field icon={Calendar} label="Boshlanish" value={sc.startDate ? formatDate(sc.startDate) : null} />
                  <Field icon={Calendar} label="Tugash" value={sc.expirationDate ? formatDate(sc.expirationDate) : null} />
                </div>
              </div>

              {sc.description && (
                <div>
                  <h3 className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wider mb-2">Tavsif</h3>
                  <p className="text-sm text-gray-700 dark:text-slate-300 px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700">{sc.description}</p>
                </div>
              )}

              {/* File */}
              <div>
                <h3 className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wider mb-2">Biriktirilgan fayl</h3>
                {hasFile ? (
                  <button
                    onClick={() => download.mutate({ id: sc.id, fileName: sc.fileName })}
                    disabled={download.isPending}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors disabled:opacity-60">
                    {download.isPending ? <RefreshCw size={15} className="animate-spin" /> : <Download size={15} />}
                    {sc.fileName || 'Faylni yuklab olish'}
                  </button>
                ) : (
                  <p className="text-sm text-gray-400 dark:text-slate-500 flex items-center gap-2"><FileText size={14} /> Fayl biriktirilmagan</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default memo(SimCardDetailsModal);
