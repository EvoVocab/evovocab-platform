import type { SessionStatus } from './type';

export const SESSION_STATUS_BADGE: Record<SessionStatus, string> = {
  IN_PROGRESS: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  COMPLETED: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
};

export function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
