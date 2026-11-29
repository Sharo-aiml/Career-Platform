import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  Compass,
  FolderGit2,
  GitCompareArrows,
  Info,
  Layers,
  Search,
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
  SuccessBanner,
} from '../components/ui'
import { useCareer } from '../context/useCareer'
import {
  CAREERS_CATALOG,
  CAREER_CATEGORIES,
  INTEREST_PATHWAYS,
} from '../data/careersData'
import { cn } from '../utils/cn'

const MAX_COMPARE = 3

/**
 * Phase 3 Career Discovery page with search, category filters, interest pathways,
 * detailed role modal, up-to-3 career comparison, and target career selection.
 */
export function CareerDiscoveryPage() {
  const { targetCareerId, targetCareer, setTargetCareerById } = useCareer()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All Careers')
  const [detailCareer, setDetailCareer] = useState(null)
  const [compareIds, setCompareIds] = useState([])
  const [isCompareOpen, setIsCompareOpen] = useState(false)
  const [compareLimitNotice, setCompareLimitNotice] = useState(false)
  const [targetUpdatedNotice, setTargetUpdatedNotice] = useState(null)

  const comparisonPanelRef = useRef(null)
  const catalogTopRef = useRef(null)

  const filteredCareers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return CAREERS_CATALOG.filter((career) => {
      const matchesCategory =
        selectedCategory === 'All Careers' || career.category === selectedCategory
      if (!matchesCategory) return false
      if (!query) return true

      const searchableText = [
        career.title,
        career.category,
        career.shortDescription,
        ...career.coreSkills,
        ...career.tools,
      ]
        .join(' ')
        .toLowerCase()

      return searchableText.includes(query)
    })
  }, [searchQuery, selectedCategory])

  const categoryCounts = useMemo(() => {
    const counts = { 'All Careers': CAREERS_CATALOG.length }
    for (const career of CAREERS_CATALOG) {
      counts[career.category] = (counts[career.category] || 0) + 1
    }
    return counts
  }, [])

  const comparedCareers = useMemo(
    () =>
      compareIds
        .map((id) => CAREERS_CATALOG.find((career) => career.id === id))
        .filter(Boolean),
    [compareIds],
  )

  const sharedComparedSkills = useMemo(() => {
    if (comparedCareers.length < 2) return new Set()
    const counts = new Map()
    for (const career of comparedCareers) {
      for (const skill of career.coreSkills) {
        counts.set(skill, (counts.get(skill) || 0) + 1)
      }
    }
    const shared = new Set()
    for (const [skill, count] of counts.entries()) {
      if (count >= 2) shared.add(skill)
    }
    return shared
  }, [comparedCareers])

  const handleToggleCompare = (careerId) => {
    setCompareLimitNotice(false)
    setCompareIds((prev) => {
      if (prev.includes(careerId)) {
        const next = prev.filter((id) => id !== careerId)
        if (next.length === 0) setIsCompareOpen(false)
        return next
      }
      if (prev.length >= MAX_COMPARE) {
        setCompareLimitNotice(true)
        return prev
      }
      return [...prev, careerId]
    })
  }

  const handleRemoveCompared = (careerId) => {
    setCompareLimitNotice(false)
    setCompareIds((prev) => {
      const next = prev.filter((id) => id !== careerId)
      if (next.length === 0) setIsCompareOpen(false)
      return next
    })
  }

  const handleClearComparison = () => {
    setCompareIds([])
    setIsCompareOpen(false)
    setCompareLimitNotice(false)
  }

  const handleOpenComparison = () => {
    setIsCompareOpen(true)
    window.setTimeout(() => {
      comparisonPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }

  const handleSelectTargetCareer = (career) => {
    setTargetCareerById(career.id)
    setTargetUpdatedNotice(career)
  }

  const handleInterestSelect = (pathway) => {
    setSelectedCategory(pathway.category)
    setSearchQuery('')
    catalogTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedCategory('All Careers')
  }

  return (
    <div className="space-y-6">
      {/* 1. Page Header & Search */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="teal" icon={Compass}>
              9 Career Tracks
            </Badge>
            <Badge variant="neutral">
              Active Target: <strong className="ml-1 text-navy-900">{targetCareer.title}</strong>
            </Badge>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight">
            Discover Your Career Path
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Explore roles, understand the skills they require, and find a path that fits your
            ambitions.
          </p>
        </div>

        {/* Search Input */}
        <div className="w-full lg:w-96 shrink-0">
          <label htmlFor="career-search" className="sr-only">
            Search careers by title, skill, or tool
          </label>
          <div className="relative">
            <Search
              className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="career-search"
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by role, skill (e.g. SQL), or tool..."
              className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-slate-200 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600 focus:ring-3 focus:ring-teal-500/15 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Target Selection Success Banner */}
      {targetUpdatedNotice && (
        <div className="relative">
          <SuccessBanner
            title={`Target career updated to ${targetUpdatedNotice.title}`}
            description="Your Student Dashboard Career Goal now reflects this selection."
          />
          <div className="mt-2 sm:mt-0 sm:absolute sm:right-4 sm:top-1/2 sm:-translate-y-1/2 flex items-center gap-2">
            <Link to="/dashboard">
              <Button variant="secondary" size="sm" icon={ArrowRight}>
                View on Dashboard
              </Button>
            </Link>
            <button
              type="button"
              onClick={() => setTargetUpdatedNotice(null)}
              aria-label="Dismiss notification"
              className="p-1.5 rounded-lg text-teal-700 hover:bg-teal-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* 7. Discovery Section — Explore by Interest */}
      <section aria-labelledby="explore-by-interest-heading">
        <Card>
          <CardHeader className="pb-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle id="explore-by-interest-heading">Explore by Interest</CardTitle>
                <Badge variant="amber" icon={Info}>
                  Qualitative Demo Guide
                </Badge>
              </div>
              <CardDescription>
                Not sure where to start? Pick a problem space below to filter matching careers.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {INTEREST_PATHWAYS.map((pathway) => {
              const isSelected = selectedCategory === pathway.category
              return (
                <button
                  key={pathway.id}
                  type="button"
                  onClick={() => handleInterestSelect(pathway)}
                  className={cn(
                    'text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5',
                    isSelected
                      ? 'bg-teal-50/70 border-teal-400 ring-2 ring-teal-500/15'
                      : 'bg-slate-50/70 border-slate-200 hover:bg-white hover:border-teal-300',
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-navy-900">{pathway.label}</span>
                      <Sparkles className="h-4 w-4 text-teal-600 shrink-0" aria-hidden="true" />
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {pathway.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {pathway.suggestedRoles.map((role) => (
                      <span
                        key={role}
                        className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </button>
              )
            })}
          </CardContent>
        </Card>
      </section>

      {/* 2. Category Filters + Compare Status Bar */}
      <section ref={catalogTopRef} className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Career categories">
            {CAREER_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    'px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer inline-flex items-center gap-2',
                    isActive
                      ? 'bg-navy-900 text-white border-navy-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300',
                  )}
                >
                  <span>{category}</span>
                  <span
                    className={cn(
                      'text-[11px] font-mono px-1.5 py-0.5 rounded-md',
                      isActive ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-600',
                    )}
                  >
                    {categoryCounts[category] || 0}
                  </span>
                </button>
              )
            })}
          </div>

          <p className="text-xs text-slate-500 shrink-0">
            Showing <strong className="text-navy-900">{filteredCareers.length}</strong> of{' '}
            {CAREERS_CATALOG.length} roles
          </p>
        </div>

        {/* Comparison Selection Bar */}
        {compareIds.length > 0 && (
          <Card className="border-teal-200 bg-teal-50/40">
            <CardContent className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 mr-1">
                  <GitCompareArrows className="h-4 w-4 text-teal-600" aria-hidden="true" />
                  Compare ({compareIds.length}/{MAX_COMPARE}):
                </span>
                {comparedCareers.map((career) => (
                  <span
                    key={career.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white border border-teal-200 text-navy-900"
                  >
                    {career.title}
                    <button
                      type="button"
                      onClick={() => handleRemoveCompared(career.id)}
                      aria-label={`Remove ${career.title} from comparison`}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
                {compareLimitNotice && (
                  <span className="text-xs font-medium text-amber-800">
                    Limit reached (max 3). Remove a role to swap.
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button variant="ghost" size="sm" onClick={handleClearComparison}>
                  Clear
                </Button>
                <Button
                  variant={isCompareOpen ? 'secondary' : 'teal'}
                  size="sm"
                  icon={GitCompareArrows}
                  disabled={comparedCareers.length < 2}
                  onClick={() =>
                    isCompareOpen ? setIsCompareOpen(false) : handleOpenComparison()
                  }
                >
                  {comparedCareers.length < 2
                    ? 'Select 1 more to compare'
                    : isCompareOpen
                      ? 'Hide Comparison'
                      : `Compare ${comparedCareers.length} Roles`}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </section>

      {/* 5. Career Comparison Panel */}
      {isCompareOpen && comparedCareers.length >= 2 && (
        <section ref={comparisonPanelRef} aria-label="Career comparison">
          <Card className="border-navy-900/15">
            <CardHeader>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle>Side-by-Side Career Comparison</CardTitle>
                  <Badge variant="teal">{comparedCareers.length} Selected</Badge>
                </div>
                <CardDescription>
                  Skills highlighted in teal appear in multiple selected roles, helping you spot
                  transferable foundations.
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" icon={X} onClick={() => setIsCompareOpen(false)}>
                Close
              </Button>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Desktop / Tablet Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="py-3 pr-4 text-xs font-semibold uppercase tracking-wider text-slate-500 w-44 align-top">
                        Dimension
                      </th>
                      {comparedCareers.map((career) => (
                        <th key={career.id} className="py-3 px-4 align-top min-w-52">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold text-navy-900">{career.title}</p>
                              <p className="text-xs font-normal text-slate-500 mt-0.5">
                                {career.category}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveCompared(career.id)}
                              aria-label={`Remove ${career.title}`}
                              className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    <tr>
                      <td className="py-3.5 pr-4 text-xs font-semibold text-slate-600 align-top">
                        Role Focus
                      </td>
                      {comparedCareers.map((career) => (
                        <td key={career.id} className="py-3.5 px-4 text-xs text-slate-700 leading-relaxed align-top">
                          {career.shortDescription}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 text-xs font-semibold text-slate-600 align-top">
                        Entry Accessibility
                      </td>
                      {comparedCareers.map((career) => (
                        <td key={career.id} className="py-3.5 px-4 text-xs font-medium text-navy-900 align-top">
                          {career.entryAccessibility}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 text-xs font-semibold text-slate-600 align-top">
                        Core Skills
                      </td>
                      {comparedCareers.map((career) => (
                        <td key={career.id} className="py-3.5 px-4 align-top">
                          <div className="flex flex-wrap gap-1.5">
                            {career.coreSkills.map((skill) => (
                              <Badge
                                key={skill}
                                variant={sharedComparedSkills.has(skill) ? 'teal' : 'neutral'}
                              >
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 text-xs font-semibold text-slate-600 align-top">
                        Tools &amp; Stack
                      </td>
                      {comparedCareers.map((career) => (
                        <td key={career.id} className="py-3.5 px-4 text-xs text-slate-700 align-top">
                          {career.tools.join(' · ')}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 text-xs font-semibold text-slate-600 align-top">
                        First Learning Step
                      </td>
                      {comparedCareers.map((career) => (
                        <td key={career.id} className="py-3.5 px-4 text-xs text-slate-700 leading-relaxed align-top">
                          {career.learningDirection[0]}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 pr-4 text-xs font-semibold text-slate-600 align-top">
                        Action
                      </td>
                      {comparedCareers.map((career) => {
                        const isTarget = targetCareerId === career.id
                        return (
                          <td key={career.id} className="py-3.5 px-4 align-top">
                            <Button
                              variant={isTarget ? 'secondary' : 'primary'}
                              size="sm"
                              icon={isTarget ? CheckCircle2 : Target}
                              disabled={isTarget}
                              onClick={() => handleSelectTargetCareer(career)}
                            >
                              {isTarget ? 'Current Target' : 'Set as Target'}
                            </Button>
                          </td>
                        )
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Comparison Cards */}
              <div className="md:hidden space-y-3">
                {comparedCareers.map((career) => {
                  const isTarget = targetCareerId === career.id
                  return (
                    <div
                      key={career.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-navy-900">{career.title}</p>
                          <p className="text-xs text-slate-500">{career.category}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveCompared(career.id)}
                          className="text-xs font-medium text-rose-600 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {career.shortDescription}
                      </p>
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                          Core Skills
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {career.coreSkills.map((skill) => (
                            <Badge
                              key={skill}
                              variant={sharedComparedSkills.has(skill) ? 'teal' : 'neutral'}
                            >
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-slate-600">
                        <strong className="text-navy-900">Tools:</strong> {career.tools.join(', ')}
                      </p>
                      <p className="text-xs text-slate-600">
                        <strong className="text-navy-900">Start with:</strong>{' '}
                        {career.learningDirection[0]}
                      </p>
                      <Button
                        variant={isTarget ? 'secondary' : 'primary'}
                        size="sm"
                        icon={isTarget ? CheckCircle2 : Target}
                        disabled={isTarget}
                        onClick={() => handleSelectTargetCareer(career)}
                        className="w-full"
                      >
                        {isTarget ? 'Current Target' : 'Set as Career Target'}
                      </Button>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </section>
      )}

      {/* 3. Career Exploration Cards Grid */}
      <section aria-label="Career exploration cards">
        {filteredCareers.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching careers found"
            description={`No career tracks matched "${searchQuery}" in ${selectedCategory}. Try clearing your search or switching categories.`}
            actionLabel="Reset Search & Filters"
            onAction={handleResetFilters}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredCareers.map((career) => {
              const isTarget = targetCareerId === career.id
              const isCompared = compareIds.includes(career.id)
              const compareDisabled = !isCompared && compareIds.length >= MAX_COMPARE

              return (
                <Card
                  key={career.id}
                  interactive
                  className={cn(
                    'flex flex-col justify-between',
                    isTarget && 'border-teal-500 ring-2 ring-teal-500/15',
                  )}
                >
                  <div>
                    <CardHeader className="pb-3">
                      <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="neutral">{career.category}</Badge>
                          {isTarget && (
                            <Badge variant="teal" icon={CheckCircle2}>
                              Career Target
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="text-lg text-navy-900">{career.title}</CardTitle>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4 pb-5">
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {career.shortDescription}
                      </p>

                      <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200/70 rounded-xl px-3 py-2 flex items-center gap-2">
                        <Briefcase className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                        <span>{career.entryAccessibility}</span>
                      </div>

                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                          Core Skills
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {career.coreSkills.map((skill) => (
                            <span
                              key={skill}
                              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-800"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                          Tools &amp; Technologies
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {career.tools.slice(0, 4).map((tool) => (
                            <span
                              key={tool}
                              className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-teal-50/70 text-teal-800 border border-teal-100"
                            >
                              {tool}
                            </span>
                          ))}
                          {career.tools.length > 4 && (
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-mono text-slate-500">
                              +{career.tools.length - 4} more
                            </span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </div>

                  <CardFooter className="flex-col items-stretch gap-2.5">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={BookOpen}
                        onClick={() => setDetailCareer(career)}
                        className="flex-1"
                      >
                        View Details
                      </Button>
                      <Button
                        variant={isCompared ? 'teal' : 'secondary'}
                        size="sm"
                        icon={isCompared ? Check : GitCompareArrows}
                        disabled={compareDisabled}
                        onClick={() => handleToggleCompare(career.id)}
                        title={
                          compareDisabled
                            ? 'Maximum 3 roles can be compared at once'
                            : 'Toggle role comparison'
                        }
                        className="flex-1"
                      >
                        {isCompared ? 'Comparing' : 'Compare'}
                      </Button>
                    </div>

                    <Button
                      variant={isTarget ? 'secondary' : 'primary'}
                      size="sm"
                      icon={isTarget ? CheckCircle2 : Target}
                      disabled={isTarget}
                      onClick={() => handleSelectTargetCareer(career)}
                      className="w-full"
                    >
                      {isTarget ? 'Selected Career Target' : 'Set as Career Target'}
                    </Button>
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        )}
      </section>

      {/* Qualitative Demo Note */}
      <p className="text-xs text-slate-500 text-center pt-2">
        Role profiles, skill matrices, and career outlook notes are qualitative demo guidance for
        exploration—not live labor-market or salary data.
      </p>

      {/* 4. Career Details Modal */}
      <Modal
        open={Boolean(detailCareer)}
        onClose={() => setDetailCareer(null)}
        size="lg"
        title={detailCareer ? detailCareer.title : ''}
        description={detailCareer ? `${detailCareer.category} · ${detailCareer.track}` : ''}
        footer={
          detailCareer && (
            <>
              <Button
                variant={compareIds.includes(detailCareer.id) ? 'teal' : 'secondary'}
                size="sm"
                icon={compareIds.includes(detailCareer.id) ? Check : GitCompareArrows}
                disabled={
                  !compareIds.includes(detailCareer.id) && compareIds.length >= MAX_COMPARE
                }
                onClick={() => handleToggleCompare(detailCareer.id)}
              >
                {compareIds.includes(detailCareer.id) ? 'In Comparison' : 'Add to Compare'}
              </Button>
              <Button
                variant={targetCareerId === detailCareer.id ? 'secondary' : 'primary'}
                size="sm"
                icon={targetCareerId === detailCareer.id ? CheckCircle2 : Target}
                disabled={targetCareerId === detailCareer.id}
                onClick={() => handleSelectTargetCareer(detailCareer)}
              >
                {targetCareerId === detailCareer.id
                  ? 'Current Career Target'
                  : 'Set as Career Target'}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setDetailCareer(null)}>
                Close
              </Button>
            </>
          )
        }
      >
        {detailCareer && (
          <div className="space-y-5 text-sm">
            {/* Overview */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                  Career Overview
                </span>
                <Badge variant="neutral">{detailCareer.entryAccessibility}</Badge>
              </div>
              <p className="text-slate-700 leading-relaxed">{detailCareer.overview}</p>
              <p className="text-xs text-slate-500 pt-1">{detailCareer.qualitativeOutlook}</p>
            </div>

            {/* Day-to-day responsibilities */}
            <div>
              <h4 className="text-sm font-semibold text-navy-900 flex items-center gap-2 mb-2">
                <Briefcase className="h-4 w-4 text-teal-600" aria-hidden="true" />
                What Professionals Actually Do
              </h4>
              <ul className="space-y-1.5 text-slate-700">
                {detailCareer.responsibilities.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2
                      className="h-4 w-4 text-teal-600 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Skills & Tools */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2.5">
                  <Layers className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                  Core Skills Required
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {detailCareer.coreSkills.map((skill) => (
                    <Badge key={skill} variant="neutral">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl border border-slate-200">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5 mb-2.5">
                  <Wrench className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                  Common Tools &amp; Tech
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {detailCareer.tools.map((tool) => (
                    <Badge key={tool} variant="teal">
                      {tool}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Example Projects */}
            <div>
              <h4 className="text-sm font-semibold text-navy-900 flex items-center gap-2 mb-2">
                <FolderGit2 className="h-4 w-4 text-teal-600" aria-hidden="true" />
                Example Projects You Could Build
              </h4>
              <ul className="space-y-1.5 text-slate-700 list-disc list-inside">
                {detailCareer.exampleProjects.map((project) => (
                  <li key={project}>{project}</li>
                ))}
              </ul>
            </div>

            {/* Suggested Learning Direction */}
            <div>
              <h4 className="text-sm font-semibold text-navy-900 flex items-center gap-2 mb-2">
                <BookOpen className="h-4 w-4 text-teal-600" aria-hidden="true" />
                Suggested Learning Direction
              </h4>
              <ol className="space-y-2">
                {detailCareer.learningDirection.map((step, index) => (
                  <li key={step} className="flex items-start gap-2.5 text-slate-700">
                    <span className="h-5 w-5 rounded-md bg-navy-900 text-white text-[11px] font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
