import { buildPortfolioView } from './projectsData.js'
import { buildPersonalizedRoadmap } from './roadmapEngine.js'
import { SKILL_STATES } from './skillStates.js'

export const ACTIVITY_FILTERS = ['All Activity', 'Assessments', 'Learning', 'Projects']

function parseTargetBenchmark(targetCareer) {
  const label = targetCareer?.targetReadinessLabel || ''
  const match = label.match(/(\d+)%/)
  return match ? Number(match[1]) : 80
}

function buildNextBestAction({
  gapAnalysis,
  roadmap,
  portfolio,
  assessmentHistory,
}) {
  const hasUnassessedCritical = gapAnalysis.skills.some(
    (s) =>
      s.state === SKILL_STATES.NOT_ASSESSED &&
      (s.skill === 'Statistics' || s.skill === 'Machine Learning'),
  )

  if (hasUnassessedCritical && assessmentHistory.length === 0) {
    return {
      title: 'Validate Critical Unassessed Skills',
      description:
        'Core skills like Statistics and Machine Learning are currently unassessed. Take the diagnostic to establish verified evidence.',
      ctaLabel: 'Take Assessment',
      route: '/assessments',
      priorityTag: 'Step 1 · Assessment Evidence',
    }
  }

  if (gapAnalysis.priorityGaps.length > 0 && roadmap.nextRecommended) {
    return {
      title: `Close Priority Skill Gap: ${gapAnalysis.priorityGaps[0].skill}`,
      description: `Continue "${roadmap.nextRecommended.task.title}" inside ${roadmap.nextRecommended.milestoneTitle} to close your top gap.`,
      ctaLabel: 'Continue Learning',
      route: '/roadmap',
      priorityTag: 'Step 2 · Roadmap Priority',
    }
  }

  if (roadmap.nextRecommended) {
    return {
      title: `Continue Roadmap: ${roadmap.nextRecommended.task.title}`,
      description: `Complete the next incomplete task in ${roadmap.nextRecommended.milestoneTitle}.`,
      ctaLabel: 'Continue Learning',
      route: '/roadmap',
      priorityTag: 'Step 3 · Active Learning',
    }
  }

  if (portfolio.myProjects.length === 0) {
    return {
      title: 'Start Your First Portfolio Project',
      description:
        'Apply your skills in a guided real-world project to build tangible portfolio proof.',
      ctaLabel: 'Explore Projects',
      route: '/projects',
      priorityTag: 'Step 4 · Portfolio Proof',
    }
  }

  if (portfolio.stats.inProgressCount > 0) {
    const activeProject = portfolio.inProgressProjects[0]
    return {
      title: `Finish Active Project: ${activeProject.title}`,
      description:
        'Complete your in-progress project and attach your repository or demo link as portfolio proof.',
      ctaLabel: 'Open Projects',
      route: '/projects',
      priorityTag: 'Step 5 · Active Project',
    }
  }

  return {
    title: 'Explore Next Career Track or Advanced Skills',
    description:
      'You have completed your current roadmap tasks and active projects. Explore adjacent career roles or retake assessments.',
    ctaLabel: 'Explore Careers',
    route: '/careers',
    priorityTag: 'Step 6 · Growth Expansion',
  }
}

/**
 * Deterministic Progress Tracking aggregator reading strictly from existing
 * CareerContext, Skill Gap Engine, Learning Roadmap, and Projects & Portfolio state.
 */
export function buildProgressReport({
  targetCareer,
  latestAssessmentResult = null,
  assessmentHistory = [],
  completedTaskMap = {},
  careerProjectState = { trackedProjects: [], customProjects: [] },
}) {
  const roadmap = buildPersonalizedRoadmap(
    targetCareer,
    latestAssessmentResult,
    completedTaskMap,
  )
  const { gapAnalysis } = roadmap
  const portfolio = buildPortfolioView(targetCareer, careerProjectState)

  // Map completed roadmap tasks and completed projects by related skill for clear evidence attribution
  const completedTasksBySkill = new Map()
  for (const stage of roadmap.stages) {
    for (const milestone of stage.milestones) {
      const doneCount = milestone.completedTasks
      if (doneCount > 0) {
        completedTasksBySkill.set(
          milestone.relatedSkill,
          (completedTasksBySkill.get(milestone.relatedSkill) || 0) + doneCount,
        )
      }
    }
  }

  const completedProjectsBySkill = new Map()
  for (const project of portfolio.completedProjects) {
    for (const skill of project.skills || []) {
      completedProjectsBySkill.set(skill, (completedProjectsBySkill.get(skill) || 0) + 1)
    }
  }

  const skillDevelopment = gapAnalysis.skills.map((skillItem) => ({
    ...skillItem,
    chartScore: skillItem.currentScore ?? 0,
    learningTasksCompleted: completedTasksBySkill.get(skillItem.skill) || 0,
    completedProjectsCount: completedProjectsBySkill.get(skillItem.skill) || 0,
  }))

  // Career Readiness Trend — real snapshots only; never fabricate history
  const targetBenchmark = parseTargetBenchmark(targetCareer)
  const careerSnapshots = assessmentHistory.filter(
    (entry) => !entry.careerId || entry.careerId === targetCareer.id,
  )
  const hasTrendHistory = careerSnapshots.length >= 2
  const currentReadiness = gapAnalysis.summary.overallReadiness
  const previousSnapshot = hasTrendHistory
    ? careerSnapshots[careerSnapshots.length - 2]
    : null
  const readinessDelta = previousSnapshot
    ? currentReadiness - previousSnapshot.readinessPercent
    : null

  // Real Activity Timeline (strictly real stored timestamps)
  const events = []

  for (const entry of assessmentHistory) {
    if (!entry.completedAt) continue
    const summarySkills = (entry.skillBreakdown || [])
      .map((s) => `${s.skill}: ${s.percentage}%`)
      .join(' · ')
    events.push({
      id: entry.id || `assess-${entry.completedAt}`,
      category: 'Assessments',
      title: `Completed Skill Diagnostic (${entry.overallPercent}%)`,
      detail: summarySkills || `${entry.correctCount}/${entry.totalQuestions} questions correct`,
      timestamp: entry.completedAt,
    })
  }

  for (const stage of roadmap.stages) {
    for (const milestone of stage.milestones) {
      const completedTimestamps = []
      for (const task of milestone.tasks) {
        const ts = completedTaskMap[task.id]
        if (ts) {
          completedTimestamps.push(ts)
          events.push({
            id: `task-${task.id}`,
            category: 'Learning',
            title: `Completed Task: ${task.title}`,
            detail: `${milestone.title} (${milestone.relatedSkill})`,
            timestamp: ts,
          })
        }
      }
      if (milestone.isCompleted && completedTimestamps.length > 0) {
        const latestMilestoneTs = [...completedTimestamps].sort().pop()
        events.push({
          id: `milestone-${milestone.id}`,
          category: 'Learning',
          title: `Completed Milestone: ${milestone.title}`,
          detail: `All ${milestone.totalTasks} tasks finished`,
          timestamp: latestMilestoneTs,
        })
      }
    }
  }

  for (const project of portfolio.myProjects) {
    if (project.startedAt) {
      events.push({
        id: `proj-start-${project.id}`,
        category: 'Projects',
        title: `Started Project: ${project.title}`,
        detail: `${project.origin} · ${project.difficulty}`,
        timestamp: project.startedAt,
      })
    }
    if (project.status === 'Completed' && project.completedAt) {
      events.push({
        id: `proj-done-${project.id}`,
        category: 'Projects',
        title: `Completed Project: ${project.title}`,
        detail: 'Portfolio Proof (Student Submitted)',
        timestamp: project.completedAt,
      })
    }
  }

  const activityTimeline = events.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  )

  const lastUpdatedAt = activityTimeline.length > 0 ? activityTimeline[0].timestamp : null

  // Dynamic Achievements — earned strictly from real user actions
  const hasLiveProficientSkill = Boolean(
    latestAssessmentResult?.skillBreakdown?.some((s) => s.skillState === SKILL_STATES.PROFICIENT),
  ) || assessmentHistory.some((entry) =>
    (entry.skillBreakdown || []).some((s) => s.skillState === SKILL_STATES.PROFICIENT),
  )

  const achievements = [
    {
      id: 'ach-first-assessment',
      title: 'First Assessment Completed',
      description: 'Complete your first diagnostic assessment to establish verified skill evidence.',
      unlocked: assessmentHistory.length >= 1,
      progressLabel: assessmentHistory.length >= 1 ? 'Earned' : '0 / 1 diagnostic',
    },
    {
      id: 'ach-first-proficient',
      title: 'First Proficient Skill',
      description: 'Score 75%+ on any skill in a completed assessment.',
      unlocked: hasLiveProficientSkill,
      progressLabel: hasLiveProficientSkill ? 'Earned' : 'Score 75%+ in an assessment',
    },
    {
      id: 'ach-first-milestone',
      title: 'First Learning Milestone',
      description: 'Complete every task inside any Learning Roadmap milestone.',
      unlocked: roadmap.summary.completedMilestones >= 1,
      progressLabel: `${Math.min(roadmap.summary.completedMilestones, 1)} / 1 milestone`,
    },
    {
      id: 'ach-five-tasks',
      title: '5 Learning Tasks Completed',
      description: 'Stay consistent by finishing at least 5 roadmap learning tasks.',
      unlocked: roadmap.summary.completedTasks >= 5,
      progressLabel: `${Math.min(roadmap.summary.completedTasks, 5)} / 5 tasks`,
    },
    {
      id: 'ach-first-project-started',
      title: 'First Project Started',
      description: 'Begin building real-world proof in Projects & Portfolio.',
      unlocked: portfolio.myProjects.length >= 1,
      progressLabel: `${Math.min(portfolio.myProjects.length, 1)} / 1 started`,
    },
    {
      id: 'ach-first-project-done',
      title: 'First Portfolio Project Completed',
      description: 'Mark a project Completed to add Student Submitted portfolio proof.',
      unlocked: portfolio.stats.completedCount >= 1,
      progressLabel: `${Math.min(portfolio.stats.completedCount, 1)} / 1 completed`,
    },
  ]

  const earnedAchievementsCount = achievements.filter((a) => a.unlocked).length

  return {
    summary: {
      careerReadiness: currentReadiness,
      targetBenchmark,
      skillsAssessed: gapAnalysis.summary.assessedCount,
      totalSkills: gapAnalysis.summary.totalSkills,
      skillsProficient: gapAnalysis.summary.strengthsCount,
      learningTasksCompleted: roadmap.summary.completedTasks,
      totalLearningTasks: roadmap.summary.totalTasks,
      projectsCompleted: portfolio.stats.completedCount,
      hasLiveAssessment: gapAnalysis.summary.hasLiveAssessment,
      usesSampleBaseline: gapAnalysis.summary.usesSampleData,
      lastUpdatedAt,
    },
    readinessTrend: {
      currentReadiness,
      targetBenchmark,
      hasTrendHistory,
      previousReadiness: previousSnapshot ? previousSnapshot.readinessPercent : null,
      readinessDelta,
      snapshots: careerSnapshots.map((s, idx) => ({
        label: `Attempt ${idx + 1}`,
        readiness: s.readinessPercent,
        assessmentScore: s.overallPercent,
      })),
    },
    skillDevelopment,
    learningActivity: {
      totalTasks: roadmap.summary.totalTasks,
      completedTasks: roadmap.summary.completedTasks,
      remainingTasks: roadmap.summary.totalTasks - roadmap.summary.completedTasks,
      completionPercent: roadmap.summary.overallPercent,
      completedMilestones: roadmap.summary.completedMilestones,
      totalMilestones: roadmap.summary.totalMilestones,
      totalDurationLabel: roadmap.summary.totalDurationLabel,
      remainingDurationLabel: roadmap.summary.remainingDurationLabel,
      milestones: roadmap.stages.flatMap((stage) =>
        stage.milestones.map((m) => ({
          id: m.id,
          title: m.title,
          relatedSkill: m.relatedSkill,
          completedTasks: m.completedTasks,
          totalTasks: m.totalTasks,
          progressPercent: m.progressPercent,
          isCompleted: m.isCompleted,
          isLocked: m.isLocked,
        })),
      ),
    },
    projectGrowth: {
      startedCount: portfolio.myProjects.length,
      completedCount: portfolio.stats.completedCount,
      inProgressCount: portfolio.stats.inProgressCount,
      completedProjects: portfolio.completedProjects,
    },
    activityTimeline,
    achievements,
    earnedAchievementsCount,
    nextBestAction: buildNextBestAction({
      gapAnalysis,
      roadmap,
      portfolio,
      assessmentHistory,
    }),
  }
}
