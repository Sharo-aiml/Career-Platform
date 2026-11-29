import { cn } from '../../utils/cn'

/**
 * Surface container with Growvia rounded corners, hairline border, and optional hover lift.
 */
export function Card({ children, interactive = false, className = '', ...props }) {
  return (
    <div
      className={cn(
        'bg-white rounded-2xl border border-slate-200/90',
        interactive ? 'gv-card-interactive hover:border-teal-500/40' : 'gv-card-shadow',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className = '', ...props }) {
  return (
    <div className={cn('px-6 pt-6 pb-3 flex items-start justify-between gap-4', className)} {...props}>
      {children}
    </div>
  )
}

export function CardTitle({ children, className = '', ...props }) {
  return (
    <h3 className={cn('text-base font-semibold text-slate-900 leading-snug', className)} {...props}>
      {children}
    </h3>
  )
}

export function CardDescription({ children, className = '', ...props }) {
  return (
    <p className={cn('text-sm text-slate-500 mt-1 leading-relaxed', className)} {...props}>
      {children}
    </p>
  )
}

export function CardContent({ children, className = '', ...props }) {
  return (
    <div className={cn('px-6 pb-6', className)} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({ children, className = '', ...props }) {
  return (
    <div
      className={cn(
        'px-6 py-4 bg-slate-50/70 border-t border-slate-100 rounded-b-2xl flex items-center justify-between gap-3',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
