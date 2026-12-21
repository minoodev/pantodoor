import {formatFaNumber} from '../data/wordBank';

interface CircularTimerProps {
  remainingSec: number;
  totalSec: number;
  accentColor?: string;
  size?: number;
  label?: string;
  countUp?: boolean;
}

export function CircularTimer({
  remainingSec,
  totalSec,
  accentColor = '#1F7AE0',
  size = 136,
  label,
  countUp = false,
}: CircularTimerProps) {
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const safeTotal = Math.max(1, totalSec);

  const progress = countUp
    ? Math.min(1, (remainingSec % safeTotal) / safeTotal || (remainingSec > 0 ? 1 : 0))
    : Math.max(0, Math.min(1, remainingSec / safeTotal));
  const offset = circumference * (1 - progress);

  const isUrgent = !countUp && remainingSec <= 10 && remainingSec > 0;
  const isTimeUp = !countUp && remainingSec === 0;
  const strokeColor = isTimeUp || isUrgent ? '#E03A3A' : accentColor;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0 rounded-full bg-white dark:bg-[#19233D] shadow-[0_6px_0_rgba(19,85,163,0.14)] dark:shadow-[0_6px_0_rgba(0,0,0,0.35)]"
      style={{width: size, height: size}}
    >
      <svg className="-rotate-90" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-[#E3EEFA] dark:text-[#283554]"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{transition: 'stroke-dashoffset 240ms linear, stroke 180ms ease'}}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center select-none">
        <span
          className={`tabular-nums font-display leading-none ${
            size >= 120 ? 'text-4xl' : 'text-2xl'
          } ${
            isTimeUp || isUrgent
              ? 'text-[#E03A3A] dark:text-[#FF7A7A]'
              : 'text-[#162238] dark:text-white'
          }`}
        >
          {formatFaNumber(remainingSec)}
        </span>
        <span className="mt-1 text-[11px] font-bold text-[#5C7194] dark:text-slate-400">
          {label ??
            (countUp
              ? 'ثانیه گذشته'
              : isTimeUp
              ? 'پایان زمان'
              : isUrgent
              ? 'عجله کن!'
              : 'ثانیه')}
        </span>
      </div>
    </div>
  );
}
