export const PROJECT_FILTERS = [
  'All Projects',
  'Recommended',
  'In Progress',
  'Completed',
]

export const PROJECT_STATUSES = {
  NOT_STARTED: 'Not Started',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
}

export const AI_ML_RECOMMENDED_PROJECTS = [
  {
    id: 'proj-student-performance',
    title: 'Student Performance Prediction',
    category: 'Machine Learning',
    difficulty: 'Beginner',
    estimatedDuration: '4–6 hrs',
    skills: ['Python', 'Pandas', 'Data Analysis', 'Regression'],
    overview:
      'Build an end-to-end regression workflow to predict student exam scores from study habits and attendance features.',
    problemStatement:
      'Educators often identify struggling students too late in the semester. Using historical academic and engagement features, build a transparent baseline model that estimates final performance early.',
    goal: 'Predict student performance using a dataset',
    milestones: [
      'Load and audit the dataset for missing values, distributions, and outliers.',
      'Split data cleanly into training and test sets before encoding or scaling.',
      'Train a linear regression baseline and a tree-based regressor for comparison.',
      'Evaluate MAE and RMSE on the test set and inspect residual errors.',
    ],
    deliverables: ['Clean Jupyter / Python notebook', 'Model evaluation results', 'Clear README'],
    successCriteria: [
      'Zero data leakage between training and test splits.',
      'Baseline metrics (MAE/RMSE) documented alongside feature insights.',
      'Reproducible notebook or script runnable from top to bottom.',
    ],
    origin: 'Recommended',
    isSampleDemo: true,
  },
  {
    id: 'proj-customer-churn',
    title: 'Customer Churn Prediction',
    category: 'Machine Learning',
    difficulty: 'Intermediate',
    estimatedDuration: '6–8 hrs',
    skills: ['Data Preprocessing', 'Classification', 'Model Evaluation'],
    overview:
      'Design a binary classification pipeline that identifies subscription customers at high risk of churning.',
    problemStatement:
      'Retaining existing customers is far more effective than acquiring replacements. Given imbalanced customer usage and billing records, predict churn risk without relying on misleading raw accuracy.',
    goal: 'Predict customers likely to leave a service',
    milestones: [
      'Explore class imbalance and engineer tenure, usage-trend, and support-ticket features.',
      'Build a scikit-learn ColumnTransformer preprocessing pipeline.',
      'Train logistic regression and gradient-boosted/random forest classifiers.',
      'Tune decision threshold using precision, recall, F1, and PR-AUC.',
    ],
    deliverables: [
      'Reusable preprocessing + classification pipeline',
      'Confusion matrix & threshold trade-off summary',
      'Project README with retention recommendations',
    ],
    successCriteria: [
      'Precision/recall and PR-AUC evaluated via stratified cross-validation.',
      'Preprocessing encapsulated in a pipeline to prevent leakage.',
      'Clear explanation of top churn risk drivers.',
    ],
    origin: 'Recommended',
    isSampleDemo: true,
  },
  {
    id: 'proj-eda-portfolio',
    title: 'Exploratory Data Analysis Portfolio',
    category: 'Data Analysis',
    difficulty: 'Beginner',
    estimatedDuration: '3–5 hrs',
    skills: ['Statistics', 'Python', 'Data Visualization'],
    overview:
      'Investigate a real-world public dataset using statistical summaries and clear charts to answer structured questions.',
    problemStatement:
      'Raw tables rarely tell a story on their own. Practice framing sharp analytical questions, testing assumptions statistically, and communicating findings without overclaiming causality.',
    goal: 'Explore a real dataset and communicate insights',
    milestones: [
      'Define 4–5 concrete analytical questions before writing plotting code.',
      'Compute outlier-resistant summary statistics (median, IQR) alongside distributions.',
      'Create clean, labeled visualizations showing key patterns and segments.',
      'Write an executive summary distinguishing observed correlation from causation.',
    ],
    deliverables: [
      'Annotated EDA notebook',
      '3–5 publication-quality charts',
      'Written insights summary',
    ],
    successCriteria: [
      'Every chart answers a specific question with clear axis labels and units.',
      'Data anomalies and limitations are explicitly documented.',
      'Insights avoid unsupported causal claims.',
    ],
    origin: 'Recommended',
    isSampleDemo: true,
  },
  {
    id: 'proj-ml-model-comparison',
    title: 'ML Model Comparison',
    category: 'Machine Learning',
    difficulty: 'Intermediate',
    estimatedDuration: '5–7 hrs',
    skills: ['Machine Learning', 'Statistics', 'Model Evaluation'],
    overview:
      'Benchmark multiple model families on a shared cross-validation protocol and justify your final model choice.',
    problemStatement:
      'Choosing an overly complex model without benchmarking simpler baselines wastes engineering effort and risks overfitting. Build a rigorous comparison harness across model families.',
    goal: 'Compare multiple models and justify the best model',
    milestones: [
      'Establish a dummy baseline and regularized linear baseline under identical k-fold splits.',
      'Train at least two nonlinear models (e.g., Random Forest and Gradient Boosting).',
      'Compare cross-validated mean, standard deviation, and inference latency.',
      'Run error analysis on misclassified slices and justify the selected trade-off.',
    ],
    deliverables: [
      'Cross-validation comparison table',
      'Reproducible benchmarking script/notebook',
      'Written model selection justification memo',
    ],
    successCriteria: [
      'All models evaluated on identical cross-validation folds.',
      'Variance across folds reported alongside mean score.',
      'Final recommendation weighs accuracy, interpretability, and complexity.',
    ],
    origin: 'Recommended',
    isSampleDemo: true,
  },
]

/**
 * Returns recommended projects tailored to the active career target.
 * Preserves the 4 canonical projects for AI/ML Engineer and extends cleanly to other careers.
 */
export function getRecommendedProjectsForCareer(targetCareer) {
  if (!targetCareer || targetCareer.id === 'ai-ml-engineer') {
    return AI_ML_RECOMMENDED_PROJECTS
  }

  const examples = targetCareer.exampleProjects || []
  const skills = targetCareer.coreSkills || []

  return examples.map((exampleTitle, idx) => ({
    id: `proj-${targetCareer.id}-${idx + 1}`,
    title: exampleTitle,
    category: targetCareer.category,
    difficulty: idx === 0 ? 'Beginner' : 'Intermediate',
    estimatedDuration: idx === 0 ? '4–6 hrs' : '6–8 hrs',
    skills: skills.slice(0, 4),
    overview: `Hands-on portfolio build aligned with ${targetCareer.title} workflows and ${targetCareer.tools.slice(0, 3).join(', ')}.`,
    problemStatement: `Demonstrate applied ${targetCareer.title} readiness by solving a realistic workflow problem using ${targetCareer.tools.slice(0, 3).join(', ')}.`,
    goal: exampleTitle,
    milestones: [
      'Define project scope, user/system requirements, and success criteria.',
      `Implement core workflow using ${targetCareer.tools.slice(0, 2).join(' and ')}.`,
      'Validate edge cases, test key behaviors, and refine presentation.',
      'Document architecture, trade-offs, and results in a clean README.',
    ],
    deliverables: ['Working project repository or artifact', 'Validation notes', 'Project README'],
    successCriteria: [
      'Core workflow runs cleanly end-to-end.',
      'Skills applied and key design choices are clearly documented.',
    ],
    origin: 'Recommended',
    isSampleDemo: true,
  }))
}

/**
 * Combines recommended projects, tracked state, and custom projects into a unified view list.
 */
export function buildPortfolioView(targetCareer, careerProjectState) {
  const recommended = getRecommendedProjectsForCareer(targetCareer)
  const trackedById = new Map(
    (careerProjectState.trackedProjects || []).map((item) => [item.id, item]),
  )

  const mergedRecommended = recommended.map((proj) => {
    const tracked = trackedById.get(proj.id)
    if (!tracked) {
      return {
        ...proj,
        status: PROJECT_STATUSES.NOT_STARTED,
        startedAt: null,
        completedAt: null,
        projectUrl: '',
        isTracked: false,
      }
    }
    return {
      ...proj,
      status: tracked.status,
      startedAt: tracked.startedAt,
      completedAt: tracked.completedAt || null,
      projectUrl: tracked.projectUrl || '',
      isTracked: true,
    }
  })

  const customProjects = (careerProjectState.customProjects || []).map((proj) => ({
    ...proj,
    origin: 'Custom',
    isTracked: true,
    isSampleDemo: false,
  }))

  const allProjects = [...customProjects, ...mergedRecommended]
  const myProjects = allProjects.filter((p) => p.isTracked)
  const inProgressProjects = myProjects.filter((p) => p.status === PROJECT_STATUSES.IN_PROGRESS)
  const completedProjects = myProjects.filter((p) => p.status === PROJECT_STATUSES.COMPLETED)

  const totalProjectsCount = allProjects.length
  const completionPercent =
    totalProjectsCount > 0
      ? Math.round((completedProjects.length / totalProjectsCount) * 100)
      : 0

  return {
    allProjects,
    recommendedProjects: mergedRecommended,
    myProjects,
    inProgressProjects,
    completedProjects,
    stats: {
      totalProjects: totalProjectsCount,
      recommendedCount: mergedRecommended.length,
      inProgressCount: inProgressProjects.length,
      completedCount: completedProjects.length,
      completionPercent,
    },
  }
}

/**
 * Starts a recommended project without creating duplicates.
 */
export function startTrackedProject(careerProjectState, projectId, nowIso = new Date().toISOString()) {
  const tracked = careerProjectState.trackedProjects || []
  if (tracked.some((item) => item.id === projectId)) {
    return { nextState: careerProjectState, added: false }
  }

  return {
    added: true,
    nextState: {
      ...careerProjectState,
      trackedProjects: [
        ...tracked,
        {
          id: projectId,
          status: PROJECT_STATUSES.IN_PROGRESS,
          startedAt: nowIso,
          completedAt: null,
          projectUrl: '',
        },
      ],
    },
  }
}

/**
 * Updates status or URL for an existing tracked or custom project.
 */
export function updateProjectRecord(
  careerProjectState,
  projectId,
  updates,
  nowIso = new Date().toISOString(),
) {
  const updateItem = (item) => {
    if (item.id !== projectId) return item
    const nextStatus = updates.status ?? item.status
    const nextCompletedAt =
      nextStatus === PROJECT_STATUSES.COMPLETED
        ? item.completedAt || nowIso
        : nextStatus === PROJECT_STATUSES.IN_PROGRESS
          ? null
          : item.completedAt

    return {
      ...item,
      ...updates,
      status: nextStatus,
      completedAt: nextCompletedAt,
    }
  }

  return {
    trackedProjects: (careerProjectState.trackedProjects || []).map(updateItem),
    customProjects: (careerProjectState.customProjects || []).map(updateItem),
  }
}

/**
 * Validates and appends a custom student project.
 */
export function validateAndCreateCustomProject(formValues, nowIso = new Date().toISOString()) {
  const errors = {}
  const title = (formValues.title || '').trim()
  const description = (formValues.description || '').trim()
  const rawSkills = (formValues.skillsText || '').trim()
  const difficulty = formValues.difficulty || 'Beginner'
  const status =
    formValues.status === PROJECT_STATUSES.COMPLETED
      ? PROJECT_STATUSES.COMPLETED
      : PROJECT_STATUSES.IN_PROGRESS
  const projectUrl = (formValues.projectUrl || '').trim()

  if (!title) {
    errors.title = 'Project title is required.'
  }
  if (!description) {
    errors.description = 'Short description is required.'
  }

  const parsedSkills = rawSkills
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (parsedSkills.length === 0) {
    errors.skillsText = 'Enter at least one skill (comma-separated, e.g. Python, SQL).'
  }

  if (projectUrl) {
    try {
      const parsedUrl = new URL(projectUrl)
      if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
        errors.projectUrl = 'URL must start with https:// or http://'
      }
    } catch {
      errors.projectUrl = 'Enter a valid URL (e.g. https://github.com/username/project).'
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, project: null }
  }

  const uniqueId = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
  const project = {
    id: uniqueId,
    title,
    category: 'Custom Portfolio',
    difficulty,
    estimatedDuration: 'Self-paced',
    skills: parsedSkills,
    overview: description,
    problemStatement: description,
    goal: description,
    milestones: [
      'Define problem scope and repository setup.',
      'Build and test core project features.',
      'Publish code/artifact and document results clearly.',
    ],
    deliverables: ['Project repository or live demo', 'Documentation / README'],
    successCriteria: ['Cleanly demonstrates listed skills with reproducible output.'],
    status,
    startedAt: nowIso,
    completedAt: status === PROJECT_STATUSES.COMPLETED ? nowIso : null,
    projectUrl,
    origin: 'Custom',
  }

  return { valid: true, errors: {}, project }
}
