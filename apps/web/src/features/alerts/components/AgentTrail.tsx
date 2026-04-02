'use client';

import { AgentTrailEntry, AgentContributionType, PipelineStatus } from '@/types';
import { cn } from '@/lib/utils';
import {
  CheckCircle,
  AlertTriangle,
  XCircle,
  SkipForward,
  Bot,
  Wrench,
  Clock,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  ShieldCheck,
  Minus,
} from 'lucide-react';
import { STATUS_META } from '@/lib/alerts';

// ── Execution status visual mapping ──────────────────────────────────────

const EXEC_STATUS_CONFIG: Record<
  AgentTrailEntry['executionStatus'],
  { label: string; icon: typeof CheckCircle; bg: string; text: string; border: string }
> = {
  success: {
    label: 'Sucesso',
    icon: CheckCircle,
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
  },
  warning: {
    label: 'Parcial',
    icon: AlertTriangle,
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    border: 'border-orange-200',
  },
  failed: {
    label: 'Falha',
    icon: XCircle,
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
  },
  skipped: {
    label: 'Ignorado',
    icon: SkipForward,
    bg: 'bg-slate-50',
    text: 'text-slate-500',
    border: 'border-slate-200',
  },
};

// ── Stage label helper ───────────────────────────────────────────────────

const STAGE_LABELS: Record<PipelineStatus, string> = {
  detected: 'Detecção',
  enriching: 'Enriquecimento',
  cross_checked: 'Cross-check',
  insufficient_evidence: 'Evidência insuf.',
  ready: 'Pronto',
  suppressed: 'Suprimido',
};

// ── Contribution type metadata ───────────────────────────────────────────

const CONTRIBUTION_META: Record<
  AgentContributionType,
  {
    label: string;
    icon: typeof ArrowRight;
    bg: string;
    text: string;
    border: string;
    description: string;
  }
> = {
  stage_changed: {
    label: 'Alterou estágio',
    icon: ArrowRight,
    bg: 'bg-violet-50',
    text: 'text-violet-700',
    border: 'border-violet-200',
    description: 'Esta execução promoveu a transição de um estágio para outro no pipeline.',
  },
  enriched: {
    label: 'Enriqueceu contexto',
    icon: Minus,
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    description: 'Esta execução adicionou contexto ao alerta sem alterar o estágio do pipeline.',
  },
  insufficient: {
    label: 'Evidência insuficiente',
    icon: AlertTriangle,
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    border: 'border-orange-200',
    description: 'Esta execução resultou em insuficiência de evidência para o pipeline continuar.',
  },
  suppressed: {
    label: 'Supressão',
    icon: XCircle,
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
    description: 'Esta execução resultou na supressão deste alerta.',
  },
};

// ── Time formatter ──────────────────────────────────────────────────────

function formatTime(iso: string): string {
  const d = new Date(iso);
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mo} ${hh}:${mm} UTC`;
}

function formatDuration(start: string, end?: string): string | null {
  if (!end) return null;
  const diffMs = new Date(end).getTime() - new Date(start).getTime();
  if (diffMs <= 0) return null;
  const secs = Math.round(diffMs / 1000);
  if (secs < 60) return `~${secs}s`;
  const mins = Math.floor(secs / 60);
  const remSecs = secs % 60;
  return remSecs > 0 ? `~${mins}m ${remSecs}s` : `~${mins}m`;
}

// ── Transition arrow badge ───────────────────────────────────────────────

function TransitionBadge({ from, to }: { from: PipelineStatus; to: PipelineStatus }) {
  const fromMeta = STATUS_META[from as keyof typeof STATUS_META];
  const toMeta = STATUS_META[to as keyof typeof STATUS_META];

  return (
    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-violet-50 border border-violet-200 text-xs">
      <span className={cn('font-medium', fromMeta?.color ?? 'text-slate-500')}>
        {STAGE_LABELS[from] ?? from}
      </span>
      {to === 'insufficient_evidence' || to === 'suppressed' ? (
        <ArrowDownRight size={12} className="text-red-500" />
      ) : (
        <ArrowUpRight size={12} className="text-emerald-500" />
      )}
      <span className={cn('font-medium', toMeta?.color ?? 'text-slate-500')}>
        {STAGE_LABELS[to] ?? to}
      </span>
    </div>
  );
}

// ── Contribution badge ───────────────────────────────────────────────────

function ContributionBadge({ type }: { type: AgentContributionType }) {
  const meta = CONTRIBUTION_META[type];
  const Icon = meta.icon;

  return (
    <span
      title={meta.description}
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border',
        meta.bg,
        meta.text,
        meta.border,
      )}
    >
      {type === 'stage_changed' && <ShieldCheck size={10} />}
      {type !== 'stage_changed' && <Icon size={10} />}
      {meta.label}
    </span>
  );
}

// ── Stage transition connector (rendered between trail entries) ───────────

function StageConnector({
  fromStatus,
  toStatus,
}: {
  fromStatus?: PipelineStatus;
  toStatus?: PipelineStatus;
}) {
  if (!fromStatus || !toStatus) return null;
  if (fromStatus === toStatus) {
    // Same stage — subtle connector, no visual transition
    return (
      <div className="flex items-center gap-2 pl-4 -mt-1 mb-1">
        <div className="w-0.5 h-4 bg-slate-200" />
        <span className="text-[10px] text-slate-400">mesmo estágio</span>
      </div>
    );
  }

  const isDecline = toStatus === 'insufficient_evidence' || toStatus === 'suppressed';

  return (
    <div className="flex items-center gap-2 pl-4 -mt-1 mb-1">
      <div
        className={cn(
          'w-0.5 h-4',
          isDecline ? 'bg-red-300' : 'bg-violet-300',
        )}
      />
      <span
        className={cn(
          'text-[10px] font-medium',
          isDecline ? 'text-red-500' : 'text-violet-600',
        )}
      >
        {isDecline ? '↓ decaimento de evidência' : '→ avanço de estágio'}
      </span>
    </div>
  );
}

// ── Trail Entry Card ─────────────────────────────────────────────────────

function TrailEntryCard({
  entry,
  isDecisive,
}: {
  entry: AgentTrailEntry;
  isDecisive: boolean;
}) {
  const statusCfg = EXEC_STATUS_CONFIG[entry.executionStatus];
  const StatusIcon = statusCfg.icon;
  const stageMeta = STATUS_META[entry.pipelineStage as keyof typeof STATUS_META];

  return (
    <div
      className={cn(
        'relative pl-6 border-l-2',
        statusCfg.border,
      )}
    >
      {/* Timeline dot */}
      <div
        className={cn(
          'absolute -left-[9px] top-5 w-4 h-4 rounded-full border-2 bg-white',
          statusCfg.border,
          statusCfg.text,
          isDecisive && 'ring-2 ring-violet-200',
        )}
      >
        <StatusIcon size={10} className="mx-auto mt-0.5" />
      </div>

      {/* Card */}
      <div
        className={cn(
          'bg-white border rounded-lg p-4 mb-4 last:mb-0 transition-colors hover:bg-slate-50',
          isDecisive ? 'border-violet-300 bg-violet-[0.5%]' : 'border-slate-200',
        )}
      >
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <Bot size={14} className="text-violet-600 shrink-0" />
              <span className="text-sm font-semibold text-slate-900">
                {entry.agentName}
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {entry.agentRole}
            </p>
          </div>
          {/* Status badge */}
          <span
            className={cn(
              'inline-flex items-center gap-1 shrink-0 px-2 py-0.5 rounded-full text-xs font-medium border',
              statusCfg.bg,
              statusCfg.text,
              statusCfg.border,
            )}
          >
            <StatusIcon size={10} />
            {statusCfg.label}
          </span>
        </div>

        {/* Metadata row */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-3 text-xs">
          {/* Pipeline stage */}
          <span className="inline-flex items-center gap-1 text-slate-600">
            <ArrowRight size={12} className={stageMeta?.color ?? 'text-slate-400'} />
            <span className="font-medium">Etapa:</span>
            <span className={stageMeta?.color ?? 'text-slate-600'}>
              {STAGE_LABELS[entry.pipelineStage] ?? entry.pipelineStage}
            </span>
          </span>

          {/* Tool */}
          <span className="inline-flex items-center gap-1 text-slate-600">
            <Wrench size={12} />
            <span className="font-medium">Tool:</span>
            <span className="font-mono">{entry.toolName}</span>
          </span>

          {/* Timestamps */}
          <span className="inline-flex items-center gap-1 text-slate-500">
            <Clock size={12} />
            <span>{formatTime(entry.startedAt)}</span>
            {entry.finishedAt && (
              <>
                <span>→</span>
                <span>{formatTime(entry.finishedAt)}</span>
                {formatDuration(entry.startedAt, entry.finishedAt) && (
                  <span className="text-slate-400 font-mono">
                    ({formatDuration(entry.startedAt, entry.finishedAt)})
                  </span>
                )}
              </>
            )}
          </span>
        </div>

        {/* Contribution type + stage transition */}
        {entry.contributionType && (
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <ContributionBadge type={entry.contributionType} />
            {entry.stageTransition && (
              <TransitionBadge
                from={entry.stageTransition.from}
                to={entry.stageTransition.to}
              />
            )}
          </div>
        )}

        {/* Summary */}
        <p className="text-xs text-slate-700 leading-relaxed mb-2">
          {entry.summary}
        </p>

        {/* Notes (when present) */}
        {entry.notes && (
          <p className="text-xs text-orange-600 bg-orange-50 border border-orange-100 rounded px-3 py-1.5 mb-2">
            <AlertTriangle size={10} className="inline mr-1 -mt-0.5" />
            {entry.notes}
          </p>
        )}

        {/* Evidence IDs */}
        {entry.evidenceIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-400">Evidências:</span>
            {entry.evidenceIds.map((evId) => (
              <span
                key={evId}
                className="text-xs font-mono bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded border border-blue-100"
              >
                {evId}
              </span>
            ))}
          </div>
        )}

        {/* No evidence indicator */}
        {entry.evidenceIds.length === 0 && (
          <span className="text-xs text-slate-400 italic">
            Nenhuma evidência direta gerada nesta etapa.
          </span>
        )}
      </div>
    </div>
  );
}

// ── Pipeline Evolution Summary ───────────────────────────────────────────

function PipelineEvolution({
  entries,
  pipelineStatus,
}: {
  entries: AgentTrailEntry[];
  pipelineStatus: PipelineStatus;
}) {
  // Build the ordered list of statuses from the trail
  const statusSequence = entries
    .filter((e) => e.resultingPipelineStatus != null)
    .map((e) => e.resultingPipelineStatus as PipelineStatus);

  // Unique ordered sequence (consecutive duplicates removed)
  const uniqueSequence: PipelineStatus[] = [];
  for (const s of statusSequence) {
    if (uniqueSequence.length === 0 || uniqueSequence[uniqueSequence.length - 1] !== s) {
      uniqueSequence.push(s);
    }
  }

  if (uniqueSequence.length <= 1) return null;

  const decisiveEntry = entries.find(
    (e) => e.resultingPipelineStatus === pipelineStatus && e.contributionType === 'stage_changed',
  );

  return (
    <div className="mb-4 p-3 rounded-lg bg-slate-50 border border-slate-200">
      <div className="flex items-center gap-2 mb-2">
        <Clock size={12} className="text-slate-400" />
        <span className="text-xs font-medium text-slate-600">
          Evolução do pipeline
        </span>
      </div>
      <div className="flex items-center gap-0 overflow-x-auto pb-1">
        {uniqueSequence.map((stage, index) => {
          const meta = STATUS_META[stage as keyof typeof STATUS_META];
          if (!meta) return null;
          const isLast = index === uniqueSequence.length - 1;
          const Icon = meta.icon;

          return (
            <div key={`${stage}-${index}`} className="flex items-center shrink-0">
              <div className="flex flex-col items-center gap-0.5 px-2">
                <div
                  className={cn(
                    'w-5 h-5 rounded-full flex items-center justify-center border transition-colors',
                    isLast
                      ? cn('border-current bg-white', meta.color)
                      : 'border-emerald-300 bg-emerald-50 text-emerald-600',
                  )}
                >
                  <Icon size={10} />
                </div>
              </div>
              {index < uniqueSequence.length - 1 && (
                <div className="w-6 h-px bg-violet-300" />
              )}
            </div>
          );
        })}
      </div>
      {decisiveEntry && (
        <p className="text-[10px] text-slate-400 mt-1.5">
          Estado atual definido por{' '}
          <span className="font-medium text-violet-600">{decisiveEntry.agentName}</span>
          {' '}({formatTime(decisiveEntry.startedAt)})
        </p>
      )}
    </div>
  );
}

// ── Main AgentTrail Component ────────────────────────────────────────────

export function AgentTrail({
  entries,
  pipelineStatus,
}: {
  entries: AgentTrailEntry[];
  pipelineStatus: PipelineStatus;
}) {
  if (entries.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
        <Bot size={24} className="mx-auto mb-2 text-slate-300" />
        <p className="text-sm text-slate-500 font-medium">
          Nenhuma execução de agente registrada.
        </p>
        <p className="text-xs text-slate-400 mt-1">
          O pipeline ainda não iniciou o processamento automático deste alerta.
        </p>
      </div>
    );
  }

  // Find the decisive entry: the one that caused the current pipeline status
  const decisiveEntryId = entries.findLast(
    (e) => e.resultingPipelineStatus === pipelineStatus,
  )?.id;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Bot size={12} />
          Agent Trail
          <span className="font-normal lowercase text-slate-400">
            ({entries.length} {entries.length === 1 ? 'execução' : 'execuções'})
          </span>
        </span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      {/* Pipeline evolution summary */}
      <PipelineEvolution entries={entries} pipelineStatus={pipelineStatus} />

      {/* Entries */}
      <div className="pl-1">
        {entries.map((entry, index) => {
          const prevStatus = entry.stageTransition?.from;
          const nextStatus = entry.resultingPipelineStatus;

          return (
            <div key={entry.id}>
              {/* Stage connector (between entries) */}
              {index > 0 && entries[index - 1] && (
                <StageConnector
                  fromStatus={entries[index - 1].resultingPipelineStatus ?? prevStatus}
                  toStatus={nextStatus}
                />
              )}
              <TrailEntryCard
                entry={entry}
                isDecisive={entry.id === decisiveEntryId}
              />
            </div>
          );
        })}
      </div>

      {/* Pipeline status footer */}
      <div className="mt-2 pl-6 flex items-center gap-2 text-xs text-slate-400">
        <ArrowRight size={12} />
        <span>
          Estado atual do pipeline:{' '}
          <span className="font-medium text-slate-600">
            {STAGE_LABELS[pipelineStatus] ?? pipelineStatus}
          </span>
          {entries[entries.length - 1]?.executionStatus === 'failed' && (
            <span className="text-red-600 ml-1">
              · última execução falhou
            </span>
          )}
          {entries[entries.length - 1]?.executionStatus === 'warning' && (
            <span className="text-orange-600 ml-1">
              · última execução parcial
            </span>
          )}
          {decisiveEntryId && (
            <span className="text-violet-600 ml-1">
              · definido por{' '}
              {entries.find((e) => e.id === decisiveEntryId)?.agentName}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
