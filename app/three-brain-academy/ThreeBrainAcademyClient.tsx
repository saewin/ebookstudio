'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  Award,
  ChevronDown,
  ChevronUp,
  Download,
  Flame,
  FolderArchive,
  Play,
  Presentation,
  RotateCcw,
  Sparkles,
  Unlock,
  Upload,
} from 'lucide-react'
import {
  ACADEMY_BADGES,
  ACADEMY_MISSIONS,
  computeReadinessAxes,
  computeTotalXp,
  createInitialProgress,
  getBangkokDateKey,
  getLevelForXp,
} from '@/lib/threeBrainAcademyData'
import type {
  AcademyProgressState,
  MissionProgress,
  StarterKitProfile,
} from '@/lib/threeBrainAcademyTypes'
import CampaignMap, { isMissionCompleted } from './components/CampaignMap'
import CertificateModal from './components/CertificateModal'
import CoachBubble from './components/CoachBubble'
import MissionDrawer from './components/MissionDrawer'
import StarterKitBuilder from './components/StarterKitBuilder'

const PROGRESS_STORAGE_KEY = '3brain_academy_progress_v1'
const VIDEOS_STORAGE_KEY = '3brain_academy_videos_v1'
const MAX_TOTAL_XP = 2600

function computeDayDiff(fromYmd: string, toYmd: string): number {
  if (!fromYmd || !toYmd) return 0
  const fromMs = Date.parse(`${fromYmd}T00:00:00Z`)
  const toMs = Date.parse(`${toYmd}T00:00:00Z`)
  if (!Number.isFinite(fromMs) || !Number.isFinite(toMs)) return 0
  return Math.round((toMs - fromMs) / (1000 * 60 * 60 * 24))
}

function normalizeProgress(
  raw: Partial<AcademyProgressState> | null | undefined,
  forcePresenterMode?: boolean
): AcademyProgressState {
  const base = createInitialProgress()
  const mergedMissions: Record<string, MissionProgress> = { ...base.missions }

  if (raw?.missions && typeof raw.missions === 'object') {
    for (const mission of ACADEMY_MISSIONS) {
      const m = raw.missions[mission.id]
      if (m && typeof m === 'object') {
        mergedMissions[mission.id] = {
          videoWatched: Boolean(m.videoWatched),
          conceptCompleted: Boolean(m.conceptCompleted),
          gamePassed: Boolean(m.gamePassed),
          gameBestScore: Number.isFinite(Number(m.gameBestScore))
            ? Math.max(0, Number(m.gameBestScore))
            : 0,
          bossCompleted: Boolean(m.bossCompleted),
        }
      }
    }
  }

  const todayBangkok = getBangkokDateKey()
  const prevDate =
    typeof raw?.lastActiveBangkokDate === 'string'
      ? raw.lastActiveBangkokDate
      : ''
  const prevStreak =
    typeof raw?.streakDays === 'number' && raw.streakDays >= 1
      ? Math.floor(raw.streakDays)
      : 1

  let nextStreak = prevStreak
  if (!prevDate) {
    nextStreak = 1
  } else {
    const diff = computeDayDiff(prevDate, todayBangkok)
    if (diff === 1) {
      nextStreak = prevStreak + 1
    } else if (diff > 1) {
      nextStreak = 1
    }
  }

  const xp = computeTotalXp(mergedMissions)
  const earnedBadgeIds = ACADEMY_BADGES.filter((b) =>
    b.requiredMissionIds.every((id) => isMissionCompleted(mergedMissions[id]))
  ).map((b) => b.id)

  const profile: StarterKitProfile = {
    ...base.starterKitProfile,
    ...(raw?.starterKitProfile && typeof raw.starterKitProfile === 'object'
      ? raw.starterKitProfile
      : {}),
    forbiddenWords: Array.isArray(raw?.starterKitProfile?.forbiddenWords)
      ? raw.starterKitProfile.forbiddenWords
      : base.starterKitProfile.forbiddenWords,
    profitBenchmark: {
      ...base.starterKitProfile.profitBenchmark,
      ...(raw?.starterKitProfile?.profitBenchmark &&
      typeof raw.starterKitProfile.profitBenchmark === 'object'
        ? raw.starterKitProfile.profitBenchmark
        : {}),
    },
  }

  return {
    version: 1,
    xp,
    freeExplore: Boolean(raw?.freeExplore),
    presenterMode: forcePresenterMode ? true : Boolean(raw?.presenterMode),
    streakDays: nextStreak,
    lastActiveBangkokDate: todayBangkok,
    earnedBadgeIds,
    missions: mergedMissions,
    starterKitProfile: profile,
  }
}

function SvgReadinessRadar({
  axes,
}: {
  axes: {
    ide_safety: number
    brain1_clarity: number
    brain2_production: number
    brain3_ceo: number
  }
}) {
  const cx = 94
  const cy = 82
  const maxR = 42

  const pointsConfig = [
    { key: 'ide_safety' as const, label: 'IDE', angleDeg: -90 },
    { key: 'brain1_clarity' as const, label: 'สมอง 1', angleDeg: 0 },
    { key: 'brain2_production' as const, label: 'สมอง 2', angleDeg: 90 },
    { key: 'brain3_ceo' as const, label: 'สมอง 3', angleDeg: 180 },
  ]

  function pointAt(angleDeg: number, ratio: number) {
    const rad = (angleDeg * Math.PI) / 180
    return {
      x: cx + Math.cos(rad) * maxR * ratio,
      y: cy + Math.sin(rad) * maxR * ratio,
    }
  }

  const polygonPoints = pointsConfig
    .map((p) => {
      const value = Math.max(8, axes[p.key]) / 100
      const pt = pointAt(p.angleDeg, value)
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`
    })
    .join(' ')

  return (
    <div className="flex items-center gap-3">
      <svg
        width="188"
        height="164"
        viewBox="0 0 188 164"
        role="img"
        aria-label={`เรดาร์ความพร้อม 4 แกน: IDE ${axes.ide_safety}%, สมองที่ 1 ${axes.brain1_clarity}%, สมองที่ 2 ${axes.brain2_production}%, สมองที่ 3 ${axes.brain3_ceo}%`}
        className="shrink-0"
      >
        {[0.33, 0.66, 1].map((ring) => (
          <polygon
            key={ring}
            points={pointsConfig
              .map((p) => {
                const pt = pointAt(p.angleDeg, ring)
                return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`
              })
              .join(' ')}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1"
          />
        ))}
        {pointsConfig.map((p) => {
          const end = pointAt(p.angleDeg, 1)
          return (
            <line
              key={p.key}
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              stroke="#cbd5e1"
              strokeWidth="1"
            />
          )
        })}
        <polygon
          points={polygonPoints}
          fill="rgba(37, 99, 235, 0.22)"
          stroke="#2563eb"
          strokeWidth="2"
        />
        {pointsConfig.map((p) => {
          const pt = pointAt(p.angleDeg, Math.max(8, axes[p.key]) / 100)
          return <circle key={p.key} cx={pt.x} cy={pt.y} r="3" fill="#1d4ed8" />
        })}
        <text x={cx} y={24} textAnchor="middle" className="fill-slate-700 text-[10px] font-bold">
          IDE
        </text>
        <text x={cx + maxR + 10} y={cy + 3} textAnchor="start" className="fill-slate-700 text-[10px] font-bold">
          สมอง 1
        </text>
        <text x={cx} y={cy + maxR + 22} textAnchor="middle" className="fill-slate-700 text-[10px] font-bold">
          สมอง 2
        </text>
        <text x={cx - maxR - 10} y={cy + 3} textAnchor="end" className="fill-slate-700 text-[10px] font-bold">
          สมอง 3
        </text>
      </svg>
    </div>
  )
}

export default function ThreeBrainAcademyClient({
  initialPresenterMode = false,
}: {
  initialPresenterMode?: boolean
}) {
  const importInputId = useId()
  const importInputRef = useRef<HTMLInputElement>(null)

  const [progress, setProgress] = useState<AcademyProgressState>(() => {
    const initial = createInitialProgress()
    if (initialPresenterMode) {
      initial.presenterMode = true
    }
    return initial
  })
  const [hydrated, setHydrated] = useState(false)
  const [customVideos, setCustomVideos] = useState<Record<string, string>>({})
  const [selectedMissionId, setSelectedMissionId] = useState<string | null>(null)
  const [certificateOpen, setCertificateOpen] = useState(false)
  const [starterKitOpen, setStarterKitOpen] = useState(true)
  const [statusNotice, setStatusNotice] = useState<string | null>(null)

  // Hydrate progress & custom video URLs safely on client
  useEffect(() => {
    let active = true

    queueMicrotask(() => {
      if (!active) return
      try {
        const savedRaw = localStorage.getItem(PROGRESS_STORAGE_KEY)
        if (savedRaw) {
          const parsed = JSON.parse(savedRaw) as Partial<AcademyProgressState>
          setProgress(normalizeProgress(parsed, initialPresenterMode))
        } else if (initialPresenterMode) {
          setProgress((prev) => ({ ...prev, presenterMode: true }))
        }
      } catch {
        // Ignore malformed local storage
      }
    })

    let localVideos: Record<string, string> = {}
    try {
      const savedVideosRaw = localStorage.getItem(VIDEOS_STORAGE_KEY)
      if (savedVideosRaw) {
        const parsed = JSON.parse(savedVideosRaw)
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          localVideos = parsed as Record<string, string>
          queueMicrotask(() => {
            if (active) setCustomVideos(localVideos)
          })
        }
      }
    } catch {
      // Ignore malformed video storage
    }

    fetch('/api/three-brain-academy/videos')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return
        if (data?.success && data.videos && typeof data.videos === 'object') {
          const merged = { ...localVideos, ...data.videos }
          setCustomVideos(merged)
          try {
            localStorage.setItem(VIDEOS_STORAGE_KEY, JSON.stringify(merged))
          } catch {
            // ignore storage quota errors
          }
        }
      })
      .catch(() => {
        // Offline / server fallback uses localStorage safely
      })
      .finally(() => {
        if (active) setHydrated(true)
      })

    return () => {
      active = false
    }
  }, [initialPresenterMode])

  // Persist progress whenever changed after hydration
  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress))
    } catch {
      // Ignore storage quota errors
    }
  }, [progress, hydrated])

  function updateMission(
    missionId: string,
    updater: (prev: MissionProgress) => MissionProgress
  ) {
    setProgress((prev) => {
      const current = prev.missions[missionId] ?? {
        videoWatched: false,
        conceptCompleted: false,
        gamePassed: false,
        gameBestScore: 0,
        bossCompleted: false,
      }
      const nextMissions = {
        ...prev.missions,
        [missionId]: updater(current),
      }
      const nextXp = computeTotalXp(nextMissions)
      const nextBadges = ACADEMY_BADGES.filter((b) =>
        b.requiredMissionIds.every((id) => isMissionCompleted(nextMissions[id]))
      ).map((b) => b.id)

      return {
        ...prev,
        xp: nextXp,
        earnedBadgeIds: nextBadges,
        missions: nextMissions,
        lastActiveBangkokDate: getBangkokDateKey(),
      }
    })
  }

  async function handleSaveVideoUrl(
    missionId: string,
    url: string
  ): Promise<{ ok: boolean; error?: string }> {
    const trimmed = url.trim()
    try {
      const res = await fetch('/api/three-brain-academy/videos', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ missionId, videoUrl: trimmed }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.success) {
        return {
          ok: false,
          error: data?.error || 'ไม่สามารถบันทึกลิงก์วิดีโอได้',
        }
      }

      const nextMap: Record<string, string> = data.videos || {}
      setCustomVideos(nextMap)
      try {
        localStorage.setItem(VIDEOS_STORAGE_KEY, JSON.stringify(nextMap))
      } catch {
        // ignore
      }
      return { ok: true }
    } catch {
      // Fallback to localStorage if server unreachable
      const nextMap = { ...customVideos }
      if (trimmed) {
        nextMap[missionId] = trimmed
      } else {
        delete nextMap[missionId]
      }
      setCustomVideos(nextMap)
      try {
        localStorage.setItem(VIDEOS_STORAGE_KEY, JSON.stringify(nextMap))
      } catch {
        // ignore
      }
      return { ok: true }
    }
  }

  function handleExportProgress() {
    const payload = JSON.stringify(progress, null, 2)
    const blob = new Blob([payload], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `3brain-academy-progress-${getBangkokDateKey()}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    setStatusNotice('ส่งออกไฟล์ความคืบหน้า JSON เรียบร้อยแล้ว')
  }

  async function handleImportProgress(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as Partial<AcademyProgressState>
      if (!parsed || typeof parsed !== 'object' || !parsed.missions) {
        setStatusNotice('ไฟล์ JSON ไม่ถูกต้อง (ไม่พบข้อมูลความคืบหน้า missions)')
        return
      }
      const normalized = normalizeProgress(parsed, false)
      setProgress(normalized)
      setStatusNotice(
        `นำเข้าความคืบหน้าสำเร็จ (${normalized.xp.toLocaleString()} XP)`
      )
    } catch {
      setStatusNotice('ไม่สามารถอ่านไฟล์ JSON ได้ กรุณาตรวจสอบรูปแบบไฟล์')
    }
  }

  function handleResetProgress() {
    const fresh = createInitialProgress()
    setProgress(fresh)
    setSelectedMissionId(null)
    setStatusNotice('รีเซ็ตความคืบหน้ากลับเป็นเริ่มต้นเรียบร้อยแล้ว')
  }

  const level = useMemo(() => getLevelForXp(progress.xp), [progress.xp])
  const readiness = useMemo(() => computeReadinessAxes(progress), [progress])
  const completedCount = useMemo(
    () =>
      ACADEMY_MISSIONS.filter((m) =>
        isMissionCompleted(progress.missions[m.id])
      ).length,
    [progress.missions]
  )

  const nextUnfinishedMission = useMemo(
    () =>
      ACADEMY_MISSIONS.find(
        (m) => !isMissionCompleted(progress.missions[m.id])
      ) || ACADEMY_MISSIONS[0],
    [progress.missions]
  )

  const selectedMission = useMemo(
    () => ACADEMY_MISSIONS.find((m) => m.id === selectedMissionId) ?? null,
    [selectedMissionId]
  )

  const isNextUnlockedForSelected = useMemo(() => {
    if (!selectedMission) return false
    if (progress.freeExplore || progress.presenterMode) return true
    const idx = ACADEMY_MISSIONS.findIndex((m) => m.id === selectedMission.id)
    const nextMission =
      idx >= 0 && idx < ACADEMY_MISSIONS.length - 1
        ? ACADEMY_MISSIONS[idx + 1]
        : null
    const mp = progress.missions[selectedMission.id]
    return Boolean(
      nextMission && idx >= 0 && (mp?.gamePassed || mp?.bossCompleted)
    )
  }, [
    selectedMission,
    progress.freeExplore,
    progress.presenterMode,
    progress.missions,
  ])

  const completionPct = Math.round((completedCount / ACADEMY_MISSIONS.length) * 100)
  const ringCircumference = 2 * Math.PI * 26
  const ringOffset = ringCircumference * (1 - completionPct / 100)
  const xpPct = Math.min(100, Math.round((progress.xp / MAX_TOTAL_XP) * 100))

  return (
    <div className="space-y-6 pb-24 print:pb-0">
      {/* Top Telemetry HUD */}
      <section
        aria-label="ศูนย์บัญชาการความคืบหน้า 3-Brain OS Interactive Academy"
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5 no-print"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-600 text-white">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                อาจารย์โอ๋ · เสวิญ
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                <Flame className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                Bangkok Streak: {progress.streakDays} วัน ({progress.lastActiveBangkokDate})
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              3-Brain OS Interactive Academy
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              ฝึกวางระบบสมอง 3 ชั้นบน Google Antigravity IDE แบบลงมือเล่นจริง 13 บทเรียน · คลิปสั้น + การ์ดสรุป + มินิเกม + ภารกิจ IDE จริง
            </p>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={progress.freeExplore}
              onClick={() =>
                setProgress((prev) => ({
                  ...prev,
                  freeExplore: !prev.freeExplore,
                }))
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                progress.freeExplore
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
              Free Explore: {progress.freeExplore ? 'เปิด' : 'ปิด'}
            </button>

            <button
              type="button"
              aria-pressed={progress.presenterMode}
              onClick={() =>
                setProgress((prev) => ({
                  ...prev,
                  presenterMode: !prev.presenterMode,
                }))
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                progress.presenterMode
                  ? 'bg-amber-500 border-amber-500 text-slate-950'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Presentation className="w-3.5 h-3.5" aria-hidden="true" />
              Workshop Presenter Mode: {progress.presenterMode ? 'เปิด' : 'ปิด'}
            </button>
          </div>
        </div>

        {/* Welcoming Quick-Start Banner (3-5-2 Loop) */}
        <div className="rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-emerald-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800">
                3-5-2 Loop
              </span>
              <span className="text-xs font-bold text-slate-800 truncate">
                ภารกิจแนะนำ: {nextUnfinishedMission.title}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 font-medium">
              1. ดูคลิป/การ์ด 3 นาที → 2. เล่นมินิเกม 5 นาที → 3. สั่งจริงใน Antigravity 2 นาที
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSelectedMissionId(nextUnfinishedMission.id)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            เริ่มด่านถัดไปทันที (3-5-2 Loop)
          </button>
        </div>

        {/* Metrics Row: XP + Level + SVG Completion Ring + 4-Axis SVG Readiness Radar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center pt-4 border-t border-slate-100">
          {/* XP & Level */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Rank Level {level.level} / 12
              </span>
              <span className="text-sm font-extrabold text-slate-900">
                {progress.xp.toLocaleString()} / {MAX_TOTAL_XP.toLocaleString()} XP
              </span>
            </div>
            <div className="text-base font-extrabold text-slate-900">
              {level.title}
            </div>
            <p className="text-xs text-slate-600">{level.subtitle}</p>
            <div
              className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden"
              role="progressbar"
              aria-valuenow={progress.xp}
              aria-valuemin={0}
              aria-valuemax={MAX_TOTAL_XP}
              aria-label="ความคืบหน้าคะแนน XP"
            >
              <div
                className="h-full rounded-full bg-blue-600 transition-all duration-300 motion-reduce:transition-none"
                style={{ width: `${xpPct}%` }}
              />
            </div>
          </div>

          {/* Completion Ring (X / 13) */}
          <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-center gap-4">
            <svg
              width="68"
              height="68"
              viewBox="0 0 68 68"
              role="img"
              aria-label={`สำเร็จ ${completedCount} จาก 13 บทเรียน (${completionPct}%)`}
              className="shrink-0"
            >
              <circle
                cx="34"
                cy="34"
                r="26"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="6"
              />
              <circle
                cx="34"
                cy="34"
                r="26"
                fill="none"
                stroke="#059669"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                transform="rotate(-90 34 34)"
              />
              <text
                x="34"
                y="38"
                textAnchor="middle"
                className="fill-slate-900 text-xs font-extrabold"
              >
                {completedCount}/13
              </text>
            </svg>
            <div>
              <div className="text-xs font-bold text-slate-500">ภารกิจที่ผ่าน</div>
              <div className="text-lg font-extrabold text-slate-900">
                {completedCount} / 13 บท
              </div>
              <div className="text-xs text-emerald-700 font-semibold">
                {completionPct}% ของหลักสูตร
              </div>
            </div>
          </div>

          {/* Live 4-Axis SVG Readiness Radar */}
          <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex flex-wrap xl:flex-nowrap items-center justify-center sm:justify-between gap-2">
            <SvgReadinessRadar axes={readiness} />
            <div className="text-[11px] space-y-1 text-slate-600 pr-1">
              <div className="font-bold text-slate-800">4-Axis Readiness</div>
              <div>IDE & Safety: {readiness.ide_safety}%</div>
              <div>สมองที่ 1: {readiness.brain1_clarity}%</div>
              <div>สมองที่ 2: {readiness.brain2_production}%</div>
              <div>สมองที่ 3: {readiness.brain3_ceo}%</div>
            </div>
          </div>
        </div>

        {/* Quick Actions Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setStarterKitOpen(true)
                setTimeout(() => {
                  document
                    .getElementById('starter-kit-builder')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }, 50)
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs cursor-pointer"
            >
              <FolderArchive className="w-4 h-4" aria-hidden="true" />
              สร้าง Starter Kit (.zip)
            </button>

            <button
              type="button"
              onClick={() => setCertificateOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-bold cursor-pointer"
            >
              <Award className="w-4 h-4 text-amber-700" aria-hidden="true" />
              ใบประกาศนียบัตร
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportProgress}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              Export ความคืบหน้า JSON
            </button>

            <label
              htmlFor={importInputId}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              Import JSON
              <input
                ref={importInputRef}
                id={importInputId}
                type="file"
                accept="application/json,.json"
                onChange={handleImportProgress}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={handleResetProgress}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 hover:border-red-200 hover:bg-red-50 hover:text-red-700 text-xs font-semibold text-slate-500 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              เริ่มใหม่
            </button>
          </div>
        </div>

        <div aria-live="polite">
          {statusNotice && (
            <div className="rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-800">
              {statusNotice}
            </div>
          )}
        </div>
      </section>

      {/* Main Campaign Map */}
      <div className="no-print">
        <CampaignMap
          progress={progress}
          selectedMissionId={selectedMissionId}
          onSelectMission={(id) => setSelectedMissionId(id)}
        />
      </div>

      {/* Collapsible Starter Kit Builder Section */}
      <div className="space-y-3 no-print">
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-expanded={starterKitOpen}
            onClick={() => setStarterKitOpen((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"
          >
            <FolderArchive className="w-4 h-4 text-blue-600" aria-hidden="true" />
            <span>
              {starterKitOpen
                ? 'ซ่อนเครื่องมือสร้าง Starter Kit (.zip)'
                : 'เปิดเครื่องมือสร้าง Personal 3-Brain Starter Kit (.zip)'}
            </span>
            {starterKitOpen ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {starterKitOpen && (
          <StarterKitBuilder
            profile={progress.starterKitProfile}
            onChangeProfile={(nextProfile) =>
              setProgress((prev) => ({
                ...prev,
                starterKitProfile: nextProfile,
              }))
            }
          />
        )}
      </div>

      {/* Mission Drawer (<dialog>) */}
      <MissionDrawer
        mission={selectedMission}
        missionProgress={
          selectedMission ? progress.missions[selectedMission.id] : undefined
        }
        customVideoUrl={
          selectedMission ? customVideos[selectedMission.id] || '' : ''
        }
        presenterMode={progress.presenterMode}
        freeExplore={progress.freeExplore}
        isNextUnlocked={isNextUnlockedForSelected}
        onClose={() => setSelectedMissionId(null)}
        onNavigateMission={(id) => setSelectedMissionId(id)}
        onSaveVideoUrl={handleSaveVideoUrl}
        onMarkVideoWatched={(missionId) =>
          updateMission(missionId, (prev) => ({ ...prev, videoWatched: true }))
        }
        onCompleteConcept={(missionId) =>
          updateMission(missionId, (prev) => ({
            ...prev,
            conceptCompleted: true,
          }))
        }
        onCompleteGame={(missionId, score, passed) =>
          updateMission(missionId, (prev) => ({
            ...prev,
            gamePassed: prev.gamePassed || passed,
            gameBestScore: Math.max(prev.gameBestScore, score),
          }))
        }
        onCompleteBoss={(missionId) =>
          updateMission(missionId, (prev) => ({
            ...prev,
            bossCompleted: true,
          }))
        }
        onOpenCertificate={() => {
          setSelectedMissionId(null)
          setCertificateOpen(true)
        }}
      />

      {/* Certificate Modal (<dialog>) */}
      <CertificateModal
        open={certificateOpen}
        onClose={() => setCertificateOpen(false)}
        progress={progress}
        completedCount={completedCount}
        readiness={readiness}
      />

      {/* Floating Coach Bubble */}
      <CoachBubble
        xp={progress.xp}
        completedCount={completedCount}
        presenterMode={progress.presenterMode}
        activeMission={selectedMission}
      />
    </div>
  )
}
