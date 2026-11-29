import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Compass,
  FolderGit2,
  GitCompareArrows,
  Info,
  Map,
  PlayCircle,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  EvidenceOriginBadge,
  ProgressBar,
  SkillStateBadge,
} from '../components/ui'
import { useCareer } from '../context/useCareer'
import {
  DEMO_ACTIVE_PROJECTS_COUNT,
  DEMO_NEXT_ACTION,
  DEMO_PRIORITY_GAPS,
  DEMO_RECENT_ACTIVITY,
  DEMO_ROADMAP_MILESTONES,
  DEMO_SKILLS,
  DEMO_STUDENT_PROFILE,
  computeDashboardSummary,
} from '../data/dashboardDemoData'
import { SKILL_STATES } from '../data/skillStates'

const MILESTONE_STATUS_META = {
  Completed: { variant: 'teal', icon: CheckCircle2 },
  'In Progress': { variant: 'amber', icon: PlayCircle },
  Upcoming: { variant: 'neutral', icon: Clock },
}

const ACTIVITY_ICON_MAP = {
  assessment: Target,
  milestone: Award,
  project: FolderGit2,
}

function formatTodayLabel() {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date())
}

/**
 * Phase 2 Student Dashboard displaying career readiness, verified vs unassessed skills,
 * priority skill gaps, next best action, roadmap milestones, and recent activity.
 */
export function DashboardPage() {
  const navigate = useNavigate()
  const { targetCareer } = useCareer()
  const studentFirstName = DEMO_STUDENT_PROFILE.firstName
  const summary = computeDashboardSummary(
    DEMO_SKILLS,
    DEMO_ROADMAP_MILESTONES,
    DEMO_ACTIVE_PROJECTS_COUNT,
  )
  const todayLabel = formatTodayLabel()

  const statCards = [
    {
      label: 'Career Readiness',
      value: `${summary.readinessPercent}%`,
      helper: 'Based on verified evidence only',
      icon: TrendingUp,
      accentClass: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Skills Assessed',
      value: `${summary.assessedCount} / ${summary.totalSkillsCount}`,
      helper: `${summary.totalSkillsCount - summary.assessedCount} unassessed remaining`,
      icon: Target,
      accentClass: 'bg-slate-100 text-navy-900',
    },
    {
      label: 'Learning Milestones',
      value: `${summary.completedMilestones} / ${summary.totalMilestones}`,
      helper: '1 milestone in progress',
      icon: Map,
      accentClass: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Active Projects',
      value: String(summary.activeProjectsCount),
      helper: 'Building portfolio proof',
      icon: FolderGit2,
      accentClass: 'bg-amber-50 text-amber-700',
    },
  ]

  return (
    <div className="space-y-6">
      {/* 1. Personalized Welcome Header + Sample Data Indicator */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-xs font-medium text-slate-500">{todayLabel}</span>
            <span className="text-slate-300" aria-hidden="true">
              •
            </span>
            <Badge variant="amber" icon={Info}>
              Sample Demo Data
            </Badge>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight">
            Good morning, {studentFirstName} 👋
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Let&apos;s keep building your future. Here&apos;s your career progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link to="/assessments">
            <Button variant="teal" size="md" icon={Target}>
              Take Assessment
            </Button>
          </Link>
          <Link to="/careers">
            <Button variant="secondary" size="md" icon={Compass}>
              Explore Careers
            </Button>
          </Link>
        </div>
      </section>

      {/* 2. Career Goal Card + 6. Personalized Next Action */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <CardHeader className="flex-col sm:flex-row pb-4">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-700">
                  <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Selected Career Goal
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-navy-900 mt-1.5">
                  {targetCareer.title}
                </h3>
                <p className="text-sm text-slate-600 mt-0.5">
                  {targetCareer.track}
                </p>
              </div>

              <div className="shrink-0 sm:text-right">
                <span className="text-xs font-semibold text-slate-600 block">
                  Verified Readiness
                </span>
                <span className="text-2xl sm:text-3xl font-bold font-mono text-teal-700 tabular-nums">
                  {summary.readinessPercent}%
                </span>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-700">Progress toward role benchmark</span>
                  <span className="font-mono font-semibold text-navy-900">
                    {targetCareer.targetReadinessLabel}
                  </span>
                </div>
                <ProgressBar
                  value={summary.readinessPercent}
                  showPercent={false}
                  variant="teal"
                  size="md"
                />
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">
                Steady progress — verifying{' '}
                <span className="font-semibold text-navy-900">Machine Learning</span> and{' '}
                <span className="font-semibold text-navy-900">Statistics</span> will give you a
                complete baseline.
              </p>
            </CardContent>
          </div>

          <CardFooter className="flex-wrap">
            <span className="text-xs font-medium text-slate-600">
              Want to compare other career tracks?
            </span>
            <Link to="/careers">
              <Button variant="secondary" size="sm" icon={ArrowRight}>
                Change Career Target
              </Button>
            </Link>
          </CardFooter>
        </Card>

        {/* Personalized Next Action */}
        <Card className="lg:col-span-5 border-teal-200 flex flex-col justify-between">
          <div>
            <CardHeader className="pb-3">
              <div>
                <Badge variant="teal" icon={Sparkles}>
                  {DEMO_NEXT_ACTION.badge}
                </Badge>
                <CardTitle className="text-lg text-navy-900 mt-3">
                  {DEMO_NEXT_ACTION.title}
                </CardTitle>
                <CardDescription className="text-slate-600 mt-1.5">
                  {DEMO_NEXT_ACTION.description}
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="pt-1 space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                  <Clock className="h-3.5 w-3.5 text-teal-600 shrink-0" aria-hidden="true" />
                  {DEMO_NEXT_ACTION.estimatedTime}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 shrink-0" aria-hidden="true" />
                  {DEMO_NEXT_ACTION.impact}
                </span>
              </div>
            </CardContent>
          </div>

          <CardFooter className="flex-wrap gap-2.5">
            <Button
              variant="teal"
              size="md"
              icon={ArrowRight}
              onClick={() => navigate(DEMO_NEXT_ACTION.ctaRoute)}
            >
              {DEMO_NEXT_ACTION.ctaLabel}
            </Button>
            <Button
              variant="ghost"
              size="md"
              onClick={() => navigate(DEMO_NEXT_ACTION.secondaryRoute)}
            >
              {DEMO_NEXT_ACTION.secondaryLabel}
            </Button>
          </CardFooter>
        </Card>
      </section>

      {/* 3. Overview Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} interactive className="h-full">
              <div className="p-5 flex items-start justify-between gap-3 h-full">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-bold font-mono text-navy-900 mt-1.5 tabular-nums">
                    {stat.value}
                  </p>
                  <p className="text-xs text-slate-600 mt-1.5 leading-snug">{stat.helper}</p>
                </div>
                <div
                  className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${stat.accentClass}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
            </Card>
          )
        })}
      </section>

      {/* 4. Evidence-Based Skills Overview + 5. Skill Gaps Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card className="lg:col-span-7 flex flex-col">
          <CardHeader>
            <div>
              <CardTitle>Evidence-Based Skills Overview</CardTitle>
              <CardDescription>
                Sample skill profile for {targetCareer.title}. Self-reported
                familiarity never counts as verified proficiency.
              </CardDescription>
            </div>
            <Badge variant="neutral" className="shrink-0">
              5 Core Skills
            </Badge>
          </CardHeader>

          <CardContent className="space-y-3 flex-1">
            {DEMO_SKILLS.map((skill) => {
              const isUnassessed = skill.state === SKILL_STATES.NOT_ASSESSED
              const barVariant =
                skill.state === SKILL_STATES.PROFICIENT
                  ? 'teal'
                  : skill.state === SKILL_STATES.DEVELOPING
                    ? 'amber'
                    : 'navy'

              return (
                <div
                  key={skill.id}
                  className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/50 hover:bg-white transition-colors space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="text-sm font-semibold text-navy-900">{skill.name}</span>
                      <span className="text-xs text-slate-500">• {skill.category}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <SkillStateBadge state={skill.state} />
                      <EvidenceOriginBadge
                        source={skill.isVerified ? 'verified' : 'self_reported'}
                      />
                    </div>
                  </div>

                  {isUnassessed ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-0.5">
                      <span>
                        Verified score: <strong className="text-navy-900">None yet</strong> ·
                        Self-reported: <strong className="text-navy-900">{skill.selfReportedLevel}</strong>{' '}
                        (not verified)
                      </span>
                      <Link
                        to="/assessments"
                        className="text-teal-700 font-medium hover:text-teal-800 inline-flex items-center gap-1 shrink-0"
                      >
                        Verify now <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                  ) : (
                    <ProgressBar
                      value={skill.verifiedScore}
                      label={skill.evidenceSource}
                      sublabel={`Target ${skill.targetScore}% · Self-reported: ${skill.selfReportedLevel}`}
                      variant={barVariant}
                      size="sm"
                    />
                  )}
                </div>
              )
            })}
          </CardContent>
        </Card>

        {/* Skill Gaps Preview */}
        <Card className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <CardHeader>
              <div>
                <CardTitle>Priority Skill Gaps</CardTitle>
                <CardDescription>
                  Comparing your verified evidence against {targetCareer.title}{' '}
                  requirements.
                </CardDescription>
              </div>
              <GitCompareArrows className="h-5 w-5 text-teal-600 shrink-0" aria-hidden="true" />
            </CardHeader>

            <CardContent className="space-y-3">
              {DEMO_PRIORITY_GAPS.map((gap) => (
                <div
                  key={gap.id}
                  className="p-4 rounded-xl border border-slate-200 bg-white space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-navy-900">{gap.skill}</span>
                    <Badge variant={gap.priority === 'High Priority' ? 'rose' : 'amber'}>
                      {gap.priority}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70">
                      <span className="text-slate-500 block">Current</span>
                      <span className="font-medium text-slate-800 leading-snug block mt-0.5">
                        {gap.currentLabel}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-teal-50/70 border border-teal-100">
                      <span className="text-teal-700 block">Target</span>
                      <span className="font-medium text-teal-900 leading-snug block mt-0.5">
                        {gap.targetLabel}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{gap.reason}</p>
                </div>
              ))}
            </CardContent>
          </div>

          <CardFooter className="flex-wrap">
            <span className="text-xs text-slate-500">Deterministic gap ranking</span>
            <Link to="/skill-gaps">
              <Button variant="primary" size="sm" icon={ArrowRight}>
                View Skill Gap Analysis
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </section>

      {/* 7. Learning Roadmap Preview + 8. Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <CardHeader>
              <div>
                <CardTitle>Learning Roadmap Preview</CardTitle>
                <CardDescription>
                  Milestones prioritized around your target role and current skill gaps.
                </CardDescription>
              </div>
              <Badge variant="navy" className="shrink-0">
                {summary.completedMilestones}/{summary.totalMilestones} Done
              </Badge>
            </CardHeader>

            <CardContent className="space-y-3">
              {DEMO_ROADMAP_MILESTONES.map((milestone) => {
                const statusMeta =
                  MILESTONE_STATUS_META[milestone.status] || MILESTONE_STATUS_META.Upcoming

                return (
                  <div
                    key={milestone.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200/90 bg-white"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="h-7 w-7 rounded-lg bg-navy-900 text-white text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        {milestone.step}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-navy-900 leading-snug">
                          {milestone.title}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {milestone.skill} · {milestone.tasksSummary}
                        </p>
                      </div>
                    </div>

                    <Badge
                      variant={statusMeta.variant}
                      icon={statusMeta.icon}
                      className="self-start sm:self-center shrink-0"
                    >
                      {milestone.status}
                    </Badge>
                  </div>
                )
              })}
            </CardContent>
          </div>

          <CardFooter className="flex-wrap">
            <span className="text-xs text-slate-500">Sample roadmap milestones</span>
            <Link to="/roadmap">
              <Button variant="teal" size="sm" icon={Map}>
                Open Learning Roadmap
              </Button>
            </Link>
          </CardFooter>
        </Card>

        {/* Recent Activity Timeline */}
        <Card className="lg:col-span-5 flex flex-col">
          <CardHeader>
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest assessments, milestones, and project updates.</CardDescription>
            </div>
          </CardHeader>

          <CardContent className="flex-1">
            <ol className="relative border-l border-slate-200 ml-3 space-y-5">
              {DEMO_RECENT_ACTIVITY.map((item) => {
                const Icon = ACTIVITY_ICON_MAP[item.type] || CheckCircle2
                return (
                  <li key={item.id} className="pl-6 relative">
                    <span className="absolute -left-3.5 top-0.5 h-7 w-7 rounded-full bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <p className="text-sm font-semibold text-navy-900 leading-snug">{item.title}</p>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{item.detail}</p>
                    <p className="text-[11px] font-medium text-slate-500 mt-1">{item.timestamp}</p>
                  </li>
                )
              })}
            </ol>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
