import { AlertTriangle, CheckCircle2, Inbox, Loader2 } from 'lucide-react'
import { cn } from '../../utils/cn'
import { Button } from './Button'

/**
 * Centered loading spinner state for async views and data fetches.
 */
export function LoadingState({ title = 'Loading...', description, className = '' }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-12 px-6 rounded-2xl border border-slate-200 bg-white',
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <div className="h-11 w-11 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center mb-3">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      {description && <p className="text-sm text-slate-500 mt-1 max-w-sm">{description}</p>}
    </div>
  )
}

/**
 * Empty state encouraging the student's next action.
 */
export function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description,
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center py-12 px-6 rounded-2xl border border-dashed border-slate-300 bg-white/80',
        className,
      )}
    >
      <div className="h-12 w-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h4 className="text-base font-semibold text-slate-900">{title}</h4>
      {description && <p className="text-sm text-slate-500 mt-1 max-w-md">{description}</p>}
      {actionLabel && onAction && (
        <Button variant="teal" size="sm" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

/**
 * Error banner/panel with optional retry action.
 */
export function ErrorState({
  title = 'Something went wrong',
  description = 'Please check your connection or try again.',
  onRetry,
  className = '',
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl border border-rose-200 bg-rose-50/70',
        className,
      )}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-rose-950">{title}</p>
          <p className="text-sm text-rose-800 mt-0.5">{description}</p>
        </div>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="shrink-0">
          Try again
        </Button>
      )}
    </div>
  )
}

/**
 * Non-intrusive success banner for completed actions.
 */
export function SuccessBanner({ title, description, className = '' }) {
  return (
    <div
      role="status"
      className={cn(
        'flex items-start gap-3 p-4 rounded-2xl border border-teal-200 bg-teal-50/80',
        className,
      )}
    >
      <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0 mt-0.5" aria-hidden="true" />
      <div>
        <p className="text-sm font-semibold text-teal-950">{title}</p>
        {description && <p className="text-sm text-teal-800 mt-0.5">{description}</p>}
      </div>
    </div>
  )
}
