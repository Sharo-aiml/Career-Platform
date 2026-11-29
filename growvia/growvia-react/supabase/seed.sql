-- ============================================================================
-- Growvia Optional Catalog Seed Data (Review before executing)
-- Derived directly from existing frontend catalogs:
--   * src/data/careersData.js
--   * src/data/skillGapEngine.js
--   * src/data/assessmentsData.js
--   * src/data/projectsData.js
-- Safe & idempotent (ON CONFLICT DO UPDATE). Run ONLY after supabase/schema.sql.
-- Does not touch any user-owned tables or overwrite user records.
-- ============================================================================

-- 1. Careers Catalog (All 9 roles from src/data/careersData.js)
INSERT INTO public.careers (
  slug, title, description, category, track, target_readiness_benchmark, entry_accessibility
)
VALUES
  (
    'ai-ml-engineer',
    'AI/ML Engineer',
    'Design, train, evaluate, and deploy machine learning models into reliable software products.',
    'AI & Data',
    'Applied Machine Learning & Data Systems',
    80,
    'Moderate Entry Bar · Strong coding + math foundation'
  ),
  (
    'data-scientist',
    'Data Scientist',
    'Use statistics, experimentation, and predictive modeling to answer complex product and business questions.',
    'AI & Data',
    'Statistical Modeling & Experimentation',
    80,
    'Moderate Entry Bar · Math & experimentation focus'
  ),
  (
    'data-analyst',
    'Data Analyst',
    'Transform raw operational data into clear metrics, dashboards, and actionable insights.',
    'AI & Data',
    'Business Intelligence & Analytical Reporting',
    75,
    'Entry-Friendly · Accessible starting point in data'
  ),
  (
    'software-engineer',
    'Software Engineer',
    'Architect, implement, test, and maintain reliable software applications across the stack.',
    'Software Development',
    'Generalist Systems & Application Engineering',
    80,
    'Entry-Friendly · Portfolio & problem-solving driven'
  ),
  (
    'frontend-developer',
    'Frontend Developer',
    'Build accessible, responsive, high-craft web interfaces that users interact with directly.',
    'Software Development',
    'Modern Web Interfaces & Interactive Applications',
    75,
    'Entry-Friendly · Visual portfolio shines quickly'
  ),
  (
    'backend-developer',
    'Backend Developer',
    'Design scalable APIs, data schemas, authentication flows, and server-side business logic.',
    'Software Development',
    'APIs, Databases & Distributed Services',
    80,
    'Moderate Entry Bar · Systems & data integrity focus'
  ),
  (
    'cybersecurity-analyst',
    'Cybersecurity Analyst',
    'Monitor systems, investigate security alerts, assess vulnerabilities, and protect organizational assets.',
    'Cybersecurity',
    'Defensive Security, Monitoring & Risk',
    80,
    'Moderate Entry Bar · Networking + security fundamentals'
  ),
  (
    'product-manager',
    'Product Manager',
    'Define what gets built and why by aligning user needs, business goals, and engineering execution.',
    'Business & Product',
    'Product Strategy, Discovery & Execution',
    75,
    'Moderate Entry Bar · Analytical + communication driven'
  ),
  (
    'ui-ux-designer',
    'UI/UX Designer',
    'Research user workflows and craft intuitive, accessible interfaces and cohesive design systems.',
    'Design',
    'User Experience, Systems & Visual Craft',
    75,
    'Entry-Friendly · Case-study portfolio driven'
  )
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  track = EXCLUDED.track,
  target_readiness_benchmark = EXCLUDED.target_readiness_benchmark,
  entry_accessibility = EXCLUDED.entry_accessibility;

-- 2. Complete Skills Catalog (44 skills across all 9 careers & projectsData.js)
INSERT INTO public.skills (slug, name, description, category)
VALUES
  ('python', 'Python', 'Core programming language for data pipelines, automation, and ML modeling.', 'Core Programming'),
  ('statistics', 'Statistics', 'Probability, distributions, hypothesis testing, and confidence intervals.', 'Math Foundations'),
  ('machine-learning', 'Machine Learning', 'Supervised/unsupervised algorithms, regularization, and generalization.', 'Core Modeling'),
  ('sql', 'SQL', 'Analytical querying, joins, aggregations, and relational data modeling.', 'Data Querying'),
  ('data-analysis', 'Data Analysis', 'Exploratory analysis, data cleaning, outlier handling, and feature engineering.', 'Data Wrangling & EDA'),
  ('model-evaluation', 'Model Evaluation', 'Cross-validation, imbalance-aware metrics, and leakage prevention.', 'Model Quality'),
  ('model-deployment', 'Model Deployment', 'Packaging trained models into reproducible APIs and monitored services.', 'ML Engineering'),
  ('experimentation', 'Experimentation', 'A/B testing design, statistical power, and causal reasoning.', 'Analytics'),
  ('data-visualization', 'Data Visualization', 'Clear charts, dashboards, and quantitative visual communication.', 'Analytics'),
  ('spreadsheets', 'Spreadsheets', 'Structured KPI modeling, pivot summaries, and business reporting.', 'Analytics'),
  ('data-structures-and-algorithms', 'Data Structures & Algorithms', 'Core data structures, algorithmic complexity, and problem solving.', 'Software Engineering'),
  ('javascript-python', 'JavaScript / Python', 'General-purpose application programming fluency in JavaScript or Python.', 'Software Engineering'),
  ('git-and-collaboration', 'Git & Collaboration', 'Version control branching, pull requests, and code review workflows.', 'Software Engineering'),
  ('apis-and-databases', 'APIs & Databases', 'Designing HTTP endpoints and relational persistence layers.', 'Software Engineering'),
  ('testing', 'Testing', 'Automated unit and integration tests for reliable software delivery.', 'Software Engineering'),
  ('html-and-css', 'HTML & CSS', 'Semantic markup, modern CSS layout systems, and styling fundamentals.', 'Frontend'),
  ('javascript', 'JavaScript', 'Modern browser scripting, async flows, and DOM/application logic.', 'Frontend'),
  ('react', 'React', 'Component-driven UI engineering, hooks, and client state management.', 'Frontend'),
  ('responsive-design', 'Responsive Design', 'Adaptive layouts across desktop, tablet, and mobile viewports.', 'Frontend'),
  ('web-accessibility', 'Web Accessibility', 'Keyboard navigation, ARIA semantics, and readable color contrast.', 'Frontend'),
  ('api-integration', 'API Integration', 'Fetching, validating, and handling loading/error states for remote data.', 'Frontend'),
  ('api-design', 'API Design', 'REST/HTTP semantics, schema validation, and versioned service contracts.', 'Backend'),
  ('sql-and-databases', 'SQL & Databases', 'Relational modeling, indexing, transactions, and query optimization.', 'Backend'),
  ('authentication-and-security', 'Authentication & Security', 'Session/token auth, authorization checks, and input hardening.', 'Backend'),
  ('server-programming', 'Server Programming', 'Server-side business logic, background jobs, and error handling.', 'Backend'),
  ('testing-and-debugging', 'Testing & Debugging', 'API integration testing, profiling, and root-cause diagnostics.', 'Backend'),
  ('networking-fundamentals', 'Networking Fundamentals', 'TCP/IP, DNS, HTTP, ports, and packet-level traffic analysis.', 'Cybersecurity'),
  ('security-operations', 'Security Operations', 'Alert triage, log correlation, and defensive monitoring workflows.', 'Cybersecurity'),
  ('vulnerability-assessment', 'Vulnerability Assessment', 'Scanning systems, auditing OWASP risks, and prioritizing fixes.', 'Cybersecurity'),
  ('linux-and-scripting', 'Linux & Scripting', 'Linux CLI administration, log inspection, and Bash/Python automation.', 'Cybersecurity'),
  ('incident-response', 'Incident Response', 'Containment playbooks, IOC documentation, and post-incident review.', 'Cybersecurity'),
  ('product-discovery', 'Product Discovery', 'Problem framing, opportunity assessment, and validating user value.', 'Business & Product'),
  ('user-research', 'User Research', 'Conducting structured user interviews and synthesizing behavioral insights.', 'Product & Design'),
  ('prioritization-frameworks', 'Prioritization Frameworks', 'Evaluating impact vs. effort and structuring product trade-offs.', 'Business & Product'),
  ('product-analytics', 'Product Analytics', 'Funnels, retention cohorts, activation metrics, and experiment readouts.', 'Business & Product'),
  ('roadmapping', 'Roadmapping', 'Sequencing product milestones and aligning engineering/design execution.', 'Business & Product'),
  ('wireframing-and-prototyping', 'Wireframing & Prototyping', 'Mapping flows and building interactive testable prototypes.', 'Design'),
  ('design-systems', 'Design Systems', 'Reusable UI components, design tokens, and consistent interface patterns.', 'Design'),
  ('visual-hierarchy', 'Visual Hierarchy', 'Typography, spacing, contrast, and scannable layout composition.', 'Design'),
  ('usability-testing', 'Usability Testing', 'Moderating prototype evaluations and iterating on user friction.', 'Design'),
  ('pandas', 'Pandas', 'Tabular DataFrame transformation, grouping, and cleaning in Python.', 'Applied ML & Data'),
  ('regression', 'Regression', 'Continuous target prediction, linear/tree regressors, and MAE/RMSE evaluation.', 'Core Modeling'),
  ('data-preprocessing', 'Data Preprocessing', 'Scaling, encoding, imputation, and leakage-safe pipeline transforms.', 'Applied ML & Data'),
  ('classification', 'Classification', 'Binary/multi-class modeling, probability thresholds, and precision/recall.', 'Core Modeling')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  category = EXCLUDED.category;

-- 3. Career Required Skills (All 9 careers mapped consistently)
INSERT INTO public.career_required_skills (career_id, skill_id, target_level, importance, weight, why_it_matters)
SELECT
  c.id,
  s.id,
  v.target_level,
  v.importance,
  v.weight,
  v.why_it_matters
FROM (
  VALUES
    -- AI/ML Engineer (6 core skills from skillGapEngine.js + Model Deployment from careersData.js)
    ('ai-ml-engineer', 'python', 80, 'core', 1.00, 'Primary language for building data pipelines, training models, and deploying ML services.'),
    ('ai-ml-engineer', 'statistics', 75, 'core', 1.00, 'Essential for hypothesis testing, confidence intervals, feature distributions, and avoiding false conclusions.'),
    ('ai-ml-engineer', 'machine-learning', 80, 'core', 1.20, 'Core competency for selecting algorithms, preventing overfitting, and tuning models.'),
    ('ai-ml-engineer', 'sql', 75, 'core', 0.90, 'Required for extracting, joining, and validating training datasets from relational warehouses.'),
    ('ai-ml-engineer', 'data-analysis', 80, 'core', 1.00, 'Drives exploratory data analysis, outlier handling, and feature engineering quality.'),
    ('ai-ml-engineer', 'model-evaluation', 75, 'core', 1.10, 'Ensures models generalize reliably using cross-validation and leakage checks.'),
    ('ai-ml-engineer', 'model-deployment', 75, 'supporting', 0.85, 'Packages validated models into dependable APIs and monitored production services.'),

    -- Data Scientist
    ('data-scientist', 'statistics', 80, 'core', 1.20, 'Core foundation for inferential reasoning, distributions, and hypothesis testing.'),
    ('data-scientist', 'python', 75, 'core', 1.00, 'Primary environment for statistical modeling, notebooks, and reproducible analysis.'),
    ('data-scientist', 'machine-learning', 75, 'core', 1.00, 'Supports predictive classification, regression, and segmentation modeling.'),
    ('data-scientist', 'sql', 75, 'core', 0.90, 'Essential for cohort extraction and auditing analytical event tables.'),
    ('data-scientist', 'data-analysis', 80, 'core', 1.00, 'Enables rigorous exploratory data cleaning and feature diagnostics.'),
    ('data-scientist', 'experimentation', 80, 'core', 1.15, 'Drives A/B test design, power analysis, and causal impact evaluation.'),

    -- Data Analyst
    ('data-analyst', 'sql', 80, 'core', 1.20, 'Primary tool for joining, aggregating, and auditing relational business data.'),
    ('data-analyst', 'data-analysis', 80, 'core', 1.10, 'Powers metric decomposition, anomaly investigation, and KPI accuracy.'),
    ('data-analyst', 'data-visualization', 75, 'core', 1.00, 'Communicates trends and funnel performance clearly to decision-makers.'),
    ('data-analyst', 'statistics', 75, 'core', 0.90, 'Prevents misleading metric comparisons and flawed trend interpretations.'),
    ('data-analyst', 'spreadsheets', 75, 'core', 0.85, 'Supports fast ad-hoc modeling and stakeholder reporting.'),

    -- Software Engineer
    ('software-engineer', 'data-structures-and-algorithms', 75, 'core', 1.00, 'Underpins efficient problem solving and sound algorithmic choices.'),
    ('software-engineer', 'javascript-python', 80, 'core', 1.15, 'Core fluency for implementing reliable modular application logic.'),
    ('software-engineer', 'git-and-collaboration', 75, 'core', 0.90, 'Enables clean branching, code reviews, and team collaboration.'),
    ('software-engineer', 'apis-and-databases', 75, 'core', 1.05, 'Connects application logic with safe, persistent data storage.'),
    ('software-engineer', 'testing', 75, 'core', 1.00, 'Catches regressions early and keeps production systems dependable.'),

    -- Frontend Developer
    ('frontend-developer', 'html-and-css', 80, 'core', 1.00, 'Foundation for semantic structure, visual craft, and clean styling.'),
    ('frontend-developer', 'javascript', 80, 'core', 1.15, 'Drives interactive browser behavior, state logic, and async workflows.'),
    ('frontend-developer', 'react', 80, 'core', 1.15, 'Core library for building modular, maintainable user interfaces.'),
    ('frontend-developer', 'responsive-design', 75, 'core', 0.95, 'Ensures layouts adapt cleanly across desktop, tablet, and mobile screens.'),
    ('frontend-developer', 'web-accessibility', 75, 'core', 0.95, 'Guarantees keyboard usability, ARIA clarity, and accessible contrast.'),
    ('frontend-developer', 'api-integration', 75, 'core', 0.90, 'Connects frontend views reliably to backend data and error states.'),

    -- Backend Developer
    ('backend-developer', 'api-design', 80, 'core', 1.10, 'Defines clean, validated endpoints and predictable service contracts.'),
    ('backend-developer', 'sql-and-databases', 80, 'core', 1.15, 'Ensures normalized schemas, fast queries, and transactional integrity.'),
    ('backend-developer', 'authentication-and-security', 80, 'core', 1.15, 'Protects user accounts, authorization boundaries, and sensitive data.'),
    ('backend-developer', 'server-programming', 75, 'core', 1.00, 'Powers business rules, integrations, and resilient request handling.'),
    ('backend-developer', 'testing-and-debugging', 75, 'core', 0.95, 'Verifies API contracts and resolves production performance bottlenecks.'),

    -- Cybersecurity Analyst
    ('cybersecurity-analyst', 'networking-fundamentals', 80, 'core', 1.10, 'Essential for inspecting packet flows, DNS, HTTP, and perimeter alerts.'),
    ('cybersecurity-analyst', 'security-operations', 80, 'core', 1.15, 'Core capability for SIEM alert triage and log correlation.'),
    ('cybersecurity-analyst', 'vulnerability-assessment', 75, 'core', 1.00, 'Identifies exploitable weaknesses and guides engineering remediation.'),
    ('cybersecurity-analyst', 'linux-and-scripting', 75, 'core', 0.95, 'Automates log parsing and supports server/endpoint investigation.'),
    ('cybersecurity-analyst', 'incident-response', 75, 'core', 1.05, 'Guides rapid containment, IOC tracking, and root-cause documentation.'),

    -- Product Manager
    ('product-manager', 'product-discovery', 80, 'core', 1.15, 'Aligns team effort around validated user problems before building.'),
    ('product-manager', 'user-research', 75, 'core', 1.00, 'Uncovers workflow friction through structured interviews and synthesis.'),
    ('product-manager', 'prioritization-frameworks', 75, 'core', 1.00, 'Structures clear scope and impact vs. effort trade-off decisions.'),
    ('product-manager', 'product-analytics', 75, 'core', 1.05, 'Measures funnel conversion, retention, and launch success objectively.'),
    ('product-manager', 'roadmapping', 75, 'core', 0.95, 'Sequences deliverables clearly across design and engineering teams.'),

    -- UI/UX Designer
    ('ui-ux-designer', 'user-research', 75, 'core', 1.00, 'Grounds interface decisions in real user workflows and mental models.'),
    ('ui-ux-designer', 'wireframing-and-prototyping', 80, 'core', 1.10, 'Explores interaction flows and validates concepts before engineering.'),
    ('ui-ux-designer', 'design-systems', 80, 'core', 1.10, 'Establishes scalable tokens, components, and consistent UI craft.'),
    ('ui-ux-designer', 'visual-hierarchy', 75, 'core', 1.00, 'Directs user attention cleanly with typography, spacing, and contrast.'),
    ('ui-ux-designer', 'usability-testing', 75, 'core', 1.00, 'Reveals interaction friction early through structured user testing.')
) AS v(career_slug, skill_slug, target_level, importance, weight, why_it_matters)
JOIN public.careers c ON c.slug = v.career_slug
JOIN public.skills s ON s.slug = v.skill_slug
ON CONFLICT (career_id, skill_id) DO UPDATE SET
  target_level = EXCLUDED.target_level,
  importance = EXCLUDED.importance,
  weight = EXCLUDED.weight,
  why_it_matters = EXCLUDED.why_it_matters;

-- 4. Assessments Catalog (matching src/data/assessmentsData.js)
INSERT INTO public.assessments (
  slug, title, description, category, question_count, estimated_minutes, status
)
VALUES
  (
    'ml-stats-diagnostic',
    'Machine Learning & Statistics Diagnostic',
    'Measure foundational readiness across probability, hypothesis testing, supervised modeling, and model evaluation.',
    'AI & Data',
    12,
    12,
    'available'
  ),
  (
    'python-assessment',
    'Python Programming Assessment',
    'Evaluate Python data structures, functional patterns, NumPy array operations, and clean error handling.',
    'Core Programming',
    10,
    10,
    'coming_soon'
  ),
  (
    'data-analysis-assessment',
    'Data Analysis Fundamentals',
    'Test exploratory data cleaning, aggregation workflows, handling missing values, and metric interpretation.',
    'Data Wrangling & EDA',
    10,
    10,
    'coming_soon'
  )
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  question_count = EXCLUDED.question_count,
  estimated_minutes = EXCLUDED.estimated_minutes,
  status = EXCLUDED.status;
