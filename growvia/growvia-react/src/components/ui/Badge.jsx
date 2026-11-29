import { CheckCircle2, CircleDashed, Sparkles, TrendingUp } from 'lucide-react'
import { SKILL_STATES } from '../../data/skillStates'
import { cn } from '../../utils/cn'

const BADGE_VARIANTS = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  navy: 'bg-navy-900 text-white border-navy-900',
  teal: 'bg-teal-50 text-teal-700 border-teal-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  rose: 'bg-rose-50 text-rose-700 border-rose-200',
}

/**
 * Compact pill badge for status, category, and evidence tags.
 */
export function Badge({ children, variant = 'neutral', icon: Icon, className = '' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap',
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral,
        className,
      )}
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      {children}
    </span>
  )
}

const STATE_BADGE_MAP = {
  [SKILL_STATES.NOT_ASSESSED]: { variant: 'neutral', icon: CircleDashed },
  [SKILL_STATES.DEVELOPING]: { variant: 'amber', icon: TrendingUp },
  [SKILL_STATES.PROFICIENT]: { variant: 'teal', icon: CheckCircle2 },
}

/**
 * Displays one of the three canonical Evidence-Based Skill Profile states.
 */
export function SkillStateBadge({ state, className = '' }) {
  const config = STATE_BADGE_MAP[state] || STATE_BADGE_MAP[SKILL_STATES.NOT_ASSESSED]
  return (
    <Badge variant={config.variant} icon={config.icon} className={className}>
      {state || SKILL_STATES.NOT_ASSESSED}
    </Badge>
  )
}

/**
 * Clearly distinguishes verified evidence from self-reported familiarity.
 */
export function EvidenceOriginBadge({ source = 'verified', className = '' }) {
  const isSelfReported = source === 'self_reported'
  return (
    <Badge
      variant={isSelfReported ? 'neutral' : 'teal'}
      icon={isSelfReported ? undefined : Sparkles}
      className={className}
    >
      {isSelfReported ? 'Self-Reported (Unverified)' : 'Verified Evidence'}
    </Badge>
  )
}
