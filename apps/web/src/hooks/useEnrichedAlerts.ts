/**
 * useEnrichedAlerts — hook que retorna alertas mockados com status resolvido
 * (base do mock + overrides da store).
 *
 * Todas as telas que exibem listas de alertas devem usar este hook para
 * refletir mudanças de status feitas via ações de revisão.
 */

import { useMemo } from 'react';
import { mockAlerts } from '@/mocks';
import { useAlertStore } from '@/store/useAlertStore';
import type { Alert } from '@/types';

/**
 * Retorna a lista de alertas com `.status` resolvido via store.
 */
export function useEnrichedAlerts(): Alert[] {
  const overrides = useAlertStore((s) => s.overrides);
  const overrideVersion = Object.keys(overrides).join('|') +
    Object.values(overrides).join(',');

  return useMemo(() => {
    if (Object.keys(overrides).length === 0) return mockAlerts;

    return mockAlerts.map((a) =>
      a.id in overrides ? { ...a, status: overrides[a.id] } : a,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overrideVersion]);
}
