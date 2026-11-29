import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { CareerProvider } from './context/CareerContext'
import { useCareer } from './context/useCareer'
import { CareerDiscoveryPage } from './pages/CareerDiscoveryPage'
import { DashboardPage } from './pages/DashboardPage'
import { DesignSystemPage } from './pages/DesignSystemPage'
import { LearningRoadmapPage } from './pages/LearningRoadmapPage'
import { ProgressPage } from './pages/ProgressPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { SkillAssessmentPage } from './pages/SkillAssessmentPage'
import { SkillGapAnalysisPage } from './pages/SkillGapAnalysisPage'

function AppRoutes() {
  const { targetCareer } = useCareer()

  return (
    <Routes>
      <Route
        path="/"
        element={
          <AppShell
            title="Student Dashboard"
            subtitle={`Target Role: ${targetCareer.title} · Evidence-based career progress`}
          >
            <DashboardPage />
          </AppShell>
        }
      />
      <Route
        path="/dashboard"
        element={
          <AppShell
            title="Student Dashboard"
            subtitle={`Target Role: ${targetCareer.title} · Evidence-based career progress`}
          >
            <DashboardPage />
          </AppShell>
        }
      />
      <Route
        path="/careers"
        element={
          <AppShell
            title="Career Discovery"
            subtitle="Explore roles, compare required skills, and set your career target"
          >
            <CareerDiscoveryPage />
          </AppShell>
        }
      />
      <Route
        path="/assessments"
        element={
          <AppShell
            title="Skill Assessments"
            subtitle="Validate your knowledge and build verified skill evidence"
          >
            <SkillAssessmentPage />
          </AppShell>
        }
      />
      <Route
        path="/skill-gaps"
        element={
          <AppShell
            title="Skill Gap Analysis"
            subtitle="Compare verified skill evidence against target role benchmarks"
          >
            <SkillGapAnalysisPage />
          </AppShell>
        }
      />
      <Route
        path="/roadmap"
        element={
          <AppShell
            title="Your Learning Roadmap"
            subtitle="Personalized milestones built from your verified skill gaps"
          >
            <LearningRoadmapPage />
          </AppShell>
        }
      />
      <Route
        path="/projects"
        element={
          <AppShell
            title="Projects & Portfolio"
            subtitle="Build portfolio proof aligned with your target career"
          >
            <ProjectsPage />
          </AppShell>
        }
      />
      <Route
        path="/progress"
        element={
          <AppShell
            title="Progress & Career Growth"
            subtitle="Evidence-based readiness, milestones, projects, and activity"
          >
            <ProgressPage />
          </AppShell>
        }
      />
      <Route
        path="/design-system"
        element={
          <AppShell
            title="Design System & Architecture"
            subtitle="Growvia UI tokens, reusable components, and responsive workspace shell"
          >
            <DesignSystemPage />
          </AppShell>
        }
      />
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route path="/signup" element={<Navigate to="/" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <CareerProvider>
        <AppRoutes />
      </CareerProvider>
    </BrowserRouter>
  )
}

export default App
