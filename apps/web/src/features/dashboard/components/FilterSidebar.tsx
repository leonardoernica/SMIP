'use client';

import { useFilterStore } from '@/store/useFilterStore';
import type { Sphere, Power, Severity, PipelineStatus } from '@/types';
import { X, ChevronDown, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCallback, useState } from 'react';

// ── Static option lists ───────────────────────────────────────────────────

const SPHERES: { label: string; value: Sphere }[] = [
  { label: 'Federal', value: 'federal' },
  { label: 'Estadual', value: 'state' },
  { label: 'Municipal', value: 'municipal' },
];

const POWERS: { label: string; value: Power }[] = [
  { label: 'Executivo', value: 'executive' },
  { label: 'Legislativo', value: 'legislative' },
  { label: 'Judiciário', value: 'judiciary' },
];

const SEVERITIES: { label: string; value: Severity; dot: string }[] = [
  { label: 'Crítico', value: 'red', dot: 'bg-red-500' },
  { label: 'Relevante', value: 'orange', dot: 'bg-orange-500' },
  { label: 'Indício', value: 'yellow', dot: 'bg-yellow-500' },
];

const PIPELINE_STATUSES: { label: string; value: PipelineStatus }[] = [
  { label: 'Detectado', value: 'detected' },
  { label: 'Em enriquecimento', value: 'enriching' },
  { label: 'Validado por cross-check', value: 'cross_checked' },
  { label: 'Evidência insuficiente', value: 'insufficient_evidence' },
  { label: 'Pronto para exposição', value: 'ready' },
  { label: 'Suprimido', value: 'suppressed' },
];

const ENTITY_TYPES: { label: string; value: string }[] = [
  { label: 'Contrato', value: 'contract' },
  { label: 'Empresa', value: 'company' },
  { label: 'Licitação', value: 'procurement_process' },
  { label: 'Pagamento', value: 'payment' },
];

const PERIOD_PRESETS: { label: string; days: number }[] = [
  { label: '7 dias', days: 7 },
  { label: '30 dias', days: 30 },
  { label: '90 dias', days: 90 },
  { label: 'Este ano', days: 0 },
];

// ── Section helper ────────────────────────────────────────────────────────

function FilterSection({
  title,
  children,
  defaultOpen = true,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="space-y-3">
      <button
        onClick={() => setOpen((p) => !p)}
        className="flex items-center justify-between w-full text-xs font-bold text-slate-400 uppercase tracking-wider"
      >
        <span>{title}</span>
        <ChevronDown
          size={14}
          className={cn('transition-transform', !open && '-rotate-90')}
        />
      </button>
      {open && <div className="space-y-4">{children}</div>}
    </div>
  );
}

function CheckboxGroup<T extends string>({
  options,
  selected,
  onToggle,
}: {
  options: { label: string; value: T }[];
  selected: T[] | undefined;
  onToggle: (v: T) => void;
}) {
  return (
    <div className="space-y-1">
      {options.map((opt) => {
        const active = selected?.includes(opt.value) ?? false;
        return (
          <label
            key={opt.value}
            className={cn(
              'flex items-center gap-2 cursor-pointer py-1 px-2 rounded -mx-2 transition-colors',
              active ? 'bg-slate-100' : 'hover:bg-slate-50',
            )}
          >
            <input
              type="checkbox"
              checked={active}
              onChange={() => onToggle(opt.value)}
              className="sr-only"
            />
            <div
              className={cn(
                'w-4 h-4 rounded border flex items-center justify-center shrink-0',
                active
                  ? 'bg-blue-600 border-blue-600'
                  : 'border-slate-300 bg-white',
              )}
            >
              {active && <X size={10} className="text-white" />}
            </div>
            <span className="text-sm text-slate-700 select-none">{opt.label}</span>
          </label>
        );
      })}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────

export function FilterSidebar() {
  const {
    sphere,
    power,
    severity,
    pipelineStatus,
    category,
    valueRange,
    period,
    toggleFilter,
    setValueRange,
    setPeriod,
    resetFilters,
    activeFilterCount,
  } = useFilterStore();

  const count = activeFilterCount();

  const handleValueMin = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const min = e.target.value ? Number(e.target.value) : 0;
      setValueRange(
        valueRange ? [min, valueRange[1]] : [min, 0],
      );
    },
    [valueRange, setValueRange],
  );

  const handleValueMax = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const max = e.target.value ? Number(e.target.value) : 0;
      setValueRange(
        valueRange ? [valueRange[0], max] : [0, max],
      );
    },
    [valueRange, setValueRange],
  );

  return (
    <div className="w-72 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col h-[calc(100vh-120px)] sticky top-24">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-slate-900">
          <Filter size={18} />
          <span>Filtros</span>
          {count > 0 && (
            <span className="ml-1 text-xs bg-blue-100 text-blue-700 font-medium px-2 py-0.5 rounded-full">
              {count}
            </span>
          )}
        </div>
        <button
          onClick={resetFilters}
          className="text-xs text-blue-600 hover:underline font-medium"
        >
          Limpar
        </button>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 smip-scrollbar">
        {/* Institucional */}
        <FilterSection title="Institucional">
          <div>
            <p className="text-sm font-medium text-slate-700 mb-1">Esfera</p>
            <div className="flex flex-wrap gap-2">
              {SPHERES.map((s) => {
                const active = sphere?.includes(s.value) ?? false;
                return (
                  <button
                    key={s.value}
                    onClick={() => toggleFilter('sphere', s.value)}
                    className={cn(
                      'px-2 py-1 text-xs rounded border transition-colors',
                      active
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300',
                    )}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-700 mb-1">Poder</p>
            <div className="flex flex-wrap gap-2">
              {POWERS.map((p) => {
                const active = power?.includes(p.value) ?? false;
                return (
                  <button
                    key={p.value}
                    onClick={() => toggleFilter('power', p.value)}
                    className={cn(
                      'px-2 py-1 text-xs rounded border transition-colors',
                      active
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300',
                    )}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </FilterSection>

        {/* Entidade */}
        <FilterSection title="Entidade">
          <div>
            <p className="text-sm font-medium text-slate-700 mb-1">Tipo</p>
            <CheckboxGroup
              options={ENTITY_TYPES}
              selected={category}
              onToggle={(v) => toggleFilter('category', v)}
            />
          </div>
        </FilterSection>

        {/* Analítico */}
        <FilterSection title="Analítico">
          <div>
            <p className="text-sm font-medium text-slate-700 mb-1">Severidade</p>
            <CheckboxGroup
              options={SEVERITIES}
              selected={severity}
              onToggle={(v) => toggleFilter('severity', v)}
            />
          </div>

          <div>
            <p className="text-sm font-medium text-slate-700 mb-1">Status do pipeline</p>
            <CheckboxGroup
              options={PIPELINE_STATUSES}
              selected={pipelineStatus}
              onToggle={(v) => toggleFilter('pipelineStatus', v)}
            />
          </div>

          <div>
            <p className="text-sm font-medium text-slate-700 mb-1">Valor (R$)</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min"
                value={valueRange?.[0] ?? ''}
                onChange={handleValueMin}
                className="w-full text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Max"
                value={valueRange?.[1] ?? ''}
                onChange={handleValueMax}
                className="w-full text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </FilterSection>

        {/* Período */}
        <FilterSection title="Período">
          <div className="space-y-2">
            {PERIOD_PRESETS.map((preset, i) => {
              // Determine if this preset matches the current period
              let isActive = false;
              if (period) {
                const endDate = new Date().toISOString().slice(0, 10);
                const endMatches = period[1] === endDate;
                if (preset.days === 0) {
                  const startOfYear = new Date(new Date().getFullYear(), 0, 1)
                    .toISOString()
                    .slice(0, 10);
                  isActive = period[0] === startOfYear && endMatches;
                } else {
                  const ago = new Date();
                  ago.setDate(ago.getDate() - preset.days);
                  const expectedStart = ago.toISOString().slice(0, 10);
                  isActive = period[0] === expectedStart && endMatches;
                }
              }
              return (
                <button
                  key={i}
                  onClick={() => {
                    if (preset.days === 0) {
                      const start = new Date(new Date().getFullYear(), 0, 1)
                        .toISOString()
                        .slice(0, 10);
                      const end = new Date().toISOString().slice(0, 10);
                      setPeriod([start, end]);
                    } else {
                      const ago = new Date();
                      ago.setDate(ago.getDate() - preset.days);
                      setPeriod([
                        ago.toISOString().slice(0, 10),
                        new Date().toISOString().slice(0, 10),
                      ]);
                    }
                  }}
                  className={cn(
                    'w-full text-left text-sm px-3 py-1.5 rounded border transition-colors',
                    isActive
                      ? 'bg-blue-600 border-blue-600 text-white font-medium'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50',
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </FilterSection>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-100">
        <p className="text-xs text-slate-400 mb-3">
          Os filtros atualizam resultados automaticamente.
        </p>
      </div>
    </div>
  );
}
