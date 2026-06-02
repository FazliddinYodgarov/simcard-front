import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Users, Search, RefreshCw, Building2, ChevronDown, ChevronRight,
  Phone, Mail, User, ChevronLeft, X, CreditCard,
} from 'lucide-react';
import api from '../services/api';
import { EmployeeSimCardsModal } from '../features/sim-cards';

const fetchParents = async () => {
  const res = await api.post('/api/v.1/department/list-parent?lang=lt');
  return res.data;
};

/* ── Searchable org select ──────────────────────────── */
function SearchableOrgSelect({ orgs, value, onChange }) {
  const [open, setOpen]   = useState(false);
  const [query, setQuery] = useState('');
  const containerRef      = useRef(null);
  const inputRef          = useRef(null);

  const selected = orgs.find(p => p.id === value?.id) || null;

  const filtered = query.trim()
    ? orgs.filter(p => (p.nameUz || p.nameLt || p.nameRu || '').toLowerCase().includes(query.toLowerCase()))
    : orgs;

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleOpen = () => {
    setOpen(true);
    setQuery('');
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleSelect = (p) => {
    onChange(p);
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={containerRef} className="relative min-w-[280px] flex-1 max-w-sm">
      <button
        type="button"
        onClick={handleOpen}
        className={`w-full flex items-center gap-2 pl-9 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border text-sm text-left transition-colors outline-none
          ${open ? 'border-indigo-500' : 'border-gray-200 dark:border-slate-700'}
          ${selected ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-slate-500'}`}
      >
        <Building2 size={15} className="absolute left-3.5 top-3 text-gray-400 dark:text-slate-500 pointer-events-none" />
        <span className="flex-1 truncate">
          {selected ? (selected.nameUz || selected.nameLt || selected.nameRu) : 'Tashkilotni tanlang...'}
        </span>
        <ChevronDown size={14} className={`flex-shrink-0 text-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          className="absolute z-50 mt-1 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden"
          style={{ width: containerRef.current?.offsetWidth ?? '100%' }}
        >
          <div className="p-2 border-b border-gray-100 dark:border-slate-800">
            <div className="relative">
              <Search size={13} className="absolute left-2.5 top-2.5 text-gray-400 pointer-events-none" />
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Qidirish..."
                className="w-full pl-7 pr-7 py-2 rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-xs text-gray-800 dark:text-slate-200 placeholder:text-gray-400 outline-none focus:border-indigo-400"
              />
              {query && (
                <button type="button" onClick={() => setQuery('')}
                  className="absolute right-2 top-2 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300">
                  <X size={13} />
                </button>
              )}
            </div>
          </div>
          <div className="max-h-64 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="py-8 text-center text-xs text-gray-400 dark:text-slate-500">Topilmadi</div>
            ) : filtered.map(p => {
              const name = p.nameUz || p.nameLt || p.nameRu || `ID: ${p.id}`;
              const isActive = value?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelect(p)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-left text-sm transition-colors
                    ${isActive
                      ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 font-semibold'
                      : 'text-gray-800 dark:text-slate-200 hover:bg-gray-50 dark:hover:bg-slate-800'}`}
                >
                  <Building2 size={13} className={isActive ? 'text-indigo-500 flex-shrink-0' : 'text-gray-400 flex-shrink-0'} />
                  <span className="truncate">{name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

const fetchDepartments = async (yurDepId) => {
  const res = await api.post(`/api/v.1/department/with-child?yurDepId=${yurDepId}&lang=lt`);
  return res.data;
};

const fetchEmployees = async ({ yurDepId, depId, page, limit, search }) => {
  const params = new URLSearchParams({
    yurDepId: yurDepId,
    search: search || '',
  });
  if (depId) {
    params.append('depId', depId);
  }
  const res = await api.post(
    `/api/v.1/employee-work/list-all?${params.toString()}`,
    { page, limit }
  );
  return res.data;
};

const XodimlarPage = () => {
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [selectedDept, setSelectedDept] = useState(null);
  const [deptSearch, setDeptSearch] = useState('');
  const [showDeptDropdown, setShowDeptDropdown] = useState(false);
  const [expandedDepts, setExpandedDepts] = useState({});
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(20);
  const [simModal, setSimModal] = useState({ open: false, employee: null });

  const { data: orgs = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: fetchParents,
  });

  useEffect(() => {
    if (orgs.length > 0 && !selectedOrg) {
      setSelectedOrg(orgs[0]);
    }
  }, [orgs]);

  const { data: deptData } = useQuery({
    queryKey: ['dept-with-child', selectedOrg?.id],
    queryFn: () => fetchDepartments(selectedOrg.id),
    enabled: !!selectedOrg,
  });

  const toggleDept = (deptId) => {
    setExpandedDepts(prev => ({ ...prev, [deptId]: !prev[deptId] }));
  };

  const renderDeptTree = (departments, depth = 0) => {
    if (!departments || departments.length === 0) return null;
    
    return departments.map((dept) => {
      const hasChildren = dept.children && dept.children.length > 0;
      const isExpanded = expandedDepts[dept.id];
      const name = dept.localeName?.lt || dept.localeName?.uz || dept.name || `ID: ${dept.id}`;
      
      if (deptSearch && !name.toLowerCase().includes(deptSearch.toLowerCase())) {
        return null;
      }
      
      return (
        <div key={dept.id}>
          <button
            onClick={() => {
              if (hasChildren) {
                toggleDept(dept.id);
              } else {
                setSelectedDept(dept);
                setPage(0);
                setShowDeptDropdown(false);
                setDeptSearch('');
              }
            }}
            className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2 ${
              selectedDept?.id === dept.id
                ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400'
                : 'text-gray-700 dark:text-slate-300'
            }`}
            style={{ paddingLeft: `${12 + depth * 20}px` }}
          >
            {hasChildren && (
              <ChevronRight
                size={14}
                className={`flex-shrink-0 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
              />
            )}
            {!hasChildren && <span className="w-3.5" />}
            <span className="flex-1">{name}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedDept(dept);
                setPage(0);
                setShowDeptDropdown(false);
                setDeptSearch('');
              }}
              className="px-2 py-0.5 text-xs rounded bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-200 dark:hover:bg-indigo-900/50"
            >
              Tanlash
            </button>
          </button>
          {hasChildren && isExpanded && (
            <div>{renderDeptTree(dept.children, depth + 1)}</div>
          )}
        </div>
      );
    });
  };

  const {
    data: employees,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['employees', selectedOrg?.id, selectedDept?.id, page, limit, search],
    queryFn: () =>
      fetchEmployees({
        yurDepId: selectedOrg.id,
        depId: selectedDept?.id,
        page,
        limit,
        search,
      }),
    enabled: !!selectedOrg,
  });

  const totalElements = employees?.total || 0;
  const employeeList = employees?.list || [];
  const totalPages = limit > 0 ? Math.ceil(totalElements / limit) : 1;

  return (
    <div className="p-6 min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/10 dark:bg-indigo-600/20 flex items-center justify-center">
            <Users size={20} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white leading-tight">Xodimlar</h1>
            <p className="text-xs text-gray-500 dark:text-slate-400">Barcha xodimlar ro'yxati</p>
          </div>
        </div>
              </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        {/* Organization search */}
        <SearchableOrgSelect
          orgs={orgs}
          value={selectedOrg}
          onChange={(org) => {
            setSelectedOrg(org);
            setSelectedDept(null);
            setPage(0);
          }}
        />

        {/* Department dropdown */}
        {selectedOrg && (
          <div className="relative min-w-[280px] flex-1 max-w-sm">
            <Building2 size={15} className="absolute left-3.5 top-3 text-gray-400 dark:text-slate-500 pointer-events-none z-10" />
            <button
              onClick={() => setShowDeptDropdown(!showDeptDropdown)}
              className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-sm text-left outline-none focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors"
            >
              <span className={selectedDept ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-slate-500'}>
                {selectedDept 
                  ? (selectedDept.localeName?.lt || selectedDept.localeName?.uz || selectedDept.name || `ID: ${selectedDept.id}`)
                  : "— Bo'limni tanlang —"
                }
              </span>
            </button>
            <ChevronDown size={14} className={`absolute right-10 top-3.5 text-gray-400 pointer-events-none transition-transform ${showDeptDropdown ? 'rotate-180' : ''}`} />
            {selectedDept && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedDept(null);
                  setDeptSearch('');
                }}
                className="absolute right-3 top-3 text-gray-400 hover:text-red-500 transition-colors z-10"
              >
                <X size={16} />
              </button>
            )}
            {showDeptDropdown && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowDeptDropdown(false)} />
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-lg z-20 overflow-hidden">
                  <div className="p-2 border-b border-gray-200 dark:border-slate-700">
                    <input
                      type="text"
                      placeholder="Qidirish..."
                      value={deptSearch}
                      onChange={(e) => setDeptSearch(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      className="w-full px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 outline-none focus:border-indigo-500 dark:focus:border-indigo-500"
                    />
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {deptData?.children && renderDeptTree(deptData.children)}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Search */}
        {selectedOrg && (
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search size={15} className="absolute left-3.5 top-3 text-gray-400 dark:text-slate-500 pointer-events-none" />
            <input
              type="text"
              placeholder="Qidirish..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 outline-none focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors"
            />
          </div>
        )}
      </div>

      {/* Empty state */}
      {!selectedOrg && (
        <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600/10 dark:bg-indigo-600/20 flex items-center justify-center">
            <Users size={26} className="text-indigo-400 dark:text-indigo-500" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1">Tashkilot tanlanmagan</p>
            <p className="text-xs text-gray-400 dark:text-slate-500">Yuqoridagi ro'yxatdan tashkilotni tanlang</p>
          </div>
        </div>
      )}

      {/* Loading */}
      {selectedOrg && isLoading && (
        <div className="flex items-center justify-center py-24 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm gap-3 text-gray-400 dark:text-slate-500">
          <RefreshCw size={20} className="animate-spin" />
          <span className="text-sm">Yuklanmoqda...</span>
        </div>
      )}

      {/* Error */}
      {selectedOrg && isError && (
        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm gap-3">
          <Users size={28} className="text-red-400" />
          <p className="text-sm font-medium text-red-500 dark:text-red-400">Ma'lumotlarni yuklashda xatolik</p>
          <button
            onClick={() => refetch()}
            className="text-xs px-4 py-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
          >
            Qayta urinish
          </button>
        </div>
      )}

      {/* Data table */}
      {selectedOrg && !isLoading && !isError && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50">
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 w-12">#</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">F.I.O</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Lavozim</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Bo'lim</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Telefon</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Email</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 w-44">Amallar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {employeeList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-16 text-gray-400 dark:text-slate-500 text-sm">
                      Hech narsa topilmadi
                    </td>
                  </tr>
                ) : (
                  employeeList.map((emp, i) => (
                    <tr
                      key={emp.id || i}
                      className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="px-4 py-3 text-gray-400 dark:text-slate-500 font-mono text-xs">
                        {page * limit + i + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {emp.uploadPath ? (
                            <img
                              src={`https://docflow.ung.uz/images/${emp.uploadPath}`}
                              alt={emp.employeeFullName || 'Photo'}
                              className="w-8 h-8 rounded-lg object-cover flex-shrink-0 border border-gray-200 dark:border-slate-700"
                              onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextElementSibling.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div className={`w-8 h-8 rounded-lg bg-indigo-600/10 dark:bg-indigo-600/20 flex items-center justify-center flex-shrink-0 ${emp.uploadPath ? 'hidden' : ''}`}>
                            <User size={14} className="text-indigo-600 dark:text-indigo-400" />
                          </div>
                          <span className="font-medium text-gray-900 dark:text-white">
                            {emp.employeeFullName || emp.fullName || '—'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-slate-300 text-xs">
                        {emp.staffPositionName || '—'}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-slate-300 text-xs max-w-[200px]">
                        <span className="line-clamp-2">{emp.departmentName || '—'}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-slate-300 text-xs">
                        {emp.phone || emp.innerPhone ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Phone size={12} className="text-gray-400" /> {emp.phone || emp.innerPhone}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-slate-300 text-xs">
                        {emp.email ? (
                          <span className="inline-flex items-center gap-1.5">
                            <Mail size={12} className="text-gray-400" /> {emp.email}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => setSimModal({ open: true, employee: emp })}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800 transition-colors"
                          title="SIM kartalarni ko'rish"
                        >
                          <CreditCard size={13} />
                          SIM kartalar
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Pagination */}
            {employeeList.length > 0 && (
              <div className="px-4 py-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between">
                <div className="text-xs text-gray-400 dark:text-slate-500">
                  Jami: <span className="font-semibold text-gray-600 dark:text-slate-300">{totalElements}</span> ta xodim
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
        </div>
      )}

      {/* SIM kartalar Modal */}
      <EmployeeSimCardsModal
        open={simModal.open}
        employee={simModal.employee}
        onClose={() => setSimModal({ open: false, employee: null })}
      />
    </div>
  );
};

function flattenDepartments(children, result = []) {
  for (const child of children) {
    result.push(child);
    if (child.children && child.children.length > 0) {
      flattenDepartments(child.children, result);
    }
  }
  return result;
}

export default XodimlarPage;
