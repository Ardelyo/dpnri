import { useEffect, useState } from 'react';
import { useApp } from '../store/app';

export function Toast() {
  const toast = useApp(s => s.toast);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!toast) return;
    setOn(true);
    const t = setTimeout(() => setOn(false), 2600);
    return () => clearTimeout(t);
  }, [toast]);
  return <div className={`toast${on ? ' on' : ''}`} role="status" aria-live="polite">{toast?.msg}</div>;
}
