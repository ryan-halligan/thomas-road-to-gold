import { useMemo } from 'react';

interface ConfettiBurstProps {
  /** Optional custom palette; defaults to Championship Gold + Aquatic tones */
  colors?: string[];
  /** Number of lightweight CSS-animated particles (default 42) */
  count?: number;
  /** Unique trigger key to replay burst */
  burstKey?: string | number;
}

const DEFAULT_COLORS = [
  '#FFD700',
  '#FACC15',
  '#38BDF8',
  '#4ADE80',
  '#FFFFFF',
  '#FB7185',
];

/**
 * Lightweight zero-dependency GPU-accelerated confetti burst.
 * Automatically disabled when user enables `prefers-reduced-motion`.
 */
export function ConfettiBurst({
  colors = DEFAULT_COLORS,
  count = 42,
  burstKey = 'default',
}: ConfettiBurstProps) {
  const pieces = useMemo(() => {
    const safeCount = Math.max(12, Math.min(72, count));
    return Array.from({ length: safeCount }, (_, i) => {
      const left = ((i * 37 + 11) % 98) + 1;
      const delay = ((i * 17) % 100) / 140; // 0 .. 0.71s
      const dur = 2.1 + ((i * 23) % 100) / 85; // 2.1 .. 3.27s
      const drift = (((i * 29) % 120) - 60) * 1.1; // -66px .. +66px
      const rot = 360 + ((i * 73) % 540);
      const isCircle = i % 5 === 0;
      return {
        id: `${burstKey}-${i}`,
        left,
        delay,
        dur,
        drift,
        rot,
        isCircle,
        w: isCircle ? 8 : i % 3 === 0 ? 11 : 8,
        h: isCircle ? 8 : i % 2 === 0 ? 14 : 9,
        color: colors[i % colors.length],
      };
    });
  }, [colors, count, burstKey]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-[60] motion-reduce:hidden"
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          className={`animate-confetti-fall absolute top-0 ${
            p.isCircle ? 'rounded-full' : 'rounded-[2px]'
          }`}
          style={
            {
              left: `${p.left}%`,
              width: `${p.w}px`,
              height: `${p.h}px`,
              backgroundColor: p.color,
              '--cf-drift': `${p.drift}px`,
              '--cf-rot': `${p.rot}deg`,
              '--cf-dur': `${p.dur}s`,
              '--cf-delay': `${p.delay}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
