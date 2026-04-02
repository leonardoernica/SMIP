'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { KPICards } from '@/features/dashboard/components/KPICards';
import { FilterSidebar } from '@/features/dashboard/components/FilterSidebar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import { filterAlerts } from '@/lib/alerts';
import { useFilterStore } from '@/store/useFilterStore';
import { useEnrichedAlerts } from '@/hooks/useEnrichedAlerts';
import { FiltersFromURLProvider } from '@/hooks/FiltersFromURLProvider';
import { Severity } from '@/types';
import { ArrowRight, AlertTriangle, AlertOctagon, Info } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

// ── Severity config ──────────────────────────────────────────────────────

const SEVERITY_META: Record<
  Severity,
  { color: string; icon: typeof AlertTriangle; label: string }
> = {
  red: { color: '#ef4444', icon: AlertOctagon, label: 'Crítico' },
  orange: { color: '#f97316', icon: AlertTriangle, label: 'Relevante' },
  yellow: { color: '#eab308', icon: Info, label: 'Indício' },
};

function getSeverityColor(severity: Severity): string {
  switch (severity) {
    case 'red':
      return 'text-red-700 bg-red-50 border-red-200';
    case 'orange':
      return 'text-orange-700 bg-orange-50 border-orange-200';
    case 'yellow':
      return 'text-yellow-700 bg-yellow-50 border-yellow-200';
  }
}

function getSeverityLabel(severity: Severity): string {
  return SEVERITY_META[severity].label;
}

// ── Chart components ─────────────────────────────────────────────────────

function DistributionChart({
  data,
}: {
  data: { name: string; count: number; color: string }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={140}>
      <BarChart data={data} barSize={32}>
        <XAxis
          dataKey="name"
          tick={{ fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 10 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
        />
        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
          {data.map((entry) => (
            <Cell key={entry.name} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function TimeseriesChart({
  data,
}: {
  data: { date: string; count: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={160}>
      <BarChart data={data} barSize={14}>
        <XAxis
          dataKey="date"
          tick={{ fontSize: 9 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 10 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
        />
        <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// ── Dashboard Page ───────────────────────────────────────────────────────

export default function DashboardPage() {
  const sphere = useFilterStore((s) => s.sphere);
  const power = useFilterStore((s) => s.power);
  const severity = useFilterStore((s) => s.severity);
  const category = useFilterStore((s) => s.category);
  const pipelineStatus = useFilterStore((s) => s.pipelineStatus);
  const period = useFilterStore((s) => s.period);
  const valueRange = useFilterStore((s) => s.valueRange);
  const search = useFilterStore((s) => s.search);
  const resetFilters = useFilterStore((s) => s.resetFilters);
  const enrichedAlerts = useEnrichedAlerts();

  // Single memoized derivation: filtered alerts
  const filteredAlerts = useMemo(() => filterAlerts(enrichedAlerts, {
    category, sphere, power, severity, pipelineStatus, period, valueRange, search,
  }), [enrichedAlerts, category, sphere, power, severity, pipelineStatus, period, valueRange, search]);

  const activeCount = useMemo(() => {
    let c = 0;
    if (category) c += category.length;
    if (sphere) c += sphere.length;
    if (power) c += power.length;
    if (severity) c += severity.length;
    if (pipelineStatus) c += pipelineStatus.length;
    if (period) c++;
    if (valueRange) c++;
    if (search) c++;
    return c;
  }, [category, sphere, power, severity, pipelineStatus, period, valueRange, search]);

  const kpis = useMemo(() => ({
    totalAlerts: filteredAlerts.length,
    redAlerts: filteredAlerts.filter((a) => a.severity === 'red').length,
    orangeAlerts: filteredAlerts.filter((a) => a.severity === 'orange').length,
    yellowAlerts: filteredAlerts.filter((a) => a.severity === 'yellow').length,
  }), [filteredAlerts]);

  const bySeverityChart = useMemo(() => {
    const counts: Record<Severity, number> = { red: 0, orange: 0, yellow: 0 };
    for (const a of filteredAlerts) counts[a.severity]++;
    return (['red', 'orange', 'yellow'] as Severity[]).map((sev) => ({
      name: getSeverityLabel(sev),
      count: counts[sev],
      color: SEVERITY_META[sev].color,
    }));
  }, [filteredAlerts]);

  const byPowerChart = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const a of filteredAlerts) {
      const p = a.agency?.power ?? 'unknown';
      counts[p] = (counts[p] || 0) + 1;
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([p, count]) => ({
      name: p === 'executive' ? 'Executivo' : p === 'legislative' ? 'Legislativo' : p === 'judiciary' ? 'Judiciário' : p,
      count,
      color: '#6366f1',
    }));
  }, [filteredAlerts]);

  const timeseries = useMemo(() => {
    const dates = [...new Set(filteredAlerts.map((a) => a.createdAt.split('T')[0]))].sort().slice(-14);
    return dates.map((date) => ({
      date: formatDate(date),
      count: filteredAlerts.filter((a) => a.createdAt.startsWith(date)).length,
    }));
  }, [filteredAlerts]);

  const clearAllFilters = () => resetFilters();

  return (
    <div className="flex gap-8">
      <FiltersFromURLProvider />
      <div className="shrink-0">
        <FilterSidebar />
      </div>

      <div className="flex-1 min-w-0 space-y-8">
        {/* Page header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
            <p className="text-sm text-slate-500 mt-1">
              Visão geral dos alertas de integridade pública
              {' · '}
              <span className="font-medium text-slate-700">
                {filteredAlerts.length} de {enrichedAlerts.length} alertas
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            {activeCount > 0 && (
              <button
                onClick={clearAllFilters}
                className="text-xs bg-red-50 text-red-600 hover:bg-red-100 font-medium px-2.5 py-1 rounded-full transition-colors"
              >
                Limpar {activeCount} filtro{activeCount > 1 ? 's' : ''}
              </button>
            )}
          </div>
        </div>

        {/* KPI Cards */}
        <KPICards kpis={kpis} />

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader><CardTitle>Por Severidade</CardTitle></CardHeader>
            <CardContent><DistributionChart data={bySeverityChart} /></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Por Poder</CardTitle></CardHeader>
            <CardContent><DistributionChart data={byPowerChart} /></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Últimos 14 dias</CardTitle></CardHeader>
            <CardContent><TimeseriesChart data={timeseries} /></CardContent>
          </Card>
        </div>

        {/* Recent alerts table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Alertas Recentes</CardTitle>
            <Link
              href="/alerts"
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium"
            >
              Ver todos <ArrowRight size={14} />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {filteredAlerts.length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <AlertTriangle size={32} className="mx-auto mb-3" />
                <p className="text-sm">Nenhum alerta encontrado com os filtros atuais.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400 bg-slate-50/50">
                      <th className="text-left px-6 py-3 font-semibold">Severidade</th>
                      <th className="text-left px-6 py-3 font-semibold">Alerta</th>
                      <th className="text-left px-6 py-3 font-semibold">Órgão</th>
                      <th className="text-left px-6 py-3 font-semibold">Contrato</th>
                      <th className="text-left px-6 py-3 font-semibold">Regra</th>
                      <th className="text-left px-6 py-3 font-semibold">Data</th>
                      <th className="w-16 px-6 py-3 font-semibold" />
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAlerts.map((alert) => {
                      const SeverityIcon = SEVERITY_META[alert.severity].icon;
                      return (
                        <tr key={alert.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <td className="px-6 py-4">
                            <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border', getSeverityColor(alert.severity))}>
                              <SeverityIcon size={12} />
                              {getSeverityLabel(alert.severity)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-medium text-slate-900">{alert.title}</p>
                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-1 max-w-md">{alert.summary}</p>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-slate-700">{alert.agency?.name ?? '—'}</p>
                            {alert.agency?.sphere && (
                              <p className="text-xs text-slate-400 mt-0.5 capitalize">{alert.agency.sphere} · {alert.agency.power}</p>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            {alert.contract?.contractNumber ? (
                              <div>
                                <p className="text-slate-700 font-mono text-xs">{alert.contract.contractNumber}</p>
                                <p className="text-xs text-slate-400 mt-0.5">
                                  {formatCurrency(alert.contract.totalValue ?? 0)}
                                </p>
                              </div>
                            ) : <span className="text-slate-400">—</span>}
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-xs font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                              {alert.primaryRuleCode.length > 25 ? alert.primaryRuleCode.slice(0, 22) + '…' : alert.primaryRuleCode}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-500 text-xs whitespace-nowrap">
                            {formatDate(alert.createdAt)}
                          </td>
                          <td className="px-6 py-4">
                            <Link href={`/alerts/${alert.id}`} className="text-blue-600 hover:text-blue-700 text-xs font-medium">
                              Detalhe
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
