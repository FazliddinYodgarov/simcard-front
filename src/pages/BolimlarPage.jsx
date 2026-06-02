import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  Building2, ChevronDown, ChevronRight, ChevronLeft, RefreshCw,
  User, Search, AlertCircle, X,
} from 'lucide-react';
import api from '../services/api';

const PAGE_SIZES = [10, 20, 50];

/* ── API calls ─────────────────────────────────────── */
const fetchParents = async () => {
  const res = await api.post('/api/v.1/department/list-parent');
  return res.data;
};

const fetchWithChild = async (yurDepId) => {
  const res = await api.post(`/api/v.1/department/with-child?yurDepId=${yurDepId}&lang=lt`);
  return res.data;
};

/* helper */
function nodeMatchesSearch(children, q) {
  return children.some((c) => {
    const allNames = [
      c.localeName?.uz, c.localeName?.lt,
      c.localeName?.ru, c.localeName?.en,
      c.name,
    ].filter(Boolean).join(' ');
    if (allNames.toLowerCase().includes(q)) return true;
    if (c.children) return nodeMatchesSearch(c.children, q);
    return false;
  });
}

/* ── Animated children wrapper ──────────────────────── */
function AnimatedChildren({ open, children }) {
  const [overflow, setOverflow] = useState(open ? 'visible' : 'hidden');

  useEffect(() => {
    if (open) {
      setOverflow('visible');
    } else {
      setOverflow('hidden');
    }
  }, [open]);

  return (
    <tr style={{ padding: 0 }}>
      <td colSpan={5} style={{ padding: 0, border: 'none' }}>
        <div
          style={{
            overflow,
            maxHeight: open ? '9999px' : '0px',
            transition: 'max-height 0.28s ease',
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>{children}</tbody>
          </table>
        </div>
      </td>
    </tr>
  );
}

/* ── Searchable org select ──────────────────────────── */
function SearchableOrgSelect({ parents, value, onChange, placeholder }) {
  const [open, setOpen]     = useState(false);
  const [query, setQuery]   = useState('');
  const containerRef        = useRef(null);
  const inputRef            = useRef(null);

  const selected = value || null;

  const filtered = query.trim()
    ? parents.filter(p => {
        const name = p.nameUz || p.nameLt || p.nameRu || '';
        return name.toLowerCase().includes(query.toLowerCase());
      })
    : parents;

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
      {/* Trigger */}
      <button
        type="button"
        onClick={handleOpen}
        className={`w-full flex items-center gap-2 pl-9 pr-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border text-sm text-left transition-colors outline-none
          ${open ? 'border-indigo-500' : 'border-gray-200 dark:border-slate-700'}
          ${selected ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-slate-500'}`}
      >
        <Building2 size={15} className="absolute left-3.5 top-3 text-gray-400 dark:text-slate-500 pointer-events-none" />
        <span className="flex-1 truncate">
          {selected ? (selected.nameUz || selected.nameLt || selected.nameRu) : placeholder}
        </span>
        <ChevronDown size={14} className={`flex-shrink-0 text-gray-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 mt-1 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden"
          style={{ width: containerRef.current?.offsetWidth ?? '100%' }}>
          {/* Search */}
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
                  className="absolute right-2 top-2 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 transition-colors">
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          {/* List */}
          <div className="max-h-64 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="py-8 text-center text-xs text-gray-400 dark:text-slate-500">Topilmadi</div>
            ) : (
              filtered.map(p => {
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
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Recursive tree row ─────────────────────────────── */
function TreeRow({ node, depth = 0, search, index }) {
  const [open, setOpen] = useState(false);

  const hasChildren = node.children && node.children.length > 0;
  const allNames = [
    node.localeName?.uz, node.localeName?.lt,
    node.localeName?.ru, node.localeName?.en,
    node.name,
  ].filter(Boolean).join(' ');

  if (search) {
    const q = search.toLowerCase();
    const selfMatch = allNames.toLowerCase().includes(q);
    const childMatch = hasChildren && nodeMatchesSearch(node.children, q);
    if (!selfMatch && !childMatch) return null;
  }

  return (
    <>
      <tr className={`${depth === 0 ? 'bg-white dark:bg-slate-900' : 'bg-gray-50/50 dark:bg-slate-800/30'} hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors`}>

        {/* Row number */}
        <td className="px-4 py-2.5 text-gray-400 dark:text-slate-500 font-mono text-xs">{index}</td>

        {/* Name UZ */}
        <td className="px-4 py-2.5">
          <div className="flex items-center gap-1.5" style={{ paddingLeft: depth * 20 }}>
            {hasChildren ? (
              <button
                onClick={() => setOpen((v) => !v)}
                className="w-5 h-5 flex items-center justify-center rounded text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors flex-shrink-0"
              >
                <ChevronRight
                  size={14}
                  className="transition-transform duration-200"
                  style={{ transform: open ? 'rotate(90deg)' : 'rotate(0deg)' }}
                />
              </button>
            ) : (
              <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-slate-600" />
              </span>
            )}
            <span className={`text-sm leading-snug ${
              depth === 0
                ? 'font-semibold text-gray-900 dark:text-white'
                : 'font-medium text-gray-700 dark:text-slate-300'
            }`}>
              {node.localeName?.uz || node.localeName?.lt || node.localeName?.en || node.name || '---'}
            </span>
            {hasChildren && (
              <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-semibold flex-shrink-0">
                {node.children.length}
              </span>
            )}
          </div>
        </td>

        {/* Name LT */}
        <td className="px-4 py-2.5 text-xs text-gray-600 dark:text-slate-300 max-w-[200px]">
          <span className="line-clamp-2">{node.localeName?.lt || '—'}</span>
        </td>

        {/* Name RU */}
        <td className="px-4 py-2.5 text-xs text-gray-600 dark:text-slate-300 max-w-[200px]">
          <span className="line-clamp-2">{node.localeName?.ru || '—'}</span>
        </td>

        {/* Name EN */}
        <td className="px-4 py-2.5 text-xs text-gray-600 dark:text-slate-300 max-w-[200px]">
          <span className="line-clamp-2">{node.localeName?.en || '—'}</span>
        </td>

        {/* Curator */}
        <td className="px-4 py-2.5 text-xs text-gray-500 dark:text-slate-400">
          {node.curatorFullName ? (
            <div className="flex items-center gap-2">
              {node.curator?.photoUploadPath ? (
                <>
                  <img
                    src={`https://docflow.ung.uz/images/${node.curator.photoUploadPath}`}
                    alt={node.curatorFullName}
                    className="w-7 h-7 rounded-full object-cover flex-shrink-0 border border-gray-200 dark:border-slate-600"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div className="w-7 h-7 rounded-full bg-indigo-600/10 dark:bg-indigo-600/20 items-center justify-center flex-shrink-0 hidden">
                    <User size={11} className="text-indigo-600 dark:text-indigo-400" />
                  </div>
                </>
              ) : (
                <div className="w-7 h-7 rounded-full bg-indigo-600/10 dark:bg-indigo-600/20 flex items-center justify-center flex-shrink-0">
                  <User size={11} className="text-indigo-600 dark:text-indigo-400" />
                </div>
              )}
              <span className="truncate">{node.curatorFullName}</span>
            </div>
          ) : '—'}
        </td>
      </tr>

      {/* Animated children */}
      {hasChildren && (
        <AnimatedChildren open={open}>
          {node.children.map((child, childIndex) => (
            <TreeRow key={child.id} node={child} depth={depth + 1} search={search} index={index + childIndex + 1} />
          ))}
        </AnimatedChildren>
      )}
    </>
  );
}

/* ── Main page ──────────────────────────────────────── */
const BolimlarPage = () => {
  const { t } = useTranslation();
  const [selectedParent, setSelectedParent] = useState(null);
  const [search, setSearch]                 = useState('');
  const [page, setPage]                     = useState(0);
  const [pageSize, setPageSize]             = useState(20);

  const { data: parents = [] } = useQuery({
    queryKey: ['departments'],
    queryFn: fetchParents,
  });

  useEffect(() => {
    if (parents.length > 0 && !selectedParent) {
      setSelectedParent(parents[0]);
    }
  }, [parents]);

  const { data: dept, isLoading, isError, refetch } = useQuery({
    queryKey: ['dept-with-child', selectedParent?.orderDepartment],
    queryFn: () => fetchWithChild(selectedParent.orderDepartment),
    enabled: !!selectedParent,
  });

  useEffect(() => { setPage(0); }, [selectedParent, search, pageSize]);

  const allChildren = dept?.children ?? [];

  const filtered = search.trim()
    ? allChildren.filter(c => {
        const q = search.toLowerCase();
        const allNames = [
          c.localeName?.uz, c.localeName?.lt,
          c.localeName?.ru, c.localeName?.en,
          c.name,
        ].filter(Boolean).join(' ');
        return allNames.toLowerCase().includes(q) ||
          (c.children && nodeMatchesSearch(c.children, q));
      })
    : allChildren;

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated  = filtered.slice(page * pageSize, page * pageSize + pageSize);

  return (
    <div className="p-6 min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-indigo-600/10 dark:bg-indigo-600/20 flex items-center justify-center">
          <Building2 size={20} className="text-indigo-600 dark:text-indigo-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white leading-tight">{t('departments')}</h1>
          <p className="text-xs text-gray-500 dark:text-slate-400">{t('departmentsSubtitle')}</p>
        </div>
      </div>

      {/* Select + Search */}
      <div className="flex flex-wrap gap-3 mb-5">
        <SearchableOrgSelect
          parents={parents}
          value={selectedParent}
          onChange={(p) => { setSelectedParent(p); setSearch(''); }}
          placeholder={t('selectOrganization')}
        />

        {selectedParent && (
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search size={15} className="absolute left-3.5 top-3 text-gray-400 dark:text-slate-500 pointer-events-none" />
            <input
              type="text"
              placeholder={t('searchDepartment')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 outline-none focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors"
            />
          </div>
        )}
      </div>

      {/* Empty state */}
      {!selectedParent && (
        <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm gap-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600/10 dark:bg-indigo-600/20 flex items-center justify-center">
            <Building2 size={26} className="text-indigo-400 dark:text-indigo-500" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1">{t('orgNotSelected')}</p>
            <p className="text-xs text-gray-400 dark:text-slate-500">{t('orgNotSelectedHint')}</p>
          </div>
        </div>
      )}

      {/* Loading */}
      {selectedParent && isLoading && (
        <div className="flex items-center justify-center py-24 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm gap-3 text-gray-400 dark:text-slate-500">
          <RefreshCw size={20} className="animate-spin" />
          <span className="text-sm">{t('loading')}</span>
        </div>
      )}

      {/* Error */}
      {selectedParent && isError && (
        <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm gap-3">
          <AlertCircle size={28} className="text-red-400" />
          <p className="text-sm font-medium text-red-500 dark:text-red-400">{t('dataLoadError')}</p>
          <button
            onClick={() => refetch()}
            className="text-xs px-4 py-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
          >
            {t('retryLoad')}
          </button>
        </div>
      )}

      {/* Data */}
      {selectedParent && dept && !isLoading && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
              <thead>
                <tr className="border-b border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50">
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400 w-12">#</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">{t('nameUz')}</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">{t('nameLt')}</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">{t('nameRu')}</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">{t('nameEn')}</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">{t('curator')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                {paginated.length > 0 ? (
                  paginated.map((child, index) => (
                    <TreeRow key={child.id} node={child} depth={0} search={search} index={page * pageSize + index + 1} />
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-14 text-gray-400 dark:text-slate-500 text-sm">
                      {t('noDepartments')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {paginated.length > 0 && (
            <div className="px-4 py-3 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between">
              <div className="text-xs text-gray-400 dark:text-slate-500">
                {t('totalDepartments')}: <span className="font-semibold text-gray-600 dark:text-slate-300">{filtered.length}</span> {t('mainDepartments')}
                {search && ' (filtrlangan)'}
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <label className="text-xs text-gray-600 dark:text-slate-400">{t('show')}:</label>
                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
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
  );
};

export default BolimlarPage;
