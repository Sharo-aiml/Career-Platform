import { SKILL_STATES } from './skillStates.js'

/**
 * Sample baseline skill evidence aligned with the Student Dashboard demo profile.
 * Unassessed skills have verifiedScore: null and are never fabricated as verified.
 */
const SAMPLE_EVIDENCE_BY_SKILL = {
  Python: {
    verifiedScore: 86,
    state: SKILL_STATES.PROFICIENT,
    evidenceLabel: 'Sample Assessment (86%) + 2 Tasks',
    selfReportedLevel: 'Advanced',
    isSampleDemo: true,
  },
  SQL: {
    verifiedScore: 82,
    state: SKILL_STATES.PROFICIENT,
    evidenceLabel: 'Sample Assessment (82%)',
    selfReportedLevel: 'Intermediate',
    isSampleDemo: true,
  },
  'Data Analysis': {
    verifiedScore: 54,
    state: SKILL_STATES.DEVELOPING,
    evidenceLabel: 'Sample Assessment (54%)',
    selfReportedLevel: 'Intermediate',
    isSampleDemo: true,
  },
  Statistics: {
    verifiedScore: null,
    state: SKILL_STATES.NOT_ASSESSED,
    evidenceLabel: 'No verified assessment yet',
    selfReportedLevel: 'Intermediate',
    isSampleDemo: true,
  },
  'Machine Learning': {
    verifiedScore: null,
    state: SKILL_STATES.NOT_ASSESSED,
    evidenceLabel: 'No verified assessment yet',
    selfReportedLevel: 'Beginner',
    isSampleDemo: true,
  },
  'Model Evaluation': {
    verifiedScore: null,
    state: SKILL_STATES.NOT_ASSESSED,
    evidenceLabel: 'No verified assessment yet',
    selfReportedLevel: null,
    isSampleDemo: true,
  },
}

const AI_ML_SKILL_REQUIREMENTS = [
  {
    skill: 'Python',
    targetScore: 80,
    whyItMatters:
      'Primary language for building data pipelines, training models, and deploying ML services.',
    recommendedAction: 'Keep practicing clean production Python patterns and automated testing.',
    actionRoute: '/roadmap',
  },
  {
    skill: 'Statistics',
    targetScore: 75,
    whyItMatters:
      'Essential for hypothesis testing, confidence intervals, feature distributions, and avoiding false conclusions.',
    recommendedAction:
      'Complete the ML & Statistics Diagnostic to replace self-reported familiarity with verified evidence.',
    actionRoute: '/assessments',
  },
  {
    skill: 'Machine Learning',
    targetScore: 80,
    whyItMatters:
      'Core competency for selecting algorithms, preventing overfitting, and tuning supervised/unsupervised models.',
    recommendedAction:
      'Take the ML & Statistics Diagnostic, then build a supervised modeling milestone.',
    actionRoute: '/assessments',
  },
  {
    skill: 'SQL',
    targetScore: 75,
    whyItMatters:
      'Required for extracting, joining, and validating training datasets directly from relational warehouses.',
    recommendedAction: 'Apply analytical SQL queries inside your next end-to-end project.',
    actionRoute: '/roadmap',
  },
  {
    skill: 'Data Analysis',
    targetScore: 80,
    whyItMatters:
      'Drives exploratory data analysis, outlier handling, and feature engineering quality before modeling.',
    recommendedAction:
      'Continue Milestone 3 exploratory data analysis tasks to lift proficiency from 54% to 80%+.',
    actionRoute: '/roadmap',
  },
  {
    skill: 'Model Evaluation',
    targetScore: 75,
    whyItMatters:
      'Ensures models generalize reliably using cross-validation, precision/recall trade-offs, and leakage checks.',
    recommendedAction:
      'Study validation strategies and complete a model evaluation project on the Learning Roadmap.',
    actionRoute: '/roadmap',
  },
]

function buildRequirementsForCareer(targetCareer) {
  if (!targetCareer || targetCareer.id === 'ai-ml-engineer') {
    return AI_ML_SKILL_REQUIREMENTS
  }

  return targetCareer.coreSkills.map((skillName) => ({
    skill: skillName,
    targetScore: 75,
    whyItMatters: `Core capability listed in the ${targetCareer.title} role requirements.`,
    recommendedAction: `Assess ${skillName} or follow your Learning Roadmap milestones for ${targetCareer.title}.`,
    actionRoute:
      skillName === 'Statistics' || skillName === 'Machine Learning'
        ? '/assessments'
        : '/roadmap',
  }))
}

function classifySeverity(state, gapPoints) {
  if (gapPoints <= 0) return 'None'
  if (state === SKILL_STATES.NOT_ASSESSED || gapPoints >= 30) return 'High'
  if (gapPoints >= 15) return 'Medium'
  return 'Low'
}

/**
 * Deterministic Skill Gap Analysis engine.
 * Combines career target requirements with live completed assessment evidence (when present)
 * and clearly labeled sample demo baselines, keeping unassessed skills strictly unassessed.
 */
export function computeSkillGapAnalysis(targetCareer, latestAssessmentResult = null) {
  const requirements = buildRequirementsForCareer(targetCareer)

  const liveBreakdownBySkill = new Map()
  if (latestAssessmentResult?.skillBreakdown) {
    for (const entry of latestAssessmentResult.skillBreakdown) {
      liveBreakdownBySkill.set(entry.skill, entry)
    }
  }

  const skills = requirements.map((req) => {
    const liveResult = liveBreakdownBySkill.get(req.skill)
    const sample = SAMPLE_EVIDENCE_BY_SKILL[req.skill]

    let currentScore = null
    let state = SKILL_STATES.NOT_ASSESSED
    let evidenceLabel = 'No assessment or project evidence yet'
    let evidenceType = 'none'
    let isSampleData = false
    const selfReportedLevel = sample?.selfReportedLevel || null

    if (liveResult) {
      currentScore = liveResult.percentage
      state = liveResult.skillState
      evidenceLabel = `Completed Diagnostic (${liveResult.correct}/${liveResult.total} correct)`
      evidenceType = 'live_assessment'
      isSampleData = false
    } else if (sample) {
      currentScore = sample.verifiedScore
      state = sample.state
      evidenceLabel = sample.evidenceLabel
      evidenceType = sample.verifiedScore !== null ? 'sample_verified' : 'none'
      isSampleData = true
    }

    const gapPoints =
      currentScore === null ? req.targetScore : Math.max(0, req.targetScore - currentScore)
    const severity = classifySeverity(state, gapPoints)
    const meetsTarget = currentScore !== null && currentScore >= req.targetScore

    return {
      skill: req.skill,
      currentScore,
      targetScore: req.targetScore,
      gapPoints,
      state,
      severity,
      meetsTarget,
      evidenceLabel,
      evidenceType,
      isSampleData,
      selfReportedLevel,
      whyItMatters: req.whyItMatters,
      recommendedAction:
        liveResult && !meetsTarget
          ? `Scored ${liveResult.percentage}% on the diagnostic. Review missed questions and complete targeted roadmap practice to reach ${req.targetScore}%.`
          : req.recommendedAction,
      actionRoute: req.actionRoute,
    }
  })

  const totalTarget = skills.reduce((sum, item) => sum + item.targetScore, 0)
  const totalVerifiedCapped = skills.reduce((sum, item) => {
    if (item.currentScore === null) return sum
    return sum + Math.min(item.currentScore, item.targetScore)
  }, 0)

  const overallReadiness =
    totalTarget > 0 ? Math.round((totalVerifiedCapped / totalTarget) * 100) : 0

  const assessedSkills = skills.filter((item) => item.state !== SKILL_STATES.NOT_ASSESSED)
  const notAssessedSkills = skills.filter((item) => item.state === SKILL_STATES.NOT_ASSESSED)
  const skillsNeedingImprovement = skills.filter((item) => item.gapPoints > 0)
  const strengths = skills.filter(
    (item) => item.state === SKILL_STATES.PROFICIENT && item.meetsTarget,
  )
  const unverifiedSelfReports = skills.filter(
    (item) => item.state === SKILL_STATES.NOT_ASSESSED && Boolean(item.selfReportedLevel),
  )

  const severityRank = { High: 3, Medium: 2, Low: 1, None: 0 }
  const priorityGaps = [...skillsNeedingImprovement]
    .sort((a, b) => {
      const rankDiff = severityRank[b.severity] - severityRank[a.severity]
      if (rankDiff !== 0) return rankDiff
      const aUnassessed = a.state === SKILL_STATES.NOT_ASSESSED ? 1 : 0
      const bUnassessed = b.state === SKILL_STATES.NOT_ASSESSED ? 1 : 0
      if (bUnassessed !== aUnassessed) return bUnassessed - aUnassessed
      return b.gapPoints - a.gapPoints
    })
    .slice(0, 3)

  return {
    skills,
    priorityGaps,
    strengths,
    unverifiedSelfReports,
    summary: {
      overallReadiness,
      totalSkills: skills.length,
      assessedCount: assessedSkills.length,
      notAssessedCount: notAssessedSkills.length,
      needsImprovementCount: skillsNeedingImprovement.length,
      strengthsCount: strengths.length,
      hasLiveAssessment: Boolean(latestAssessmentResult),
      usesSampleData: skills.some((item) => item.isSampleData),
    },
  }
}
