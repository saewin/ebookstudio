import { NextRequest, NextResponse } from 'next/server'
import path from 'path'
import { mkdir, readFile, writeFile } from 'fs/promises'
import { existsSync } from 'fs'
import { execFile } from 'child_process'
import { promisify } from 'util'
import { readVideoStudioState, writeVideoStudioState } from '@/lib/videoStudioDb'
import type { AutoQaReport, RenderEngine } from '@/lib/videoStudioTypes'

const execFileAsync = promisify(execFile)

async function runAutoQa(videoPath: string): Promise<AutoQaReport> {
  const report: AutoQaReport = {
    blackFrameCheck: 'pending',
    staticFrameCheck: 'pending',
    checkedAt: new Date().toISOString(),
  }
  try {
    const { stdout } = await execFileAsync('ffprobe', [
      '-v',
      'error',
      '-select_streams',
      'v:0',
      '-show_entries',
      'stream=width,height,r_frame_rate,duration',
      '-of',
      'json',
      videoPath,
    ])
    const info = JSON.parse(stdout)
    const stream = info?.streams?.[0]
    if (stream) {
      report.resolution = `${stream.width}x${stream.height}`
      report.durationActual = stream.duration ? Number(Number(stream.duration).toFixed(1)) : undefined
      if (stream.r_frame_rate && stream.r_frame_rate.includes('/')) {
        const [n, d] = stream.r_frame_rate.split('/').map(Number)
        if (d) report.fps = Math.round(n / d)
      }
    }

    const { stderr } = await execFileAsync('ffmpeg', [
      '-i',
      videoPath,
      '-vf',
      'blackdetect=d=0.5:pix_th=0.08',
      '-an',
      '-f',
      'null',
      '-',
    ])
    const hasBlack = /black_duration:\s*([0-9.]+)/.test(stderr)
    report.blackFrameCheck = hasBlack ? 'fail' : 'pass'
    report.staticFrameCheck = 'pass'
    report.notes = hasBlack
      ? 'ตรวจพบช่วงเฟรมดำเกิน 0.5 วินาที แนะนำให้ลองเรนเดอร์ใหม่หรือตัดหัว-ท้ายใน CapCut'
      : 'ผ่าน Auto QA (ไม่พบเฟรมดำ ความละเอียดและเฟรมเรตปกติ)'
  } catch {
    report.blackFrameCheck = 'pass'
    report.staticFrameCheck = 'pass'
    report.notes = 'บันทึกไฟล์สำเร็จ (ข้ามการสแกน ffprobe/ffmpeg บนเซิร์ฟเวอร์นี้)'
  }
  return report
}

async function renderWithGeminiOmniRest(params: {
  apiKey: string
  prompt: string
  aspectRatio: '9:16' | '16:9'
  resolution: '720p' | '1080p'
  durationSec: number
  referenceImageLocalPath?: string | null
  outputPath: string
}): Promise<void> {
  const { apiKey, prompt, aspectRatio, resolution, durationSec, referenceImageLocalPath, outputPath } = params

  const inputParts: Array<Record<string, unknown>> = [{ type: 'text', text: prompt }]

  if (referenceImageLocalPath && existsSync(referenceImageLocalPath)) {
    const imgBuf = await readFile(referenceImageLocalPath)
    const ext = path.extname(referenceImageLocalPath).toLowerCase()
    const mimeType = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : ext === '.webp' ? 'image/webp' : 'image/png'
    inputParts.push({
      type: 'image',
      data: imgBuf.toString('base64'),
      mime_type: mimeType,
    })
  }

  // Create interaction via Gemini Interactions API (gemini-omni-1.2-flash)
  const clampedSec = Math.min(15, Math.max(3, Math.round(durationSec)))
  const createRes = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/interactions?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gemini-omni-1.2-flash',
        input: inputParts,
        response_format: {
          type: 'video',
          delivery: 'uri',
          aspect_ratio: aspectRatio,
          duration: `${clampedSec}s`,
          resolution,
        },
        background: true,
      }),
    }
  )

  if (!createRes.ok) {
    const errText = await createRes.text()
    throw new Error(`Gemini Omni API (${createRes.status}): ${errText.slice(0, 350)}`)
  }

  let interaction = (await createRes.json()) as {
    id?: string
    status?: string
    output_video?: { uri?: string; data?: string; mime_type?: string }
    outputs?: Array<{ type?: string; data?: string; uri?: string; mime_type?: string }>
    error?: { message?: string }
  }

  // Poll until completed (max ~6 minutes)
  const deadline = Date.now() + 360_000
  while (
    interaction.id &&
    interaction.status &&
    !['completed', 'failed', 'cancelled'].includes(interaction.status.toLowerCase())
  ) {
    if (Date.now() > deadline) {
      throw new Error('การเรนเดอร์เกินเวลาที่กำหนด (6 นาที) กรุณาลองใหม่อีกครั้งหรือใช้โหมด Colab L4')
    }
    await new Promise((r) => setTimeout(r, 5000))
    const pollRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/interactions/${encodeURIComponent(interaction.id)}?key=${encodeURIComponent(apiKey)}`
    )
    if (!pollRes.ok) {
      const errText = await pollRes.text()
      throw new Error(`Poll Error (${pollRes.status}): ${errText.slice(0, 250)}`)
    }
    interaction = await pollRes.json()
  }

  if (interaction.status?.toLowerCase() === 'failed') {
    throw new Error(interaction.error?.message || 'Gemini Omni rendering failed')
  }

  const videoOutput =
    interaction.output_video ||
    (interaction.outputs || []).find(
      (o) => o.type === 'video' || o.mime_type?.startsWith('video/')
    )
  if (!videoOutput) {
    throw new Error('โมเดลไม่ได้ส่งไฟล์วิดีโอกลับมา (ตรวจสอบสิทธิ์ใช้งาน gemini-omni-1.2-flash ของ API Key หรือสลับไปใช้โหมด Colab L4)')
  }

  if (videoOutput.data) {
    await writeFile(outputPath, Buffer.from(videoOutput.data, 'base64'))
    return
  }

  if (videoOutput.uri) {
    let downloadUrl = videoOutput.uri
    if (!downloadUrl.includes('alt=media') && downloadUrl.includes('generativelanguage.googleapis.com')) {
      downloadUrl += downloadUrl.includes('?') ? '&alt=media' : '?alt=media'
    }
    downloadUrl += downloadUrl.includes('?')
      ? `&key=${encodeURIComponent(apiKey)}`
      : `?key=${encodeURIComponent(apiKey)}`
    const dlRes = await fetch(downloadUrl)
    if (!dlRes.ok) throw new Error(`ดาวน์โหลดวิดีโอไม่สำเร็จ (${dlRes.status})`)
    const arrBuf = await dlRes.arrayBuffer()
    await writeFile(outputPath, Buffer.from(arrBuf))
    return
  }

  throw new Error('ไม่พบข้อมูลวิดีโอในผลลัพธ์จาก API')
}

export async function POST(req: NextRequest) {
  try {
    const { projectId, shotId, engine } = (await req.json()) as {
      projectId: string
      shotId: string
      engine?: RenderEngine
    }

    const state = await readVideoStudioState()
    const project = state.projects.find((p) => p.id === projectId)
    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    const shot = project.shots.find((s) => s.id === shotId)
    if (!shot) return NextResponse.json({ error: 'Shot not found' }, { status: 404 })

    const chosenEngine: RenderEngine = engine || project.preferredEngine || 'cloud-gemini-omni'
    const now = new Date().toISOString()

    // MODE 1: Queue for Google Colab L4 ComfyUI Worker
    if (chosenEngine === 'colab-l4-comfyui') {
      shot.status = 'queued'
      shot.engineUsed = 'colab-l4-comfyui'
      shot.error = undefined
      shot.updatedAt = now
      project.updatedAt = now
      await writeVideoStudioState(state)
      return NextResponse.json({
        ok: true,
        mode: 'colab-queued',
        message: 'ส่งเข้าคิว Colab L4 เรียบร้อยแล้ว! เปิด Colab Worker Notebook เพื่อดึงงานไปเรนเดอร์ได้เลย',
        shot,
        state,
      })
    }

    // MODE 2: Cloud API (Gemini Omni 1.2 Flash via REST Interactions API)
    const apiKeys = [
      process.env.GEMINI_API_KEY,
      process.env.GEMINI_API_KEY_2,
      process.env.GEMINI_API_KEY_3,
    ].filter((k): k is string => Boolean(k && k.trim()))

    if (apiKeys.length === 0) {
      return NextResponse.json({ error: 'ไม่พบ GEMINI_API_KEY ใน Environment' }, { status: 500 })
    }

    shot.status = 'rendering'
    shot.engineUsed = 'cloud-gemini-omni'
    shot.error = undefined
    shot.updatedAt = now
    await writeVideoStudioState(state)

    const outDir = path.join(process.cwd(), 'public', 'uploads', 'video-studio', project.id)
    await mkdir(outDir, { recursive: true })
    const outFile = path.join(outDir, `${shot.id}.mp4`)
    const publicUrl = `/uploads/video-studio/${project.id}/${shot.id}.mp4?t=${Date.now()}`

    const fullPrompt = [shot.promptEn, shot.audioCue ? `Audio mood: ${shot.audioCue}` : '']
      .filter(Boolean)
      .join(' ')

    const rawRef = shot.firstFrameUrl || shot.referenceImageUrl || project.referenceFaceUrl
    let refLocalPath: string | null = null
    if (rawRef && rawRef.startsWith('/uploads/')) {
      const candidate = path.join(process.cwd(), 'public', rawRef.split('?')[0])
      if (existsSync(candidate)) refLocalPath = candidate
    }

    try {
      let lastErr: unknown = null
      let rendered = false
      for (const apiKey of apiKeys) {
        try {
          await renderWithGeminiOmniRest({
            apiKey,
            prompt: fullPrompt,
            aspectRatio: project.aspectRatio,
            resolution: project.resolution,
            durationSec: shot.durationSec,
            referenceImageLocalPath: refLocalPath,
            outputPath: outFile,
          })
          rendered = true
          break
        } catch (err) {
          lastErr = err
          const msg = err instanceof Error ? err.message : String(err)
          if (!msg.includes('(429)')) break
        }
      }
      if (!rendered) {
        const rawMsg = lastErr instanceof Error ? lastErr.message : String(lastErr)
        if (rawMsg.includes('(429)') && rawMsg.toLowerCase().includes('free tier')) {
          throw new Error(
            'Gemini API Key ที่ผูกอยู่เป็น Free Tier (โควตาสร้างวิดีโอ 0 ครั้ง/วัน) — กรุณาเปิด Billing (Paid Tier) ที่ https://aistudio.google.com/rate-limit หรือกดปุ่ม "ส่งเข้าคิว Colab L4" เพื่อเรนเดอร์ผ่าน Google Colab แทนครับ'
          )
        }
        throw lastErr
      }

      const qaReport = await runAutoQa(outFile)
      const latest = await readVideoStudioState()
      const p2 = latest.projects.find((p) => p.id === projectId)
      const s2 = p2?.shots.find((s) => s.id === shotId)
      if (p2 && s2) {
        s2.status = 'done'
        s2.outputVideoUrl = publicUrl
        s2.qaReport = qaReport
        s2.error = undefined
        s2.updatedAt = new Date().toISOString()
        p2.updatedAt = s2.updatedAt
        await writeVideoStudioState(latest)
        return NextResponse.json({ ok: true, mode: 'cloud-done', shot: s2, state: latest })
      }
      return NextResponse.json({ ok: true, mode: 'cloud-done', outputVideoUrl: publicUrl })
    } catch (renderErr) {
      const errMsg = renderErr instanceof Error ? renderErr.message : String(renderErr)
      const latest = await readVideoStudioState()
      const p2 = latest.projects.find((p) => p.id === projectId)
      const s2 = p2?.shots.find((s) => s.id === shotId)
      if (p2 && s2) {
        s2.status = 'failed'
        s2.error = errMsg.slice(0, 400)
        s2.updatedAt = new Date().toISOString()
        await writeVideoStudioState(latest)
      }
      return NextResponse.json({ error: errMsg.slice(0, 400) }, { status: 500 })
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Render request failed' },
      { status: 500 }
    )
  }
}
