import { SKILL_STATES } from './skillStates'

/**
 * Sample demo data for Phase 2 Dashboard.
 * All scores and readiness metrics are deterministic and clearly labeled as sample data.
 * Self-reported familiarity is stored separately from verified assessment/project evidence.
 */
export const DEMO_STUDENT_PROFILE = {
  firstName: 'Alex',
  targetCareer: {
    id: 'ai-ml-engineer',
    title: 'AI/ML Engineer',
    track: 'Applied Machine Learning & Data Systems',
    targetReadinessLabel: 'Job-Ready Benchmark: 80%+',
  },
  isSampleData: true,
}

export const DEMO_SKILLS = [
  {
    id: 'python',
    name: 'Python',
    category: 'Core Programming',
    state: SKILL_STATES.PROFICIENT,
    verifiedScore: 86,
    targetScore: 80,
    targetLevel: 'Proficient',
    evidenceSource: 'Assessment (86%) + 2 Tasks',
    selfReportedLevel: 'Advanced',
    isVerified: true,
  },
  {
    id: 'sql',
    name: 'SQL',
    category: 'Data Querying',
    state: SKILL_STATES.PROFICIENT,
    verifiedScore: 82,
    targetScore: 75,
    targetLevel: 'Proficient',
    evidenceSource: 'Assessment (82%)',
    selfReportedLevel: 'Intermediate',
    isVerified: true,
  },
  {
    id: 'data-analysis',
    name: 'Data Analysis',
    category: 'Data Wrangling & EDA',
    state: SKILL_STATES.DEVELOPING,
    verifiedScore: 54,
    targetScore: 80,
    targetLevel: 'Proficient',
    evidenceSource: 'Assessment (54%)',
    selfReportedLevel: 'Intermediate',
    isVerified: true,
  },
  {
    id: 'statistics',
    name: 'Statistics',
    category: 'Math Foundations',
    state: SKILL_STATES.NOT_ASSESSED,
    verifiedScore: null,
    targetScore: 75,
    targetLevel: 'Proficient',
    evidenceSource: null,
    selfReportedLevel: 'Intermediate',
    isVerified: false,
  },
  {
    id: 'machine-learning',
    name: 'Machine Learning',
    category: 'Core Modeling',
    state: SKILL_STATES.NOT_ASSESSED,
    verifiedScore: null,
    targetScore: 80,
    targetLevel: 'Proficient',
    evidenceSource: null,
    selfReportedLevel: 'Beginner',
    isVerified: false,
  },
]

export const DEMO_PRIORITY_GAPS = [
  {
    id: 'gap-ml',
    skill: 'Machine Learning',
    currentState: SKILL_STATES.NOT_ASSESSED,
    currentLabel: 'Not Assessed (0% verified)',
    targetLabel: 'Proficient (80%+)',
    priority: 'High Priority',
    reason: 'Core target-role requirement with no verified assessment evidence yet.',
  },
  {
    id: 'gap-stats',
    skill: 'Statistics',
    currentState: SKILL_STATES.NOT_ASSESSED,
    currentLabel: 'Not Assessed (Self-reported only)',
    targetLabel: 'Proficient (75%+)',
    priority: 'High Priority',
    reason: 'Self-reported as Intermediate, but requires an assessment to verify readiness.',
  },
  {
    id: 'gap-da',
    skill: 'Data Analysis',
    currentState: SKILL_STATES.DEVELOPING,
    currentLabel: 'Developing (54% verified)',
    targetLabel: 'Proficient (80%+)',
    priority: 'Medium Priority',
    reason: '26-point gap to target benchmark; feature engineering practice recommended.',
  },
]

export const DEMO_NEXT_ACTION = {
  badge: 'Recommended Next Step',
  title: 'Take the Machine Learning & Statistics Diagnostic',
  description:
    'Two core AI/ML Engineer skills are still unassessed. Completing a short diagnostic replaces guesswork with verified skill evidence and sharpens your roadmap.',
  ctaLabel: 'Start Skill Assessment',
  ctaRoute: '/assessments',
  secondaryLabel: 'Inspect Skill Gaps',
  secondaryRoute: '/skill-gaps',
  estimatedTime: '~12 min',
  impact: 'Unlocks verified readiness for 2 core skills',
}

export const DEMO_ROADMAP_MILESTONES = [
  {
    id: 'm1',
    step: 1,
    title: 'Python Data Structures & NumPy Workflows',
    skill: 'Python',
    status: 'Completed',
    tasksSummary: '4 / 4 tasks completed',
  },
  {
    id: 'm2',
    step: 2,
    title: 'Relational Querying & Analytical SQL',
    skill: 'SQL',
    status: 'Completed',
    tasksSummary: '3 / 3 tasks completed',
  },
  {
    id: 'm3',
    step: 3,
    title: 'Exploratory Data Analysis & Hypothesis Testing',
    skill: 'Data Analysis & Statistics',
    status: 'In Progress',
    tasksSummary: '2 / 5 tasks completed',
  },
  {
    id: 'm4',
    step: 4,
    title: 'Supervised Learning & Model Evaluation',
    skill: 'Machine Learning',
    status: 'Upcoming',
    tasksSummary: '0 / 6 tasks completed',
  },
]

export const DEMO_RECENT_ACTIVITY = [
  {
    id: 'act-1',
    type: 'assessment',
    title: 'Completed Data Analysis Skill Assessment',
    detail: 'Scored 54% — classified as Beginner / Developing',
    timestamp: 'Yesterday, 6:40 PM',
  },
  {
    id: 'act-2',
    type: 'milestone',
    title: 'Completed Milestone 2: Analytical SQL',
    detail: 'All 3 learning tasks verified and logged',
    timestamp: '2 days ago',
  },
  {
    id: 'act-3',
    type: 'project',
    title: 'Started Project: Customer Churn EDA Notebook',
    detail: 'Building evidence for Data Analysis & Python',
    timestamp: '4 days ago',
  },
]

export const DEMO_ACTIVE_PROJECTS_COUNT = 2

/**
 * Deterministic career readiness computation from verified skill scores only.
 * Unassessed skills contribute 0 toward verified readiness (self-reports are excluded).
 */
export function computeDashboardSummary(skills, milestones, activeProjectsCount) {
  const assessedSkills = skills.filter((skill) => skill.state !== SKILL_STATES.NOT_ASSESSED)
  const totalTarget = skills.reduce((sum, skill) => sum + skill.targetScore, 0)
  const totalVerifiedCapped = skills.reduce((sum, skill) => {
    if (skill.verifiedScore === null) return sum
    return sum + Math.min(skill.verifiedScore, skill.targetScore)
  }, 0)

  const readinessPercent = totalTarget > 0 ? Math.round((totalVerifiedCapped / totalTarget) * 100) : 0
  const completedMilestones = milestones.filter((m) => m.status === 'Completed').length

  return {
    readinessPercent,
    assessedCount: assessedSkills.length,
    totalSkillsCount: skills.length,
    completedMilestones,
    totalMilestones: milestones.length,
    activeProjectsCount,
  }
}
