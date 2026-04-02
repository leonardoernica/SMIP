'use client';

import { useState } from 'react';
import { ToolOutputArtifact, ToolCallResult } from '@/types';
import { cn } from '@/lib/utils';
import {
  CheckCircle,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Database,
  FileCheck,
  Wrench,
} from 'lucide-react';

// ── Syntax-colored JSON viewer ───────────────────────────────────────────

function JsonViewer({ data }: { data: unknown }) {
  if (data === null || data === undefined) {
    return <span className="text-slate-400 italic">null</span>;
  }

  if (typeof data === 'string') {
    return <span className="text-teal-600">&quot;{data}&quot;</span>;
  }

  if (typeof data === 'number') {
    return <span className="text-amber-600">{data}</span>;
  }

  if (typeof data === 'boolean') {
    return (
      <span className={data ? 'text-emerald-600' : 'text-red-600'}>
        {String(data)}
      </span>
    );
  }

  if (Array.isArray(data)) {
    if (data.length === 0) return <span className="text-slate-400">[]</span>;
    return (
      <span className="font-mono text-xs leading-relaxed">
        <span className="text-slate-500">[</span>
        {data.map((item, i) => (
          <span key={i}>
            <br />
            <span className="pl-4">
              <JsonViewer data={item} />
            </span>
          </span>
        ))}
        <br />
        <span className="text-slate-500">]</span>
      </span>
    );
  }

  if (typeof data === 'object' && data !== null) {
    const entries = Object.entries(data as Record<string, unknown>);
    if (entries.length === 0) return <span className="text-slate-400">{'{}'}</span>;
    return (
      <span className="font-mono text-xs leading-relaxed">
        <span className="text-slate-500">{'{'}</span>
        {entries.map(([key, val]) => (
          <span key={key}>
            <br />
            <span className="pl-4">
              <span className="text-violet-500">{key}</span>
              <span className="text-slate-500">: </span>
              <JsonViewer data={val} />
            </span>
          </span>
        ))}
        <br />
        <span className="text-slate-500">{'}'}</span>
      </span>
    );
  }

  return <span className="text-slate-500">{String(data)}</span>;
}

// ── Collapsible artifact block ───────────────────────────────────────────

function ArtifactBlock({ artifact }: { artifact: ToolOutputArtifact }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-start gap-3 p-3 text-left hover:bg-slate-50 transition-colors"
      >
        <div className="shrink-0 mt-0.5 text-slate-400">
          {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Database size={12} className="text-slate-400 shrink-0" />
            <span className="text-sm font-medium text-slate-900 truncate">
              {artifact.title}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium border',
                artifact.success
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-orange-50 text-orange-700 border-orange-200',
              )}
            >
              {artifact.success ? (
                <CheckCircle size={9} />
              ) : (
                <AlertTriangle size={9} />
              )}
              {artifact.success ? 'Sucesso' : 'Parcial'}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              {artifact.toolName}
            </span>
            {artifact.evidenceIds.length > 0 && (
              <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                <FileCheck size={9} />
                {artifact.evidenceIds.length} evidência
                {artifact.evidenceIds.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
      </button>

      {open && (
        <div className="px-3 pb-3 pt-0 border-t border-slate-100 bg-slate-50">
          <div
            className={cn(
              'mt-2 p-3 bg-white rounded border border-slate-200 overflow-x-auto',
            )}
          >
            <JsonViewer data={artifact.outputData} />
          </div>
          {artifact.evidenceIds.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-medium text-slate-400">Gerou:</span>
              {artifact.evidenceIds.map((evId) => (
                <span
                  key={evId}
                  className="text-[10px] font-mono bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded border border-blue-100"
                >
                  {evId}
                </span>
              ))}
            </div>
          )}
          {artifact.notes && (
            <p className="mt-2 text-[10px] text-orange-600 bg-orange-50 border border-orange-100 rounded px-2 py-1.5 flex items-center gap-1">
              <AlertTriangle size={9} className="shrink-0" />
              {artifact.notes}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// ── Group of artifacts for one trail entry ───────────────────────────────

function ToolCallResultGroup({ result }: { result: ToolCallResult }) {
  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-2 pl-1">
        <Wrench size={12} className="text-violet-500 shrink-0" />
        <span className="text-xs font-medium text-slate-600">
          Entry:{' '}
          <span className="font-mono text-slate-500">
            {result.trailEntryId}
          </span>
        </span>
        <span className="text-[10px] text-slate-400">
          ({result.artifacts.length} {result.artifacts.length === 1 ? 'output' : 'outputs'})
        </span>
      </div>
      <div className="space-y-2">
        {result.artifacts.map((artifact) => (
          <ArtifactBlock key={artifact.id} artifact={artifact} />
        ))}
      </div>
    </div>
  );
}

// ── Main component ───────────────────────────────────────────────────────

export function ToolOutputArtifacts({
  results,
}: {
  results: ToolCallResult[];
}) {
  if (results.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
        <Database size={24} className="mx-auto mb-2 text-slate-300" />
        <p className="text-sm text-slate-500 font-medium">
          Nenhum output estruturado de tool registrado.
        </p>
        <p className="text-xs text-slate-400 mt-1">
          Algumas execuções de agentes não geram output estruturado inspecionável.
        </p>
      </div>
    );
  }

  const totalArtifacts = results.reduce((sum, r) => sum + r.artifacts.length, 0);
  const successCount = results.reduce(
    (sum, r) => sum + r.artifacts.filter((a) => a.success).length,
    0,
  );
  const failedCount = totalArtifacts - successCount;

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Database size={12} />
          Tool Outputs
          <span className="font-normal lowercase text-slate-400">
            ({totalArtifacts} {totalArtifacts === 1 ? 'output' : 'outputs'})
          </span>
        </span>
        <span className="text-[10px] font-mono bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded border border-emerald-200">
          ✓{successCount}
        </span>
        {failedCount > 0 && (
          <span className="text-[10px] font-mono bg-orange-50 text-orange-700 px-1.5 py-0.5 rounded border border-orange-200">
            ✗{failedCount}
          </span>
        )}
        <div className="h-px flex-1 bg-slate-200" />
      </div>
      <div className="pl-1">
        {results.map((result) => (
          <ToolCallResultGroup key={result.trailEntryId} result={result} />
        ))}
      </div>
    </div>
  );
}