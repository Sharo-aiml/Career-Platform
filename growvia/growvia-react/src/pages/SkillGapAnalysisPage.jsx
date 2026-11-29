import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  CircleDashed,
  Compass,
  Info,
  LayoutDashboard,
  Map,
  RefreshCw,
  ShieldCheck,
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
  EmptyState,
  ErrorState,
  EvidenceOriginBadge,
  LoadingState,
  ProgressBar,
  SkillStateBadge,
} from '../components/ui'
import { useCareer } from '../context/useCareer'
import { buildPersonalizedRoadmap } from '../data/roadmapEngine'
import { loadCompletedTasksForCareer } from '../data/roadmapStorage'
import { computeSkillGapAnalysis } from '../data/skillGapEngine'
import { SKILL_STATES } from '../data/skillStates'
import {
  buildCareerCoachPayload,
  generateAiCareerAdvice,
} from '../services/careerCoachService'
import { cn } from '../utils/cn'

const SEVERITY_BADGE_VARIANT = {
  High: 'rose',
  Medium: 'amber',
  Low: 'neutral',
}

/**
 * Phase 5 Evidence-Based Skill Gap Analysis page.
 * Compares career target requirements against verified assessment scores and
 * sample baseline evidence, keeping unassessed and self-reported skills separate.
 */
export function SkillGapAnalysisPage() {
  const navigate = useNavigate()
  const { targetCareer, latestAssessmentResult } = useCareer()
  const analysis = useMemo(
    () => computeSkillGapAnalysis(targetCareer, latestAssessmentResult),
    [targetCareer, latestAssessmentResult],
  )
  const completedTaskMap = useMemo(
    () => loadCompletedTasksForCareer(targetCareer.id),
    [targetCareer.id],
  )
  const roadmap = useMemo(
    () => buildPersonalizedRoadmap(targetCareer, latestAssessmentResult, completedTaskMap),
    [targetCareer, latestAssessmentResult, completedTaskMap],
  )
  const { skills, priorityGaps, strengths, unverifiedSelfReports, summary } = analysis

  const [coachLoading, setCoachLoading] = useState(false)
  const [coachError, setCoachError] = useState('')
  const [coachResponse, setCoachResponse] = useState(null)

  const handleGenerateAdvice = async () => {
    setCoachLoading(true)
    setCoachError('')

    const payload = buildCareerCoachPayload({
      targetCareer,
      latestAssessmentResult,
      gapAnalysis: analysis,
      roadmap,
    })

    const result = await generateAiCareerAdvice(payload)
    setCoachLoading(false)

    if (!result.ok) {
      setCoachError(result.error)
      return
    }

    setCoachResponse(result)
  }

  const summaryCards = [
    {
      label: 'Overall Career Readiness',
      value: `${summary.overallReadiness}%`,
      helper: summary.hasLiveAssessment
        ? 'Includes live diagnostic + sample baseline'
        : 'Verified evidence only (sample baseline)',
      icon: TrendingUp,
      accentClass: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Skills Assessed',
      value: `${summary.assessedCount} / ${summary.totalSkills}`,
      helper: summary.hasLiveAssessment
        ? 'Live ML & Statistics diagnostic applied'
        : 'Complete diagnostics to verify more skills',
      icon: ShieldCheck,
      accentClass: 'bg-slate-100 text-navy-900',
    },
    {
      label: 'Needing Improvement',
      value: String(summary.needsImprovementCount),
      helper: 'Below target benchmark or unassessed',
      icon: AlertTriangle,
      accentClass: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Skills Not Assessed',
      value: String(summary.notAssessedCount),
      helper: 'No verified assessment evidence yet',
      icon: CircleDashed,
      accentClass: 'bg-slate-100 text-slate-700',
    },
  ]

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="teal" icon={Compass}>
              Target Role: {targetCareer.title}
            </Badge>
            {summary.usesSampleData && (
              <Badge variant="amber" icon={Info}>
                Demo Data (Baseline)
              </Badge>
            )}
            {summary.hasLiveAssessment && (
              <Badge variant="navy" icon={CheckCircle2}>
                Live Assessment Applied
              </Badge>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight">
            Skill Gap Analysis
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Understand where you stand and what skills to build next.
          </p>
        </div>

        {/* 6. Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link to="/assessments">
            <Button variant="teal" size="md" icon={Target}>
              Start Assessment
            </Button>
          </Link>
          <Link to="/roadmap">
            <Button variant="primary" size="md" icon={Map}>
              View Learning Roadmap
            </Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="secondary" size="md" icon={LayoutDashboard}>
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </section>

      {/* Transparent Evidence Notice */}
      <Card className="border-slate-200 bg-white">
        <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {summary.hasLiveAssessment ? (
                <>
                  Your completed <strong className="text-navy-900">ML &amp; Statistics Diagnostic</strong>{' '}
                  scores are reflected live below. Other baseline skills use clearly labeled sample
                  demo data, and unassessed skills remain{' '}
                  <strong className="text-navy-900">Not Assessed</strong>.
                </>
              ) : (
                <>
                  Sample demo values are shown for baseline skills (<strong className="text-navy-900">Python</strong>,{' '}
                  <strong className="text-navy-900">SQL</strong>, <strong className="text-navy-900">Data Analysis</strong>).
                  Skills without verified evidence remain <strong className="text-navy-900">Not Assessed</strong> —
                  take the diagnostic in Skill Assessments to populate live verified scores for{' '}
                  <strong className="text-navy-900">Statistics</strong> and{' '}
                  <strong className="text-navy-900">Machine Learning</strong>.
                </>
              )}
            </p>
          </div>
          <Link to="/careers" className="shrink-0">
            <Button variant="ghost" size="sm" icon={ArrowRight}>
              Change Target
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* 2. Readiness Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {summaryCards.map((item) => {
          const Icon = item.icon
          return (
            <Card key={item.label} interactive className="h-full">
              <div className="p-5 flex items-start justify-between gap-3 h-full">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                    {item.label}
                  </p>
                  <p className="text-2xl font-bold font-mono text-navy-900 mt-1.5 tabular-nums">
                    {item.value}
                  </p>
                  <p className="text-xs text-slate-600 mt-1.5 leading-snug">{item.helper}</p>
                </div>
                <div
                  className={cn(
                    'h-10 w-10 rounded-xl flex items-center justify-center shrink-0',
                    item.accentClass,
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
            </Card>
          )
        })}
      </section>

      {/* 3. Skill Comparison (Current vs Target) */}
      <section aria-labelledby="skill-comparison-heading">
        <Card>
          <CardHeader>
            <div>
              <CardTitle id="skill-comparison-heading">
                Skill Comparison — {targetCareer.title}
              </CardTitle>
              <CardDescription>
                Deterministic comparison of your current verified evidence against target role
                proficiency benchmarks.
              </CardDescription>
            </div>
            <Badge variant="neutral" className="shrink-0">
              {skills.length} Required Skills
            </Badge>
          </CardHeader>

          <CardContent className="space-y-4">
            {skills.map((item) => {
              const isUnassessed = item.state === SKILL_STATES.NOT_ASSESSED
              const barVariant = item.meetsTarget
                ? 'teal'
                : item.state === SKILL_STATES.DEVELOPING
                  ? 'amber'
                  : 'navy'

              return (
                <div
                  key={item.skill}
                  className="p-4 sm:p-5 rounded-xl border border-slate-200/90 bg-slate-50/40 space-y-3.5"
                >
                  {/* Top Row: Skill Title + Evidence Badges + Gap Tag */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-navy-900">{item.skill}</h3>
                        <SkillStateBadge state={item.state} />
                        {item.evidenceType === 'live_assessment' && (
                          <EvidenceOriginBadge source="verified" />
                        )}
                        {item.evidenceType === 'sample_verified' && (
                          <Badge variant="neutral">Sample Verified Demo</Badge>
                        )}
                        {isUnassessed && item.selfReportedLevel && (
                          <EvidenceOriginBadge source="self_reported" />
                        )}
                      </div>
                      <p className="text-xs text-slate-600">{item.evidenceLabel}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.meetsTarget ? (
                        <Badge variant="teal" icon={CheckCircle2}>
                          Meets Target (0 pt gap)
                        </Badge>
                      ) : isUnassessed ? (
                        <Badge variant="rose">Gap: {item.gapPoints} pts (Unassessed)</Badge>
                      ) : (
                        <Badge variant={SEVERITY_BADGE_VARIANT[item.severity] || 'amber'}>
                          Gap: {item.gapPoints} pts ({item.severity})
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Current vs Target Comparison Bars */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                    <div className="p-3 rounded-xl bg-white border border-slate-200/80">
                      {isUnassessed ? (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-700">Current Verified</span>
                            <span className="font-mono font-semibold text-slate-600">
                              Not Assessed
                            </span>
                          </div>
                          <div
                            className="w-full h-2 rounded-full border border-dashed border-slate-300 bg-slate-100"
                            aria-label={`${item.skill} current score not assessed`}
                          />
                          {item.selfReportedLevel && (
                            <p className="text-[11px] text-slate-500">
                              Self-reported: {item.selfReportedLevel} (excluded from verified score)
                            </p>
                          )}
                        </div>
                      ) : (
                        <ProgressBar
                          value={item.currentScore}
                          label="Current Verified"
                          variant={barVariant}
                          size="md"
                        />
                      )}
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-slate-200/80">
                      <ProgressBar
                        value={item.targetScore}
                        label="Target Benchmark"
                        sublabel="Role threshold"
                        variant="navy"
                        size="md"
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </section>

      {/* 4. Priority Skill Gaps (Top 3) + 5. Strengths Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Top 3 Priority Skill Gaps */}
        <Card className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <CardHeader>
              <div>
                <CardTitle>Top Priority Skill Gaps</CardTitle>
                <CardDescription>
                  Ranked deterministically by gap size and unassessed core requirements.
                </CardDescription>
              </div>
              <Badge variant="rose">Top {priorityGaps.length}</Badge>
            </CardHeader>

            <CardContent className="space-y-3.5">
              {priorityGaps.length === 0 ? (
                <EmptyState
                  icon={CheckCircle2}
                  title="All required skills meet target benchmarks"
                  description="Your verified evidence meets or exceeds every skill benchmark for this target role."
                />
              ) : (
                priorityGaps.map((gap, index) => (
                  <div
                    key={gap.skill}
                    className="p-4 rounded-xl border border-slate-200 bg-white space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="h-6 w-6 rounded-md bg-navy-900 text-white text-xs font-mono font-semibold flex items-center justify-center shrink-0">
                          {index + 1}
                        </span>
                        <h4 className="text-sm sm:text-base font-semibold text-navy-900">
                          {gap.skill}
                        </h4>
                      </div>
                      <Badge variant={SEVERITY_BADGE_VARIANT[gap.severity] || 'amber'}>
                        {gap.severity} Severity
                      </Badge>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {gap.whyItMatters}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                        <span className="text-slate-500 block">Current State</span>
                        <span className="font-semibold text-navy-900 mt-0.5 block">
                          {gap.currentScore === null
                            ? 'Not Assessed'
                            : `${gap.currentScore}% (${gap.state})`}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-teal-50/70 border border-teal-100">
                        <span className="text-teal-700 block">Target Level</span>
                        <span className="font-semibold text-teal-900 mt-0.5 block">
                          {gap.targetScore}% (Proficient)
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-slate-100">
                      <p className="text-xs text-slate-700">
                        <strong className="text-navy-900">Recommended next:</strong>{' '}
                        {gap.recommendedAction}
                      </p>
                      <Link to={gap.actionRoute} className="shrink-0">
                        <Button variant="secondary" size="sm" icon={ArrowRight}>
                          {gap.actionRoute === '/assessments' ? 'Assess Now' : 'Open Roadmap'}
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </div>

          <CardFooter className="flex-wrap">
            <span className="text-xs text-slate-600">
              Roadmap tasks prioritize these gaps automatically
            </span>
            <Link to="/roadmap">
              <Button variant="teal" size="sm" icon={Map}>
                View Learning Roadmap
              </Button>
            </Link>
          </CardFooter>
        </Card>

        {/* 5. Verified Strengths Section */}
        <Card className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <CardHeader>
              <div>
                <CardTitle>Verified Strengths</CardTitle>
                <CardDescription>
                  Skills backed by verified assessment performance meeting target benchmarks.
                </CardDescription>
              </div>
              <Sparkles className="h-5 w-5 text-teal-600 shrink-0" aria-hidden="true" />
            </CardHeader>

            <CardContent className="space-y-4">
              {strengths.length === 0 ? (
                <EmptyState
                  icon={Target}
                  title="No verified strengths for this role yet"
                  description="Complete skill assessments to verify your readiness for this career target."
                  actionLabel="Go to Assessments"
                  onAction={() => navigate('/assessments')}
                />
              ) : (
                <div className="space-y-3">
                  {strengths.map((item) => (
                    <div
                      key={item.skill}
                      className="p-4 rounded-xl border border-teal-200/80 bg-teal-50/40 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-navy-900">{item.skill}</span>
                        <Badge variant="teal" icon={CheckCircle2}>
                          {item.currentScore}% Verified
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-600">{item.evidenceLabel}</p>
                      <ProgressBar
                        value={item.currentScore}
                        showPercent={false}
                        variant="teal"
                        size="sm"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Explicit separation of unverified self-reported skills */}
              {unverifiedSelfReports.length > 0 && (
                <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Self-Reported Only (Not Counted as Verified)
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    The following skills have self-reported familiarity but no verified assessment
                    evidence yet, so they remain <strong className="text-navy-900">Not Assessed</strong>:
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {unverifiedSelfReports.map((item) => (
                      <Badge key={item.skill} variant="neutral">
                        {item.skill}: Self-reported {item.selfReportedLevel}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </div>

          <CardFooter className="flex-wrap">
            <Link to="/assessments" className="w-full sm:w-auto">
              <Button variant="primary" size="sm" icon={Target} className="w-full sm:w-auto">
                Start Assessment
              </Button>
            </Link>
            <Link to="/dashboard" className="w-full sm:w-auto">
              <Button variant="ghost" size="sm" icon={LayoutDashboard} className="w-full sm:w-auto">
                Back to Dashboard
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </section>

      {/* 7. AI Career Coach (Hugging Face Qwen Instruct via Supabase Edge Function) */}
      <section aria-labelledby="ai-career-coach-heading">
        <Card className="border-teal-200">
          <CardHeader className="flex-col sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle id="ai-career-coach-heading" className="flex items-center gap-2">
                  <Bot className="h-5 w-5 text-teal-600" aria-hidden="true" />
                  AI Career Coach
                </CardTitle>
                <Badge variant="teal">Qwen2.5-7B-Instruct</Badge>
              </div>
              <CardDescription>
                Generates personalized guidance from your target role ({targetCareer.title}),
                assessment evidence, skill gaps, strengths, and roadmap progress ({roadmap.summary.overallPercent}%).
              </CardDescription>
            </div>

            <Button
              variant="teal"
              size="md"
              icon={coachResponse ? RefreshCw : Sparkles}
              loading={coachLoading}
              disabled={coachLoading}
              onClick={handleGenerateAdvice}
              className="shrink-0"
            >
              {coachLoading
                ? 'Generating Advice...'
                : coachResponse
                  ? 'Regenerate Advice'
                  : 'Generate AI Career Advice'}
            </Button>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2 text-xs">
              <Badge variant="neutral">Target: {targetCareer.title}</Badge>
              <Badge variant="neutral">Readiness: {summary.overallReadiness}%</Badge>
              <Badge variant="neutral">Strong: {strengths.length}</Badge>
              <Badge variant="neutral">Gaps: {summary.needsImprovementCount}</Badge>
              <Badge variant="neutral">
                Roadmap: {roadmap.summary.completedTasks}/{roadmap.summary.totalTasks} tasks
              </Badge>
            </div>

            {coachLoading && (
              <LoadingState
                title="Generating personalized career advice..."
                description="Sending your verified skill-gap and roadmap summary securely to Qwen Instruct."
              />
            )}

            {!coachLoading && coachError && (
              <ErrorState
                title="Could not generate AI Career Advice"
                description={coachError}
                onRetry={handleGenerateAdvice}
              />
            )}

            {!coachLoading && !coachError && !coachResponse && (
              <div className="p-6 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 text-center space-y-2">
                <p className="text-sm font-semibold text-navy-900">
                  Ready to review your {targetCareer.title} readiness
                </p>
                <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
                  Click <strong>Generate AI Career Advice</strong> above to receive a tailored action
                  plan grounded strictly in your current assessment scores, skill gaps, and roadmap
                  progress.
                </p>
              </div>
            )}

            {!coachLoading && !coachError && coachResponse && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                  <Badge variant="teal" icon={Sparkles}>
                    Live AI Coach Response
                  </Badge>
                  <span className="text-[11px] font-mono text-slate-500">
                    Model: {coachResponse.model}
                  </span>
                </div>

                {coachResponse.structured ? (
                  <div className="space-y-4">
                    {/* Career Readiness Summary */}
                    <div className="p-4 rounded-xl border border-teal-200 bg-teal-50/35 space-y-1.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
                        Career Readiness Summary
                      </p>
                      <p className="text-sm text-navy-900 leading-relaxed">
                        {coachResponse.structured.careerReadinessSummary}
                      </p>
                    </div>

                    {/* Top 3 Skills to Improve & Why They Matter */}
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                        Top Skills to Improve &amp; Why They Matter
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {coachResponse.structured.topSkillsToImprove.map((item, idx) => (
                          <div
                            key={`${item.skill}-${idx}`}
                            className="p-4 rounded-xl border border-slate-200 bg-white space-y-1.5"
                          >
                            <div className="flex items-center gap-2">
                              <span className="h-5 w-5 rounded-md bg-navy-900 text-white text-[11px] font-mono font-semibold flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <span className="text-sm font-semibold text-navy-900">
                                {item.skill}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {item.whyItMatters}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recommended Next Action */}
                    {coachResponse.structured.recommendedNextAction && (
                      <div className="p-4 rounded-xl border border-navy-900/15 bg-slate-50 space-y-1.5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-navy-900">
                          Recommended Next Action
                        </p>
                        <p className="text-sm text-slate-800 leading-relaxed">
                          {coachResponse.structured.recommendedNextAction}
                        </p>
                      </div>
                    )}

                    {/* Personalized 7-Day Learning Plan */}
                    {coachResponse.structured.sevenDayPlan?.length > 0 && (
                      <div className="space-y-2.5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                          Personalized 7-Day Learning Plan
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {coachResponse.structured.sevenDayPlan.map((planItem) => (
                            <div
                              key={planItem.day}
                              className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <Badge variant="navy">{planItem.day}</Badge>
                                <span className="text-xs font-semibold text-teal-700 truncate">
                                  {planItem.focus}
                                </span>
                              </div>
                              <p className="text-xs text-slate-700 leading-relaxed pt-1">
                                {planItem.task}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-5 rounded-xl border border-teal-200/80 bg-teal-50/30">
                    <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                      {coachResponse.advice}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
