/**
 * useAlertStore — fonte de verdade mockada para status de pipeline de alertas.
 *
 * Armazena apenas overrides de status em relação ao mock original.
 * Overrides são persistidos em localStorage para sobreviver a reload/navegação.
 * O modelo agora reflete o pipeline automático de detecção e validação,
 * não decisões operacionais humanas.
 *
 * Todas as telas que leem alertas devem usar `useAlertStore` + `getStatus`.
 */

import { create } from 'zustand';
import type { PipelineStatus } from '@/types';
import { mockAlerts } from '@/mocks';

// ── localStorage helpers (SSR-safe) ──────────────────────────────────────

const STORAGE_KEY = 'smip:alert_overrides';

function loadOverridesFromStorage(): Record<string, PipelineStatus> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, PipelineStatus>;
    // basic shape guard
    if (typeof parsed !== 'object' || parsed === null) return {};
    return parsed;
  } catch {
    return {};
  }
}

function saveOverridesToStorage(overrides: Record<string, PipelineStatus>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
  } catch {
    // storage full or unavailable — fail silently (overrides remain in memory)
  }
}

// ── Base status map ──────────────────────────────────────────────────────

// Mapa de status originais
const BASE_STATUS: Record<string, PipelineStatus> = Object.fromEntries(
  mockAlerts.map((a) => [a.id, a.status])
) as Record<string, PipelineStatus>;

/** Ordem sequencial do pipeline: o alerta pode avançar ao longo dessa cadeia.
 *  `insufficient_evidence` → `suppressed` é um desvio, não avanço normal. */
const PIPELINE_ORDER: PipelineStatus[] = [
  'detected',
  'enriching',
  'cross_checked',
  'ready',
];

interface AlertStoreState {
  /** Overrides explícitos de status (apenas alterações). */
  overrides: Record<string, PipelineStatus>;

  /** Retorna o status atual de um alerta (override ou base). */
  getStatus: (alertId: string) => PipelineStatus;

  /** Altera o status de um alerta (escreve o override arbitrário). */
  setStatus: (alertId: string, status: PipelineStatus) => void;

  /** Avança o alerta uma posição no pipeline automático. */
  advancePipeline: (alertId: string) => void;

  /** Força status para `insufficient_evidence`. */
  flagInsufficientEvidence: (alertId: string) => void;

  /** Reseta status de um alerta para o valor original do mock. */
  resetStatus: (alertId: string) => void;

  /** Reseta todos os overrides para estado original do mock. */
  resetAll: () => void;

  // ── Compatibilidade com código legado (deprecado, removido em breve) ──
  confirm: (alertId: string) => void;
  dismiss: (alertId: string) => void;
  archive: (alertId: string) => void;
}

export const useAlertStore = create<AlertStoreState>()((set, get) => ({
  // Start empty to avoid SSR mismatch; hydrate on client mount below.
  overrides: {},

  getStatus: (alertId: string) => {
    const state = get();
    return state.overrides[alertId] ?? BASE_STATUS[alertId] ?? 'detected';
  },

  setStatus: (alertId: string, status: PipelineStatus) =>
    set((state) => {
      const next = { ...state.overrides, [alertId]: status };
      saveOverridesToStorage(next);
      return { overrides: next };
    }),

  advancePipeline: (alertId: string) => {
    const current = get().getStatus(alertId);
    const idx = PIPELINE_ORDER.indexOf(current);
    if (idx >= 0 && idx < PIPELINE_ORDER.length - 1) {
      get().setStatus(alertId, PIPELINE_ORDER[idx + 1]);
    }
  },

  flagInsufficientEvidence: (alertId: string) =>
    get().setStatus(alertId, 'insufficient_evidence'),

  resetStatus: (alertId: string) =>
    set((state) => {
      const next = { ...state.overrides };
      delete next[alertId];
      saveOverridesToStorage(next);
      return { overrides: next };
    }),

  resetAll: () => {
    set({ overrides: {} });
    saveOverridesToStorage({});
  },

  // ── Compatibilidade com código legado (deprecado) ──────────────────
  /** @deprecated — usar advancePipeline */
  confirm: (alertId: string) => get().setStatus(alertId, 'ready'),
  /** @deprecated — marcar como insuficiente */
  dismiss: (alertId: string) => get().setStatus(alertId, 'suppressed'),
  /** @deprecated — marcar como insuficiente */
  archive: (alertId: string) => get().setStatus(alertId, 'suppressed'),
}));

/** Export helpers for manual debugging / devtools. */
export { loadOverridesFromStorage, saveOverridesToStorage, STORAGE_KEY };

/** Hydrate store from localStorage. Safe to call multiple times. */
export function hydrateAlertStore(): void {
  if (typeof window === 'undefined') return;
  const fromStorage = loadOverridesFromStorage();
  useAlertStore.setState({ overrides: fromStorage });
}

/** Helper para obter o status com base no mock original (sem override). */
export function getBaseStatus(alertId: string): PipelineStatus {
  return BASE_STATUS[alertId] ?? 'detected';
}
