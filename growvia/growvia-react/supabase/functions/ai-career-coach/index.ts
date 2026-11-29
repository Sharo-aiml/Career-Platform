const HF_CHAT_COMPLETIONS_URL = 'https://router.huggingface.co/v1/chat/completions'
const HF_MODEL_ID = 'Qwen/Qwen2.5-7B-Instruct'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  })
}

function buildCoachMessages(payload) {
  const careerTitle = payload?.targetCareer?.title || 'AI/ML Engineer'
  const careerTrack = payload?.targetCareer?.track || ''
  const readiness = payload?.overallReadiness ?? 0
  const hasLiveAssessment = Boolean(payload?.assessment?.hasLiveDiagnostic)
  const latestDiagnostic = payload?.assessment?.latestSummary || 'No live diagnostic completed yet.'

  const strongSkills =
    Array.isArray(payload?.strongSkills) && payload.strongSkills.length > 0
      ? payload.strongSkills
          .map((s) => `- ${s.skill}: ${s.currentScore}% (Target ${s.targetScore}%)`)
          .join('\n')
      : '- None verified above target benchmark yet'

  const weakSkills =
    Array.isArray(payload?.weakSkills) && payload.weakSkills.length > 0
      ? payload.weakSkills
          .map(
            (s) =>
              `- ${s.skill}: ${s.currentScore === null ? 'Not Assessed' : `${s.currentScore}%`} | State: ${s.state} | Target: ${s.targetScore}% | Gap: ${s.gapPoints} pts`,
          )
          .join('\n')
      : '- No remaining skill gaps'

  const priorityGaps =
    Array.isArray(payload?.priorityGaps) && payload.priorityGaps.length > 0
      ? payload.priorityGaps
          .map((g, idx) => `${idx + 1}. ${g.skill} (${g.severity}): ${g.whyItMatters}`)
          .join('\n')
      : 'None'

  const roadmap = payload?.roadmap || {}
  const roadmapLine = `${roadmap.completedTasks ?? 0}/${roadmap.totalTasks ?? 0} tasks complete (${roadmap.overallPercent ?? 0}%), ${roadmap.completedMilestones ?? 0}/${roadmap.totalMilestones ?? 0} milestones complete. Next recommended task: ${roadmap.nextRecommendedTask || 'None'}.`

  const systemPrompt = [
    'You are Growvia AI Career Coach, an honest, practical career mentor for students.',
    'Rules:',
    '- Base advice strictly on the student data provided.',
    '- NEVER invent assessment scores or claim an unassessed skill is verified.',
    '- Clearly distinguish unassessed skills from low-scoring developing skills.',
    '- Return ONLY valid JSON (no markdown code fences or extra text) with this exact schema:',
    '{',
    '  "careerReadinessSummary": "2-3 concise sentences summarizing current verified readiness, strengths, and missing evidence.",',
    '  "topSkillsToImprove": [',
    '    { "skill": "Skill Name", "whyItMatters": "1-2 sentences explaining why this skill matters for the target role and current gap." }',
    '  ],',
    '  "recommendedNextAction": "1-2 sentences giving the single highest-impact next action right now.",',
    '  "sevenDayPlan": [',
    '    { "day": "Day 1", "focus": "Short focus title", "task": "Concrete 30-60 min action item." }',
    '  ]',
    '}',
    '- Include up to 3 items in topSkillsToImprove and exactly 7 entries (Day 1 through Day 7) in sevenDayPlan.',
  ].join('\n')

  const userPrompt = [
    `Target Career: ${careerTitle}${careerTrack ? ` (${careerTrack})` : ''}`,
    `Overall Verified Readiness: ${readiness}%`,
    `Assessment Status: ${hasLiveAssessment ? 'Live Diagnostic Completed' : 'Baseline Demo / No Live Diagnostic Yet'} (${latestDiagnostic})`,
    '',
    'Strong Skills (Verified >= Target):',
    strongSkills,
    '',
    'Weak / Unassessed Skills:',
    weakSkills,
    '',
    'Priority Gaps Context:',
    priorityGaps,
    '',
    `Learning Roadmap Progress: ${roadmapLine}`,
    '',
    'Return personalized career advice in the exact JSON format specified.',
  ].join('\n')

  return [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ]
}

function tryParseStructuredAdvice(rawText) {
  if (!rawText || typeof rawText !== 'string') return null
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()

  const startIdx = cleaned.indexOf('{')
  const endIdx = cleaned.lastIndexOf('}')
  const jsonCandidate =
    startIdx !== -1 && endIdx > startIdx ? cleaned.slice(startIdx, endIdx + 1) : cleaned

  try {
    const parsed = JSON.parse(jsonCandidate)
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof parsed.careerReadinessSummary === 'string' &&
      Array.isArray(parsed.topSkillsToImprove)
    ) {
      return {
        careerReadinessSummary: parsed.careerReadinessSummary,
        topSkillsToImprove: parsed.topSkillsToImprove.slice(0, 3).map((item) => ({
          skill: String(item?.skill || ''),
          whyItMatters: String(item?.whyItMatters || ''),
        })),
        recommendedNextAction: String(parsed.recommendedNextAction || ''),
        sevenDayPlan: Array.isArray(parsed.sevenDayPlan)
          ? parsed.sevenDayPlan.slice(0, 7).map((entry, idx) => ({
              day: String(entry?.day || `Day ${idx + 1}`),
              focus: String(entry?.focus || ''),
              task: String(entry?.task || ''),
            }))
          : [],
      }
    }
  } catch {
    return null
  }
  return null
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed. Use POST.' }, 405)
  }

  const hfToken = Deno.env.get('HF_TOKEN')
  if (!hfToken) {
    return jsonResponse(
      { error: 'HF_TOKEN secret is not configured in Supabase Edge Function secrets.' },
      500,
    )
  }

  let payload
  try {
    payload = await req.json()
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400)
  }

  if (!payload?.targetCareer?.title) {
    return jsonResponse({ error: 'Missing required targetCareer context.' }, 400)
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 30000)

  try {
    const hfResponse = await fetch(HF_CHAT_COMPLETIONS_URL, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${hfToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: HF_MODEL_ID,
        messages: buildCoachMessages(payload),
        max_tokens: 900,
        temperature: 0.3,
        stream: false,
      }),
    })

    clearTimeout(timeoutId)

    const rawText = await hfResponse.text()
    let data = null
    try {
      data = rawText ? JSON.parse(rawText) : null
    } catch {
      data = null
    }

    if (!hfResponse.ok) {
      const upstreamError =
        data?.error?.message ||
        (typeof data?.error === 'string' ? data.error : null) ||
        `Hugging Face API returned HTTP ${hfResponse.status}.`
      return jsonResponse({ error: upstreamError }, hfResponse.status >= 500 ? 502 : hfResponse.status)
    }

    const adviceText = data?.choices?.[0]?.message?.content?.trim()
    if (!adviceText) {
      return jsonResponse({ error: 'Model returned an empty response. Please try again.' }, 502)
    }

    const structured = tryParseStructuredAdvice(adviceText)

    return jsonResponse({
      structured,
      advice: adviceText,
      model: data?.model || HF_MODEL_ID,
      generatedAt: new Date().toISOString(),
    })
  } catch (err) {
    clearTimeout(timeoutId)
    const isTimeout = err instanceof Error && err.name === 'AbortError'
    return jsonResponse(
      {
        error: isTimeout
          ? 'AI Career Coach timed out waiting for the model. Please try again.'
          : err instanceof Error
            ? err.message
            : 'Unexpected error contacting Hugging Face Inference API.',
      },
      isTimeout ? 504 : 502,
    )
  }
})
