/**
 * Phase 3 Career Discovery Demo Catalog.
 * All career insights, entry accessibility notes, and learning directions are
 * qualitative demo guidance — no fabricated salary figures or live job statistics.
 */

export const CAREER_CATEGORIES = [
  'All Careers',
  'AI & Data',
  'Software Development',
  'Cybersecurity',
  'Business & Product',
  'Design',
]

export const CAREERS_CATALOG = [
  {
    id: 'ai-ml-engineer',
    title: 'AI/ML Engineer',
    category: 'AI & Data',
    track: 'Applied Machine Learning & Data Systems',
    targetReadinessLabel: 'Job-Ready Benchmark: 80%+',
    shortDescription:
      'Design, train, evaluate, and deploy machine learning models into reliable software products.',
    entryAccessibility: 'Moderate Entry Bar · Strong coding + math foundation',
    coreSkills: ['Python', 'Machine Learning', 'SQL', 'Statistics', 'Data Analysis', 'Model Deployment'],
    tools: ['Python', 'scikit-learn', 'PyTorch', 'Pandas', 'SQL', 'Docker'],
    overview:
      'AI/ML Engineers bridge data science and software engineering. Rather than stopping at experimental notebooks, they turn models into dependable, testable APIs and data pipelines.',
    responsibilities: [
      'Clean, transform, and validate datasets for model training and evaluation.',
      'Train, tune, and benchmark supervised and deep learning models.',
      'Package models into reproducible services with monitoring and error checks.',
      'Collaborate with product and backend teams to ship AI-assisted features.',
    ],
    exampleProjects: [
      'End-to-end churn prediction API with feature pipeline and evaluation report',
      'Semantic document search assistant using embeddings and vector retrieval',
      'Model drift & accuracy monitoring dashboard on real public datasets',
    ],
    learningDirection: [
      'Solidify Python data manipulation (NumPy/Pandas) and analytical SQL.',
      'Build probability, linear algebra, and statistical hypothesis intuition.',
      'Master supervised learning workflows, cross-validation, and error analysis.',
      'Deploy one end-to-end ML service with automated tests and clear metrics.',
    ],
    qualitativeOutlook: 'Demo Guide: High cross-industry adoption for engineers who combine ML fundamentals with solid software practices.',
  },
  {
    id: 'data-scientist',
    title: 'Data Scientist',
    category: 'AI & Data',
    track: 'Statistical Modeling & Experimentation',
    targetReadinessLabel: 'Job-Ready Benchmark: 80%+',
    shortDescription:
      'Use statistics, experimentation, and predictive modeling to answer complex product and business questions.',
    entryAccessibility: 'Moderate Entry Bar · Math & experimentation focus',
    coreSkills: ['Statistics', 'Python', 'Machine Learning', 'SQL', 'Data Analysis', 'Experimentation'],
    tools: ['Python', 'R / SciPy', 'Jupyter', 'SQL', 'scikit-learn', 'Matplotlib'],
    overview:
      'Data Scientists frame ambiguous questions into measurable hypotheses, run controlled experiments, and build predictive models that guide product and strategic decisions.',
    responsibilities: [
      'Design and analyze A/B tests and quasi-experiments for product changes.',
      'Build forecasting, classification, and segmentation models.',
      'Communicate uncertainty, trade-offs, and insights clearly to stakeholders.',
      'Partner with analysts and engineers to improve telemetry and data quality.',
    ],
    exampleProjects: [
      'A/B test analysis framework with power calculation and confidence intervals',
      'Customer lifetime value forecasting notebook with model interpretability',
      'Causal impact study on user onboarding retention',
    ],
    learningDirection: [
      'Strengthen inferential statistics, probability distributions, and A/B testing.',
      'Practice exploratory analysis and SQL cohort queries on messy datasets.',
      'Learn regression, tree-based models, and feature importance diagnostics.',
      'Write clear executive summaries translating model results into decisions.',
    ],
    qualitativeOutlook: 'Demo Guide: Well suited for analytical thinkers who enjoy statistical reasoning and clear storytelling.',
  },
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    category: 'AI & Data',
    track: 'Business Intelligence & Analytical Reporting',
    targetReadinessLabel: 'Job-Ready Benchmark: 75%+',
    shortDescription:
      'Transform raw operational data into clear metrics, dashboards, and actionable insights.',
    entryAccessibility: 'Entry-Friendly · Accessible starting point in data',
    coreSkills: ['SQL', 'Data Analysis', 'Data Visualization', 'Statistics', 'Spreadsheets'],
    tools: ['SQL', 'Excel / Sheets', 'Python (Pandas)', 'Tableau / Power BI', 'Looker'],
    overview:
      'Data Analysts help teams understand what is happening and why. They define clean KPIs, write analytical queries, and build self-serve dashboards that keep organizations evidence-driven.',
    responsibilities: [
      'Write complex SQL queries to join, aggregate, and audit business tables.',
      'Design interactive dashboards tracking product funnels and retention.',
      'Investigate sudden metric shifts and summarize root causes.',
      'Document metric definitions so every team uses consistent numbers.',
    ],
    exampleProjects: [
      'SaaS subscription funnel & cohort retention dashboard in SQL + BI tool',
      'E-commerce sales & inventory anomaly analysis notebook',
      'Public transit or healthcare KPI report with clean visual storytelling',
    ],
    learningDirection: [
      'Master SQL joins, window functions, CTEs, and aggregation patterns.',
      'Practice spreadsheet modeling and exploratory data cleaning in Pandas.',
      'Learn visual hierarchy and chart selection principles for executive clarity.',
      'Build 2–3 domain case studies explaining both the data and business takeaway.',
    ],
    qualitativeOutlook: 'Demo Guide: One of the most approachable entry paths into the data ecosystem.',
  },
  {
    id: 'software-engineer',
    title: 'Software Engineer',
    category: 'Software Development',
    track: 'Generalist Systems & Application Engineering',
    targetReadinessLabel: 'Job-Ready Benchmark: 80%+',
    shortDescription:
      'Architect, implement, test, and maintain reliable software applications across the stack.',
    entryAccessibility: 'Entry-Friendly · Portfolio & problem-solving driven',
    coreSkills: ['Data Structures & Algorithms', 'JavaScript / Python', 'Git & Collaboration', 'APIs & Databases', 'Testing'],
    tools: ['Git', 'JavaScript / Python', 'PostgreSQL', 'Docker', 'REST APIs', 'VS Code'],
    overview:
      'Software Engineers turn user and system requirements into clean, maintainable code. They balance correctness, performance, readability, and automated testing across real-world codebases.',
    responsibilities: [
      'Break down product specs into modular components, services, and data models.',
      'Write automated unit and integration tests to catch regressions early.',
      'Review teammate pull requests and debug production edge cases.',
      'Collaborate across design, product, and infrastructure teams.',
    ],
    exampleProjects: [
      'Task & workflow manager with authentication, database persistence, and tests',
      'CLI developer productivity tool published with clear documentation',
      'Real-time collaborative study room or issue tracker web app',
    ],
    learningDirection: [
      'Build fluency in one primary language plus core data structures.',
      'Practice Git branching, code reviews, and modular project organization.',
      'Learn relational database modeling, HTTP APIs, and automated testing.',
      'Ship complete applications with error handling and clean READMEs.',
    ],
    qualitativeOutlook: 'Demo Guide: Broadly versatile foundation supporting frontend, backend, or AI engineering specialization.',
  },
  {
    id: 'frontend-developer',
    title: 'Frontend Developer',
    category: 'Software Development',
    track: 'Modern Web Interfaces & Interactive Applications',
    targetReadinessLabel: 'Job-Ready Benchmark: 75%+',
    shortDescription:
      'Build accessible, responsive, high-craft web interfaces that users interact with directly.',
    entryAccessibility: 'Entry-Friendly · Visual portfolio shines quickly',
    coreSkills: ['HTML & CSS', 'JavaScript', 'React', 'Responsive Design', 'Web Accessibility', 'API Integration'],
    tools: ['React', 'Tailwind CSS', 'Vite', 'React Router', 'Browser DevTools', 'Git'],
    overview:
      'Frontend Developers bring product experiences to life in the browser. They combine component architecture, state management, responsive styling, and accessibility to make web apps fast and intuitive.',
    responsibilities: [
      'Translate product designs into reusable, accessible UI components.',
      'Manage client-side routing, forms, loading/error states, and API data.',
      'Optimize layout responsiveness across desktop, tablet, and mobile screens.',
      'Ensure keyboard navigation, semantic HTML, and color contrast compliance.',
    ],
    exampleProjects: [
      'Interactive career or personal finance dashboard with charts and filters',
      'Accessible component library with keyboard-navigable modals and forms',
      'Responsive multi-step onboarding & booking web application',
    ],
    learningDirection: [
      'Master semantic HTML, CSS Grid/Flexbox, and modern JavaScript fundamentals.',
      'Build real component-driven apps in React with clean state flow.',
      'Practice accessibility (ARIA, focus management, contrast) and responsive QA.',
      'Deploy polished interactive projects with live previews and clean code.',
    ],
    qualitativeOutlook: 'Demo Guide: Ideal for builders who enjoy immediate visual feedback and user-facing craft.',
  },
  {
    id: 'backend-developer',
    title: 'Backend Developer',
    category: 'Software Development',
    track: 'APIs, Databases & Distributed Services',
    targetReadinessLabel: 'Job-Ready Benchmark: 80%+',
    shortDescription:
      'Design scalable APIs, data schemas, authentication flows, and server-side business logic.',
    entryAccessibility: 'Moderate Entry Bar · Systems & data integrity focus',
    coreSkills: ['API Design', 'SQL & Databases', 'Authentication & Security', 'Server Programming', 'Testing & Debugging'],
    tools: ['Node.js / Python', 'PostgreSQL', 'Supabase / Auth', 'REST / GraphQL', 'Docker', 'Postman'],
    overview:
      'Backend Developers power everything behind the interface—storing data safely, enforcing permissions, integrating external services, and keeping APIs fast and predictable under load.',
    responsibilities: [
      'Design normalized database schemas, indexes, and row-level security rules.',
      'Build versioned API endpoints with input validation and clear error codes.',
      'Implement authentication, authorization, and rate-limiting safeguards.',
      'Profile slow queries and write integration tests for critical workflows.',
    ],
    exampleProjects: [
      'Multi-role REST API with JWT/session auth, RBAC, and PostgreSQL migrations',
      'Job queue & webhook processor with retry handling and audit logs',
      'URL shortener or analytics ingestion service with query optimization',
    ],
    learningDirection: [
      'Learn HTTP semantics, REST design, and server-side language fundamentals.',
      'Master relational data modeling, SQL indexing, and transaction safety.',
      'Understand auth patterns, secret management, and defensive input validation.',
      'Write automated API tests and document endpoints clearly.',
    ],
    qualitativeOutlook: 'Demo Guide: Great match for students drawn to architecture, data integrity, and behind-the-scenes logic.',
  },
  {
    id: 'cybersecurity-analyst',
    title: 'Cybersecurity Analyst',
    category: 'Cybersecurity',
    track: 'Defensive Security, Monitoring & Risk',
    targetReadinessLabel: 'Job-Ready Benchmark: 80%+',
    shortDescription:
      'Monitor systems, investigate security alerts, assess vulnerabilities, and protect organizational assets.',
    entryAccessibility: 'Moderate Entry Bar · Networking + security fundamentals',
    coreSkills: ['Networking Fundamentals', 'Security Operations', 'Vulnerability Assessment', 'Linux & Scripting', 'Incident Response'],
    tools: ['Wireshark', 'Nmap', 'Linux CLI', 'SIEM Platforms', 'Python / Bash', 'OWASP Top 10'],
    overview:
      'Cybersecurity Analysts act as the frontline defenders of digital infrastructure. They analyze logs, spot suspicious behavior, evaluate system weaknesses, and coordinate fast incident containment.',
    responsibilities: [
      'Triage security alerts and correlate network, endpoint, and identity logs.',
      'Run vulnerability scans and prioritize remediation with engineering teams.',
      'Document incident timelines, indicators of compromise, and lessons learned.',
      'Test common web and authentication configurations against OWASP risks.',
    ],
    exampleProjects: [
      'Home-lab SIEM log analysis playbook detecting brute-force and scan patterns',
      'OWASP Top 10 security audit checklist and remediation report for a sample web app',
      'Python log parser that flags anomalous authentication events',
    ],
    learningDirection: [
      'Build rock-solid TCP/IP, DNS, HTTP, and operating system fundamentals.',
      'Practice Linux administration, log inspection, and basic Python/Bash scripting.',
      'Study common threat vectors (OWASP Top 10, phishing, credential abuse).',
      'Document defensive lab exercises clearly to show practical analytical rigor.',
    ],
    qualitativeOutlook: 'Demo Guide: Strong path for detail-oriented problem solvers who enjoy investigation and defense.',
  },
  {
    id: 'product-manager',
    title: 'Product Manager',
    category: 'Business & Product',
    track: 'Product Strategy, Discovery & Execution',
    targetReadinessLabel: 'Job-Ready Benchmark: 75%+',
    shortDescription:
      'Define what gets built and why by aligning user needs, business goals, and engineering execution.',
    entryAccessibility: 'Moderate Entry Bar · Analytical + communication driven',
    coreSkills: ['Product Discovery', 'User Research', 'Prioritization Frameworks', 'Product Analytics', 'Roadmapping'],
    tools: ['Figma / FigJam', 'SQL / Analytics', 'Linear / Jira', 'Notion', 'A/B Testing'],
    overview:
      'Product Managers sit at the intersection of users, design, and engineering. They uncover real user pain points, define clear success metrics, prioritize trade-offs, and guide teams from idea to launch.',
    responsibilities: [
      'Conduct user interviews and synthesize qualitative feedback into clear problems.',
      'Write concise product specs (PRDs) with user flows and acceptance criteria.',
      'Define North Star and guardrail metrics to evaluate feature launches.',
      'Coordinate engineering, design, and go-to-market milestones smoothly.',
    ],
    exampleProjects: [
      'Full product teardown & feature proposal with problem framing and metrics',
      'Interactive clickable prototype + PRD for solving a campus or student workflow',
      'Prioritization & funnel metric analysis case study using sample product data',
    ],
    learningDirection: [
      'Practice structured problem framing before jumping to solutions.',
      'Learn product analytics fundamentals (funnels, retention, activation).',
      'Build basic fluency in UX flows and technical architecture constraints.',
      'Create 2–3 written product case studies showing crisp trade-off reasoning.',
    ],
    qualitativeOutlook: 'Demo Guide: Fits students who love connecting user empathy, data, and cross-functional teamwork.',
  },
  {
    id: 'ui-ux-designer',
    title: 'UI/UX Designer',
    category: 'Design',
    track: 'User Experience, Systems & Visual Craft',
    targetReadinessLabel: 'Job-Ready Benchmark: 75%+',
    shortDescription:
      'Research user workflows and craft intuitive, accessible interfaces and cohesive design systems.',
    entryAccessibility: 'Entry-Friendly · Case-study portfolio driven',
    coreSkills: ['User Research', 'Wireframing & Prototyping', 'Design Systems', 'Visual Hierarchy', 'Usability Testing'],
    tools: ['Figma', 'FigJam', 'Design Tokens', 'Accessibility Checkers', 'HTML/CSS Basics'],
    overview:
      'UI/UX Designers shape how software feels and works. From early user interviews and information architecture to high-fidelity components and usability testing, they make complex workflows feel effortless.',
    responsibilities: [
      'Map user journeys, information architecture, and edge-case interaction flows.',
      'Design reusable component libraries, typography scales, and color tokens.',
      'Run usability tests with prototypes to spot friction before engineering build.',
      'Collaborate closely with frontend developers during implementation handoff.',
    ],
    exampleProjects: [
      'End-to-end mobile/web redesign case study showing research, iterations, and tests',
      'Accessible SaaS design system in Figma with light/neutral/accent tokens',
      'Usability study & interactive prototype for an EdTech onboarding flow',
    ],
    learningDirection: [
      'Study core UX principles: mental models, affordance, hierarchy, and accessibility.',
      'Master Figma auto-layout, components, variables, and interactive prototyping.',
      'Run small 5-user usability tests and document what changed after feedback.',
      'Present 2–3 case studies explaining design decisions, not just final screens.',
    ],
    qualitativeOutlook: 'Demo Guide: Rewarding path for visual thinkers who care deeply about clarity and human behavior.',
  },
]

export const INTEREST_PATHWAYS = [
  {
    id: 'interest-data-ai',
    label: 'Models, Math & Insights',
    description: 'Enjoy uncovering patterns, testing hypotheses, or training intelligent systems.',
    category: 'AI & Data',
    suggestedRoles: ['AI/ML Engineer', 'Data Scientist', 'Data Analyst'],
  },
  {
    id: 'interest-building',
    label: 'Building Software Products',
    description: 'Love crafting interactive web experiences, APIs, and dependable applications.',
    category: 'Software Development',
    suggestedRoles: ['Frontend Developer', 'Backend Developer', 'Software Engineer'],
  },
  {
    id: 'interest-defense',
    label: 'Protecting Systems & Risk',
    description: 'Curious about how networks work, how attacks happen, and how teams defend them.',
    category: 'Cybersecurity',
    suggestedRoles: ['Cybersecurity Analyst'],
  },
  {
    id: 'interest-product-design',
    label: 'Strategy & Human Experience',
    description: 'Drawn to user psychology, product prioritization, and clean interface craft.',
    category: 'Design',
    alternateCategory: 'Business & Product',
    suggestedRoles: ['UI/UX Designer', 'Product Manager'],
  },
]
