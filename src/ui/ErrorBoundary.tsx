import { Component } from 'react';
import type { ReactNode } from 'react';
import { resetApp } from '../store/app';

/** Jaring pengaman: data demo rusak tidak boleh berakhir di layar putih. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="app"><main className="scr empty">
        <h1 className="h1">Ada yang tidak beres</h1>
        <p className="lede">Data demo di perangkat ini tidak bisa dibaca. Mulai ulang demo untuk membersihkannya.</p>
        <button className="btn" onClick={() => { resetApp(); this.setState({ failed: false }); }}>Mulai ulang demo</button>
      </main></div>
    );
  }
}
