import { memo } from 'react';
import {
  CreditCard, X, RefreshCw, Wallet, CheckCircle, Download,
} from 'lucide-react';
import { formatSom, formatPhone } from '../../utils/formatters';
import { useEmployeeSimCards, useDownloadFile } from './hooks';

/**
 * Xodimga biriktirilgan SIM kartalar ro'yxati (Xodimlar sahifasidan ochiladi).
 * `GET /api/v.1/sim-cards/employee/{employeeId}` orqali yuklaydi.
 */
function EmployeeSimCardsModal({ open, employee, onClose }) {
  const { data: cards = [], isLoading, isError } = useEmployeeSimCards(employee?.employeeId, open);
  const download = useDownloadFile();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-slate-700 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 dark:bg-indigo-600/20 flex items-center justify-center">
              <CreditCard size={20} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{employee?.employeeFullName || 'Xodim'}</h2>
              <p className="text-xs text-gray-500 dark:text-slate-400">Biriktirilgan SIM kartalar</p>
            </div>
          </div>
          <button onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <RefreshCw size={24} className="animate-spin text-indigo-400 mb-3" />
              <span className="text-sm text-gray-500">Yuklanmoqda...</span>
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center mb-3">
                <X size={28} className="text-red-500" />
              </div>
              <p className="text-sm font-medium text-red-600 dark:text-red-400">Xatolik yuz berdi</p>
            </div>
          ) : cards.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 flex items-center justify-center mb-3">
                <CreditCard size={28} className="text-gray-400" />
              </div>
              <p className="text-sm font-medium text-gray-600 dark:text-slate-300">SIM karta topilmadi</p>
              <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">Bu xodimga hech qanday SIM karta biriktirilmagan</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cards.map((sc) => (
                <div key={sc.id}
                  className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors">
                  {/* Icon */}
                  <div className="w-12 h-12 rounded-xl bg-indigo-600/10 dark:bg-indigo-600/20 flex items-center justify-center flex-shrink-0">
                    <CreditCard size={20} className="text-indigo-600 dark:text-indigo-400" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="text-base font-bold text-gray-900 dark:text-white font-mono">
                        {formatPhone(sc.phoneNumber) || '—'}
                      </span>
                      {sc.operatorName && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400">{sc.operatorName}</span>
                      )}
                      {sc.typeName && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400">{sc.typeName}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-slate-400">
                      {sc.tariff && <span>{sc.tariff}</span>}
                      {sc.subscriptionFee != null && (
                        <span className="inline-flex items-center gap-1"><Wallet size={11} />{formatSom(sc.subscriptionFee)}</span>
                      )}
                    </div>
                    {(sc.fileName || sc.filePath) && (
                      <button
                        onClick={() => download.mutate({ id: sc.id, fileName: sc.fileName })}
                        disabled={download.isPending}
                        className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-60">
                        {download.isPending ? <RefreshCw size={11} className="animate-spin" /> : <Download size={11} />}
                        {sc.fileName || 'Faylni yuklab olish'}
                      </button>
                    )}
                  </div>

                  {/* Status */}
                  <div className="flex-shrink-0">
                    {sc.isActive ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                        <CheckCircle size={10} /> Faol
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-gray-100 dark:bg-slate-700 text-gray-500 dark:text-slate-400 border border-gray-200 dark:border-slate-600">
                        Nofaol
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cards.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-slate-400">
              <span>Jami: <span className="font-semibold text-gray-700 dark:text-slate-300">{cards.length}</span> ta SIM karta</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(EmployeeSimCardsModal);
