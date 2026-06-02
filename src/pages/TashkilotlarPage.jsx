import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Building2, Search, ChevronLeft, ChevronRight, Phone, Hash } from 'lucide-react';
import api from '../services/api';

const fetchDepartments = async () => {
  const res = await api.post('/api/v.1/department/list-parent');
  return res.data;
};

const TashkilotlarPage = () => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(20);

  const { data = [], isLoading, isError } = useQuery({
    queryKey: ['departments'],
    queryFn: fetchDepartments,
  });

  const filtered = data.filter((d) => {
    const q = search.toLowerCase();
    return (
      d.nameUz?.toLowerCase().includes(q) ||
      d.nameLt?.toLowerCase().includes(q) ||
      d.nameRu?.toLowerCase().includes(q) ||
      d.code?.toLowerCase().includes(q) ||
      d.phone?.toLowerCase().includes(q) ||
      String(d.inn ?? '').includes(q)
    );
  });

  const totalPages = Math.ceil(filtered.length / limit) || 1;
  const paginated = filtered.slice(page * limit, page * limit + limit);

  return (
    <div className="p-6 min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/10 dark:bg-indigo-600/20 flex items-center justify-center">
            <Building2 size={20} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white leading-tight">Tashkilotlar</h1>
            <p className="text-xs text-gray-500 dark:text-slate-400">Barcha bo'limlar va tashkilotlar ro'yxati</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative min-w-[280px] flex-1 max-w-sm">
          <Search size={15} className="absolute left-3.5 top-3 text-gray-400 dark:text-slate-500 pointer-events-none" />
          <input
            type="text"
            placeholder="Tashkilot qidirish..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 outline-none focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors"
          />
        </div>
      </div>

      {/* Table card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-24 text-gray-400 dark:text-slate-500">
            <RefreshCw size={22} className="animate-spin mr-3" />
            <span className="text-sm">Ma'lumotlar yuklanmoqda...</span>
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-red-500 dark:text-red-400">
            <Building2 size={32} className="opacity-40" />
            <p className="text-sm font-medium">Ma'lumotlarni yuklashda xatolik</p>
            <button
              onClick={() => refetch()}
              className="text-xs px-4 py-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
            >
              Qayta urinish
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50">
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 w-12">#</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Nomi (UZ)</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Nomi (LT)</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Nomi (RU)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-16 text-gray-400 dark:text-slate-500 text-sm">
                      Hech narsa topilmadi
                    </td>
                  </tr>
                ) : (
                  paginated.map((dept, i) => (
                    <tr
                      key={dept.id}
                      className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="px-4 py-3 text-gray-400 dark:text-slate-500 font-mono text-xs">{page * limit + i + 1}</td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {dept.nameUz || dept.nameLt || '---'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-slate-300 max-w-[220px]">
                        <span className="line-clamp-2">{dept.nameLt || '---'}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-slate-300 max-w-[220px]">
                        <span className="line-clamp-2">{dept.nameRu || '---'}</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Pagination */}
            {paginated.length > 0 && (
              <div className="px-4 py-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between">
                <div className="text-xs text-gray-400 dark:text-slate-500">
                  Jami: <span className="font-semibold text-gray-600 dark:text-slate-300">{filtered.length}</span> ta tashkilot
                  {search && ' (filtrlangan)'}
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-gray-600 dark:text-slate-400">Ko'rsatish:</label>
                    <select
                      value={limit}
                      onChange={(e) => {
                        setLimit(Number(e.target.value));
                        setPage(0);
                      }}
                      className="px-2 py-1 rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-xs text-gray-900 dark:text-white outline-none focus:border-indigo-500 dark:focus:border-indigo-500"
                    >
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPage((p) => Math.max(0, p - 1))}
                      disabled={page === 0}
                      className="p-1.5 rounded-lg border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <span className="text-xs text-gray-600 dark:text-slate-300 font-medium min-w-[80px] text-center">
                      {page + 1} / {totalPages || 1}
                    </span>
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                      disabled={page >= totalPages - 1}
                      className="p-1.5 rounded-lg border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TashkilotlarPage;
