'use client';

import { AlertTimelineEvent, AlertTimelineEventType, PipelineStatus } from '@/types';
import { cn } from '@/lib/utils';
import {
  Clock,
  Radar,
  Play,
  GitBranch,
  FileCheck,
  Bot,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Link2,
} from 'lucide-react';
import { STATUS_META } from '@/lib/alerts';

// ── Event type metadata ─────────────────────────────────────────────────

const EVENT_TYPE_META: Record<
  AlertTimelineEventType,
  {
    label: string;
    icon: typeof Clock;
    color: string;
    bg: string;
    border: string;
    bgDot: string;
  }
> = {
  alert_detected: {
    label: 'Detecção',
    icon: Radar,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    bgDot: 'bg-blue-100',
  },
  pipeline_started: {
    label: 'Pipeline iniciado',
    icon: Play,
    color: 'text-amber-600',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    bgDot: 'bg-amber-100',
  },
  pipeline_stage_changed: {
    label: 'Mudança de estágio',
    icon: GitBranch,
    color: 'text-violet-600',
    bg: 'bg-violet-50',
    border: 'border-violet-200',
    bgDot: 'bg-violet-100',
  },
  evidence_linked: {
    label: 'Evidência vinculada',
    icon: Link2,
    color: 'text-teal-600',
    bg: 'bg-teal-50',
    border: 'border-teal-200',
    bgDot: 'bg-teal-100',
  },
  agent_execution_completed: {
    label: 'Agente concluído',
    icon: Bot,
    color: 'text-indigo-600',
    bg: 'bg-indigo-50',
    border: 'border-indigo-200',
    bgDot: 'bg-indigo-100',
  },
  insufficient_evidence_flagged: {
    label: 'Evidência insuficiente',
    icon: AlertTriangle,
    color: 'text-orange-600',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    bgDot: 'bg-orange-100',
  },
  ready_for_exposure: {
    label: 'Pronto',
    icon: CheckCircle2,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    bgDot: 'bg-emerald-100',
  },
  suppressed: {
    label: 'Suprimido',
    icon: XCircle,
    color: 'text-red-600',
    bg: 'bg-red-50',
    border: 'border-red-200',
    bgDot: 'bg-red-100',
  },
};

// ── Time formatter ──────────────────────────────────────────────────────

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mo} ${hh}:${mm} UTC`;
}

// ── Timeline Event Row ──────────────────────────────────────────────────

function TimelineEventCard({ event }: { event: AlertTimelineEvent }) {
  const meta = EVENT_TYPE_META[event.type];
  const Icon = meta.icon;

  return (
    <div className="relative pl-6 border-l-2 border-slate-200 last:border-l-transparent">
      {/* Timeline dot */}
      <div
        className={cn(
          'absolute -left-[9px] top-5 w-4 h-4 rounded-full border-2 bg-white border-slate-300',
        )}
      >
        <div className={cn('w-full h-full rounded-full flex items-center justify-center', meta.bgDot)}>
          <Icon size={10} className={meta.color} />
        </div>
      </div>

      {/* Card */}
      <div className="bg-white border border-slate-200 rounded-lg p-3.5 mb-3 last:mb-0 transition-colors hover:bg-slate-50">
        {/* Header: event type + timestamp */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border uppercase tracking-wide',
              meta.bg,
              meta.color,
              meta.border,
            )}
          >
            <Icon size={10} />
            {meta.label}
          </span>
          <span className="text-[10px] text-slate-400 font-mono shrink-0 flex items-center gap-1">
            <Clock size={10} />
            {formatTimestamp(event.timestamp)}
          </span>
        </div>

        {/* Title + description */}
        <p className="text-sm font-semibold text-slate-800 mb-0.5">
          {event.title}
        </p>
        <p className="text-xs text-slate-600 leading-relaxed">
          {event.description}
        </p>

        {/* Footer: status, evidence, trail reference */}
        {(event.resultingPipelineStatus ||
          (event.relatedEvidenceIds?.length ?? 0) > 0 ||
          event.relatedAgentTrailId) && (
          <div className="flex flex-wrap items-center gap-2 mt-2.5 pt-2.5 border-t border-slate-100">
            {/* Resulting status */}
            {event.resultingPipelineStatus && (
              <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                <ArrowRight size={10} />
                <span className="font-medium">Status:</span>
                <StatusTag status={event.resultingPipelineStatus} />
              </span>
            )}

            {/* Evidence count */}
            {event.relatedEvidenceIds && event.relatedEvidenceIds.length > 0 && (
              <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                <FileCheck size={10} />
                <span className="font-mono">{event.relatedEvidenceIds.length}</span> evidência{event.relatedEvidenceIds.length > 1 ? 's' : ''}
              </span>
            )}

            {/* Agent Trail reference */}
            {event.relatedAgentTrailId && (
              <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                <Bot size={10} />
                <span className="font-mono">{event.relatedAgentTrailId.slice(0, 16)}…</span>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Pipeline Status Tag ────────────────────────────────────────────────

function StatusTag({ status }: { status: PipelineStatus }) {
  const meta = STATUS_META[status as keyof typeof STATUS_META];
  if (!meta) {
    return <span className="font-mono text-slate-500">{status}</span>;
  }
  const StatusIcon = meta.icon;

  return (
    <span className={cn('inline-flex items-center gap-0.5 font-medium', meta.color)}>
      <StatusIcon size={10} />
      {meta.label}
    </span>
  );
}

// ── Main AlertTimeline Component ────────────────────────────────────────

export function AlertTimeline({ events }: { events: AlertTimelineEvent[] }) {
  if (events.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
        <Clock size={24} className="mx-auto mb-2 text-slate-300" />
        <p className="text-sm text-slate-500 font-medium">
          Nenhum evento registrado na timeline deste alerta.
        </p>
        <p className="text-xs text-slate-400 mt-1">
          O ciclo de vida do alerta ainda não gerou eventos cronológicos.
        </p>
      </div>
    );
  }

  // Events are already sorted chronologically by design (mocks)
  const eventCountText =
    events.length === 1 ? '1 evento' : `${events.length} eventos`;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Clock size={12} />
          Timeline do Alerta
          <span className="font-normal lowercase text-slate-400">
            ({eventCountText})
          </span>
        </span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      {/* Legend */}
      <div className="mb-4 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200">
        <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wide mb-1.5">
          Tipos de evento
        </p>
        <div className="flex flex-wrap gap-1.5">
          {(
            Object.entries(EVENT_TYPE_META) as [
              AlertTimelineEventType,
              (typeof EVENT_TYPE_META)[AlertTimelineEventType],
            ][]
          ).map(([type, meta]) => {
            const Icon = meta.icon;
            return (
              <span
                key={type}
                title={meta.label}
                className={cn(
                  'inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-semibold border',
                  meta.bg,
                  meta.color,
                  meta.border,
                )}
              >
                <Icon size={8} />
                {meta.label}
              </span>
            );
          })}
        </div>
      </div>

      {/* Event rows */}
      <div className="pl-1">
        {events.map((event) => (
          <TimelineEventCard key={event.id} event={event} />
        ))}
      </div>
    </div>
  );
}
