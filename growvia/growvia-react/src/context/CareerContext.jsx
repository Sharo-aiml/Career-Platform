import { useCallback, useMemo, useState } from 'react'
import { CAREERS_CATALOG } from '../data/careersData'
import { computeSkillGapAnalysis } from '../data/skillGapEngine'
import { CareerContext } from './useCareer'

const CAREER_STORAGE_KEY = 'growvia_demo_alex_career_state_v1'

function loadPersistedCareerState() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {
      targetCareerId: 'ai-ml-engineer',
      latestAssessmentResult: null,
      assessmentHistory: [],
    }
  }
  try {
    const raw = window.localStorage.getItem(CAREER_STORAGE_KEY)
    if (!raw) {
      return {
        targetCareerId: 'ai-ml-engineer',
        latestAssessmentResult: null,
        assessmentHistory: [],
      }
    }
    const parsed = JSON.parse(raw)
    return {
      targetCareerId: parsed.targetCareerId || 'ai-ml-engineer',
      latestAssessmentResult: parsed.latestAssessmentResult || null,
      assessmentHistory: Array.isArray(parsed.assessmentHistory) ? parsed.assessmentHistory : [],
    }
  } catch {
    return {
      targetCareerId: 'ai-ml-engineer',
      latestAssessmentResult: null,
      assessmentHistory: [],
    }
  }
}

function savePersistedCareerState(nextState) {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(CAREER_STORAGE_KEY, JSON.stringify(nextState))
  } catch {
    // Ignore storage quota or restricted-mode errors gracefully
  }
}

/**
 * Lightweight shared career & assessment evidence provider so target career selection
 * and completed assessment scores persist and flow cleanly across Growvia views.
 */
export function CareerProvider({ children }) {
  const [persistedState, setPersistedState] = useState(() => loadPersistedCareerState())

  const setTargetCareerById = useCallback((careerId) => {
    if (!CAREERS_CATALOG.some((career) => career.id === careerId)) return
    setPersistedState((prev) => {
      const next = { ...prev, targetCareerId: careerId }
      savePersistedCareerState(next)
      return next
    })
  }, [])

  const setLatestAssessmentResult = useCallback((result) => {
    setPersistedState((prev) => {
      if (!result) {
        const next = { ...prev, latestAssessmentResult: null }
        savePersistedCareerState(next)
        return next
      }

      const activeCareer =
        CAREERS_CATALOG.find((c) => c.id === prev.targetCareerId) || CAREERS_CATALOG[0]
      const timestamp = result.completedAt || new Date().toISOString()
      const enrichedResult = { ...result, completedAt: timestamp }
      const gapSnapshot = computeSkillGapAnalysis(activeCareer, enrichedResult)

      const historyEntry = {
        id: `assess-${Date.now()}`,
        completedAt: timestamp,
        careerId: activeCareer.id,
        overallPercent: enrichedResult.overallPercent,
        correctCount: enrichedResult.correctCount,
        totalQuestions: enrichedResult.totalQuestions,
        readinessPercent: gapSnapshot.summary.overallReadiness,
        skillBreakdown: enrichedResult.skillBreakdown.map((s) => ({
          skill: s.skill,
          percentage: s.percentage,
          skillState: s.skillState,
        })),
      }

      const next = {
        ...prev,
        latestAssessmentResult: enrichedResult,
        assessmentHistory: [...prev.assessmentHistory, historyEntry],
      }
      savePersistedCareerState(next)
      return next
    })
  }, [])

  const value = useMemo(() => {
    const targetCareer =
      CAREERS_CATALOG.find((career) => career.id === persistedState.targetCareerId) ||
      CAREERS_CATALOG[0]

    return {
      targetCareerId: targetCareer.id,
      targetCareer,
      setTargetCareerById,
      latestAssessmentResult: persistedState.latestAssessmentResult,
      assessmentHistory: persistedState.assessmentHistory,
      setLatestAssessmentResult,
    }
  }, [persistedState, setTargetCareerById, setLatestAssessmentResult])

  return <CareerContext.Provider value={value}>{children}</CareerContext.Provider>
}
