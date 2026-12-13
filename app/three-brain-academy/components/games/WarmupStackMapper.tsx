'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  AlertTriangle,
  Archive,
  Brain,
  CheckCircle2,
  Cpu,
  Crown,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react'
import type { MiniGameProps } from '@/lib/threeBrainAcademyTypes'

interface SymptomItem {
  id: string
  label: string
  snippet: string
  isRealSymptom: boolean
  explanation: string
}

const GRAVEYARD_ITEMS: SymptomItem[] = [
  {
    id: 'open-loops',
    label: 'Open Loops ค้างในหัว',
    snippet: 'แชทไลน์ส่งหาตัวเอง 48 ข้อความ · นึกงานได้ตอนขับรถแล้วกลัวลืมตลอดวัน',
    isRealSymptom: true,
    explanation:
      'ถูกต้อง! Open Loops คือห่วงงานค้างที่ยังไม่ถูกฝากไว้ในระบบที่เชื่อถือได้ ทำให้สมองมนุษย์ต้องคอยส่งสัญญาณเตือนซ้ำจนล้า',
  },
  {
    id: 'decoy-theme',
    label: 'ธีมแอปโน้ตไม่สวยพอ',
    snippet: 'อยากเปลี่ยนสีโฟลเดอร์และสติกเกอร์ให้ดูน่ารักขึ้น',
    isRealSymptom: false,
    explanation:
      'ยังไม่ใช่ต้นเหตุหลัก! การเปลี่ยนธีมหรือย้ายแอปใหม่ไม่แก้ปัญหา ถ้ายังไม่มีระบบเชื่อมโน้ตไปผลิตงานจริง',
  },
  {
    id: 'friction',
    label: 'Capture-to-Retrieval Friction',
    snippet: 'จดไว้ในแอปโน้ต 412 ใบ + รูปแคปหน้าจอ แต่พอจะใช้จริงหาไม่เจอ',
    isRealSymptom: true,
    explanation:
      'ถูกต้อง! แรงเสียดทานตอนเก็บและตอนหยิบกลับมาใช้ ทำให้ต้องเสียเวลาวันละ 30 นาทีควานหาของเก่าที่ตัวเองเคยจดไว้',
  },
  {
    id: 'passive-storage',
    label: 'Passive Storage แช่แข็ง',
    snippet: 'จดไอเดียสินค้าเมื่อ 2 เดือนก่อนแล้วไม่เคยถูกหยิบมาผลิตหรือต่อยอดเลย',
    isRealSymptom: true,
    explanation:
      'ถูกต้อง! โน้ตที่ถูกเก็บแบบแช่แข็งโดยไม่เชื่อมกับโรงงานผลิต (สมองที่ 2) และวงรอบทบทวน (สมองที่ 3) จะกลายเป็นสุสานโน้ต',
  },
  {
    id: 'decoy-tablet',
    label: 'หน้าจอแท็บเล็ตเล็กเกินไป',
    snippet: 'คิดว่าต้องซื้ออุปกรณ์ราคาแพงเพิ่มถึงจะจัดระเบียบความคิดได้',
    isRealSymptom: false,
    explanation:
      'ไม่ใช่ปัญหาอุปกรณ์! เจ้าของธุรกิจเริ่มได้ทันทีในโฟลเดอร์เดียวบน Google Antigravity IDE โดยไม่ต้องซื้อเครื่องใหม่',
  },
]

type BrainTier = 1 | 2 | 3

interface BrainProblem {
  id: string
  problem: string
  context: string
  correctBrain: BrainTier
  rationale: string
}

const BRAIN_TIERS: {
  tier: BrainTier
  title: string
  subtitle: string
  badgeClass: string
  borderClass: string
}[] = [
  {
    tier: 1,
    title: 'สมองที่ 1: ความจำและไอเดีย',
    subtitle: '00-Inbox · P.A.R.A. · 20% Human Edge · Brand Bible',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    borderClass: 'hover:border-blue-400 focus-visible:ring-blue-500',
  },
  {
    tier: 2,
    title: 'สมองที่ 2: เถ้าแก่ผลิตงานจริง',
    subtitle: '01-Projects · AGENTS.md · SKILL.md · 3-Agent Factory',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    borderClass: 'hover:border-amber-400 focus-visible:ring-amber-500',
  },
  {
    tier: 3,
    title: 'สมองที่ 3: CEO งานมีระบบแบบแผน',
    subtitle: '02-Areas · Paid POAS · Orchestrator 4+1 · RAG & รูทีน',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    borderClass: 'hover:border-emerald-400 focus-visible:ring-emerald-500',
  },
]

const FOUNDER_PROBLEMS: BrainProblem[] = [
  {
    id: 'p1',
    problem: 'จดไอเดียตอนขับรถกระจัดกระจาย 5 แอป และมีห่วงงานค้างเต็มหัว',
    context: 'อาการสุสานโน้ตและ Open Loops',
    correctBrain: 1,
    rationale:
      'ต้องแก้ที่สมองที่ 1 ด้วยการเททุกอย่างลง 00-Inbox และแยกเข้า P.A.R.A. เพื่อปลดภาระความจำออกจากสมองมนุษย์',
  },
  {
    id: 'p2',
    problem: 'สั่ง AI ร่างอีบุ๊ก 8 บทแล้วหลุดโทนเสียงแบรนด์-เกือบพาดพิงแพลตฟอร์ม',
    context: 'สายพานผลิตงานไร้รัฐธรรมนูญคุม',
    correctBrain: 2,
    rationale:
      'เป็นหน้าที่ของสมองที่ 2 (เถ้าแก่ผลิตงาน) ที่ต้องวางรัฐธรรมนูญ AGENTS.md และด่าน HITL คุมคุณภาพทุกชิ้นงาน',
  },
  {
    id: 'p3',
    problem: 'ยอดขายรวมดูดี แต่ไม่รู้ว่ากำลังขาดทุนค่าแอดแฝงจากลูกค้าซื้อซ้ำหรือไม่',
    context: 'การคุมสมการกำไรบาทต่อชิ้นระดับผู้บริหาร',
    correctBrain: 3,
    rationale:
      'เป็นหน้าที่ของสมองที่ 3 (CEO) ที่ต้องผ่า Paid POAS vs Blended POAS และกำไรบาทต่อชิ้นเป็นกิจวัตร',
  },
  {
    id: 'p4',
    problem: 'ไม่แน่ใจว่าเรื่องไหนเจ้าของต้องตัดสินใจเอง 20% และเรื่องไหนโยน AI ทำ 80%',
    context: 'การรักษาตัวตนและความเชื่อใจกับลูกค้า',
    correctBrain: 1,
    rationale:
      'สมองที่ 1 ทำหน้าที่รักษา 20% Human Edge, Brand Bible และเข็มทิศ Life Pulse ของเจ้าของธุรกิจ',
  },
  {
    id: 'p5',
    problem: 'ต้องคอยก๊อป Prompt ยาว 3 หน้ามาแปะซ้ำทุกครั้งที่สร้างคอนเทนต์ขายใหม่',
    context: 'เสียเวลาและเปลือง Token ในงานผลิตซ้ำ',
    correctBrain: 2,
    rationale:
      'สมองที่ 2 แก้ด้วยการแพ็กฝีมือเฉพาะทางเป็น SKILL.md ใน .agents/skills/ ให้เรียกใช้ซ้ำได้แม่นยำ',
  },
  {
    id: 'p6',
    problem: 'AI ตอบคำถามธุรกิจมั่ว เพราะไม่ดึงเอกสารล่าสุดและตัวเลข 7 วันมาอ้างอิง',
    context: 'ระบบความจำระยะยาวและรูทีนกำกับ AI',
    correctBrain: 3,
    rationale:
      'สมองที่ 3 แก้ด้วยคลังความจำ RAG (Metadata + ตัวเลขจริง 7 วัน) และ Orchestrator เชื่อมข้อมูลทั้ง 3 สมอง',
  },
]

const REAL_SYMPTOM_COUNT = GRAVEYARD_ITEMS.filter((i) => i.isRealSymptom).length

export default function WarmupStackMapper({
  part,
  presenterMode = false,
  onComplete,
}: MiniGameProps) {
  const initialStage = part === 'B' ? 2 : 1
  const [stage, setStage] = useState<1 | 2 | 3>(initialStage)
  const [foundIds, setFoundIds] = useState<string[]>([])
  const [wrongClicks, setWrongClicks] = useState(0)
  const [problemIndex, setProblemIndex] = useState(0)
  const [firstTryCorrect, setFirstTryCorrect] = useState(0)
  const [wrongInProblem, setWrongInProblem] = useState(false)
  const [answeredCurrent, setAnsweredCurrent] = useState(false)
  const [announcement, setAnnouncement] = useState(
    initialStage === 1
      ? 'ด่านที่ 1: คลิกค้นหา 3 อาการที่ทำให้โน้ตกลายเป็นสุสานโน้ต'
      : 'ด่านที่ 2: จับคู่ปัญหาธุรกิจเข้ากับสมองที่ 1, 2 หรือ 3'
  )
  const [feedbackTone, setFeedbackTone] = useState<'neutral' | 'success' | 'error'>('neutral')

  const resetGame = useCallback(() => {
    setStage(initialStage)
    setFoundIds([])
    setWrongClicks(0)
    setProblemIndex(0)
    setFirstTryCorrect(0)
    setWrongInProblem(false)
    setAnsweredCurrent(false)
    setFeedbackTone('neutral')
    setAnnouncement(
      initialStage === 1
        ? 'รีเซ็ตเกมแล้ว — ด่านที่ 1: คลิกค้นหา 3 อาการของสุสานโน้ต 400+ ชิ้น'
        : 'รีเซ็ตเกมแล้ว — ด่านที่ 2: เลือกสมองที่ 1, 2 หรือ 3 ให้ตรงกับปัญหา'
    )
  }, [initialStage])

  const handleSymptomClick = (item: SymptomItem) => {
    if (stage !== 1) return
    if (item.isRealSymptom) {
      if (foundIds.includes(item.id)) {
        setAnnouncement(`สแกนอาการ "${item.label}" แล้ว: ${item.explanation}`)
        setFeedbackTone('success')
        return
      }
      const next = [...foundIds, item.id]
      setFoundIds(next)
      setFeedbackTone('success')
      setAnnouncement(`พบอาการที่ ${next.length}/${REAL_SYMPTOM_COUNT}: ${item.explanation}`)
    } else {
      setWrongClicks((c) => c + 1)
      setFeedbackTone('error')
      setAnnouncement(item.explanation)
    }
  }

  const currentProblem = FOUNDER_PROBLEMS[problemIndex]

  const finishGame = useCallback(
    (finalCorrectCount: number) => {
      const part1Score = part === 'B' ? 30 : Math.max(15, 30 - wrongClicks * 5)
      const part2Score = Math.round((finalCorrectCount / FOUNDER_PROBLEMS.length) * 70)
      const totalScore = Math.min(100, Math.max(0, part1Score + part2Score))
      const passed = totalScore >= 70
      setStage(3)
      setFeedbackTone(passed ? 'success' : 'error')
      setAnnouncement(
        `สรุปผล Warm-up: ได้ ${totalScore} คะแนน (${passed ? 'ผ่านเกณฑ์' : 'ลองใหม่อีกครั้งเพื่อเก็บ 70+'})`
      )
      onComplete(totalScore, passed)
    },
    [onComplete, part, wrongClicks]
  )

  const handleBrainSelect = useCallback(
    (tier: BrainTier) => {
      if (stage !== 2 || answeredCurrent || !currentProblem) return
      if (tier === currentProblem.correctBrain) {
        const gainedFirstTry = !wrongInProblem ? 1 : 0
        const nextFirstTry = firstTryCorrect + gainedFirstTry
        setFirstTryCorrect(nextFirstTry)
        setAnsweredCurrent(true)
        setFeedbackTone('success')
        setAnnouncement(`ถูกต้อง! สมองที่ ${tier} — ${currentProblem.rationale}`)
      } else {
        setWrongInProblem(true)
        setFeedbackTone('error')
        setAnnouncement(
          `ยังไม่ตรงบทบาทของสมองที่ ${tier} — ลองดูว่าปัญหานี้อยู่ที่ “เก็บความจำ/ตัวตน (1)”, “ลงมือผลิตชิ้นงาน (2)” หรือ “คุมระบบและตัวเลข CEO (3)”`
        )
      }
    },
    [answeredCurrent, currentProblem, firstTryCorrect, stage, wrongInProblem]
  )

  const handleNextProblem = useCallback(() => {
    if (stage !== 2 || !answeredCurrent) return
    if (problemIndex + 1 < FOUNDER_PROBLEMS.length) {
      setProblemIndex((idx) => idx + 1)
      setWrongInProblem(false)
      setAnsweredCurrent(false)
      setFeedbackTone('neutral')
      setAnnouncement(`ปัญหาที่ ${problemIndex + 2}/${FOUNDER_PROBLEMS.length}: เลือกสมองที่ 1, 2 หรือ 3`)
    } else {
      finishGame(firstTryCorrect)
    }
  }, [answeredCurrent, finishGame, firstTryCorrect, problemIndex, stage])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return
      }
      if (stage === 2) {
        if (!answeredCurrent) {
          if (e.key === '1') {
            e.preventDefault()
            handleBrainSelect(1)
          } else if (e.key === '2') {
            e.preventDefault()
            handleBrainSelect(2)
          } else if (e.key === '3') {
            e.preventDefault()
            handleBrainSelect(3)
          }
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleNextProblem()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [answeredCurrent, handleBrainSelect, handleNextProblem, stage])

  const allSymptomsFound = foundIds.length === REAL_SYMPTOM_COUNT
  const baseText = presenterMode ? 'text-base' : 'text-sm'

  return (
    <section
      aria-label="Warm-up: Graveyard Pain Scanner และ 3-Brain Stack Mapper"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm text-slate-900"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-200">
            <Brain className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Warm-up: สแกนสุสานโน้ต &amp; แผนผังสมอง 3 ชั้น
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              {stage === 1
                ? `ด่านที่ 1/2: จับ 3 อาการของสุสานโน้ต 400+ ชิ้น (พบแล้ว ${foundIds.length}/${REAL_SYMPTOM_COUNT})`
                : stage === 2
                  ? `ด่านที่ 2/2: จับคู่ปัญหาเข้าสมองที่ 1 / 2 / 3 (ข้อ ${problemIndex + 1}/${FOUNDER_PROBLEMS.length}) · กดปุ่ม 1 / 2 / 3 ได้`
                  : 'ภารกิจเสร็จสมบูรณ์!'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetGame}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors motion-reduce:transition-none"
        >
          <RotateCcw className="h-4 w-4" />
          รีเซ็ตเกม (Reset Demo)
        </button>
      </div>

      {/* Live Announcement Banner */}
      <div
        aria-live="polite"
        className={`mt-4 rounded-xl border px-4 py-3 ${baseText} transition-colors motion-reduce:transition-none ${
          feedbackTone === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
            : feedbackTone === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-900'
              : 'border-slate-200 bg-slate-50 text-slate-700'
        }`}
      >
        {announcement}
      </div>

      {/* Stage 1: Graveyard Pain Scanner */}
      {stage === 1 && (
        <div className="mt-5 space-y-4">
          <div className="rounded-2xl border border-slate-300 bg-slate-50 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Archive className="h-5 w-5 text-slate-700" />
                <span className="font-bold text-slate-900">
                  สุสานโน้ต 400+ ชิ้น (Note Graveyard)
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
                <Search className="h-3.5 w-3.5" />
                สแกนแล้ว {foundIds.length} / {REAL_SYMPTOM_COUNT} อาการจริง
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {GRAVEYARD_ITEMS.map((item) => {
                const isFound = foundIds.includes(item.id)
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSymptomClick(item)}
                    className={`text-left rounded-xl border p-4 transition-all motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isFound
                        ? 'border-emerald-400 bg-emerald-50 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-blue-400 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-slate-900">{item.label}</span>
                      {isFound ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                      )}
                    </div>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {item.snippet}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={!allSymptomsFound}
              onClick={() => {
                setStage(2)
                setFeedbackTone('neutral')
                setAnnouncement(
                  `เข้าสู่ด่านที่ 2: จับคู่ปัญหา ${FOUNDER_PROBLEMS.length} ข้อเข้าสมองที่ 1, 2 หรือ 3`
                )
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all motion-reduce:transition-none ${
                allSymptomsFound
                  ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-xs'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              ไปด่านที่ 2: จับคู่แผนผังสมอง 3 ชั้น
            </button>
          </div>
        </div>
      )}

      {/* Stage 2: 3-Brain Stack Mapper */}
      {stage === 2 && currentProblem && (
        <div className="mt-5 space-y-5">
          {/* Progress */}
          <div className="flex items-center gap-2">
            {FOUNDER_PROBLEMS.map((p, idx) => (
              <div
                key={p.id}
                className={`h-2 flex-1 rounded-full transition-colors motion-reduce:transition-none ${
                  idx < problemIndex
                    ? 'bg-emerald-500'
                    : idx === problemIndex
                      ? 'bg-blue-600'
                      : 'bg-slate-200'
                }`}
              />
            ))}
          </div>

          {/* Problem Card */}
          <div className="rounded-2xl border-2 border-blue-100 bg-blue-50/40 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                ปัญหาที่ {problemIndex + 1} / {FOUNDER_PROBLEMS.length}
              </span>
              <span className="text-xs font-medium text-slate-600">{currentProblem.context}</span>
            </div>
            <p className="mt-3 text-base sm:text-lg font-bold text-slate-900 leading-snug">
              “{currentProblem.problem}”
            </p>
          </div>

          {/* 3 Brain Tier Choices */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {BRAIN_TIERS.map((brain) => {
              const isCorrectChoice =
                answeredCurrent && currentProblem.correctBrain === brain.tier
              const Icon =
                brain.tier === 1 ? Brain : brain.tier === 2 ? Cpu : Crown
              return (
                <button
                  key={brain.tier}
                  type="button"
                  disabled={answeredCurrent}
                  onClick={() => handleBrainSelect(brain.tier)}
                  className={`text-left rounded-2xl border p-4 transition-all motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    isCorrectChoice
                      ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200'
                      : answeredCurrent
                        ? 'border-slate-200 bg-slate-50 opacity-60'
                        : `border-slate-200 bg-white ${brain.borderClass} hover:shadow-sm`
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold ${brain.badgeClass}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      กด {brain.tier}
                    </span>
                    {isCorrectChoice && (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    )}
                  </div>
                  <h4 className="mt-3 font-bold text-slate-900 text-sm sm:text-base">
                    {brain.title}
                  </h4>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {brain.subtitle}
                  </p>
                </button>
              )
            })}
          </div>

          {answeredCurrent && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNextProblem}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors motion-reduce:transition-none"
              >
                {problemIndex + 1 < FOUNDER_PROBLEMS.length
                  ? 'ข้อถัดไป (Enter) →'
                  : 'สรุปคะแนนและผ่านด่าน →'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Stage 3: Summary */}
      {stage === 3 && (
        <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          <h4 className="mt-3 text-lg font-bold text-slate-900">
            สแกนสุสานโน้ตและจัดผังสมอง 3 ชั้นครบถ้วน!
          </h4>
          <p className="mt-1 text-sm text-slate-700">
            ตอบถูกตั้งแต่ครั้งแรก {firstTryCorrect} / {FOUNDER_PROBLEMS.length} ข้อในด่านจับคู่สมอง
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetGame}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              เล่นใหม่อีกครั้ง
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
