import { useSyncExternalStore } from 'react';

type BreakpointState = {
  isMobile: boolean; // < sm
  isTablet: boolean; // >= sm && < lg
  isDesktop: boolean; // >= lg
};

// Đọc giá trị --breakpoint-* từ :root của Tailwind v4 (fallback về chuẩn mặc định)
function getTailwindBreakpoint(name: 'sm' | 'md' | 'lg' | 'xl', fallback: string): string {
  if (typeof window === 'undefined') return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(`--breakpoint-${name}`)
    .trim();
  return value || fallback;
}

let smMedia: MediaQueryList | null = null;
let lgMedia: MediaQueryList | null = null;

function getMediaQueries() {
  if (typeof window === 'undefined') return null;
  if (!smMedia || !lgMedia) {
    const smValue = getTailwindBreakpoint('sm', '40rem');
    const lgValue = getTailwindBreakpoint('lg', '64rem');
    smMedia = window.matchMedia(`(min-width: ${smValue})`);
    lgMedia = window.matchMedia(`(min-width: ${lgValue})`);
  }
  return { smMedia, lgMedia };
}

let currentSnapshot: BreakpointState = {
  isMobile: false,
  isTablet: false,
  isDesktop: true,
};

function getSnapshot(): BreakpointState {
  const queries = getMediaQueries();
  if (!queries) return currentSnapshot;

  const isMinSm = queries.smMedia.matches;
  const isMinLg = queries.lgMedia.matches;

  const isMobile = !isMinSm;
  const isTablet = isMinSm && !isMinLg;
  const isDesktop = isMinLg;

  if (
    currentSnapshot.isMobile === isMobile &&
    currentSnapshot.isTablet === isTablet &&
    currentSnapshot.isDesktop === isDesktop
  ) {
    return currentSnapshot;
  }

  currentSnapshot = { isMobile, isTablet, isDesktop };
  return currentSnapshot;
}

const serverSnapshot: BreakpointState = {
  isMobile: false,
  isTablet: false,
  isDesktop: true,
};

function getServerSnapshot(): BreakpointState {
  return serverSnapshot;
}

function subscribe(callback: () => void): () => void {
  const queries = getMediaQueries();
  if (!queries)
    return () => {
      /* empty */
    };

  queries.smMedia.addEventListener('change', callback);
  queries.lgMedia.addEventListener('change', callback);

  return () => {
    queries.smMedia.removeEventListener('change', callback);
    queries.lgMedia.removeEventListener('change', callback);
  };
}

function useBreakpoint(): BreakpointState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export { useBreakpoint };
