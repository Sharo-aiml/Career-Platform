import { computeSkillGapAnalysis } from './skillGapEngine.js'
import { SKILL_STATES } from './skillStates.js'

const AI_ML_STAGE_BLUEPRINTS = [
  {
    stageNumber: 1,
    stageTitle: 'STAGE 1 — Foundations',
    stageSummary: 'Lock in statistical thinking, probability, and clean data handling.',
    milestones: [
      {
        id: 'ai-m1-stats-foundations',
        title: 'Statistics & Probability Fundamentals',
        relatedSkill: 'Statistics',
        difficulty: 'Beginner',
        objective:
          'Build intuition for distributions, outliers, independent probability, and hypothesis testing.',
        tasks: [
          {
            id: 'ai-m1-t1',
            title: 'Master Descriptive Statistics & Skewness',
            description:
              'Compare mean, median, variance, and IQR on skewed datasets to pick outlier-resistant summaries.',
            estimatedMinutes: 45,
            resourceLabel: 'Khan Academy — Summarizing Quantitative Data',
            resourceUrl:
              'https://www.khanacademy.org/math/statistics-probability/summarizing-quantitative-data',
          },
          {
            id: 'ai-m1-t2',
            title: 'Practice Probability Rules & Conditional Events',
            description:
              'Work through independent vs. conditional probability problems and Bayes intuition.',
            estimatedMinutes: 60,
            resourceLabel: 'Khan Academy — Probability',
            resourceUrl: 'https://www.khanacademy.org/math/statistics-probability/probability-library',
          },
          {
            id: 'ai-m1-t3',
            title: 'Apply Hypothesis Testing & Confidence Intervals',
            description:
              'Interpret p-values, sample size effects on confidence width, and correlation vs. causation.',
            estimatedMinutes: 60,
          },
        ],
      },
      {
        id: 'ai-m2-data-handling',
        title: 'Data Handling & Analytical Querying',
        relatedSkill: 'Data Analysis',
        difficulty: 'Beginner',
        objective:
          'Clean messy tables, inspect missing values, and prepare structured datasets for modeling.',
        tasks: [
          {
            id: 'ai-m2-t1',
            title: 'Clean Missing Values & Type Anomalies in Pandas',
            description:
              'Audit null patterns, duplicate records, and category encoding in an exploratory notebook.',
            estimatedMinutes: 50,
            resourceLabel: 'Pandas User Guide — 10 Minutes to Pandas',
            resourceUrl: 'https://pandas.pydata.org/docs/user_guide/10min.html',
          },
          {
            id: 'ai-m2-t2',
            title: 'Build Exploratory Cohort & Funnel Summaries',
            description:
              'Compute group-by aggregations, quantiles, and feature correlations before modeling.',
            estimatedMinutes: 60,
          },
          {
            id: 'ai-m2-t3',
            title: 'Extract Training Features with Analytical SQL',
            description:
              'Write CTEs and window functions to aggregate user history without data leakage.',
            estimatedMinutes: 45,
            resourceLabel: 'PostgreSQL Tutorial — Window Functions',
            resourceUrl: 'https://www.postgresql.org/docs/current/tutorial-window.html',
          },
        ],
      },
    ],
  },
  {
    stageNumber: 2,
    stageTitle: 'STAGE 2 — Machine Learning Core',
    stageSummary: 'Understand supervised algorithms, generalization, and rigorous validation.',
    milestones: [
      {
        id: 'ai-m3-supervised-ml',
        title: 'Supervised Learning: Regression & Classification',
        relatedSkill: 'Machine Learning',
        difficulty: 'Intermediate',
        objective:
          'Select, train, and compare regression and classification algorithms without leakage.',
        tasks: [
          {
            id: 'ai-m3-t1',
            title: 'Design Leakage-Free Train / Validation / Test Splits',
            description:
              'Practice fitting scalers and encoders exclusively on training folds before transforming test data.',
            estimatedMinutes: 45,
            resourceLabel: 'Scikit-Learn — Common Pitfalls & Leakage',
            resourceUrl: 'https://scikit-learn.org/stable/common_pitfalls.html',
          },
          {
            id: 'ai-m3-t2',
            title: 'Compare Linear, Logistic & Tree-Based Models',
            description:
              'Train baseline linear models alongside decision trees and inspect bias vs. variance behavior.',
            estimatedMinutes: 75,
            resourceLabel: 'Scikit-Learn — Supervised Learning',
            resourceUrl: 'https://scikit-learn.org/stable/supervised_learning.html',
          },
          {
            id: 'ai-m3-t3',
            title: 'Apply L1/L2 Regularization & Feature Scaling',
            description:
              'Observe how Ridge regularization shrinks weights and reduces overfitting on noisy features.',
            estimatedMinutes: 50,
          },
        ],
      },
      {
        id: 'ai-m4-model-evaluation',
        title: 'Model Evaluation & Validation Strategy',
        relatedSkill: 'Model Evaluation',
        difficulty: 'Intermediate',
        objective:
          'Evaluate models with cross-validation and imbalance-aware metrics rather than raw accuracy.',
        tasks: [
          {
            id: 'ai-m4-t1',
            title: 'Implement Stratified K-Fold Cross-Validation',
            description:
              'Measure mean and variance across folds to verify stability instead of a single lucky split.',
            estimatedMinutes: 45,
            resourceLabel: 'Scikit-Learn — Cross-Validation',
            resourceUrl: 'https://scikit-learn.org/stable/modules/cross_validation.html',
          },
          {
            id: 'ai-m4-t2',
            title: 'Evaluate Imbalanced Classifiers with Precision, Recall & PR-AUC',
            description:
              'Analyze confusion matrices and threshold trade-offs when positive cases are rare (<5%).',
            estimatedMinutes: 60,
          },
          {
            id: 'ai-m4-t3',
            title: 'Conduct Structured Error Analysis on Worst Predictions',
            description:
              'Inspect high-error validation examples to uncover missing features or label issues.',
            estimatedMinutes: 45,
          },
        ],
      },
    ],
  },
  {
    stageNumber: 3,
    stageTitle: 'STAGE 3 — Practical Implementation',
    stageSummary: 'Translate ML theory into clean, reproducible Python pipelines.',
    milestones: [
      {
        id: 'ai-m5-python-pipelines',
        title: 'Python ML Libraries & Preprocessing Pipelines',
        relatedSkill: 'Python',
        difficulty: 'Intermediate',
        objective:
          'Package data preprocessing and estimators into modular, testable scikit-learn pipelines.',
        tasks: [
          {
            id: 'ai-m5-t1',
            title: 'Build a ColumnTransformer for Numeric & Categorical Features',
            description:
              'Combine imputation, scaling, and one-hot encoding inside one reproducible pipeline object.',
            estimatedMinutes: 60,
            resourceLabel: 'Scikit-Learn — Pipelines & Composite Estimators',
            resourceUrl: 'https://scikit-learn.org/stable/modules/compose.html',
          },
          {
            id: 'ai-m5-t2',
            title: 'Write Modular Feature Helpers with Unit Tests',
            description:
              'Refactor notebook transformations into tested Python functions using pytest.',
            estimatedMinutes: 60,
            resourceLabel: 'Python Official Tutorial',
            resourceUrl: 'https://docs.python.org/3/tutorial/',
          },
          {
            id: 'ai-m5-t3',
            title: 'Profile Vectorized NumPy Operations vs. Python Loops',
            description:
              'Speed up preprocessing steps and avoid unintended row-by-row DataFrame bottlenecks.',
            estimatedMinutes: 45,
          },
        ],
      },
      {
        id: 'ai-m6-train-tune',
        title: 'Train, Tune & Benchmark an End-to-End Model',
        relatedSkill: 'Machine Learning',
        difficulty: 'Intermediate',
        objective:
          'Compare a simple baseline against a tuned model and track validation gains cleanly.',
        tasks: [
          {
            id: 'ai-m6-t1',
            title: 'Establish a Reproducible Dummy & Linear Baseline',
            description:
              'Record baseline cross-validated metrics before trying more complex ensembles.',
            estimatedMinutes: 45,
          },
          {
            id: 'ai-m6-t2',
            title: 'Run Systematic Hyperparameter Search',
            description:
              'Tune tree depth, learning rate, and regularization using cross-validated grid/random search.',
            estimatedMinutes: 75,
          },
          {
            id: 'ai-m6-t3',
            title: 'Verify Generalization on Held-Out Test Split Once',
            description:
              'Run final evaluation on the untouched test set and log exact metric comparisons.',
            estimatedMinutes: 45,
          },
        ],
      },
    ],
  },
  {
    stageNumber: 4,
    stageTitle: 'STAGE 4 — Portfolio & Career Readiness',
    stageSummary: 'Turn verified skills into portfolio proof and interview-ready explanations.',
    unlockRule: 'requires_one_prior_milestone',
    milestones: [
      {
        id: 'ai-m7-portfolio-project',
        title: 'Build & Document a Portfolio ML Project',
        relatedSkill: 'Machine Learning',
        difficulty: 'Advanced',
        objective:
          'Ship one end-to-end applied ML project with clear evaluation evidence and clean documentation.',
        tasks: [
          {
            id: 'ai-m7-t1',
            title: 'Scope Problem Statement & Success Metric',
            description:
              'Define the real decision your model informs and pick primary + guardrail evaluation metrics.',
            estimatedMinutes: 60,
          },
          {
            id: 'ai-m7-t2',
            title: 'Ship Complete Training + Inference Script',
            description:
              'Organize data loading, pipeline training, and prediction script in a clean project structure.',
            estimatedMinutes: 120,
          },
          {
            id: 'ai-m7-t3',
            title: 'Document Results, Limitations & Error Slices',
            description:
              'Write a concise README showing baseline vs. final metrics, failure modes, and next improvements.',
            estimatedMinutes: 60,
          },
        ],
      },
      {
        id: 'ai-m8-interview-readiness',
        title: 'Project Storytelling & Diagnostic Verification',
        relatedSkill: 'Model Evaluation',
        difficulty: 'Advanced',
        objective:
          'Explain technical trade-offs clearly in interviews and verify readiness through assessment.',
        tasks: [
          {
            id: 'ai-m8-t1',
            title: 'Draft a 3-Minute Project Architecture Walkthrough',
            description:
              'Summarize problem framing, feature choices, validation setup, and measurable impact concisely.',
            estimatedMinutes: 45,
          },
          {
            id: 'ai-m8-t2',
            title: 'Rehearse Trade-Off & Leakage Q&A Scenarios',
            description:
              'Practice answering why you chose specific metrics, regularization, and split strategies.',
            estimatedMinutes: 45,
          },
          {
            id: 'ai-m8-t3',
            title: 'Retake Diagnostic to Confirm Target Proficiency',
            description:
              'Verify your Statistics and Machine Learning readiness in Skill Assessments.',
            estimatedMinutes: 30,
          },
        ],
      },
    ],
  },
]

function buildGenericCareerBlueprint(targetCareer, gapBySkill) {
  const skills = targetCareer.coreSkills || []
  const sortedSkills = [...skills].sort((a, b) => {
    const gapA = gapBySkill.get(a)?.gapPoints ?? 75
    const gapB = gapBySkill.get(b)?.gapPoints ?? 75
    return gapB - gapA
  })

  const foundationSkills = sortedSkills.slice(0, 2)
  const coreSkills = sortedSkills.slice(2, 4)
  const appliedSkills = sortedSkills.slice(4)

  const makeMilestone = (idx, skillName, difficulty, stagePrefix) => ({
    id: `${targetCareer.id}-${stagePrefix}-${idx}-${skillName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    title: `${skillName} Foundations & Practice`,
    relatedSkill: skillName,
    difficulty,
    objective: `Build verified capability in ${skillName} aligned with ${targetCareer.title} benchmarks.`,
    tasks: [
      {
        id: `${targetCareer.id}-${stagePrefix}-${idx}-t1`,
        title: `Study Core ${skillName} Concepts`,
        description: `Review core principles, mental models, and common patterns for ${skillName}.`,
        estimatedMinutes: 60,
      },
      {
        id: `${targetCareer.id}-${stagePrefix}-${idx}-t2`,
        title: `Complete Hands-On ${skillName} Exercise`,
        description: `Apply ${skillName} in a focused mini-exercise using ${targetCareer.tools.slice(0, 2).join(' and ')}.`,
        estimatedMinutes: 75,
      },
      {
        id: `${targetCareer.id}-${stagePrefix}-${idx}-t3`,
        title: `Self-Check & Document Key Takeaways`,
        description: `Summarize common pitfalls and patterns you practiced for ${skillName}.`,
        estimatedMinutes: 40,
      },
    ],
  })

  const stages = [
    {
      stageNumber: 1,
      stageTitle: 'STAGE 1 — Priority Foundations',
      stageSummary: `Close top skill gaps required for ${targetCareer.title}.`,
      milestones: foundationSkills.map((skill, idx) =>
        makeMilestone(idx + 1, skill, 'Beginner', 's1'),
      ),
    },
  ]

  if (coreSkills.length > 0) {
    stages.push({
      stageNumber: 2,
      stageTitle: 'STAGE 2 — Core Role Capabilities',
      stageSummary: `Strengthen day-to-day workflows for ${targetCareer.title}.`,
      milestones: coreSkills.map((skill, idx) =>
        makeMilestone(idx + 1, skill, 'Intermediate', 's2'),
      ),
    })
  }

  stages.push({
    stageNumber: stages.length + 1,
    stageTitle: `STAGE ${stages.length + 1} — Portfolio & Career Readiness`,
    stageSummary: `Demonstrate ${targetCareer.title} skills with applied portfolio work.`,
    unlockRule: 'requires_one_prior_milestone',
    milestones: [
      ...(appliedSkills.length > 0
        ? [makeMilestone(1, appliedSkills[0], 'Intermediate', 's3')]
        : []),
      {
        id: `${targetCareer.id}-portfolio-capstone`,
        title: `${targetCareer.title} Portfolio Case Study`,
        relatedSkill: sortedSkills[0] || targetCareer.title,
        difficulty: 'Advanced',
        objective: `Build and document a portfolio project demonstrating ${targetCareer.title} readiness.`,
        tasks: [
          {
            id: `${targetCareer.id}-cap-t1`,
            title: 'Scope & Design Portfolio Deliverable',
            description:
              targetCareer.exampleProjects?.[0] ||
              `Build a realistic portfolio artifact for ${targetCareer.title}.`,
            estimatedMinutes: 90,
          },
          {
            id: `${targetCareer.id}-cap-t2`,
            title: 'Implement & Test Core Workflow',
            description: `Use ${targetCareer.tools.slice(0, 3).join(', ')} to deliver a working solution.`,
            estimatedMinutes: 120,
          },
          {
            id: `${targetCareer.id}-cap-t3`,
            title: 'Write Case Study & Interview Walkthrough',
            description: 'Document design trade-offs, outcomes, and lessons learned clearly.',
            estimatedMinutes: 45,
          },
        ],
      },
    ],
  })

  return stages
}

function formatDurationMinutes(totalMinutes) {
  if (totalMinutes <= 0) return '0 min'
  const hours = Math.floor(totalMinutes / 60)
  const mins = totalMinutes % 60
  if (hours === 0) return `${mins} min`
  if (mins === 0) return `${hours} hr${hours === 1 ? '' : 's'}`
  return `${hours}h ${mins}m`
}

function buildPriorityMeta(skillGap) {
  if (!skillGap) {
    return {
      priorityRank: 2,
      priorityLabel: 'Core Track',
      priorityReason: 'Part of the core role learning sequence.',
      skillState: SKILL_STATES.NOT_ASSESSED,
      gapPoints: null,
    }
  }

  if (skillGap.state === SKILL_STATES.NOT_ASSESSED) {
    return {
      priorityRank: 4,
      priorityLabel: 'Unassessed Critical Skill',
      priorityReason: `Currently Not Assessed (Target ${skillGap.targetScore}%). Building foundations & assessing will verify your baseline.`,
      skillState: skillGap.state,
      gapPoints: skillGap.gapPoints,
    }
  }

  if (skillGap.severity === 'High') {
    return {
      priorityRank: 3,
      priorityLabel: `High Gap (${skillGap.gapPoints} pts)`,
      priorityReason: `Verified at ${skillGap.currentScore}% vs. ${skillGap.targetScore}% target.`,
      skillState: skillGap.state,
      gapPoints: skillGap.gapPoints,
    }
  }

  if (skillGap.severity === 'Medium' || skillGap.severity === 'Low') {
    return {
      priorityRank: 2,
      priorityLabel: `${skillGap.severity} Gap (${skillGap.gapPoints} pts)`,
      priorityReason: `Verified at ${skillGap.currentScore}% vs. ${skillGap.targetScore}% target — targeted practice closes the remaining gap.`,
      skillState: skillGap.state,
      gapPoints: skillGap.gapPoints,
    }
  }

  return {
    priorityRank: 1,
    priorityLabel: 'Target Met — Reinforce',
    priorityReason: `Verified at ${skillGap.currentScore}% (meets ${skillGap.targetScore}% target). Focus on applied project execution.`,
    skillState: skillGap.state,
    gapPoints: 0,
  }
}

/**
 * Generates a personalized, deterministic Learning Roadmap driven by the student's
 * target career, verified assessment results, skill gaps, and persisted task completion.
 */
export function buildPersonalizedRoadmap(
  targetCareer,
  latestAssessmentResult = null,
  completedTaskMap = {},
) {
  const gapAnalysis = computeSkillGapAnalysis(targetCareer, latestAssessmentResult)
  const gapBySkill = new Map(gapAnalysis.skills.map((item) => [item.skill, item]))

  const rawStages =
    !targetCareer || targetCareer.id === 'ai-ml-engineer'
      ? AI_ML_STAGE_BLUEPRINTS
      : buildGenericCareerBlueprint(targetCareer, gapBySkill)

  let priorNonLockedCompletedCount = 0

  // First pass: enrich milestones and compute task completion for non-locked stages
  const stagesWithStats = rawStages.map((stage) => {
    const isUnlockGated = stage.unlockRule === 'requires_one_prior_milestone'

    const milestones = stage.milestones.map((milestone) => {
      const skillGap = gapBySkill.get(milestone.relatedSkill)
      const priorityMeta = buildPriorityMeta(skillGap)

      const tasks = milestone.tasks.map((task) => ({
        ...task,
        completed: Boolean(completedTaskMap[task.id]),
        durationLabel: formatDurationMinutes(task.estimatedMinutes),
      }))

      const totalTasks = tasks.length
      const completedTasks = tasks.filter((t) => t.completed).length
      const progressPercent =
        totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
      const isCompleted = totalTasks > 0 && completedTasks === totalTasks
      const totalMinutes = tasks.reduce((sum, t) => sum + t.estimatedMinutes, 0)
      const remainingMinutes = tasks
        .filter((t) => !t.completed)
        .reduce((sum, t) => sum + t.estimatedMinutes, 0)

      if (!isUnlockGated && isCompleted) {
        priorNonLockedCompletedCount += 1
      }

      return {
        ...milestone,
        ...priorityMeta,
        tasks,
        totalTasks,
        completedTasks,
        progressPercent,
        isCompleted,
        totalMinutes,
        remainingMinutes,
        estimatedTimeLabel: formatDurationMinutes(totalMinutes),
      }
    })

    // Prioritize milestones inside Stage 1-3 so unassessed & highest-gap skills appear first
    const orderedMilestones = isUnlockGated
      ? milestones
      : [...milestones].sort((a, b) => b.priorityRank - a.priorityRank)

    return {
      ...stage,
      isUnlockGated,
      milestones: orderedMilestones,
    }
  })

  // Second pass: apply lock state to gated Stage 4 until >= 1 prior milestone is completed
  const stages = stagesWithStats.map((stage) => ({
    ...stage,
    milestones: stage.milestones.map((milestone) => {
      const isLocked = stage.isUnlockGated && priorNonLockedCompletedCount === 0 && !milestone.isCompleted
      const availabilityStatus = milestone.isCompleted
        ? 'Completed'
        : isLocked
          ? 'Locked'
          : 'Available'

      return {
        ...milestone,
        isLocked,
        availabilityStatus,
      }
    }),
  }))

  const allMilestones = stages.flatMap((stage) => stage.milestones)
  const totalMilestones = allMilestones.length
  const completedMilestones = allMilestones.filter((m) => m.isCompleted).length
  const totalTasks = allMilestones.reduce((sum, m) => sum + m.totalTasks, 0)
  const completedTasks = allMilestones.reduce((sum, m) => sum + m.completedTasks, 0)
  const overallPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
  const totalMinutes = allMilestones.reduce((sum, m) => sum + m.totalMinutes, 0)
  const remainingMinutes = allMilestones.reduce((sum, m) => sum + m.remainingMinutes, 0)

  // Next recommended task: first incomplete task inside an Available (unlocked) milestone,
  // prioritized by stage order & gap severity.
  let nextRecommended = null
  for (const stage of stages) {
    for (const milestone of stage.milestones) {
      if (milestone.isLocked || milestone.isCompleted) continue
      const nextTask = milestone.tasks.find((t) => !t.completed)
      if (nextTask) {
        nextRecommended = {
          stageTitle: stage.stageTitle,
          milestoneId: milestone.id,
          milestoneTitle: milestone.title,
          relatedSkill: milestone.relatedSkill,
          priorityLabel: milestone.priorityLabel,
          task: nextTask,
        }
        break
      }
    }
    if (nextRecommended) break
  }

  return {
    stages,
    gapAnalysis,
    nextRecommended,
    summary: {
      totalMilestones,
      completedMilestones,
      totalTasks,
      completedTasks,
      overallPercent,
      totalDurationLabel: formatDurationMinutes(totalMinutes),
      remainingDurationLabel: formatDurationMinutes(remainingMinutes),
      hasLiveAssessment: gapAnalysis.summary.hasLiveAssessment,
      usesSampleData: gapAnalysis.summary.usesSampleData,
    },
  }
}
