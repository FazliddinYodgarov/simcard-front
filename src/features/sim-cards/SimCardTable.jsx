import { memo } from 'react';
import { RefreshCw, AlertCircle, Inbox } from 'lucide-react';
import SimCardRow from './SimCardRow';

const TH = 'px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 whitespace-nowrap';

/**
 * Jadval qobig'i: loading / error / empty holatlari va qatorlar.
 * `memo` bilan o'ralgan.
 */
function SimCardTable({
  cards,
  pageOffset,
  isLoading,
  isError,
  onRetry,
  filterActive,
  downloadingId,
  onView,
  onEdit,
  onDelete,
  onDownload,
}) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24 gap-3 text-gray-400 dark:text-slate-500">
        <RefreshCw size={20} className="animate-spin" />
        <span className="text-sm">Yuklanmoqda...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <AlertCircle size={28} className="text-red-400" />
        <p className="text-sm font-medium text-red-500 dark:text-red-400">Ma'lumotlarni yuklashda xatolik</p>
        <button onClick={onRetry}
          className="text-xs px-4 py-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-500 hover:bg-red-100 transition-colors">
          Qayta urinish
        </button>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400 dark:text-slate-500">
        <Inbox size={28} />
        <p className="text-sm">{filterActive ? 'Filtr/qidiruv natijasi topilmadi' : 'SIM kartalar mavjud emas'}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50">
            <th className={`text-left ${TH} w-12`}>#</th>
            <th className={`text-left ${TH}`}>Tashkilot</th>
            <th className={`text-left ${TH}`}>Xodim</th>
            <th className={`text-left ${TH}`}>Telefon raqami</th>
            <th className={`text-left ${TH}`}>Operator</th>
            <th className={`text-left ${TH}`}>Tur</th>
            <th className={`text-left ${TH}`}>Tarif</th>
            <th className={`text-left ${TH}`}>Abonent to'lovi</th>
            <th className={`text-left ${TH}`}>Holat</th>
            <th className={`text-left ${TH}`}>Asos xujjat</th>
            <th className={`text-right ${TH}`}>Amallar</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
          {cards.map((sc, i) => (
            <SimCardRow
              key={sc.id}
              card={sc}
              index={pageOffset + i + 1}
              isDownloading={downloadingId === sc.id}
              onView={onView}
              onEdit={onEdit}
              onDelete={onDelete}
              onDownload={onDownload}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default memo(SimCardTable);
