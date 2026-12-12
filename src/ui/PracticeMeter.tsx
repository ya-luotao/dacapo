/** The accompanying text gives the count, including when the track is empty. */
export function PracticeMeter({ done, total }: { done: number; total: number }) {
  return (
    <span className="practice-meter" aria-hidden="true">
      <span style={{ width: `${100 * Math.min(1, done / total)}%` }} />
    </span>
  );
}
