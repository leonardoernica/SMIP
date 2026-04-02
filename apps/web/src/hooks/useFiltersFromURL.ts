'use client';

import { useRef, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useFilterStore } from '@/store/useFilterStore';

/**
 * URL param key → filter state key mapping.
 *
 * | param        | filter state | format           |
 * |--------------|-------------|-------------------|
 * | severity     | severity    | csv: red,orange   |
 * | pipelineStatus| pipelineStatus | csv: detected,ready |
 * | sphere       | sphere      | csv: federal,state|
 * | power        | power       | csv: executive    |
 * | category     | category    | csv: contract     |
 * | modality     | modality    | csv: pregao       |
 * | value_min    | valueRange  | integer           |
 * | value_max    | valueRange  | integer           |
 * | start        | period      | YYYY-MM-DD        |
 * | end          | period      | YYYY-MM-DD        |
 * | q            | search      | URI-encoded       |
 */

const ARRAY_KEYS = [
  'sphere',
  'power',
  'severity',
  'pipelineStatus',
  'category',
  'modality',
] as const;

/** Parse a comma/pipe separated value from URL into a string[] */
function parseArray(value: string | null): string[] | undefined {
  if (!value) return undefined;
  const parts = value
    .split(/[|,]/)
    .map((v) => decodeURIComponent(v.trim()))
    .filter(Boolean);
  return parts.length > 0 ? parts : undefined;
}

/** Serialize a string[] back to a compact URL value */
function encodeArray(arr: string[]): string {
  return arr.map(encodeURIComponent).join(',');
}

/** Hydrate the Zustand store from URL search params. */
function hydrateFromURL(params: URLSearchParams) {
  const filters: Partial<Record<string, unknown>> = {};

  for (const key of ARRAY_KEYS) {
    const parsed = parseArray(params.get(key));
    if (parsed) filters[key] = parsed;
  }

  const minRaw = params.get('value_min');
  const maxRaw = params.get('value_max');
  if (minRaw !== null && maxRaw !== null) {
    const min = Number(minRaw);
    const max = Number(maxRaw);
    if (!isNaN(min) && !isNaN(max)) {
      filters.valueRange = [min, max] as [number, number];
    }
  }

  const start = params.get('start');
  const end = params.get('end');
  if (start && end) {
    filters.period = [start, end] as [string, string];
  }

  const q = params.get('q');
  filters.search = q ? decodeURIComponent(q) : undefined;

  useFilterStore.getState().setFilters(filters);
}

/** Build URL search params from the current Zustand store state. */
function buildSearchParams(): URLSearchParams {
  const s = useFilterStore.getState();
  const params = new URLSearchParams();

  for (const key of ARRAY_KEYS) {
    const val = s[key];
    if (val && val.length > 0) {
      params.set(key, encodeArray(val));
    }
  }

  if (s.valueRange) {
    params.set('value_min', String(s.valueRange[0]));
    params.set('value_max', String(s.valueRange[1]));
  }

  if (s.period) {
    params.set('start', s.period[0]);
    params.set('end', s.period[1]);
  }

  if (s.search) {
    params.set('q', encodeURIComponent(s.search));
  }

  return params;
}

/**
 * Hook that binds Zustand filter state to the browser URL.
 *
 * - On first mount: reads URL params → hydrates store
 * - On back/forward: re-hydrates from URL without triggering a URL overwrite
 * - On every store mutation: writes store → URL (router.replace, no reload)
 *
 * Designed to avoid sync loops by gating the subscriber with a ref.
 *
 * **Must** be called inside a client component under the Next.js App Router.
 */
export function useFiltersFromURL() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Controls both mount-hydration and popstate-hydration
  const hydrating = useRef(false);
  const unsubRef = useRef<(() => void) | null>(null);

  // ── Mount: hydrate store from URL (once) ────────────────────────────
  useEffect(() => {
    hydrating.current = true;
    hydrateFromURL(new URLSearchParams(searchParams.toString()));
    hydrating.current = false;

    // Subscribe after hydration so we push future changes to the URL
    unsubRef.current = useFilterStore.subscribe(() => {
      if (hydrating.current) return;

      const params = buildSearchParams();
      const query = params.toString();
      const url = query ? `${window.location.pathname}?${query}` : window.location.pathname;

      if (window.location.search !== `?${query}` && query) {
        router.replace(url, { scroll: false });
      } else if (!query && window.location.search !== '') {
        router.replace(window.location.pathname, { scroll: false });
      }
    });

    return () => {
      unsubRef.current?.();
      window.removeEventListener('popstate', onPopState);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Back/forward nav: re-hydrate when URL changes externally ────────
  // Popstate fires before the router catches up; we hydrate from
  // `window.location.search` directly so we always have the correct
  // search string and block the subscriber mid-flight.
  const onPopState = useCallback(() => {
    hydrating.current = true;
    hydrateFromURL(new URLSearchParams(window.location.search));
    hydrating.current = false;
  }, []);

  useEffect(() => {
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [onPopState]);
}
