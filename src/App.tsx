import { useEffect } from 'react';
import { bindHistory, useApp } from './store/app';
import { SCREENS } from './screens';
import { AppShell } from './ui/AppShell';
import { Toast } from './ui/Toast';
import { ErrorBoundary } from './ui/ErrorBoundary';

export default function App() {
  const cur = useApp(s => s.cur);
  useEffect(() => bindHistory(), []);
  const def = SCREENS[cur] ?? SCREENS.peta!;
  return (
    <>
      <ErrorBoundary><AppShell head={def.head} tab={def.tab}><def.C /></AppShell></ErrorBoundary>
      <Toast />
    </>
  );
}
