/**
 * Canonical Evidence-Based Skill Profile states.
 * Self-reported familiarity is intentionally stored separately from verified evidence.
 */
export const SKILL_STATES = {
  NOT_ASSESSED: 'Not Assessed',
  DEVELOPING: 'Beginner / Developing',
  PROFICIENT: 'Proficient',
}

export const SKILL_STATE_META = {
  [SKILL_STATES.NOT_ASSESSED]: {
    label: 'Not Assessed',
    badgeVariant: 'neutral',
    description: 'No verified assessment score or completed project evidence yet.',
  },
  [SKILL_STATES.DEVELOPING]: {
    label: 'Beginner / Developing',
    badgeVariant: 'amber',
    description: 'Foundational knowledge demonstrated; needs targeted practice or projects.',
  },
  [SKILL_STATES.PROFICIENT]: {
    label: 'Proficient',
    badgeVariant: 'teal',
    description: 'Verified through assessment performance and/or applied project evidence.',
  },
}
