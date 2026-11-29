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

  const strongSkills = Array.isArray(payload?.strongSkills) && payload.strongSkills.length > 0
    ? payload.strongSkills.map((s) => `- ${s.skill}: ${s.currentScore}% (Target ${s.targetScore}%)`).join('\n')
    : '- None verified above target benchmark yet'

  const weakSkills = Array.isArray(payload?.weakSkills) && payload.weakSkills.length > 0
    ? payload.weakSkills
        .map(
          (s) =>
            `- ${s.skill}: ${s.currentScore === null ? 'Not Assessed' : `${s.currentScore}%`} | State: ${s.state} | Target: ${s.targetScore}% | Gap: ${s.gapPoints} pts`,
        )
        .join('\n')
    : '- No remaining skill gaps'

  const roadmap = payload?.roadmap || {}
  const roadmapLine = `${roadmap.completedTasks ?? 0}/${roadmap.totalTasks ?? 0} tasks complete (${roadmap.overallPercent ?? 0}%), ${roadmap.completedMilestones ?? 0}/${roadmap.totalMilestones ?? 0} milestones complete. Next recommended task: ${roadmap.nextRecommendedTask || 'None'}.`

  const systemPrompt = [
    'You are Growvia AI Career Coach, a practical and honest career mentor for students.',
    'Rules:',
    '- Base advice strictly on the student data provided.',
    '- NEVER invent assessment scores or claim an unassessed skill is verified.',
    '- Clearly distinguish unassessed skills from low-scoring developing skills.',
    '- Keep your response concise (180-260 words), actionable, and structured into 4 short sections:',
    '  1. Readiness Snapshot',
    '  2. Priority Focus Next',
    '  3. Leverage Your Strengths',
    '  4. Next Roadmap Action',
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
    `Learning Roadmap Progress: ${roadmapLine}`,
    '',
    'Give personalized, specific career advice for this student right now.',
  ].join('\n')

  return [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ]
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
  const timeoutId = setTimeout(() => controller.abort(), 25000)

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
        max_tokens: 550,
        temperature: 0.4,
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

    const advice = data?.choices?.[0]?.message?.content?.trim()
    if (!advice) {
      return jsonResponse({ error: 'Model returned an empty response. Please try again.' }, 502)
    }

    return jsonResponse({
      advice,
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
