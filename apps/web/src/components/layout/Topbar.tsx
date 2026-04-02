'use client';

import { Bell, User, Search as SearchIcon } from 'lucide-react';
import { useFilterStore } from '@/store/useFilterStore';
import { useCallback } from 'react';

/**
 * Search input conectado ao estado global de filtros.
 *
 * Estratégia: input controlado diretamente pela store — sem estado local,
 * sem refs durante render, sem efeitos de sincronização, sem key reativa.
 * O valor do input é o valor da store em tempo real.
 *
 * Para UX de digitação fluida: a store atualiza em cada keystroke.
 * O filtro é calculado via useMemo no dashboard, que é otimizado pelo React.
 */
export function Topbar() {
  const search = useFilterStore((s) => s.search ?? '');
  const setSearch = useFilterStore((s) => s.setSearch);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setSearch(val.length > 0 ? val.trim() : undefined);
    },
    [setSearch],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setSearch(undefined);
        (e.target as HTMLInputElement).blur();
      }
    },
    [setSearch],
  );

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-40">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-96">
          <SearchIcon
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            value={search}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Buscar por alerta, contrato, CNPJ ou órgão..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button className="text-slate-500 hover:text-slate-700 relative transition-colors">
          <Bell size={20} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
        </button>

        <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-slate-900 leading-none">
              Analista SMIP
            </p>
            <p className="text-xs text-slate-500 mt-1">OSC Exemplo</p>
          </div>
          <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-600">
            <User size={20} />
          </div>
        </div>
      </div>
    </header>
  );
}
