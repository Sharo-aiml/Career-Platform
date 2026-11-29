import { cn } from '../../utils/cn'

/**
 * Growvia brand mark combining a deep-navy emblem and upward growth trajectory.
 */
export function GrowviaLogo({ theme = 'light', showTagline = false, className = '' }) {
  const isDarkSurface = theme === 'dark'

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-sm ring-1 ring-white/15 shrink-0">
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5 text-white"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 17l5.5-5.5 3.5 3.5L20 7" />
          <path d="M15 7h5v5" />
        </svg>
      </div>
      <div className="leading-tight">
        <div
          className={cn(
            'text-lg font-bold tracking-tight font-display',
            isDarkSurface ? 'text-white' : 'text-navy-900',
          )}
        >
          Grow<span className="text-teal-500">via</span>
        </div>
        {showTagline && (
          <p className={cn('text-[11px] font-medium', isDarkSurface ? 'text-slate-300' : 'text-slate-500')}>
            Grow Your Skills. Shape Your Future.
          </p>
        )}
      </div>
    </div>
  )
}
