'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useEffect, useId, useRef, useState, type ComponentType } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Gamepad2,
  HelpCircle,
  Presentation,
  Rocket,
  ShieldCheck,
  Sparkles,
  Terminal,
  Video,
  X,
} from 'lucide-react'
import {
  ACADEMY_ACT_MAP,
  ACADEMY_MISSIONS,
  computeMissionXp,
} from '@/lib/threeBrainAcademyData'
import type {
  AcademyMission,
  GameId,
  JargonTerm,
  MiniGameProps,
  MissionProgress,
} from '@/lib/threeBrainAcademyTypes'
import MissionVideoPlayer from './MissionVideoPlayer'

function GameLoadingFallback() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-600">
      กำลังโหลดมินิเกมจำลอง...
    </div>
  )
}

const WarmupStackMapper = dynamic<MiniGameProps>(
  () => import('./games/WarmupStackMapper'),
  { ssr: false, loading: GameLoadingFallback }
)
const Game1CockpitSurvival = dynamic<MiniGameProps>(
  () => import('./games/Game1CockpitSurvival'),
  { ssr: false, loading: GameLoadingFallback }
)
const Game2InboxTornado = dynamic<MiniGameProps>(
  () => import('./games/Game2InboxTornado'),
  { ssr: false, loading: GameLoadingFallback }
)
const Game3CeoSplitterLifePulse = dynamic<MiniGameProps>(
  () => import('./games/Game3CeoSplitterLifePulse'),
  { ssr: false, loading: GameLoadingFallback }
)
const Game4GuardrailShield = dynamic<MiniGameProps>(
  () => import('./games/Game4GuardrailShield'),
  { ssr: false, loading: GameLoadingFallback }
)
const Game5SkillAndFactory = dynamic<MiniGameProps>(
  () => import('./games/Game5SkillAndFactory'),
  { ssr: false, loading: GameLoadingFallback }
)
const Game6GraduationAndProfitLab = dynamic<MiniGameProps>(
  () => import('./games/Game6GraduationAndProfitLab'),
  { ssr: false, loading: GameLoadingFallback }
)
const Game7OrchestratorAndPlugs = dynamic<MiniGameProps>(
  () => import('./games/Game7OrchestratorAndPlugs'),
  { ssr: false, loading: GameLoadingFallback }
)
const Game8RagAndBossRun = dynamic<MiniGameProps>(
  () => import('./games/Game8RagAndBossRun'),
  { ssr: false, loading: GameLoadingFallback }
)

const GAME_REGISTRY: Record<
  GameId,
  { Component: ComponentType<MiniGameProps>; part?: 'A' | 'B' | 'C' }
> = {
  'warmup-stack': { Component: WarmupStackMapper },
  'game-1-cockpit': { Component: Game1CockpitSurvival },
  'game-2-inbox-tornado': { Component: Game2InboxTornado },
  'game-3-life-pulse': { Component: Game3CeoSplitterLifePulse },
  'game-4-guardrail-shield': { Component: Game4GuardrailShield },
  'game-5a-skill-assembler': { Component: Game5SkillAndFactory, part: 'A' },
  'game-5b-three-agent-factory': { Component: Game5SkillAndFactory, part: 'B' },
  'game-6-graduation-profit-lab': { Component: Game6GraduationAndProfitLab },
  'game-7a-orchestrator-blueprint': {
    Component: Game7OrchestratorAndPlugs,
    part: 'A',
  },
  'game-7b-four-plug-wiring': {
    Component: Game7OrchestratorAndPlugs,
    part: 'B',
  },
  'game-8a-rag-detective': { Component: Game8RagAndBossRun, part: 'A' },
  'game-8b-vibe-smoke-tests': { Component: Game8RagAndBossRun, part: 'B' },
  'game-8c-ceo-boss-run': { Component: Game8RagAndBossRun, part: 'C' },
}

function JargonHintChip({ jargon }: { jargon: JargonTerm }) {
  const hintId = useId()
  const btnRef = useRef<HTMLButtonElement>(null)
  const popRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const pop = popRef.current
    const btn = btnRef.current
    if (!pop || !btn) return

    // Progressive enhancement: upgrade hint -> auto on browsers without popover="hint"
    const probe = document.createElement('div') as HTMLElement & {
      popover?: string
    }
    try {
      probe.popover = 'hint'
      if (probe.popover !== 'hint') {
        pop.setAttribute('popover', 'auto')
      }
    } catch {
      pop.setAttribute('popover', 'auto')
    }

    const onToggle = (ev: Event) => {
      const toggleEv = ev as ToggleEvent
      btn.setAttribute('aria-expanded', String(toggleEv.newState === 'open'))
    }
    pop.addEventListener('toggle', onToggle)
    return () => pop.removeEventListener('toggle', onToggle)
  }, [])

  return (
    <span className="inline-flex items-center">
      <button
        ref={btnRef}
        type="button"
        popoverTarget={hintId}
        popoverTargetAction="toggle"
        aria-expanded="false"
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-blue-200 bg-blue-50 hover:bg-blue-100 text-xs font-semibold text-blue-800 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        <HelpCircle className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
        <span>{jargon.term}</span>
      </button>
      <div
        ref={popRef}
        id={hintId}
        role="tooltip"
        {...({ popover: 'hint' } as Record<string, string>)}
        className="m-auto max-w-sm rounded-2xl border border-blue-200 bg-white p-4 shadow-xl text-slate-900"
      >
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <div className="text-xs font-bold text-blue-800">{jargon.term}</div>
          <button
            type="button"
            popoverTarget={hintId}
            popoverTargetAction="hide"
            aria-label={`ปิดคำอธิบาย ${jargon.term}`}
            className="text-slate-400 hover:text-slate-700 cursor-pointer p-0.5"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
        <p className="text-xs text-slate-700 leading-relaxed">
          {jargon.explanation}
        </p>
      </div>
    </span>
  )
}

interface MissionDrawerProps {
  mission: AcademyMission | null
  missionProgress?: MissionProgress
  customVideoUrl: string
  presenterMode: boolean
  freeExplore: boolean
  isNextUnlocked: boolean
  onClose: () => void
  onNavigateMission: (missionId: string) => void
  onSaveVideoUrl: (
    missionId: string,
    url: string
  ) => Promise<{ ok: boolean; error?: string }>
  onMarkVideoWatched: (missionId: string) => void
  onCompleteConcept: (missionId: string) => void
  onCompleteGame: (missionId: string, score: number, passed: boolean) => void
  onCompleteBoss: (missionId: string) => void
  onOpenCertificate?: () => void
}

type DrawerStep = 1 | 2 | 3

const BEAT_META: Record<
  'hook' | 'mechanism' | 'example',
  { label: string; badgeClass: string }
> = {
  hook: {
    label: 'จังหวะที่ 1 · Hook เปิดฉากจริง',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-200',
  },
  mechanism: {
    label: 'จังหวะที่ 2 · กลไกที่ทำให้ได้ผลจริง',
    badgeClass: 'bg-blue-100 text-blue-900 border-blue-200',
  },
  example: {
    label: 'จังหวะที่ 3 · ตัวอย่างจับต้องได้',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  },
}

export default function MissionDrawer(props: MissionDrawerProps) {
  const { mission, onClose } = props
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingId = useId()
  const pressedOutsideRef = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (mission) {
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [mission])

  if (!mission) {
    return (
      <dialog
        ref={dialogRef}
        aria-label="รายละเอียดภารกิจ"
        onClose={onClose}
        className="hidden"
      />
    )
  }

  function isOutsideDialog(e: React.PointerEvent<HTMLDialogElement>): boolean {
    const dialog = dialogRef.current
    if (!dialog) return false
    const r = dialog.getBoundingClientRect()
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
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
      className="m-auto w-[min(68rem,calc(100vw-1.5rem))] max-h-[92vh] rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl overscroll-contain backdrop:bg-slate-900/55 backdrop:backdrop-blur-[2px]"
    >
      <MissionDrawerContent
        key={mission.id}
        {...props}
        mission={mission}
        headingId={headingId}
        onRequestClose={() => dialogRef.current?.close()}
      />
    </dialog>
  )
}

function MissionDrawerContent({
  mission,
  missionProgress,
  customVideoUrl,
  presenterMode,
  freeExplore,
  isNextUnlocked,
  headingId,
  onRequestClose,
  onNavigateMission,
  onSaveVideoUrl,
  onMarkVideoWatched,
  onCompleteConcept,
  onCompleteGame,
  onCompleteBoss,
  onOpenCertificate,
}: MissionDrawerProps & {
  mission: AcademyMission
  headingId: string
  onRequestClose: () => void
}) {
  const [activeStep, setActiveStep] = useState<DrawerStep>(1)
  const [cardIndex, setCardIndex] = useState(0)
  const [copiedPrompt, setCopiedPrompt] = useState(false)
  const [bossChecks, setBossChecks] = useState<boolean[]>(() =>
    mission.ideBoss.checklist.map(() => Boolean(missionProgress?.bossCompleted))
  )

  const actMeta = ACADEMY_ACT_MAP[mission.actId]
  const missionIdx = ACADEMY_MISSIONS.findIndex((m) => m.id === mission.id)
  const prevMission = missionIdx > 0 ? ACADEMY_MISSIONS[missionIdx - 1] : null
  const nextMission =
    missionIdx >= 0 && missionIdx < ACADEMY_MISSIONS.length - 1
      ? ACADEMY_MISSIONS[missionIdx + 1]
      : null

  const mp = missionProgress ?? {
    videoWatched: false,
    conceptCompleted: false,
    gamePassed: false,
    gameBestScore: 0,
    bossCompleted: false,
  }
  const missionXp = computeMissionXp(mp)
  const cards = mission.conceptDeck
  const currentCard = cards[Math.min(cardIndex, Math.max(0, cards.length - 1))]
  const gameEntry = GAME_REGISTRY[mission.gameId]
  const GameComponent = gameEntry?.Component

  async function handleCopyPrompt() {
    try {
      await navigator.clipboard.writeText(mission.ideBoss.promptThai)
      setCopiedPrompt(true)
      setTimeout(() => setCopiedPrompt(false), 2000)
    } catch {
      setCopiedPrompt(false)
    }
  }

  function handleDeckKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      setCardIndex((prev) => Math.min(cards.length - 1, prev + 1))
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      setCardIndex((prev) => Math.max(0, prev - 1))
    }
  }

  const allBossChecked = bossChecks.every(Boolean)

  return (
    <div className="flex flex-col max-h-[92vh]">
        {/* Sticky Drawer Header */}
        <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 py-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${actMeta.badgeBg} ${actMeta.badgeText}`}
                >
                  {actMeta.label}
                </span>
                <span className="text-xs font-bold text-slate-500">
                  {mission.chapterNo === 0
                    ? 'Prologue · บทนำ'
                    : `Chapter ${mission.chapterNo} / 12`}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  {missionXp} / 200 XP
                </span>
              </div>
              <h1
                id={headingId}
                className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug"
              >
                {mission.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600">
                {mission.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {prevMission && (
                <button
                  type="button"
                  onClick={() => onNavigateMission(prevMission.id)}
                  title={`บทก่อนหน้า: ${prevMission.title}`}
                  aria-label="ไปบทก่อนหน้า"
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              {nextMission && (freeExplore || isNextUnlocked) && (
                <button
                  type="button"
                  onClick={() => onNavigateMission(nextMission.id)}
                  title={`บทถัดไป: ${nextMission.title}`}
                  aria-label="ไปบทถัดไป"
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                autoFocus
                onClick={onRequestClose}
                aria-label="ปิดหน้าต่างภารกิจ"
                className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Presenter Mode Live Debrief Cue */}
          {presenterMode && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-amber-950">
              <Presentation
                className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <span className="font-bold text-amber-900">
                  อาจารย์โอ๋ Live Debrief Cue:{' '}
                </span>
                <span>{mission.instructorDebriefCue}</span>
              </div>
            </div>
          )}

          {/* 3-Step Tabs */}
          <div
            role="tablist"
            aria-label="ขั้นตอนการเรียนในบทนี้"
            className="grid grid-cols-1 sm:grid-cols-3 gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeStep === 1}
              onClick={() => setActiveStep(1)}
              className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left text-xs font-bold transition-colors cursor-pointer ${
                activeStep === 1
                  ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-2">
                <Video className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>ขั้นที่ 1 — คลิปสั้น & การ์ดสรุป (3 นาที)</span>
              </span>
              {mp.videoWatched && mp.conceptCompleted && (
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${
                    activeStep === 1 ? 'text-emerald-200' : 'text-emerald-600'
                  }`}
                  aria-hidden="true"
                />
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeStep === 2}
              onClick={() => setActiveStep(2)}
              className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left text-xs font-bold transition-colors cursor-pointer ${
                activeStep === 2
                  ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-2">
                <Gamepad2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>ขั้นที่ 2 — มินิเกมจำลอง (5 นาที)</span>
              </span>
              {mp.gamePassed && (
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${
                    activeStep === 2 ? 'text-emerald-200' : 'text-emerald-600'
                  }`}
                  aria-hidden="true"
                />
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeStep === 3}
              onClick={() => setActiveStep(3)}
              className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left text-xs font-bold transition-colors cursor-pointer ${
                activeStep === 3
                  ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-2">
                <Terminal className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>ขั้นที่ 3 — Antigravity IDE (2 นาที)</span>
              </span>
              {mp.bossCompleted && (
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${
                    activeStep === 3 ? 'text-emerald-200' : 'text-emerald-600'
                  }`}
                  aria-hidden="true"
                />
              )}
            </button>
          </div>
        </header>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 bg-slate-50/40">
          {activeStep === 1 && (
            <div className="space-y-6">
              {mission.id === 'ch1' && (
                <section
                  aria-label="ทางลัดเริ่มต้นติดตั้งและใช้ Google Antigravity IDE"
                  className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-blue-50/70 p-4 sm:p-5 shadow-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-600 text-white">
                          <Rocket className="w-3.5 h-3.5" aria-hidden="true" />
                          Beginner Quickstart
                        </span>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
                          14 นาที · เห็นหน้าจอจริง + ดาวน์โหลด Starter Kit
                        </span>
                      </div>
                      <h2 className="text-sm sm:text-base font-extrabold text-indigo-950 leading-snug">
                        ยังไม่เคยติดตั้งหรือเปิด Google Antigravity IDE มาก่อนใช่ไหม?
                      </h2>
                      <p className="text-xs sm:text-sm text-indigo-900/85 leading-relaxed">
                        เริ่มจากคู่มือหน้าจอจริง 12 ช็อตสำหรับเจ้าของธุรกิจ (ไม่จำเป็นต้องจบสายไอที): พาติดตั้ง ล็อกอิน Google ตั้งรั้ว Request Review รู้จัก 3 โซน + 3 Modality พร้อมดาวน์โหลด Starter Kit 6 ไฟล์ไปรันแอปตัวอย่างธุรกิจจริงใน 14 นาที
                      </p>
                    </div>
                    <Link
                      href="/antigravity-quickstart"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                      <Rocket className="w-4 h-4" aria-hidden="true" />
                      <span>เปิดคู่มือ Quickstart 15 นาที</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                </section>
              )}

              {/* Video Mini-Lesson */}
              <MissionVideoPlayer
                mission={mission}
                customUrl={customVideoUrl}
                videoWatched={mp.videoWatched}
                presenterMode={presenterMode}
                onSaveUrl={onSaveVideoUrl}
                onMarkWatched={() => onMarkVideoWatched(mission.id)}
              />

              {/* 3-Beat Concept Deck */}
              <section
                aria-label="การ์ดสรุปแก่นคิด 3 จังหวะ"
                tabIndex={0}
                onKeyDown={handleDeckKeyDown}
                className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-blue-600" aria-hidden="true" />
                    <h2 className="text-base font-bold text-slate-900">
                      การ์ดสรุปแก่นคิด 3 จังหวะ (Hook → กลไก → ตัวอย่างจริง)
                    </h2>
                  </div>
                  <span className="text-xs text-slate-500">
                    ใช้ปุ่มลูกศร ← / → บนคีย์บอร์ดเพื่อเลื่อนการ์ดได้
                  </span>
                </div>

                {/* Beat Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  {cards.map((card, idx) => {
                    const active = idx === cardIndex
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => setCardIndex(idx)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {idx + 1}. {card.beat === 'hook' ? 'Hook' : card.beat === 'mechanism' ? 'กลไก' : 'ตัวอย่างจริง'}
                      </button>
                    )
                  })}
                </div>

                {currentCard && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                          BEAT_META[currentCard.beat].badgeClass
                        }`}
                      >
                        {BEAT_META[currentCard.beat].label}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        การ์ด {cardIndex + 1} / {cards.length}
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-slate-900">
                      {currentCard.title}
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {currentCard.body}
                    </p>

                    {currentCard.imageUrl && (
                      <div className="rounded-xl border border-slate-200 bg-white p-2 overflow-hidden">
                        <img
                          src={currentCard.imageUrl}
                          alt={currentCard.imageAlt || currentCard.title}
                          className="w-full max-h-80 object-contain rounded-lg mx-auto"
                        />
                      </div>
                    )}

                    {/* Thai Jargon Chips using Native popover="hint" */}
                    {currentCard.jargonTerms &&
                      currentCard.jargonTerms.length > 0 && (
                        <div className="pt-2 border-t border-slate-200/80 space-y-2">
                          <div className="text-xs font-bold text-slate-600">
                            คลิกคำศัพท์เพื่อดูคำอธิบายภาษาคนทำธุรกิจ:
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {currentCard.jargonTerms.map((term) => (
                              <JargonHintChip key={term.term} jargon={term} />
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={cardIndex === 0}
                      onClick={() => setCardIndex((i) => Math.max(0, i - 1))}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      ก่อนหน้า
                    </button>
                    <button
                      type="button"
                      disabled={cardIndex >= cards.length - 1}
                      onClick={() =>
                        setCardIndex((i) => Math.min(cards.length - 1, i + 1))
                      }
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      ถัดไป
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {mp.conceptCompleted ? (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-bold">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        เก็บ Concept XP แล้ว (+30 XP)
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onCompleteConcept(mission.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" aria-hidden="true" />
                        เข้าใจแก่นคิดครบ 3 จังหวะ (+30 XP)
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        if (cardIndex >= cards.length - 1 && !mp.conceptCompleted) {
                          onCompleteConcept(mission.id)
                        }
                        setActiveStep(2)
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                    >
                      ไปขั้นที่ 2: มินิเกม
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeStep === 2 && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-blue-700">
                    Interactive Simulation (+100 XP)
                  </div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    {mission.gameTitle}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  {mp.gameBestScore > 0 && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                      คะแนนสูงสุด: {mp.gameBestScore}
                    </span>
                  )}
                  {mp.gamePassed ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ผ่านมินิเกมแล้ว (+100 XP)
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                      รอผ่านด่านเพื่อรับ +100 XP
                    </span>
                  )}
                </div>
              </div>

              {GameComponent ? (
                <div key={`${mission.id}-${mission.gameId}`}>
                  <GameComponent
                    missionId={mission.id}
                    part={gameEntry.part}
                    presenterMode={presenterMode}
                    onComplete={(score, passed) =>
                      onCompleteGame(mission.id, score, passed)
                    }
                  />
                </div>
              ) : (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800">
                  ไม่พบมินิเกมสำหรับรหัส: {mission.gameId}
                </div>
              )}

              <div aria-live="polite">
                {mp.gamePassed ? (
                  <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                    <div className="space-y-0.5">
                      <div className="text-sm font-extrabold text-emerald-900">
                        🎉 ผ่านมินิเกมแล้ว (+100 XP) — ปลดล็อกด่านถัดไปเรียบร้อย!
                      </div>
                      <p className="text-xs text-emerald-800">
                        ไปฝึกสั่งงานจริงใน Antigravity IDE เพื่อเก็บอีก +50 XP หรือข้ามไปบทถัดไปได้เลย
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setActiveStep(3)}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer"
                      >
                        ไปขั้นที่ 3: ทำภารกิจ Antigravity IDE (+50 XP) →
                      </button>
                      {nextMission && (
                        <button
                          type="button"
                          onClick={() => onNavigateMission(nextMission.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-emerald-300 bg-white hover:bg-emerald-100/70 text-emerald-900 text-xs font-bold cursor-pointer"
                        >
                          ข้ามไปลุยบทถัดไปเลย →
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setActiveStep(3)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                    >
                      ไปขั้นที่ 3: ภารกิจลงมือใน Google Antigravity IDE
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeStep === 3 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        mission.ideBoss.mode === 'Planning Mode'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-violet-100 text-violet-800'
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      {mission.ideBoss.mode}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      Google Antigravity IDE Boss Mission (+50 XP)
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {mission.ideBoss.title}
                  </h2>
                </div>

                {mp.bossCompleted && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    ยืนยันสำเร็จแล้ว (+50 XP)
                  </span>
                )}
              </div>

              {/* Copyable Thai Prompt */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700">
                    คำสั่งภาษาไทยสำหรับก๊อปปี้ไปวางใน Google Antigravity IDE:
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-xs font-bold text-blue-800 cursor-pointer"
                  >
                    {copiedPrompt ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        คัดลอก Prompt แล้ว!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        คัดลอก Prompt
                      </>
                    )}
                  </button>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900 text-slate-100 p-4 text-sm leading-relaxed font-sans select-all">
                  {mission.ideBoss.promptThai}
                </div>
                <div aria-live="polite" className="text-xs text-emerald-700 font-semibold min-h-[1rem]">
                  {copiedPrompt
                    ? 'พร้อมวางในช่องแชทของ Google Antigravity IDE แล้ว (อย่าลืมตรวจโหมด Planning/Agent ก่อนกดส่ง)'
                    : ''}
                </div>
              </div>

              {/* Expected Artifact */}
              <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4 space-y-1">
                <div className="text-xs font-bold text-blue-900">
                  ผลลัพธ์ที่คาดหวังหลังรันคำสั่ง (Expected Artifact):
                </div>
                <p className="text-sm text-slate-800">
                  {mission.ideBoss.expectedArtifact}
                </p>
              </div>

              {/* 3-Item Interactive Checklist */}
              <div className="space-y-2.5">
                <div className="text-xs font-bold text-slate-700">
                  เช็กลิสต์ตรวจรับก่อนยืนยันภารกิจ (3 ข้อ):
                </div>
                <div className="space-y-2">
                  {mission.ideBoss.checklist.map((item, idx) => {
                    const checked = Boolean(bossChecks[idx])
                    return (
                      <label
                        key={idx}
                        className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
                          checked
                            ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
                            : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-white'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const next = [...bossChecks]
                            next[idx] = e.target.checked
                            setBossChecks(next)
                          }}
                          className="mt-0.5 w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                        />
                        <span className="text-sm leading-snug">{item}</span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <p className="text-xs text-slate-500">
                  {allBossChecked
                    ? 'ตรวจครบ 3 ข้อแล้ว! กดปุ่มยืนยันเพื่อรับ +50 XP และปลดล็อกด่านถัดไป'
                    : 'ติ๊กเช็กลิสต์ให้ครบทั้ง 3 ข้อหลังลงมือทำใน Antigravity IDE'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBossChecks(mission.ideBoss.checklist.map(() => true))
                    onCompleteBoss(mission.id)
                  }}
                  disabled={mp.bossCompleted}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold shadow-xs transition-colors ${
                    mp.bossCompleted
                      ? 'bg-emerald-100 text-emerald-800 cursor-default'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  {mp.bossCompleted
                    ? 'ยืนยันทำภารกิจจริงสำเร็จแล้ว (+50 XP)'
                    : 'ยืนยันทำภารกิจจริงสำเร็จ (+50 XP)'}
                </button>
              </div>

              <div aria-live="polite">
                {mp.bossCompleted && (
                  <div className="rounded-2xl border border-emerald-300 bg-gradient-to-r from-emerald-50 to-blue-50/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                    <div className="space-y-0.5">
                      <div className="text-sm font-extrabold text-emerald-900">
                        {nextMission
                          ? '🎉 ยืนยันภารกิจ Antigravity IDE สำเร็จสมบูรณ์!'
                          : '🏆 ยินดีด้วย! คุณจบครบทั้ง 13 บทเรียนเรียบร้อยแล้ว'}
                      </div>
                      <p className="text-xs text-slate-700">
                        {nextMission
                          ? 'พร้อมก้าวเข้าสู่บทเรียนถัดไปในระบบ 3-Brain OS แล้ว'
                          : 'เปิดดูและพิมพ์ใบประกาศนียบัตรผู้เชี่ยวชาญ 3-Brain OS ได้เลย'}
                      </p>
                    </div>
                    {nextMission ? (
                      <button
                        type="button"
                        onClick={() => onNavigateMission(nextMission.id)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer shrink-0"
                      >
                        {`🚀 จบด่านนี้สมบูรณ์! ลุยบทถัดไป: ${nextMission.title}`}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenCertificate
                            ? onOpenCertificate()
                            : onRequestClose()
                        }
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-bold shadow-xs cursor-pointer shrink-0"
                      >
                        🏆 จบครบทั้ง 13 บทแล้ว! เปิดใบประกาศนียบัตร
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
  )
}
