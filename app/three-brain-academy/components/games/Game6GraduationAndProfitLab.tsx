'use client'

import React, { useMemo, useState } from 'react'
import {
  AlertOctagon,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Flame,
  Gavel,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react'
import {
  computeProfitLab,
  DEFAULT_PROFIT_LAB_INPUT,
} from '@/lib/threeBrainAcademyData'
import type { MiniGameProps, ProfitLabInput } from '@/lib/threeBrainAcademyTypes'

/* -------------------------------------------------------------------------- */
/* Stage A Data: Graduation Judge (4-Point Rule)                              */
/* -------------------------------------------------------------------------- */

type VerdictOption =
  | 'Graduate to 02-Areas'
  | 'Keep in 01-Projects'
  | 'Move to 04-Archives'

interface ProjectDossier {
  id: string
  name: string
  summary: string
  metrics: {
    repeatability: { label: string; pass: boolean }
    provenRoi: { label: string; pass: boolean }
    sopGate: { label: string; pass: boolean }
    boundedHitl: { label: string; pass: boolean }
  }
  expectedVerdict: VerdictOption
  explanation: string
}

const DOSSIERS: ProjectDossier[] = [
  {
    id: 'dossier-ads-watchdog',
    name: 'Daily Ads Watchdog',
    summary: 'ระบบเฝ้างบโฆษณา 07:05 น. ผ่ากำไร 1 ชิ้นและแจ้งเตือน Paid POAS < 1.50x',
    metrics: {
      repeatability: { label: 'ทำซ้ำแล้ว 14 รอบติด (>= 3x)', pass: true },
      provenRoi: { label: 'ลดงบแอดขาดทุนแฝงได้ +18,000 บ./เดือน', pass: true },
      sopGate: { label: 'มี SKILL.md + สูตร Unit-First ชัดเจน', pass: true },
      boundedHitl: { label: 'ส่งการ์ด pending_approval รอ CEO กดอนุมัติ', pass: true },
    },
    expectedVerdict: 'Graduate to 02-Areas',
    explanation: 'ผ่านกติกาครบทั้ง 4 ข้อ! สมควรเลื่อนขั้นเป็นเครื่องจักรประจำบริษัทใน 02-Areas',
  },
  {
    id: 'dossier-first-live',
    name: 'First-Time Live Launch',
    summary: 'โปรเจกต์ทดลองไลฟ์เปิดตัวสินค้าใหม่ครั้งแรก ยังไม่มีสถิติทำซ้ำ',
    metrics: {
      repeatability: { label: 'เพิ่งลองทำ 1 รอบ (< 3x)', pass: false },
      provenRoi: { label: 'ยังสรุปกำไรสุทธิเทียบค่าแรงไม่ได้', pass: false },
      sopGate: { label: 'สคริปต์ยังปรับหน้างานทุกวัน', pass: false },
      boundedHitl: { label: 'เจ้าของคุมไลฟ์เอง 100%', pass: true },
    },
    expectedVerdict: 'Keep in 01-Projects',
    explanation: 'ยังไม่ครบ 3 รอบและยังไม่มี SOP ตายตัว ให้เก็บไว้ทดลองต่อใน 01-Projects ก่อน',
  },
  {
    id: 'dossier-seo-pipeline',
    name: 'SEO/AEO Weekly Pipeline',
    summary: 'สายพานแปลงบันทึก 1 ชิ้นเป็นบทความ SEO/AEO ประจำสัปดาห์',
    metrics: {
      repeatability: { label: 'รันจบครบ 4 สัปดาห์ (>= 3x)', pass: true },
      provenRoi: { label: 'สร้างลีดออร์แกนิก 45 ราย/เดือน (ต้นทุนแอด 0 บ.)', pass: true },
      sopGate: { label: 'มี SKILL.md + ด่านตรวจกลิ่น AI & กฎ เสวิญ', pass: true },
      boundedHitl: { label: 'ค้างดราฟต์รอเจ้าของเติม 20% ก่อนโพสต์', pass: true },
    },
    expectedVerdict: 'Graduate to 02-Areas',
    explanation: 'ครบ 4 ข้อทั้งทำซ้ำ ROI SOP และ HITL พร้อมเลื่อนขั้นสู่ 02-Areas',
  },
  {
    id: 'dossier-cold-bot',
    name: 'Untested Cold Bot',
    summary: 'บอททักแชทอัตโนมัติแบบสุ่มหาคนแปลกหน้า ไม่มีคนตรวจ เสี่ยงโดนแบนบัญชี',
    metrics: {
      repeatability: { label: '0 รอบจริง (ล้มเหลวตั้งแต่ทดสอบ)', pass: false },
      provenRoi: { label: 'ยอดปิด 0 บ. แต่ถูกรายงานสแปม 3 ครั้ง', pass: false },
      sopGate: { label: 'ไม่มี Quality Gate คุมคำต้องห้าม', pass: false },
      boundedHitl: { label: 'ยิงส่งเองทันที ไม่มีปุ่ม HITL', pass: false },
    },
    expectedVerdict: 'Move to 04-Archives',
    explanation: 'ไม่ผ่านสักข้อและเสี่ยงสูงมาก ให้ปิดโปรเจกต์เข้า 04-Archives พร้อม Post-Mortem ทันที',
  },
]

const VERDICT_CHOICES: VerdictOption[] = [
  'Graduate to 02-Areas',
  'Keep in 01-Projects',
  'Move to 04-Archives',
]

const VERDICT_LABELS: Record<VerdictOption, string> = {
  'Graduate to 02-Areas': '🚀 เลื่อนขั้นเป็นเครื่องจักร (02-Areas)',
  'Keep in 01-Projects': '🛠️ ทำต่อในโปรเจกต์ (01-Projects)',
  'Move to 04-Archives': '📦 ปิดเก็บเป็นบทเรียน (04-Archives)',
}

function formatBaht(val: number): string {
  return val.toLocaleString('th-TH', { maximumFractionDigits: 0 })
}

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export default function Game6GraduationAndProfitLab({
  presenterMode = false,
  onComplete,
}: MiniGameProps) {
  const [activeStage, setActiveStage] = useState<'A' | 'B'>('A')

  // Stage A State
  const [verdicts, setVerdicts] = useState<Record<string, VerdictOption | null>>({
    'dossier-ads-watchdog': null,
    'dossier-first-live': null,
    'dossier-seo-pipeline': null,
    'dossier-cold-bot': null,
  })
  const [stageAFeedback, setStageAFeedback] = useState<string>(
    'ตรวจหลักฐาน 4 ข้อของแต่ละโปรเจกต์ แล้วตัดสินว่าจะเลื่อนขั้น เก็บไว้ หรือปิดเข้า Archive'
  )

  // Stage B State
  const [labInput, setLabInput] = useState<ProfitLabInput>({ ...DEFAULT_PROFIT_LAB_INPUT })
  const [triggeredRedAlert, setTriggeredRedAlert] = useState<boolean>(false)
  const [optimizedAfterAlert, setOptimizedAfterAlert] = useState<boolean>(false)
  const [labFeedback, setLabFeedback] = useState<string>(
    'ภารกิจ Watchdog: (1) ลองเพิ่มค่าแอด/ชิ้น หรือกดจำลองให้ Paid POAS < 1.50x เพื่อกระตุ้น Red Alert (2) ปรับค่ากลับให้กำไรสุทธิเป็นบวกและปลอดภัย'
  )
  const [completedMission, setCompletedMission] = useState<boolean>(false)

  const stageACorrectCount = useMemo(
    () => DOSSIERS.filter((d) => verdicts[d.id] === d.expectedVerdict).length,
    [verdicts]
  )
  const stageAPassed = stageACorrectCount === DOSSIERS.length

  const labOutput = useMemo(() => computeProfitLab(labInput), [labInput])

  function handleSelectVerdict(dossierId: string, choice: VerdictOption) {
    const target = DOSSIERS.find((d) => d.id === dossierId)
    setVerdicts((prev) => {
      const next = { ...prev, [dossierId]: choice }
      const correctNow = DOSSIERS.filter((d) => next[d.id] === d.expectedVerdict).length
      if (target) {
        if (choice === target.expectedVerdict) {
          setStageAFeedback(
            `✅ ${target.name}: ถูกต้อง! ${target.explanation} (ผ่าน ${correctNow}/4 โปรเจกต์)`
          )
        } else {
          setStageAFeedback(
            `⚠️ ${target.name}: ยังไม่ใช่ — ดูเกณฑ์ 4 ข้อด้านบน (Repeat >= 3x · ROI · SOP · HITL) อีกครั้ง`
          )
        }
      }
      return next
    })
  }

  function updateLabField(field: keyof ProfitLabInput, rawVal: number) {
    const safeVal = Number.isFinite(rawVal) ? Math.max(0, rawVal) : 0
    const nextInput = { ...labInput, [field]: safeVal }
    const nextOutput = computeProfitLab(nextInput)
    setLabInput(nextInput)

    if (nextOutput.maskedAdLossAlert) {
      setTriggeredRedAlert(true)
      setLabFeedback(
        `🚨 Watchdog RED ALERT ทำงาน! Paid POAS เหลือ ${nextOutput.paidPoas.toFixed(2)}x (< 1.50x) หรือกำไร/ชิ้น = ${formatBaht(nextOutput.netProfitPerUnit)} บ. แม้ Blended POAS อาจดูสูง ${nextOutput.blendedPoas.toFixed(2)}x จากลูกค้าเก่าก็ตาม — ตอนนี้ลองปรับลดค่าแอด/ชิ้นลงเพื่อกลับสู่โซนปลอดภัย!`
      )
    } else if (triggeredRedAlert && !nextOutput.maskedAdLossAlert && nextOutput.totalDailyNetProfit > 0) {
      setOptimizedAfterAlert(true)
      setLabFeedback(
        `✅ กลับสู่โซนกำไรปลอดภัยแล้ว! กำไรสุทธิ ${formatBaht(nextOutput.netProfitPerUnit)} บ./ชิ้น · Paid POAS ${nextOutput.paidPoas.toFixed(2)}x · กำไรรวม ${formatBaht(nextOutput.totalDailyNetProfit)} บ./วัน`
      )
    } else {
      setLabFeedback(
        `อัปเดตตัวเลขแล้ว — กำไรสุทธิ ${formatBaht(nextOutput.netProfitPerUnit)} บ./ชิ้น · Paid POAS ${nextOutput.paidPoas.toFixed(2)}x`
      )
    }
  }

  function handleResetBook5Benchmark() {
    const next = { ...DEFAULT_PROFIT_LAB_INPUT }
    setLabInput(next)
    if (triggeredRedAlert) {
      setOptimizedAfterAlert(true)
      setLabFeedback(
        '✅ รีเซ็ตกลับสู่ค่ามาตรฐาน Book 5 (399 บ.) แล้ว — กำไรสุทธิ 99 บ./ชิ้น · Paid POAS 1.83x · 154,800 บ./เดือน'
      )
    } else {
      setLabFeedback('รีเซ็ตค่ามาตรฐาน Book 5 (399 = 140 + 40 + 120 + 99) เรียบร้อย')
    }
  }

  function handleSimulateMaskedLoss() {
    updateLabField('adCostCapPerUnit', 165)
  }

  function handleFinishGame() {
    const scoreA = Math.round((stageACorrectCount / DOSSIERS.length) * 50)
    const scoreB =
      (triggeredRedAlert ? 25 : 0) +
      (optimizedAfterAlert && !labOutput.maskedAdLossAlert && labOutput.totalDailyNetProfit > 0 ? 25 : 0)
    const totalScore = Math.min(100, scoreA + scoreB)
    const passed = stageAPassed && triggeredRedAlert && optimizedAfterAlert && !labOutput.maskedAdLossAlert
    setCompletedMission(passed)
    if (passed) {
      setLabFeedback('🎉 ผ่านครบทั้ง Stage A (Graduation Judge) และ Stage B (Watchdog Challenge) ได้รับ 100/100!')
    } else {
      setLabFeedback(
        `บันทึกผล ${totalScore}/100 คะแนน — หากยังไม่ครบ 100 ให้ตรวจ Stage A (4/4) และทดสอบ Trigger Red Alert แล้วปรับกลับให้กำไรปลอดภัยใน Stage B`
      )
    }
    onComplete(totalScore, passed)
  }

  function handleResetAll() {
    setActiveStage('A')
    setVerdicts({
      'dossier-ads-watchdog': null,
      'dossier-first-live': null,
      'dossier-seo-pipeline': null,
      'dossier-cold-bot': null,
    })
    setStageAFeedback(
      'รีเซ็ตเกมแล้ว — ตรวจหลักฐาน 4 ข้อของแต่ละโปรเจกต์ แล้วตัดสินว่าจะเลื่อนขั้น เก็บไว้ หรือปิดเข้า Archive'
    )
    setLabInput({ ...DEFAULT_PROFIT_LAB_INPUT })
    setTriggeredRedAlert(false)
    setOptimizedAfterAlert(false)
    setCompletedMission(false)
    setLabFeedback(
      'ภารกิจ Watchdog: (1) ลองเพิ่มค่าแอด/ชิ้นให้ Paid POAS < 1.50x เพื่อดู Red Alert (2) ปรับกลับสู่โซนกำไรปลอดภัย'
    )
  }

  return (
    <div className={`space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${presenterMode ? 'text-base' : 'text-sm'}`}>
      {/* Top Bar */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Gavel className="h-3.5 w-3.5" aria-hidden="true" />
            Game 6 · Graduation Judge & Unit-First Profit Lab
          </span>
          <h3 className="mt-2 text-lg font-bold text-slate-900">
            เลื่อนขั้นโปรเจกต์สู่ 02-Areas และคุมกำไรบาทต่อชิ้นระดับ CEO
          </h3>
        </div>
        <button
          type="button"
          onClick={handleResetAll}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          รีเซ็ตเกม (Reset Demo)
        </button>
      </div>

      {/* Stage Switcher */}
      <div className="grid gap-2 sm:grid-cols-2" role="tablist" aria-label="ขั้นตอนของ Game 6">
        <button
          type="button"
          role="tab"
          aria-selected={activeStage === 'A'}
          onClick={() => setActiveStage('A')}
          className={`flex items-center justify-between rounded-xl border p-3 text-left font-semibold transition-all motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-blue-600 ${
            activeStage === 'A'
              ? 'border-blue-600 bg-blue-50 text-blue-900'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <span>Stage A: Graduation Judge (กติกา 4 ข้อ)</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${
              stageAPassed ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {stageACorrectCount}/4
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeStage === 'B'}
          onClick={() => setActiveStage('B')}
          className={`flex items-center justify-between rounded-xl border p-3 text-left font-semibold transition-all motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-blue-600 ${
            activeStage === 'B'
              ? 'border-blue-600 bg-blue-50 text-blue-900'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <span>Stage B: Unit-First Profit Lab & Watchdog</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${
              triggeredRedAlert && optimizedAfterAlert && !labOutput.maskedAdLossAlert
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-200 text-slate-700'
            }`}
          >
            {(triggeredRedAlert ? 1 : 0) + (optimizedAfterAlert && !labOutput.maskedAdLossAlert ? 1 : 0)}/2
          </span>
        </button>
      </div>

      {/* Stage A: Graduation Judge */}
      {activeStage === 'A' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
            <strong>กติกา 4 ข้อเลื่อนขั้นเป็น Area:</strong> (1) Repeatability &ge; 3x · (2) Proven ROI · (3) Codifiable SOP & Quality Gate · (4) Bounded Risk & HITL
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {DOSSIERS.map((d) => {
              const selected = verdicts[d.id]
              const isCorrect = selected === d.expectedVerdict
              const criteria = [
                d.metrics.repeatability,
                d.metrics.provenRoi,
                d.metrics.sopGate,
                d.metrics.boundedHitl,
              ]

              return (
                <div
                  key={d.id}
                  className={`flex flex-col justify-between rounded-xl border p-4 ${
                    selected
                      ? isCorrect
                        ? 'border-emerald-300 bg-emerald-50/40'
                        : 'border-rose-300 bg-rose-50/40'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-slate-900">{d.name}</h4>
                      {selected && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                            isCorrect ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                          }`}
                        >
                          {isCorrect ? 'ถูกต้อง' : 'ทบทวน'}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{d.summary}</p>

                    <ul className="mt-3 space-y-1.5 text-xs">
                      {criteria.map((c, idx) => (
                        <li
                          key={idx}
                          className={`flex items-center gap-2 rounded-lg px-2.5 py-1 ${
                            c.pass ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'
                          }`}
                        >
                          <span>{c.pass ? '✓' : '✕'}</span>
                          <span>{c.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-slate-200/80 pt-3">
                    <div className="text-[11px] font-bold text-slate-500">คำตัดสินของคุณ:</div>
                    <div className="flex flex-wrap gap-1.5">
                      {VERDICT_CHOICES.map((choice) => {
                        const active = selected === choice
                        return (
                          <button
                            key={choice}
                            type="button"
                            onClick={() => handleSelectVerdict(d.id, choice)}
                            aria-pressed={active}
                            className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                              active
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            {VERDICT_LABELS[choice]}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div
            aria-live="polite"
            className={`rounded-xl border p-3.5 text-xs font-medium ${
              stageAPassed
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            {stageAFeedback}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setActiveStage('B')}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              ไป Stage B: Unit-First Profit Lab
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Stage B: Unit-First & Daily Ops Profit Lab */}
      {activeStage === 'B' && (
        <div className="space-y-5">
          {/* Watchdog Banner */}
          <div
            className={`rounded-xl border p-4 transition-colors motion-reduce:transition-none ${
              labOutput.maskedAdLossAlert
                ? 'border-rose-400 bg-rose-50 text-rose-950'
                : 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {labOutput.maskedAdLossAlert ? (
                  <AlertOctagon className="h-6 w-6 text-rose-600" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="h-6 w-6 text-emerald-600" aria-hidden="true" />
                )}
                <div>
                  <div className="font-bold">
                    {labOutput.maskedAdLossAlert
                      ? 'RED ALERT: ตรวจพบภาวะขาดทุนแฝงจากค่าโฆษณา (Masked Ad Loss)!'
                      : 'Watchdog Status: กำไรต่อชิ้นและ Paid POAS อยู่ในโซนปลอดภัย'}
                  </div>
                  <div className="text-xs opacity-90">
                    {labOutput.maskedAdLossAlert
                      ? `Paid POAS เหลือ ${labOutput.paidPoas.toFixed(2)}x (ต่ำกว่าเกณฑ์ 1.50x) หรือกำไรสุทธิต่อชิ้น <= 0 บ. อย่าหลงตัวเลข Blended POAS (${labOutput.blendedPoas.toFixed(2)}x)!`
                      : `Paid POAS ${labOutput.paidPoas.toFixed(2)}x (>= 1.50x) · กำไรสุทธิ ${formatBaht(labOutput.netProfitPerUnit)} บ./ชิ้น · ปลอดภัย`}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleSimulateMaskedLoss}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 focus-visible:outline-2 focus-visible:outline-rose-600"
                >
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  ทดสอบดันค่าแอด 165 บ./ชิ้น
                </button>
                <button
                  type="button"
                  onClick={handleResetBook5Benchmark}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                  รีเซ็ตค่ามาตรฐาน Book 5 (399 บ.)
                </button>
              </div>
            </div>
          </div>

          {/* Watchdog Challenge Checklist */}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div
              className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold ${
                triggeredRedAlert
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-amber-200 bg-amber-50/70 text-amber-900'
              }`}
            >
              {triggeredRedAlert ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              ) : (
                <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              )}
              <span>ขั้นที่ 1: ทดลองเพิ่มค่าแอดจน Watchdog ร้อง RED ALERT (Paid POAS &lt; 1.50x)</span>
            </div>
            <div
              className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold ${
                optimizedAfterAlert && !labOutput.maskedAdLossAlert
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {optimizedAfterAlert && !labOutput.maskedAdLossAlert ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              ) : (
                <TrendingUp className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              )}
              <span>ขั้นที่ 2: ปรับเพดานค่าแอด/ราคาขายกลับมาที่โซนกำไรปลอดภัย</span>
            </div>
          </div>

          {/* Per-Unit Baht Breakdown Bar */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-bold text-slate-700">
              1) ผ่าเงินในสินค้า 1 ชิ้น (Per-Unit Baht Breakdown)
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-base font-extrabold text-slate-900">
              <span className="rounded-lg bg-white px-2.5 py-1 shadow-xs">
                ขาย {formatBaht(labInput.sellingPrice)} บ.
              </span>
              <span>=</span>
              <span className="rounded-lg bg-slate-200 px-2.5 py-1 text-slate-800">
                ต้นทุน+ส่ง {formatBaht(labInput.cogsAndShipping)} บ.
              </span>
              <span>+</span>
              <span className="rounded-lg bg-slate-200 px-2.5 py-1 text-slate-800">
                Fixed {formatBaht(labInput.fixedCostPerUnit)} บ.
              </span>
              <span>+</span>
              <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-amber-900">
                เพดานแอด {formatBaht(labInput.adCostCapPerUnit)} บ.
              </span>
              <span>+</span>
              <span
                className={`rounded-lg px-2.5 py-1 ${
                  labOutput.netProfitPerUnit > 0
                    ? 'bg-emerald-600 text-white'
                    : 'bg-rose-600 text-white'
                }`}
              >
                กำไรสุทธิ {formatBaht(labOutput.netProfitPerUnit)} บ./ชิ้น
              </span>
            </div>
            <div className="mt-2 text-xs text-slate-600">
              GP ก่อนหักค่าแอด = <strong>{formatBaht(labOutput.gpBeforeAdsPerUnit)} บ./ชิ้น</strong> ·{' '}
              Break-even ROAS <strong>{labOutput.breakEvenRoas.toFixed(2)}x</strong> (= ค่าแอด {formatBaht(labOutput.gpBeforeAdsPerUnit)} บ./ชิ้น เหลือกำไร 0 บ.) ·{' '}
              Target ROAS <strong>{labOutput.targetRoas.toFixed(2)}x</strong> (= ค่าแอด {formatBaht(labInput.adCostCapPerUnit)} บ./ชิ้น เหลือกำไร {formatBaht(labOutput.netProfitPerUnit)} บ./ชิ้น)
            </div>
          </div>

          {/* Sliders + Number Inputs Grid */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
              <h4 className="font-bold text-slate-900">ปรับตัวเลขธุรกิจหน้างาน</h4>
              {(
                [
                  { key: 'sellingPrice', label: 'ราคาขาย/ชิ้น (บ.)', min: 99, max: 1990, step: 10 },
                  { key: 'cogsAndShipping', label: 'ต้นทุนสินค้า + ส่ง/ชิ้น (บ.)', min: 20, max: 800, step: 5 },
                  { key: 'fixedCostPerUnit', label: 'Fixed Cost เฉลี่ย/ชิ้น (บ.)', min: 0, max: 300, step: 5 },
                  { key: 'adCostCapPerUnit', label: 'เพดานค่าแอด/ชิ้น CPA Cap (บ.)', min: 20, max: 400, step: 5 },
                  { key: 'dailyAdBudget', label: 'งบโฆษณา/วัน (บ.)', min: 500, max: 30000, step: 100 },
                  { key: 'repeatOrdersPerDay', label: 'ลูกค้าเก่าซื้อซ้ำฟรี/วัน (ชิ้น)', min: 0, max: 100, step: 1 },
                ] as const
              ).map((cfg) => {
                const value = labInput[cfg.key]
                return (
                  <div key={cfg.key} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <label htmlFor={`lab-${cfg.key}`} className="font-semibold text-slate-700">
                        {cfg.label}
                      </label>
                      <input
                        id={`lab-${cfg.key}-num`}
                        type="number"
                        min={0}
                        value={value}
                        onChange={(e) => updateLabField(cfg.key, Number(e.target.value))}
                        className="w-24 rounded-lg border border-slate-300 px-2 py-1 text-right font-bold text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600"
                      />
                    </div>
                    <input
                      id={`lab-${cfg.key}`}
                      type="range"
                      min={cfg.min}
                      max={cfg.max}
                      step={cfg.step}
                      value={Math.min(cfg.max, Math.max(cfg.min, value))}
                      onChange={(e) => updateLabField(cfg.key, Number(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                  </div>
                )
              })}
            </div>

            {/* Daily Ops Output Metrics */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <div className="text-[11px] font-semibold text-slate-500">Break-even ROAS</div>
                  <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                    <span className="text-xl font-extrabold text-slate-900">
                      {labOutput.breakEvenRoas.toFixed(2)}x
                    </span>
                    <span className="text-[11px] font-medium text-slate-600">
                      (= ค่าแอด {formatBaht(labOutput.gpBeforeAdsPerUnit)} บ./ชิ้น เหลือกำไร 0 บ.)
                    </span>
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <div className="text-[11px] font-semibold text-slate-500">Target ROAS</div>
                  <div className="mt-1 flex flex-wrap items-baseline gap-1.5">
                    <span className="text-xl font-extrabold text-blue-700">
                      {labOutput.targetRoas.toFixed(2)}x
                    </span>
                    <span className="text-[11px] font-medium text-slate-600">
                      (= ค่าแอด {formatBaht(labInput.adCostCapPerUnit)} บ./ชิ้น เหลือกำไร {formatBaht(labOutput.netProfitPerUnit)} บ./ชิ้น)
                    </span>
                  </div>
                </div>
                <div
                  className={`rounded-xl border p-3.5 ${
                    labOutput.paidPoas < 1.5
                      ? 'border-rose-300 bg-rose-50'
                      : 'border-emerald-200 bg-emerald-50/50'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-slate-600">Paid POAS (เฉพาะแอด)</div>
                  <div
                    className={`mt-1 text-xl font-extrabold ${
                      labOutput.paidPoas < 1.5 ? 'text-rose-700' : 'text-emerald-700'
                    }`}
                  >
                    {labOutput.paidPoas.toFixed(2)}x
                  </div>
                  <div className="text-[11px] text-slate-600">
                    ลูกค้าใหม่ {labOutput.paidOrdersPerDay} ชิ้น/วัน (เกณฑ์ &ge; 1.50x)
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <div className="text-[11px] font-semibold text-slate-500">Blended POAS (รวมซื้อซ้ำ)</div>
                  <div className="mt-1 text-xl font-extrabold text-slate-900">
                    {labOutput.blendedPoas.toFixed(2)}x
                  </div>
                  <div className="text-[11px] text-slate-600">
                    รวมซื้อซ้ำฟรี {labInput.repeatOrdersPerDay} ชิ้น/วัน
                  </div>
                </div>
              </div>

              {/* Daily & Monthly Summary */}
              <div className="rounded-xl border border-slate-200 bg-slate-900 p-4 text-white">
                <div className="text-xs font-semibold text-slate-300">
                  2) แผนหน้างานต่อวัน & กำไรสุทธิ 30 วัน
                </div>
                <div className="mt-2 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="text-slate-400">Paid Daily Net Profit</div>
                    <div className="text-base font-bold text-emerald-400">
                      {formatBaht(labOutput.paidNetProfitPerDay)} บ./วัน
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Repeat Profit (ซื้อซ้ำฟรี)</div>
                    <div className="text-base font-bold text-sky-300">
                      {formatBaht(labOutput.repeatProfitPerDay)} บ./วัน
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Total Daily Net Profit</div>
                    <div className="text-lg font-extrabold text-white">
                      {formatBaht(labOutput.totalDailyNetProfit)} บ./วัน
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-400">Monthly Net Profit (30d)</div>
                    <div className="text-lg font-extrabold text-amber-300">
                      {formatBaht(labOutput.monthlyNetProfit30d)} บ./เดือน
                    </div>
                  </div>
                </div>
              </div>

              {/* Crisp 2-3 line Paid POAS vs Blended POAS callout box */}
              <div className="rounded-xl border border-blue-200 bg-blue-50/80 p-3.5 text-xs leading-relaxed text-slate-800">
                <div className="font-bold text-blue-900">
                  Paid POAS vs Blended POAS (ภาษาเจ้าของธุรกิจหน้างาน)
                </div>
                <p className="mt-1">
                  <strong>Paid POAS</strong> คือกำไรขั้นต้นจากออเดอร์ที่ยิงแอดได้จริงเทียบค่าแอดต่อวัน — ใช้สั่งเพิ่ม/ลดงบหน้างานทันที
                  ส่วน <strong>Blended POAS</strong> นับรวมออเดอร์ซื้อซ้ำฟรีจากลูกค้าเก่าเข้ามาด้วย จึงห้ามใช้ตัวเลข Blended มาบังหน้าตอนแอดยิงขาดทุน
                </p>
              </div>
            </div>
          </div>

          <div
            aria-live="polite"
            className={`rounded-xl border p-3.5 text-xs font-medium ${
              completedMission
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : labOutput.maskedAdLossAlert
                  ? 'border-rose-300 bg-rose-50 text-rose-900'
                  : 'border-slate-200 bg-slate-50 text-slate-800'
            }`}
          >
            {labFeedback}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              ต้องผ่าน Stage A (4/4) + ทดสอบ Red Alert และปรับกลับสู่โซนกำไรใน Stage B
            </span>
            <button
              type="button"
              onClick={handleFinishGame}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              สรุปและส่งผลภารกิจ Game 6
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
