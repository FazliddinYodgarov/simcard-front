import { memo, useState, useRef, useEffect } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import {
  Search, RefreshCw, User, Building2, X, CheckCircle, ChevronRight,
} from 'lucide-react';
import { employeeApi } from './api';

const IMG_BASE = 'https://docflow.ung.uz/images/';

/**
 * Xodim tanlash paneli: Tashkilot -> Bo'lim daraxti -> Xodim ro'yxati.
 * value = { id, name, photo }; tanlanganda onChange({ id, name, photo }).
 * `memo` bilan o'ralgan — value/onChange o'zgarmasa qayta render bo'lmaydi.
 */
function EmployeePicker({ value, onChange }) {
  const [selectedOrg, setOrg] = useState(null);
  const [selectedDept, setDept] = useState(null);
  const [expanded, setExpanded] = useState({});
  const [empSearch, setEmpSearch] = useState('');
  const [deptSearch, setDeptSearch] = useState('');
  const [empPage, setEmpPage] = useState(0);
  const [orgSearch, setOrgSearch] = useState('');
  const [showOrgDropdown, setShowOrgDropdown] = useState(false);
  const orgContainerRef = useRef(null);

  const { data: orgs = [] } = useQuery({ queryKey: ['orgs-pick'], queryFn: employeeApi.getOrgs });

  useEffect(() => {
    const handler = (e) => {
      if (orgContainerRef.current && !orgContainerRef.current.contains(e.target)) {
        setShowOrgDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filteredOrgs = orgSearch.trim()
    ? orgs.filter((o) => (o.nameUz || o.nameLt || o.nameRu || '').toLowerCase().includes(orgSearch.toLowerCase()))
    : orgs;

  const { data: deptData } = useQuery({
    queryKey: ['depts-pick', selectedOrg?.id],
    queryFn: () => employeeApi.getDepts(selectedOrg.id),
    enabled: !!selectedOrg,
  });

  const { data: empData, isFetching: empLoading } = useQuery({
    queryKey: ['emps-pick', selectedOrg?.id, selectedDept?.id, empSearch, empPage],
    queryFn: () => employeeApi.getEmps({ yurDepId: selectedOrg.id, depId: selectedDept?.id, search: empSearch, page: empPage }),
    enabled: !!selectedOrg,
    placeholderData: keepPreviousData,
  });

  const empList = empData?.list ?? empData?.content ?? (Array.isArray(empData) ? empData : []);
  const empTotal = empData?.total ?? empData?.totalElements ?? 0;

  const renderDeptNode = (dept, depth = 0) => {
    const name = dept.localeName?.lt || dept.localeName?.uz || dept.name || '';
    if (deptSearch && !name.toLowerCase().includes(deptSearch.toLowerCase())) return null;
    const hasKids = dept.children?.length > 0;
    const isExp = expanded[dept.id];
    const isActive = selectedDept?.id === dept.id;
    return (
      <div key={dept.id}>
        <div
          style={{ paddingLeft: 8 + depth * 14 }}
          className={`w-full flex items-start gap-1 text-xs transition-colors
            ${isActive
              ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-semibold'
              : 'text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800'}`}
        >
          {/* Chevron — faqat ochish/yopish */}
          {hasKids ? (
            <button
              type="button"
              onClick={() => setExpanded((p) => ({ ...p, [dept.id]: !p[dept.id] }))}
              className="mt-1.5 flex-shrink-0 p-0.5 rounded hover:bg-gray-200/70 dark:hover:bg-slate-700"
              title={isExp ? 'Yopish' : 'Ochish'}
            >
              <ChevronRight size={12} className={`transition-transform ${isExp ? 'rotate-90' : ''}`} />
            </button>
          ) : (
            <span className="inline-block w-4 flex-shrink-0" />
          )}
          {/* Nom — bo'limni tanlaydi (o'sha bo'limdagi xodimlar chiqadi) */}
          <button
            type="button"
            onClick={() => { setDept(dept); setEmpPage(0); }}
            className="flex-1 text-left py-2 pr-2 leading-snug"
          >
            {name}
          </button>
        </div>
        {hasKids && isExp && dept.children.map((c) => renderDeptNode(c, depth + 1))}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-slate-800/50 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">

      {/* Selected employee card */}
      {value?.id && (
        <div className="flex items-center gap-3 px-3 py-2.5 bg-indigo-50 dark:bg-indigo-900/20 border-b border-indigo-200 dark:border-indigo-800/50">
          {value.photo ? (
            <img src={`${IMG_BASE}${value.photo}`} alt="" className="w-8 h-8 rounded-full object-cover flex-shrink-0 border-2 border-indigo-300 dark:border-indigo-600" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-indigo-600/20 flex items-center justify-center flex-shrink-0">
              <User size={14} className="text-indigo-600 dark:text-indigo-400" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 truncate">{value.name}</p>
            <p className="text-[10px] text-indigo-500 dark:text-indigo-400">ID: {value.id}</p>
          </div>
          <button type="button" onClick={() => onChange(null)}
            className="flex-shrink-0 p-1 rounded text-indigo-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
            <X size={13} />
          </button>
        </div>
      )}

      {/* Org select */}
      <div className="p-2 border-b border-gray-200 dark:border-slate-700">
        <div className="relative" ref={orgContainerRef}>
          <Building2 size={13} className="absolute left-2.5 top-2.5 text-gray-400 pointer-events-none z-10" />
          <input
            type="text"
            placeholder={selectedOrg ? (selectedOrg.nameUz || selectedOrg.nameLt || selectedOrg.nameRu) : '— Tashkilot tanlang —'}
            value={orgSearch}
            onChange={(e) => { setOrgSearch(e.target.value); setShowOrgDropdown(true); }}
            onFocus={() => setShowOrgDropdown(true)}
            className="w-full pl-7 pr-7 py-2 rounded-lg bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-xs text-gray-800 dark:text-slate-200 outline-none"
          />
          {selectedOrg && (
            <button type="button"
              onClick={() => { setOrg(null); setOrgSearch(''); setDept(null); setEmpPage(0); }}
              className="absolute right-2 top-2 text-gray-400 hover:text-red-500 transition-colors z-10">
              <X size={13} />
            </button>
          )}
          {showOrgDropdown && filteredOrgs.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg z-20">
              {filteredOrgs.map((org) => (
                <button key={org.id} type="button"
                  onClick={() => { setOrg(org); setOrgSearch(''); setDept(null); setEmpPage(0); setShowOrgDropdown(false); }}
                  className={`w-full text-left px-3 py-2 text-xs hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors ${
                    selectedOrg?.id === org.id ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-gray-700 dark:text-slate-300'
                  }`}>
                  {org.nameUz || org.nameLt || org.nameRu || `ID: ${org.id}`}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {!selectedOrg ? (
        <div className="flex-1 flex items-center justify-center text-xs text-gray-400 dark:text-slate-500 py-8">
          Tashkilotni tanlang
        </div>
      ) : (
        <div className="flex flex-1 overflow-hidden" style={{ minHeight: 0 }}>
          {/* Dept tree */}
          <div className="w-72 flex-shrink-0 border-r border-gray-200 dark:border-slate-700 flex flex-col overflow-hidden">
            <div className="p-1.5 border-b border-gray-200 dark:border-slate-700">
              <input
                placeholder="Bo'lim..."
                value={deptSearch}
                onChange={(e) => setDeptSearch(e.target.value)}
                className="w-full px-2 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-xs outline-none text-gray-800 dark:text-slate-200 placeholder:text-gray-400"
              />
            </div>
            <div className="flex-1 overflow-y-auto">
              <button type="button" onClick={() => { setDept(null); setEmpPage(0); }}
                className={`w-full text-left px-3 py-2 text-xs transition-colors ${!selectedDept ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-gray-500 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800'}`}>
                Barchasi
              </button>
              {deptData?.children?.map((d) => renderDeptNode(d))}
            </div>
          </div>

          {/* Employee list */}
          <div className="flex-1 min-w-[200px] flex flex-col overflow-hidden">
            <div className="p-1.5 border-b border-gray-200 dark:border-slate-700">
              <div className="relative">
                <Search size={12} className="absolute left-2.5 top-2 text-gray-400 pointer-events-none" />
                <input
                  placeholder="Xodim qidirish..."
                  value={empSearch}
                  onChange={(e) => { setEmpSearch(e.target.value); setEmpPage(0); }}
                  className="w-full pl-7 pr-2 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-xs outline-none text-gray-800 dark:text-slate-200 placeholder:text-gray-400"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {empLoading ? (
                <div className="flex items-center justify-center py-10">
                  <RefreshCw size={16} className="animate-spin text-indigo-400" />
                </div>
              ) : empList.length === 0 ? (
                <div className="text-center py-10 text-xs text-gray-400">Xodim topilmadi</div>
              ) : (
                empList.map((emp) => {
                  const id = emp.employeeId ?? emp.id;
                  const name = emp.employeeFullName ?? `${emp.lastName ?? ''} ${emp.firstName ?? ''}`.trim();
                  const pos = emp.staffPositionName || emp.position || '';
                  const photo = emp.uploadPath || emp.photoUploadPath || emp.photo || null;
                  const isSelected = value?.id === id;
                  return (
                    <button key={id} type="button"
                      onClick={() => onChange({ id, name, photo })}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 transition-colors text-left ${isSelected ? 'bg-indigo-50 dark:bg-indigo-900/20' : 'hover:bg-gray-100 dark:hover:bg-slate-700/50'}`}>
                      {photo ? (
                        <img src={`${IMG_BASE}${photo}`} alt={name}
                          className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-gray-200 dark:border-slate-600"
                          onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                      ) : null}
                      <div className="w-8 h-8 rounded-full bg-indigo-600/10 dark:bg-indigo-600/20 flex items-center justify-center flex-shrink-0" style={{ display: photo ? 'none' : 'flex' }}>
                        <User size={13} className="text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={`text-xs font-medium truncate ${isSelected ? 'text-indigo-700 dark:text-indigo-300' : 'text-gray-800 dark:text-slate-200'}`}>{name}</p>
                        {pos && <p className="text-[10px] text-gray-400 dark:text-slate-500 truncate">{pos}</p>}
                      </div>
                      {isSelected && <CheckCircle size={13} className="text-indigo-500 flex-shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>

            {empTotal > 10 && (
              <div className="flex items-center justify-between px-3 py-1.5 border-t border-gray-200 dark:border-slate-700 text-[10px] text-gray-400">
                <button type="button" disabled={empPage === 0} onClick={() => setEmpPage((p) => p - 1)}
                  className="px-2 py-1 rounded disabled:opacity-30 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">‹</button>
                <span>{empPage + 1} / {Math.ceil(empTotal / 10)}</span>
                <button type="button" disabled={(empPage + 1) * 10 >= empTotal} onClick={() => setEmpPage((p) => p + 1)}
                  className="px-2 py-1 rounded disabled:opacity-30 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">›</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(EmployeePicker);
