export type BookCourseIconKind = 'gamepad' | 'rocket' | 'video' | 'presentation' | 'graduation'

export type BookCourseTone = 'indigo' | 'emerald' | 'violet' | 'blue' | 'slate' | 'muted'

export interface BookCourseLink {
  href: string
  label: string
  badge: string
  icon: BookCourseIconKind
  tone: BookCourseTone
}

export interface BookCourseResolution {
  hasCourse: boolean
  primary: BookCourseLink
  extras: BookCourseLink[]
}

const CEO_20_BOOK_IDS = new Set([
  '2026ce02-b00k-4a20-9000-000000002026',
  'b82062c4-ca4b-494c-84b4-327eca23a58f',
  '3f0e19eb-e8da-8144-a9b1-cc5fd119c3b5',
  '2eee19eb-e8da-813e-91a1-d1d9bb32d2ea',
])

/**
 * Resolves companion interactive academies, video courses, and starter courses
 * linked to an ebook project by both canonical project ID and title keywords
 * so local and un-migrated production lists show accurate clickable course links.
 */
export function resolveBookCourseLinks(
  projectId: string,
  projectTitle: string
): BookCourseResolution {
  const titleLower = (projectTitle || '').toLowerCase()

  // 1. 3-Brain OS & P.A.R.A. Book -> 3-Brain Academy + 15-Min Quickstart + Course Studio
  if (
    projectId === '2026bs05-9a4a-4b20-9000-000000002026' ||
    projectTitle.includes('ระบบปฏิบัติการสมอง 3 ชั้น') ||
    projectTitle.includes('สร้างสมองที่ 2 (P.A.R.A.)')
  ) {
    return {
      hasCourse: true,
      primary: {
        href: '/three-brain-academy',
        label: '3-Brain Academy (Interactive)',
        badge: 'PLAY',
        icon: 'gamepad',
        tone: 'indigo',
      },
      extras: [
        {
          href: '/antigravity-quickstart',
          label: 'คู่มือ Antigravity 15 นาที',
          badge: 'START',
          icon: 'rocket',
          tone: 'blue',
        },
        {
          href: '/course-studio?courseId=course-three-brain-os-academy',
          label: 'Course Studio',
          badge: 'STUDIO',
          icon: 'presentation',
          tone: 'slate',
        },
      ],
    }
  }

  // 2. Minimalist Selfpreneur Book -> 18-Ep Video Course + Workshop Course
  if (
    projectId === '5d8a4b21-7e3c-4f90-b128-9c6e2f4a2025' ||
    titleLower.includes('minimalist selfpreneur')
  ) {
    return {
      hasCourse: true,
      primary: {
        href: '/course-studio?courseId=course-minimalist-selfpreneur-video',
        label: 'คอร์สวิดีโอ Minimalist (18 ตอน)',
        badge: 'VIDEO',
        icon: 'video',
        tone: 'emerald',
      },
      extras: [
        {
          href: '/course-studio?courseId=course-minimalist-selfpreneur-ai',
          label: 'คอร์สเวิร์กช็อป AI',
          badge: 'COURSE',
          icon: 'graduation',
          tone: 'blue',
        },
      ],
    }
  }

  // 3. CEO 2.0 / ตัวเบา กระเป๋าตังค์หนัก Books -> ฉันนี่แหล่ะประธานบริษัท 2.0
  if (
    CEO_20_BOOK_IDS.has(projectId) ||
    projectTitle.includes('ตัวเบา กระเป๋าตังค์หนัก') ||
    projectTitle.includes('เป็นประธานบริษัท') ||
    projectTitle.includes('เปลี่ยนลูกจ้าง')
  ) {
    return {
      hasCourse: true,
      primary: {
        href: '/course-studio?courseId=course-ceo-ai-solopreneur-2-0',
        label: 'คอร์สประธานบริษัท 2.0',
        badge: 'PRO',
        icon: 'presentation',
        tone: 'violet',
      },
      extras: [],
    }
  }

  // 4. Vibe Coding Content Book -> Antigravity 15-Min Quickstart + Live Demo App
  if (
    projectId === '2026vc01-b00k-4c0d-9000-000000002026' ||
    titleLower.includes('vibe coding')
  ) {
    return {
      hasCourse: true,
      primary: {
        href: '/antigravity-quickstart',
        label: 'คู่มือ Antigravity 15 นาที',
        badge: 'START',
        icon: 'rocket',
        tone: 'blue',
      },
      extras: [
        {
          href: '/mini-profit-desk',
          label: 'Mini Profit & Idea Desk',
          badge: 'DEMO',
          icon: 'graduation',
          tone: 'slate',
        },
      ],
    }
  }

  // 5. All other books -> Quick link to build a companion course preselected to this book
  return {
    hasCourse: false,
    primary: {
      href: `/course-builder?projectId=${encodeURIComponent(projectId)}`,
      label: 'สร้างคอร์สจากหนังสือเล่มนี้',
      badge: 'สร้างคอร์ส',
      icon: 'graduation',
      tone: 'muted',
    },
    extras: [],
  }
}
