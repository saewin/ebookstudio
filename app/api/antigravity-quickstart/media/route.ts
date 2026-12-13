import { existsSync } from 'fs'
import { mkdir, readFile, unlink, writeFile } from 'fs/promises'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'
import {
  ALLOWED_SHOT_IMAGE_MIME_SET,
  MAX_SHOT_FILE_BYTES,
  QUICKSTART_MEDIA_API_PATH,
  SHOT_ASSET_FILENAME_REGEX,
  VALID_SHOT_ID_SET,
  type QuickstartMediaState,
  type QuickstartShotId,
  type QuickstartShotMediaRecord,
} from '@/lib/antigravityQuickstartData'
import { parseVideoEmbedUrl } from '@/lib/threeBrainAcademyData'

const DB_DIR = path.join(process.cwd(), 'public', 'uploads', 'db')
const MEDIA_DB_PATH = path.join(DB_DIR, 'antigravity_quickstart_media.json')
const ASSETS_DIR = path.join(
  process.cwd(),
  'public',
  'uploads',
  'antigravity-quickstart'
)

const MIME_TO_EXT: Record<string, 'png' | 'jpg' | 'webp'> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
}

const EXT_TO_MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
}

function emptyMediaState(): QuickstartMediaState {
  return {
    masterVideoUrl: '',
    shots: {},
  }
}

function isValidShotAssetFilename(filename: string): boolean {
  if (!filename || filename !== path.basename(filename)) {
    return false
  }
  if (
    filename.includes('..') ||
    filename.includes('/') ||
    filename.includes('\\')
  ) {
    return false
  }
  return SHOT_ASSET_FILENAME_REGEX.test(filename)
}

function detectImageTypeFromMagicBytes(
  buf: Buffer
): 'image/png' | 'image/jpeg' | 'image/webp' | null {
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png'
  }

  // JPEG: FF D8 FF
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg'
  }

  // WebP: RIFF....WEBP
  if (
    buf.length >= 12 &&
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return 'image/webp'
  }

  return null
}

async function readMediaState(): Promise<QuickstartMediaState> {
  if (!existsSync(MEDIA_DB_PATH)) {
    return emptyMediaState()
  }

  try {
    const raw = await readFile(MEDIA_DB_PATH, 'utf8')
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return emptyMediaState()
    }

    const record = parsed as Record<string, unknown>
    const masterVideoUrl =
      typeof record.masterVideoUrl === 'string'
        ? record.masterVideoUrl.trim()
        : ''

    const cleanShots: Partial<Record<QuickstartShotId, QuickstartShotMediaRecord>> =
      {}
    if (
      record.shots &&
      typeof record.shots === 'object' &&
      !Array.isArray(record.shots)
    ) {
      for (const [shotKey, shotVal] of Object.entries(
        record.shots as Record<string, unknown>
      )) {
        if (
          !VALID_SHOT_ID_SET.has(shotKey) ||
          !shotVal ||
          typeof shotVal !== 'object' ||
          Array.isArray(shotVal)
        ) {
          continue
        }
        const entry = shotVal as Record<string, unknown>
        const assetFilename =
          typeof entry.assetFilename === 'string'
            ? entry.assetFilename.trim()
            : ''
        if (!isValidShotAssetFilename(assetFilename)) {
          continue
        }
        cleanShots[shotKey as QuickstartShotId] = {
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
      shots: cleanShots,
    }
  } catch {
    return emptyMediaState()
  }
}

async function writeMediaState(state: QuickstartMediaState): Promise<void> {
  await mkdir(DB_DIR, { recursive: true })
  await writeFile(MEDIA_DB_PATH, JSON.stringify(state, null, 2), 'utf8')
}

async function safeRemoveAssetFile(assetFilename: string): Promise<void> {
  if (!isValidShotAssetFilename(assetFilename)) {
    return
  }
  const assetsRoot = path.resolve(ASSETS_DIR)
  const targetPath = path.resolve(assetsRoot, path.basename(assetFilename))
  if (!targetPath.startsWith(`${assetsRoot}${path.sep}`)) {
    return
  }
  try {
    await unlink(targetPath)
  } catch {
    // Ignore missing files on cleanup
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl

  if (searchParams.has('asset')) {
    const rawAsset = (searchParams.get('asset') ?? '').trim()
    if (!isValidShotAssetFilename(rawAsset)) {
      return NextResponse.json(
        {
          success: false,
          error:
            'ชื่อไฟล์ภาพไม่ถูกต้อง (ต้องเป็นรูปแบบ shot-01-<timestamp>.png|jpg|jpeg|webp)',
        },
        { status: 400 }
      )
    }

    const safeName = path.basename(rawAsset)
    const assetsRoot = path.resolve(ASSETS_DIR)
    const filePath = path.resolve(assetsRoot, safeName)
    if (!filePath.startsWith(`${assetsRoot}${path.sep}`)) {
      return NextResponse.json(
        { success: false, error: 'ชื่อไฟล์ภาพไม่ถูกต้อง' },
        { status: 400 }
      )
    }

    try {
      const fileBuffer = await readFile(filePath)
      const ext = path.extname(safeName).toLowerCase()
      const contentType = EXT_TO_MIME[ext] || 'application/octet-stream'

      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': contentType,
          'Cache-Control': 'public, max-age=31536000, immutable',
          'X-Content-Type-Options': 'nosniff',
        },
      })
    } catch {
      return NextResponse.json(
        { success: false, error: 'ไม่พบไฟล์ภาพที่ต้องการ' },
        { status: 404 }
      )
    }
  }

  try {
    const state = await readMediaState()
    return NextResponse.json({
      success: true,
      masterVideoUrl: state.masterVideoUrl,
      shots: state.shots,
    })
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'ไม่สามารถโหลดสถานะสื่อได้'
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = (await request.json()) as { masterVideoUrl?: unknown }
    if (typeof body?.masterVideoUrl !== 'string') {
      return NextResponse.json(
        {
          success: false,
          error: 'รูปแบบข้อมูล masterVideoUrl ไม่ถูกต้อง',
        },
        { status: 400 }
      )
    }

    const trimmedUrl = body.masterVideoUrl.trim()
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

    const state = await readMediaState()
    state.masterVideoUrl = trimmedUrl
    await writeMediaState(state)

    return NextResponse.json({
      success: true,
      masterVideoUrl: state.masterVideoUrl,
      shots: state.shots,
    })
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'ไม่สามารถบันทึกลิงก์วิดีโอได้'
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const rawShotId = formData.get('shotId')
    const rawFile = formData.get('file')

    const shotId = typeof rawShotId === 'string' ? rawShotId.trim() : ''
    if (!VALID_SHOT_ID_SET.has(shotId)) {
      return NextResponse.json(
        {
          success: false,
          error: 'รหัสช็อตไม่ถูกต้อง (รองรับเฉพาะ shot-01 ถึง shot-12)',
        },
        { status: 400 }
      )
    }

    if (
      !rawFile ||
      typeof rawFile === 'string' ||
      typeof rawFile.arrayBuffer !== 'function'
    ) {
      return NextResponse.json(
        {
          success: false,
          error: 'กรุณาแนบไฟล์ภาพหน้าจอ (PNG, JPG หรือ WebP)',
        },
        { status: 400 }
      )
    }

    if (rawFile.size <= 0) {
      return NextResponse.json(
        { success: false, error: 'ไฟล์ภาพว่างเปล่า' },
        { status: 400 }
      )
    }

    if (rawFile.size > MAX_SHOT_FILE_BYTES) {
      return NextResponse.json(
        {
          success: false,
          error: 'ขนาดไฟล์เกินกำหนด (รองรับสูงสุด 10 MB ต่อช็อต)',
        },
        { status: 400 }
      )
    }

    const declaredMime = (rawFile.type || '').toLowerCase()
    if (!ALLOWED_SHOT_IMAGE_MIME_SET.has(declaredMime)) {
      return NextResponse.json(
        {
          success: false,
          error: 'รองรับเฉพาะไฟล์ภาพ PNG, JPG หรือ WebP เท่านั้น',
        },
        { status: 400 }
      )
    }

    const buffer = Buffer.from(await rawFile.arrayBuffer())
    const detectedMime = detectImageTypeFromMagicBytes(buffer)
    if (!detectedMime || detectedMime !== declaredMime) {
      return NextResponse.json(
        {
          success: false,
          error:
            'เนื้อหาไฟล์ไม่ตรงกับชนิดภาพ PNG, JPG หรือ WebP ที่อนุญาต',
        },
        { status: 400 }
      )
    }

    const ext = MIME_TO_EXT[detectedMime]
    const assetFilename = `${shotId}-${Date.now()}.${ext}`
    if (!isValidShotAssetFilename(assetFilename)) {
      return NextResponse.json(
        { success: false, error: 'ไม่สามารถสร้างชื่อไฟล์ภาพที่ปลอดภัยได้' },
        { status: 500 }
      )
    }

    const state = await readMediaState()
    const previousRecord = state.shots[shotId as QuickstartShotId]

    await mkdir(ASSETS_DIR, { recursive: true })
    const assetsRoot = path.resolve(ASSETS_DIR)
    const destPath = path.resolve(assetsRoot, assetFilename)
    if (!destPath.startsWith(`${assetsRoot}${path.sep}`)) {
      return NextResponse.json(
        { success: false, error: 'เส้นทางจัดเก็บไฟล์ไม่ถูกต้อง' },
        { status: 400 }
      )
    }

    await writeFile(destPath, buffer)

    if (previousRecord && previousRecord.assetFilename !== assetFilename) {
      await safeRemoveAssetFile(previousRecord.assetFilename)
    }

    const safeOriginalName =
      path.basename(rawFile.name || assetFilename).slice(0, 120) ||
      assetFilename
    const nextRecord: QuickstartShotMediaRecord = {
      assetFilename,
      updatedAt: new Date().toISOString(),
      originalName: safeOriginalName,
    }

    state.shots[shotId as QuickstartShotId] = nextRecord
    await writeMediaState(state)

    return NextResponse.json({
      success: true,
      shotId,
      assetFilename,
      assetUrl: `${QUICKSTART_MEDIA_API_PATH}?asset=${encodeURIComponent(assetFilename)}`,
      record: nextRecord,
      masterVideoUrl: state.masterVideoUrl,
      shots: state.shots,
    })
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'ไม่สามารถอัปโหลดไฟล์ภาพได้'
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    let shotId = (request.nextUrl.searchParams.get('shotId') ?? '').trim()

    if (!shotId) {
      try {
        const body = (await request.json()) as { shotId?: unknown }
        if (typeof body?.shotId === 'string') {
          shotId = body.shotId.trim()
        }
      } catch {
        // Ignore empty or non-JSON body when checking query param
      }
    }

    if (!VALID_SHOT_ID_SET.has(shotId)) {
      return NextResponse.json(
        {
          success: false,
          error: 'รหัสช็อตไม่ถูกต้อง (รองรับเฉพาะ shot-01 ถึง shot-12)',
        },
        { status: 400 }
      )
    }

    const state = await readMediaState()
    const existing = state.shots[shotId as QuickstartShotId]
    if (existing) {
      await safeRemoveAssetFile(existing.assetFilename)
      delete state.shots[shotId as QuickstartShotId]
      await writeMediaState(state)
    }

    return NextResponse.json({
      success: true,
      deletedShotId: shotId,
      masterVideoUrl: state.masterVideoUrl,
      shots: state.shots,
    })
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'ไม่สามารถลบภาพหน้าจอได้'
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    )
  }
}
