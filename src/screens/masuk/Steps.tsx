export function Steps({ at }: { at: number }) {
  return (
    <div className="steps" role="img" aria-label={`Langkah ${at} dari 4`}>
      {[1, 2, 3, 4].map(k => <span key={k} className={k <= at ? 'on' : ''} />)}
    </div>
  );
}
