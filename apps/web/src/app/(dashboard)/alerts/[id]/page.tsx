'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft, AlertOctagon, AlertTriangle, Info,
  ShieldAlert, Building2, FileText, Scale,
  ArrowUpRight, Clock,
  ChevronRight, Flag, RotateCcw, Play, CheckCircle2, Bot, Database,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { mockAlerts, MOCK_AGENT_TRAIL_BY_ALERT, MOCK_ALERT_TIMELINE_BY_ALERT, MOCK_TOOL_OUTPUTS_BY_ALERT, MOCK_EVIDENCE_BY_ALERT, MOCK_RULES_BY_ALERT } from '@/mocks';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import { STATUS_LABELS, STATUS_META, PIPELINE_STEPS } from '@/lib/alerts';
import { useAlertStore } from '@/store/useAlertStore';
import { AgentTrail } from '@/features/alerts/components/AgentTrail';
import { AlertTimeline } from '@/features/alerts/components/AlertTimeline';
import { ToolOutputArtifacts } from '@/features/alerts/components/ToolOutputArtifacts';
import type { PipelineStatus, Severity } from '@/types';

// ── Severity helpers (shared semantics, detail-specific styling) ─────────

const SEVERITY_META: Record<Severity, { icon: typeof AlertOctagon; label: string; bg: string; color: string; border: string }> = {
  red: { icon: AlertOctagon, label: 'Crítico', bg: 'bg-red-50', color: 'text-red-700', border: 'border-red-200' },
  orange: { icon: AlertTriangle, label: 'Relevante', bg: 'bg-orange-50', color: 'text-orange-700', border: 'border-orange-200' },
  yellow: { icon: Info, label: 'Indício', bg: 'bg-yellow-50', color: 'text-yellow-700', border: 'border-yellow-200' },
};

const CONFIDENCE_LABELS: Record<string, string> = {
  confirmed: 'Confirmado',
  probable: 'Provável',
  candidate: 'Candidato',
  insufficient_evidence: 'Evidência insuficiente',
};

function ScoreRing({ score }: { score: number }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 10) * circumference;
  const segmentColor = score >= 8 ? '#ef4444' : score >= 5 ? '#f97316' : '#eab308';

  return (
    <svg viewBox="0 0 130 130" className="w-28 h-28">
      <circle cx="65" cy="65" r={radius} stroke="#e2e8f0" fill="none" strokeWidth={8} />
      <circle
        cx="65" cy="65" r={radius}
        stroke={segmentColor} fill="none" strokeWidth={8}
        strokeDasharray={circumference} strokeDashoffset={offset}
        strokeLinecap="round" transform="rotate(-90 65 65)"
        className="transition-all duration-700"
      />
      <text x="65" y="60" textAnchor="middle" className="fill-slate-900 text-2xl font-bold">
        {score}
      </text>
      <text x="65" y="78" textAnchor="middle" className="fill-slate-400 text-xs">/ 10</text>
    </svg>
  );
}

// ── Detail Page ───────────────────────────────────────────────────────────

export default function AlertDetailPage() {
  const params = useParams();
  const alertId = params?.id as string;

  const alert = mockAlerts.find((a) => a.id === alertId);

  const currentStatus = useAlertStore((s) => s.getStatus(alertId));
  const advancePipeline = useAlertStore((s) => s.advancePipeline);
  const flagInsufficientEvidence = useAlertStore((s) => s.flagInsufficientEvidence);
  const resetStatus = useAlertStore((s) => s.resetStatus);
  const hasOverride = useAlertStore((s) => alertId in s.overrides);

  if (!alert) {
    return (
      <div className="max-w-4xl mx-auto py-12 text-center">
        <AlertOctagon size={48} className="mx-auto mb-4 text-slate-300" />
        <h1 className="text-xl font-semibold text-slate-900 mb-2">Alerta não encontrado</h1>
        <p className="text-sm text-slate-500 mb-6">
          O alerta &quot;{alertId}&quot; não existe ou não está disponível.
        </p>
        <Link
          href="/alerts"
          className="text-sm text-blue-600 hover:text-blue-700 font-medium inline-flex items-center gap-1"
        >
          <ArrowLeft size={14} />
          Voltar para alertas
        </Link>
      </div>
    );
  }

  const severityMeta = SEVERITY_META[alert.severity];
  const statusMeta = STATUS_META[currentStatus as keyof typeof STATUS_META];
  const evidence = MOCK_EVIDENCE_BY_ALERT[alert.id] ?? [];
  const rules = MOCK_RULES_BY_ALERT[alert.id] ?? [];
  const timeline = MOCK_ALERT_TIMELINE_BY_ALERT[alert.id] ?? [];
  const StatusIcon = statusMeta?.icon ?? Clock;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Back / header */}
      <div className="flex items-start gap-4">
        <Link href="/alerts" className="mt-2 text-slate-400 hover:text-slate-600 transition-colors shrink-0">
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <span className={cn(
              'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border',
              severityMeta.bg, severityMeta.color, severityMeta.border,
            )}>
              <severityMeta.icon size={12} />
              {severityMeta.label}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
              <StatusIcon size={10} />
              {STATUS_LABELS[currentStatus] ?? currentStatus}
            </span>
            {hasOverride && (
              <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">
                Status atualizado
              </span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{alert.title}</h1>
          <p className="text-sm text-slate-500 mt-1">
            Alerta gerado em {formatDate(alert.createdAt)} · Regra: {alert.primaryRuleCode.slice(0, 30)}…
          </p>
        </div>
        <div className="shrink-0">
          <ScoreRing score={alert.score} />
        </div>
      </div>

      {/* Summary */}
      <Card>
        <CardHeader><CardTitle className="text-base">Resumo do Caso</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-slate-700 leading-relaxed">{alert.summary}</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <ShieldAlert size={14} />
              <span>Confiança: {CONFIDENCE_LABELS[alert.confidence] ?? alert.confidence}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <FileText size={14} />
              <span>Tipo: {alert.entityType.replace(/_/g, ' ')}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Entities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><Building2 size={16} />Órgão</CardTitle>
          </CardHeader>
          <CardContent>
            {alert.agency ? (
              <div className="space-y-1 text-sm">
                <p className="font-medium text-slate-900">{alert.agency.name}</p>
                <p className="text-slate-500 capitalize">
                  {alert.agency.sphere} · {alert.agency.power} · {alert.agency.agencyType?.replace(/_/g, ' ')}
                </p>
                {alert.agency.state && (
                  <p className="text-slate-500 text-xs">{alert.agency.state} — {alert.agency.municipality ?? 'N/A'}</p>
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-400 italic">Dados não disponíveis</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><Scale size={16} />Fornecedor</CardTitle>
          </CardHeader>
          <CardContent>
            {alert.supplier ? (
              <div className="space-y-1 text-sm">
                <p className="font-medium text-slate-900">{alert.supplier.legalName}</p>
                {alert.supplier.tradeName && (
                  <p className="text-slate-500 text-xs">Nome fantasia: {alert.supplier.tradeName}</p>
                )}
                <p className="text-slate-500 text-xs font-mono">{alert.supplier.cnpj}</p>
                <p className="text-slate-500 text-xs">Status: {alert.supplier.registrationStatus} · Aberta em {alert.supplier.openedAt}</p>
              </div>
            ) : (
              <p className="text-sm text-slate-400 italic">Dados não disponíveis</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Contract */}
      {alert.contract && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2"><FileText size={16} />Contrato</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-slate-400 mb-0.5">Número</p>
                <p className="text-sm font-mono font-medium">{alert.contract.contractNumber}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-0.5">Valor total</p>
                <p className="text-sm font-medium">{formatCurrency(alert.contract.totalValue ?? 0)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-0.5">ID</p>
                <p className="text-sm font-mono text-slate-500">{alert.contract.id}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Rules triggered */}
      <Card>
        <CardHeader><CardTitle className="text-base">Regras Acionadas</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {rules.map((rule) => (
            <div
              key={rule.code}
              className={cn(
                'p-4 rounded-lg border',
                rule.triggered ? 'bg-slate-50 border-slate-200' : 'bg-white border-slate-100 opacity-50',
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={cn('w-2 h-2 rounded-full', rule.triggered ? 'bg-red-500' : 'bg-slate-300')} />
                  <span className="text-sm font-semibold text-slate-900">{rule.name}</span>
                </div>
                <span className="text-xs font-mono bg-slate-100 px-1.5 py-0.5 rounded">+{rule.weight} pts</span>
              </div>
              <p className="text-xs text-slate-500">{rule.description}</p>
              <p className="text-xs font-mono text-slate-400 mt-1">{rule.code}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Evidence */}
      <Card>
        <CardHeader><CardTitle className="text-base">Evidências Vinculadas</CardTitle></CardHeader>
        <CardContent>
          {evidence.length === 0 ? (
            <p className="text-sm text-slate-400 italic">Nenhuma evidência vinculada.</p>
          ) : (
            <div className="space-y-2">
              {evidence.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
                >
                  <div className={cn(
                    'shrink-0 w-8 h-8 rounded flex items-center justify-center',
                    ev.type === 'database' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600',
                  )}>
                    {ev.type === 'database' ? <DatabaseIcon size={14} /> : <FileText size={14} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">{ev.title}</p>
                    <p className="text-xs text-slate-400">{ev.source}</p>
                  </div>
                  {ev.url && (
                    <a href={ev.url} target="_blank" rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 shrink-0">
                      <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Estado do Pipeline ──────────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Play size={16} className="text-violet-600" />
            Estado do Pipeline
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step visualization */}
          <div className="flex items-center gap-0 overflow-x-auto pb-2">
            {PIPELINE_STEPS.map((step, index) => {
              const meta = STATUS_META[step];
              if (!meta) return null;
              const isCurrent = step === currentStatus;
              const isPast = PIPELINE_STEPS.indexOf(step) < PIPELINE_STEPS.indexOf(currentStatus);
              const isSuppressed = currentStatus === 'suppressed';

              let stateClass = 'opacity-40';
              let lineColor = 'border-slate-200';
              if (isCurrent) {
                stateClass = cn(meta.color, 'font-semibold');
                lineColor = 'border-slate-300';
              }
              if (isPast) {
                stateClass = 'text-emerald-600';
                lineColor = 'border-emerald-200';
              }
              if (isSuppressed && step === 'ready') {
                stateClass = 'text-red-600 font-semibold';
                lineColor = 'border-red-200';
              }

              return (
                <div key={step} className="flex items-center shrink-0">
                  <div className="flex flex-col items-center gap-1 px-3">
                    <div className={cn(
                      'w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors',
                      isCurrent
                        ? cn('border-current bg-white', meta.color)
                        : isPast
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-600'
                          : 'border-slate-200 text-slate-400 bg-white',
                    )}>
                      <meta.icon size={14} className={cn(isPast && '!text-emerald-600')} />
                    </div>
                    <span className={cn('text-[10px] text-center leading-tight max-w-[72px]', stateClass)}>
                      {meta.label}
                    </span>
                  </div>
                  {index < PIPELINE_STEPS.length - 1 && (
                    <div className={cn('w-8 h-px border-t', lineColor)} />
                  )}
                </div>
              );
            })}
            {currentStatus === 'insufficient_evidence' && (
              <div className="flex items-center shrink-0">
                <div className={cn('w-8 h-px border-t border-t-orange-200')} />
                <div className="flex flex-col items-center gap-1 px-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center border-2 border-orange-400 bg-orange-50 text-orange-600">
                    <Flag size={14} />
                  </div>
                  <span className="text-[10px] text-center leading-tight max-w-[72px] text-orange-600 font-semibold">
                    Insuficiente
                  </span>
                </div>
              </div>
            )}
            {currentStatus === 'suppressed' && (
              <div className="flex items-center shrink-0">
                <div className={cn('w-8 h-px border-t border-t-red-200')} />
                <div className="flex flex-col items-center gap-1 px-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center border-2 border-red-400 bg-red-50 text-red-600">
                    <Flag size={14} />
                  </div>
                  <span className="text-[10px] text-center leading-tight max-w-[72px] text-red-600 font-semibold">
                    Suprimido
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Current status description */}
          <div className={cn(
            'flex items-start gap-3 p-4 rounded-lg border',
            STATUS_META[currentStatus as PipelineStatus]?.bg ?? 'bg-white',
          )}>
            {(() => {
              const m = STATUS_META[currentStatus as PipelineStatus];
              const Icon = m?.icon ?? Clock;
              return (
                <>
                  <Icon size={20} className={cn('shrink-0 mt-0.5', m?.color ?? 'text-slate-400')} />
                  <div>
                    <p className={cn('text-sm font-medium', m?.color ?? 'text-slate-600')}>
                      Status: {STATUS_LABELS[currentStatus as PipelineStatus] ?? currentStatus}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {currentStatus === 'detected' && 'Alerta recém-detectado pelo motor de regras. Aguardando processamento de enriquecimento.'}
                      {currentStatus === 'enriching' && 'Sistema está cross-referencing dados de órgãos, fornecedores e contratos vinculados.'}
                      {currentStatus === 'cross_checked' && 'Dados já foram validados contra múltiplas fontes. Pronto para revisão final ou supressão.'}
                      {currentStatus === 'insufficient_evidence' && 'Evidência insuficiente para manter o alerta ativo. Pode ser arquivado ou suprimido.'}
                      {currentStatus === 'ready' && 'Alerta validado pelo pipeline. Pronto para exposição no sistema de monitoramento.'}
                      {currentStatus === 'suppressed' && 'Alerta suprimido por inconsistência ou falta de evidência.'}
                    </p>
                  </div>
                </>
              );
            })()}
          </div>

          {/* Pipeline controls */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {currentStatus !== 'ready' && currentStatus !== 'suppressed' && currentStatus !== 'insufficient_evidence' && (
              <button
                onClick={() => advancePipeline(alertId)}
                className="px-4 py-2.5 text-sm font-medium rounded-lg bg-violet-600 text-white hover:bg-violet-700 transition-colors flex items-center gap-2"
              >
                <ChevronRight size={16} />
                Avançar no pipeline
              </button>
            )}

            {currentStatus === 'ready' && (
              <span className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle2 size={16} />
                Pipeline concluído
              </span>
            )}

            {currentStatus !== 'insufficient_evidence' && currentStatus !== 'suppressed' && (
              <button
                onClick={() => flagInsufficientEvidence(alertId)}
                className="px-4 py-2.5 text-sm font-medium rounded-lg bg-white border border-orange-200 text-orange-700 hover:bg-orange-50 transition-colors flex items-center gap-2"
              >
                <AlertTriangle size={16} />
                Evidência insuficiente
              </button>
            )}

            {currentStatus === 'insufficient_evidence' && (
              <span className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-orange-50 text-orange-700 border border-orange-200">
                <AlertTriangle size={16} />
                Evidência insuficiente
              </span>
            )}

            <button
              onClick={() => resetStatus(alertId)}
              disabled={!hasOverride}
              className={cn(
                'px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors flex items-center gap-2',
                hasOverride
                  ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                  : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed',
              )}
              title="Reverter para status original do mock"
            >
              <RotateCcw size={14} />
              Resetar estado
            </button>
          </div>
        </CardContent>
      </Card>

      {/* ── Agent Trail ────────────────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Bot size={16} className="text-violet-600" />
            Agent Trail
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AgentTrail
            entries={MOCK_AGENT_TRAIL_BY_ALERT[alert.id] ?? []}
            pipelineStatus={currentStatus as PipelineStatus}
          />
        </CardContent>
      </Card>

      {/* ── Tool Outputs ───────────────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Database size={16} className="text-slate-500" />
            Tool Outputs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ToolOutputArtifacts results={MOCK_TOOL_OUTPUTS_BY_ALERT[alert.id] ?? []} />
        </CardContent>
      </Card>

      {/* ── Timeline do Alerta ─────────────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Clock size={16} className="text-slate-500" />
            Timeline do Alerta
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AlertTimeline events={timeline} />
        </CardContent>
      </Card>
    </div>
  );
}

function DatabaseIcon(props: { size: number; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={props.size} height={props.size}
      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round"
      className={props.className}>
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5V19a9 3 0 0 0 18 0V5" />
      <path d="M3 12a9 3 0 0 0 18 0" />
    </svg>
  );
}
