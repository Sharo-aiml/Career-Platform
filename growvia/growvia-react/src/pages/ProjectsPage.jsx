import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  FileCheck2,
  FolderGit2,
  Info,
  Layers,
  Link2,
  Play,
  Plus,
  ShieldAlert,
  Sparkles,
  Target,
  Wrench,
  X,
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
  Modal,
  ProgressBar,
  SuccessBanner,
} from '../components/ui'
import { useCareer } from '../context/useCareer'
import {
  PROJECT_FILTERS,
  PROJECT_STATUSES,
  buildPortfolioView,
  startTrackedProject,
  updateProjectRecord,
  validateAndCreateCustomProject,
} from '../data/projectsData'
import {
  loadProjectsForCareer,
  saveProjectsForCareer,
} from '../data/projectsStorage'
import { cn } from '../utils/cn'

const DIFFICULTY_BADGE = {
  Beginner: 'teal',
  Intermediate: 'navy',
  Advanced: 'amber',
}

const STATUS_BADGE = {
  [PROJECT_STATUSES.NOT_STARTED]: { variant: 'neutral', icon: Clock },
  [PROJECT_STATUSES.IN_PROGRESS]: { variant: 'amber', icon: Play },
  [PROJECT_STATUSES.COMPLETED]: { variant: 'teal', icon: CheckCircle2 },
}

const INITIAL_CUSTOM_FORM = {
  title: '',
  description: '',
  skillsText: '',
  difficulty: 'Beginner',
  status: PROJECT_STATUSES.IN_PROGRESS,
  projectUrl: '',
}

function formatShortDate(isoString) {
  if (!isoString) return '—'
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(isoString))
  } catch {
    return '—'
  }
}

/**
 * Phase 6 Projects & Portfolio page.
 * Lets students browse career-tailored project recommendations, inspect details,
 * start and track projects, submit custom builds, and separate Project Evidence
 * (Student Submitted / Portfolio Proof) from Assessment and Learning evidence.
 */
export function ProjectsPage() {
  const { targetCareer } = useCareer()

  const [stateByCareer, setStateByCareer] = useState(() => ({
    [targetCareer.id]: loadProjectsForCareer(targetCareer.id),
  }))

  const careerProjectState = useMemo(
    () => stateByCareer[targetCareer.id] || loadProjectsForCareer(targetCareer.id),
    [stateByCareer, targetCareer.id],
  )

  const portfolio = useMemo(
    () => buildPortfolioView(targetCareer, careerProjectState),
    [targetCareer, careerProjectState],
  )

  const [activeFilter, setActiveFilter] = useState('All Projects')
  const [detailProjectId, setDetailProjectId] = useState(null)
  const [customModalOpen, setCustomModalOpen] = useState(false)
  const [customForm, setCustomForm] = useState(INITIAL_CUSTOM_FORM)
  const [customErrors, setCustomErrors] = useState({})
  const [feedbackBanner, setFeedbackBanner] = useState(null)
  const [urlDraftById, setUrlDraftById] = useState({})
  const [urlErrorById, setUrlErrorById] = useState({})

  const detailProject = useMemo(
    () => portfolio.allProjects.find((p) => p.id === detailProjectId) || null,
    [portfolio.allProjects, detailProjectId],
  )

  const filteredProjects = useMemo(() => {
    switch (activeFilter) {
      case 'Recommended':
        return portfolio.recommendedProjects
      case 'In Progress':
        return portfolio.inProgressProjects
      case 'Completed':
        return portfolio.completedProjects
      default:
        return portfolio.allProjects
    }
  }, [activeFilter, portfolio])

  const filterCounts = {
    'All Projects': portfolio.stats.totalProjects,
    Recommended: portfolio.stats.recommendedCount,
    'In Progress': portfolio.stats.inProgressCount,
    Completed: portfolio.stats.completedCount,
  }

  const persistCareerState = (nextCareerState) => {
    setStateByCareer((prev) => ({
      ...prev,
      [targetCareer.id]: nextCareerState,
    }))
    saveProjectsForCareer(targetCareer.id, nextCareerState)
  }

  const handleStartProject = (project) => {
    const { nextState, added } = startTrackedProject(careerProjectState, project.id)
    if (!added) {
      setFeedbackBanner({
        title: `${project.title} is already in My Projects`,
        description: 'Duplicate starts are prevented automatically.',
      })
      return
    }
    persistCareerState(nextState)
    setFeedbackBanner({
      title: `Started "${project.title}"`,
      description: 'Added to My Projects with status In Progress.',
    })
  }

  const handleUpdateStatus = (project, nextStatus) => {
    const nextState = updateProjectRecord(careerProjectState, project.id, { status: nextStatus })
    persistCareerState(nextState)
    setFeedbackBanner({
      title:
        nextStatus === PROJECT_STATUSES.COMPLETED
          ? `"${project.title}" marked Completed (Portfolio-Ready)`
          : `"${project.title}" updated to ${nextStatus}`,
      description:
        nextStatus === PROJECT_STATUSES.COMPLETED
          ? 'Logged as Student Submitted Project Evidence (separate from verified assessments).'
          : 'Your project progress has been saved locally.',
    })
  }

  const handleSaveProjectUrl = (project) => {
    const rawUrl = (urlDraftById[project.id] ?? project.projectUrl ?? '').trim()
    if (rawUrl) {
      try {
        const parsed = new URL(rawUrl)
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          setUrlErrorById((prev) => ({
            ...prev,
            [project.id]: 'URL must start with https:// or http://',
          }))
          return
        }
      } catch {
        setUrlErrorById((prev) => ({
          ...prev,
          [project.id]: 'Enter a valid URL (e.g. https://github.com/username/repo).',
        }))
        return
      }
    }

    setUrlErrorById((prev) => ({ ...prev, [project.id]: '' }))
    const nextState = updateProjectRecord(careerProjectState, project.id, {
      projectUrl: rawUrl,
    })
    persistCareerState(nextState)
    setFeedbackBanner({
      title: rawUrl ? `Saved link for "${project.title}"` : `Cleared link for "${project.title}"`,
      description: rawUrl || 'Project link removed.',
    })
  }

  const handleCreateCustomProject = (event) => {
    event.preventDefault()
    const validation = validateAndCreateCustomProject(customForm)
    if (!validation.valid) {
      setCustomErrors(validation.errors)
      return
    }

    const nextState = {
      ...careerProjectState,
      customProjects: [validation.project, ...(careerProjectState.customProjects || [])],
    }
    persistCareerState(nextState)
    setCustomForm(INITIAL_CUSTOM_FORM)
    setCustomErrors({})
    setCustomModalOpen(false)
    setFeedbackBanner({
      title: `Added custom project "${validation.project.title}"`,
      description: `Saved to My Projects as ${validation.project.status}.`,
    })
  }

  const summaryCards = [
    {
      label: 'Total Projects',
      value: String(portfolio.stats.totalProjects),
      helper: `${portfolio.stats.recommendedCount} recommended + ${careerProjectState.customProjects.length} custom`,
      icon: FolderGit2,
      accentClass: 'bg-slate-100 text-navy-900',
    },
    {
      label: 'In Progress',
      value: String(portfolio.stats.inProgressCount),
      helper: 'Active portfolio builds',
      icon: Play,
      accentClass: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Completed',
      value: String(portfolio.stats.completedCount),
      helper: 'Portfolio-ready (Student Submitted)',
      icon: CheckCircle2,
      accentClass: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Portfolio Completion',
      value: `${portfolio.stats.completionPercent}%`,
      helper: `${portfolio.stats.completedCount} of ${portfolio.stats.totalProjects} finished`,
      icon: Award,
      accentClass: 'bg-teal-50 text-teal-700',
    },
  ]

  return (
    <div className="space-y-6">
      {/* 1. Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="teal" icon={Compass}>
              Target Career: {targetCareer.title}
            </Badge>
            <Badge variant="amber" icon={Info}>
              Demo Recommendations
            </Badge>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight">
            Projects &amp; Portfolio
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Turn your skills into real-world proof. Build projects that demonstrate your career
            readiness.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button
            variant="teal"
            size="md"
            icon={Plus}
            onClick={() => {
              setCustomErrors({})
              setCustomModalOpen(true)
            }}
          >
            Add Custom Project
          </Button>
          <Link to="/roadmap">
            <Button variant="secondary" size="md" icon={ArrowRight}>
              Learning Roadmap
            </Button>
          </Link>
        </div>
      </section>

      {feedbackBanner && (
        <div className="relative">
          <SuccessBanner title={feedbackBanner.title} description={feedbackBanner.description} />
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            aria-label="Dismiss notification"
            className="absolute right-3 top-3 p-1.5 rounded-lg text-teal-700 hover:bg-teal-100 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Portfolio Summary Cards + Progress Bar */}
      <section className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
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
        </div>

        <Card>
          <CardContent className="p-4 sm:p-5 space-y-3">
            <ProgressBar
              value={portfolio.stats.completionPercent}
              label="Portfolio Completion Summary"
              sublabel={`${portfolio.stats.completedCount} completed · ${portfolio.stats.inProgressCount} in progress`}
              variant="teal"
              size="md"
            />

            {/* 8. Evidence Pillar Distinction */}
            <div className="pt-2 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-navy-900">Growvia Evidence Types:</span>
                <Badge variant="teal">Assessment Evidence (Scored MCQ)</Badge>
                <Badge variant="navy">Learning Evidence (Roadmap Tasks)</Badge>
                <Badge variant="amber" icon={FileCheck2}>
                  Project Evidence (Student Submitted / Portfolio Proof)
                </Badge>
              </div>
              <p className="text-xs text-slate-600">
                Completed projects are labeled <strong>Student Submitted</strong> — never claimed as
                verified skill scores without external review.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* 2 & 3. Filterable Project Recommendations & Catalog */}
      <section className="space-y-4" aria-label="Projects catalog">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Project filters">
            {PROJECT_FILTERS.map((filter) => {
              const isActive = activeFilter === filter
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={cn(
                    'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer inline-flex items-center gap-2',
                    isActive
                      ? 'bg-navy-900 text-white border-navy-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300',
                  )}
                >
                  <span>{filter}</span>
                  <span
                    className={cn(
                      'text-[11px] font-mono px-1.5 py-0.5 rounded-md',
                      isActive ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600',
                    )}
                  >
                    {filterCounts[filter] ?? 0}
                  </span>
                </button>
              )
            })}
          </div>

          <p className="text-xs text-slate-500">
            Showing <strong className="text-navy-900">{filteredProjects.length}</strong> project(s)
          </p>
        </div>

        {filteredProjects.length === 0 ? (
          <EmptyState
            icon={FolderGit2}
            title={`No projects in "${activeFilter}" yet`}
            description={
              activeFilter === 'Completed'
                ? 'Complete an active project to showcase it as Student Submitted portfolio proof.'
                : 'Start one of the recommended projects or add your own custom project.'
            }
            actionLabel="Browse Recommended Projects"
            onAction={() => setActiveFilter('Recommended')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredProjects.map((project) => {
              const statusMeta =
                STATUS_BADGE[project.status] || STATUS_BADGE[PROJECT_STATUSES.NOT_STARTED]
              const isNotStarted = project.status === PROJECT_STATUSES.NOT_STARTED
              const isInProgress = project.status === PROJECT_STATUSES.IN_PROGRESS
              const isCompleted = project.status === PROJECT_STATUSES.COMPLETED

              return (
                <Card
                  key={project.id}
                  interactive
                  className={cn(
                    'flex flex-col justify-between',
                    isCompleted && 'border-teal-300/90',
                  )}
                >
                  <div>
                    <CardHeader className="pb-3">
                      <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant={statusMeta.variant} icon={statusMeta.icon}>
                            {project.status}
                          </Badge>
                          <Badge variant={DIFFICULTY_BADGE[project.difficulty] || 'neutral'}>
                            {project.difficulty}
                          </Badge>
                          <Badge variant={project.origin === 'Custom' ? 'navy' : 'neutral'}>
                            {project.origin}
                          </Badge>
                          {isCompleted && (
                            <Badge variant="amber" icon={FileCheck2}>
                              Project Evidence · Student Submitted
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="text-lg text-navy-900">{project.title}</CardTitle>
                        <p className="text-xs text-slate-500">{project.category}</p>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <p className="text-sm text-slate-600 leading-relaxed">{project.overview}</p>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                          {project.estimatedDuration}
                        </span>
                        {project.startedAt && (
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                            Started {formatShortDate(project.startedAt)}
                          </span>
                        )}
                      </div>

                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                          Skills Involved
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {project.skills.map((skill) => (
                            <span
                              key={skill}
                              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-800"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {project.projectUrl && (
                        <a
                          href={project.projectUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-800 hover:underline break-all"
                        >
                          <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{project.projectUrl}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                        </a>
                      )}
                    </CardContent>
                  </div>

                  <CardFooter className="flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={BookOpen}
                      onClick={() => setDetailProjectId(project.id)}
                    >
                      View Details
                    </Button>

                    {isNotStarted && (
                      <Button
                        variant="teal"
                        size="sm"
                        icon={Play}
                        onClick={() => handleStartProject(project)}
                      >
                        Start Project
                      </Button>
                    )}

                    {isInProgress && (
                      <Button
                        variant="teal"
                        size="sm"
                        icon={CheckCircle2}
                        onClick={() => handleUpdateStatus(project, PROJECT_STATUSES.COMPLETED)}
                      >
                        Mark Complete
                      </Button>
                    )}

                    {isCompleted && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleUpdateStatus(project, PROJECT_STATUSES.IN_PROGRESS)}
                      >
                        Reopen
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        )}
      </section>

      {/* 6 & 8. My Projects — Active & Completed Portfolio Evidence */}
      <section aria-labelledby="my-projects-heading" className="space-y-4">
        <Card>
          <CardHeader>
            <div>
              <CardTitle id="my-projects-heading">My Projects &amp; Portfolio Proof</CardTitle>
              <CardDescription>
                Manage your active builds, attach repository or demo URLs, and review completed
                student-submitted portfolio items.
              </CardDescription>
            </div>
            <Badge variant="navy">{portfolio.myProjects.length} Tracked</Badge>
          </CardHeader>

          <CardContent>
            {portfolio.myProjects.length === 0 ? (
              <EmptyState
                icon={Sparkles}
                title="No active or completed projects yet"
                description="Click 'Start Project' on any recommendation above or add a custom project to start building your portfolio."
                actionLabel="Add Custom Project"
                onAction={() => setCustomModalOpen(true)}
              />
            ) : (
              <div className="space-y-4">
                {portfolio.myProjects.map((project) => {
                  const isCompleted = project.status === PROJECT_STATUSES.COMPLETED
                  const draftUrl = urlDraftById[project.id] ?? project.projectUrl ?? ''
                  const urlErr = urlErrorById[project.id]

                  return (
                    <div
                      key={project.id}
                      className={cn(
                        'p-4 sm:p-5 rounded-xl border space-y-3',
                        isCompleted
                          ? 'bg-teal-50/35 border-teal-200'
                          : 'bg-slate-50/60 border-slate-200',
                      )}
                    >
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-base font-semibold text-navy-900">
                              {project.title}
                            </h4>
                            <Badge variant={project.origin === 'Custom' ? 'navy' : 'neutral'}>
                              {project.origin}
                            </Badge>
                            {isCompleted ? (
                              <Badge variant="teal" icon={Award}>
                                Portfolio-Ready · Student Submitted
                              </Badge>
                            ) : (
                              <Badge variant="amber" icon={Play}>
                                In Progress
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-slate-600">
                            Started {formatShortDate(project.startedAt)}
                            {isCompleted && project.completedAt
                              ? ` · Completed ${formatShortDate(project.completedAt)}`
                              : ''}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <label htmlFor={`status-${project.id}`} className="sr-only">
                            Status for {project.title}
                          </label>
                          <select
                            id={`status-${project.id}`}
                            value={project.status}
                            onChange={(e) => handleUpdateStatus(project, e.target.value)}
                            className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-navy-900 focus:outline-none focus:border-teal-600"
                          >
                            <option value={PROJECT_STATUSES.IN_PROGRESS}>In Progress</option>
                            <option value={PROJECT_STATUSES.COMPLETED}>Completed</option>
                          </select>

                          {!isCompleted && (
                            <Button
                              variant="teal"
                              size="sm"
                              icon={CheckCircle2}
                              onClick={() =>
                                handleUpdateStatus(project, PROJECT_STATUSES.COMPLETED)
                              }
                            >
                              Mark Complete
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* Optional Project / GitHub Link Editor */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                        <div className="flex-1 min-w-0">
                          <label htmlFor={`url-${project.id}`} className="sr-only">
                            Project or GitHub URL for {project.title}
                          </label>
                          <input
                            id={`url-${project.id}`}
                            type="url"
                            value={draftUrl}
                            onChange={(e) => {
                              setUrlDraftById((prev) => ({
                                ...prev,
                                [project.id]: e.target.value,
                              }))
                              if (urlErr) {
                                setUrlErrorById((prev) => ({ ...prev, [project.id]: '' }))
                              }
                            }}
                            placeholder="Attach GitHub or live project URL (optional, https://...)"
                            className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs text-navy-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
                          />
                        </div>
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={Link2}
                          onClick={() => handleSaveProjectUrl(project)}
                        >
                          Save Link
                        </Button>
                      </div>
                      {urlErr && <p className="text-xs text-rose-700 font-medium">{urlErr}</p>}
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* 5. Project Detail Modal */}
      <Modal
        open={Boolean(detailProject)}
        onClose={() => setDetailProjectId(null)}
        size="lg"
        title={detailProject ? detailProject.title : ''}
        description={
          detailProject
            ? `${detailProject.category} · ${detailProject.difficulty} · ${detailProject.estimatedDuration}`
            : ''
        }
        footer={
          detailProject && (
            <>
              {detailProject.status === PROJECT_STATUSES.NOT_STARTED && (
                <Button
                  variant="teal"
                  size="sm"
                  icon={Play}
                  onClick={() => handleStartProject(detailProject)}
                >
                  Start Project
                </Button>
              )}
              {detailProject.status === PROJECT_STATUSES.IN_PROGRESS && (
                <Button
                  variant="teal"
                  size="sm"
                  icon={CheckCircle2}
                  onClick={() => handleUpdateStatus(detailProject, PROJECT_STATUSES.COMPLETED)}
                >
                  Mark Complete
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={() => setDetailProjectId(null)}>
                Close
              </Button>
            </>
          )
        }
      >
        {detailProject && (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant={
                  (STATUS_BADGE[detailProject.status] || STATUS_BADGE[PROJECT_STATUSES.NOT_STARTED])
                    .variant
                }
              >
                Status: {detailProject.status}
              </Badge>
              <Badge variant={detailProject.origin === 'Custom' ? 'navy' : 'neutral'}>
                {detailProject.origin}
              </Badge>
              {detailProject.status === PROJECT_STATUSES.COMPLETED && (
                <Badge variant="amber" icon={FileCheck2}>
                  Student Submitted Portfolio Proof (Not Externally Verified)
                </Badge>
              )}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Problem Statement
              </p>
              <p className="text-slate-700 leading-relaxed">{detailProject.problemStatement}</p>
              <p className="text-xs text-slate-600 pt-1">
                <strong className="text-navy-900">Goal:</strong> {detailProject.goal}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-navy-900 flex items-center gap-2 mb-2">
                <Layers className="h-4 w-4 text-teal-600" aria-hidden="true" />
                Step-by-Step Project Milestones
              </h4>
              <ol className="space-y-2">
                {detailProject.milestones.map((step, index) => (
                  <li key={step} className="flex items-start gap-2.5 text-slate-700">
                    <span className="h-5 w-5 rounded-md bg-navy-900 text-white text-[11px] font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2.5">
                  <Target className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                  Required Skills
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {detailProject.skills.map((skill) => (
                    <Badge key={skill} variant="neutral">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2.5">
                  <Wrench className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                  Suggested Deliverables
                </h4>
                <ul className="space-y-1 text-xs text-slate-700 list-disc list-inside">
                  {detailProject.deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-navy-900 flex items-center gap-2 mb-2">
                <CheckCircle2 className="h-4 w-4 text-teal-600" aria-hidden="true" />
                Success Criteria
              </h4>
              <ul className="space-y-1.5 text-slate-700">
                {detailProject.successCriteria.map((criterion) => (
                  <li key={criterion} className="flex items-start gap-2">
                    <CheckCircle2
                      className="h-4 w-4 text-teal-600 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{criterion}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>

      {/* 7. Custom Project Modal */}
      <Modal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        size="md"
        title="Add Custom Project"
        description="Log your own build as student-submitted portfolio evidence."
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setCustomModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="teal" size="sm" type="submit" form="custom-project-form" icon={Plus}>
              Save Custom Project
            </Button>
          </>
        }
      >
        <form id="custom-project-form" onSubmit={handleCreateCustomProject} className="space-y-4">
          <div>
            <label htmlFor="custom-title" className="block text-xs font-semibold text-navy-900 mb-1">
              Project Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="custom-title"
              type="text"
              value={customForm.title}
              onChange={(e) => setCustomForm((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="e.g. Housing Price Regression Pipeline"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm text-navy-900 focus:outline-none focus:border-teal-600"
            />
            {customErrors.title && (
              <p className="text-xs text-rose-700 mt-1 flex items-center gap-1">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                {customErrors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="custom-description"
              className="block text-xs font-semibold text-navy-900 mb-1"
            >
              Short Description <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="custom-description"
              rows={3}
              value={customForm.description}
              onChange={(e) => setCustomForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Describe what you built, dataset/problem, and key outcomes..."
              className="w-full p-3 rounded-xl border border-slate-200 text-sm text-navy-900 focus:outline-none focus:border-teal-600"
            />
            {customErrors.description && (
              <p className="text-xs text-rose-700 mt-1 flex items-center gap-1">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                {customErrors.description}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="custom-skills" className="block text-xs font-semibold text-navy-900 mb-1">
              Skills Used (comma-separated) <span className="text-rose-600">*</span>
            </label>
            <input
              id="custom-skills"
              type="text"
              value={customForm.skillsText}
              onChange={(e) => setCustomForm((prev) => ({ ...prev, skillsText: e.target.value }))}
              placeholder="e.g. Python, scikit-learn, Model Evaluation"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm text-navy-900 focus:outline-none focus:border-teal-600"
            />
            {customErrors.skillsText && (
              <p className="text-xs text-rose-700 mt-1 flex items-center gap-1">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                {customErrors.skillsText}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="custom-difficulty"
                className="block text-xs font-semibold text-navy-900 mb-1"
              >
                Difficulty
              </label>
              <select
                id="custom-difficulty"
                value={customForm.difficulty}
                onChange={(e) => setCustomForm((prev) => ({ ...prev, difficulty: e.target.value }))}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-navy-900 focus:outline-none focus:border-teal-600"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="custom-status"
                className="block text-xs font-semibold text-navy-900 mb-1"
              >
                Initial Status
              </label>
              <select
                id="custom-status"
                value={customForm.status}
                onChange={(e) => setCustomForm((prev) => ({ ...prev, status: e.target.value }))}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-navy-900 focus:outline-none focus:border-teal-600"
              >
                <option value={PROJECT_STATUSES.IN_PROGRESS}>In Progress</option>
                <option value={PROJECT_STATUSES.COMPLETED}>Completed (Student Submitted)</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="custom-url" className="block text-xs font-semibold text-navy-900 mb-1">
              Project URL or GitHub URL (optional)
            </label>
            <input
              id="custom-url"
              type="url"
              value={customForm.projectUrl}
              onChange={(e) => setCustomForm((prev) => ({ ...prev, projectUrl: e.target.value }))}
              placeholder="https://github.com/username/my-ml-project"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm text-navy-900 focus:outline-none focus:border-teal-600"
            />
            {customErrors.projectUrl && (
              <p className="text-xs text-rose-700 mt-1 flex items-center gap-1">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                {customErrors.projectUrl}
              </p>
            )}
          </div>
        </form>
      </Modal>
    </div>
  )
}
