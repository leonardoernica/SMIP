import { create } from 'zustand';
import type { FilterState } from '@/types';

/** Subset of FilterState that only contains string[] | undefined properties */
type ArrayFilterKeys =
  | 'sphere'
  | 'power'
  | 'agencyType'
  | 'agency'
  | 'state'
  | 'municipality'
  | 'severity'
  | 'category'
  | 'pipelineStatus'
  | 'modality';

interface FilterStore extends FilterState {
  setFilters: (filters: Partial<FilterState>) => void;
  resetFilters: () => void;
  /** Toggle a string value in/out of an array filter */
  toggleFilter: (key: ArrayFilterKeys, value: string) => void;
  /** Set the value range (min, max) */
  setValueRange: (range: [number, number] | undefined) => void;
  /** Set search query */
  setSearch: (query: string | undefined) => void;
  /** Set period */
  setPeriod: (period: [string, string] | undefined) => void;
  /** Get count of active filter values */
  activeFilterCount: () => number;
}

const initialFilters: FilterState = {
  sphere: undefined,
  power: undefined,
  agencyType: undefined,
  agency: undefined,
  state: undefined,
  municipality: undefined,
  period: undefined,
  severity: undefined,
  category: undefined,
  pipelineStatus: undefined,
  valueRange: undefined,
  modality: undefined,
  search: undefined,
};

const ALL_ARRAY_KEYS: ArrayFilterKeys[] = [
  'sphere',
  'power',
  'agencyType',
  'agency',
  'state',
  'municipality',
  'severity',
  'category',
  'pipelineStatus',
  'modality',
];

function getArrayValue(state: FilterState, key: ArrayFilterKeys): string[] | undefined {
  return state[key] as string[] | undefined;
}

export const useFilterStore = create<FilterStore>()((set, get) => ({
  ...initialFilters,

  setFilters: (filters) => set(filters),

  resetFilters: () => set({ ...initialFilters }),

  toggleFilter: (key: ArrayFilterKeys, value: string) =>
    set((state) => {
      const current = getArrayValue(state, key) ?? [];
      const next: Partial<FilterState> = {
        [key]: current.includes(value)
          ? current.filter((v: string) => v !== value)
          : [...current, value],
      };
      return next;
    }),

  setValueRange: (range) => set({ valueRange: range }),

  setSearch: (query) => set({ search: query || undefined }),

  setPeriod: (period) => set({ period }),

  activeFilterCount: () => {
    const state = get();
    let count = 0;
    for (const key of ALL_ARRAY_KEYS) {
      const val = getArrayValue(state, key);
      if (val && val.length > 0) count += val.length;
    }
    if (state.period) count++;
    if (state.valueRange) count++;
    if (state.search) count++;
    return count;
  },
}));
