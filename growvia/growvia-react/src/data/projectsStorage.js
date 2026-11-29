const STORAGE_KEY = 'growvia_demo_alex_projects_v1'

const EMPTY_CAREER_PROJECTS = {
  trackedProjects: [],
  customProjects: [],
}

/**
 * Loads persisted tracked and custom projects for a specific career ID from localStorage.
 * Scoped to the demo student profile ("alex").
 */
export function loadProjectsForCareer(careerId) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ...EMPTY_CAREER_PROJECTS }
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...EMPTY_CAREER_PROJECTS }
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return { ...EMPTY_CAREER_PROJECTS }
    const entry = parsed[careerId]
    if (!entry || typeof entry !== 'object') return { ...EMPTY_CAREER_PROJECTS }
    return {
      trackedProjects: Array.isArray(entry.trackedProjects) ? entry.trackedProjects : [],
      customProjects: Array.isArray(entry.customProjects) ? entry.customProjects : [],
    }
  } catch {
    return { ...EMPTY_CAREER_PROJECTS }
  }
}

/**
 * Persists tracked and custom projects for a specific career ID into localStorage.
 */
export function saveProjectsForCareer(careerId, careerProjectState) {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const existing = raw ? JSON.parse(raw) : {}
    const safeRoot = existing && typeof existing === 'object' ? existing : {}
    const next = {
      ...safeRoot,
      [careerId]: {
        trackedProjects: careerProjectState.trackedProjects || [],
        customProjects: careerProjectState.customProjects || [],
      },
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Ignore quota or storage restriction errors gracefully
  }
}
