// Thin coloured bar showing how much of a subscription is used.
export default function ProgressBar({ theme, percent }) {
  return (
    <div className={`w-full h-1.5 rounded-full mb-3 ${theme.barTrack}`}>
      <div
        className={`h-full rounded-full transition-all duration-700 ${theme.barColor}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
