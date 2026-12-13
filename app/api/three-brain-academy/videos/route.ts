import { existsSync } from 'fs'
import { mkdir, readFile, writeFile } from 'fs/promises'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'
import { ACADEMY_MISSIONS, parseVideoEmbedUrl } from '@/lib/threeBrainAcademyData'

const DB_DIR = path.join(process.cwd(), 'public', 'uploads', 'db')
const VIDEOS_DB_PATH = path.join(DB_DIR, 'three_brain_academy_videos.json')
const VALID_MISSION_IDS = new Set(ACADEMY_MISSIONS.map((m) => m.id))

async function readVideosMap(): Promise<Record<string, string>> {
  if (!existsSync(VIDEOS_DB_PATH)) {
    return {}
  }
  try {
    const raw = await readFile(VIDEOS_DB_PATH, 'utf8')
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {}
    }
    const clean: Record<string, string> = {}
    for (const [k, v] of Object.entries(parsed)) {
      if (VALID_MISSION_IDS.has(k) && typeof v === 'string' && v.trim()) {
        clean[k] = v.trim()
      }
    }
    return clean
  } catch {
    return {}
  }
}

export async function GET() {
  try {
    const videos = await readVideosMap()
    return NextResponse.json({ success: true, videos })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถโหลดรายการวิดีโอได้'
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      missionId?: unknown
      videoUrl?: unknown
    }

    const missionId = typeof body?.missionId === 'string' ? body.missionId.trim() : ''
    if (!VALID_MISSION_IDS.has(missionId)) {
      return NextResponse.json(
        {
          success: false,
          error: 'รหัสภารกิจไม่ถูกต้อง (รองรับเฉพาะ ch0 ถึง ch12)',
        },
        { status: 400 }
      )
    }

    if (typeof body?.videoUrl !== 'string') {
      return NextResponse.json(
        {
          success: false,
          error: 'รูปแบบข้อมูล videoUrl ไม่ถูกต้อง',
        },
        { status: 400 }
      )
    }

    const trimmedUrl = body.videoUrl.trim()
    if (trimmedUrl) {
      const parsed = parseVideoEmbedUrl(trimmedUrl)
      if (parsed.kind === 'invalid' || parsed.kind === 'none') {
        return NextResponse.json(
          {
            success: false,
            error:
              'ลิงก์วิดีโอไม่รองรับ กรุณาใช้ลิงก์ YouTube, Vimeo, Loom หรือไฟล์ .mp4/.webm/.mov ที่ถูกต้อง',
          },
          { status: 400 }
        )
      }
    }

    const videos = await readVideosMap()
    if (trimmedUrl) {
      videos[missionId] = trimmedUrl
    } else {
      delete videos[missionId]
    }

    await mkdir(DB_DIR, { recursive: true })
    await writeFile(VIDEOS_DB_PATH, JSON.stringify(videos, null, 2), 'utf8')

    return NextResponse.json({ success: true, videos })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถบันทึกลิงก์วิดีโอได้'
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    )
  }
}
