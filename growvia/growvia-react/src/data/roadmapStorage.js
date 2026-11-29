const STORAGE_KEY = 'growvia_demo_alex_roadmap_tasks_v1'

/**
 * Loads persisted task completion map for a specific career ID from localStorage.
 * Scoped to the demo user profile ("alex") to prevent cross-session bleed.
 */
export function loadCompletedTasksForCareer(careerId) {
  if (typeof window === 'undefined' || !window.localStorage) return {}
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return {}
    const careerTasks = parsed[careerId]
    return careerTasks && typeof careerTasks === 'object' ? careerTasks : {}
  } catch {
    return {}
  }
}

/**
 * Persists task completion map for a specific career ID into localStorage.
 */
export function saveCompletedTasksForCareer(careerId, completedMap) {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const existing = raw ? JSON.parse(raw) : {}
    const safeRoot = existing && typeof existing === 'object' ? existing : {}
    const next = {
      ...safeRoot,
      [careerId]: completedMap,
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage quota or restricted-mode errors gracefully
  }
}
