'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import JSZip from 'jszip'
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clapperboard,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Film,
  FolderArchive,
  GraduationCap,
  ImagePlus,
  Layers,
  Link2,
  Maximize2,
  Monitor,
  Play,
  Rocket,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
  Upload,
  Video,
  Volume2,
  Wrench,
  X,
} from 'lucide-react'
import {
  ALLOWED_SHOT_IMAGE_MIME_SET,
  DEFAULT_QUICKSTART_UNIT_INPUT,
  MAX_SHOT_FILE_BYTES,
  QUICKSTART_BRAND_FACTS,
  QUICKSTART_DEMO_API_BASE,
  QUICKSTART_FIVE_TOOLS,
  QUICKSTART_IDE_ZONES,
  QUICKSTART_MEDIA_API_PATH,
  QUICKSTART_MODALITIES,
  QUICKSTART_OS_INSTALLERS,
  QUICKSTART_PERMISSION_LEVELS,
  QUICKSTART_PITFALLS,
  QUICKSTART_PROMPTS,
  QUICKSTART_SEGMENTS,
  QUICKSTART_SHOTS,
  STARTER_KIT_FILES,
  TELEPROMPTER_SEGMENTS,
  TELEPROMPTER_TTS_GUIDELINES,
  computeQuickstartUnitFirst,
  fetchQuickstartStarterKitEntries,
  type QuickstartMediaState,
  type QuickstartSegmentId,
  type QuickstartShotId,
  type QuickstartShotMediaRecord,
  type QuickstartShotSpec,
  type QuickstartUnitFirstInput,
} from '@/lib/antigravityQuickstartData'
import { parseVideoEmbedUrl } from '@/lib/threeBrainAcademyData'

export type QuickstartMode = 'learner' | 'studio'
type DemoPresetKey = 'standard' | 'red-alert' | 'repeat-boom'
type StudioShotFilter = 'all' | 'type_a' | 'type_b' | 'missing'
type TeleprompterFontSize = 'sm' | 'md' | 'lg' | 'xl'

const CHECKLIST_STORAGE_KEY = 'antigravity_quickstart_checklist_v1'

const DEMO_PRESET_CONFIG: {
  key: DemoPresetKey
  label: string
  badge: string
  description: string
  input: QuickstartUnitFirstInput
}[] = [
  {
    key: 'standard',
    label: '1. มาตรฐาน (Standard)',
    badge: 'กำไรปกติ · 5,160 บ./วัน',
    description: 'งบ 3,600 บ./วัน · ขายใหม่ 30 + ลูกค้าเก่าซื้อซ้ำฟรี 10 ชิ้น/วัน',
    input: { ...DEFAULT_QUICKSTART_UNIT_INPUT },
  },
  {
    key: 'red-alert',
    label: '2. วันแอดแพง · Red Alert',
    badge: 'เตือนขาดทุนแฝง',
    description: 'งบ 3,600 บ./วัน · ออเดอร์ใหม่เหลือ 14 ชิ้น + ซื้อซ้ำฟรี 4 ชิ้น/วัน',
    input: {
      price: 399,
      cogsShipping: 140,
      fixedCost: 40,
      adCap: 120,
      dailyBudget: 3600,
      paidUnits: 14,
      repeatUnits: 4,
    },
  },
  {
    key: 'repeat-boom',
    label: '3. ลูกค้าเก่าซื้อซ้ำปัง',
    badge: 'ขยายกำไรจากฐานเก่า',
    description: 'งบ 3,600 บ./วัน · ออเดอร์ใหม่ 30 + ซื้อซ้ำฟรี 20 ชิ้น/วัน',
    input: {
      price: 399,
      cogsShipping: 140,
      fixedCost: 40,
      adCap: 120,
      dailyBudget: 3600,
      paidUnits: 30,
      repeatUnits: 20,
    },
  },
]

function getShotAssetUrl(assetFilename: string): string {
  return `${QUICKSTART_MEDIA_API_PATH}?asset=${encodeURIComponent(assetFilename)}`
}

function formatThaiTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat('th-TH', {
      timeZone: 'Asia/Bangkok',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

function ShotLightboxDialog({
  shot,
  record,
  onClose,
}: {
  shot: QuickstartShotSpec | null
  record: QuickstartShotMediaRecord | null
  onClose: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingId = useId()
  const pressedOutsideRef = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (shot && record) {
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [shot, record])

  function isOutsideDialog(e: React.PointerEvent<HTMLDialogElement>): boolean {
    const dialog = dialogRef.current
    if (!dialog) return false
    const rect = dialog.getBoundingClientRect()
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      onClose={onClose}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isOutsideDialog(e)
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isOutsideDialog(e)) {
          dialogRef.current?.close()
        }
        pressedOutsideRef.current = false
      }}
      className="m-auto w-[min(72rem,calc(100vw-1.5rem))] max-h-[92vh] rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl overscroll-contain backdrop:bg-slate-900/65 backdrop:backdrop-blur-[2px]"
    >
      {shot && record && (
        <div className="flex flex-col max-h-[92vh]">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white font-mono">
                  #{shot.order} · {shot.timecode}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full ${
                    shot.captureType === 'type_a'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {shot.captureSourceLabel}
                </span>
              </div>
              <h2 id={headingId} className="text-base sm:text-lg font-bold text-slate-900">
                {shot.title}
              </h2>
            </div>

            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              aria-label="ปิดหน้าต่างขยายภาพเต็มจอ"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              ปิดเต็มจอ (Esc)
            </button>
          </div>

          <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
            <div className="relative rounded-xl border border-slate-200 bg-slate-950 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getShotAssetUrl(record.assetFilename)}
                alt={`${shot.title} (${shot.captureSourceLabel})`}
                className="w-full h-auto max-h-[65vh] object-contain mx-auto"
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span>
                  <strong className="text-slate-900">คำแนะนำจุดจับภาพ:</strong>{' '}
                  {shot.screenInstruction}
                </span>
                <span className="font-mono text-[11px] text-slate-500">
                  {record.originalName}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {shot.hotspots.map((hp) => (
                  <div
                    key={hp.number}
                    className="rounded-lg border border-slate-200 bg-white p-3 space-y-1"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-600 text-white text-[11px]">
                        {hp.number}
                      </span>
                      <span>{hp.label}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{hp.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </dialog>
  )
}

function ShotCaptureCard({
  shot,
  activeHotspotNum,
  onSelectHotspot,
  onSwitchToStudio,
}: {
  shot: QuickstartShotSpec
  activeHotspotNum: number
  onSelectHotspot: (num: number) => void
  onSwitchToStudio: () => void
}) {
  const isTypeA = shot.captureType === 'type_a'

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-950 text-white overflow-hidden">
      {/* Honest Browser/Desktop Frame Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-slate-900 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
            <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
          </span>
          <span className="font-mono text-[11px] text-slate-300 truncate">
            {isTypeA
              ? 'Type A · โครงสร้างหน้าเว็บ/แอปจริง'
              : 'Type B · Capture Card หน้าจอ Google Antigravity IDE บนเครื่องจริง'}
          </span>
        </div>
        <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[11px] font-semibold">
          รอภาพแคปหน้าจอจริง ({shot.id})
        </span>
      </div>

      {/* 16:9 Honest Wireframe Stage with Interactive Hotspot Markers */}
      <div className="relative aspect-video w-full bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950/80 p-4 sm:p-6 overflow-hidden">
        {/* Subtle grid background representing real screen layout */}
        {isTypeA ? (
          <div className="h-full w-full rounded-xl border border-slate-700/80 bg-slate-900/70 grid grid-cols-1 md:grid-cols-2 gap-3 p-4 opacity-75">
            <div className="rounded-lg border border-dashed border-slate-600/80 p-3 flex flex-col justify-between">
              <div className="text-[11px] font-mono text-emerald-300">
                {shot.id === 'shot-01'
                  ? 'https://antigravity.google/download'
                  : shot.id === 'shot-12'
                  ? '/three-brain-academy (13 ภารกิจ)'
                  : 'แผงซ้าย · P.A.R.A. Idea Pad'}
              </div>
              <div className="space-y-1.5">
                <div className="h-2.5 w-3/4 rounded bg-slate-700/70" />
                <div className="h-2.5 w-1/2 rounded bg-slate-700/50" />
              </div>
            </div>
            <div className="rounded-lg border border-dashed border-slate-600/80 p-3 flex flex-col justify-between">
              <div className="text-[11px] font-mono text-blue-300">
                {shot.id === 'shot-01'
                  ? 'Mac .dmg / Windows .exe / Linux .tar.gz'
                  : shot.id === 'shot-12'
                  ? 'Mission 1 · Cockpit Survivor'
                  : 'แผงขวา · Unit-First & Daily-Ops'}
              </div>
              <div className="space-y-1.5">
                <div className="h-2.5 w-5/6 rounded bg-slate-700/70" />
                <div className="h-2.5 w-2/3 rounded bg-slate-700/50" />
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full w-full rounded-xl border border-slate-700/80 bg-slate-900/70 grid grid-cols-12 gap-2.5 p-3 opacity-80">
            <div className="col-span-3 rounded-lg border border-dashed border-slate-600/80 p-2.5 hidden sm:flex flex-col justify-between">
              <span className="text-[10px] font-mono text-slate-300">1. Explorer (ซ้าย)</span>
              <div className="space-y-1">
                <div className="h-2 w-4/5 rounded bg-slate-700/80" />
                <div className="h-2 w-3/5 rounded bg-slate-700/60" />
                <div className="h-2 w-2/3 rounded bg-slate-700/60" />
              </div>
            </div>
            <div className="col-span-12 sm:col-span-5 rounded-lg border border-dashed border-slate-600/80 p-2.5 flex flex-col justify-between">
              <span className="text-[10px] font-mono text-blue-300">
                2. Editor &amp; Terminal (กลาง)
              </span>
              <div className="space-y-1.5">
                <div className="h-2.5 w-full rounded bg-slate-700/70" />
                <div className="h-2.5 w-5/6 rounded bg-emerald-500/20 border border-emerald-400/30" />
                <div className="h-2.5 w-3/4 rounded bg-rose-500/20 border border-rose-400/30" />
              </div>
            </div>
            <div className="col-span-12 sm:col-span-4 rounded-lg border border-dashed border-slate-600/80 p-2.5 flex flex-col justify-between">
              <span className="text-[10px] font-mono text-amber-300">
                3. Sidebar Chat / Agent (ขวา)
              </span>
              <div className="space-y-1.5">
                <div className="h-2 w-4/5 rounded bg-slate-700/80" />
                <div className="h-2 w-2/3 rounded bg-blue-500/30" />
              </div>
            </div>
          </div>
        )}

        {/* Center Honest Status Pill */}
        <div className="pointer-events-none absolute inset-x-4 bottom-3 flex flex-wrap items-center justify-between gap-2">
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-xl bg-slate-950/90 border border-slate-700 px-3 py-1.5 text-[11px] text-slate-200 shadow-lg">
            <Camera className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
            <span>
              Overlay: <strong className="text-white">{shot.overlayText}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={onSwitchToStudio}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 text-[11px] font-bold shadow-lg cursor-pointer transition-colors motion-reduce:transition-none"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            อัปโหลดภาพจริงใน Studio Mode
          </button>
        </div>

        {/* Interactive Numbered Hotspot Pins */}
        {shot.hotspots.map((hp) => {
          const isActive = activeHotspotNum === hp.number
          return (
            <button
              key={hp.number}
              type="button"
              onClick={() => onSelectHotspot(hp.number)}
              aria-pressed={isActive}
              aria-label={`จุดสังเกตที่ ${hp.number}: ${hp.label}`}
              style={{
                left: `${hp.xPercent}%`,
                top: `${hp.yPercent}%`,
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-full font-extrabold text-xs border-2 shadow-lg transition-transform motion-reduce:transition-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                isActive
                  ? 'bg-amber-400 text-slate-950 border-white scale-110 z-20'
                  : 'bg-blue-600 text-white border-white/90 hover:scale-105 z-10'
              }`}
            >
              {hp.number}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function AntigravityQuickstartClient({
  initialMode,
  initialMedia,
}: {
  initialMode: QuickstartMode
  initialMedia: QuickstartMediaState
}) {
  const [mode, setMode] = useState<QuickstartMode>(initialMode)
  const [media, setMedia] = useState<QuickstartMediaState>(initialMedia)

  // Starter Kit ZIP download state
  const [zipLoading, setZipLoading] = useState(false)
  const [zipFeedback, setZipFeedback] = useState<string | null>(null)
  const [starterFilesOpen, setStarterFilesOpen] = useState(false)

  // Stepper & Checklist state (localStorage persisted safely post-mount)
  const [activeSegmentId, setActiveSegmentId] = useState<QuickstartSegmentId>('seg-1')
  const [activeOsTab, setActiveOsTab] = useState<'mac' | 'windows' | 'linux'>('mac')
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({})
  const [checklistHydrated, setChecklistHydrated] = useState(false)

  // Spotlight 12-Shot Viewer state
  const [selectedShotId, setSelectedShotId] = useState<QuickstartShotId>('shot-01')
  const [activeHotspotNum, setActiveHotspotNum] = useState<number>(1)
  const [showHotspotsOnRealImg, setShowHotspotsOnRealImg] = useState(true)
  const [spotlightShowLiveDemo, setSpotlightShowLiveDemo] = useState(false)
  const [lightboxShotId, setLightboxShotId] = useState<QuickstartShotId | null>(null)

  // Prompt copy state
  const [copiedPromptId, setCopiedPromptId] = useState<string | null>(null)
  const [promptFeedback, setPromptFeedback] = useState<string | null>(null)

  // Live Demo iframe preset state
  const [demoPreset, setDemoPreset] = useState<DemoPresetKey>('standard')

  // Pitfalls expand state
  const [expandedPitfallId, setExpandedPitfallId] = useState<string>('pitfall-1')

  // Studio Mode: Master Video URL form
  const videoUrlInputId = useId()
  const [videoDraftUrl, setVideoDraftUrl] = useState(initialMedia.masterVideoUrl)
  const [savingVideoUrl, setSavingVideoUrl] = useState(false)
  const [videoSaveNotice, setVideoSaveNotice] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  // Studio Mode: Teleprompter state
  const [teleprompterCueId, setTeleprompterCueId] = useState<string>(
    TELEPROMPTER_SEGMENTS[0]?.id ?? 'tp-01'
  )
  const [teleprompterScriptType, setTeleprompterScriptType] = useState<'display' | 'tts'>(
    'display'
  )
  const [teleprompterFontSize, setTeleprompterFontSize] =
    useState<TeleprompterFontSize>('lg')
  const [copiedCueId, setCopiedCueId] = useState<string | null>(null)

  // Studio Mode: 12-Shot Uploader state
  const [studioShotFilter, setStudioShotFilter] = useState<StudioShotFilter>('all')
  const [dragActiveShotId, setDragActiveShotId] = useState<QuickstartShotId | null>(null)
  const [uploadingShotId, setUploadingShotId] = useState<QuickstartShotId | null>(null)
  const [deletingShotId, setDeletingShotId] = useState<QuickstartShotId | null>(null)
  const [shotUploadNotice, setShotUploadNotice] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  // Hydrate checklist from localStorage without SSR mismatch
  useEffect(() => {
    let active = true
    queueMicrotask(() => {
      if (!active) return
      try {
        const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY)
        if (raw) {
          const parsed = JSON.parse(raw) as unknown
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            const clean: Record<string, boolean> = {}
            for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
              if (typeof v === 'boolean') {
                clean[k] = v
              }
            }
            setCheckedItems(clean)
          }
        }
      } catch {
        // Ignore malformed localStorage
      } finally {
        setChecklistHydrated(true)
      }
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!checklistHydrated) return
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedItems))
    } catch {
      // Ignore storage quota errors
    }
  }, [checkedItems, checklistHydrated])

  function handleSwitchMode(nextMode: QuickstartMode) {
    setMode(nextMode)
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      if (nextMode === 'studio') {
        url.searchParams.set('mode', 'studio')
      } else {
        url.searchParams.delete('mode')
      }
      window.history.replaceState(null, '', url.pathname + url.search + url.hash)
    }
  }

  function jumpToShot(shotId: QuickstartShotId) {
    setSelectedShotId(shotId)
    setActiveHotspotNum(1)
    setSpotlightShowLiveDemo(false)
    document
      .getElementById('quickstart-spotlight-viewer')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function handleDownloadStarterKitZip() {
    setZipLoading(true)
    setZipFeedback(null)
    try {
      const entries = await fetchQuickstartStarterKitEntries()
      const zip = new JSZip()
      for (const entry of entries) {
        zip.file(entry.meta.zipPath, entry.content)
      }
      const blob = await zip.generateAsync({ type: 'blob' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'antigravity-15min-starter-kit.zip'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      setZipFeedback(
        `ดาวน์โหลด antigravity-15min-starter-kit.zip สำเร็จ (ครบ ${entries.length} ไฟล์ รวม .agents/skills/unit-first-profit/SKILL.md)`
      )
    } catch {
      setZipFeedback('ไม่สามารถสร้างไฟล์ .zip ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง')
    } finally {
      setZipLoading(false)
    }
  }

  async function handleCopyPrompt(promptId: string, promptText: string) {
    try {
      await navigator.clipboard.writeText(promptText)
      setCopiedPromptId(promptId)
      setPromptFeedback('คัดลอกคำสั่ง Prompt ลงคลิปบอร์ดแล้ว พร้อมวางใน Google Antigravity IDE')
      setTimeout(() => {
        setCopiedPromptId((prev) => (prev === promptId ? null : prev))
      }, 2000)
    } catch {
      setPromptFeedback('เบราว์เซอร์ไม่อนุญาตคัดลอกอัตโนมัติ กรุณาลากคลุมข้อความแล้วกด Ctrl+C / ⌘+C')
    }
  }

  async function handleSaveMasterVideoUrl(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = videoDraftUrl.trim()
    if (trimmed) {
      const parsed = parseVideoEmbedUrl(trimmed)
      if (parsed.kind === 'invalid' || parsed.kind === 'none') {
        setVideoSaveNotice({
          type: 'error',
          text: 'ลิงก์วิดีโอไม่รองรับ กรุณาใช้ลิงก์ YouTube, Vimeo, Loom หรือไฟล์ .mp4/.webm/.mov ที่ถูกต้อง',
        })
        return
      }
    }

    setSavingVideoUrl(true)
    setVideoSaveNotice(null)
    try {
      const res = await fetch(QUICKSTART_MEDIA_API_PATH, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ masterVideoUrl: trimmed }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.success) {
        setVideoSaveNotice({
          type: 'error',
          text: data?.error || 'ไม่สามารถบันทึกลิงก์วิดีโอได้',
        })
        return
      }
      setMedia({
        masterVideoUrl: data.masterVideoUrl ?? '',
        shots: data.shots ?? media.shots,
      })
      setVideoSaveNotice({
        type: 'success',
        text: trimmed
          ? 'บันทึกลิงก์วิดีโอหลัก 14 นาทีเรียบร้อยแล้ว'
          : 'ล้างลิงก์วิดีโอหลักเรียบร้อยแล้ว',
      })
    } catch {
      setVideoSaveNotice({
        type: 'error',
        text: 'เกิดข้อผิดพลาดระหว่างเชื่อมต่อเซิร์ฟเวอร์',
      })
    } finally {
      setSavingVideoUrl(false)
    }
  }

  async function handleClearMasterVideoUrl() {
    setVideoDraftUrl('')
    setSavingVideoUrl(true)
    setVideoSaveNotice(null)
    try {
      const res = await fetch(QUICKSTART_MEDIA_API_PATH, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ masterVideoUrl: '' }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.success) {
        setVideoSaveNotice({
          type: 'error',
          text: data?.error || 'ไม่สามารถล้างลิงก์วิดีโอได้',
        })
        return
      }
      setMedia({
        masterVideoUrl: '',
        shots: data.shots ?? media.shots,
      })
      setVideoSaveNotice({
        type: 'success',
        text: 'ล้างลิงก์วิดีโอหลักเรียบร้อยแล้ว',
      })
    } catch {
      setVideoSaveNotice({
        type: 'error',
        text: 'เกิดข้อผิดพลาดระหว่างล้างลิงก์วิดีโอ',
      })
    } finally {
      setSavingVideoUrl(false)
    }
  }

  async function handleUploadShotFile(shotId: QuickstartShotId, file: File) {
    if (!ALLOWED_SHOT_IMAGE_MIME_SET.has(file.type.toLowerCase())) {
      setShotUploadNotice({
        type: 'error',
        text: `ไฟล์ ${file.name} ไม่รองรับ (กรุณาใช้เฉพาะไฟล์ภาพ PNG, JPG หรือ WebP เท่านั้น)`,
      })
      return
    }
    if (file.size <= 0 || file.size > MAX_SHOT_FILE_BYTES) {
      setShotUploadNotice({
        type: 'error',
        text: `ขนาดไฟล์ ${file.name} ไม่ถูกต้อง (รองรับสูงสุด 10 MB ต่อช็อต)`,
      })
      return
    }

    setUploadingShotId(shotId)
    setShotUploadNotice(null)
    try {
      const formData = new FormData()
      formData.append('shotId', shotId)
      formData.append('file', file)

      const res = await fetch(QUICKSTART_MEDIA_API_PATH, {
        method: 'POST',
        body: formData,
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.success) {
        setShotUploadNotice({
          type: 'error',
          text: data?.error || `ไม่สามารถอัปโหลดภาพสำหรับ ${shotId} ได้`,
        })
        return
      }

      setMedia({
        masterVideoUrl: data.masterVideoUrl ?? media.masterVideoUrl,
        shots: data.shots ?? media.shots,
      })
      setShotUploadNotice({
        type: 'success',
        text: `อัปโหลดภาพจริงสำหรับ ${shotId} สำเร็จ (${file.name})`,
      })
    } catch {
      setShotUploadNotice({
        type: 'error',
        text: `เกิดข้อผิดพลาดระหว่างอัปโหลดภาพสำหรับ ${shotId}`,
      })
    } finally {
      setUploadingShotId(null)
    }
  }

  async function handleDeleteShotImage(shotId: QuickstartShotId) {
    setDeletingShotId(shotId)
    setShotUploadNotice(null)
    try {
      const res = await fetch(
        `${QUICKSTART_MEDIA_API_PATH}?shotId=${encodeURIComponent(shotId)}`,
        { method: 'DELETE' }
      )
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.success) {
        setShotUploadNotice({
          type: 'error',
          text: data?.error || `ไม่สามารถลบภาพของ ${shotId} ได้`,
        })
        return
      }
      setMedia({
        masterVideoUrl: data.masterVideoUrl ?? media.masterVideoUrl,
        shots: data.shots ?? media.shots,
      })
      setShotUploadNotice({
        type: 'success',
        text: `ลบภาพหน้าจอของ ${shotId} เรียบร้อยแล้ว`,
      })
    } catch {
      setShotUploadNotice({
        type: 'error',
        text: `เกิดข้อผิดพลาดระหว่างลบภาพของ ${shotId}`,
      })
    } finally {
      setDeletingShotId(null)
    }
  }

  // Derived values
  const parsedMasterVideo = useMemo(
    () => parseVideoEmbedUrl(media.masterVideoUrl),
    [media.masterVideoUrl]
  )

  const totalChecklistCount = useMemo(
    () => QUICKSTART_SEGMENTS.reduce((sum, seg) => sum + seg.checklist.length, 0),
    []
  )

  const completedChecklistCount = useMemo(() => {
    let count = 0
    for (const seg of QUICKSTART_SEGMENTS) {
      seg.checklist.forEach((_, idx) => {
        if (checkedItems[`${seg.id}:${idx}`]) {
          count += 1
        }
      })
    }
    return count
  }, [checkedItems])

  const activeSegment = useMemo(
    () =>
      QUICKSTART_SEGMENTS.find((s) => s.id === activeSegmentId) ??
      QUICKSTART_SEGMENTS[0],
    [activeSegmentId]
  )

  const activeSegmentIdx = QUICKSTART_SEGMENTS.findIndex(
    (s) => s.id === activeSegment.id
  )

  const activeOs = useMemo(
    () =>
      QUICKSTART_OS_INSTALLERS.find((o) => o.id === activeOsTab) ??
      QUICKSTART_OS_INSTALLERS[0],
    [activeOsTab]
  )

  const activeShot = useMemo(
    () =>
      QUICKSTART_SHOTS.find((s) => s.id === selectedShotId) ?? QUICKSTART_SHOTS[0],
    [selectedShotId]
  )

  const activeShotRecord = media.shots[activeShot.id] ?? null

  const activeHotspot = useMemo(
    () =>
      activeShot.hotspots.find((h) => h.number === activeHotspotNum) ??
      activeShot.hotspots[0],
    [activeShot, activeHotspotNum]
  )

  const lightboxShot = useMemo(
    () =>
      lightboxShotId
        ? QUICKSTART_SHOTS.find((s) => s.id === lightboxShotId) ?? null
        : null,
    [lightboxShotId]
  )
  const lightboxRecord = lightboxShot ? media.shots[lightboxShot.id] ?? null : null

  const activeDemoPreset = useMemo(
    () =>
      DEMO_PRESET_CONFIG.find((p) => p.key === demoPreset) ?? DEMO_PRESET_CONFIG[0],
    [demoPreset]
  )
  const activeDemoMetrics = useMemo(
    () => computeQuickstartUnitFirst(activeDemoPreset.input),
    [activeDemoPreset]
  )

  const shotCoverageStats = useMemo(() => {
    const typeATotal = QUICKSTART_SHOTS.filter((s) => s.captureType === 'type_a').length
    const typeBTotal = QUICKSTART_SHOTS.filter((s) => s.captureType === 'type_b').length
    const typeAUploaded = QUICKSTART_SHOTS.filter(
      (s) => s.captureType === 'type_a' && Boolean(media.shots[s.id])
    ).length
    const typeBUploaded = QUICKSTART_SHOTS.filter(
      (s) => s.captureType === 'type_b' && Boolean(media.shots[s.id])
    ).length
    return {
      total: QUICKSTART_SHOTS.length,
      uploaded: typeAUploaded + typeBUploaded,
      typeATotal,
      typeAUploaded,
      typeBTotal,
      typeBUploaded,
    }
  }, [media.shots])

  const filteredStudioShots = useMemo(() => {
    if (studioShotFilter === 'type_a') {
      return QUICKSTART_SHOTS.filter((s) => s.captureType === 'type_a')
    }
    if (studioShotFilter === 'type_b') {
      return QUICKSTART_SHOTS.filter((s) => s.captureType === 'type_b')
    }
    if (studioShotFilter === 'missing') {
      return QUICKSTART_SHOTS.filter((s) => !media.shots[s.id])
    }
    return QUICKSTART_SHOTS
  }, [studioShotFilter, media.shots])

  const activeTeleprompterCue = useMemo(
    () =>
      TELEPROMPTER_SEGMENTS.find((c) => c.id === teleprompterCueId) ??
      TELEPROMPTER_SEGMENTS[0],
    [teleprompterCueId]
  )
  const activeTeleprompterIdx = TELEPROMPTER_SEGMENTS.findIndex(
    (c) => c.id === activeTeleprompterCue.id
  )

  const teleprompterFontClass =
    teleprompterFontSize === 'sm'
      ? 'text-base leading-relaxed'
      : teleprompterFontSize === 'md'
      ? 'text-lg sm:text-xl leading-relaxed'
      : teleprompterFontSize === 'lg'
      ? 'text-xl sm:text-2xl leading-relaxed'
      : 'text-2xl sm:text-3xl leading-snug'

  return (
    <div className="space-y-8 pb-20">
      {/* Hero Header & Mode Switcher */}
      <section
        aria-label="ส่วนหัวคู่มือ Google Antigravity IDE 15 นาที"
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-600 text-white">
                <Rocket className="w-3.5 h-3.5" aria-hidden="true" />
                {QUICKSTART_BRAND_FACTS.penName} · {QUICKSTART_BRAND_FACTS.brandName}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                สอนโดย {QUICKSTART_BRAND_FACTS.instructorName}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                <Clock className="w-3.5 h-3.5 text-slate-600" aria-hidden="true" />
                {QUICKSTART_BRAND_FACTS.totalDurationLabel} · ไม่ต้องมีพื้นฐานเขียนโค้ด
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
              คู่มือ 15 นาทีเริ่มใช้ Google Antigravity IDE แบบหน้าจอจริง
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              คู่มือปฏิบัติจริงสำหรับเจ้าของธุรกิจที่{' '}
              <strong className="text-slate-900">
                ไม่ได้จบสายไอทีหรือไม่เคยเขียนโค้ดมาก่อน
              </strong>{' '}
              — เดินตามทีละขั้นตั้งแต่ดาวน์โหลด ล็อกอิน Google ตั้งรั้วปลอดภัย{' '}
              <code className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 text-xs font-mono">
                Request Review
              </code>{' '}
              จนได้เว็บแอปธุรกิจ{' '}
              <strong className="text-slate-900">
                {QUICKSTART_BRAND_FACTS.appTitle}
              </strong>{' '}
              ที่ดับเบิลคลิกเปิดใช้งานได้ทันที
            </p>
          </div>

          {/* 2-Mode Toggle Button */}
          <div
            role="group"
            aria-label="สลับโหมดการใช้งานหน้าคู่มือ"
            className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 shrink-0"
          >
            <button
              type="button"
              aria-pressed={mode === 'learner'}
              onClick={() => handleSwitchMode('learner')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors motion-reduce:transition-none cursor-pointer ${
                mode === 'learner'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              โหมดผู้เรียน (15 นาที)
            </button>
            <button
              type="button"
              aria-pressed={mode === 'studio'}
              onClick={() => handleSwitchMode('studio')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors motion-reduce:transition-none cursor-pointer ${
                mode === 'studio'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Clapperboard className="w-4 h-4" aria-hidden="true" />
              โหมดสตูดิโออาจารย์โอ๋
            </button>
          </div>
        </div>

        {/* 1-Click Starter Kit ZIP + Quick Actions */}
        <div className="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-emerald-50/60 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-600 text-white">
                  1-Click Starter Kit (.zip)
                </span>
                <span className="text-xs font-bold text-slate-800">
                  ครบ 6 ไฟล์พร้อมเปิดในโฟลเดอร์ {QUICKSTART_BRAND_FACTS.workspaceFolderName}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600">
                รวมแอปตัวอย่าง Zero-Dependency (3 ไฟล์),{' '}
                <code className="font-mono text-xs bg-white px-1 py-0.5 rounded border border-slate-200">
                  AGENTS.md
                </code>
                ,{' '}
                <code className="font-mono text-xs bg-white px-1 py-0.5 rounded border border-slate-200">
                  PROMPTS.md
                </code>{' '}
                และ{' '}
                <code className="font-mono text-xs bg-white px-1 py-0.5 rounded border border-slate-200">
                  .agents/skills/unit-first-profit/SKILL.md
                </code>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={zipLoading}
                onClick={handleDownloadStarterKitZip}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                {zipLoading
                  ? 'กำลังแพ็กไฟล์ .zip...'
                  : 'ดาวน์โหลด Starter Kit (.zip) 6 ไฟล์'}
              </button>

              <button
                type="button"
                aria-expanded={starterFilesOpen}
                onClick={() => setStarterFilesOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
              >
                <FolderArchive className="w-4 h-4 text-blue-600" aria-hidden="true" />
                ดูรายชื่อ 6 ไฟล์
                {starterFilesOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>

              {mode === 'learner' && (
                <a
                  href="#quickstart-live-demo"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold text-emerald-900"
                >
                  <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  ลองเล่นแอปตัวอย่างสด
                </a>
              )}
            </div>
          </div>

          <div aria-live="polite">
            {zipFeedback && (
              <div className="rounded-lg border border-blue-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-800">
                {zipFeedback}
              </div>
            )}
          </div>

          {starterFilesOpen && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2 border-t border-blue-100">
              {STARTER_KIT_FILES.map((file) => (
                <div
                  key={file.key}
                  className="rounded-xl border border-slate-200 bg-white p-3 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <FileCode2 className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                      {file.title}
                    </span>
                    <a
                      href={file.apiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-semibold text-blue-600 hover:underline inline-flex items-center gap-0.5"
                    >
                      เปิดดู
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                  <div className="font-mono text-[11px] text-slate-500 break-all">
                    {file.zipPath}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {file.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {mode === 'studio' ? (
        /* ==================== STUDIO MODE (?mode=studio) ==================== */
        <div className="space-y-8">
          {/* Studio Banner */}
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900">
                <Clapperboard className="w-4 h-4" aria-hidden="true" />
                สตูดิโอผลิตสื่อ 14 นาทีสำหรับอาจารย์โอ๋ (?mode=studio)
              </div>
              <p className="text-xs sm:text-sm text-amber-950">
                จัดการลิงก์วิดีโอมาสเตอร์ อ่านบทพูด Teleprompter ตาม Timecode 12 ช็อต และอัปโหลดภาพแคปหน้าจอจริงแบบ Drag-and-Drop
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="px-3 py-1.5 rounded-xl bg-white border border-amber-200 text-slate-800">
                ภาพหน้าจอจริง: {shotCoverageStats.uploaded} / {shotCoverageStats.total} ช็อต
              </span>
              <button
                type="button"
                onClick={() => handleSwitchMode('learner')}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
              >
                สลับดูมุมมองผู้เรียน
              </button>
            </div>
          </div>

          {/* Studio 1: Master Video URL Editor */}
          <section
            aria-labelledby="studio-video-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1">
                <h2
                  id="studio-video-heading"
                  className="text-lg font-bold text-slate-900 flex items-center gap-2"
                >
                  <Video className="w-5 h-5 text-blue-600" aria-hidden="true" />
                  1. จัดการลิงก์วิดีโอมาสเตอร์ 14 นาที (Master Video URL)
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  วางลิงก์ YouTube, Vimeo, Loom หรือไฟล์วิดีโอตรง (.mp4 / .webm / .mov) เพื่อแสดงในโหมดผู้เรียนทันที
                </p>
              </div>
              {parsedMasterVideo.providerLabel && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                  กำลังแสดงผล: {parsedMasterVideo.providerLabel}
                </span>
              )}
            </div>

            <form onSubmit={handleSaveMasterVideoUrl} className="space-y-3">
              <label
                htmlFor={videoUrlInputId}
                className="block text-xs font-bold text-slate-800"
              >
                URL วิดีโอหลัก (บันทึกผ่าน PUT {QUICKSTART_MEDIA_API_PATH})
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id={videoUrlInputId}
                  type="url"
                  inputMode="url"
                  value={videoDraftUrl}
                  onChange={(e) => {
                    setVideoDraftUrl(e.target.value)
                    if (videoSaveNotice) setVideoSaveNotice(null)
                  }}
                  placeholder="https://www.youtube.com/watch?v=... หรือ https://www.loom.com/share/..."
                  className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={savingVideoUrl}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                  >
                    <Link2 className="w-4 h-4" aria-hidden="true" />
                    {savingVideoUrl ? 'กำลังบันทึก...' : 'บันทึกลิงก์วิดีโอ'}
                  </button>
                  {media.masterVideoUrl && (
                    <button
                      type="button"
                      disabled={savingVideoUrl}
                      onClick={handleClearMasterVideoUrl}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-xs font-bold text-slate-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      ล้างลิงก์
                    </button>
                  )}
                </div>
              </div>
            </form>

            <div aria-live="polite">
              {videoSaveNotice && (
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold border ${
                    videoSaveNotice.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-700'
                  }`}
                >
                  {videoSaveNotice.text}
                </div>
              )}
            </div>

            {parsedMasterVideo.kind === 'iframe' && parsedMasterVideo.embedUrl ? (
              <div className="aspect-video w-full max-w-3xl rounded-xl overflow-hidden border border-slate-200 bg-slate-950">
                <iframe
                  src={parsedMasterVideo.embedUrl}
                  title="ตัวอย่างวิดีโอมาสเตอร์ Google Antigravity 15 นาที"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
            ) : parsedMasterVideo.kind === 'video' && parsedMasterVideo.embedUrl ? (
              <video
                controls
                playsInline
                src={parsedMasterVideo.embedUrl}
                className="w-full max-w-3xl aspect-video rounded-xl border border-slate-200 bg-black"
              />
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-xs text-slate-600">
                ยังไม่ได้บันทึกลิงก์วิดีโอมาสเตอร์ — เมื่อบันทึกแล้ว ผู้เรียนจะเห็นตัวเล่นวิดีโออยู่ด้านบนสุดของคู่มือทันที
              </div>
            )}
          </section>

          {/* Studio 2: 14-Minute Timecoded Teleprompter */}
          <section
            aria-labelledby="studio-teleprompter-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <h2
                  id="studio-teleprompter-heading"
                  className="text-lg font-bold text-slate-900 flex items-center gap-2"
                >
                  <Volume2 className="w-5 h-5 text-blue-600" aria-hidden="true" />
                  2. Teleprompter บทพูด 14 นาที (12 คิวตาม Timecode)
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  เลือกคิวตามช่วงเวลา ปรับขนาดตัวอักษรหน้ากล้อง และสลับระหว่างบทพูดสดกับบทส่งเข้า TTS ได้ทันที
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div
                  role="group"
                  aria-label="เลือกรูปแบบบทพูด"
                  className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1"
                >
                  <button
                    type="button"
                    aria-pressed={teleprompterScriptType === 'display'}
                    onClick={() => setTeleprompterScriptType('display')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      teleprompterScriptType === 'display'
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    บทพูดหน้ากล้อง
                  </button>
                  <button
                    type="button"
                    aria-pressed={teleprompterScriptType === 'tts'}
                    onClick={() => setTeleprompterScriptType('tts')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      teleprompterScriptType === 'tts'
                        ? 'bg-white text-blue-700 shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    บทอ่าน TTS ({TELEPROMPTER_TTS_GUIDELINES.ttsPenName})
                  </button>
                </div>

                <div
                  role="group"
                  aria-label="ปรับขนาดตัวอักษร Teleprompter"
                  className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1"
                >
                  {(
                    [
                      { id: 'sm', label: 'ก' },
                      { id: 'md', label: 'ก+' },
                      { id: 'lg', label: 'ก++' },
                      { id: 'xl', label: 'ใหญ่สุด' },
                    ] as const
                  ).map((sz) => (
                    <button
                      key={sz.id}
                      type="button"
                      aria-pressed={teleprompterFontSize === sz.id}
                      onClick={() => setTeleprompterFontSize(sz.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        teleprompterFontSize === sz.id
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {sz.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* TTS Pronunciation Guideline Box */}
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 flex items-start gap-2.5 text-xs text-blue-950">
              <Volume2 className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5">
                <div className="font-bold">
                  กติกาออกเสียง &amp; TTS มาตรฐาน (UI: “{TELEPROMPTER_TTS_GUIDELINES.uiPenName}” → เสียงพากย์: “
                  {TELEPROMPTER_TTS_GUIDELINES.ttsPenName}”)
                </div>
                <p className="text-blue-900 leading-relaxed">
                  {TELEPROMPTER_TTS_GUIDELINES.ttsRuleSummary}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Cue List */}
              <div className="lg:col-span-4 space-y-1.5 max-h-[26rem] overflow-y-auto pr-1">
                {TELEPROMPTER_SEGMENTS.map((cue, idx) => {
                  const isActive = cue.id === activeTeleprompterCue.id
                  return (
                    <button
                      key={cue.id}
                      type="button"
                      onClick={() => setTeleprompterCueId(cue.id)}
                      className={`w-full text-left rounded-xl border p-3 transition-colors motion-reduce:transition-none cursor-pointer ${
                        isActive
                          ? 'bg-blue-50 border-blue-400 shadow-xs'
                          : 'bg-white border-slate-200 hover:border-blue-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                        <span className="font-mono px-2 py-0.5 rounded bg-slate-900 text-white">
                          {cue.timecode}
                        </span>
                        <span className="text-slate-500">คิว {idx + 1}/12 · {cue.shotId}</span>
                      </div>
                      <div className="text-xs font-bold text-slate-900 mt-1.5">
                        {cue.title}
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* Active Teleprompter Stage */}
              <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-slate-950 text-white p-5 sm:p-6 flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="px-2.5 py-1 rounded-md bg-blue-600 font-mono font-bold">
                        {activeTeleprompterCue.timecode}
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-200 font-mono">
                        {activeTeleprompterCue.shotId}
                      </span>
                      <span className="font-bold text-amber-300">
                        {activeTeleprompterCue.title}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={async () => {
                        const text =
                          teleprompterScriptType === 'tts'
                            ? activeTeleprompterCue.ttsScript
                            : activeTeleprompterCue.displayScript
                        try {
                          await navigator.clipboard.writeText(text)
                          setCopiedCueId(activeTeleprompterCue.id)
                          setTimeout(
                            () =>
                              setCopiedCueId((prev) =>
                                prev === activeTeleprompterCue.id ? null : prev
                              ),
                            1800
                          )
                        } catch {
                          // ignore clipboard error
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white cursor-pointer"
                    >
                      {copiedCueId === activeTeleprompterCue.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                          คัดลอกบทแล้ว
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          คัดลอกบทนี้
                        </>
                      )}
                    </button>
                  </div>

                  <div className="rounded-xl bg-slate-900 border border-slate-800 px-3.5 py-2.5 text-xs text-slate-300">
                    <strong className="text-amber-300">คิวหน้าจอ:</strong>{' '}
                    {activeTeleprompterCue.cameraCue}
                  </div>

                  <p className={`${teleprompterFontClass} font-medium text-white pt-1`}>
                    {teleprompterScriptType === 'tts'
                      ? activeTeleprompterCue.ttsScript
                      : activeTeleprompterCue.displayScript}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-emerald-300">
                    <strong>หมายเหตุผู้สอน:</strong> {activeTeleprompterCue.ttsNote}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={activeTeleprompterIdx <= 0}
                      onClick={() => {
                        const prev = TELEPROMPTER_SEGMENTS[activeTeleprompterIdx - 1]
                        if (prev) setTeleprompterCueId(prev.id)
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-bold cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      คิวก่อนหน้า
                    </button>
                    <button
                      type="button"
                      disabled={activeTeleprompterIdx >= TELEPROMPTER_SEGMENTS.length - 1}
                      onClick={() => {
                        const next = TELEPROMPTER_SEGMENTS[activeTeleprompterIdx + 1]
                        if (next) setTeleprompterCueId(next.id)
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-xs font-bold cursor-pointer"
                    >
                      คิวถัดไป
                      <ChevronRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Studio 3: 12-Shot Real-Screen Capture Manager & Drag-and-Drop Uploader */}
          <section
            aria-labelledby="studio-shots-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <h2
                  id="studio-shots-heading"
                  className="text-lg font-bold text-slate-900 flex items-center gap-2"
                >
                  <ImagePlus className="w-5 h-5 text-blue-600" aria-hidden="true" />
                  3. ตัวจัดการภาพหน้าจอจริง 12 ช็อต (Drag &amp; Drop PNG / JPG / WebP)
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  แยกชัดเจนระหว่าง Type A (เว็บ/แอปตัวอย่างจริง) และ Type B (หน้าจอ Antigravity IDE บนเครื่องจริง) · รองรับไฟล์ไม่เกิน 10 MB ต่อช็อต
                </p>
              </div>

              {/* Progress Counter */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="px-3 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900">
                  อัปโหลดแล้ว {shotCoverageStats.uploaded} / {shotCoverageStats.total} ช็อต
                </span>
                <span className="px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800">
                  Type A: {shotCoverageStats.typeAUploaded}/{shotCoverageStats.typeATotal}
                </span>
                <span className="px-2.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-800">
                  Type B: {shotCoverageStats.typeBUploaded}/{shotCoverageStats.typeBTotal}
                </span>
              </div>
            </div>

            {/* Filter Tabs */}
            <div
              role="group"
              aria-label="กรองรายการช็อต"
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: 'all', label: `ทั้งหมด (${shotCoverageStats.total})` },
                  {
                    id: 'type_a',
                    label: `Type A: เว็บ/แอปจริง (${shotCoverageStats.typeATotal})`,
                  },
                  {
                    id: 'type_b',
                    label: `Type B: หน้าจอ Desktop/IDE จริง (${shotCoverageStats.typeBTotal})`,
                  },
                  {
                    id: 'missing',
                    label: `ยังไม่อัปโหลด (${shotCoverageStats.total - shotCoverageStats.uploaded})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={studioShotFilter === tab.id}
                  onClick={() => setStudioShotFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors motion-reduce:transition-none ${
                    studioShotFilter === tab.id
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div aria-live="polite">
              {shotUploadNotice && (
                <div
                  className={`rounded-xl px-4 py-2.5 text-xs font-semibold border ${
                    shotUploadNotice.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-700'
                  }`}
                >
                  {shotUploadNotice.text}
                </div>
              )}
            </div>

            {/* 12 Shot Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredStudioShots.map((shot) => {
                const record = media.shots[shot.id] ?? null
                const isDragging = dragActiveShotId === shot.id
                const isUploading = uploadingShotId === shot.id
                const isDeleting = deletingShotId === shot.id
                const fileInputId = `shot-upload-${shot.id}`

                return (
                  <article
                    key={shot.id}
                    className={`rounded-2xl border p-4 space-y-3 transition-colors motion-reduce:transition-none ${
                      isDragging
                        ? 'border-blue-500 bg-blue-50/70'
                        : record
                        ? 'border-emerald-200 bg-emerald-50/20'
                        : 'border-slate-200 bg-white'
                    }`}
                    onDragOver={(e) => {
                      e.preventDefault()
                      if (dragActiveShotId !== shot.id) {
                        setDragActiveShotId(shot.id)
                      }
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault()
                      if (dragActiveShotId === shot.id) {
                        setDragActiveShotId(null)
                      }
                    }}
                    onDrop={(e) => {
                      e.preventDefault()
                      setDragActiveShotId(null)
                      const file = e.dataTransfer.files?.[0]
                      if (file) {
                        void handleUploadShotFile(shot.id, file)
                      }
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                        <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono">
                          #{shot.order} · {shot.timecode}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full ${
                            shot.captureType === 'type_a'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {shot.captureType === 'type_a' ? 'Type A · เว็บ/แอป' : 'Type B · Desktop IDE'}
                        </span>
                      </div>

                      {record ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          มีภาพจริงแล้ว
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-amber-700">
                          รอภาพแคปหน้าจอจริง
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{shot.title}</h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {shot.screenInstruction}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        สัดส่วนแนะนำ: {shot.aspectRatioNote}
                      </p>
                    </div>

                    {record ? (
                      <div className="space-y-2.5">
                        <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-950">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={getShotAssetUrl(record.assetFilename)}
                            alt={`${shot.title} (${record.originalName})`}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                          <span className="truncate max-w-[14rem]" title={record.originalName}>
                            {record.originalName} · {formatThaiTimestamp(record.updatedAt)}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setLightboxShotId(shot.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 font-bold text-slate-700 cursor-pointer"
                            >
                              <Maximize2 className="w-3 h-3" aria-hidden="true" />
                              เต็มจอ
                            </button>
                            <label
                              htmlFor={fileInputId}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 font-bold text-blue-700 cursor-pointer"
                            >
                              <Upload className="w-3 h-3" aria-hidden="true" />
                              {isUploading ? 'กำลังอัปโหลด...' : 'เปลี่ยนภาพ'}
                              <input
                                id={fileInputId}
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                disabled={isUploading || isDeleting}
                                onChange={(e) => {
                                  const f = e.target.files?.[0]
                                  e.target.value = ''
                                  if (f) void handleUploadShotFile(shot.id, f)
                                }}
                                className="sr-only"
                              />
                            </label>
                            <button
                              type="button"
                              disabled={isUploading || isDeleting}
                              onClick={() => handleDeleteShotImage(shot.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 bg-white hover:bg-red-50 font-bold text-red-700 cursor-pointer disabled:opacity-50"
                            >
                              <Trash2 className="w-3 h-3" aria-hidden="true" />
                              {isDeleting ? 'กำลังลบ...' : 'ลบ'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <label
                        htmlFor={fileInputId}
                        className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed p-5 text-center cursor-pointer transition-colors motion-reduce:transition-none ${
                          isDragging
                            ? 'border-blue-500 bg-blue-50 text-blue-800'
                            : 'border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50/40 text-slate-600'
                        }`}
                      >
                        <Upload className="w-5 h-5 text-blue-600" aria-hidden="true" />
                        <span className="text-xs font-bold text-slate-800">
                          {isUploading
                            ? `กำลังอัปโหลดภาพสำหรับ ${shot.id}...`
                            : 'ลากภาพมาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์ (PNG / JPG / WebP)'}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          รองรับสูงสุด 10 MB · Overlay: {shot.overlayText}
                        </span>
                        <input
                          id={fileInputId}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          disabled={isUploading}
                          onChange={(e) => {
                            const f = e.target.files?.[0]
                            e.target.value = ''
                            if (f) void handleUploadShotFile(shot.id, f)
                          }}
                          className="sr-only"
                        />
                      </label>
                    )}
                  </article>
                )
              })}
            </div>
          </section>
        </div>
      ) : (
        /* ==================== LEARNER MODE (15 นาที) ==================== */
        <div className="space-y-8">
          {/* 2. Master Video Player (14 นาที) */}
          <section
            aria-labelledby="learner-video-heading"
            className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 text-blue-600" aria-hidden="true" />
                <h2 id="learner-video-heading" className="text-sm sm:text-base font-bold text-slate-900">
                  วิดีโอสอนหน้าจอจริง 14 นาที — Google Antigravity IDE Quickstart
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {parsedMasterVideo.providerLabel && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800">
                    {parsedMasterVideo.providerLabel}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleSwitchMode('studio')}
                  className="text-xs font-bold text-blue-700 hover:underline cursor-pointer"
                >
                  จัดการวิดีโอใน Studio Mode
                </button>
              </div>
            </div>

            {parsedMasterVideo.kind === 'iframe' && parsedMasterVideo.embedUrl ? (
              <div className="aspect-video w-full bg-slate-950">
                <iframe
                  src={parsedMasterVideo.embedUrl}
                  title="วิดีโอสอนหน้าจอจริง Google Antigravity IDE 14 นาที"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
            ) : parsedMasterVideo.kind === 'video' && parsedMasterVideo.embedUrl ? (
              <video
                controls
                playsInline
                src={parsedMasterVideo.embedUrl}
                className="w-full aspect-video bg-black"
              />
            ) : (
              /* Honest Placeholder Card */
              <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-5 sm:p-7 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2 max-w-2xl">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-bold">
                      <Video className="w-3.5 h-3.5" aria-hidden="true" />
                      สถานะวิดีโอมาสเตอร์: รอแนบลิงก์คลิปจริงจากอาจารย์โอ๋
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold leading-snug">
                      ยังไม่ได้อัปโหลดลิงก์วิดีโอ 14 นาที — คุณสามารถเรียนตามคู่มือ 4 ขั้นตอนและภาพ 12 ช็อตด้านล่างได้ครบ 100%
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      เมื่ออาจารย์โอ๋ถ่ายทำและวางลิงก์ YouTube / Vimeo / Loom หรือไฟล์ .mp4 ใน Studio Mode แล้ว เครื่องเล่นวิดีโอเต็มจอจะแสดงตรงนี้โดยอัตโนมัติ
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSwitchMode('studio')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors motion-reduce:transition-none"
                  >
                    <Clapperboard className="w-4 h-4" aria-hidden="true" />
                    ไปแนบลิงก์วิดีโอใน Studio Mode
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {QUICKSTART_SEGMENTS.map((seg) => (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => {
                        setActiveSegmentId(seg.id)
                        document
                          .getElementById('quickstart-4step-stepper')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }}
                      className="text-left rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 p-3.5 space-y-1 cursor-pointer transition-colors motion-reduce:transition-none"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-bold text-amber-300">
                        <span>ขั้นที่ {seg.stepNumber}</span>
                        <span className="font-mono">{seg.timecode}</span>
                      </div>
                      <div className="text-xs font-bold text-white leading-snug">
                        {seg.title}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* 3. 4-Step 14-Min Tour Stepper */}
          <section
            id="quickstart-4step-stepper"
            aria-labelledby="stepper-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 id="stepper-heading" className="text-xl font-bold text-slate-900">
                  เส้นทางลงมือทำ 4 ขั้นตอน (14:00 นาที)
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  ติ๊กเช็กแต่ละขั้นระหว่างทำจริงบนเครื่อง (บันทึกอัตโนมัติในเบราว์เซอร์ของคุณ)
                </p>
              </div>
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                เช็กลิสต์สำเร็จ: {completedChecklistCount} / {totalChecklistCount} ข้อ
              </div>
            </div>

            {/* Step Tabs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {QUICKSTART_SEGMENTS.map((seg) => {
                const isActive = seg.id === activeSegment.id
                const segDoneCount = seg.checklist.filter(
                  (_, idx) => checkedItems[`${seg.id}:${idx}`]
                ).length
                const allDone = segDoneCount === seg.checklist.length

                return (
                  <button
                    key={seg.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveSegmentId(seg.id)}
                    className={`text-left rounded-xl border p-3.5 transition-colors motion-reduce:transition-none cursor-pointer ${
                      isActive
                        ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500'
                        : 'bg-slate-50/60 border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                      <span
                        className={`px-2 py-0.5 rounded-md ${
                          isActive
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-900 text-white'
                        }`}
                      >
                        ขั้นที่ {seg.stepNumber}
                      </span>
                      <span className="font-mono text-slate-600">{seg.timecode}</span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 mt-2 leading-snug">
                      {seg.title}
                    </div>
                    <div className="text-[11px] font-semibold mt-2 text-slate-600 flex items-center justify-between">
                      <span>{seg.durationLabel}</span>
                      <span className={allDone ? 'text-emerald-700 font-bold' : ''}>
                        {segDoneCount}/{seg.checklist.length} ข้อ
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Active Segment Body */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                <div className="space-y-1 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-blue-700">
                    <span>
                      ขั้นที่ {activeSegment.stepNumber} ({activeSegment.timecode})
                    </span>
                    <span>·</span>
                    <span>{activeSegment.durationLabel}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {activeSegment.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600">{activeSegment.goal}</p>
                </div>

                {/* Jump to Shot buttons */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {activeSegment.shotIds.map((shotId) => (
                    <button
                      key={shotId}
                      type="button"
                      onClick={() => jumpToShot(shotId)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-200 bg-white hover:bg-blue-50 text-xs font-bold text-blue-700 cursor-pointer"
                    >
                      <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
                      ดูภาพ {shotId}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Screen Highlights */}
                <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    จุดสำคัญบนหน้าจอในขั้นนี้
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-700 leading-relaxed list-disc list-inside">
                    {activeSegment.screenHighlights.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                {/* Interactive Checklist */}
                <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    เช็กลิสต์ลงมือทำจริง (Interactive Checklist)
                  </div>
                  <div className="space-y-2">
                    {activeSegment.checklist.map((label, idx) => {
                      const key = `${activeSegment.id}:${idx}`
                      const checked = Boolean(checkedItems[key])
                      return (
                        <label
                          key={key}
                          className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs sm:text-sm cursor-pointer transition-colors motion-reduce:transition-none ${
                            checked
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                              : 'bg-slate-50/70 border-slate-200 hover:border-blue-300 text-slate-800'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setCheckedItems((prev) => ({
                                ...prev,
                                [key]: e.target.checked,
                              }))
                            }
                            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 cursor-pointer"
                          />
                          <span className={checked ? 'line-through opacity-80' : ''}>
                            {label}
                          </span>
                        </label>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Segment-Specific Rich Reference Cards */}
              {activeSegment.id === 'seg-1' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Real OS Installers */}
                  <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-900">
                        ตัวติดตั้งจริงแยกตามระบบปฏิบัติการ
                      </h4>
                      <a
                        href={QUICKSTART_BRAND_FACTS.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
                      >
                        antigravity.google/download
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>

                    <div
                      role="group"
                      aria-label="เลือกระบบปฏิบัติการ"
                      className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1"
                    >
                      {QUICKSTART_OS_INSTALLERS.map((os) => (
                        <button
                          key={os.id}
                          type="button"
                          aria-pressed={activeOsTab === os.id}
                          onClick={() => setActiveOsTab(os.id)}
                          className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${
                            activeOsTab === os.id
                              ? 'bg-white text-blue-700 shadow-xs'
                              : 'text-slate-600'
                          }`}
                        >
                          {os.osLabel}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-2 text-xs text-slate-700">
                      <div className="font-semibold text-slate-900">
                        สเปกขั้นต่ำ: {activeOs.requirements}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeOs.installerPackages.map((pkg) => (
                          <span
                            key={pkg}
                            className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[11px] font-bold text-slate-800"
                          >
                            {pkg}
                          </span>
                        ))}
                      </div>
                      <ol className="list-decimal list-inside space-y-1 leading-relaxed pt-1">
                        {activeOs.installSteps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  {/* Permission Levels (Deny > Ask > Allow) */}
                  <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                        ระดับสิทธิ์ความปลอดภัย
                      </h4>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[11px] font-mono font-bold">
                        {QUICKSTART_BRAND_FACTS.permissionHierarchy}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {QUICKSTART_PERMISSION_LEVELS.map((perm) => (
                        <div
                          key={perm.id}
                          className={`rounded-xl border p-3 space-y-1 ${
                            perm.recommendedForBeginners
                              ? 'border-emerald-300 bg-emerald-50/70'
                              : 'border-slate-200 bg-slate-50/60'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-slate-900">
                              {perm.name}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                perm.recommendedForBeginners
                                  ? 'bg-emerald-600 text-white'
                                  : perm.id === 'turbo'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {perm.badge}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed">
                            {perm.summary}
                          </p>
                          <p className="text-[11px] text-slate-500">{perm.behavior}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeSegment.id === 'seg-2' && (
                <div className="space-y-4">
                  {/* 3 IDE Zones */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {QUICKSTART_IDE_ZONES.map((zone) => (
                      <div
                        key={zone.id}
                        className="rounded-xl border border-slate-200 bg-white p-4 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-blue-700">
                          <span>โซน {zone.order} · {zone.positionLabel}</span>
                          {zone.shortcut && (
                            <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">
                              {zone.shortcut}
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-slate-900">{zone.name}</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {zone.thaiRole}
                        </p>
                        <p className="text-[11px] text-emerald-800 bg-emerald-50 rounded-lg px-2.5 py-1.5">
                          <strong>ทิปมือใหม่:</strong> {zone.beginnerTip}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* 3 Modalities & 5 Key Tools */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <Layers className="w-4 h-4 text-blue-600" aria-hidden="true" />
                        3 Modality การสั่ง AI (จากเบาไปลึก)
                      </h4>
                      <div className="space-y-2">
                        {QUICKSTART_MODALITIES.map((mod) => (
                          <div
                            key={mod.id}
                            className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                              <span className="text-blue-700">
                                {mod.levelLabel} · {mod.name}
                              </span>
                              <span className="font-mono text-[11px] bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700">
                                {mod.trigger}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600">{mod.bestFor}</p>
                            <p className="text-[11px] text-slate-500">{mod.controls}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <Terminal className="w-4 h-4 text-blue-600" aria-hidden="true" />
                        5 เครื่องมือสำคัญบนหน้าจอ
                      </h4>
                      <div className="space-y-2">
                        {QUICKSTART_FIVE_TOOLS.map((tool) => (
                          <div
                            key={tool.order}
                            className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5 flex items-start gap-2.5"
                          >
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-bold shrink-0 mt-0.5">
                              {tool.order}
                            </span>
                            <div className="space-y-0.5">
                              <div className="text-xs font-bold text-slate-900">
                                {tool.name}{' '}
                                <span className="text-slate-500 font-semibold">
                                  ({tool.thaiLabel})
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 leading-relaxed">
                                {tool.howToUse}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeSegment.id === 'seg-3' && (
                <div className="rounded-xl border border-blue-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-slate-900">
                      พร้อมลงมือสั่งงานจริงด้วย 3 Thai Prompts และทดสอบแอปตัวอย่างสด
                    </div>
                    <p className="text-xs text-slate-600">
                      คัดลอกคำสั่ง Prompt 1 → 2 → 3 ด้านล่างไปวางใน Google Antigravity IDE หรือกดเปิดหน้าต่างแอปตัวอย่างที่รันได้จริงทันที
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href="#quickstart-prompts"
                      className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                    >
                      ไปที่ 3 คำสั่ง Prompt
                    </a>
                    <a
                      href="#quickstart-live-demo"
                      className="px-3.5 py-2 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold"
                    >
                      เปิด Live Demo สด
                    </a>
                  </div>
                </div>
              )}

              {activeSegment.id === 'seg-4' && (
                <div className="rounded-xl border border-emerald-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1 max-w-2xl">
                    <div className="text-sm font-bold text-slate-900">
                      ฝัง .agents/skills/unit-first-profit/SKILL.md แล้วพร้อมขึ้นขั้น 3-Brain OS
                    </div>
                    <p className="text-xs text-slate-600">
                      ทักษะนี้ถูกแพ็กรวมอยู่ในไฟล์ Starter Kit (.zip) ด้านบนเรียบร้อยแล้ว และในบทต่อไปคุณจะได้สร้างทีม AI Workforce ครบ 3 สมอง
                    </p>
                  </div>
                  <Link
                    href="/three-brain-academy"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                  >
                    ไปต่อยัง 3-Brain OS Academy (13 ภารกิจ)
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              )}

              {/* Step Prev/Next Bar */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <button
                  type="button"
                  disabled={activeSegmentIdx <= 0}
                  onClick={() => {
                    const prev = QUICKSTART_SEGMENTS[activeSegmentIdx - 1]
                    if (prev) setActiveSegmentId(prev.id)
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  ขั้นก่อนหน้า
                </button>
                <button
                  type="button"
                  disabled={activeSegmentIdx >= QUICKSTART_SEGMENTS.length - 1}
                  onClick={() => {
                    const next = QUICKSTART_SEGMENTS[activeSegmentIdx + 1]
                    if (next) setActiveSegmentId(next.id)
                  }}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                >
                  ขั้นถัดไป
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </section>

          {/* 4. 12-Shot Interactive Spotlight Viewer */}
          <section
            id="quickstart-spotlight-viewer"
            aria-labelledby="spotlight-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 id="spotlight-heading" className="text-xl font-bold text-slate-900">
                  ตารางภาพหน้าจอจริง 12 ช็อต (Interactive Spotlight Viewer)
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  แยกแสดงชัดเจนระหว่าง{' '}
                  <strong className="text-emerald-700">Type A (เว็บ/แอปตัวอย่างจริง)</strong>{' '}
                  และ{' '}
                  <strong className="text-blue-700">
                    Type B (Real-Screen Capture Card บนเครื่อง Desktop จริง)
                  </strong>{' '}
                  · คลิกตัวเลข 1..N เพื่อดูจุดสังเกตทีละจุด
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 border border-slate-200">
                  มีภาพจริงแล้ว {shotCoverageStats.uploaded} / {shotCoverageStats.total} ช็อต
                </span>
                <button
                  type="button"
                  onClick={() => handleSwitchMode('studio')}
                  className="px-3 py-1.5 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 cursor-pointer"
                >
                  อัปโหลดภาพใน Studio Mode
                </button>
              </div>
            </div>

            {/* 12 Shot Selector Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
              {QUICKSTART_SHOTS.map((shot) => {
                const isSelected = shot.id === activeShot.id
                const hasImg = Boolean(media.shots[shot.id])
                return (
                  <button
                    key={shot.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setSelectedShotId(shot.id)
                      setActiveHotspotNum(1)
                      setSpotlightShowLiveDemo(false)
                    }}
                    className={`text-left rounded-xl border p-2.5 transition-colors motion-reduce:transition-none cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500'
                        : 'bg-white border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                      <span className="font-mono text-slate-900">#{shot.order}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded ${
                          shot.captureType === 'type_a'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {shot.captureType === 'type_a' ? 'Type A' : 'Type B'}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 mt-1">
                      {shot.timecode}
                    </div>
                    <div className="text-xs font-bold text-slate-900 mt-0.5 line-clamp-1">
                      {shot.title}
                    </div>
                    <div className="text-[10px] mt-1 font-semibold">
                      {hasImg ? (
                        <span className="text-emerald-700">● มีภาพจริง</span>
                      ) : (
                        <span className="text-slate-400">○ Capture Card</span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Active Shot Spotlight */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="px-2.5 py-0.5 rounded-md bg-slate-900 text-white font-mono">
                      Shot {activeShot.order}/12 · {activeShot.timecode}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full ${
                        activeShot.captureType === 'type_a'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-blue-100 text-blue-800 border border-blue-200'
                      }`}
                    >
                      {activeShot.captureSourceLabel}
                    </span>
                    {activeShot.hasHybridAppPreview && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                        รองรับสลับดู Live Demo สด
                      </span>
                    )}
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900">
                    {activeShot.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600">
                    {activeShot.screenInstruction}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(activeShot.hasHybridAppPreview || activeShot.id === 'shot-09') && (
                    <button
                      type="button"
                      aria-pressed={spotlightShowLiveDemo}
                      onClick={() => setSpotlightShowLiveDemo((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                        spotlightShowLiveDemo
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      {spotlightShowLiveDemo ? 'กลับไปดูมุมมองช็อต' : 'สลับดู Live Demo สด'}
                    </button>
                  )}

                  {activeShotRecord && !spotlightShowLiveDemo && (
                    <>
                      <button
                        type="button"
                        aria-pressed={showHotspotsOnRealImg}
                        onClick={() => setShowHotspotsOnRealImg((v) => !v)}
                        className="px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
                      >
                        {showHotspotsOnRealImg ? 'ซ่อนหมุด 1..N' : 'แสดงหมุด 1..N'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setLightboxShotId(activeShot.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                        ขยายเต็มจอ
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Stage: Inline Live Demo OR Real Screenshot OR Honest Capture Card */}
              {spotlightShowLiveDemo &&
              (activeShot.hasHybridAppPreview || activeShot.id === 'shot-09') ? (
                <div className="rounded-2xl border border-emerald-300 bg-white overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-emerald-50 border-b border-emerald-200 text-xs">
                    <span className="font-bold text-emerald-900">
                      Live Demo สดสำหรับ {activeShot.id} (
                      {activeShot.id === 'shot-10' ? 'Preset: Red Alert' : 'Preset: มาตรฐาน'})
                    </span>
                    <a
                      href={`${QUICKSTART_DEMO_API_BASE}/index.html?preset=${
                        activeShot.id === 'shot-10' ? 'red-alert' : 'standard'
                      }`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-emerald-800 hover:underline"
                    >
                      เปิดแท็บใหม่เต็มจอ
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                  <iframe
                    src={`${QUICKSTART_DEMO_API_BASE}/index.html?preset=${
                      activeShot.id === 'shot-10' ? 'red-alert' : 'standard'
                    }`}
                    title={`Live Demo สำหรับ ${activeShot.title}`}
                    className="w-full h-[34rem] border-0 bg-white"
                  />
                </div>
              ) : activeShotRecord ? (
                <div className="relative rounded-2xl border border-slate-200 bg-slate-950 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getShotAssetUrl(activeShotRecord.assetFilename)}
                    alt={`${activeShot.title} — ${activeShot.captureSourceLabel}`}
                    className="w-full aspect-video object-contain mx-auto"
                  />
                  {showHotspotsOnRealImg &&
                    activeShot.hotspots.map((hp) => {
                      const isActive = activeHotspotNum === hp.number
                      return (
                        <button
                          key={hp.number}
                          type="button"
                          onClick={() => setActiveHotspotNum(hp.number)}
                          aria-pressed={isActive}
                          aria-label={`จุดสังเกตที่ ${hp.number}: ${hp.label}`}
                          style={{
                            left: `${hp.xPercent}%`,
                            top: `${hp.yPercent}%`,
                          }}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center justify-center w-8 h-8 rounded-full font-extrabold text-xs border-2 shadow-lg transition-transform motion-reduce:transition-none cursor-pointer ${
                            isActive
                              ? 'bg-amber-400 text-slate-950 border-white scale-110 z-20'
                              : 'bg-blue-600 text-white border-white/90 hover:scale-105 z-10'
                          }`}
                        >
                          {hp.number}
                        </button>
                      )
                    })}
                </div>
              ) : (
                <ShotCaptureCard
                  shot={activeShot}
                  activeHotspotNum={activeHotspotNum}
                  onSelectHotspot={setActiveHotspotNum}
                  onSwitchToStudio={() => handleSwitchMode('studio')}
                />
              )}

              {/* Numbered Hotspots Detail Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {activeShot.hotspots.map((hp) => {
                  const isActive = activeHotspot?.number === hp.number
                  return (
                    <button
                      key={hp.number}
                      type="button"
                      onClick={() => setActiveHotspotNum(hp.number)}
                      className={`text-left rounded-xl border p-3.5 space-y-1 transition-colors motion-reduce:transition-none cursor-pointer ${
                        isActive
                          ? 'bg-white border-blue-500 ring-1 ring-blue-500 shadow-xs'
                          : 'bg-white border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                        <span
                          className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[11px] ${
                            isActive
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-blue-600 text-white'
                          }`}
                        >
                          {hp.number}
                        </span>
                        <span>{hp.label}</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{hp.detail}</p>
                    </button>
                  )
                })}
              </div>
            </div>
          </section>

          {/* 5. 3 Real Thai Prompts */}
          <section
            id="quickstart-prompts"
            aria-labelledby="prompts-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5"
          >
            <div className="space-y-1">
              <h2 id="prompts-heading" className="text-xl font-bold text-slate-900">
                3 คำสั่งภาษาไทยจริง (Copy &amp; Paste ลง Google Antigravity IDE)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                เรียงลำดับจากวางแผนด้วย Planning Mode → ลงมือสร้าง 3 ไฟล์ด้วย Agent Mode → อัปเกรดสดด้วย Inline Command (⌘+I / Ctrl+I)
              </p>
            </div>

            <div aria-live="polite">
              {promptFeedback && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
                  {promptFeedback}
                </div>
              )}
            </div>

            <div className="space-y-4">
              {QUICKSTART_PROMPTS.map((item) => {
                const isCopied = copiedPromptId === item.id
                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white">
                            {item.mode}
                          </span>
                          {item.targetFiles.map((f) => (
                            <span
                              key={f}
                              className="px-2 py-0.5 rounded bg-white border border-slate-200 font-mono text-[11px] text-slate-700"
                            >
                              @{f}
                            </span>
                          ))}
                        </div>
                        <h3 className="text-base font-bold text-slate-900">
                          {item.title}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyPrompt(item.id, item.promptText)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors motion-reduce:transition-none cursor-pointer ${
                          isCopied
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-900 hover:bg-slate-800 text-white'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            คัดลอกแล้ว
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            คัดลอก Prompt {item.order}
                          </>
                        )}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-xl bg-white border border-slate-200 p-3">
                        <strong className="text-slate-900">ใช้เมื่อ:</strong>{' '}
                        <span className="text-slate-600">{item.whenToUse}</span>
                      </div>
                      <div className="rounded-xl bg-white border border-slate-200 p-3">
                        <strong className="text-slate-900">ผลลัพธ์ที่ได้:</strong>{' '}
                        <span className="text-slate-600">{item.expectedOutcome}</span>
                      </div>
                    </div>

                    <pre className="rounded-xl border border-slate-200 bg-white p-4 text-xs sm:text-sm text-slate-800 whitespace-pre-wrap font-sans leading-relaxed overflow-x-auto">
                      {item.promptText}
                    </pre>
                  </article>
                )
              })}
            </div>
          </section>

          {/* 6. Live Runnable Demo Preview (iframe) */}
          <section
            id="quickstart-live-demo"
            aria-labelledby="live-demo-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                  Live Runnable Demo · Zero-Dependency
                </div>
                <h2 id="live-demo-heading" className="text-xl font-bold text-slate-900">
                  ทดลองเล่นแอปตัวอย่างจริง: {QUICKSTART_BRAND_FACTS.appTitle}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  รันตรงจากไฟล์จริง{' '}
                  <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                    {QUICKSTART_DEMO_API_BASE}/index.html
                  </code>{' '}
                  สลับดู 3 สถานการณ์สด หรือเปิดแท็บใหม่เต็มจอได้ทันที
                </p>
              </div>

              <a
                href={`${QUICKSTART_DEMO_API_BASE}/index.html?preset=${demoPreset}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                เปิดแท็บใหม่เต็มจอ (?preset={demoPreset})
              </a>
            </div>

            {/* 3 Preset Switch Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {DEMO_PRESET_CONFIG.map((preset) => {
                const isActive = preset.key === demoPreset
                return (
                  <button
                    key={preset.key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setDemoPreset(preset.key)}
                    className={`text-left rounded-xl border p-3.5 transition-colors motion-reduce:transition-none cursor-pointer ${
                      isActive
                        ? preset.key === 'red-alert'
                          ? 'bg-red-50 border-red-400 ring-1 ring-red-400'
                          : 'bg-blue-50 border-blue-500 ring-1 ring-blue-500'
                        : 'bg-slate-50/70 border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="text-slate-900">{preset.label}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] ${
                          preset.key === 'red-alert'
                            ? 'bg-red-100 text-red-800'
                            : preset.key === 'repeat-boom'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {preset.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{preset.description}</p>
                  </button>
                )
              })}
            </div>

            {/* Unit-First & Daily-Ops Snapshot Bar */}
            <div
              className={`rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs ${
                activeDemoMetrics.isRedAlert
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span>
                  <strong>1 ชิ้น:</strong> ขาย {activeDemoPreset.input.price} = ต้นทุน+ส่ง{' '}
                  {activeDemoPreset.input.cogsShipping} + Fixed{' '}
                  {activeDemoPreset.input.fixedCost} + เพดานแอด{' '}
                  {activeDemoPreset.input.adCap} + กำไรเป้า{' '}
                  {activeDemoMetrics.targetNetProfitPerUnit} บ.
                </span>
                <span>
                  <strong>Break-even ROAS:</strong> {activeDemoMetrics.breakEvenRoas}x ·{' '}
                  <strong>Paid ROAS:</strong> {activeDemoMetrics.actualPaidRoas}x
                </span>
                <span>
                  <strong>Paid POAS:</strong> {activeDemoMetrics.paidPoas}x ·{' '}
                  <strong>Blended POAS:</strong> {activeDemoMetrics.blendedPoas}x
                </span>
              </div>
              <div className="font-extrabold">
                {activeDemoMetrics.isRedAlert ? '🚨 RED ALERT: ' : '✅ กำไรสุทธิ: '}
                {activeDemoMetrics.dailyNetProfit.toLocaleString()} บ./วัน (
                {activeDemoMetrics.monthlyNetProfit.toLocaleString()} บ./เดือน)
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50">
              <iframe
                key={demoPreset}
                src={`${QUICKSTART_DEMO_API_BASE}/index.html?preset=${demoPreset}`}
                title={`ตัวอย่างแอปจริง OnePersonCEO Mini Profit & Idea Desk (${demoPreset})`}
                className="w-full h-[42rem] border-0 bg-white"
              />
            </div>
          </section>

          {/* 7. 5 Common Beginner Pitfalls & CTA to /three-brain-academy */}
          <section
            aria-labelledby="pitfalls-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5"
          >
            <div className="space-y-1">
              <h2
                id="pitfalls-heading"
                className="text-xl font-bold text-slate-900 flex items-center gap-2"
              >
                <Wrench className="w-5 h-5 text-amber-600" aria-hidden="true" />
                5 อาการมือใหม่ติดขัด + วิธีแก้ใน 30 วินาที
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                เจออาการไหนคลิกเปิดดูสาเหตุและวิธีแก้ทันที ไม่ต้องเสียเวลางมหาเอง
              </p>
            </div>

            <div className="space-y-2.5">
              {QUICKSTART_PITFALLS.map((pitfall) => {
                const isOpen = expandedPitfallId === pitfall.id
                return (
                  <div
                    key={pitfall.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setExpandedPitfallId((prev) =>
                          prev === pitfall.id ? '' : pitfall.id
                        )
                      }
                      className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-slate-100/70 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <AlertTriangle
                          className="w-4 h-4 text-amber-600 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-sm font-bold text-slate-900">
                          ข้อที่ {pitfall.order}: {pitfall.symptom}
                        </span>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 border-t border-slate-200 bg-white grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                        <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1">
                          <div className="font-bold text-slate-900">สาเหตุที่เกิด</div>
                          <p className="text-slate-600 leading-relaxed">
                            {pitfall.rootCause}
                          </p>
                        </div>
                        <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 space-y-1">
                          <div className="font-bold text-emerald-900">วิธีแก้ใน 30 วินาที</div>
                          <p className="text-emerald-950 leading-relaxed">
                            {pitfall.fixIn30Seconds}
                          </p>
                        </div>
                        <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 space-y-1">
                          <div className="font-bold text-blue-900">กฎกันพลาดถาวร</div>
                          <p className="text-blue-950 leading-relaxed">
                            {pitfall.preventionRule}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Final CTA to /three-brain-academy */}
            <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-600 to-slate-900 text-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <div className="text-xs font-bold uppercase tracking-wider text-blue-200">
                  Next Step · 3-Brain OS Interactive Academy
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold">
                  พร้อมต่อยอดจากคู่มือ 15 นาทีสู่ระบบสมอง 3 ชั้นครบ 13 ภารกิจแล้วหรือยัง?
                </h3>
                <p className="text-xs sm:text-sm text-slate-200">
                  เรียนรู้การวาง P.A.R.A. สมองที่ 1 · สายพานเอเจนต์สมองที่ 2 · และ Area Orchestrator + RAG สมองที่ 3 กับอาจารย์โอ๋
                </p>
              </div>
              <Link
                href="/three-brain-academy"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-blue-50 text-blue-700 text-xs sm:text-sm font-extrabold shadow-xs shrink-0"
              >
                เข้าสู่ 3-Brain OS Academy (13 ภารกิจ)
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
      )}

      {/* Fullscreen Lightbox (<dialog>) */}
      <ShotLightboxDialog
        shot={lightboxShot}
        record={lightboxRecord}
        onClose={() => setLightboxShotId(null)}
      />
    </div>
  )
}
