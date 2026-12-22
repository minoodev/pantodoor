import type {ReactNode} from 'react';

interface CrystalSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CrystalSwitchProps['size']>, string> = {
  sm: 'w-[86px] h-[35px]',
  md: 'w-[104px] h-[42px]',
  lg: 'w-[118px] h-[48px]',
};

/**
 * Exact crystal ON/OFF toggle sprite directly using the user's extracted
 * switch_on.png (روشن ✓) and switch_off.png (خاموش ✕) transparent PNGs.
 */
export function CrystalSwitch({
  checked,
  onChange,
  label,
  disabled = false,
  size = 'md',
  className = '',
}: CrystalSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => {
        if (!disabled) onChange(!checked);
      }}
      className={`sprite-btn relative inline-flex items-center justify-center shrink-0 bg-transparent border-0 p-0 focus:outline-none select-none transition-transform duration-150 ${
        disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer active:scale-95 hover:brightness-110'
      } ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src={checked ? '/assets/ui/buttons/switch_on.png' : '/assets/ui/buttons/switch_off.png'}
        alt={checked ? 'روشن' : 'خاموش'}
        draggable={false}
        className="w-full h-full object-contain pointer-events-none"
      />
    </button>
  );
}

interface CrystalSwitchRowProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function CrystalSwitchRow({
  checked,
  onChange,
  title,
  subtitle,
  icon,
  disabled = false,
  size = 'md',
  className = '',
}: CrystalSwitchRowProps) {
  return (
    <div
      onClick={() => {
        if (!disabled) onChange(!checked);
      }}
      role="button"
      tabIndex={disabled ? -1 : 0}
      onKeyDown={(e) => {
        if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onChange(!checked);
        }
      }}
      className={`w-full px-3.5 py-2.5 rounded-2xl bg-[#160A38]/80 border border-purple-400/35 flex items-center justify-between gap-3 transition-colors ${
        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-amber-300/60'
      } ${className}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        {icon && <span className="shrink-0">{icon}</span>}
        <div className="min-w-0 text-right">
          <p className="text-xs sm:text-sm font-extrabold text-white leading-snug">{title}</p>
          {subtitle && (
            <p className="text-[11px] font-semibold text-purple-200/75 leading-snug mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      <div
        onClick={(e) => e.stopPropagation()}
        className="shrink-0 flex items-center"
      >
        <CrystalSwitch
          checked={checked}
          onChange={onChange}
          label={typeof title === 'string' ? title : undefined}
          disabled={disabled}
          size={size}
        />
      </div>
    </div>
  );
}
