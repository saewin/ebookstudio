'use client'

import { useEffect, useState, useCallback } from 'react'
import {
  Clapperboard,
  Sparkles,
  Play,
  Download,
  Cpu,
  Cloud,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Clock,
  Film,
  Image as ImageIcon,
  Wand2,
  RefreshCw,
  HardDrive,
} from 'lucide-react'
import Motion2DRenderer from './Motion2DRenderer'
import type {
  VideoStudioState,
  VideoProject,
  VideoShot,
  RenderEngine,
  VideoPreset,
} from '@/lib/videoStudioTypes'

const PRESET_OPTIONS: {
  id: VideoPreset
  label: string
  desc: string
  badge: string
}[] = [
  {
    id: 'onepersonceo-stickman-duality',
    label: 'OnePersonCEO Stickman Duality (สไตล์ Reel 33K ไลก์)',
    desc: '2D Minimalist Stickman แบ่งซ้าย-ขวา + ตัวเลขเทียบต้นทุน/เวลา + ซูมออกเผยผลลัพธ์ 11 วิ',
    badge: 'FLAGSHIP',
  },
  {
    id: 'cashflow-pipeline-pipes',
    label: 'Cashflow Pipeline Simulation (สไตล์ Reel 68K ไลก์)',
    desc: '2.5D ท่อรายได้ 1 ท่อ vs 5 ท่อ + เหรียญไหลลงถัง LED + กรรไกรแดงตัดท่อ 15 วิ',
    badge: '68K VIRAL',
  },
  {
    id: 'parallel-paths-comic',
    label: 'Parallel Paths Comic Parable (สไตล์ Reel บน-ล่าง)',
    desc: '2D การ์ตูนวาดมือแบ่งบน-ล่าง เริ่มเหมือนกัน 4 วิ แล้วแยกทางสู่ผลลัพธ์ต่างขั้ว 15 วิ',
    badge: 'PARABLE',
  },
  {
    id: 'visual-metaphor-split',
    label: 'Visual Metaphor Split-Screen (สไตล์ Reel ไม้ขีดไฟ)',
    desc: '9:16 Macro 3D CGI แบ่งครึ่งซ้าย-ขวา ช็อตเดียวต่อเนื่อง 14 วิ ป้ายข้อความมินิมอล',
    badge: '3D MACRO',
  },
  {
    id: 'brand-story-9x16',
    label: 'Brand Story 9:16 (Hook → Solution → Payoff)',
    desc: 'คลิปสั้น 3 ช็อตเล่าปัญหาวิกฤต → ระบบ AI Workforce → ชีวิตหลังเปลี่ยน',
    badge: 'STORY',
  },
  {
    id: 'product-cinematic-9x16',
    label: 'Product Macro CGI 9:16',
    desc: 'โชว์ E-book / สินค้า / แอป แบบสตูดิโอแสงหรู สโลว์โมชันคมชัด',
    badge: 'PRODUCT',
  },
]

export default function VideoStudioPage() {
  const [state, setState] = useState<VideoStudioState | null>(null)
  const [selectedProjectId, setSelectedProjectId] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [planning, setPlanning] = useState(false)
  const [renderingShotId, setRenderingShotId] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  // New project / AI Director inputs
  const [newConcept, setNewConcept] = useState('')
  const [newPreset, setNewPreset] = useState<VideoPreset>('onepersonceo-stickman-duality')
  const [newRatio, setNewRatio] = useState<'9:16' | '16:9'>('9:16')
  const [newEngine, setNewEngine] = useState<RenderEngine>('cloud-gemini-omni')
  const [newRefImage, setNewRefImage] = useState('')

  const loadState = useCallback(async () => {
    try {
      const res = await fetch('/api/video-studio')
      const data = (await res.json()) as VideoStudioState
      setState(data)
      setSelectedProjectId((prev) =>
        prev && data.projects.some((p) => p.id === prev) ? prev : data.projects[0]?.id || ''
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadState()
  }, [loadState])

  const activeProject: VideoProject | undefined = state?.projects.find(
    (p) => p.id === selectedProjectId
  )

  const handleAiPlanAndCreate = async () => {
    if (!newConcept.trim()) return
    setPlanning(true)
    setStatusMessage('กำลังให้ AI Director แตก Shot List และเขียน Prompt 9:16 ...')
    try {
      const planRes = await fetch('/api/video-studio/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conceptTh: newConcept,
          preset: newPreset,
          aspectRatio: newRatio,
        }),
      })
      const planData = await planRes.json()
      if (!planRes.ok) throw new Error(planData.error || 'สร้างแผนคลิปไม่สำเร็จ')

      const createRes = await fetch('/api/video-studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_project',
          title: planData.projectTitle,
          preset: newPreset,
          aspectRatio: newRatio,
          resolution: '1080p',
          preferredEngine: newEngine,
          conceptTh: newConcept,
          referenceFaceUrl: newRefImage.trim() || undefined,
          shots: planData.shots,
        }),
      })
      const createData = await createRes.json()
      if (!createRes.ok) throw new Error(createData.error || 'บันทึกโปรเจกต์ไม่สำเร็จ')

      setState(createData.state)
      setSelectedProjectId(createData.project.id)
      setNewConcept('')
      setStatusMessage(`สร้างโปรเจกต์ "${createData.project.title}" พร้อม ${createData.project.shots.length} ช็อตเรียบร้อยแล้ว!`)
    } catch (err) {
      setStatusMessage(err instanceof Error ? `ผิดพลาด: ${err.message}` : 'เกิดข้อผิดพลาด')
    } finally {
      setPlanning(false)
    }
  }

  const handleUpdateShot = async (
    projectId: string,
    shotId: string,
    updates: Partial<VideoShot>
  ) => {
    const res = await fetch('/api/video-studio', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'update_shot', projectId, shotId, updates }),
    })
    const data = await res.json()
    if (data.state) setState(data.state)
  }

  const handleRenderShot = async (projectId: string, shotId: string, engine: RenderEngine) => {
    setRenderingShotId(shotId)
    setStatusMessage(
      engine === 'cloud-gemini-omni'
        ? 'กำลังส่งเรนเดอร์ผ่าน Gemini Omni 1.2 Flash + Auto QA (อาจใช้เวลา 1–3 นาที)...'
        : 'กำลังส่งช็อตเข้าคิว Google Colab L4 Worker...'
    )
    try {
      const res = await fetch('/api/video-studio/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, shotId, engine }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'เรนเดอร์ไม่สำเร็จ')
      if (data.state) setState(data.state)
      setStatusMessage(
        data.mode === 'colab-queued'
          ? 'ส่งเข้าคิว Colab L4 แล้ว! เปิด Notebook บน Colab L4 เพื่อดึงงานไปเรนเดอร์และสำรองลง Drive ได้เลย'
          : 'เรนเดอร์คลิปเสร็จสมบูรณ์และผ่าน Auto QA แล้ว!'
      )
    } catch (err) {
      setStatusMessage(err instanceof Error ? `ผิดพลาด: ${err.message}` : 'เรนเดอร์ล้มเหลว')
      await loadState()
    } finally {
      setRenderingShotId(null)
    }
  }

  const handleDeleteProject = async (projectId: string) => {
    if (!confirm('ลบโปรเจกต์คลิปนี้ใช่ไหม?')) return
    const res = await fetch(`/api/video-studio?projectId=${encodeURIComponent(projectId)}`, {
      method: 'DELETE',
    })
    const data = await res.json()
    if (data.state) {
      setState(data.state)
      setSelectedProjectId(data.state.projects[0]?.id || '')
    }
  }

  if (loading || !state) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground gap-2">
        <Loader2 className="w-5 h-5 animate-spin" /> กำลังโหลด AI Video Studio 9:16 ...
      </div>
    )
  }

  const queuedForColab = state.projects.reduce(
    (sum, p) =>
      sum + p.shots.filter((s) => s.status === 'queued' && s.engineUsed === 'colab-l4-comfyui').length,
    0
  )

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <Clapperboard className="w-4 h-4" /> Hybrid AI Video &amp; Reel Studio
          </div>
          <h1 className="text-2xl font-bold mt-1">
            AI Video Studio 9:16 (Cloud API + Google Colab L4)
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            สร้างคลิปสั้น 9:16 สไตล์ Visual Metaphor 3D CGI และ Brand Story — สลับได้ทั้งเรนเดอร์ไวผ่าน
            Gemini Omni 1.2 Flash และส่งเข้าคิว Colab L4 (ComfyUI + SSD Cache + Auto QA + Google Drive)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/video-studio/colab-worker?download=notebook"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition"
          >
            <Download className="w-4 h-4" /> ดาวน์โหลด Colab L4 Worker (.ipynb)
          </a>
          <button
            onClick={loadState}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-border hover:bg-muted transition"
          >
            <RefreshCw className="w-3.5 h-3.5" /> รีเฟรชคิว
          </button>
        </div>
      </div>

      {/* Hybrid Engine Status Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl border border-border bg-card flex items-start gap-3">
          <Cloud className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <div className="font-semibold text-sm">โหมด 1: Cloud API (Gemini Omni 1.2 Flash)</div>
            <div className="text-muted-foreground">
              เรนเดอร์ 9:16 Native 1080p สูงสุด 15 วิ/ช็อต รองรับล็อกหน้าด้วย Reference Image + Auto QA ทันที
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-border bg-card flex items-start gap-3">
          <Cpu className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <div className="font-semibold text-sm">
              โหมด 2: Colab L4 Worker ({queuedForColab} งานในคิว)
            </div>
            <div className="text-muted-foreground">
              ComfyUI (Wan 2.1 I2V / MiniMax H3) + SSD Model Cache + Auto QA + สำรองไฟล์ลง Drive อัตโนมัติ
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-border bg-card flex items-start gap-3">
          <HardDrive className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <div className="font-semibold text-sm">Colab Worker Token &amp; Status</div>
            <div className="text-muted-foreground font-mono text-[11px] truncate">
              Token: {state.colabConfig.workerToken}
            </div>
            <div className="text-muted-foreground">
              {state.colabConfig.lastHeartbeatAt
                ? `ออนไลน์ล่าสุด: ${new Date(state.colabConfig.lastHeartbeatAt).toLocaleString('th-TH')} (${state.colabConfig.lastGpuName || 'GPU'})`
                : 'ยังไม่ได้เชื่อมต่อ Colab Worker (กดโหลด .ipynb ด้านบนเพื่อรันบน Colab L4)'}
            </div>
          </div>
        </div>
      </div>

      {statusMessage && (
        <div className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
          <span>{statusMessage}</span>
          <button onClick={() => setStatusMessage(null)} className="text-xs underline ml-4">
            ปิด
          </button>
        </div>
      )}

      {/* Zero-Cost Built-in 2D Viral Motion Graphics Renderer */}
      <Motion2DRenderer />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: AI Director + Project List */}
        <div className="lg:col-span-4 space-y-5">
          {/* AI Director Card */}
          <div className="p-5 rounded-2xl border border-border bg-card space-y-4">
            <div className="flex items-center gap-2 font-semibold">
              <Wand2 className="w-4 h-4 text-violet-500" /> สั่ง AI Director แตกคลิปใหม่
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">เลือกสไตล์คลิป (Preset)</label>
              <div className="space-y-1.5">
                {PRESET_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setNewPreset(opt.id)}
                    className={`w-full text-left p-2.5 rounded-xl border text-xs transition ${
                      newPreset === opt.id
                        ? 'border-violet-500 bg-violet-500/10'
                        : 'border-border hover:bg-muted/50'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span>{opt.label}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-600 dark:text-violet-300">
                        {opt.badge}
                      </span>
                    </div>
                    <div className="text-muted-foreground mt-0.5">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                ไอเดีย / เรื่องเล่าภาษาไทย
              </label>
              <textarea
                rows={4}
                value={newConcept}
                onChange={(e) => setNewConcept(e.target.value)}
                placeholder="เช่น แบ่งครึ่งซ้าย-ขวา: ฝั่งซ้ายเจ้าของธุรกิจหมดไฟนั่งจมกองเอกสารปี 2026 ฝั่งขวาใช้ AI Workforce ปี 2027 ตัวเบาเดินก้าวไปข้างหน้า..."
                className="w-full rounded-xl border border-border bg-background p-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-muted-foreground">สัดส่วน</label>
                <select
                  value={newRatio}
                  onChange={(e) => setNewRatio(e.target.value as '9:16' | '16:9')}
                  className="w-full mt-1 rounded-lg border border-border bg-background px-2.5 py-2 text-xs"
                >
                  <option value="9:16">9:16 (Reels / TikTok / Shorts)</option>
                  <option value="16:9">16:9 (YouTube / MV)</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Engine หลัก</label>
                <select
                  value={newEngine}
                  onChange={(e) => setNewEngine(e.target.value as RenderEngine)}
                  className="w-full mt-1 rounded-lg border border-border bg-background px-2.5 py-2 text-xs"
                >
                  <option value="cloud-gemini-omni">Cloud: Gemini Omni</option>
                  <option value="colab-l4-comfyui">Colab L4: ComfyUI</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-muted-foreground flex items-center gap-1">
                <ImageIcon className="w-3.5 h-3.5" /> ภาพต้นแบบล็อกหน้า / Keyframe (ถ้ามี — ใส่ Path หรือ URL)
              </label>
              <input
                type="text"
                value={newRefImage}
                onChange={(e) => setNewRefImage(e.target.value)}
                placeholder="/uploads/character_master.png"
                className="w-full mt-1 rounded-lg border border-border bg-background px-3 py-2 text-xs"
              />
            </div>

            <button
              onClick={handleAiPlanAndCreate}
              disabled={planning || !newConcept.trim()}
              className="w-full py-2.5 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
            >
              {planning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {planning ? 'กำลังให้ AI แตก Shot List...' : 'สร้างโปรเจกต์ + แตก Shot List อัตโนมัติ'}
            </button>
          </div>

          {/* Project List */}
          <div className="p-4 rounded-2xl border border-border bg-card space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center justify-between">
              <span>โปรเจกต์คลิปทั้งหมด ({state.projects.length})</span>
            </div>
            <div className="space-y-1.5">
              {state.projects.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setSelectedProjectId(p.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition flex items-start justify-between gap-2 ${
                    p.id === selectedProjectId
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-border hover:bg-muted/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{p.title}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-2">
                      <span>{p.aspectRatio}</span>
                      <span>•</span>
                      <span>{p.shots.length} ช็อต</span>
                      <span>•</span>
                      <span>{p.shots.filter((s) => s.status === 'done').length} เสร็จแล้ว</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeleteProject(p.id)
                    }}
                    className="p-1 text-muted-foreground hover:text-red-500"
                    title="ลบโปรเจกต์"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Active Project Shots & Render Queue */}
        <div className="lg:col-span-8 space-y-4">
          {!activeProject ? (
            <div className="p-12 rounded-2xl border border-dashed border-border text-center text-muted-foreground">
              เลือกโปรเจกต์ด้านซ้าย หรือใส่ไอเดียให้ AI Director สร้างโปรเจกต์ใหม่ครับ
            </div>
          ) : (
            <>
              <div className="p-5 rounded-2xl border border-border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                      {activeProject.aspectRatio} • {activeProject.resolution}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                      {activeProject.preset}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold mt-1.5">{activeProject.title}</h2>
                  <p className="text-xs text-muted-foreground mt-1">{activeProject.conceptTh}</p>
                </div>
                <button
                  onClick={async () => {
                    const res = await fetch('/api/video-studio', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        action: 'add_shot',
                        projectId: activeProject.id,
                        title: `ช็อตที่ ${activeProject.shots.length + 1}`,
                        durationSec: 6,
                      }),
                    })
                    const data = await res.json()
                    if (data.state) setState(data.state)
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-xs font-medium hover:bg-muted shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> เพิ่มช็อต
                </button>
              </div>

              {/* Shots */}
              <div className="space-y-4">
                {activeProject.shots.map((shot) => {
                  const isBusy = renderingShotId === shot.id || shot.status === 'rendering'
                  return (
                    <div
                      key={shot.id}
                      className="p-5 rounded-2xl border border-border bg-card space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300 text-xs font-bold flex items-center justify-center">
                            {shot.index}
                          </span>
                          <div>
                            <div className="font-semibold text-sm">{shot.title}</div>
                            <div className="text-[11px] text-muted-foreground">
                              {shot.beatLabel} • {shot.durationSec} วินาที • {shot.cameraStyle}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <StatusBadge status={shot.status} engine={shot.engineUsed} />
                        </div>
                      </div>

                      {shot.topLabels && (
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-muted-foreground">ป้ายข้อความมินิมอลบนจอ:</span>
                          <span className="px-2 py-0.5 rounded bg-zinc-800 text-white font-mono">
                            ซ้าย: {shot.topLabels.left}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-emerald-600 text-white font-mono">
                            ขวา: {shot.topLabels.right}
                          </span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                        <div className="md:col-span-8 space-y-3">
                          <div>
                            <label className="text-[11px] font-medium text-muted-foreground">
                              Video Prompt (English — แก้ไขได้ก่อนกดเรนเดอร์)
                            </label>
                            <textarea
                              rows={5}
                              defaultValue={shot.promptEn}
                              onBlur={(e) =>
                                handleUpdateShot(activeProject.id, shot.id, {
                                  promptEn: e.target.value,
                                })
                              }
                              className="w-full mt-1 rounded-xl border border-border bg-background p-2.5 text-xs leading-relaxed"
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                            <div>
                              <label className="text-[11px] text-muted-foreground">
                                Audio / Foley Cue
                              </label>
                              <input
                                type="text"
                                defaultValue={shot.audioCue}
                                onBlur={(e) =>
                                  handleUpdateShot(activeProject.id, shot.id, {
                                    audioCue: e.target.value,
                                  })
                                }
                                className="w-full mt-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] text-muted-foreground">
                                ความยาว (3–15 วินาที)
                              </label>
                              <input
                                type="number"
                                min={3}
                                max={15}
                                defaultValue={shot.durationSec}
                                onBlur={(e) =>
                                  handleUpdateShot(activeProject.id, shot.id, {
                                    durationSec: Math.min(
                                      15,
                                      Math.max(3, Number(e.target.value) || 8)
                                    ),
                                  })
                                }
                                className="w-full mt-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs"
                              />
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                              disabled={isBusy}
                              onClick={() =>
                                handleRenderShot(activeProject.id, shot.id, 'cloud-gemini-omni')
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-semibold transition"
                            >
                              {isBusy ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Play className="w-3.5 h-3.5" />
                              )}
                              เรนเดอร์ทันที (Cloud Gemini Omni)
                            </button>

                            <button
                              disabled={isBusy}
                              onClick={() =>
                                handleRenderShot(activeProject.id, shot.id, 'colab-l4-comfyui')
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 disabled:opacity-50 text-xs font-semibold transition"
                            >
                              <Cpu className="w-3.5 h-3.5" /> ส่งเข้าคิว Colab L4
                            </button>

                            {shot.outputVideoUrl && (
                              <a
                                href={shot.outputVideoUrl}
                                download={`${shot.id}.mp4`}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-xs font-medium hover:bg-muted"
                              >
                                <Download className="w-3.5 h-3.5" /> โหลด .mp4 (CapCut)
                              </a>
                            )}
                          </div>

                          {shot.error && (
                            <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-400">
                              {shot.error}
                            </div>
                          )}

                          {shot.qaReport && (
                            <div className="p-2.5 rounded-lg bg-muted/60 text-[11px] flex flex-wrap items-center gap-3">
                              <span className="font-semibold">Auto QA:</span>
                              <span
                                className={
                                  shot.qaReport.blackFrameCheck === 'pass'
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-red-500'
                                }
                              >
                                Black Frame: {shot.qaReport.blackFrameCheck.toUpperCase()}
                              </span>
                              <span
                                className={
                                  shot.qaReport.staticFrameCheck === 'pass'
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-red-500'
                                }
                              >
                                Static Check: {shot.qaReport.staticFrameCheck.toUpperCase()}
                              </span>
                              {shot.qaReport.resolution && <span>{shot.qaReport.resolution}</span>}
                              {shot.qaReport.durationActual && (
                                <span>{shot.qaReport.durationActual}s</span>
                              )}
                              {shot.qaReport.seed && <span>Seed: {shot.qaReport.seed}</span>}
                            </div>
                          )}
                        </div>

                        {/* 9:16 Video Preview Box */}
                        <div className="md:col-span-4 flex flex-col items-center justify-center">
                          <div
                            className={`w-full max-w-[200px] ${
                              activeProject.aspectRatio === '9:16'
                                ? 'aspect-[9/16]'
                                : 'aspect-video max-w-full'
                            } rounded-xl border border-border bg-zinc-950 overflow-hidden flex items-center justify-center relative`}
                          >
                            {shot.outputVideoUrl ? (
                              <video
                                src={shot.outputVideoUrl}
                                controls
                                loop
                                playsInline
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="text-center p-4 text-zinc-500 space-y-2">
                                <Film className="w-7 h-7 mx-auto opacity-50" />
                                <div className="text-[11px]">
                                  {shot.status === 'queued'
                                    ? 'รอ Colab L4 ดึงไปเรนเดอร์...'
                                    : shot.status === 'rendering'
                                    ? 'กำลังเรนเดอร์ 9:16 ...'
                                    : 'พรีวิวคลิป 9:16 จะแสดงที่นี่'}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function StatusBadge({ status, engine }: { status: VideoShot['status']; engine?: RenderEngine }) {
  if (status === 'done') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
        <CheckCircle2 className="w-3.5 h-3.5" /> เสร็จแล้ว ({engine === 'colab-l4-comfyui' ? 'Colab' : 'Cloud'})
      </span>
    )
  }
  if (status === 'queued') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-300">
        <Clock className="w-3.5 h-3.5" /> อยู่ในคิว Colab L4
      </span>
    )
  }
  if (status === 'rendering' || status === 'qa-checking') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sky-500/15 text-sky-600 dark:text-sky-300">
        <Loader2 className="w-3.5 h-3.5 animate-spin" /> กำลังเรนเดอร์
      </span>
    )
  }
  if (status === 'failed') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-red-500/15 text-red-600 dark:text-red-400">
        <AlertTriangle className="w-3.5 h-3.5" /> ล้มเหลว
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-muted text-muted-foreground">
      พร้อมเรนเดอร์
    </span>
  )
}
