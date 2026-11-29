'use client';

import type { ReactNode } from 'react';
import { ChevronDown, Info, ShieldCheck } from 'lucide-react';

export function InfoHint({
  label,
  icon = 'info',
  children,
}: {
  label: string;
  icon?: 'info' | 'shield';
  children: ReactNode;
}) {
  const Icon = icon === 'shield' ? ShieldCheck : Info;
  return (
    <details className="mina-info-hint">
      <summary>
        <Icon size={14} aria-hidden="true" />
        <span>{label}</span>
        <ChevronDown size={14} className="mina-info-chevron" aria-hidden="true" />
      </summary>
      <div className="mina-info-panel">{children}</div>
    </details>
  );
}
