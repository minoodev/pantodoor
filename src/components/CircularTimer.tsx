import {formatFaNumber} from '../data/wordBank';

interface CircularTimerProps {
  remainingSec: number;
  totalSec: number;
  accentColor?: string;
  size?: number;
  label?: string;
}

export function CircularTimer({
  remainingSec,
  totalSec,
  accentColor = '#3B5BDB',
  size = 128,
  label,
}: CircularTimerProps) {
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const safeTotal = Math.max(1, totalSec);
  const progress = Math.max(0, Math.min(1, remainingSec / safeTotal));
  const offset = circumference * (1 - progress);
  const isUrgent = remainingSec <= 10 && remainingSec > 0;
  const isTimeUp = remainingSec === 0;
  const strokeColor = isTimeUp || isUrgent ? '#E03131' : accentColor;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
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
          className="text-slate-200 dark:text-slate-800"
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
          className={`tabular-nums font-extrabold leading-none ${
            size >= 120 ? 'text-4xl' : 'text-2xl'
          } ${
            isTimeUp || isUrgent
              ? 'text-[#E03131] dark:text-[#FF6B6B]'
              : 'text-slate-900 dark:text-white'
          }`}
        >
          {formatFaNumber(remainingSec)}
        </span>
        <span className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {label ?? (isTimeUp ? 'پایان زمان' : isUrgent ? 'عجله کن!' : 'ثانیه')}
        </span>
      </div>
    </div>
  );
}
