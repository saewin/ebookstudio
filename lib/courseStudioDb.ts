import path from 'path'
import { readFile, writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import type { CourseProject } from './courseStudioTypes'
import { createFlagshipPrototypeCourse, FLAGSHIP_PROTOTYPE_ID } from './courseStudioSeed'
import {
  createMinimalistSelfpreneurCourse,
  MINIMALIST_SELFPRENEUR_COURSE_ID,
} from './minimalistCourseSeed'
import {
  createMinimalistVideoCourse,
  MINIMALIST_VIDEO_COURSE_ID,
} from './minimalistVideoCourseSeed'
import {
  createThreeBrainAcademyCourse,
  THREE_BRAIN_COURSE_ID,
} from './threeBrainCourseSeed'

const DB_DIR = path.join(process.cwd(), 'public', 'uploads', 'db')
const COURSES_FILE = path.join(DB_DIR, 'courses.json')
const MIGRATIONS_FILE = path.join(DB_DIR, 'migrations_state.json')
export const MINIMALIST_COURSE_MIGRATION_V1_KEY = 'course_minimalist_selfpreneur_seed_v1'
export const MINIMALIST_VIDEO_COURSE_MIGRATION_V1_KEY = 'course_minimalist_video_course_v1'
export const THREE_BRAIN_COURSE_MIGRATION_V1_KEY = 'course_three_brain_os_academy_v1'
export const THREE_BRAIN_COURSE_MIGRATION_V2_KEY =
  'course_three_brain_os_academy_quickstart_v2'
const REAL_NAME_PATTERN =
  /\u0E2D\u0E14\u0E34\u0E28\u0E23(?:\s+\u0E40\u0E17\u0E1E\u0E27\u0E31\u0E25\u0E22\u0E4C)?(?:\s*\(Director\s*·\s*Ebook Studio\))?/g
const PEN_NAME_CREDIT = 'เสวิญ (Saewin · OnePersonCEO)'

function replaceRealName(value: string): string {
  return value.replace(REAL_NAME_PATTERN, PEN_NAME_CREDIT)
}

async function ensureDbDir(): Promise<void> {
  if (!existsSync(DB_DIR)) {
    await mkdir(DB_DIR, { recursive: true })
  }
}

async function writeCourses(courses: CourseProject[]): Promise<void> {
  await ensureDbDir()
  await writeFile(COURSES_FILE, JSON.stringify(courses, null, 2), 'utf-8')
}

async function readMigrationState(): Promise<Record<string, unknown>> {
  try {
    if (!existsSync(MIGRATIONS_FILE)) return {}
    return (JSON.parse(await readFile(MIGRATIONS_FILE, 'utf-8')) as Record<string, unknown>) || {}
  } catch {
    return {}
  }
}

async function markCourseMigrationApplied(key: string, meta: Record<string, unknown>): Promise<void> {
  await ensureDbDir()
  const state = await readMigrationState()
  state[key] = { appliedAt: new Date().toISOString(), ...meta }
  await writeFile(MIGRATIONS_FILE, JSON.stringify(state, null, 2), 'utf-8')
}

function applyThreeBrainQuickstartV2Migration(course: CourseProject): {
  course: CourseProject
  changed: boolean
} {
  const fresh = createThreeBrainAcademyCourse()
  const freshCh1 = fresh.sessions.find((s) => s.id === 'tb-ch1')
  let changed = false
  let nextSessions = course.sessions
  let nextTeachingKit = course.teachingKit

  const ch1Idx = Array.isArray(course.sessions)
    ? course.sessions.findIndex((s) => s.id === 'tb-ch1')
    : -1

  if (ch1Idx >= 0 && freshCh1) {
    const currentCh1 = course.sessions[ch1Idx]
    const hasQuickstartInCh1 =
      currentCh1.summary?.includes('/antigravity-quickstart') ||
      currentCh1.objectives?.some((o) => o.includes('/antigravity-quickstart')) ||
      currentCh1.topics?.some((t) => t.includes('/antigravity-quickstart')) ||
      currentCh1.workshopSteps?.some((w) => w.includes('/antigravity-quickstart'))

    if (!hasQuickstartInCh1) {
      const existingObjectives = Array.isArray(currentCh1.objectives)
        ? currentCh1.objectives
        : []
      const existingTopics = Array.isArray(currentCh1.topics) ? currentCh1.topics : []
      const existingSteps = Array.isArray(currentCh1.workshopSteps)
        ? currentCh1.workshopSteps
        : []

      const quickObjectives = freshCh1.objectives.filter(
        (o) => o.includes('/antigravity-quickstart') && !existingObjectives.includes(o)
      )
      const quickTopics = freshCh1.topics.filter(
        (t) => t.includes('/antigravity-quickstart') && !existingTopics.includes(t)
      )
      const quickSteps = freshCh1.workshopSteps.filter(
        (w) => w.includes('/antigravity-quickstart') && !existingSteps.includes(w)
      )

      const updatedCh1 = {
        ...currentCh1,
        summary: currentCh1.summary
          ? `${currentCh1.summary} (มีคู่มือหน้าจอจริง 14 นาทีสำหรับมือใหม่ที่ /antigravity-quickstart)`
          : freshCh1.summary,
        objectives: [...existingObjectives, ...quickObjectives],
        topics: [...existingTopics, ...quickTopics],
        workshopSteps: [...quickSteps, ...existingSteps],
      }

      nextSessions = course.sessions.map((s, idx) => (idx === ch1Idx ? updatedCh1 : s))
      changed = true
    }
  }

  if (!course.teachingKit) {
    nextTeachingKit = fresh.teachingKit
    changed = true
  } else {
    const currentChecklist = Array.isArray(course.teachingKit.instructorChecklist)
      ? course.teachingKit.instructorChecklist
      : []
    const hasChecklistQuickstart = currentChecklist.some((item) =>
      item.includes('/antigravity-quickstart')
    )

    const currentDemoSteps = Array.isArray(course.teachingKit.liveDemoSteps)
      ? course.teachingKit.liveDemoSteps
      : []
    const hasDemoQuickstart = currentDemoSteps.some((step) =>
      step.includes('/antigravity-quickstart')
    )

    let mergedChecklist = currentChecklist
    if (!hasChecklistQuickstart) {
      const quickChecklist = fresh.teachingKit.instructorChecklist.filter(
        (item) => item.includes('/antigravity-quickstart') && !currentChecklist.includes(item)
      )
      mergedChecklist =
        currentChecklist.length > 0
          ? [currentChecklist[0], ...quickChecklist, ...currentChecklist.slice(1)]
          : quickChecklist
    }

    let mergedDemoSteps = currentDemoSteps
    if (!hasDemoQuickstart) {
      const quickDemos = fresh.teachingKit.liveDemoSteps.filter(
        (step) => step.includes('/antigravity-quickstart') && !currentDemoSteps.includes(step)
      )
      const presenterIdx = currentDemoSteps.findIndex((step) =>
        step.includes('[Presenter Mode]')
      )
      mergedDemoSteps =
        presenterIdx >= 0
          ? [
              ...currentDemoSteps.slice(0, presenterIdx + 1),
              ...quickDemos,
              ...currentDemoSteps.slice(presenterIdx + 1),
            ]
          : [...quickDemos, ...currentDemoSteps]
    }

    if (!hasChecklistQuickstart || !hasDemoQuickstart) {
      nextTeachingKit = {
        ...course.teachingKit,
        instructorChecklist: mergedChecklist,
        liveDemoSteps: mergedDemoSteps,
      }
      changed = true
    }
  }

  if (!changed) {
    return { course, changed: false }
  }

  return {
    course: {
      ...course,
      sessions: nextSessions,
      teachingKit: nextTeachingKit,
    },
    changed: true,
  }
}

export async function getCourses(): Promise<CourseProject[]> {
  await ensureDbDir()
  if (!existsSync(COURSES_FILE)) {
    const seed = [
      createFlagshipPrototypeCourse(),
      createMinimalistSelfpreneurCourse(),
      createMinimalistVideoCourse(),
      createThreeBrainAcademyCourse(),
    ]
    await writeCourses(seed)
    await markCourseMigrationApplied(MINIMALIST_COURSE_MIGRATION_V1_KEY, {
      courseId: MINIMALIST_SELFPRENEUR_COURSE_ID,
    })
    await markCourseMigrationApplied(MINIMALIST_VIDEO_COURSE_MIGRATION_V1_KEY, {
      courseId: MINIMALIST_VIDEO_COURSE_ID,
    })
    await markCourseMigrationApplied(THREE_BRAIN_COURSE_MIGRATION_V1_KEY, {
      courseId: THREE_BRAIN_COURSE_ID,
    })
    await markCourseMigrationApplied(THREE_BRAIN_COURSE_MIGRATION_V2_KEY, {
      courseId: THREE_BRAIN_COURSE_ID,
      updated: false,
    })
    return seed
  }
  try {
    const raw = await readFile(COURSES_FILE, 'utf-8')
    const parsed = JSON.parse(raw) as CourseProject[]
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seed = [
        createFlagshipPrototypeCourse(),
        createMinimalistSelfpreneurCourse(),
        createMinimalistVideoCourse(),
        createThreeBrainAcademyCourse(),
      ]
      await writeCourses(seed)
      await markCourseMigrationApplied(MINIMALIST_COURSE_MIGRATION_V1_KEY, {
        courseId: MINIMALIST_SELFPRENEUR_COURSE_ID,
      })
      await markCourseMigrationApplied(MINIMALIST_VIDEO_COURSE_MIGRATION_V1_KEY, {
        courseId: MINIMALIST_VIDEO_COURSE_ID,
      })
      await markCourseMigrationApplied(THREE_BRAIN_COURSE_MIGRATION_V1_KEY, {
        courseId: THREE_BRAIN_COURSE_ID,
      })
      await markCourseMigrationApplied(THREE_BRAIN_COURSE_MIGRATION_V2_KEY, {
        courseId: THREE_BRAIN_COURSE_ID,
        updated: false,
      })
      return seed
    }

    // One-time migration for the flagship prototype course when upgrading from older seed versions
    let migrated = false
    const nextCourses = parsed.map((c) => {
      let updatedCourse = c
      if (c.id === FLAGSHIP_PROTOTYPE_ID) {
        const needsTitleMigration =
          c.title === 'ฉันนี่แหละประธานบริษัท 2.0: The AI-Native Solopreneur' || !c.seriesTitle
        const needsSlidesMigration = !c.slides || c.slides.length <= 60
        const needsStarterKitMigration = !c.starterKitFiles?.some(
          (f) => f.id === 'kit-agents-md'
        )
        if (needsTitleMigration || needsSlidesMigration || needsStarterKitMigration) {
          const fresh = createFlagshipPrototypeCourse()
          migrated = true

          let nextStarterKit = c.starterKitFiles
          if (needsStarterKitMigration) {
            const existingFiles = c.starterKitFiles || []
            const freshReadme = fresh.starterKitFiles.find((f) => f.id === 'kit-readme')
            const freshAgentsMd = fresh.starterKitFiles.find((f) => f.id === 'kit-agents-md')
            if (existingFiles.length === 0) {
              nextStarterKit = fresh.starterKitFiles
            } else {
              const updatedExisting = existingFiles.map((f) =>
                f.id === 'kit-readme' &&
                f.content.includes('The AI-Native Solopreneur') &&
                freshReadme
                  ? freshReadme
                  : f
              )
              if (freshAgentsMd) {
                const readmeIdx = updatedExisting.findIndex((f) => f.id === 'kit-readme')
                if (readmeIdx >= 0) {
                  nextStarterKit = [
                    ...updatedExisting.slice(0, readmeIdx + 1),
                    freshAgentsMd,
                    ...updatedExisting.slice(readmeIdx + 1),
                  ]
                } else {
                  nextStarterKit = [freshAgentsMd, ...updatedExisting]
                }
              } else {
                nextStarterKit = updatedExisting
              }
            }
          }

          updatedCourse = {
            ...c,
            ...(needsTitleMigration
              ? {
                  seriesTitle: fresh.seriesTitle,
                  title: fresh.title,
                  salesPage: c.salesPage
                    ? { ...c.salesPage, threeBrains: fresh.salesPage.threeBrains }
                    : fresh.salesPage,
                }
              : {}),
            ...(needsSlidesMigration ? { slides: fresh.slides } : {}),
            ...(needsStarterKitMigration ? { starterKitFiles: nextStarterKit } : {}),
          }
        }

        // Idempotent schedule migration: shift legacy 09:00–17:30 Run-of-Show to 10:00–17:00 without overwriting user copy edits
        const hasLegacyNineAmSchedule =
          updatedCourse.durationLabel?.includes('09:00') ||
          updatedCourse.sessions?.some(
            (s) => s.id === 'sec-1' && s.timeRange.startsWith('09:00')
          )
        if (hasLegacyNineAmSchedule) {
          const freshSchedule = createFlagshipPrototypeCourse()
          const freshById = new Map(freshSchedule.sessions.map((s) => [s.id, s]))
          migrated = true
          updatedCourse = {
            ...updatedCourse,
            durationLabel: freshSchedule.durationLabel,
            sessions: (updatedCourse.sessions || []).map((s) => {
              const target = freshById.get(s.id)
              if (!target) return s
              return {
                ...s,
                timeRange: target.timeRange,
                durationMinutes: target.durationMinutes,
                teachingMinutes: target.teachingMinutes,
                workshopMinutes: target.workshopMinutes,
              }
            }),
          }
        }

        // Idempotent pre-work wording sync: update pw-2 from legacy video note to PDF guide
        if (
          updatedCourse.preWorkChecklist?.some(
            (pw) =>
              pw.id === 'pw-2' &&
              pw.text.includes('คู่มือวิดีโอสั้น 3 นาที')
          )
        ) {
          migrated = true
          updatedCourse = {
            ...updatedCourse,
            preWorkChecklist: updatedCourse.preWorkChecklist.map((pw) =>
              pw.id === 'pw-2'
                ? {
                    ...pw,
                    text: 'ติดตั้งและลงชื่อเข้าใช้ Google Antigravity ล่วงหน้า (มี PDF ส่งก่อนวันเรียน)',
                  }
                : pw
            ),
          }
        }
      }

      // Idempotent pen-name migration: replace any legacy real-name credits without overwriting user edits
      const nextInstructor = updatedCourse.instructor
        ? replaceRealName(updatedCourse.instructor)
        : updatedCourse.instructor
      if (nextInstructor !== updatedCourse.instructor) {
        migrated = true
        updatedCourse = { ...updatedCourse, instructor: nextInstructor }
      }
      if (Array.isArray(updatedCourse.slides)) {
        let slidesChanged = false
        const nextSlides = updatedCourse.slides.map((sl) => {
          if (!Array.isArray(sl.bullets)) return sl
          const nextBullets = sl.bullets.map((b) => replaceRealName(b))
          const changed = nextBullets.some((b, idx) => b !== sl.bullets[idx])
          if (changed) {
            slidesChanged = true
            return { ...sl, bullets: nextBullets }
          }
          return sl
        })
        if (slidesChanged) {
          migrated = true
          updatedCourse = { ...updatedCourse, slides: nextSlides }
        }
      }

      return updatedCourse
    })

    // Idempotent one-time migration: seed Minimalist Selfpreneur (Book 1) modernized workshop into existing courses.json
    const migrationState = await readMigrationState()
    if (!migrationState[MINIMALIST_COURSE_MIGRATION_V1_KEY]) {
      const alreadyExists = nextCourses.some((c) => c.id === MINIMALIST_SELFPRENEUR_COURSE_ID)
      if (!alreadyExists) {
        nextCourses.unshift(createMinimalistSelfpreneurCourse())
        migrated = true
      }
      await markCourseMigrationApplied(MINIMALIST_COURSE_MIGRATION_V1_KEY, {
        courseId: MINIMALIST_SELFPRENEUR_COURSE_ID,
        inserted: !alreadyExists,
      })
    }

    // Idempotent one-time migration: seed Minimalist Selfpreneur 18-Episode Companion Video Course
    if (!migrationState[MINIMALIST_VIDEO_COURSE_MIGRATION_V1_KEY]) {
      const alreadyExists = nextCourses.some((c) => c.id === MINIMALIST_VIDEO_COURSE_ID)
      if (!alreadyExists) {
        nextCourses.unshift(createMinimalistVideoCourse())
        migrated = true
      }
      await markCourseMigrationApplied(MINIMALIST_VIDEO_COURSE_MIGRATION_V1_KEY, {
        courseId: MINIMALIST_VIDEO_COURSE_ID,
        inserted: !alreadyExists,
      })
    }

    // Idempotent one-time migration: seed 3-Brain OS Interactive Academy course
    if (!migrationState[THREE_BRAIN_COURSE_MIGRATION_V1_KEY]) {
      const alreadyExists = nextCourses.some((c) => c.id === THREE_BRAIN_COURSE_ID)
      if (!alreadyExists) {
        nextCourses.unshift(createThreeBrainAcademyCourse())
        migrated = true
      }
      await markCourseMigrationApplied(THREE_BRAIN_COURSE_MIGRATION_V1_KEY, {
        courseId: THREE_BRAIN_COURSE_ID,
        inserted: !alreadyExists,
      })
    }

    // Idempotent one-time migration v2: enrich tb-ch1 & teachingKit with 15-min Quickstart references without overwriting user edits
    let v2Updated = false
    if (!migrationState[THREE_BRAIN_COURSE_MIGRATION_V2_KEY]) {
      const targetIdx = nextCourses.findIndex((c) => c.id === THREE_BRAIN_COURSE_ID)
      if (targetIdx >= 0) {
        const res = applyThreeBrainQuickstartV2Migration(nextCourses[targetIdx])
        if (res.changed) {
          nextCourses[targetIdx] = res.course
          migrated = true
          v2Updated = true
        }
      }
    }

    if (migrated) {
      await writeCourses(nextCourses)
    }

    if (!migrationState[THREE_BRAIN_COURSE_MIGRATION_V2_KEY]) {
      await markCourseMigrationApplied(THREE_BRAIN_COURSE_MIGRATION_V2_KEY, {
        courseId: THREE_BRAIN_COURSE_ID,
        updated: v2Updated,
      })
    }

    return nextCourses.sort(
      (a, b) =>
        new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
    )
  } catch {
    const seed = [
      createFlagshipPrototypeCourse(),
      createMinimalistSelfpreneurCourse(),
      createMinimalistVideoCourse(),
      createThreeBrainAcademyCourse(),
    ]
    await writeCourses(seed)
    return seed
  }
}

export async function getCourseById(id: string): Promise<CourseProject | null> {
  const courses = await getCourses()
  return courses.find((c) => c.id === id) || null
}

export async function saveCourse(course: CourseProject): Promise<CourseProject> {
  const courses = await getCourses()
  const now = new Date().toISOString()
  const updated: CourseProject = {
    ...course,
    updatedAt: now,
    createdAt: course.createdAt || now,
  }
  const idx = courses.findIndex((c) => c.id === updated.id)
  if (idx >= 0) {
    courses[idx] = updated
  } else {
    courses.unshift(updated)
  }
  await writeCourses(courses)
  return updated
}

export async function deleteCourse(id: string): Promise<boolean> {
  const courses = await getCourses()
  const next = courses.filter((c) => c.id !== id)
  if (next.length === courses.length) return false
  await writeCourses(next)
  return true
}

export function createBlankCourse(params: {
  title: string
  bigIdea?: string
  format?: CourseProject['format']
  targetAudience?: string
}): CourseProject {
  const now = new Date().toISOString()
  const id = `course-${Date.now()}`
  const title = params.title.trim() || 'คอร์สใหม่'
  const bigIdea =
    params.bigIdea?.trim() || 'ใส่ Big Idea หลักของคอร์สนี้เพื่อเป็นจุดขายที่แตกต่าง'
  const format = params.format || 'workshop-1day'

  return {
    id,
    title,
    subtitle:
      format === 'workshop-1day'
        ? 'Workshop สด 1 วัน (10:00 – 17:00 น.)'
        : format === 'workshop-2day'
          ? 'Workshop สด 2 วันเข้มข้น'
          : 'คอร์สออนไลน์ภาคปฏิบัติ',
    bigIdea,
    format,
    durationLabel:
      format === 'workshop-1day'
        ? 'Workshop สด 1 วัน (10:00 – 17:00 น.)'
        : format === 'workshop-2day'
          ? 'Workshop สด 2 วัน'
          : 'คอร์สออนไลน์',
    instructor: 'เสวิญ (Saewin)',
    targetAudience: params.targetAudience?.trim() || 'เจ้าของธุรกิจและผู้ประกอบการยุค AI',
    status: 'draft',
    slideTheme: 'executive-blue',
    createdAt: now,
    updatedAt: now,
    preWorkChecklist: [
      { id: `pw-${Date.now()}-1`, text: 'เตรียมโน้ตบุ๊กและสายชาร์จ', required: true },
      { id: `pw-${Date.now()}-2`, text: 'ติดตั้ง Google Antigravity ล่วงหน้า', required: true },
    ],
    sessions: [
      {
        id: `sec-${Date.now()}-1`,
        timeRange: '09:00 – 10:30',
        title: 'Session 1: ปูพื้นฐาน Concept & พิมพ์เขียวหลัก',
        brainTag: 'ช่วงที่ 1',
        durationMinutes: 90,
        teachingMinutes: 60,
        workshopMinutes: 30,
        summary: 'ปูภาพรวมแนวคิดหลักและเป้าหมายของคอร์ส',
        objectives: ['เข้าใจกรอบความคิดหลักของคอร์ส', 'วางแผนเป้าหมายของตัวเองได้'],
        topics: ['เปิดเกมและภาพใหญ่ของคอร์ส', 'กรณีศึกษาจริง'],
        workshopTitle: 'Workshop 1: วางพิมพ์เขียว 1 หน้า',
        workshopSteps: ['กรอกเป้าหมายหลัก', 'แลกเปลี่ยนความคิดเห็นในห้อง'],
        deliverable: 'พิมพ์เขียว 1 หน้าจบ',
      },
    ],
    slides: [
      {
        id: `sl-${Date.now()}-1`,
        slideNo: 1,
        sessionId: `sec-${Date.now()}-1`,
        layout: 'hero',
        theme: 'executive-blue',
        kicker: 'COURSE STUDIO · 2026',
        title,
        subtitle: bigIdea,
        bullets: ['ออกแบบและสอนจริงอย่างมืออาชีพ'],
        speakerNotes: 'เปิดคอร์สด้วยการเล่าที่มาและเป้าหมายที่ผู้เรียนจะได้กลับบ้านวันนี้',
      },
    ],
    salesPage: {
      heroEyebrow: 'NEW COURSE · 2026',
      heroHeadline: bigIdea,
      heroSubheadline: `${title} — เรียนรู้แบบลงมือทำจริงพร้อมเครื่องมือและ Template ครบชุด`,
      heroCta: 'สมัครเรียน / จองที่นั่ง',
      painPointsTitle: 'ปัญหาที่คอร์สนี้เข้ามาช่วยแก้',
      painPoints: ['ปัญหาหลักข้อที่ 1 ของกลุ่มเป้าหมาย', 'ปัญหาหลักข้อที่ 2 ของกลุ่มเป้าหมาย'],
      bigIdeaTitle: 'ทำไมวิธีเดิมถึงไม่พออีกต่อไป?',
      bigIdeaStory: 'อธิบายแนวคิดใหม่และเหตุผลที่ผู้เรียนต้องลงมือสร้างระบบตั้งแต่วันนี้',
      threeBrains: [
        { brain: 'แกนที่ 1', role: 'Mindset & Strategy', description: 'วางกลยุทธ์ให้ถูกตั้งแต่ต้น' },
        { brain: 'แกนที่ 2', role: 'System & AI Tools', description: 'สร้างเครื่องมือและระบบทำงานแทน' },
        { brain: 'แกนที่ 3', role: 'Scale & Freedom', description: 'ขยายผลลัพธ์อย่างยั่งยืน' },
      ],
      deliverables: [
        { title: 'ชิ้นงานที่ 1', detail: 'พิมพ์เขียวที่นำไปใช้ได้ทันทีหลังจบคอร์ส' },
      ],
      whoIsFor: ['เจ้าของธุรกิจและผู้ที่ต้องการลงมือทำจริง'],
      whoIsNotFor: ['คนที่มองหาทางลัดโดยไม่ลงมือปฏิบัติ'],
      pricingTiers: [
        {
          id: `tier-${Date.now()}-1`,
          name: 'Early Bird',
          badge: 'แนะนำ',
          price: '9,900 บาท',
          originalPrice: '14,900 บาท',
          description: 'ราคาพิเศษสำหรับผู้สมัครกลุ่มแรก',
          features: ['เข้าเรียนครบทุกช่วง', 'รับ Workbook & Starter Kit ครบชุด'],
          highlighted: true,
        },
      ],
      guarantee: 'รับประกันความพึงพอใจ 100%',
      faqs: [
        {
          id: `faq-${Date.now()}-1`,
          question: 'ไม่มีพื้นฐานมาก่อนเรียนได้ไหม?',
          answer: 'เรียนได้ครับ คอร์สออกแบบให้ไล่ระดับจากง่ายไปลึกพร้อมมี Template ให้ทำตาม',
        },
      ],
    },
    launchPosts: [
      {
        id: `post-${Date.now()}-1`,
        channel: 'facebook',
        label: 'Facebook Launch Post',
        title: `เปิดตัวคอร์สใหม่: ${title}`,
        hook: bigIdea,
        body: `รายละเอียดคอร์ส ${title}\n\nเหมาะสำหรับ ${params.targetAudience || 'ผู้ประกอบการยุค AI'}`,
        cta: 'ทักแชทหรือคอมเมนต์เพื่อรับรายละเอียด Early Bird ครับ',
      },
    ],
    starterKitFiles: [
      {
        id: `kit-${Date.now()}-1`,
        path: 'README.md',
        folder: 'root',
        title: 'คู่มือเริ่มต้นใช้งาน',
        description: 'ไฟล์แนะนำสำหรับผู้เรียนในห้อง',
        content: `# ${title}\n\n> ${bigIdea}\n\n## วิธีเริ่มต้น\n1. เปิดโฟลเดอร์นี้ใน Google Antigravity\n2. ทำตามใบงานทีละขั้นตอน\n`,
      },
    ],
    teachingKit: {
      instructorChecklist: ['ส่ง Pre-Work Checklist ก่อนวันเรียน 3 วัน', 'เตรียม QR Code แจก Starter Kit'],
      roomEquipment: ['ปลั๊กพ่วงทุกโต๊ะ', 'Wi-Fi ความเร็วสูง', 'ไมค์ลอย'],
      liveDemoSteps: ['ทดสอบ Live Demo บนเครื่องผู้สอนก่อนเริ่ม 30 นาที'],
      thirtyDayRoadmap: [
        { week: 'สัปดาห์ที่ 1', focus: 'ลงมือติดตั้งระบบแรก', tasks: ['ทบทวนใบงานและเริ่มใช้งานจริง'] },
      ],
      upsellBridgeTitle: 'ก้าวต่อไปหลังจบคอร์ส',
      upsellBridgeScript: 'แนะนำโปรแกรมหรือคอร์สต่อยอดสำหรับผู้ที่ต้องการลงลึกเพิ่มเติม',
    },
  }
}
