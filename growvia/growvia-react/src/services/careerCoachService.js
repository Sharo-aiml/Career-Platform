import { isSupabaseConfigured, supabase } from './supabaseClient.js'

/**
 * Builds a structured student context payload from existing Skill Gap, Assessment, and Roadmap state.
 */
export function buildCareerCoachPayload({
  targetCareer,
  latestAssessmentResult,
  gapAnalysis,
  roadmap,
}) {
  const skills = gapAnalysis?.skills || []
  const strongSkills = (gapAnalysis?.strengths || []).map((item) => ({
    skill: item.skill,
    currentScore: item.currentScore,
    targetScore: item.targetScore,
    state: item.state,
  }))

  const weakSkills = skills
    .filter((item) => item.gapPoints > 0)
    .map((item) => ({
      skill: item.skill,
      currentScore: item.currentScore,
      targetScore: item.targetScore,
      gapPoints: item.gapPoints,
      state: item.state,
      severity: item.severity,
    }))

  const priorityGaps = (gapAnalysis?.priorityGaps || []).map((gap) => ({
    skill: gap.skill,
    severity: gap.severity,
    whyItMatters: gap.whyItMatters,
    currentScore: gap.currentScore,
    targetScore: gap.targetScore,
  }))

  const latestSummary = latestAssessmentResult
    ? `Overall ${latestAssessmentResult.overallPercent}% (${latestAssessmentResult.correctCount}/${latestAssessmentResult.totalQuestions} correct): ${(latestAssessmentResult.skillBreakdown || [])
        .map((s) => `${s.skill} ${s.percentage}%`)
        .join(', ')}`
    : 'No live diagnostic completed yet; sample demo baseline active.'

  return {
    targetCareer: {
      id: targetCareer?.id || 'ai-ml-engineer',
      title: targetCareer?.title || 'AI/ML Engineer',
      track: targetCareer?.track || '',
    },
    overallReadiness: gapAnalysis?.summary?.overallReadiness ?? 0,
    assessment: {
      hasLiveDiagnostic: Boolean(latestAssessmentResult),
      latestSummary,
    },
    strongSkills,
    weakSkills,
    priorityGaps,
    roadmap: {
      overallPercent: roadmap?.summary?.overallPercent ?? 0,
      completedTasks: roadmap?.summary?.completedTasks ?? 0,
      totalTasks: roadmap?.summary?.totalTasks ?? 0,
      completedMilestones: roadmap?.summary?.completedMilestones ?? 0,
      totalMilestones: roadmap?.summary?.totalMilestones ?? 0,
      nextRecommendedTask: roadmap?.nextRecommended
        ? `${roadmap.nextRecommended.task.title} (${roadmap.nextRecommended.milestoneTitle})`
        : 'All unlocked tasks completed',
    },
  }
}

/**
 * Safely parses structured JSON if returned inside an advice text string.
 */
export function parseStructuredCareerAdvice(data) {
  if (data?.structured && typeof data.structured === 'object') {
    return data.structured
  }

  const rawText = data?.advice
  if (typeof rawText !== 'string' || !rawText.trim()) return null

  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()

  const startIdx = cleaned.indexOf('{')
  const endIdx = cleaned.lastIndexOf('}')
  if (startIdx === -1 || endIdx <= startIdx) return null

  try {
    const parsed = JSON.parse(cleaned.slice(startIdx, endIdx + 1))
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof parsed.careerReadinessSummary === 'string' &&
      Array.isArray(parsed.topSkillsToImprove)
    ) {
      return parsed
    }
  } catch {
    return null
  }
  return null
}

/**
 * Invokes the deployed Supabase Edge Function `ai-career-coach` using the existing client.
 * Never holds or exposes HF_TOKEN on the client.
 */
export async function generateAiCareerAdvice(studentContext) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      error:
        'Supabase is not configured in .env. Add your Supabase URL/anon key to call the deployed ai-career-coach Edge Function.',
    }
  }

  try {
    const { data, error } = await supabase.functions.invoke('ai-career-coach', {
      body: studentContext,
    })

    if (error) {
      let message = error.message || 'Unable to reach AI Career Coach Edge Function.'
      if (error.context && typeof error.context.json === 'function') {
        try {
          const errBody = await error.context.json()
          if (errBody?.error) message = errBody.error
        } catch {
          // Keep default message if response body is not JSON
        }
      }
      return { ok: false, error: message }
    }

    const structured = parseStructuredCareerAdvice(data)
    if (!structured && !data?.advice) {
      return {
        ok: false,
        error: data?.error || 'AI Career Coach returned an empty response. Please try again.',
      }
    }

    return {
      ok: true,
      structured,
      advice: data.advice || '',
      model: data.model || 'Qwen/Qwen2.5-7B-Instruct',
      generatedAt: data.generatedAt || new Date().toISOString(),
    }
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'Network error calling AI Career Coach. Please try again.',
    }
  }
}
