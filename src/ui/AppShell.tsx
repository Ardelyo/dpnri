import type { ReactNode } from 'react';
import type { ScreenId, TabId } from '../domain/types';
import { ROOTS, useApp } from '../store/app';
import { Icon } from './Icon';

export const TABS: [TabId, string, ScreenId][] = [
  ['peta', 'Peta', 'peta'], ['sidang', 'Sidang', 'sidang-list'], ['usulan', 'Usulan', 'usulan-list'], ['jejak', 'Jejak', 'jejak-list'], ['aku', 'Aku', 'aku'],
];

export function AppShell({ head, tab, children }: { head: string; tab?: TabId; children: ReactNode }) {
  const cur = useApp(s => s.cur);
  const canBack = useApp(s => s.stack.length > 0) && !ROOTS.includes(cur);
  const back = useApp(s => s.back);
  const go = useApp(s => s.go);
  return (
    <div className="app" data-screen={cur}>
      <header className="app-head">
        {canBack
          ? <button className="iconbtn" onClick={back} aria-label="Kembali"><Icon name="back" /></button>
          : <span className="logo">DPN</span>}
        <span className="head-t">{head}</span>
        <span className="badge-nln">Bukan lembaga negara</span>
      </header>
      <main className="scr">
        {children}
        <p className="fine">Data contoh · fiktif · DPN bukan lembaga negara</p>
      </main>
      {tab && (
        <nav className="tabbar" aria-label="Menu utama">
          {TABS.map(([id, label, screen]) => (
            <button key={id} className={`tab${tab === id ? ' on' : ''}`} aria-current={tab === id ? 'page' : undefined} onClick={() => go(screen)}>
              <Icon name={id} />{label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
