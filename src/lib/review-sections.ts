import type { Deliverable } from './types'

export type ReviewSectionKey = 'project-management' | 'lms' | 'course-development'

export const REVIEW_SECTIONS: { key: ReviewSectionKey; label: string; short: string; description: string }[] = [
  {
    key: 'project-management',
    label: 'Project management',
    short: 'Project management',
    description: 'Inception, plans, reports, governance and contractual milestones',
  },
  {
    key: 'lms',
    label: 'LMS development & design',
    short: 'LMS',
    description: 'Moodle architecture, configuration, UX design, testing and handover',
  },
  {
    key: 'course-development',
    label: 'Course development & instructional design',
    short: 'Course & ID',
    description: 'Curriculum, scripts, storyboards, media, assessments and lesson content',
  },
]

const EXPLICIT_PATTERNS: [ReviewSectionKey, RegExp][] = [
  ['lms', /\b(lms|moodle|platform)\b/i],
  ['course-development', /course|instructional|curriculum|content/i],
  ['project-management', /project|management|pm\b|governance/i],
]

const INFERRED_PATTERNS: [ReviewSectionKey, RegExp][] = [
  ['lms', /\b(lms|moodle|platform|plugin|theme|hosting|server|sso|integration|uat|user acceptance|site|admin(istrator)? training|enrol)/i],
  ['course-development', /\b(course|curriculum|instructional|module|lesson|micro-?lesson|script|storyboard|voice-?over|audio|video|animation|illustration|h5p|assessment|quiz|transcript|learning (outcome|objective|design)|content|capstone|syllab)/i],
]

/**
 * Picks the review section for a deliverable. A recognised value in the sheet's
 * optional "Section" column wins; otherwise the deliverable title is matched
 * against LMS and course keywords, and anything else is project management.
 */
export function reviewSectionFor(item: Pick<Deliverable, 'section' | 'description'>): ReviewSectionKey {
  const explicit = item.section.trim()
  if (explicit) {
    const match = EXPLICIT_PATTERNS.find(([, pattern]) => pattern.test(explicit))
    if (match) return match[0]
  }
  const inferred = INFERRED_PATTERNS.find(([, pattern]) => pattern.test(item.description))
  return inferred ? inferred[0] : 'project-management'
}

export const CONTRACT_MILESTONES = ['M1', 'M2', 'M3', 'M4'] as const

/** Extracts the milestone code ("M1", "M2", …) from a sheet value such as "M2 Course design approval". */
export function milestoneCode(value: string): string | null {
  const match = value.trim().match(/^m\s*-?\s*(\d+)\b/i) ?? value.match(/\bm(\d+)\b/i)
  return match ? `M${Number(match[1])}` : null
}
