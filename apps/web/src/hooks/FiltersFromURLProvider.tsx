'use client';

import { Suspense } from 'react';
import { useFiltersFromURL } from './useFiltersFromURL';

/**
 * Suspense-wrapped provider for URL-synced filter state.
 *
 * Next.js requires `useSearchParams()` to be inside a Suspense boundary
 * at build time. This component wraps the hook so callers don't need to
 * manually create one.
 *
 * Usage: place `<FiltersFromURLProvider />` near the top of any page
 * that uses the global filter store and should sync with the URL.
 */
export function FiltersFromURLProvider() {
  return (
    <Suspense>
      <InnerFiltersFromURL />
    </Suspense>
  );
}

function InnerFiltersFromURL() {
  useFiltersFromURL();
  return null;
}
