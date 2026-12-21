import path from 'path'
import { readFile, writeFile, mkdir, copyFile } from 'fs/promises'
import { existsSync } from 'fs'
import { sanitizeBookContent } from './sanitize'
import type { Chapter, ChapterIndexItem, Project } from './localDb'
import { chatToCashChapters } from './books/chatToCash'

export const CHAT_TO_CASH_BOOK_ID = '2026c2c4-b00k-4a20-9000-000000000004'
export const CHAT_TO_CASH_MIGRATION_V1_KEY = 'chat_to_cash_book_seed_v1'
export const CHAT_TO_CASH_MIGRATION_V2_KEY = 'chat_to_cash_book_title_cover_v2'
export const CHAT_TO_CASH_MIGRATION_V3_KEY = 'chat_to_cash_book_title_v3'

export const CHAT_TO_CASH_COVER_FILENAME = 'chat-to-cash-cover-bg.jpg'
export const CHAT_TO_CASH_COVER_URL = `/api/uploads/${CHAT_TO_CASH_COVER_FILENAME}`

export const CHAT_TO_CASH_PROJECT_TEMPLATE: Omit<
  Project,
  'createdAt' | 'updatedAt' | 'lastEditedTime'
> = {
  id: CHAT_TO_CASH_BOOK_ID,
  title: 'เปลี่ยนแชทให้เป็นเงินสดและลูกค้าตลอดชีพ แบบอัตโนมัติ',
  status: 'Reviewing',
  theme:
    'เปลี่ยนแชทให้เป็นเงินสดและลูกค้าตลอดชีพ แบบอัตโนมัติ — คู่มือ 12 บท + คำนำ + ภาคผนวก ครอบคลุมตัวเลขจริงต่อหัว, Neuro Closing, Dark vs Ethical Marketing, RFM / eRFM / RSV, Hot-Warm-Cold, แปลง 7 จังหวะ Call Center สู่ Messenger, คลังสคริปต์ไร้ลิงก์, กฎกันบล็อก 2026, 3 โหมด (Study / Hybrid 2 นาที / Full AI), Self-Improving AI Loop, Vibe Coding บน Google Antigravity และคู่มือต่อ API Key 13 ภาพ',
  audience:
    'ผู้ประกอบการคนเดียว เจ้าของร้านออนไลน์ ผู้ให้บริการความรู้ ที่ปรึกษา และ SME ที่มีแชทค้างหรือยิงแอดเข้าแชทได้แล้วแต่อยากปิดการขายและปลุกลูกค้าเก่ากลับมาซื้อซ้ำอย่างปลอดภัย',
  tone: 'Pragmatic Founder How-To — ภาษาคนธรรมดา อ่านสนุก ตรงประเด็น เหมือนพี่ชายที่ทำธุรกิจและคอลเซ็นเตอร์มา 25 ปีมานั่งสอนทีละขั้น (เสวิญ · OnePersonCEO)',
  coverImageUrl: CHAT_TO_CASH_COVER_URL,
  backCoverUrl: null,
  extraInfo: {
    subtitle: 'เปลี่ยนแชทให้เป็นเงินสดและลูกค้าตลอดชีพ แบบอัตโนมัติ',
    roleOfBook: 'Book 4 — Chat-to-Cash Playbook (OnePersonCEO)',
    coreMessage:
      'เงินก้อนใหญ่ที่สุดมักนอนเงียบอยู่ในแชทเก่า — ใช้จิตวิทยาการปิดการขาย + RFM/RSV + AI ที่ฉลาดขึ้นได้เองโดยไม่ใช้ n8n',
    authorPenName: 'เสวิญ (Saewin · OnePersonCEO)',
    starterKitPath: 'demo-apps/chat-to-cash-starter/',
  },
}

async function readJsonArraySafe<T>(filePath: string): Promise<T[]> {
  try {
    if (!existsSync(filePath)) return []
    const raw = await readFile(filePath, 'utf-8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export interface ChatToCashSeedResult {
  applied: boolean
  reason: string
  projectId: string
  createdChapterCount: number
  upgradedChapterCount: number
}

/**
 * Idempotent one-time migration (v1: 14 sections — Preface + Ch.1–12 + Appendix)
 * for Book 4: "ปิดการขาย & ปลุกลูกค้าเก่าในแชทด้วย AI".
 * Locks with CHAT_TO_CASH_MIGRATION_V1_KEY so future user edits are never overwritten.
 */
export async function runChatToCashBookSeedMigration(
  dbDir: string
): Promise<ChatToCashSeedResult> {
  const migrationsFile = path.join(dbDir, 'migrations_state.json')
  const projectsFile = path.join(dbDir, 'projects.json')
  const chaptersIndexFile = path.join(dbDir, 'chapters_index.json')
  const chaptersDir = path.join(dbDir, 'chapters')

  if (!existsSync(dbDir)) {
    await mkdir(dbDir, { recursive: true })
  }
  if (!existsSync(chaptersDir)) {
    await mkdir(chaptersDir, { recursive: true })
  }

  let migrationState: Record<string, unknown> = {}
  try {
    if (existsSync(migrationsFile)) {
      migrationState = JSON.parse(await readFile(migrationsFile, 'utf-8')) || {}
    }
  } catch {
    migrationState = {}
  }

  const uploadsDir = path.dirname(dbDir)
  const coverSrc = path.join(process.cwd(), 'public', 'images', CHAT_TO_CASH_COVER_FILENAME)
  const coverDest = path.join(uploadsDir, CHAT_TO_CASH_COVER_FILENAME)
  if (!existsSync(uploadsDir)) {
    await mkdir(uploadsDir, { recursive: true })
  }
  if (existsSync(coverSrc) && !existsSync(coverDest)) {
    await copyFile(coverSrc, coverDest)
  }

  if (migrationState[CHAT_TO_CASH_MIGRATION_V3_KEY]) {
    return {
      applied: false,
      reason: 'already_applied_v3',
      projectId: CHAT_TO_CASH_BOOK_ID,
      createdChapterCount: 0,
      upgradedChapterCount: 0,
    }
  }

  const now = new Date().toISOString()
  const projects = await readJsonArraySafe<Project>(projectsFile)
  const existingProjIdx = projects.findIndex((p) => p.id === CHAT_TO_CASH_BOOK_ID)
  const v1Done = Boolean(migrationState[CHAT_TO_CASH_MIGRATION_V1_KEY])

  if (existingProjIdx < 0) {
    const newProject: Project = {
      ...CHAT_TO_CASH_PROJECT_TEMPLATE,
      lastEditedTime: now,
      createdAt: now,
      updatedAt: now,
    }
    await writeFile(
      projectsFile,
      JSON.stringify([newProject, ...projects], null, 2),
      'utf-8'
    )
  } else {
    const existing = projects[existingProjIdx]
    const needsTitleUpgrade =
      !existing.title ||
      existing.title === 'ปิดการขาย & ปลุกลูกค้าเก่าในแชทด้วย AI' ||
      existing.title === 'ปิดการขาย & ปลุกลูกค้าเก่าในแชทด้วย AI: เปลี่ยนแชทให้เป็นเงินสดและลูกค้าตลอดชีพ แบบอัตโนมัติ'
    projects[existingProjIdx] = {
      ...existing,
      title: needsTitleUpgrade ? CHAT_TO_CASH_PROJECT_TEMPLATE.title : existing.title,
      coverImageUrl: existing.coverImageUrl || CHAT_TO_CASH_COVER_URL,
      theme: CHAT_TO_CASH_PROJECT_TEMPLATE.theme,
      audience: CHAT_TO_CASH_PROJECT_TEMPLATE.audience,
      tone: CHAT_TO_CASH_PROJECT_TEMPLATE.tone,
      updatedAt: now,
      lastEditedTime: now,
    }
    await writeFile(projectsFile, JSON.stringify(projects, null, 2), 'utf-8')
  }

  // If v1 already seeded chapters, lock v3 title upgrade without overwriting user chapter edits.
  if (v1Done) {
    migrationState[CHAT_TO_CASH_MIGRATION_V3_KEY] = {
      appliedAt: now,
      projectId: CHAT_TO_CASH_BOOK_ID,
      title: CHAT_TO_CASH_PROJECT_TEMPLATE.title,
      coverImageUrl: CHAT_TO_CASH_COVER_URL,
    }
    await writeFile(migrationsFile, JSON.stringify(migrationState, null, 2), 'utf-8')
    return {
      applied: true,
      reason: 'upgraded_title_v3',
      projectId: CHAT_TO_CASH_BOOK_ID,
      createdChapterCount: 0,
      upgradedChapterCount: 0,
    }
  }

  const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile)
  let createdChapterCount = 0
  let upgradedChapterCount = 0

  for (const seedChap of chatToCashChapters) {
    const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`)
    const cleanedContent = sanitizeBookContent(seedChap.content)
    const cleanedTakeaways = sanitizeBookContent(seedChap.keyTakeaways)
    const cleanedTerminology = sanitizeBookContent(seedChap.keyTerminology)

    let existingChapter: Chapter | null = null
    if (existsSync(chapterFilePath)) {
      try {
        existingChapter = JSON.parse(await readFile(chapterFilePath, 'utf-8'))
      } catch {
        existingChapter = null
      }
    }

    const chapterRecord: Chapter = {
      ...(existingChapter || {}),
      id: seedChap.id,
      projectId: CHAT_TO_CASH_BOOK_ID,
      title: seedChap.title,
      chapterNo: seedChap.chapterNo,
      status: existingChapter?.status || 'Reviewing',
      content: cleanedContent,
      hasContent: Boolean(cleanedContent.trim()),
      keyTakeaways: cleanedTakeaways,
      keyTerminology: cleanedTerminology,
      createdAt: existingChapter?.createdAt || now,
      updatedAt: now,
    }

    await writeFile(
      chapterFilePath,
      JSON.stringify(chapterRecord, null, 2),
      'utf-8'
    )

    if (existingChapter) {
      upgradedChapterCount++
    } else {
      createdChapterCount++
    }

    const existingIdx = index.findIndex((i) => i.id === seedChap.id)
    const indexEntry: ChapterIndexItem = {
      id: chapterRecord.id,
      projectId: chapterRecord.projectId,
      chapterNo: chapterRecord.chapterNo,
      title: chapterRecord.title,
      status: chapterRecord.status,
      hasContent: chapterRecord.hasContent,
      updatedAt: now,
    }
    if (existingIdx >= 0) {
      index[existingIdx] = indexEntry
    } else {
      index.push(indexEntry)
    }
  }

  await writeFile(chaptersIndexFile, JSON.stringify(index, null, 2), 'utf-8')

  migrationState[CHAT_TO_CASH_MIGRATION_V1_KEY] = {
    appliedAt: now,
    projectId: CHAT_TO_CASH_BOOK_ID,
    title: CHAT_TO_CASH_PROJECT_TEMPLATE.title,
    chapterCount: chatToCashChapters.length,
    createdChapterCount,
    upgradedChapterCount,
  }
  migrationState[CHAT_TO_CASH_MIGRATION_V2_KEY] = {
    appliedAt: now,
    projectId: CHAT_TO_CASH_BOOK_ID,
    title: CHAT_TO_CASH_PROJECT_TEMPLATE.title,
    coverImageUrl: CHAT_TO_CASH_COVER_URL,
  }
  migrationState[CHAT_TO_CASH_MIGRATION_V3_KEY] = {
    appliedAt: now,
    projectId: CHAT_TO_CASH_BOOK_ID,
    title: CHAT_TO_CASH_PROJECT_TEMPLATE.title,
    coverImageUrl: CHAT_TO_CASH_COVER_URL,
  }
  await writeFile(
    migrationsFile,
    JSON.stringify(migrationState, null, 2),
    'utf-8'
  )

  return {
    applied: true,
    reason: 'seeded_chat_to_cash_v1',
    projectId: CHAT_TO_CASH_BOOK_ID,
    createdChapterCount,
    upgradedChapterCount,
  }
}
