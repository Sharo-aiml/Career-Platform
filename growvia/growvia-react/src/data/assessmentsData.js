import { SKILL_STATES } from './skillStates.js'

/**
 * Assessment catalog shown on the Skill Assessments landing view.
 */
export const ASSESSMENT_CATALOG = [
  {
    id: 'ml-stats-diagnostic',
    title: 'Machine Learning & Statistics Diagnostic',
    description:
      'Measure foundational readiness across probability, hypothesis testing, supervised modeling, and model evaluation.',
    questionCount: 12,
    estimatedTime: '~12 min',
    skillsCovered: ['Statistics', 'Machine Learning'],
    status: 'Available',
  },
  {
    id: 'python-assessment',
    title: 'Python Programming Assessment',
    description:
      'Evaluate Python data structures, functional patterns, NumPy array operations, and clean error handling.',
    questionCount: 10,
    estimatedTime: '~10 min',
    skillsCovered: ['Python'],
    status: 'Coming Soon',
  },
  {
    id: 'data-analysis-assessment',
    title: 'Data Analysis Fundamentals',
    description:
      'Test exploratory data cleaning, aggregation workflows, handling missing values, and metric interpretation.',
    questionCount: 10,
    estimatedTime: '~10 min',
    skillsCovered: ['Data Analysis'],
    status: 'Coming Soon',
  },
]

/**
 * 12 deterministic multiple-choice questions: 6 Statistics + 6 Machine Learning.
 */
export const ML_STATS_QUESTIONS = [
  {
    id: 'stat-1',
    skill: 'Statistics',
    topic: 'Central Tendency & Skewness',
    question:
      'A dataset of student project completion times has several extreme high outliers. Which summary statistic is most resistant to those outliers?',
    options: ['Arithmetic mean', 'Median', 'Range', 'Variance'],
    correctIndex: 1,
    explanation:
      'The median depends only on the middle ordered value(s), making it robust against extreme outliers compared to the mean, range, or variance.',
  },
  {
    id: 'stat-2',
    skill: 'Statistics',
    topic: 'Hypothesis Testing',
    question:
      'In a standard hypothesis test, what does a p-value represent?',
    options: [
      'The probability that the null hypothesis is true',
      'The probability of observing data at least as extreme as the sample, assuming the null hypothesis is true',
      'The percentage of variance explained by the alternative hypothesis',
      'The exact probability that a model will generalize to new data',
    ],
    correctIndex: 1,
    explanation:
      'A p-value is computed under the assumption that the null hypothesis holds; it measures how unusual the observed test statistic would be if the null were true.',
  },
  {
    id: 'stat-3',
    skill: 'Statistics',
    topic: 'Probability',
    question:
      'If two events A and B are independent, with P(A) = 0.4 and P(B) = 0.5, what is P(A and B)?',
    options: ['0.90', '0.10', '0.20', '0.45'],
    correctIndex: 2,
    explanation:
      'For independent events, P(A and B) = P(A) × P(B) = 0.4 × 0.5 = 0.20.',
  },
  {
    id: 'stat-4',
    skill: 'Statistics',
    topic: 'Confidence Intervals',
    question:
      'Keeping the sample standard deviation fixed, what happens to the width of a 95% confidence interval for the mean when sample size increases fourfold (4x)?',
    options: [
      'It doubles in width',
      'It stays exactly the same',
      'It narrows to roughly half its width',
      'It shrinks to one-fourth its width',
    ],
    correctIndex: 2,
    explanation:
      'Standard error scales inversely with the square root of sample size (1 / sqrt(n)). Increasing n by 4x divides the margin of error by sqrt(4) = 2.',
  },
  {
    id: 'stat-5',
    skill: 'Statistics',
    topic: 'Correlation vs. Causation',
    question:
      'Two variables show a Pearson correlation coefficient of r = 0.85 in observational data. Which conclusion is valid without further study?',
    options: [
      'Increasing the first variable directly causes the second variable to increase',
      'There is a strong positive linear association between the two variables in the observed sample',
      'There are no confounding variables influencing both measurements',
      'The relationship between the variables must be strictly non-linear',
    ],
    correctIndex: 1,
    explanation:
      'A high Pearson r confirms strong linear association in the sample, not causality or absence of confounders.',
  },
  {
    id: 'stat-6',
    skill: 'Statistics',
    topic: 'Sampling & Bias',
    question:
      'An online course surveys only learners who completed all modules to measure overall student satisfaction. Which bias is most likely present?',
    options: [
      'Survivorship / selection bias',
      'Multicollinearity bias',
      'Overfitting bias',
      'Measurement rounding bias',
    ],
    correctIndex: 0,
    explanation:
      'Surveying only completers excludes learners who dropped out early, skewing results upward due to survivorship/selection bias.',
  },
  {
    id: 'ml-1',
    skill: 'Machine Learning',
    topic: 'Overfitting & Generalization',
    question:
      'A decision tree achieves 99% accuracy on training data but only 61% accuracy on an unseen validation set. What is the primary issue?',
    options: [
      'Underfitting (high bias)',
      'Overfitting (high variance)',
      'Data normalization leakage from the test set',
      'Insufficient feature dimensionality',
    ],
    correctIndex: 1,
    explanation:
      'Near-perfect training performance paired with poor validation performance indicates the model memorized noise in the training set (overfitting).',
  },
  {
    id: 'ml-2',
    skill: 'Machine Learning',
    topic: 'Evaluation Metrics',
    question:
      'You are predicting a rare disease present in only 1% of patients. Why is raw accuracy a misleading primary metric?',
    options: [
      'Accuracy cannot be calculated for binary classification',
      'A trivial model predicting "negative" for everyone achieves 99% accuracy while missing every positive case',
      'Accuracy penalizes false positives twice as heavily as false negatives',
      'Accuracy only applies to regression models',
    ],
    correctIndex: 1,
    explanation:
      'With severe class imbalance, predicting the majority class yields high accuracy while having zero recall on the minority class.',
  },
  {
    id: 'ml-3',
    skill: 'Machine Learning',
    topic: 'Data Splitting & Leakage',
    question:
      'When using StandardScaler before training a regularized linear model, when should the scaler parameters (mean and standard deviation) be fit?',
    options: [
      'On the combined training and test dataset before splitting',
      'Only on the test set, then applied to training data',
      'Only on the training fold/split, then used to transform validation and test data',
      'Separately on each individual sample row',
    ],
    correctIndex: 2,
    explanation:
      'Fitting preprocessing scalers on the full dataset leaks test-set distribution statistics into training. Always fit on training data only.',
  },
  {
    id: 'ml-4',
    skill: 'Machine Learning',
    topic: 'Cross-Validation',
    question:
      'What is the main advantage of using k-fold cross-validation during model development instead of a single small validation split?',
    options: [
      'It eliminates the need for a held-out final test set in every project',
      'It reduces variance in the performance estimate by evaluating across k different validation folds',
      'It automatically removes correlated features from the dataset',
      'It guarantees linear models outperform tree-based models',
    ],
    correctIndex: 1,
    explanation:
      'Averaging scores across k rotating folds gives a more stable validation estimate than relying on a single arbitrary split.',
  },
  {
    id: 'ml-5',
    skill: 'Machine Learning',
    topic: 'Supervised vs. Unsupervised Learning',
    question:
      'Grouping customers into behavioral segments when no predefined segment labels exist is an example of which task?',
    options: [
      'Binary classification',
      'Linear regression',
      'Unsupervised clustering',
      'Reinforcement policy optimization',
    ],
    correctIndex: 2,
    explanation:
      'Discovering structure or groupings in unlabeled data is unsupervised learning, specifically clustering.',
  },
  {
    id: 'ml-6',
    skill: 'Machine Learning',
    topic: 'Regularization',
    question:
      'How does increasing the L2 regularization strength in Ridge regression affect model coefficients?',
    options: [
      'It shrinks large coefficients closer to zero to reduce variance',
      'It forces all coefficients to become larger to fit training noise',
      'It converts regression predictions into binary probabilities',
      'It removes the need for an intercept term',
    ],
    correctIndex: 0,
    explanation:
      'L2 regularization adds a penalty proportional to the sum of squared weights, shrinking coefficient magnitudes and curbing overfitting.',
  },
]

/**
 * Classifies a verified percentage score into a Growvia Evidence-Based Skill State.
 */
export function classifyVerifiedSkillState(scorePercent) {
  if (scorePercent === null || scorePercent === undefined) {
    return SKILL_STATES.NOT_ASSESSED
  }
  return scorePercent >= 75 ? SKILL_STATES.PROFICIENT : SKILL_STATES.DEVELOPING
}

/**
 * Deterministic assessment scoring engine.
 * Calculates overall and per-skill scores strictly from selected answers vs. correctIndex.
 */
export function scoreAssessment(questions, answersById) {
  const skillBuckets = {
    Statistics: { skill: 'Statistics', total: 0, correct: 0, incorrect: 0 },
    'Machine Learning': { skill: 'Machine Learning', total: 0, correct: 0, incorrect: 0 },
  }

  let totalCorrect = 0

  const questionReview = questions.map((question, index) => {
    const selectedIndex = answersById[question.id]
    const isCorrect = selectedIndex === question.correctIndex

    if (isCorrect) totalCorrect += 1

    const bucket = skillBuckets[question.skill]
    if (bucket) {
      bucket.total += 1
      if (isCorrect) bucket.correct += 1
      else bucket.incorrect += 1
    }

    return {
      number: index + 1,
      id: question.id,
      skill: question.skill,
      topic: question.topic,
      question: question.question,
      options: question.options,
      selectedIndex,
      correctIndex: question.correctIndex,
      isCorrect,
      explanation: question.explanation,
    }
  })

  const totalQuestions = questions.length
  const incorrectCount = totalQuestions - totalCorrect
  const overallPercent =
    totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0

  const skillBreakdown = Object.values(skillBuckets).map((bucket) => {
    const percentage = bucket.total > 0 ? Math.round((bucket.correct / bucket.total) * 100) : 0
    return {
      ...bucket,
      percentage,
      skillState: classifyVerifiedSkillState(percentage),
    }
  })

  return {
    totalQuestions,
    correctCount: totalCorrect,
    incorrectCount,
    overallPercent,
    overallState: classifyVerifiedSkillState(overallPercent),
    skillBreakdown,
    questionReview,
  }
}
