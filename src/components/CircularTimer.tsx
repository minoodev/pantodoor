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
  accentColor = '#FFE047',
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
  const strokeColor = isTimeUp || isUrgent ? '#FF4D6D' : accentColor;

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 rounded-full bg-gradient-to-b from-[#2A1463] to-[#140836] border-2 ${
        isUrgent || isTimeUp
          ? 'border-[#FF6B7B] shadow-[0_0_26px_rgba(255,77,109,0.65)] animate-pulse-danger'
          : 'border-amber-300/60 shadow-[0_0_22px_rgba(255,224,71,0.28)]'
      }`}
      style={{width: size, height: size}}
    >
      <svg className="-rotate-90" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(139, 92, 246, 0.28)"
          strokeWidth={strokeWidth}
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
          style={{
            transition: 'stroke-dashoffset 240ms linear, stroke 180ms ease',
            filter: `drop-shadow(0 0 6px ${strokeColor})`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center select-none">
        <span
          className={`tabular-nums font-display leading-none drop-shadow-[0_2px_0_rgba(0,0,0,0.55)] ${
            size >= 120 ? 'text-4xl' : 'text-2xl'
          } ${isTimeUp || isUrgent ? 'text-[#FF8FA3]' : 'text-[#FFE047]'}`}
        >
          {formatFaNumber(remainingSec)}
        </span>
        <span className="mt-1 text-[11px] font-extrabold text-purple-100/85">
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
