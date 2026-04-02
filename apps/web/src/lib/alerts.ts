/**
 * Shared alert utilities — filtros, labels, helpers.
 *
 * Centraliza lógica comum para dashboard, alerts page e demais telas.
 */

import type { Alert, Severity, PipelineStatus } from '@/types';
import {
  Radar,
  Loader2,
  GitMerge,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { ComponentType } from 'react';

// ── Pipeline status labels & icons ─────────────────────────────────────

export const PIPELINE_STEPS: PipelineStatus[] = [
  'detected',
  'enriching',
  'cross_checked',
  'ready',
  'suppressed',
];

export const STATUS_LABELS: Record<PipelineStatus, string> = {
  detected: 'Detectado',
  enriching: 'Em enriquecimento',
  cross_checked: 'Validado por cross-check',
  insufficient_evidence: 'Evidência insuficiente',
  ready: 'Pronto para exposição',
  suppressed: 'Suprimido',
};

export const STATUS_META: Record<
  PipelineStatus,
  { label: string; icon: ComponentType<{ size: number; className?: string }>; color: string; bg: string }
> = {
  detected: {
    label: 'Detectado',
    icon: Radar,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
  },
  enriching: {
    label: 'Em enriquecimento',
    icon: Loader2,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
  },
  cross_checked: {
    label: 'Validado por cross-check',
    icon: GitMerge,
    color: 'text-violet-600',
    bg: 'bg-violet-50',
  },
  insufficient_evidence: {
    label: 'Evidência insuficiente',
    icon: AlertTriangle,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
  },
  ready: {
    label: 'Pronto para exposição',
    icon: CheckCircle2,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
  suppressed: {
    label: 'Suprimido por inconsistência',
    icon: XCircle,
    color: 'text-red-600',
    bg: 'bg-red-50',
  },
};

export function getStatusLabel(status: PipelineStatus): string {
  return STATUS_LABELS[status] ?? (status as string);
}

// ── Category / institution labels ──────────────────────────────────────

export const CATEGORY_LABELS: Record<string, string> = {
  contract: 'Contrato',
  company: 'Empresa',
  procurement_process: 'Licitação',
  payment: 'Pagamento',
};

export const SPHERE_LABELS: Record<string, string> = {
  federal: 'Federal',
  state: 'Estadual',
  municipal: 'Municipal',
};

export const POWER_LABELS: Record<string, string> = {
  executive: 'Executivo',
  legislative: 'Legislativo',
  judiciary: 'Judiciário',
};

// ── Filtering ──────────────────────────────────────────────────────────

export interface AlertFilterOptions {
  category?: string[];
  sphere?: string[];
  power?: string[];
  severity?: Severity[];
  reviewStatus?: PipelineStatus[];
  pipelineStatus?: PipelineStatus[];
  period?: [string, string];
  valueRange?: [number, number];
  search?: string;
}

function matchesSearch(alert: Alert, q: string): boolean {
  const lower = q.toLowerCase();
  return (
    alert.title.toLowerCase().includes(lower) ||
    alert.summary.toLowerCase().includes(lower) ||
    (alert.agency?.name?.toLowerCase().includes(lower) ?? false) ||
    alert.primaryRuleCode.toLowerCase().includes(lower) ||
    (alert.contract?.contractNumber?.toLowerCase().includes(lower) ?? false)
  );
}

function matchesValueRange(alert: Alert, range: [number, number]): boolean {
  const val = alert.contract?.totalValue;
  if (val == null) return false;
  return val >= range[0] && val <= range[1];
}

function matchesPeriod(alert: Alert, period: [string, string]): boolean {
  const d = alert.createdAt.split('T')[0];
  return d >= period[0] && d <= period[1];
}

export function filterAlerts(alerts: Alert[], filters: AlertFilterOptions): Alert[] {
  // Merge reviewStatus and pipelineStatus into a single array
  const statuses = (filters.reviewStatus?.length ? filters.reviewStatus : filters.pipelineStatus) as PipelineStatus[] | undefined;

  return alerts.filter((a) => {
    if (filters.search && !matchesSearch(a, filters.search)) return false;
    if (filters.category?.length && !filters.category.includes(a.entityType)) return false;
    if (filters.sphere?.length && !a.agency?.sphere) return false;
    if (filters.sphere?.length && !filters.sphere.includes(a.agency!.sphere)) return false;
    if (filters.power?.length && !a.agency?.power) return false;
    if (filters.power?.length && !filters.power.includes(a.agency!.power)) return false;
    if (filters.severity?.length && !filters.severity.includes(a.severity)) return false;
    if (statuses?.length && !statuses.includes(a.status)) return false;
    if (filters.valueRange && !matchesValueRange(a, filters.valueRange)) return false;
    if (filters.period && !matchesPeriod(a, filters.period)) return false;
    return true;
  });
}
