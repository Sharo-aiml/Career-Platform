import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  ExternalLink,
  FolderGit2,
  GitCompareArrows,
  Info,
  LayoutDashboard,
  Lock,
  PlayCircle,
  RotateCcw,
  Sparkles,
  Target,
  Undo2,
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
  ProgressBar,
  SkillStateBadge,
  SuccessBanner,
} from '../components/ui'
import { useCareer } from '../context/useCareer'
import { buildPersonalizedRoadmap } from '../data/roadmapEngine'
import {
  loadCompletedTasksForCareer,
  saveCompletedTasksForCareer,
} from '../data/roadmapStorage'
import { cn } from '../utils/cn'

const DIFFICULTY_BADGE = {
  Beginner: 'teal',
  Intermediate: 'navy',
  Advanced: 'amber',
}

const STATUS_BADGE = {
  Completed: { variant: 'teal', icon: CheckCircle2 },
  Available: { variant: 'navy', icon: PlayCircle },
  Locked: { variant: 'neutral', icon: Lock },
}

/**
 * Phase 6 Personalized Learning Roadmap page.
 * Converts skill gaps into staged milestones with actionable tasks, live deterministic
 * progress recalculation, Continue Learning navigation, and localStorage persistence.
 */
export function LearningRoadmapPage() {
  const { targetCareer, latestAssessmentResult } = useCareer()

  const [completedByCareer, setCompletedByCareer] = useState(() => ({
    [targetCareer.id]: loadCompletedTasksForCareer(targetCareer.id),
  }))

  const completedTaskMap = useMemo(
    () => completedByCareer[targetCareer.id] || loadCompletedTasksForCareer(targetCareer.id),
    [completedByCareer, targetCareer.id],
  )

  const roadmap = useMemo(
    () => buildPersonalizedRoadmap(targetCareer, latestAssessmentResult, completedTaskMap),
    [targetCareer, latestAssessmentResult, completedTaskMap],
  )

  const [expandedMilestones, setExpandedMilestones] = useState(() => {
    const initialId = roadmap.nextRecommended?.milestoneId || roadmap.stages[0]?.milestones[0]?.id
    return initialId ? { [initialId]: true } : {}
  })
  const [highlightedTaskId, setHighlightedTaskId] = useState(null)

  const milestoneRefs = useRef({})
  const taskRefs = useRef({})

  useEffect(() => {
    if (!highlightedTaskId) return undefined
    const timer = window.setTimeout(() => setHighlightedTaskId(null), 2200)
    return () => window.clearTimeout(timer)
  }, [highlightedTaskId])

  const updateCareerTaskMap = (nextMap) => {
    setCompletedByCareer((prev) => ({
      ...prev,
      [targetCareer.id]: nextMap,
    }))
    saveCompletedTasksForCareer(targetCareer.id, nextMap)
  }

  const handleToggleTask = (taskId, isLocked) => {
    if (isLocked) return
    const nextMap = { ...completedTaskMap }
    if (nextMap[taskId]) {
      delete nextMap[taskId]
    } else {
      nextMap[taskId] = new Date().toISOString()
    }
    updateCareerTaskMap(nextMap)
  }

  const handleToggleMilestone = (milestoneId) => {
    setExpandedMilestones((prev) => ({
      ...prev,
      [milestoneId]: !prev[milestoneId],
    }))
  }

  const handleExpandAll = (expand) => {
    const next = {}
    for (const stage of roadmap.stages) {
      for (const milestone of stage.milestones) {
        next[milestone.id] = expand
      }
    }
    setExpandedMilestones(next)
  }

  const handleContinueLearning = () => {
    const next = roadmap.nextRecommended
    if (!next) return

    setExpandedMilestones((prev) => ({
      ...prev,
      [next.milestoneId]: true,
    }))
    setHighlightedTaskId(next.task.id)

    window.setTimeout(() => {
      const targetEl = taskRefs.current[next.task.id] || milestoneRefs.current[next.milestoneId]
      targetEl?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 80)
  }

  const handleResetProgress = () => {
    updateCareerTaskMap({})
    setHighlightedTaskId(null)
  }

  const { stages, nextRecommended, summary } = roadmap

  return (
    <div className="space-y-6">
      {/* 1. Roadmap Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="teal" icon={Compass}>
              Target Career: {targetCareer.title}
            </Badge>
            {summary.usesSampleData && (
              <Badge variant="amber" icon={Info}>
                Demo Roadmap Data
              </Badge>
            )}
            {summary.hasLiveAssessment && (
              <Badge variant="navy" icon={CheckCircle2}>
                Adapted to Diagnostic Results
              </Badge>
            )}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight">
            Your Learning Roadmap
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            A personalized path to becoming job-ready, built around your skill gaps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {nextRecommended && (
            <Button variant="teal" size="md" icon={PlayCircle} onClick={handleContinueLearning}>
              Continue Learning
            </Button>
          )}
          <Link to="/skill-gaps">
            <Button variant="secondary" size="md" icon={GitCompareArrows}>
              Skill Gap Analysis
            </Button>
          </Link>
        </div>
      </section>

      {/* 5. Progress Visualization & Next Recommended Task */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <Card className="lg:col-span-7 flex flex-col justify-between">
          <div>
            <CardHeader className="pb-3">
              <div>
                <CardTitle>Overall Roadmap Progress</CardTitle>
                <CardDescription>
                  Milestones complete automatically once all of their tasks are finished. Progress
                  saves locally in your browser.
                </CardDescription>
              </div>
              <span className="text-2xl sm:text-3xl font-bold font-mono text-teal-700 tabular-nums shrink-0">
                {summary.overallPercent}%
              </span>
            </CardHeader>

            <CardContent className="space-y-4">
              <ProgressBar
                value={summary.overallPercent}
                label={`${summary.completedTasks} of ${summary.totalTasks} tasks completed`}
                sublabel={`${summary.completedMilestones} of ${summary.totalMilestones} milestones complete`}
                variant="teal"
                size="lg"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="text-xs font-medium text-slate-500 block">
                    Completed Milestones
                  </span>
                  <span className="text-lg font-bold font-mono text-navy-900 mt-0.5 block">
                    {summary.completedMilestones} / {summary.totalMilestones}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="text-xs font-medium text-slate-500 block">
                    Estimated Total Time
                  </span>
                  <span className="text-lg font-bold font-mono text-navy-900 mt-0.5 block">
                    {summary.totalDurationLabel}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <span className="text-xs font-medium text-slate-500 block">
                    Remaining Effort
                  </span>
                  <span className="text-lg font-bold font-mono text-teal-700 mt-0.5 block">
                    {summary.remainingDurationLabel}
                  </span>
                </div>
              </div>
            </CardContent>
          </div>

          <CardFooter className="flex-wrap">
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => handleExpandAll(true)}>
                Expand All
              </Button>
              <Button variant="ghost" size="sm" onClick={() => handleExpandAll(false)}>
                Collapse All
              </Button>
            </div>
            {summary.completedTasks > 0 && (
              <Button variant="ghost" size="sm" icon={RotateCcw} onClick={handleResetProgress}>
                Reset Demo Progress
              </Button>
            )}
          </CardFooter>
        </Card>

        {/* Next Recommended Task Card */}
        <Card className="lg:col-span-5 border-teal-200 flex flex-col justify-between">
          {nextRecommended ? (
            <>
              <div>
                <CardHeader className="pb-2">
                  <div>
                    <Badge variant="teal" icon={Sparkles}>
                      Next Recommended Task
                    </Badge>
                    <CardTitle className="text-lg text-navy-900 mt-3">
                      {nextRecommended.task.title}
                    </CardTitle>
                    <CardDescription className="text-slate-600 mt-1">
                      {nextRecommended.task.description}
                    </CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 pt-2">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1">
                    <p className="text-slate-500">
                      Milestone:{' '}
                      <strong className="text-navy-900">{nextRecommended.milestoneTitle}</strong>
                    </p>
                    <p className="text-slate-500">
                      Priority Focus:{' '}
                      <strong className="text-teal-700">
                        {nextRecommended.relatedSkill} ({nextRecommended.priorityLabel})
                      </strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <Clock className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                    <span>Estimated time: {nextRecommended.task.durationLabel}</span>
                  </div>
                </CardContent>
              </div>

              <CardFooter className="flex-wrap gap-2">
                <Button
                  variant="teal"
                  size="sm"
                  icon={ArrowRight}
                  onClick={handleContinueLearning}
                >
                  Continue Learning
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={CheckCircle2}
                  onClick={() => handleToggleTask(nextRecommended.task.id, false)}
                >
                  Mark Complete
                </Button>
              </CardFooter>
            </>
          ) : (
            <CardContent className="p-6 flex flex-col items-center justify-center text-center h-full space-y-3">
              <div className="h-12 w-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
                <Award className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold text-navy-900">All Roadmap Tasks Completed!</h3>
              <p className="text-sm text-slate-600">
                Verify your new knowledge in Skill Assessments or build portfolio proof in Projects.
              </p>
              <Link to="/assessments">
                <Button variant="teal" size="sm" icon={Target}>
                  Retake Assessment
                </Button>
              </Link>
            </CardContent>
          )}
        </Card>
      </section>

      {summary.overallPercent === 100 && (
        <SuccessBanner
          title={`All ${summary.totalMilestones} milestones completed for ${targetCareer.title}`}
          description="Great consistency! Head to Skill Assessments to confirm your updated proficiency or explore Projects."
        />
      )}

      {/* 2 & 3. Staged Milestones & Actionable Tasks */}
      <section className="space-y-6" aria-label="Learning roadmap stages">
        {stages.map((stage) => (
          <div key={stage.stageNumber} className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 px-1">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-navy-900">{stage.stageTitle}</h3>
                <p className="text-xs sm:text-sm text-slate-600">{stage.stageSummary}</p>
              </div>
              {stage.isUnlockGated && stage.milestones.some((m) => m.isLocked) && (
                <Badge variant="neutral" icon={Lock} className="self-start sm:self-auto">
                  Unlocks after completing 1 prior milestone
                </Badge>
              )}
            </div>

            <div className="space-y-3">
              {stage.milestones.map((milestone) => {
                const isExpanded = Boolean(expandedMilestones[milestone.id])
                const statusMeta =
                  STATUS_BADGE[milestone.availabilityStatus] || STATUS_BADGE.Available

                return (
                  <div
                    key={milestone.id}
                    ref={(el) => {
                      milestoneRefs.current[milestone.id] = el
                    }}
                  >
                    <Card
                      className={cn(
                        'transition-colors',
                        milestone.isCompleted && 'border-teal-300/90',
                        milestone.isLocked && 'bg-slate-50/70 opacity-90',
                      )}
                    >
                    {/* Milestone Summary Header */}
                    <div className="p-5 sm:p-6 space-y-4">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="space-y-2 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant={statusMeta.variant} icon={statusMeta.icon}>
                              {milestone.availabilityStatus}
                            </Badge>
                            <Badge variant={DIFFICULTY_BADGE[milestone.difficulty] || 'neutral'}>
                              {milestone.difficulty}
                            </Badge>
                            <Badge variant="neutral">Skill: {milestone.relatedSkill}</Badge>
                            <SkillStateBadge state={milestone.skillState} />
                          </div>

                          <h4 className="text-base sm:text-lg font-bold text-navy-900">
                            {milestone.title}
                          </h4>
                          <p className="text-sm text-slate-600 leading-relaxed">
                            {milestone.objective}
                          </p>
                          <p className="text-xs text-slate-500">
                            <strong className="text-navy-900">{milestone.priorityLabel}:</strong>{' '}
                            {milestone.priorityReason}
                          </p>
                        </div>

                        <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-2 shrink-0">
                          <div className="flex items-center gap-3 text-xs text-slate-600">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                              {milestone.estimatedTimeLabel}
                            </span>
                            <span>
                              {milestone.completedTasks}/{milestone.totalTasks} tasks
                            </span>
                          </div>

                          <Button
                            variant="secondary"
                            size="sm"
                            icon={isExpanded ? ChevronUp : ChevronDown}
                            aria-expanded={isExpanded}
                            onClick={() => handleToggleMilestone(milestone.id)}
                          >
                            {isExpanded ? 'Hide Tasks' : 'View Tasks'}
                          </Button>
                        </div>
                      </div>

                      <ProgressBar
                        value={milestone.progressPercent}
                        label={`${milestone.completedTasks} of ${milestone.totalTasks} tasks complete`}
                        variant={milestone.isCompleted ? 'teal' : 'navy'}
                        size="sm"
                      />
                    </div>

                    {/* Collapsible Task List */}
                    {isExpanded && (
                      <div className="border-t border-slate-100 bg-slate-50/50 p-4 sm:p-6 space-y-3 rounded-b-2xl">
                        {milestone.isLocked && (
                          <div className="p-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-600 flex items-center gap-2">
                            <Lock className="h-4 w-4 text-slate-500 shrink-0" aria-hidden="true" />
                            <span>
                              Complete all tasks in any Stage 1–3 milestone to unlock Portfolio &amp;
                              Career Readiness tasks.
                            </span>
                          </div>
                        )}

                        {milestone.tasks.map((task) => {
                          const isHighlighted = highlightedTaskId === task.id
                          return (
                            <div
                              key={task.id}
                              ref={(el) => {
                                taskRefs.current[task.id] = el
                              }}
                              className={cn(
                                'p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-3',
                                task.completed
                                  ? 'bg-teal-50/40 border-teal-200'
                                  : 'bg-white border-slate-200',
                                isHighlighted && 'ring-2 ring-teal-500 border-teal-500',
                              )}
                            >
                              <div className="flex items-start gap-3 min-w-0 flex-1">
                                <input
                                  id={`task-${task.id}`}
                                  type="checkbox"
                                  checked={task.completed}
                                  disabled={milestone.isLocked}
                                  onChange={() => handleToggleTask(task.id, milestone.isLocked)}
                                  aria-label={`Mark "${task.title}" as complete`}
                                  className="h-4 w-4 mt-1 rounded border-slate-300 text-teal-600 focus:ring-teal-500 cursor-pointer disabled:cursor-not-allowed shrink-0"
                                />
                                <div className="min-w-0 space-y-1">
                                  <label
                                    htmlFor={`task-${task.id}`}
                                    className={cn(
                                      'text-sm font-semibold block cursor-pointer',
                                      task.completed
                                        ? 'text-teal-900 line-through decoration-teal-500/60'
                                        : 'text-navy-900',
                                      milestone.isLocked && 'cursor-not-allowed text-slate-500',
                                    )}
                                  >
                                    {task.title}
                                  </label>
                                  <p className="text-xs text-slate-600 leading-relaxed">
                                    {task.description}
                                  </p>
                                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                                    <span className="inline-flex items-center gap-1 text-slate-500">
                                      <Clock className="h-3 w-3 text-teal-600" aria-hidden="true" />
                                      {task.durationLabel}
                                    </span>
                                    {task.resourceUrl && (
                                      <a
                                        href={task.resourceUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-teal-700 font-medium hover:text-teal-800 hover:underline"
                                      >
                                        {task.resourceLabel || 'Reference guide'}
                                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <Button
                                variant={task.completed ? 'ghost' : 'secondary'}
                                size="sm"
                                icon={task.completed ? Undo2 : CheckCircle2}
                                disabled={milestone.isLocked}
                                onClick={() => handleToggleTask(task.id, milestone.isLocked)}
                                className="self-start sm:self-center shrink-0"
                              >
                                {task.completed ? 'Undo' : 'Mark Complete'}
                              </Button>
                            </div>
                          )
                        })}
                      </div>
                    )}
                    </Card>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </section>

      {/* 7. Bottom Navigation Actions */}
      <Card>
        <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-navy-900">Ready for your next step?</p>
            <p className="text-xs text-slate-600">
              Verify newly learned skills with an assessment or apply them in guided projects.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/assessments">
              <Button variant="teal" size="sm" icon={Target}>
                Skill Assessment
              </Button>
            </Link>
            <Link to="/skill-gaps">
              <Button variant="secondary" size="sm" icon={GitCompareArrows}>
                Skill Gap Analysis
              </Button>
            </Link>
            <Link to="/projects">
              <Button variant="secondary" size="sm" icon={FolderGit2}>
                Projects
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button variant="ghost" size="sm" icon={LayoutDashboard}>
                Dashboard
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
