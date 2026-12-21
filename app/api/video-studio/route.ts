import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { readVideoStudioState, writeVideoStudioState } from '@/lib/videoStudioDb'
import type { VideoProject, VideoShot, RenderEngine, VideoPreset } from '@/lib/videoStudioTypes'

export async function GET() {
  const state = await readVideoStudioState()
  return NextResponse.json(state)
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const state = await readVideoStudioState()
    const now = new Date().toISOString()

    if (body.action === 'create_project') {
      const id = 'vid-' + crypto.randomBytes(5).toString('hex')
      const newProject: VideoProject = {
        id,
        title: String(body.title || 'โปรเจกต์คลิปสั้น 9:16 ใหม่').trim(),
        preset: (body.preset as VideoPreset) || 'visual-metaphor-split',
        aspectRatio: body.aspectRatio === '16:9' ? '16:9' : '9:16',
        resolution: body.resolution === '720p' ? '720p' : '1080p',
        preferredEngine: (body.preferredEngine as RenderEngine) || 'cloud-gemini-omni',
        conceptTh: String(body.conceptTh || '').trim(),
        referenceFaceUrl: body.referenceFaceUrl ? String(body.referenceFaceUrl).trim() : undefined,
        shots: Array.isArray(body.shots) && body.shots.length > 0 ? body.shots : [],
        createdAt: now,
        updatedAt: now,
      }
      state.projects.unshift(newProject)
      await writeVideoStudioState(state)
      return NextResponse.json({ ok: true, project: newProject, state })
    }

    if (body.action === 'add_shot') {
      const project = state.projects.find((p) => p.id === body.projectId)
      if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })
      const shot: VideoShot = {
        id: 'shot-' + crypto.randomBytes(4).toString('hex'),
        index: project.shots.length + 1,
        title: String(body.title || `ช็อตที่ ${project.shots.length + 1}`),
        beatLabel: String(body.beatLabel || 'Scene'),
        durationSec: Math.min(15, Math.max(3, Number(body.durationSec) || 8)),
        cameraStyle: String(body.cameraStyle || 'Vertical 9:16 cinematic macro shot'),
        promptEn: String(body.promptEn || ''),
        negativePrompt: String(
          body.negativePrompt || 'blurry, low quality, distorted, watermark, cluttered text'
        ),
        audioCue: String(body.audioCue || 'Emotional ambient music + crisp subtle Foley SFX'),
        topLabels: body.topLabels,
        referenceImageUrl: body.referenceImageUrl || project.referenceFaceUrl,
        firstFrameUrl: body.firstFrameUrl,
        lastFrameUrl: body.lastFrameUrl,
        status: 'idle',
        updatedAt: now,
      }
      project.shots.push(shot)
      project.updatedAt = now
      await writeVideoStudioState(state)
      return NextResponse.json({ ok: true, shot, project, state })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to create' },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const state = await readVideoStudioState()
    const now = new Date().toISOString()

    if (body.action === 'update_colab_config') {
      state.colabConfig = {
        ...state.colabConfig,
        ...(body.colabConfig || {}),
      }
      await writeVideoStudioState(state)
      return NextResponse.json({ ok: true, state })
    }

    if (body.action === 'update_project') {
      const project = state.projects.find((p) => p.id === body.projectId)
      if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })
      if (typeof body.title === 'string') project.title = body.title
      if (typeof body.conceptTh === 'string') project.conceptTh = body.conceptTh
      if (body.preset) project.preset = body.preset
      if (body.aspectRatio) project.aspectRatio = body.aspectRatio
      if (body.resolution) project.resolution = body.resolution
      if (body.preferredEngine) project.preferredEngine = body.preferredEngine
      if (typeof body.referenceFaceUrl === 'string') project.referenceFaceUrl = body.referenceFaceUrl
      if (Array.isArray(body.shots)) project.shots = body.shots
      project.updatedAt = now
      await writeVideoStudioState(state)
      return NextResponse.json({ ok: true, project, state })
    }

    if (body.action === 'update_shot') {
      const project = state.projects.find((p) => p.id === body.projectId)
      if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })
      const shot = project.shots.find((s) => s.id === body.shotId)
      if (!shot) return NextResponse.json({ error: 'Shot not found' }, { status: 404 })
      Object.assign(shot, body.updates || {}, { updatedAt: now })
      project.updatedAt = now
      await writeVideoStudioState(state)
      return NextResponse.json({ ok: true, shot, project, state })
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update' },
      { status: 500 }
    )
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const projectId = searchParams.get('projectId')
    const shotId = searchParams.get('shotId')
    const state = await readVideoStudioState()

    if (projectId && shotId) {
      const project = state.projects.find((p) => p.id === projectId)
      if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 })
      project.shots = project.shots
        .filter((s) => s.id !== shotId)
        .map((s, idx) => ({ ...s, index: idx + 1 }))
      project.updatedAt = new Date().toISOString()
      await writeVideoStudioState(state)
      return NextResponse.json({ ok: true, state })
    }

    if (projectId) {
      state.projects = state.projects.filter((p) => p.id !== projectId)
      await writeVideoStudioState(state)
      return NextResponse.json({ ok: true, state })
    }

    return NextResponse.json({ error: 'Missing projectId' }, { status: 400 })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete' },
      { status: 500 }
    )
  }
}
