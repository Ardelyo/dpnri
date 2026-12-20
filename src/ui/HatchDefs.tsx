/** Pola bergaris untuk provinsi/kursi dengan < 30 suara (spek §6b). */
export function HatchDefs() {
  return (
    <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="6" height="6" className="hatch-bg" /><line x1="0" y1="0" x2="0" y2="6" className="hatch-ln" />
    </pattern>
  );
}
