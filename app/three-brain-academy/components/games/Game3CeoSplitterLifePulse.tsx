'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  Bot,
  CheckCircle2,
  Clock,
  Coins,
  HeartPulse,
  RotateCcw,
  Sparkles,
  UserCheck,
} from 'lucide-react'
import type { MiniGameProps } from '@/lib/threeBrainAcademyTypes'

interface SplitTask {
  id: string
  task: string
  correctSide: 'human20' | 'ai80'
  rationale: string
}

const SPLIT_TASKS: SplitTask[] = [
  {
    id: 't1',
    task: 'เล่าประสบการณ์บริหารธุรกิจจริง 25 ปีและบทเรียนเจ็บตัวกับลูกค้า',
    correctSide: 'human20',
    rationale: 'เรื่องเล่าจากสนามจริงและความจริงใจคือ 20% Human Edge ที่ AI แต่งแทนไม่ได้',
  },
  {
    id: 't2',
    task: 'สรุปรีวิวลูกค้า 120 คอมเมนต์ออกมาเป็นตารางหมวดหมู่ปัญหา',
    correctSide: 'ai80',
    rationale: 'การอ่านและจัดกลุ่มข้อความปริมาณมากเป็นงาน 80% ที่ AI ทำได้ไวและแม่นยำกว่า',
  },
  {
    id: 't3',
    task: 'ตัดสินใจรับหรือไม่รับดีลพาร์ตเนอร์ที่กระทบเวลาครอบครัววันหยุด',
    correctSide: 'human20',
    rationale: 'การตัดสินใจเลือกทางชีวิตและค่านิยมต้องอยู่กับเจ้าของธุรกิจในสมองที่ 1 เสมอ',
  },
  {
    id: 't4',
    task: 'ร่างแคปชันขาย 10 แบบและแปลงบทความเป็นตาราง Markdown',
    correctSide: 'ai80',
    rationale: 'การแตกเวอร์ชันร่างและจัดรูปแบบตารางคืองาน 80% ที่ส่งต่อให้ AI ทำก่อนค่อยคัด',
  },
  {
    id: 't5',
    task: 'กำหนดจุดยืนแบรนด์ คำมั่นสัญญา และข้อห้ามเชิงจริยธรรมของสินค้า',
    correctSide: 'human20',
    rationale: 'จุดยืนแบรนด์และจริยธรรมเป็นเข็มทิศ 20% ที่กำหนดกรอบให้ AI เดินตาม',
  },
  {
    id: 't6',
    task: 'ถอดเทปประชุมยาว 45 นาทีและดึงรายการ Action Items',
    correctSide: 'ai80',
    rationale: 'การถอดสรุปและสกัดรายการงานจากบันทึกยาวๆ เป็นงาน 80% ที่โยนให้ AI ได้ทันที',
  },
  {
    id: 't7',
    task: 'เจรจาปิดดีลสำคัญกับคู่ค้ารายใหญ่ด้วยความไว้วางใจส่วนตัว',
    correctSide: 'human20',
    rationale: 'ความเชื่อใจระหว่างมนุษย์กับมนุษย์คือ 20% Human Edge ที่มีมูลค่าสูงสุด',
  },
  {
    id: 't8',
    task: 'ค้นคว้าข้อมูลคู่แข่งเบื้องต้นและจัดตารางเปรียบเทียบสเปกสินค้า',
    correctSide: 'ai80',
    rationale: 'การรวบรวมข้อมูลดิบและเทียบตารางเบื้องต้นส่งให้ AI ทำ 80% แล้วคนมาตรวจสรุป',
  },
]

interface PulseDelta {
  wealth: number
  time: number
  health: number
}

interface DilemmaOption {
  id: 'all_human' | 'all_ai' | 'balanced_20_80'
  label: string
  delta: PulseDelta
  outcome: string
  isOptimal: boolean
}

interface DilemmaCase {
  id: string
  title: string
  situation: string
  options: DilemmaOption[]
}

const DILEMMAS: DilemmaCase[] = [
  {
    id: 'd1',
    title: 'วิกฤต 1: งานเร่งปะทะเวลาครอบครัว',
    situation:
      'ลูกค้ารายใหญ่ทักขอคอร์สเวิร์กช็อปพิเศษใน 5 วัน ขณะที่สัปดาห์นี้คุณมีตารางไลฟ์และนัดครอบครัวแน่นแล้ว',
    options: [
      {
        id: 'all_human',
        label: 'ทำเองทั้งหมด (รับทันทีแล้วอดนอนปั่นสไลด์เอง)',
        delta: { wealth: 1, time: -2, health: -2 },
        outcome: 'ได้เงินก้อนเพิ่ม แต่ทำงานถึงตี 2 ติดกัน 5 คืน พลังงาน Health และ Time ดิ่งลงหนัก',
        isOptimal: false,
      },
      {
        id: 'all_ai',
        label: 'โยน AI 100% ไร้ตรวจ (สั่ง AI ปั่นแล้วส่งลูกค้าทันที)',
        delta: { wealth: -1, time: 1, health: 0 },
        outcome: 'มีเวลาว่างจริง แต่งานจืดชืดไร้ตัวตนและมีจุดผิดพลาดจนลูกค้าเสียความเชื่อใจ',
        isOptimal: false,
      },
      {
        id: 'balanced_20_80',
        label: '20/80 + ขอบเขตเวลา (วางแกนเอง 20% ให้ AI ร่าง 80% + ต่อรองวันส่ง)',
        delta: { wealth: 1, time: 0, health: 0 },
        outcome: 'ยอดเยี่ยม! รักษาคุณภาพตัวตนแบรนด์ ได้รายได้เพิ่ม และยังรักษาเวลาพักผ่อนไว้ได้',
        isOptimal: true,
      },
    ],
  },
  {
    id: 'd2',
    title: 'วิกฤต 2: แคมเปญ 30 คอนเทนต์ใน 14 วัน',
    situation:
      'ต้องปั้นคอนเทนต์เปิดตัวอีบุ๊ก 30 ชิ้นใน 2 สัปดาห์เพื่อเลี้ยงกระแสขายให้ต่อเนื่อง',
    options: [
      {
        id: 'all_human',
        label: 'ทำเองทั้งหมด (นั่งคิดและพิมพ์เองทุกโพสต์วันละ 3 ชม.)',
        delta: { wealth: 0, time: -2, health: -1 },
        outcome: 'เหนื่อยล้าสะสมจนทำไม่ครบ 30 ชิ้น และไม่มีเวลาไปดูตัวเลขขายจริง',
        isOptimal: false,
      },
      {
        id: 'all_ai',
        label: 'โยน AI 100% ไร้ตรวจ (ตั้งบอทโพสต์อัตโนมัติรวดเดียว)',
        delta: { wealth: -1, time: 1, health: 1 },
        outcome: 'สบายจริงแต่โพสต์เต็มไปด้วยคำโฆษณากลวง คนติดตามลดลงและยอดขายตก',
        isOptimal: false,
      },
      {
        id: 'balanced_20_80',
        label: '20/80 + ขอบเขตเวลา (อัดเรื่องเล่าจริง 20% ให้ AI แตก 30 ชิ้นแล้วตรวจ 30 นาที/วัน)',
        delta: { wealth: 1, time: 1, health: 1 },
        outcome: 'สมบูรณ์แบบ! คอนเทนต์มีจิตวิญญาณจริงของเจ้าของ แต่ประหยัดเวลาลง 4 เท่า',
        isOptimal: true,
      },
    ],
  },
  {
    id: 'd3',
    title: 'วิกฤต 3: แอดผันผวนตอน 4 ทุ่ม',
    situation:
      'ค่าแอดช่วงค่ำเริ่มขยับสูงขึ้น ใกล้ชนเวลาออกกำลังกายและพักผ่อนประจำวันของคุณ',
    options: [
      {
        id: 'all_human',
        label: 'ทำเองทั้งหมด (นั่งเฝ้าหน้าจอปรับแอดเองยันตี 1 ทุกคืน)',
        delta: { wealth: 0, time: -1, health: -2 },
        outcome: 'สุขภาพพังเพราะนอนไม่พอและการตัดสินใจตอนง่วงมักกดงบพลาด',
        isOptimal: false,
      },
      {
        id: 'all_ai',
        label: 'โยน AI 100% ไร้ตรวจ (เปิด AI เพิ่มงบอัตโนมัติไม่ตั้งเพดาน)',
        delta: { wealth: -2, time: 0, health: 0 },
        outcome: 'เสี่ยงงบโฆษณาไหลออกนอกเพดานบาทต่อชิ้นโดยไม่มีคนอนุมัติ (ขาด HITL)',
        isOptimal: false,
      },
      {
        id: 'balanced_20_80',
        label: '20/80 + ขอบเขตเวลา (ล็อกเพดานบาทต่อชิ้น + แจ้งเตือน HITL แล้วเข้านอนตรงเวลา)',
        delta: { wealth: 1, time: 1, health: 1 },
        outcome: 'ระบบเฝ้าแทน 24 ชม. ภายใต้กฎเหล็กของ CEO คุณจึงหลับสบายและไม่ขาดทุนแฝง',
        isOptimal: true,
      },
    ],
  },
]

function clampPulse(val: number): number {
  return Math.max(1, Math.min(5, val))
}

export default function Game3CeoSplitterLifePulse({
  part,
  presenterMode = false,
  onComplete,
}: MiniGameProps) {
  const initialStage = part === 'B' ? 'B' : 'A'
  const [stage, setStage] = useState<'A' | 'B' | 'DONE'>(initialStage)

  // Stage A
  const [taskIdx, setTaskIdx] = useState(0)
  const [taskCorrect, setTaskCorrect] = useState(0)
  const [taskAnswered, setTaskAnswered] = useState(false)

  // Stage B
  const [dilemmaIdx, setDilemmaIdx] = useState(0)
  const [pulse, setPulse] = useState<{ wealth: number; time: number; health: number }>({
    wealth: 3,
    time: 3,
    health: 3,
  })
  const [optimalCount, setOptimalCount] = useState(0)
  const [dilemmaResolved, setDilemmaResolved] = useState(false)

  const [tone, setTone] = useState<'neutral' | 'success' | 'error'>('neutral')
  const [announcement, setAnnouncement] = useState(
    initialStage === 'A'
      ? 'ด่าน A: แยก 8 งานประจำวันว่างานไหนเป็น 20% Human Edge หรือ 80% โยน AI ทำ'
      : 'ด่าน B: ตัดสินใจ 3 วิกฤตผู้ประกอบการและดูมาตรวัด Life Pulse (Wealth / Time / Health)'
  )

  const resetGame = useCallback(() => {
    setStage(initialStage)
    setTaskIdx(0)
    setTaskCorrect(0)
    setTaskAnswered(false)
    setDilemmaIdx(0)
    setPulse({ wealth: 3, time: 3, health: 3 })
    setOptimalCount(0)
    setDilemmaResolved(false)
    setTone('neutral')
    setAnnouncement(
      initialStage === 'A'
        ? 'รีเซ็ตเกมแล้ว — แยกงาน 20% ทำเอง (กด 1) vs 80% โยน AI ทำ (กด 2)'
        : 'รีเซ็ตเกมแล้ว — เลือกแนวทางรับมือ 3 วิกฤตและรักษาสมดุล Life Pulse'
    )
  }, [initialStage])

  const currentTask = SPLIT_TASKS[taskIdx]
  const currentDilemma = DILEMMAS[dilemmaIdx]

  const handleTaskChoice = useCallback(
    (side: 'human20' | 'ai80') => {
      if (stage !== 'A' || taskAnswered || !currentTask) return
      const isRight = side === currentTask.correctSide
      setTaskAnswered(true)
      if (isRight) {
        setTaskCorrect((c) => c + 1)
        setTone('success')
        setAnnouncement(`ถูกต้อง! ${currentTask.rationale}`)
      } else {
        setTone('error')
        setAnnouncement(`สลับฝั่งกันนิดเดียว — ${currentTask.rationale}`)
      }
    },
    [currentTask, stage, taskAnswered]
  )

  const handleNextTask = useCallback(() => {
    if (stage !== 'A' || !taskAnswered) return
    if (taskIdx + 1 < SPLIT_TASKS.length) {
      setTaskIdx((i) => i + 1)
      setTaskAnswered(false)
      setTone('neutral')
      setAnnouncement(`งานที่ ${taskIdx + 2}/${SPLIT_TASKS.length}: แยก 20% Human Edge หรือ 80% AI`)
    } else {
      setStage('B')
      setTone('neutral')
      setAnnouncement(
        'เข้าสู่ด่าน B: จำลอง 3 วิกฤต Life Pulse — สังเกตแถบ Wealth, Time และ Health ขยับแบบเรียลไทม์'
      )
    }
  }, [stage, taskAnswered, taskIdx])

  const finishStageB = useCallback(
    (finalPulse: { wealth: number; time: number; health: number }, finalOptimal: number) => {
      const stageAPoints =
        part === 'B' ? 50 : Math.round((taskCorrect / SPLIT_TASKS.length) * 60)
      const pulseBonus =
        finalPulse.wealth >= 3 && finalPulse.time >= 3 && finalPulse.health >= 3 ? 10 : 0
      const stageBPoints = Math.round((finalOptimal / DILEMMAS.length) * 30) + pulseBonus
      const totalScore = Math.min(100, Math.max(0, stageAPoints + stageBPoints))
      const passed = totalScore >= 70
      setStage('DONE')
      setTone(passed ? 'success' : 'error')
      setAnnouncement(
        `สรุปผล 20/80 & Life Pulse: ได้ ${totalScore}/100 คะแนน (Wealth ${finalPulse.wealth}/5 · Time ${finalPulse.time}/5 · Health ${finalPulse.health}/5)`
      )
      onComplete(totalScore, passed)
    },
    [onComplete, part, taskCorrect]
  )

  const handleDilemmaChoice = useCallback(
    (option: DilemmaOption) => {
      if (stage !== 'B' || dilemmaResolved) return
      const nextPulse = {
        wealth: clampPulse(pulse.wealth + option.delta.wealth),
        time: clampPulse(pulse.time + option.delta.time),
        health: clampPulse(pulse.health + option.delta.health),
      }
      setPulse(nextPulse)
      setDilemmaResolved(true)
      if (option.isOptimal) {
        setOptimalCount((c) => c + 1)
        setTone('success')
      } else {
        setTone('error')
      }
      setAnnouncement(option.outcome)
    },
    [dilemmaResolved, pulse, stage]
  )

  const handleNextDilemma = useCallback(() => {
    if (stage !== 'B' || !dilemmaResolved) return
    if (dilemmaIdx + 1 < DILEMMAS.length) {
      setDilemmaIdx((i) => i + 1)
      setDilemmaResolved(false)
      setTone('neutral')
      setAnnouncement(`วิกฤตที่ ${dilemmaIdx + 2}/${DILEMMAS.length}: เลือกตัวกรองการตัดสินใจ`)
    } else {
      finishStageB(pulse, optimalCount)
    }
  }, [dilemmaIdx, dilemmaResolved, finishStageB, optimalCount, pulse, stage])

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
      if (stage === 'A') {
        if (!taskAnswered) {
          if (e.key === '1') {
            e.preventDefault()
            handleTaskChoice('human20')
          } else if (e.key === '2') {
            e.preventDefault()
            handleTaskChoice('ai80')
          }
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleNextTask()
        }
      } else if (stage === 'B' && currentDilemma) {
        if (!dilemmaResolved) {
          const idx = Number(e.key) - 1
          if (idx >= 0 && idx < currentDilemma.options.length) {
            e.preventDefault()
            handleDilemmaChoice(currentDilemma.options[idx])
          }
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleNextDilemma()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    currentDilemma,
    dilemmaResolved,
    handleDilemmaChoice,
    handleNextDilemma,
    handleNextTask,
    handleTaskChoice,
    stage,
    taskAnswered,
  ])

  const pulseMeters = [
    {
      key: 'wealth',
      label: 'Wealth (การเงินและแบรนด์)',
      value: pulse.wealth,
      icon: Coins,
      barColor: pulse.wealth <= 2 ? 'bg-rose-500' : 'bg-blue-600',
    },
    {
      key: 'time',
      label: 'Time (อิสรภาพเวลา)',
      value: pulse.time,
      icon: Clock,
      barColor: pulse.time <= 2 ? 'bg-rose-500' : 'bg-amber-500',
    },
    {
      key: 'health',
      label: 'Health (พลังกายและใจ)',
      value: pulse.health,
      icon: HeartPulse,
      barColor: pulse.health <= 2 ? 'bg-rose-500' : 'bg-emerald-500',
    },
  ]

  return (
    <section
      aria-label="Game 3: 20/80 CEO Splitter และ Life Pulse Simulator"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm text-slate-900"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-200">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Game 3: 20/80 CEO Splitter &amp; Life Pulse Simulator
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              {stage === 'A'
                ? `ด่าน A: แยก 8 งานประจำวัน (${taskIdx + 1}/${SPLIT_TASKS.length}) · กด 1 หรือ 2`
                : stage === 'B'
                  ? `ด่าน B: วิกฤต Life Pulse (${dilemmaIdx + 1}/${DILEMMAS.length}) · กด 1 / 2 / 3`
                  : 'จำลองเข็มทิศชีวิตเสร็จสมบูรณ์'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetGame}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" />
          รีเซ็ตเกม (Reset Demo)
        </button>
      </div>

      {/* Live Announcement */}
      <div
        aria-live="polite"
        className={`mt-4 rounded-xl border px-4 py-3 ${
          presenterMode ? 'text-base' : 'text-sm'
        } transition-colors motion-reduce:transition-none ${
          tone === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
            : tone === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-900'
              : 'border-slate-200 bg-slate-50 text-slate-700'
        }`}
      >
        {announcement}
      </div>

      {/* Stage A */}
      {stage === 'A' && currentTask && (
        <div className="mt-5 space-y-5">
          <div className="rounded-2xl border-2 border-blue-100 bg-blue-50/40 p-5">
            <span className="inline-flex items-center rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-semibold text-white">
              งานที่ {taskIdx + 1} / {SPLIT_TASKS.length}
            </span>
            <p className="mt-3 text-base sm:text-lg font-bold text-slate-900">
              “{currentTask.task}”
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={taskAnswered}
              onClick={() => handleTaskChoice('human20')}
              className={`rounded-2xl border p-4 text-left transition-all motion-reduce:transition-none ${
                taskAnswered && currentTask.correctSide === 'human20'
                  ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200'
                  : 'border-slate-200 bg-white hover:border-blue-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1 text-xs font-bold text-blue-700">
                  <UserCheck className="h-3.5 w-3.5" />
                  กด 1 · สมอง 1 ทำเอง
                </span>
                <span className="text-xs font-bold text-slate-500">20% Human Edge</span>
              </div>
              <p className="mt-2 font-bold text-slate-900">สมอง 1 ทำเอง (20% Human Edge)</p>
              <p className="mt-1 text-xs text-slate-600">
                ประสบการณ์ตรง จุดยืนแบรนด์ จริยธรรม และความเชื่อใจกับลูกค้า
              </p>
            </button>

            <button
              type="button"
              disabled={taskAnswered}
              onClick={() => handleTaskChoice('ai80')}
              className={`rounded-2xl border p-4 text-left transition-all motion-reduce:transition-none ${
                taskAnswered && currentTask.correctSide === 'ai80'
                  ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200'
                  : 'border-slate-200 bg-white hover:border-blue-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-bold text-amber-800">
                  <Bot className="h-3.5 w-3.5" />
                  กด 2 · โยน AI ทำ
                </span>
                <span className="text-xs font-bold text-slate-500">80% AI Draft</span>
              </div>
              <p className="mt-2 font-bold text-slate-900">โยน AI ทำ (80%)</p>
              <p className="mt-1 text-xs text-slate-600">
                ค้นคว้า ร่างเวอร์ชันแรก จัดตาราง ถอดสรุปข้อมูลปริมาณมาก
              </p>
            </button>
          </div>

          {taskAnswered && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNextTask}
                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {taskIdx + 1 < SPLIT_TASKS.length
                  ? 'งานถัดไป (Enter) →'
                  : 'เข้าสู่ด่าน B: Life Pulse Simulator →'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Stage B: Life Pulse Simulator */}
      {(stage === 'B' || stage === 'DONE') && (
        <div className="mt-5 space-y-5">
          {/* Live Animated 1-5 Meters */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="font-bold text-sm text-slate-900">
                มาตรวัด Life Pulse แบบเรียลไทม์ (ระดับ 1–5)
              </span>
              <span
                className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                  pulse.health <= 2 || pulse.time <= 2
                    ? 'bg-rose-100 text-rose-800'
                    : pulse.wealth <= 2
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {pulse.health <= 2 || pulse.time <= 2
                  ? 'เตือนภัย: เสี่ยง Burnout!'
                  : pulse.wealth <= 2
                    ? 'เตือนภัย: แบรนด์จาง / ยอดตก!'
                    : 'สมดุลแบบ OnePersonCEO'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {pulseMeters.map((m) => {
                const Icon = m.icon
                return (
                  <div key={m.key} className="rounded-xl border border-slate-200 bg-white p-3.5">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                      <span className="inline-flex items-center gap-1.5">
                        <Icon className="h-4 w-4 text-blue-600" />
                        {m.label}
                      </span>
                      <span>{m.value} / 5</span>
                    </div>
                    <div className="mt-2.5 h-3 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full rounded-full ${m.barColor} transition-all duration-500 motion-reduce:transition-none`}
                        style={{ width: `${(m.value / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {stage === 'B' && currentDilemma && (
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-blue-100 bg-blue-50/40 p-5">
                <h4 className="font-bold text-blue-800 text-sm">{currentDilemma.title}</h4>
                <p className="mt-2 text-base font-bold text-slate-900 leading-relaxed">
                  {currentDilemma.situation}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {currentDilemma.options.map((opt, idx) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={dilemmaResolved}
                    onClick={() => handleDilemmaChoice(opt)}
                    className={`text-left rounded-xl border p-4 transition-all motion-reduce:transition-none ${
                      dilemmaResolved && opt.isOptimal
                        ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200'
                        : dilemmaResolved
                          ? 'border-slate-200 bg-slate-50 opacity-75'
                          : 'border-slate-200 bg-white hover:border-blue-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm sm:text-base text-slate-900">
                        <span className="mr-2 inline-block rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                          กด {idx + 1}
                        </span>
                        {opt.label}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {dilemmaResolved && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNextDilemma}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    <Sparkles className="h-4 w-4" />
                    {dilemmaIdx + 1 < DILEMMAS.length
                      ? 'วิกฤตถัดไป (Enter) →'
                      : 'สรุปผล Life Pulse →'}
                  </button>
                </div>
              )}
            </div>
          )}

          {stage === 'DONE' && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
              <h4 className="mt-3 text-lg font-bold text-slate-900">
                จบภารกิจ 20/80 &amp; Life Pulse Simulator!
              </h4>
              <p className="mt-1 text-sm text-slate-700">
                แยกงาน 20/80 ถูก {taskCorrect}/{SPLIT_TASKS.length} งาน · ตัดสินใจวิกฤตสมดุล{' '}
                {optimalCount}/{DILEMMAS.length} ครั้ง
              </p>
              <button
                type="button"
                onClick={resetGame}
                className="mt-4 inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" />
                เล่นใหม่อีกครั้ง
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
