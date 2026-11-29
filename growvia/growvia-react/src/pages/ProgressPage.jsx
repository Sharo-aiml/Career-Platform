import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  Compass,
  FileCheck2,
  FolderGit2,
  History,
  Info,
  Lock,
  Map,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  EmptyState,
  EvidenceOriginBadge,
  ProgressBar,
  SkillStateBadge,
} from '../components/ui'
import { useCareer } from '../context/useCareer'
import { ACTIVITY_FILTERS, buildProgressReport } from '../data/progressEngine'
import { loadProjectsForCareer } from '../data/projectsStorage'
import { loadCompletedTasksForCareer } from '../data/roadmapStorage'
import { SKILL_STATES } from '../data/skillStates'
import { cn } from '../utils/cn'

function formatDateTime(isoString) {
  if (!isoString) return 'No recorded user activity yet'
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(isoString))
  } catch {
    return 'Recently updated'
  }
}

const TIMELINE_ICON_MAP = {
  Assessments: Target,
  Learning: Map,
  Projects: FolderGit2,
}

/**
 * Phase 6 Progress Tracking & Career Growth page.
 * Aggregates real persisted roadmap tasks, project records, assessment snapshots,
 * and deterministic skill-gap metrics without fabricating fake history.
 */
export function ProgressPage() {
  const { targetCareer, latestAssessmentResult, assessmentHistory } = useCareer()
  const [activityFilter, setActivityFilter] = useState('All Activity')

  const completedTaskMap = useMemo(
    () => loadCompletedTasksForCareer(targetCareer.id),
    [targetCareer.id],
  )

  const careerProjectState = useMemo(
    () => loadProjectsForCareer(targetCareer.id),
    [targetCareer.id],
  )

  const report = useMemo(
    () =>
      buildProgressReport({
        targetCareer,
        latestAssessmentResult,
        assessmentHistory,
        completedTaskMap,
        careerProjectState,
      }),
    [targetCareer, latestAssessmentResult, assessmentHistory, completedTaskMap, careerProjectState],
  )

  const filteredTimeline = useMemo(() => {
    if (activityFilter === 'All Activity') return report.activityTimeline
    return report.activityTimeline.filter((item) => item.category === activityFilter)
  }, [activityFilter, report.activityTimeline])

  const activityCounts = useMemo(() => {
    const counts = {
      'All Activity': report.activityTimeline.length,
      Assessments: 0,
      Learning: 0,
      Projects: 0,
    }
    for (const item of report.activityTimeline) {
      if (counts[item.category] !== undefined) counts[item.category] += 1
    }
    return counts
  }, [report.activityTimeline])

  const {
    summary,
    readinessTrend,
    skillDevelopment,
    learningActivity,
    projectGrowth,
    achievements,
    earnedAchievementsCount,
    nextBestAction,
  } = report

  const summaryCards = [
    {
      label: 'Career Readiness Score',
      value: `${summary.careerReadiness}%`,
      helper: `Target benchmark: ${summary.targetBenchmark}%`,
      icon: TrendingUp,
      accentClass: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Skills Assessed',
      value: `${summary.skillsAssessed} / ${summary.totalSkills}`,
      helper: 'Verified evidence only',
      icon: ShieldCheck,
      accentClass: 'bg-slate-100 text-navy-900',
    },
    {
      label: 'Skills Proficient',
      value: `${summary.skillsProficient} / ${summary.totalSkills}`,
      helper: 'Meeting target benchmark',
      icon: CheckCircle2,
      accentClass: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Learning Tasks Completed',
      value: `${summary.learningTasksCompleted} / ${summary.totalLearningTasks}`,
      helper: `${learningActivity.completionPercent}% roadmap done`,
      icon: Map,
      accentClass: 'bg-slate-100 text-navy-900',
    },
    {
      label: 'Projects Completed',
      value: String(summary.projectsCompleted),
      helper: `${projectGrowth.inProgressCount} currently in progress`,
      icon: FolderGit2,
      accentClass: 'bg-amber-50 text-amber-700',
    },
  ]

  return (
    <div className="space-y-6">
      {/* 1. Page Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="teal" icon={Compass}>
              Career Target: {targetCareer.title}
            </Badge>
            <Badge variant="amber" icon={Info}>
              Demo Mode
            </Badge>
            <span className="text-xs text-slate-500 inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              Last updated: {formatDateTime(summary.lastUpdatedAt)}
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight">
            Progress &amp; Career Growth
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Track your growth, celebrate milestones, and see how close you are to your career goal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link to="/assessments">
            <Button variant="teal" size="md" icon={Target}>
              Take Assessment
            </Button>
          </Link>
          <Link to="/roadmap">
            <Button variant="secondary" size="md" icon={Map}>
              Open Roadmap
            </Button>
          </Link>
        </div>
      </section>

      {/* 2. Overall Progress Summary (5 cards) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {summaryCards.map((stat) => {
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
                  className={cn(
                    'h-10 w-10 rounded-xl flex items-center justify-center shrink-0',
                    stat.accentClass,
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
            </Card>
          )
        })}
      </section>

      {/* 3. Career Readiness Trend + 9. Dynamic Next Best Action */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card className="lg:col-span-7 flex flex-col justify-between">
          <CardHeader>
            <div>
              <CardTitle>Career Readiness Trend</CardTitle>
              <CardDescription>
                Current readiness against the {targetCareer.title} benchmark ({readinessTrend.targetBenchmark}%).
              </CardDescription>
            </div>
            <span className="text-2xl font-bold font-mono text-teal-700 tabular-nums shrink-0">
              {readinessTrend.currentReadiness}%
            </span>
          </CardHeader>

          <CardContent className="space-y-4 flex-1">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2.5">
              <ProgressBar
                value={readinessTrend.currentReadiness}
                label="Current Verified Readiness"
                sublabel={`Target benchmark: ${readinessTrend.targetBenchmark}%`}
                variant="teal"
                size="md"
              />
              {summary.usesSampleBaseline && (
                <p className="text-[11px] text-slate-500">
                  Includes sample verified baseline where live assessments have not yet been taken.
                </p>
              )}
            </div>

            {readinessTrend.hasTrendHistory ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600">
                    Previous snapshot:{' '}
                    <strong className="font-mono text-navy-900">
                      {readinessTrend.previousReadiness}%
                    </strong>
                  </span>
                  <Badge variant={readinessTrend.readinessDelta >= 0 ? 'teal' : 'amber'}>
                    {readinessTrend.readinessDelta >= 0 ? '+' : ''}
                    {readinessTrend.readinessDelta} pts change
                  </Badge>
                </div>

                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={readinessTrend.snapshots}
                      margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#475569' }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="readiness"
                        name="Readiness %"
                        stroke="#0D9488"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: '#09152B' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-white space-y-1.5">
                <p className="text-xs font-semibold text-navy-900 flex items-center gap-1.5">
                  <History className="h-4 w-4 text-teal-600" aria-hidden="true" />
                  Historical Trend Building
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {readinessTrend.snapshots.length === 1
                    ? '1 assessment snapshot recorded so far. Complete a second assessment later to plot change over time.'
                    : 'No historical readiness snapshots recorded yet. Historical tracking begins automatically as you complete assessments over time — Growvia never fabricates past trend data.'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 9. Next Best Action */}
        <Card className="lg:col-span-5 border-teal-200 flex flex-col justify-between">
          <div>
            <CardHeader>
              <div>
                <Badge variant="teal" icon={Sparkles}>
                  Recommended Next Step
                </Badge>
                <CardTitle className="text-lg text-navy-900 mt-3">{nextBestAction.title}</CardTitle>
                <CardDescription className="text-slate-600 mt-1.5">
                  {nextBestAction.description}
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="pt-1">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700">
                <span className="font-semibold text-teal-700 block">{nextBestAction.priorityTag}</span>
                <span className="text-slate-600 mt-0.5 block">
                  Determined dynamically from your unassessed skills, roadmap tasks, and projects.
                </span>
              </div>
            </CardContent>
          </div>

          <CardFooter className="flex-wrap gap-2">
            <Link to={nextBestAction.route}>
              <Button variant="teal" size="md" icon={ArrowRight}>
                {nextBestAction.ctaLabel}
              </Button>
            </Link>
            <Link to="/skill-gaps">
              <Button variant="ghost" size="md">
                View Skill Gaps
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </section>

      {/* 4. Skill Development Overview (Recharts + Evidence Attribution) */}
      <section aria-labelledby="skill-dev-heading">
        <Card>
          <CardHeader>
            <div>
              <CardTitle id="skill-dev-heading">Skill Development Overview</CardTitle>
              <CardDescription>
                Verified score vs. target benchmark for {targetCareer.title}. Assessment, Learning,
                and Project evidence are tracked separately; unassessed skills show 0 and remain
                unverified.
              </CardDescription>
            </div>
            <BarChart3 className="h-5 w-5 text-teal-600 shrink-0" aria-hidden="true" />
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Recharts Grouped Bar Chart */}
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={skillDevelopment}
                  margin={{ top: 10, right: 16, left: -12, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="skill" tick={{ fontSize: 12, fill: '#0F172A' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar
                    dataKey="chartScore"
                    name="Current Verified %"
                    fill="#0D9488"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="targetScore"
                    name="Target Benchmark %"
                    fill="#09152B"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Structured Skill Evidence Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {skillDevelopment.map((item) => {
                const isUnassessed = item.state === SKILL_STATES.NOT_ASSESSED
                return (
                  <div
                    key={item.skill}
                    className="p-4 rounded-xl border border-slate-200/90 bg-slate-50/50 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-navy-900">{item.skill}</span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <SkillStateBadge state={item.state} />
                        {item.evidenceType === 'live_assessment' && (
                          <EvidenceOriginBadge source="verified" />
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <span>
                        Verified:{' '}
                        <strong className="font-mono text-navy-900">
                          {isUnassessed ? 'Not Assessed' : `${item.currentScore}%`}
                        </strong>
                      </span>
                      <span>
                        Target: <strong className="font-mono text-navy-900">{item.targetScore}%</strong>
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11px]">
                      <Badge variant="neutral">
                        Assessment: {isUnassessed ? 'None' : item.evidenceLabel}
                      </Badge>
                      <Badge variant="navy">
                        Learning: {item.learningTasksCompleted} task(s)
                      </Badge>
                      <Badge variant="amber">
                        Project Proof: {item.completedProjectsCount} completed
                      </Badge>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 5. Learning Activity + 6. Project Growth */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Learning Activity */}
        <Card className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <CardHeader>
              <div>
                <CardTitle>Learning Activity</CardTitle>
                <CardDescription>
                  Derived directly from your persisted Learning Roadmap task completion.
                </CardDescription>
              </div>
              <Badge variant="navy">
                {learningActivity.completedMilestones} / {learningActivity.totalMilestones} Milestones
              </Badge>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="text-slate-500 block">Total Tasks</span>
                  <span className="text-lg font-bold font-mono text-navy-900">
                    {learningActivity.totalTasks}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-100">
                  <span className="text-teal-700 block">Completed</span>
                  <span className="text-lg font-bold font-mono text-teal-900">
                    {learningActivity.completedTasks}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="text-slate-500 block">Remaining</span>
                  <span className="text-lg font-bold font-mono text-navy-900">
                    {learningActivity.remainingTasks}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="text-slate-500 block">Remaining Effort</span>
                  <span className="text-base font-bold font-mono text-navy-900">
                    {learningActivity.remainingDurationLabel}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {learningActivity.milestones.map((milestone) => (
                  <div
                    key={milestone.id}
                    className="p-3 rounded-xl border border-slate-200/80 bg-white space-y-1.5"
                  >
                    <ProgressBar
                      value={milestone.progressPercent}
                      label={milestone.title}
                      sublabel={`${milestone.completedTasks}/${milestone.totalTasks} tasks`}
                      variant={milestone.isCompleted ? 'teal' : 'navy'}
                      size="sm"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </div>

          <CardFooter className="flex-wrap">
            <span className="text-xs text-slate-600">
              Est. total curriculum: {learningActivity.totalDurationLabel}
            </span>
            <Link to="/roadmap">
              <Button variant="teal" size="sm" icon={Map}>
                {learningActivity.completedTasks === 0 ? 'Start Learning' : 'Continue Roadmap'}
              </Button>
            </Link>
          </CardFooter>
        </Card>

        {/* Project Growth */}
        <Card className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <CardHeader>
              <div>
                <CardTitle>Project Growth</CardTitle>
                <CardDescription>
                  Completed projects count as portfolio proof (Student Submitted), separate from
                  verified skill assessments.
                </CardDescription>
              </div>
              <FolderGit2 className="h-5 w-5 text-teal-600 shrink-0" aria-hidden="true" />
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="text-slate-500 block">Started</span>
                  <span className="text-lg font-bold font-mono text-navy-900">
                    {projectGrowth.startedCount}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-100">
                  <span className="text-amber-800 block">In Progress</span>
                  <span className="text-lg font-bold font-mono text-amber-900">
                    {projectGrowth.inProgressCount}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-100">
                  <span className="text-teal-700 block">Completed</span>
                  <span className="text-lg font-bold font-mono text-teal-900">
                    {projectGrowth.completedCount}
                  </span>
                </div>
              </div>

              {projectGrowth.startedCount === 0 ? (
                <EmptyState
                  icon={FolderGit2}
                  title="No projects started yet"
                  description="Start a recommended build or add a custom project to generate portfolio proof."
                />
              ) : projectGrowth.completedProjects.length === 0 ? (
                <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 text-xs text-slate-600 leading-relaxed">
                  You have {projectGrowth.inProgressCount} active project(s) in progress. Mark a
                  project complete in Projects &amp; Portfolio to record Student Submitted proof
                  here.
                </div>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Submitted Portfolio Evidence
                  </p>
                  {projectGrowth.completedProjects.map((project) => (
                    <div
                      key={project.id}
                      className="p-3.5 rounded-xl border border-teal-200 bg-teal-50/35 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-navy-900">{project.title}</span>
                        <Badge variant="amber" icon={FileCheck2}>
                          Portfolio Proof · Student Submitted
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-600">
                        Skills demonstrated: {project.skills.join(', ')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </div>

          <CardFooter>
            <span className="text-xs text-slate-500">Tracked via Projects &amp; Portfolio</span>
            <Link to="/projects">
              <Button variant="secondary" size="sm" icon={ArrowRight}>
                Explore Projects
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </section>

      {/* 8. Dynamic Achievements & Milestones */}
      <section aria-labelledby="achievements-heading">
        <Card>
          <CardHeader>
            <div>
              <CardTitle id="achievements-heading">Achievements &amp; Milestones</CardTitle>
              <CardDescription>
                Unlocked strictly from your real completed assessments, learning tasks, and
                projects.
              </CardDescription>
            </div>
            <Badge variant="teal" icon={Award}>
              {earnedAchievementsCount} / {achievements.length} Earned
            </Badge>
          </CardHeader>

          <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={cn(
                  'p-4 rounded-xl border space-y-2',
                  ach.unlocked
                    ? 'bg-teal-50/45 border-teal-300'
                    : 'bg-slate-50/60 border-slate-200 opacity-85',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge
                    variant={ach.unlocked ? 'teal' : 'neutral'}
                    icon={ach.unlocked ? CheckCircle2 : Lock}
                  >
                    {ach.unlocked ? 'Unlocked' : 'Locked'}
                  </Badge>
                  <span className="text-[11px] font-mono text-slate-500">{ach.progressLabel}</span>
                </div>
                <h4 className="text-sm font-semibold text-navy-900">{ach.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{ach.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      {/* 7 & 10. Activity Timeline + Filters */}
      <section aria-labelledby="timeline-heading">
        <Card>
          <CardHeader className="flex-col sm:flex-row sm:items-center">
            <div>
              <CardTitle id="timeline-heading">Activity Timeline</CardTitle>
              <CardDescription>
                Real timestamped actions from your assessments, roadmap tasks, and projects.
              </CardDescription>
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Activity filters">
              {ACTIVITY_FILTERS.map((filter) => {
                const isActive = activityFilter === filter
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActivityFilter(filter)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer inline-flex items-center gap-1.5',
                      isActive
                        ? 'bg-navy-900 text-white border-navy-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50',
                    )}
                  >
                    <span>{filter}</span>
                    <span
                      className={cn(
                        'font-mono text-[11px] px-1 rounded',
                        isActive ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600',
                      )}
                    >
                      {activityCounts[filter] ?? 0}
                    </span>
                  </button>
                )
              })}
            </div>
          </CardHeader>

          <CardContent>
            {filteredTimeline.length === 0 ? (
              <div className="p-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 text-center space-y-4">
                <p className="text-sm font-semibold text-navy-900">
                  {activityFilter === 'All Activity'
                    ? 'No activity recorded yet'
                    : `No ${activityFilter.toLowerCase()} activity recorded yet`}
                </p>
                <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
                  As you take an assessment, check off learning roadmap tasks, or start portfolio
                  projects, your real timestamped timeline will appear here automatically.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                  <Link to="/assessments">
                    <Button variant="teal" size="sm" icon={Target}>
                      Take Assessment
                    </Button>
                  </Link>
                  <Link to="/roadmap">
                    <Button variant="secondary" size="sm" icon={Map}>
                      Start Learning
                    </Button>
                  </Link>
                  <Link to="/projects">
                    <Button variant="secondary" size="sm" icon={FolderGit2}>
                      Explore Projects
                    </Button>
                  </Link>
                  <Link to="/careers">
                    <Button variant="ghost" size="sm" icon={Compass}>
                      Explore Careers
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <ol className="relative border-l border-slate-200 ml-3 space-y-5">
                {filteredTimeline.map((event) => {
                  const Icon = TIMELINE_ICON_MAP[event.category] || CheckCircle2
                  return (
                    <li key={event.id} className="pl-6 relative">
                      <span className="absolute -left-3.5 top-0.5 h-7 w-7 rounded-full bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center">
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-navy-900">{event.title}</p>
                        <Badge variant="neutral">{event.category}</Badge>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{event.detail}</p>
                      <p className="text-[11px] font-medium text-slate-500 mt-1">
                        {formatDateTime(event.timestamp)}
                      </p>
                    </li>
                  )
                })}
              </ol>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
