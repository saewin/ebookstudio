import { existsSync } from 'fs'
import { readFile } from 'fs/promises'
import path from 'path'
import type { Metadata } from 'next'
import {
  SHOT_ASSET_FILENAME_REGEX,
  VALID_SHOT_ID_SET,
  type QuickstartMediaState,
  type QuickstartShotId,
  type QuickstartShotMediaRecord,
} from '@/lib/antigravityQuickstartData'
import AntigravityQuickstartClient from './AntigravityQuickstartClient'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'คู่มือ 15 นาทีเริ่มใช้ Google Antigravity IDE — OnePersonCEO',
  description:
    'คู่มือหน้าจอจริง 15 นาทีสำหรับเจ้าของธุรกิจที่ไม่ได้จบสายไอที โดย เสวิญ (OnePersonCEO) และ อาจารย์โอ๋ พร้อมเว็บแอปตัวอย่างรันได้จริงและ Starter Kit ครบ 6 ไฟล์',
}

const MEDIA_DB_PATH = path.join(
  process.cwd(),
  'public',
  'uploads',
  'db',
  'antigravity_quickstart_media.json'
)

function createEmptyMediaState(): QuickstartMediaState {
  return {
    masterVideoUrl: '',
    shots: {},
  }
}

async function readInitialMediaState(): Promise<QuickstartMediaState> {
  if (!existsSync(MEDIA_DB_PATH)) {
    return createEmptyMediaState()
  }

  try {
    const raw = await readFile(MEDIA_DB_PATH, 'utf8')
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return createEmptyMediaState()
    }

    const record = parsed as Record<string, unknown>
    const masterVideoUrl =
      typeof record.masterVideoUrl === 'string'
        ? record.masterVideoUrl.trim()
        : ''

    const shots: Partial<Record<QuickstartShotId, QuickstartShotMediaRecord>> =
      {}
    if (
      record.shots &&
      typeof record.shots === 'object' &&
      !Array.isArray(record.shots)
    ) {
      for (const [shotKey, shotValue] of Object.entries(
        record.shots as Record<string, unknown>
      )) {
        if (
          !VALID_SHOT_ID_SET.has(shotKey) ||
          !shotValue ||
          typeof shotValue !== 'object' ||
          Array.isArray(shotValue)
        ) {
          continue
        }
        const entry = shotValue as Record<string, unknown>
        const assetFilename =
          typeof entry.assetFilename === 'string'
            ? entry.assetFilename.trim()
            : ''
        if (!SHOT_ASSET_FILENAME_REGEX.test(assetFilename)) {
          continue
        }
        shots[shotKey as QuickstartShotId] = {
          assetFilename,
          updatedAt:
            typeof entry.updatedAt === 'string'
              ? entry.updatedAt
              : new Date(0).toISOString(),
          originalName:
            typeof entry.originalName === 'string'
              ? entry.originalName
              : assetFilename,
        }
      }
    }

    return {
      masterVideoUrl,
      shots,
    }
  } catch {
    return createEmptyMediaState()
  }
}

export default async function AntigravityQuickstartPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>
}) {
  const params = await searchParams
  const initialMode = params?.mode === 'studio' ? 'studio' : 'learner'
  const initialMedia = await readInitialMediaState()

  return (
    <AntigravityQuickstartClient
      initialMode={initialMode}
      initialMedia={initialMedia}
    />
  )
}
