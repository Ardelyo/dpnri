const P: Record<string, string> = {
  s: '<path d="M4 12l5 5L20 6"/>',
  c: '<path d="M4 7h16M4 12h10M4 17h7"/>',
  t: '<path d="M6 6l12 12M18 6L6 18"/>',
  none: '<path d="M5 12h14"/>',
  peta: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  sidang: '<path d="M3 20h18M5 20v-6M19 20v-6M12 4a8 8 0 0 0-8 8h16a8 8 0 0 0-8-8z"/>',
  usulan: '<path d="M12 3v12M6 9l6-6 6 6M5 21h14"/>',
  jejak: '<path d="M5 5h14v14H5z"/><path d="M8 10l3 3 5-6"/>',
  aku: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 15-5 16 0"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  share: '<path d="M12 3v12M7 8l5-5 5 5M5 14v6h14v-6"/>',
  flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
  lock: '<rect x="5" y="11" width="14" height="10"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  pin: '<path d="M12 21s-7-7-7-12a7 7 0 0 1 14 0c0 5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
};
export type IconName = keyof typeof P;

export function Icon({ name, className = '' }: { name: string; className?: string }) {
  return <svg className={`ico ${className}`} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: P[name] ?? '' }} />;
}
