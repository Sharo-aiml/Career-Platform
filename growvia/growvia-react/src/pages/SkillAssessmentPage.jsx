import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  XCircle,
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
import {
  ASSESSMENT_CATALOG,
  ML_STATS_QUESTIONS,
  scoreAssessment,
} from '../data/assessmentsData'
import { cn } from '../utils/cn'

const OPTION_LETTERS = ['A', 'B', 'C', 'D']

/**
 * Phase 4 Skill Assessment page with assessment catalog, single-question interactive
 * 12-item MCQ quiz (6 Statistics + 6 Machine Learning), and deterministic scoring results.
 */
export function SkillAssessmentPage() {
  const { latestAssessmentResult, setLatestAssessmentResult } = useCareer()
  const [viewMode, setViewMode] = useState('catalog') // 'catalog' | 'quiz' | 'results'
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answersById, setAnswersById] = useState({})
  const [submissionError, setSubmissionError] = useState('')
  const [lastResult, setLastResult] = useState(() => latestAssessmentResult)

  const totalQuestions = ML_STATS_QUESTIONS.length
  const currentQuestion = ML_STATS_QUESTIONS[currentIndex]

  const answeredCount = useMemo(
    () => ML_STATS_QUESTIONS.filter((q) => answersById[q.id] !== undefined).length,
    [answersById],
  )

  const unansweredNumbers = useMemo(
    () =>
      ML_STATS_QUESTIONS.map((q, idx) => (answersById[q.id] === undefined ? idx + 1 : null)).filter(
        Boolean,
      ),
    [answersById],
  )

  const allAnswered = answeredCount === totalQuestions

  const handleStartAssessment = () => {
    setAnswersById({})
    setCurrentIndex(0)
    setSubmissionError('')
    setViewMode('quiz')
  }

  const handleSelectOption = (questionId, optionIndex) => {
    setAnswersById((prev) => ({ ...prev, [questionId]: optionIndex }))
    if (submissionError) setSubmissionError('')
  }

  const handlePrevious = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1))
  }

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1))
  }

  const handleSubmitAssessment = () => {
    if (!allAnswered) {
      setSubmissionError(
        `Please answer all ${totalQuestions} questions before submitting. Unanswered: ${unansweredNumbers
          .map((n) => `#${n}`)
          .join(', ')}.`,
      )
      return
    }
    const computed = scoreAssessment(ML_STATS_QUESTIONS, answersById)
    setLastResult(computed)
    setLatestAssessmentResult(computed)
    setViewMode('results')
  }

  // ---------------------------------------------------------------------------
  // VIEW 1: ASSESSMENT CATALOG
  // ---------------------------------------------------------------------------
  if (viewMode === 'catalog') {
    return (
      <div className="space-y-6">
        {/* Page Header */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Badge variant="teal" icon={ShieldCheck}>
                Deterministic Evidence Engine
              </Badge>
              {lastResult && (
                <Badge variant="navy" icon={Award}>
                  Latest Diagnostic: {lastResult.overallPercent}% ({lastResult.correctCount}/
                  {lastResult.totalQuestions})
                </Badge>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight">
              Skill Assessments
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              Validate your knowledge and build verified skill evidence.
            </p>
          </div>

          {lastResult && (
            <Button variant="secondary" size="md" onClick={() => setViewMode('results')}>
              View Latest Results
            </Button>
          )}
        </section>

        {/* How Evidence Scoring Works */}
        <Card className="border-teal-200/80 bg-teal-50/40">
          <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-navy-900">
                  Verified Scores Only — No Self-Reported Inflation
                </p>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  Every assessment is scored deterministically from your answers and computes each
                  skill separately (75%+ = Proficient, below 75% = Beginner / Developing).
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 3 Assessment Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 items-stretch">
          {ASSESSMENT_CATALOG.map((item) => {
            const isAvailable = item.status === 'Available'
            return (
              <Card
                key={item.id}
                interactive={isAvailable}
                className={cn(
                  'flex flex-col justify-between',
                  isAvailable ? 'border-teal-200' : 'opacity-90 bg-slate-50/60',
                )}
              >
                <div>
                  <CardHeader className="pb-3">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge
                          variant={isAvailable ? 'teal' : 'neutral'}
                          icon={isAvailable ? CheckCircle2 : Lock}
                        >
                          {item.status}
                        </Badge>
                      </div>
                      <CardTitle className="text-lg text-navy-900">{item.title}</CardTitle>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                        <HelpCircle className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                        {item.questionCount} Questions
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                        <Clock className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                        {item.estimatedTime}
                      </span>
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                        Skills Evaluated
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.skillsCovered.map((skill) => (
                          <Badge key={skill} variant="neutral">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </div>

                <CardFooter>
                  {isAvailable ? (
                    <Button
                      variant="teal"
                      size="md"
                      icon={Play}
                      onClick={handleStartAssessment}
                      className="w-full"
                    >
                      Start Assessment
                    </Button>
                  ) : (
                    <Button variant="secondary" size="md" icon={Lock} disabled className="w-full">
                      Coming Soon
                    </Button>
                  )}
                </CardFooter>
              </Card>
            )
          })}
        </section>
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // VIEW 2: ACTIVE 12-QUESTION QUIZ
  // ---------------------------------------------------------------------------
  if (viewMode === 'quiz' && currentQuestion) {
    const selectedOption = answersById[currentQuestion.id]
    const isFirstQuestion = currentIndex === 0
    const isLastQuestion = currentIndex === totalQuestions - 1
    const completionPercent = Math.round((answeredCount / totalQuestions) * 100)

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Quiz Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Button
              variant="ghost"
              size="sm"
              icon={ArrowLeft}
              onClick={() => setViewMode('catalog')}
              className="-ml-2 mb-1"
            >
              Exit to Assessments
            </Button>
            <h2 className="text-xl sm:text-2xl font-bold text-navy-900">
              Machine Learning &amp; Statistics Diagnostic
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={currentQuestion.skill === 'Statistics' ? 'navy' : 'teal'}>
              {currentQuestion.skill}
            </Badge>
            <Badge variant="neutral">
              {answeredCount} / {totalQuestions} Answered
            </Badge>
          </div>
        </div>

        {/* Overall Completion Progress */}
        <Card>
          <CardContent className="p-5 space-y-4">
            <ProgressBar
              value={completionPercent}
              label={`Question ${currentIndex + 1} of ${totalQuestions}`}
              sublabel={`${totalQuestions - answeredCount} remaining`}
              variant="teal"
              size="md"
            />

            {/* Question Navigator (Answered vs Unanswered State Pills) */}
            <div className="pt-1">
              <p className="text-xs font-medium text-slate-600 mb-2">
                Question status (click any number to jump):
              </p>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Question navigator">
                {ML_STATS_QUESTIONS.map((q, idx) => {
                  const isCurrent = idx === currentIndex
                  const isAnswered = answersById[q.id] !== undefined

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      aria-label={`Question ${idx + 1} (${isAnswered ? 'Answered' : 'Unanswered'})`}
                      className={cn(
                        'h-8 w-8 rounded-lg text-xs font-mono font-semibold border transition-all cursor-pointer',
                        isCurrent
                          ? 'bg-navy-900 text-white border-navy-900 ring-2 ring-navy-900/20'
                          : isAnswered
                            ? 'bg-teal-50 text-teal-800 border-teal-300 hover:bg-teal-100'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50',
                      )}
                    >
                      {idx + 1}
                    </button>
                  )
                })}
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-2.5 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-navy-900 inline-block" /> Current
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-teal-50 border border-teal-300 inline-block" />{' '}
                  Answered
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-white border border-slate-300 inline-block" />{' '}
                  Unanswered
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Single Question Card */}
        <Card>
          <CardHeader className="pb-4 border-b border-slate-100">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-teal-700">
                  Q{currentIndex + 1}/{totalQuestions}
                </span>
                <span aria-hidden="true">•</span>
                <span>{currentQuestion.skill}</span>
                <span aria-hidden="true">•</span>
                <span>{currentQuestion.topic}</span>
              </div>
              <CardTitle className="text-base sm:text-lg text-navy-900 leading-relaxed pt-1">
                {currentQuestion.question}
              </CardTitle>
            </div>
          </CardHeader>

          <CardContent className="pt-5 space-y-3">
            {currentQuestion.options.map((optionText, optionIdx) => {
              const isSelected = selectedOption === optionIdx
              return (
                <button
                  key={optionText}
                  type="button"
                  onClick={() => handleSelectOption(currentQuestion.id, optionIdx)}
                  aria-pressed={isSelected}
                  className={cn(
                    'w-full text-left p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3',
                    isSelected
                      ? 'bg-teal-50/80 border-teal-500 ring-2 ring-teal-500/15'
                      : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300',
                  )}
                >
                  <span
                    className={cn(
                      'h-6 w-6 rounded-md text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5 border',
                      isSelected
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200',
                    )}
                  >
                    {OPTION_LETTERS[optionIdx]}
                  </span>
                  <span
                    className={cn(
                      'text-sm leading-relaxed',
                      isSelected ? 'font-medium text-navy-900' : 'text-slate-700',
                    )}
                  >
                    {optionText}
                  </span>
                </button>
              )
            })}

            {submissionError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl border border-amber-200 bg-amber-50 text-amber-900 text-xs sm:text-sm"
              >
                <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{submissionError}</span>
              </div>
            )}
          </CardContent>

          <CardFooter className="flex-wrap gap-3">
            <Button
              variant="secondary"
              size="md"
              icon={ArrowLeft}
              disabled={isFirstQuestion}
              onClick={handlePrevious}
            >
              Previous
            </Button>

            <div className="flex flex-wrap items-center gap-2.5 ml-auto">
              {!isLastQuestion ? (
                <Button variant="primary" size="md" icon={ArrowRight} onClick={handleNext}>
                  Next
                </Button>
              ) : (
                <Button
                  variant="teal"
                  size="md"
                  icon={CheckCircle2}
                  disabled={!allAnswered}
                  title={
                    allAnswered
                      ? 'Submit all 12 answers for scoring'
                      : `Answer all ${totalQuestions} questions to submit`
                  }
                  onClick={handleSubmitAssessment}
                >
                  Submit Assessment
                </Button>
              )}
            </div>
          </CardFooter>
        </Card>

        {isLastQuestion && !allAnswered && (
          <p className="text-xs text-amber-800 text-center font-medium">
            {totalQuestions - answeredCount} unanswered question(s) remaining (#
            {unansweredNumbers.join(', #')}). Select an option for every question to enable
            submission.
          </p>
        )}
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // VIEW 3: DETERMINISTIC ASSESSMENT RESULTS
  // ---------------------------------------------------------------------------
  if (viewMode === 'results' && lastResult) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight">
              Assessment Results
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Machine Learning &amp; Statistics Diagnostic — calculated from your submitted answers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" size="md" icon={RotateCcw} onClick={handleStartAssessment}>
              Retake Assessment
            </Button>
            <Button variant="primary" size="md" onClick={() => setViewMode('catalog')}>
              Back to Assessments
            </Button>
          </div>
        </div>

        <SuccessBanner
          title={`Diagnostic scored: ${lastResult.correctCount} of ${lastResult.totalQuestions} correct (${lastResult.overallPercent}%)`}
          description="Your Statistics and Machine Learning scores below are computed directly from the deterministic answer key."
        />

        {/* Overall + Per-Skill Breakdown */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          {/* Overall Score Card */}
          <Card className="border-navy-900/15 flex flex-col justify-between">
            <CardHeader>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                  Overall Score
                </span>
                <CardTitle className="text-3xl font-mono text-navy-900 mt-1.5">
                  {lastResult.overallPercent}%
                </CardTitle>
              </div>
              <SkillStateBadge state={lastResult.overallState} />
            </CardHeader>
            <CardContent className="space-y-4">
              <ProgressBar
                value={lastResult.overallPercent}
                label="Combined Diagnostic"
                sublabel={`${lastResult.correctCount}/${lastResult.totalQuestions} correct`}
                variant={lastResult.overallPercent >= 75 ? 'teal' : 'amber'}
                size="md"
              />
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-100">
                  <span className="text-teal-700 block font-medium">Correct</span>
                  <span className="text-lg font-bold font-mono text-teal-900">
                    {lastResult.correctCount}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-100">
                  <span className="text-rose-700 block font-medium">Incorrect</span>
                  <span className="text-lg font-bold font-mono text-rose-900">
                    {lastResult.incorrectCount}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Individual Skill Score Cards (Statistics & Machine Learning) */}
          {lastResult.skillBreakdown.map((skillItem) => (
            <Card key={skillItem.skill} className="flex flex-col justify-between">
              <CardHeader>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Skill Score
                  </span>
                  <CardTitle className="text-xl text-navy-900 mt-1">{skillItem.skill}</CardTitle>
                </div>
                <SkillStateBadge state={skillItem.skillState} />
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-3xl font-bold font-mono text-navy-900 tabular-nums">
                    {skillItem.percentage}%
                  </span>
                  <span className="text-xs text-slate-600">Target: 75%+ for Proficient</span>
                </div>

                <ProgressBar
                  value={skillItem.percentage}
                  showPercent={false}
                  variant={skillItem.percentage >= 75 ? 'teal' : 'amber'}
                  size="md"
                />

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                    <span className="text-slate-500 block">Correct</span>
                    <span className="font-mono font-semibold text-navy-900 text-sm">
                      {skillItem.correct} / {skillItem.total}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                    <span className="text-slate-500 block">Incorrect</span>
                    <span className="font-mono font-semibold text-navy-900 text-sm">
                      {skillItem.incorrect} / {skillItem.total}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>

        {/* Question-by-Question Review */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Question-by-Question Review</CardTitle>
              <CardDescription>
                Inspect every answer you submitted against the verified key and explanation.
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to="/skill-gaps">
                <Button variant="secondary" size="sm" icon={ArrowRight}>
                  Skill Gap Analysis
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="ghost" size="sm" icon={Target}>
                  Dashboard
                </Button>
              </Link>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            {lastResult.questionReview.map((entry) => (
              <div
                key={entry.id}
                className={cn(
                  'p-4 rounded-xl border space-y-2',
                  entry.isCorrect
                    ? 'bg-teal-50/30 border-teal-200/80'
                    : 'bg-rose-50/30 border-rose-200/80',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-navy-900">Q{entry.number}</span>
                    <Badge variant="neutral">{entry.skill}</Badge>
                    <span className="text-slate-500">{entry.topic}</span>
                  </div>
                  <Badge
                    variant={entry.isCorrect ? 'teal' : 'rose'}
                    icon={entry.isCorrect ? CheckCircle2 : XCircle}
                  >
                    {entry.isCorrect ? 'Correct' : 'Incorrect'}
                  </Badge>
                </div>

                <p className="text-sm font-medium text-navy-900">{entry.question}</p>

                <div className="text-xs space-y-1 pt-0.5">
                  <p className="text-slate-700">
                    <strong className="text-navy-900">Your answer:</strong>{' '}
                    {OPTION_LETTERS[entry.selectedIndex]}. {entry.options[entry.selectedIndex]}
                  </p>
                  {!entry.isCorrect && (
                    <p className="text-teal-800">
                      <strong>Correct answer:</strong> {OPTION_LETTERS[entry.correctIndex]}.{' '}
                      {entry.options[entry.correctIndex]}
                    </p>
                  )}
                  <p className="text-slate-600 leading-relaxed pt-1">{entry.explanation}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    )
  }

  return null
}
