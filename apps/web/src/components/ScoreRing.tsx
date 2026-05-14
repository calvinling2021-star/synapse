export function ScoreRing({
  score,
  grade,
  size = 120,
  label = "Growth Score",
}: {
  score: number;
  grade: string;
  size?: number;
  label?: string;
}) {
  const radius = (size - 14) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.max(0, Math.min(100, score)) / 100);
  return (
    <div
      className="flex flex-col items-center"
      role="img"
      aria-label={`${label}: ${score} out of 100, grade ${grade}`}
    >
      <svg width={size} height={size} className="rotate-[-90deg]">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={8}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#gradient)"
          strokeWidth={8}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#818cf8" />
          </linearGradient>
        </defs>
      </svg>
      <div className="-mt-[78%] flex flex-col items-center" style={{ marginTop: -size * 0.65 }}>
        <span className="text-3xl font-semibold tabular-nums text-ink-50">{score}</span>
        <span className="text-xs uppercase tracking-widest text-ink-500">grade {grade}</span>
      </div>
    </div>
  );
}
