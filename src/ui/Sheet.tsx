import type { ReactNode } from 'react';
export function Sheet({ label, children }: { label: string; children: ReactNode }) {
  return <div className="sheet" role="dialog" aria-label={label}><div className="grab" />{children}</div>;
}
