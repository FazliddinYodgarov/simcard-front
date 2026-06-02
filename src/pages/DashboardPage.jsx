import { useEffect, useRef } from 'react';
import {
  CreditCard, CheckCircle, PowerOff, Wallet, Signal, RefreshCw, AlertCircle, Inbox,
} from 'lucide-react';
import * as echarts from 'echarts';
import { useSimDashboard } from '../features/sim-cards';
import { useTheme } from '../hooks/useTheme';
import { formatSom } from '../utils/formatters';

const PALETTE = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

// Yorug'/tungi rejimga mos chart ranglari (yozuvlar tiniq chiqishi uchun).
const chartColors = (mode) => {
  const dark = mode === 'dark';
  return {
    text: dark ? '#f1f5f9' : '#1e293b',  // asosiy yozuvlar (operator nomi, qiymat)
    sub:  dark ? '#cbd5e1' : '#475569',  // o'q qiymatlari / legenda
    line: dark ? '#475569' : '#cbd5e1',  // o'q chiziqlari
    split: dark ? '#1e293b' : '#e5e7eb', // ichki to'rli chiziqlar
  };
};

/* ── KPI card ───────────────────────────────────────── */
function KpiCard({ icon: Icon, title, value, bg, fg, delay }) {
  return (
    <div
      className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-indigo-500/40 dark:hover:border-indigo-500/40 transition-all duration-300 animate-in fade-in slide-in-from-bottom-4"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'backwards' }}
    >
      <div className="flex items-center gap-4">
        <div className={`w-14 h-14 rounded-xl ${bg} flex items-center justify-center flex-shrink-0`}>
          <Icon className={`w-7 h-7 ${fg}`} />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500 dark:text-slate-400 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white truncate">{value}</h3>
        </div>
      </div>
    </div>
  );
}

/* ── Operatorlar bo'yicha (horizontal bar) ──────────── */
function OperatorBarChart({ operators }) {
  const ref = useRef(null);
  const { mode } = useTheme();

  useEffect(() => {
    if (!ref.current || !operators?.length) return;
    const c = chartColors(mode);
    const chart = echarts.init(ref.current);
    const sorted = [...operators].sort((a, b) => b.activeCount - a.activeCount);

    chart.setOption({
      backgroundColor: 'transparent',
      grid: { left: '2%', right: '8%', top: '4%', bottom: '2%', containLabel: true },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'none' },
        backgroundColor: 'rgba(15,23,42,0.96)', borderColor: '#334155', borderWidth: 1,
        textStyle: { color: '#f1f5f9', fontSize: 12 },
        formatter: (params) => {
          const op = sorted[params[0].dataIndex];
          return `<div style="font-weight:600;color:#f1f5f9;margin-bottom:4px">${op.operatorName}</div>
            <div style="color:#cbd5e1">Faol: <b style="color:#fff">${op.activeCount}</b></div>
            <div style="color:#cbd5e1">Abonent to'lovi: <b style="color:#fff">${formatSom(op.totalSubscriptionFee)}</b></div>`;
        },
      },
      xAxis: {
        type: 'value', minInterval: 1,
        axisLabel: { color: c.sub, fontSize: 11 },
        splitLine: { lineStyle: { color: c.split, type: 'dashed' } },
      },
      yAxis: {
        type: 'category', inverse: true,
        data: sorted.map((o) => o.operatorName),
        axisLabel: { color: c.text, fontSize: 12, fontWeight: 500 },
        axisLine: { lineStyle: { color: c.line } },
        axisTick: { show: false },
      },
      series: [{
        type: 'bar', barMaxWidth: 20,
        data: sorted.map((o) => o.activeCount),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#6366f1' }, { offset: 1, color: '#8b5cf6' },
          ]),
          borderRadius: [0, 5, 5, 0],
        },
        label: { show: true, position: 'right', color: c.text, fontSize: 12, fontWeight: 700 },
      }],
    });

    const onResize = () => chart.resize();
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); chart.dispose(); };
  }, [operators, mode]);

  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-sm h-full">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Operatorlar bo'yicha</h2>
      <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5 mb-2">Har bir operatordagi faol SIM kartalar</p>
      {operators?.length ? <div ref={ref} className="h-80" /> : <EmptyChart />}
    </div>
  );
}

/* ── Turlar bo'yicha (donut) ────────────────────────── */
function TypeDonutChart({ types }) {
  const ref = useRef(null);
  const { mode } = useTheme();
  const hasData = types?.some((t) => t.totalCount > 0);

  useEffect(() => {
    if (!ref.current || !hasData) return;
    const c = chartColors(mode);
    const chart = echarts.init(ref.current);

    chart.setOption({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(15,23,42,0.96)', borderColor: '#334155', borderWidth: 1,
        textStyle: { color: '#f1f5f9', fontSize: 12 },
        formatter: '{b}: <b>{c}</b> ({d}%)',
      },
      legend: { bottom: 0, icon: 'circle', textStyle: { color: c.text, fontSize: 12, fontWeight: 500 } },
      series: [{
        type: 'pie', radius: ['50%', '74%'], center: ['50%', '44%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: mode === 'dark' ? '#0f172a' : '#fff', borderWidth: 3 },
        label: { show: false }, labelLine: { show: false },
        data: types.map((t, i) => ({
          name: t.typeName, value: t.totalCount,
          itemStyle: { color: PALETTE[i % PALETTE.length] },
        })),
      }],
    });

    const onResize = () => chart.resize();
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); chart.dispose(); };
  }, [types, hasData, mode]);

  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-sm h-full">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Turlar bo'yicha</h2>
      <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5 mb-2">Telefon raqami turlari taqsimoti</p>
      {hasData ? <div ref={ref} className="h-80" /> : <EmptyChart />}
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="h-80 flex flex-col items-center justify-center text-gray-400 dark:text-slate-600 gap-2">
      <Inbox size={28} />
      <p className="text-sm">Ma'lumot yo'q</p>
    </div>
  );
}

/* ── Operatorlar jadvali ────────────────────────────── */
function OperatorTable({ operators }) {
  const rows = [...(operators || [])].sort((a, b) => b.totalSubscriptionFee - a.totalSubscriptionFee);
  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden h-full">
      <div className="px-5 py-4 border-b border-gray-100 dark:border-slate-800">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Operatorlar statistikasi</h2>
        <p className="text-xs text-gray-500 dark:text-slate-400 mt-0.5">Faol kartalar va abonent to'lovi</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50">
              <th className="text-left px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Operator</th>
              <th className="text-center px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Faol</th>
              <th className="text-right px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-slate-400">Abonent to'lovi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
            {rows.map((o, i) => (
              <tr key={`${o.operatorId}-${i}`} className="hover:bg-gray-50 dark:hover:bg-slate-800/40 transition-colors">
                <td className="px-5 py-2.5">
                  <span className="inline-flex items-center gap-2 text-gray-800 dark:text-slate-200">
                    <Signal size={13} className="text-cyan-500" />{o.operatorName}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-center">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400">{o.activeCount}</span>
                </td>
                <td className="px-5 py-2.5 text-right font-mono text-gray-700 dark:text-slate-300">{formatSom(o.totalSubscriptionFee)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── Turlar ro'yxati (progress) ─────────────────────── */
function TypeList({ types }) {
  const max = Math.max(1, ...(types || []).map((t) => t.totalCount));
  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 shadow-sm h-full">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-0.5">Turlar statistikasi</h2>
      <p className="text-xs text-gray-500 dark:text-slate-400 mb-4">Jami va faol kartalar soni</p>
      <div className="space-y-4">
        {(types || []).map((t, i) => (
          <div key={t.typeId}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-medium text-gray-700 dark:text-slate-300 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />
                {t.typeName}
              </span>
              <span className="text-xs text-gray-500 dark:text-slate-400">
                Faol: <b className="text-gray-700 dark:text-slate-200">{t.activeCount}</b> / Jami: <b className="text-gray-700 dark:text-slate-200">{t.totalCount}</b>
              </span>
            </div>
            <div className="h-2 rounded-full bg-gray-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full rounded-full transition-all" style={{ width: `${(t.totalCount / max) * 100}%`, background: PALETTE[i % PALETTE.length] }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Page ───────────────────────────────────────────── */
const DashboardPage = () => {
  const { data, isLoading, isError, refetch } = useSimDashboard();
  const d = data ?? {};

  const kpis = [
    { icon: CreditCard, title: 'Jami SIM kartalar', value: (d.totalSimCards ?? 0).toLocaleString('ru-RU'), bg: 'bg-indigo-100 dark:bg-indigo-900/30', fg: 'text-indigo-600 dark:text-indigo-400' },
    { icon: CheckCircle, title: 'Faol', value: (d.activeSimCards ?? 0).toLocaleString('ru-RU'), bg: 'bg-emerald-100 dark:bg-emerald-900/30', fg: 'text-emerald-600 dark:text-emerald-400' },
    { icon: PowerOff, title: 'Nofaol', value: (d.inactiveSimCards ?? 0).toLocaleString('ru-RU'), bg: 'bg-rose-100 dark:bg-rose-900/30', fg: 'text-rose-600 dark:text-rose-400' },
    { icon: Wallet, title: "Jami abonent to'lovi", value: formatSom(d.totalSubscriptionFee ?? 0), bg: 'bg-amber-100 dark:bg-amber-900/30', fg: 'text-amber-600 dark:text-amber-400' },
  ];

  return (
    <div className="p-6 min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">SIM kartalar boshqaruv tizimi — umumiy ko'rsatkichlar</p>
      </div>

      {isError ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800">
          <AlertCircle size={28} className="text-red-400" />
          <p className="text-sm font-medium text-red-500 dark:text-red-400">Statistikani yuklashda xatolik</p>
          <button onClick={() => refetch()} className="text-xs px-4 py-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-500 hover:bg-red-100 transition-colors">
            Qayta urinish
          </button>
        </div>
      ) : isLoading ? (
        <div className="flex items-center justify-center py-32 gap-3 text-gray-400 dark:text-slate-500">
          <RefreshCw size={20} className="animate-spin" /><span className="text-sm">Yuklanmoqda...</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {kpis.map((k, i) => <KpiCard key={k.title} {...k} delay={i * 80} />)}
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7"><OperatorBarChart operators={d.operatorStatistics} /></div>
            <div className="lg:col-span-5"><TypeDonutChart types={d.typeStatistics} /></div>
          </div>

          {/* Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7"><OperatorTable operators={d.operatorStatistics} /></div>
            <div className="lg:col-span-5"><TypeList types={d.typeStatistics} /></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
