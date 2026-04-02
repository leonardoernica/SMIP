'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  AlertOctagon,
  Info,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { FilterSidebar } from '@/features/dashboard/components/FilterSidebar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import { filterAlerts, CATEGORY_LABELS, SPHERE_LABELS, POWER_LABELS, STATUS_LABELS } from '@/lib/alerts';
import { useFilterStore } from '@/store/useFilterStore';
import { useEnrichedAlerts } from '@/hooks/useEnrichedAlerts';
import { FiltersFromURLProvider } from '@/hooks/FiltersFromURLProvider';
import { Severity } from '@/types';

// ── Severity config (shared semantics, UI-specific styling) ──────────────

const SEVERITY_META: Record<
  Severity,
  { badge: string; icon: typeof AlertTriangle; label: string }
> = {
  red: { badge: 'text-red-700 bg-red-50 border-red-200', icon: AlertOctagon, label: 'Crítico' },
  orange: { badge: 'text-orange-700 bg-orange-50 border-orange-200', icon: AlertTriangle, label: 'Relevante' },
  yellow: { badge: 'text-yellow-700 bg-yellow-50 border-yellow-200', icon: Info, label: 'Indício' },
};

const PAGE_SIZE = 10;

// ── Page ─────────────────────────────────────────────────────────────────

export default function AlertsPage() {
  // Filter state
  const sphere = useFilterStore((s) => s.sphere);
  const power = useFilterStore((s) => s.power);
  const severity = useFilterStore((s) => s.severity);
  const category = useFilterStore((s) => s.category);
  const pipelineStatus = useFilterStore((s) => s.pipelineStatus);
  const period = useFilterStore((s) => s.period);
  const valueRange = useFilterStore((s) => s.valueRange);
  const search = useFilterStore((s) => s.search);
  const resetFilters = useFilterStore((s) => s.resetFilters);

  // Enriched alerts (mock + status overrides from store)
  const enrichedAlerts = useEnrichedAlerts();
  const TOTAL = enrichedAlerts.length;

  // Pagination — clamp page when filtered results shrink
  const [page, setPage] = useState(0);

  // Derive filtered + sorted alerts
  const filteredAlerts = useMemo(() => {
    const sorted = [...enrichedAlerts].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    return filterAlerts(sorted, {
      category, sphere, power, severity, pipelineStatus, period, valueRange, search,
    });
  }, [enrichedAlerts, category, sphere, power, severity, pipelineStatus, period, valueRange, search]);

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

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredAlerts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = filteredAlerts.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);
  const clearAllFilters = () => resetFilters();

  // Derive active chips (human-readable)
  const activeChips = useMemo(() => {
    const chips: Array<{ label: string; onRemove?: () => void }> = [];

    if (search) {
      chips.push({
        label: `Busca: "${search}"`,
        onRemove: () => useFilterStore.getState().setSearch(undefined),
      });
    }
    if (category?.length) {
      for (const v of category) {
        chips.push({
          label: `Tipo: ${CATEGORY_LABELS[v] ?? v}`,
          onRemove: () => useFilterStore.getState().toggleFilter('category', v),
        });
      }
    }
    if (sphere?.length) {
      for (const v of sphere) {
        chips.push({
          label: `Esfera: ${SPHERE_LABELS[v] ?? v}`,
          onRemove: () => useFilterStore.getState().toggleFilter('sphere', v),
        });
      }
    }
    if (power?.length) {
      for (const v of power) {
        chips.push({
          label: `Poder: ${POWER_LABELS[v] ?? v}`,
          onRemove: () => useFilterStore.getState().toggleFilter('power', v),
        });
      }
    }
    if (severity?.length) {
      for (const v of severity) {
        chips.push({
          label: `Severidade: ${SEVERITY_META[v].label}`,
          onRemove: () => useFilterStore.getState().toggleFilter('severity', v),
        });
      }
    }
    if (pipelineStatus?.length) {
      for (const v of pipelineStatus) {
        chips.push({
          label: `Status: ${STATUS_LABELS[v as keyof typeof STATUS_LABELS] ?? v}`,
          onRemove: () => useFilterStore.getState().toggleFilter('pipelineStatus', v),
        });
      }
    }
    if (period) {
      chips.push({
        label: `Período: ${formatDate(period[0])} – ${formatDate(period[1])}`,
        onRemove: () => useFilterStore.getState().setPeriod(undefined),
      });
    }
    if (valueRange) {
      chips.push({
        label: `Valor: ${formatCurrency(valueRange[0])} – ${formatCurrency(valueRange[1])}`,
        onRemove: () => useFilterStore.getState().setValueRange(undefined),
      });
    }

    return chips;
  }, [search, category, sphere, power, severity, pipelineStatus, period, valueRange]);

  return (
    <div className="flex gap-8">
      <FiltersFromURLProvider />
      {/* Left: filter sidebar */}
      <div className="shrink-0">
        <FilterSidebar />
      </div>

      {/* Right: content */}
      <div className="flex-1 min-w-0 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Alertas</h1>
            <p className="text-sm text-slate-500 mt-1">
              Listagem operacional de alertas de integridade
              {' · '}
              <span className="font-medium text-slate-700">
                {filteredAlerts.length} de {TOTAL} alertas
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

        {/* Active filter chips */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
              Filtros ativos:
            </span>
            {activeChips.map((chip, i) => (
              <span
                key={`${chip.label}-${i}`}
                className="inline-flex items-center gap-1.5 text-xs bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-full"
              >
                {chip.label}
                {chip.onRemove && (
                  <button
                    onClick={chip.onRemove}
                    className="hover:text-blue-900 transition-colors"
                    aria-label={`Remover filtro ${chip.label}`}
                  >
                    <X size={12} />
                  </button>
                )}
              </span>
            ))}
          </div>
        )}

        {/* Table */}
        <Card>
          <CardHeader>
            <CardTitle>
              {pageItems.length > 0
                ? `Alertas (${pageItems.length})`
                : 'Alertas'}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {pageItems.length === 0 ? (
              <div className="py-16 text-center text-slate-400">
                <AlertTriangle size={40} className="mx-auto mb-4" />
                <p className="text-sm">Nenhum alerta encontrado com os filtros atuais.</p>
                {search && (
                  <p className="text-xs mt-1">Busca: &quot;{search}&quot;</p>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400 bg-slate-50/50">
                      <th className="text-left px-5 py-3 font-semibold">Status</th>
                      <th className="text-left px-5 py-3 font-semibold">Severidade</th>
                      <th className="text-left px-5 py-3 font-semibold">Score</th>
                      <th className="text-left px-5 py-3 font-semibold">Alerta</th>
                      <th className="text-left px-5 py-3 font-semibold">Órgão</th>
                      <th className="text-left px-5 py-3 font-semibold">Contrato</th>
                      <th className="text-left px-5 py-3 font-semibold">Valor</th>
                      <th className="text-left px-5 py-3 font-semibold">Data</th>
                      <th className="w-16 px-5 py-3 font-semibold" />
                    </tr>
                  </thead>
                  <tbody>
                    {pageItems.map((alert) => {
                      const meta = SEVERITY_META[alert.severity];
                      const Icon = meta.icon;
                      return (
                        <tr
                          key={alert.id}
                          className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors"
                        >
                          <td className="px-5 py-3.5">
                            <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                              {STATUS_LABELS[alert.status] ?? alert.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className={cn(
                              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border',
                              meta.badge
                            )}>
                              <Icon size={12} />
                              {meta.label}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-center">
                            <span className="text-sm font-semibold text-slate-700">
                              {alert.score}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <Link
                              href={`/alerts/${alert.id}`}
                              className="font-medium text-slate-900 hover:text-blue-600 transition-colors"
                            >
                              {alert.title}
                            </Link>
                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-1 max-w-xs">
                              {alert.summary}
                            </p>
                          </td>
                          <td className="px-5 py-3.5">
                            <p className="text-slate-700 text-xs">{alert.agency?.name ?? '—'}</p>
                            {alert.agency?.sphere && (
                              <p className="text-xs text-slate-400 mt-0.5 capitalize">
                                {alert.agency.sphere} · {alert.agency.power}
                              </p>
                            )}
                          </td>
                          <td className="px-5 py-3.5">
                            {alert.contract?.contractNumber ? (
                              <p className="text-slate-700 font-mono text-xs">
                                {alert.contract.contractNumber}
                              </p>
                            ) : (
                              <span className="text-slate-400 text-xs">—</span>
                            )}
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap">
                            <p className="text-slate-700 text-xs font-mono">
                              {alert.contract?.totalValue ? formatCurrency(alert.contract.totalValue) : '—'}
                            </p>
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap text-slate-500 text-xs">
                            {formatDate(alert.createdAt)}
                          </td>
                          <td className="px-5 py-3.5">
                            <Link
                              href={`/alerts/${alert.id}`}
                              className="text-blue-600 hover:text-blue-700 text-xs font-medium"
                            >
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

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
                <p className="text-xs text-slate-400">
                  Página {page + 1} de {totalPages}
                  {' '}
                  <span className="text-slate-300">·</span>
                  {' '}
                  {filteredAlerts.length} resultados
                </p>
                <div className="flex items-center gap-1">
                  <button
                    disabled={page === 0}
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    className={cn(
                      'p-1.5 rounded border border-slate-200 hover:bg-slate-50 transition-colors',
                      page === 0 && 'opacity-40 cursor-not-allowed hover:bg-transparent'
                    )}
                    aria-label="Página anterior"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setPage(i)}
                      className={cn(
                        'w-8 h-8 text-xs rounded border transition-colors',
                        i === page
                          ? 'bg-blue-600 border-blue-600 text-white font-medium'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      )}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                    className={cn(
                      'p-1.5 rounded border border-slate-200 hover:bg-slate-50 transition-colors',
                      page >= totalPages - 1 && 'opacity-40 cursor-not-allowed hover:bg-transparent'
                    )}
                    aria-label="Próxima página"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
