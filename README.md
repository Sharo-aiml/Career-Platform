# 🌱 Growvia — Grow Your Skills. Shape Your Future.

Growvia is an AI-powered career development platform designed to help students understand their skills, identify career gaps, and build a personalized roadmap toward their dream career.

Instead of providing generic career advice, Growvia helps students assess their current abilities, discover the skills required for their target role, and take actionable steps toward career readiness.

## 🚀 Features

- **Career Explorer** — Explore career paths and discover the skills required for different roles.
- **Skill Assessment** — Test your knowledge through assessments in Statistics and Machine Learning.
- **Skill Gap Analysis** — Identify strengths and weaknesses based on assessment performance.
- **Personalized Learning Roadmap** — Follow a structured roadmap to improve your skills.
- **Project Recommendations** — Explore practical projects to strengthen your portfolio.
- **Progress Tracking** — Monitor your learning progress and career readiness.
- **AI Career Coach** — Generate personalized career advice and learning recommendations using AI.

## 💡 What Makes Growvia Different?

Growvia focuses on an **evidence-based skill profile and adaptive career readiness loop**.

The platform connects assessment performance, skill gaps, learning activities, and career goals to help students make informed decisions about what to learn next.

### Career Readiness Loop

Assessment → Skill Analysis → Personalized Recommendations → Learning → Projects → Progress Tracking → Improved Career Readiness

## 🛠️ Tech Stack

### Frontend
- React
- Vite
- JavaScript
- Tailwind CSS
- React Router
- Lucide Icons
- Recharts

### Backend & AI
- Supabase
- Supabase Authentication
- Supabase Edge Functions
- Hugging Face Inference API

## 🏗️ Application Modules

| Module | Description |
|---|---|
| Dashboard | Overview of career development and learning progress |
| Career Explorer | Explore and compare career opportunities |
| Skill Assessment | Evaluate Statistics and Machine Learning knowledge |
| Skill Gap Analysis | Identify skills that need improvement |
| Learning Roadmap | Follow a personalized learning journey |
| Projects | Discover practical projects to build experience |
| Progress | Track learning activities and development |
| AI Career Coach | Receive AI-powered career guidance |

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

### 2. Navigate to the project directory

```bash
cd growvia-react
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root.

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Do not expose your Hugging Face API token in frontend environment variables.

### 5. Run the development server

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

### 6. Build for production

```bash
npm run build
```

## 🔐 Security

- Supabase is used for backend services and authentication.
- AI requests are handled through a Supabase Edge Function.
- Secret API keys should be stored securely using Supabase Secrets.
- Never commit `.env` files or private API tokens to GitHub.

## 🎯 Future Enhancements

- Adaptive roadmaps based on learning outcomes
- Expanded skill assessments across career domains
- Real-time career readiness scoring
- Resume analysis and improvement suggestions
- AI-powered mock interviews
- Job-market skill demand insights
- Personalized project recommendations

## 🏆 Built For

A hackathon project focused on helping students bridge the gap between academic knowledge and industry expectations through personalized, AI-driven career development.

---

**Growvia — Grow Your Skills. Shape Your Future.** 🌱
