import { cn } from '../../utils/cn'

const FILL_CLASSES = {
  teal: 'bg-teal-600',
  navy: 'bg-navy-900',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
}

/**
 * Accessible horizontal progress indicator with optional label and numeric readout.
 */
export function ProgressBar({
  value = 0,
  label,
  sublabel,
  variant = 'teal',
  size = 'md',
  showPercent = true,
  className = '',
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)))
  const heightClass = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2'

  return (
    <div className={cn('w-full', className)}>
      {(label || showPercent) && (
        <div className="flex items-baseline justify-between gap-3 mb-1.5">
          <div className="min-w-0 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            {label && <span className="text-sm font-medium text-slate-800">{label}</span>}
            {sublabel && <span className="text-xs text-slate-600">{sublabel}</span>}
          </div>
          {showPercent && (
            <span className="text-xs font-mono font-semibold text-navy-900 tabular-nums shrink-0">
              {clamped}%
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Progress'}
        className={cn('w-full bg-slate-200/75 rounded-full overflow-hidden', heightClass)}
      >
        <div
          className={cn(
            'h-full rounded-full transition-all duration-500 ease-out',
            FILL_CLASSES[variant] || FILL_CLASSES.teal,
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  )
}
