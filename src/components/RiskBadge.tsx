import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { RiskLevel } from '../utils/urlAnalyzer';

interface RiskBadgeProps {
  level: RiskLevel;
  size?: 'sm' | 'md';
}

export function RiskBadge({ level, size = 'md' }: RiskBadgeProps) {
  const paddingClass = size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm';

  if (level === 'Safe') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/15 font-semibold text-emerald-300 whitespace-nowrap shrink-0 ${paddingClass}`}
      >
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Safe</span>
      </span>
    );
  }

  if (level === 'Suspicious') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/15 font-semibold text-amber-300 whitespace-nowrap shrink-0 ${paddingClass}`}
      >
        <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Suspicious</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border border-red-500/45 bg-red-500/15 font-semibold text-red-300 whitespace-nowrap shrink-0 ${paddingClass}`}
    >
      <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>High Risk</span>
    </span>
  );
}
