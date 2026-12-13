'use client'

import React, { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Clock,
  Database,
  FileSearch,
  Filter,
  HeartPulse,
  MessageSquareCode,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  TerminalSquare,
  Zap,
} from 'lucide-react'
import type { MiniGameProps } from '@/lib/threeBrainAcademyTypes'

/* -------------------------------------------------------------------------- */
/* Part A Data: RAG Detective                                                 */
/* -------------------------------------------------------------------------- */

interface RagFilterKey {
  id: 'para_bucket' | 'brand_or_product' | 'doc_type' | 'date_status' | 'live_metrics_7d'
  label: string
  thaiSubtitle: string
  valueLabel: string
  description: string
  remainingChunks: number
}

const RAG_FILTERS: RagFilterKey[] = [
  {
    id: 'para_bucket',
    label: 'para_bucket',
    thaiSubtitle: 'เลือกกล่อง P.A.R.A.',
    valueLabel: '02-Areas & 03-Resources',
    description: 'คัดเฉพาะคู่มือมาตรฐานและคลังความรู้ ตัดโน้ตดิบ 00-Inbox ที่ยังไม่กลั่นกรองออก',
    remainingChunks: 185,
  },
  {
    id: 'brand_or_product',
    label: 'brand_or_product',
    thaiSubtitle: 'เจาะจงสินค้า',
    valueLabel: 'Flagship-399',
    description: 'เจาะจงเฉพาะสินค้าเรือธง 399 บ. ไม่ปนกับสินค้าทดลองตัวอื่น',
    remainingChunks: 42,
  },
  {
    id: 'doc_type',
    label: 'doc_type',
    thaiSubtitle: 'ประเภทเอกสาร',
    valueLabel: 'policy / post-mortem',
    description: 'ดึงเฉพาะนโยบายราคาและบทสรุปบทเรียนหลังจบโปรเจกต์',
    remainingChunks: 14,
  },
  {
    id: 'date_status',
    label: 'date_status',
    thaiSubtitle: 'เฉพาะข้อมูลปัจจุบัน',
    valueLabel: 'active (ตัด archived ทิ้ง)',
    description: 'ตัดโปรโมชันปี 2567 และ SOP เก่าที่ย้ายเข้า 04-Archives ทิ้ง 100%',
    remainingChunks: 3,
  },
  {
    id: 'live_metrics_7d',
    label: '+ 7-Day Live Metrics',
    thaiSubtitle: 'ตัวเลขจริง 7 วันล่าสุด',
    valueLabel: 'ยอดจริง 7 วันล่าสุด',
    description: 'แนบ Paid POAS 1.83x และยอดขายจริง 30 ออเดอร์ใหม่ + 10 ซื้อซ้ำฟรีต่อวัน',
    remainingChunks: 3,
  },
]

const CLEAN_CHUNKS = [
  {
    id: 'chunk-1',
    source: '02-Areas/ads-watchdog-policy.md',
    meta: 'para_bucket: 02-Areas · Flagship-399 · policy · date_status: active',
    text: 'ราคาขายมาตรฐาน 399 บ. (ต้นทุน+ส่ง 140 บ. + Fixed 40 บ.) เพดานค่าแอดสูงสุด 120 บ./ชิ้น เหลือกำไรสุทธิ 99 บ./ชิ้น · ห้ามลดราคา 50% เด็ดขาด',
  },
  {
    id: 'chunk-2',
    source: '04-Archives/post-mortem-2026-q1.md',
    meta: 'para_bucket: 04-Archives (Post-Mortem) · Flagship-399 · post-mortem · date_status: active',
    text: 'บทเรียนรอบ Q1: การดันเพดานค่าแอดไป 165 บ./ชิ้น ทำให้ Paid POAS ร่วงต่ำกว่า 1.50x แม้ Blended POAS จะยังดูสวยจากลูกค้าเก่าซื้อซ้ำ',
  },
  {
    id: 'chunk-3',
    source: 'live-metrics/last-7-days.json',
    meta: '7-Day Live Metrics · Flagship-399 · active',
    text: 'ค่าเฉลี่ย 7 วันล่าสุด: งบแอด 3,600 บ./วัน · ได้ลูกค้าใหม่ 30 ชิ้น + ซื้อซ้ำฟรี 10 ชิ้น · Paid POAS 1.83x · กำไรสุทธิรวม 5,160 บ./วัน',
  },
]

/* -------------------------------------------------------------------------- */
/* Part B Data: 5 Smoke Tests Debugger                                        */
/* -------------------------------------------------------------------------- */

interface SmokeTestItem {
  id: string
  name: string
  description: string
  initialPass: boolean
  symptom?: string
  repairOptions?: {
    id: string
    promptThai: string
    isCorrect: boolean
    outcome: string
  }[]
}

const SMOKE_TESTS: SmokeTestItem[] = [
  {
    id: 'smoke-1',
    name: '1. Voice Auto-Triage',
    description: 'บันทึกเสียง/ข้อความเข้า 00-Inbox แล้วแยกเข้า P.A.R.A. ถูกกล่องโดยข้อมูลไม่หาย',
    initialPass: true,
  },
  {
    id: 'smoke-2',
    name: '2. 20/80 Focus Split',
    description: 'แยกงาน 20% Human Edge ออกจากงาน ⚡ 80% ที่ส่งต่อให้ AI ทำร่าง',
    initialPass: false,
    symptom:
      'อาการที่พบ: เมื่อกดส่งงาน ⚡ 80% ให้ AI ผลิตบทความ ระบบยิงเผยแพร่ทันทีโดยไม่เว้นช่อง [Human Edge 20%] และไม่ค้างรอตรวจ',
    repairOptions: [
      {
        id: 'rep-2-overwrite',
        promptThai: 'ลบไฟล์ brain_studio_state.json เดิมทิ้งทั้งหมด แล้วเขียนสคริปต์โพสต์อัตโนมัติ 100%',
        isCorrect: false,
        outcome: 'อันตราย! ผิดกฎห้ามเขียนทับฐานข้อมูลจริง และทำลายด่าน 20% Human Edge',
      },
      {
        id: 'rep-2-vague',
        promptThai: 'ช่วยแก้โค้ดให้ดีขึ้นหน่อย รู้สึกว่ามันทำงานเร็วไป',
        isCorrect: false,
        outcome: 'คำสั่งคลุมเครือเกินไป ไม่มี Symptom และกติกาที่ต้องการ ทำให้ AI เดาผิดจุด',
      },
      {
        id: 'rep-2-exact',
        promptThai:
          'อาการ: งาน ⚡ 80% ถูกส่งออกทันทีโดยไม่รอคน · กฎที่ต้องการ: ห้ามเขียนทับไฟล์ JSON จริง ให้แทรกแท็ก [Human Edge 20%] และค้างสถานะ pending_approval ก่อนเผยแพร่เสมอ (ขอ Planning Mode + Visual Diff ก่อนแก้)',
        isCorrect: true,
        outcome: 'ตรงจุดและปลอดภัย! Sidebar Chat เพิ่ม Gate ค้าง pending_approval โดยไม่แตะข้อมูลจริงของลูกค้า',
      },
    ],
  },
  {
    id: 'smoke-3',
    name: '3. Promote under AGENTS.md',
    description: 'กด Promote เข้าสมอง 2 โดยเคารพกฎแบรนด์ เสวิญ / อาจารย์โอ๋ และไม่เขียนทับข้อมูลเดิม',
    initialPass: true,
  },
  {
    id: 'smoke-4',
    name: '4. RAG Metadata Filter',
    description: 'ดึงคลังความจำโดยกรอง date_status: active ตัดเอกสาร archived ออกก่อน AI คิดคำตอบ',
    initialPass: false,
    symptom:
      'อาการที่พบ: แชท CEO ยังดึงโปรโมชันเก่าปี 2567 ที่ย้ายเข้า 04-Archives มาตอบปนกับราคาปัจจุบัน',
    repairOptions: [
      {
        id: 'rep-4-dump',
        promptThai: 'เพิ่ม slice(0, 3500) เป็น slice(0, 50000) แล้วยัดโน้ตทั้งหมดลงไปเลย',
        isCorrect: false,
        outcome: 'ยิ่งเพิ่มขนาด Context Dump ยิ่งเกิด Context Rot และเปลือง Token มหาศาล!',
      },
      {
        id: 'rep-4-exact',
        promptThai:
          'อาการ: แชท CEO ตอบโปรโมชันเก่าจาก 04-Archives · กฎที่ต้องการ: ในตัวค้นหา RAG ให้กรอง Metadata 4 ช่องโดยบังคับ date_status === "active" (ยกเว้นเอกสาร doc_type: "post-mortem") ก่อน Vector Search และตรวจ Visual Diff ก่อนกด Accept',
        isCorrect: true,
        outcome: 'แก้ไขสำเร็จ! ระบบกรอง date_status: active ก่อนค้นหา ตัดเอกสารหมดอายุออก 100%',
      },
      {
        id: 'rep-4-delete',
        promptThai: 'ลบไฟล์ใน 04-Archives ทิ้งทั้งหมดเพื่อไม่ให้ค้นเจอ',
        isCorrect: false,
        outcome: 'ไม่ควรลบคลัง 04-Archives เพราะต้องเก็บ Post-Mortem และประวัติอ้างอิงไว้!',
      },
    ],
  },
  {
    id: 'smoke-5',
    name: '5. Reverse Bridge pending_approval',
    description: 'ส่งสรุปจากสมองที่ 3 ย้อนกลับมาค้างรอ CEO กดอนุมัติก่อนปรับงบโฆษณาจริง',
    initialPass: true,
  },
]

/* -------------------------------------------------------------------------- */
/* Part C Data: CEO 10-Min Boss Run & Sunday Review                           */
/* -------------------------------------------------------------------------- */

interface BossPhase {
  id: 'morning' | 'midday' | 'afternoon' | 'sunday'
  timeLabel: string
  title: string
  duration: string
  scenario: string
  options: {
    id: string
    label: string
    isOptimal: boolean
    feedback: string
  }[]
}

const BOSS_PHASES: BossPhase[] = [
  {
    id: 'morning',
    timeLabel: '07:05 น.',
    title: 'Phase 1 · Morning Brief & Life Pulse',
    duration: '3 นาที',
    scenario:
      'จิบกาแฟตอนเช้า: Morning Brief รายงานกำไรสุทธิรวม 5,160 บ./วัน (Paid POAS 1.83x) และ Life Pulse อยู่ที่ เงิน 8/10 · เวลา 8/10 · สุขภาพ 7/10 คุณจะเริ่มวันอย่างไร?',
    options: [
      {
        id: 'm-panic',
        label: 'เปิดแชท 20 แท็บไปเช็กคอมเมนต์และแก้โค้ดเองตั้งแต่เช้า',
        isOptimal: false,
        feedback: '❌ หลุดจากโหมด CEO 10 นาที! จะเสียเวลาและพลังสมองตั้งแต่ 7 โมงเช้า',
      },
      {
        id: 'm-ceo',
        label: 'อ่าน Brief 3 นาที เลือก 1 จุดโฟกัสวันนี้ แล้วออกไปเดินรับแดด/ออกกำลังกายตามเป้าสุขภาพ',
        isOptimal: true,
        feedback: '✅ ยอดเยี่ยม! ใช้ระบบสมอง 3 ชั้นทำงานแทน แล้วรักษามั่งคั่งครบ เงิน-เวลา-สุขภาพ',
      },
    ],
  },
  {
    id: 'midday',
    timeLabel: '12:30 น.',
    title: 'Phase 2 · Midday Inbox & pending_approval',
    duration: '2 นาที',
    scenario:
      'พักเที่ยง: มีการ์ด Reverse Bridge รออยู่ 2 ใบ (1) Watchdog ขอคงเพดานแอด 120 บ./ชิ้น (2) บทความ AI ที่ยังไม่มีเรื่องเล่า 20% ของอาจารย์โอ๋ คุณจะจัดการอย่างไร?',
    options: [
      {
        id: 'd-approve-all',
        label: 'กดอนุมัติรวดทั้ง 2 ใบจะได้เสร็จเร็วๆ',
        isOptimal: false,
        feedback: '⚠️ อันตราย! ปล่อยบทความที่ขาด 20% Human Edge ออกไปจะเหมือนกลิ่น AI ทั่วไป',
      },
      {
        id: 'd-hitl',
        label: 'อนุมัติการ์ด Watchdog (เลขผ่านเกณฑ์) และตีกลับบทความให้รอเติมเรื่องเล่า 20% ก่อน',
        isOptimal: true,
        feedback: '✅ ตัดสินใจคมใน 2 นาที! คุมทั้งกำไรและมาตรฐานแบรนด์ เสวิญ 100%',
      },
    ],
  },
  {
    id: 'afternoon',
    timeLabel: '16:30 น.',
    title: 'Phase 3 · Afternoon Focus ⚡ 80% Delegation',
    duration: '5 นาที',
    scenario:
      'บ่ายสี่โมงครึ่ง: มีไอเดียคอร์สสั้นเรื่อง "คุม Paid POAS ไม่ให้แอดกินกำไร" คุณจะทำส่วนไหนเอง และโยนส่วนไหนให้ AI?',
    options: [
      {
        id: 'a-manual',
        label: 'นั่งจัดสไลด์ เขียนหน้าขาย และเขียนบทความ SEO เองทั้งหมดจนถึงสี่ทุ่ม',
        isOptimal: false,
        feedback: '❌ คุณกำลังแย่งงาน 80% ของ AI Factory กลับมาทำเองจนหมดเวลาส่วนตัว',
      },
      {
        id: 'a-delegate',
        label: 'อัดเสียงเล่าเคสจริง 20% (3 นาที) แล้วกด ⚡ Delegate ส่งเข้าสายพาน 3 เอเจนต์ผลิต 80%',
        isOptimal: true,
        feedback: '✅ ปิดจ๊อบรายวันครบ 10 นาที! โรงงานสมอง 2 รับงานไปปั้นต่อให้พร้อมตรวจพรุ่งนี้',
      },
    ],
  },
  {
    id: 'sunday',
    timeLabel: 'วันอาทิตย์',
    title: 'Phase 4 · Sunday 30m Review & Post-Mortem → RAG',
    duration: '30 นาที',
    scenario:
      'วันอาทิตย์ 30 นาที: โปรเจกต์ "แคมเปญเปิดตัว Ebook 399 รอบแรก" จบลงแล้วด้วยกำไร 154,800 บ./เดือน คุณจะปิดโปรเจกต์นี้อย่างไร?',
    options: [
      {
        id: 's-leave',
        label: 'ปล่อยทิ้งค้างไว้ใน 01-Projects ปนกับงานใหม่สัปดาห์หน้า',
        isOptimal: false,
        feedback: '⚠️ 01-Projects จะรกและเกิด Context Rot ในคลังความจำเดือนถัดไป',
      },
      {
        id: 's-archive-rag',
        label: 'ย้ายเข้า 04-Archives พร้อมเขียน Post-Mortem 5 บรรทัดติดป้าย active ป้อนเข้า RAG',
        isOptimal: true,
        feedback: '🎉 ปิดสัปดาห์สมบูรณ์แบบ! บทเรียนรอบนี้ถูกเก็บเป็นภูมิปัญญาถาวรในคลัง RAG แล้ว',
      },
    ],
  },
]

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export default function Game8RagAndBossRun({
  part = 'A',
  presenterMode = false,
  onComplete,
}: MiniGameProps) {
  const mode: 'A' | 'B' | 'C' = part === 'B' ? 'B' : part === 'C' ? 'C' : 'A'

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      {mode === 'A' && <PartARagDetective presenterMode={presenterMode} onComplete={onComplete} />}
      {mode === 'B' && (
        <PartBSmokeTestsDebugger presenterMode={presenterMode} onComplete={onComplete} />
      )}
      {mode === 'C' && <PartCCeoBossRun presenterMode={presenterMode} onComplete={onComplete} />}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Part A: RAG Detective                                                      */
/* -------------------------------------------------------------------------- */

function PartARagDetective({
  presenterMode,
  onComplete,
}: {
  presenterMode: boolean
  onComplete: (score: number, passed: boolean) => void
}) {
  const [enabledFilters, setEnabledFilters] = useState<Record<string, boolean>>({
    para_bucket: false,
    brand_or_product: false,
    doc_type: false,
    date_status: false,
    live_metrics_7d: false,
  })
  const [verified, setVerified] = useState<boolean>(false)
  const [feedback, setFeedback] = useState<string>(
    'เปิด Metadata Filters ทั้ง 4 ช่อง + 7-Day Live Metrics ฝั่งขวา เพื่อสกัด 3 Chunks ที่สะอาดแล้วกดยืนยันคำตอบ CEO'
  )

  const enabledCount = useMemo(
    () => RAG_FILTERS.filter((f) => Boolean(enabledFilters[f.id])).length,
    [enabledFilters]
  )
  const allReady = enabledCount === RAG_FILTERS.length

  const candidateCount = useMemo(() => {
    if (enabledFilters.date_status) return 3
    if (enabledFilters.doc_type) return 14
    if (enabledFilters.brand_or_product) return 42
    if (enabledFilters.para_bucket) return 185
    return 500
  }, [enabledFilters])

  function toggleFilter(id: string) {
    setVerified(false)
    setEnabledFilters((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      const count = RAG_FILTERS.filter((f) => Boolean(next[f.id])).length
      if (count === RAG_FILTERS.length) {
        setFeedback(
          '✅ กรองครบทั้ง 4 Metadata + 7-Day Live Metrics แล้ว! ได้ 3 Chunks สะอาด 100% — กดปุ่ม "ยืนยันคำตอบ CEO ที่ถูกต้อง" ด้านล่าง'
        )
      } else {
        setFeedback(`เปิดตัวกรองแล้ว ${count}/5 ตัว — เปิดให้ครบเพื่อตัดเอกสารเก่าออกจาก RAG`)
      }
      return next
    })
  }

  function handleVerifyAnswer() {
    if (!allReady) {
      setFeedback('กรุณาเปิด Metadata Filters 4 ช่อง + 7-Day Live Metrics ให้ครบก่อนยืนยันคำตอบ')
      return
    }
    setVerified(true)
    setFeedback(
      '🎉 Retrieval Before Reasoning สำเร็จ! AI ตอบ CEO ด้วยตัวเลขจริง 399 บ. (เพดานแอด 120 บ. · Paid POAS 1.83x) ปราศจากอาการหลอน 100/100'
    )
    onComplete(100, true)
  }

  function handleReset() {
    setEnabledFilters({
      para_bucket: false,
      brand_or_product: false,
      doc_type: false,
      date_status: false,
      live_metrics_7d: false,
    })
    setVerified(false)
    setFeedback('รีเซ็ตเกม RAG Detective แล้ว — ลองเปิดตัวกรอง 4 Metadata + ตัวเลข 7 วันใหม่')
  }

  return (
    <div className={`space-y-5 ${presenterMode ? 'text-base' : 'text-sm'}`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
            Game 8A · RAG Detective
          </span>
          <h3 className="mt-2 text-lg font-bold text-slate-900">
            จับผิด Context Rot: Naive 500-Note Dump vs 4 Metadata Filters
          </h3>
          <p className="mt-0.5 text-slate-600">
            คำถาม CEO: &ldquo;โปรโมชันและเพดานค่าแอดล่าสุดของสินค้าเรือธง 399 บ. คือเท่าไร?&rdquo;
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          รีเซ็ตเกม (Reset Demo)
        </button>
      </div>

      {/* Side-by-Side Comparison */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Left: Naive 500-Note Dump */}
        <div className="flex flex-col justify-between rounded-xl border border-rose-200 bg-rose-50/40 p-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-rose-900">
                <AlertTriangle className="h-4 w-4 text-rose-600" aria-hidden="true" />
                แบบเก่า: Naive 500-Note Dump
              </span>
              <span className="rounded bg-rose-100 px-2 py-0.5 font-mono text-[11px] font-bold text-rose-800">
                slice(0, 3500)
              </span>
            </div>

            <div className="rounded-lg border border-rose-200 bg-white p-3 font-mono text-[11px] leading-relaxed text-slate-600">
              <div className="text-rose-700 font-bold">[500 โน้ตต่อกันมั่ว + โดนตัดหางที่ตัวอักษร 3,500]</div>
              <div className="mt-1">
                ...# โน้ตปี 2567 (archived): โปรโมชันเก่าลด 50% ส่งฟรีทุกออเดอร์...
              </div>
              <div>
                ...# SOP เก่า: ตั้งเพดานค่าแอด 180 บ./ชิ้น...
              </div>
              <div className="text-slate-400">
                ...[ตัวเลขใหม่ปี 2026 และ Policy 399 บ. ถูกตัดทิ้งหลัง index 3,500]...
              </div>
            </div>

            <div className="rounded-lg border border-rose-300 bg-rose-100/70 p-3 text-xs text-rose-950">
              <div className="font-bold">คำตอบหลอนของ AI (Hallucination):</div>
              <p className="mt-1">
                &ldquo;โปรโมชันปัจจุบันคือลด 50% ส่งฟรี และตั้งค่าแอดได้ถึง 180 บ./ชิ้นครับ!&rdquo;
                (ตอบมั่นใจแต่ผิดหมด เพราะหยิบไฟล์หมดอายุใน 04-Archives มาตอบ!)
              </p>
            </div>
          </div>
        </div>

        {/* Right: Clean RAG with 4 Metadata Filters + 7-Day Metrics */}
        <div className="flex flex-col justify-between rounded-xl border border-emerald-200 bg-emerald-50/30 p-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-emerald-950">
                <Database className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                แบบใหม่: Clean RAG + 4 Metadata Filters
              </span>
              <span className="rounded bg-white px-2 py-0.5 text-xs font-bold text-slate-800 shadow-xs">
                พบ {candidateCount} Chunks
              </span>
            </div>

            <div className="space-y-2">
              {RAG_FILTERS.map((flt) => {
                const active = Boolean(enabledFilters[flt.id])
                return (
                  <button
                    key={flt.id}
                    type="button"
                    role="switch"
                    aria-checked={active}
                    onClick={() => toggleFilter(flt.id)}
                    className={`flex w-full items-start justify-between gap-3 rounded-lg border p-2.5 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                      active
                        ? 'border-emerald-400 bg-white text-slate-900 shadow-xs'
                        : 'border-slate-200 bg-white/80 text-slate-600 hover:bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 font-bold">
                        <Filter className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
                        <span className="font-mono">{flt.label}</span>
                        <span className="font-semibold text-slate-600">· {flt.thaiSubtitle}</span>
                        <span className="text-blue-700">= {flt.valueLabel}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">{flt.description}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        active ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {active ? 'ON' : 'OFF'}
                    </span>
                  </button>
                )
              })}
            </div>

            {allReady && (
              <div className="space-y-2 rounded-lg border border-emerald-300 bg-white p-3">
                <div className="text-xs font-bold text-emerald-800">
                  ✅ 3 Clean Chunks ที่ระบบดึงมาเป็นหลักฐาน:
                </div>
                {CLEAN_CHUNKS.map((c) => (
                  <div key={c.id} className="rounded border border-slate-200 bg-slate-50 p-2 text-[11px]">
                    <div className="font-mono font-bold text-blue-700">{c.source}</div>
                    <div className="text-[10px] text-slate-500">{c.meta}</div>
                    <div className="mt-0.5 text-slate-800">{c.text}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div
        aria-live="polite"
        className={`rounded-xl border p-3.5 text-xs font-medium ${
          verified
            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
            : 'border-slate-200 bg-slate-50 text-slate-800'
        }`}
      >
        {feedback}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleVerifyAnswer}
          disabled={!allReady}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          ยืนยันคำตอบ CEO ที่ถูกต้อง (Verify CEO Answer)
        </button>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Part B: 5 Smoke Tests Debugger                                             */
/* -------------------------------------------------------------------------- */

function PartBSmokeTestsDebugger({
  presenterMode,
  onComplete,
}: {
  presenterMode: boolean
  onComplete: (score: number, passed: boolean) => void
}) {
  const [fixedTests, setFixedTests] = useState<Record<string, boolean>>({
    'smoke-2': false,
    'smoke-4': false,
  })
  const [activeBugId, setActiveBugId] = useState<string>('smoke-2')
  const [selectedPromptByBug, setSelectedPromptByBug] = useState<Record<string, string>>({})
  const [feedback, setFeedback] = useState<string>(
    'พบ Smoke Test สีแดง 2 ด่าน! คลิกด่านที่แดง แล้วเลือกคำสั่งซ่อมภาษาไทยส่งเข้า Sidebar Chat'
  )

  const greenCount = useMemo(
    () =>
      SMOKE_TESTS.filter((t) => t.initialPass || Boolean(fixedTests[t.id])).length,
    [fixedTests]
  )
  const allGreen = greenCount === SMOKE_TESTS.length

  const activeBug = useMemo(
    () => SMOKE_TESTS.find((t) => t.id === activeBugId && !t.initialPass) ?? SMOKE_TESTS[1],
    [activeBugId]
  )

  function handleApplyRepair(bugId: string, optionId: string) {
    const bug = SMOKE_TESTS.find((t) => t.id === bugId)
    const opt = bug?.repairOptions?.find((o) => o.id === optionId)
    if (!bug || !opt) return

    setSelectedPromptByBug((prev) => ({ ...prev, [bugId]: optionId }))
    if (opt.isCorrect) {
      setFixedTests((prev) => {
        const next = { ...prev, [bugId]: true }
        const nowGreen = SMOKE_TESTS.filter((t) => t.initialPass || Boolean(next[t.id])).length
        if (nowGreen === SMOKE_TESTS.length) {
          setFeedback('🎉 ผ่านครบ 5/5 Smoke Tests แล้ว! ระบบสมอง 3 ชั้นพร้อมใช้งานจริงอย่างปลอดภัย 100/100')
          onComplete(100, true)
        } else {
          setFeedback(`✅ ${bug.name}: ${opt.outcome} (ผ่าน ${nowGreen}/5 ด่าน — ไปแก้ด่านแดงถัดไป)`)
        }
        return next
      })
    } else {
      setFeedback(`❌ ${opt.outcome}`)
    }
  }

  function handleReset() {
    setFixedTests({ 'smoke-2': false, 'smoke-4': false })
    setActiveBugId('smoke-2')
    setSelectedPromptByBug({})
    setFeedback('รีเซ็ต 5 Smoke Tests แล้ว — เลือกด่านที่แดงเพื่อส่งคำสั่งซ่อมเข้า Sidebar Chat')
  }

  return (
    <div className={`space-y-5 ${presenterMode ? 'text-base' : 'text-sm'}`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-800">
            <TerminalSquare className="h-3.5 w-3.5" aria-hidden="true" />
            Game 8B · 5 Smoke Tests Debugger
          </span>
          <h3 className="mt-2 text-lg font-bold text-slate-900">
            ตรวจรับระบบ 5 Smoke Tests ด้วย Vibe Coding ภาษาไทย (ไม่ต้องแก้โค้ดเอง)
          </h3>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          รีเซ็ตเกม (Reset Demo)
        </button>
      </div>

      {/* 5 Smoke Tests List */}
      <div className="grid gap-2.5 sm:grid-cols-5">
        {SMOKE_TESTS.map((test) => {
          const isPass = test.initialPass || Boolean(fixedTests[test.id])
          const isSelected = activeBugId === test.id
          return (
            <button
              key={test.id}
              type="button"
              disabled={test.initialPass}
              onClick={() => setActiveBugId(test.id)}
              className={`flex flex-col justify-between rounded-xl border p-3 text-left transition-all motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-blue-600 ${
                isPass
                  ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                  : isSelected
                    ? 'border-rose-500 bg-rose-50 ring-2 ring-rose-500/20 text-rose-950'
                    : 'border-rose-300 bg-rose-50/60 text-rose-950 hover:bg-rose-100/60'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold text-white ${
                    isPass ? 'bg-emerald-600' : 'bg-rose-600'
                  }`}
                >
                  {isPass ? 'PASS' : 'FAIL'}
                </span>
                {isPass && <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
              </div>
              <div className="mt-2 font-bold text-xs">{test.name}</div>
              <p className="mt-1 text-[11px] opacity-80">{test.description}</p>
            </button>
          )
        })}
      </div>

      {/* Sidebar Chat Repair Box */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <MessageSquareCode className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <span>Sidebar Chat (Planning Mode) · กำลังซ่อม: {activeBug.name}</span>
          </div>
          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-700 border border-slate-200">
            ผ่านแล้ว {greenCount}/5 ด่าน
          </span>
        </div>

        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
          {activeBug.symptom}
        </div>

        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-700">
            เลือกคำสั่งภาษาไทย (Symptom + กฎที่ต้องการ) เพื่อส่งให้ Antigravity แก้ไข:
          </div>
          {activeBug.repairOptions?.map((opt) => {
            const chosen = selectedPromptByBug[activeBug.id] === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleApplyRepair(activeBug.id, opt.id)}
                aria-pressed={chosen}
                className={`w-full rounded-xl border p-3 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  chosen && opt.isCorrect
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-950 font-semibold'
                    : chosen && !opt.isCorrect
                      ? 'border-rose-400 bg-rose-50 text-rose-950'
                      : 'border-slate-300 bg-white text-slate-800 hover:bg-blue-50/40 hover:border-blue-400'
                }`}
              >
                &ldquo;{opt.promptThai}&rdquo;
              </button>
            )
          })}
        </div>
      </div>

      <div
        aria-live="polite"
        className={`rounded-xl border p-3.5 text-xs font-medium ${
          allGreen
            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
            : 'border-slate-200 bg-slate-50 text-slate-800'
        }`}
      >
        {feedback}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Part C: CEO 10-Min Boss Run & Sunday Review                                */
/* -------------------------------------------------------------------------- */

function PartCCeoBossRun({
  presenterMode,
  onComplete,
}: {
  presenterMode: boolean
  onComplete: (score: number, passed: boolean) => void
}) {
  const [phaseIdx, setPhaseIdx] = useState<number>(0)
  const [chosenAnswers, setChosenAnswers] = useState<Record<string, string>>({})
  const [feedback, setFeedback] = useState<string>(
    'เริ่มเดินเครื่องรูทีน CEO 10 นาที/วัน (3 + 2 + 5) และปิดสัปดาห์ในวันอาทิตย์ 30 นาที'
  )

  const completedPhases = useMemo(
    () =>
      BOSS_PHASES.filter((p) => {
        const chosenId = chosenAnswers[p.id]
        return p.options.some((o) => o.id === chosenId && o.isOptimal)
      }).length,
    [chosenAnswers]
  )

  const allDone = completedPhases === BOSS_PHASES.length
  const currentPhase = BOSS_PHASES[phaseIdx]

  function handleChooseOption(phase: BossPhase, optionId: string) {
    const opt = phase.options.find((o) => o.id === optionId)
    if (!opt) return
    setChosenAnswers((prev) => {
      const next = { ...prev, [phase.id]: optionId }
      setFeedback(opt.feedback)
      const optimalCount = BOSS_PHASES.filter((p) =>
        p.options.some((o) => o.id === next[p.id] && o.isOptimal)
      ).length
      if (optimalCount === BOSS_PHASES.length) {
        setFeedback(
          '🏆 ครบวงจร OnePersonCEO! คุณปิด 10 นาทีรายวัน + วันอาทิตย์ 30 นาทีพร้อม Post-Mortem ป้อน RAG ได้ครบความมั่งคั่ง เงิน-เวลา-สุขภาพ 100/100'
        )
        onComplete(100, true)
      }
      return next
    })
  }

  function handleReset() {
    setPhaseIdx(0)
    setChosenAnswers({})
    setFeedback('รีเซ็ต Boss Run แล้ว — เริ่มจาก Phase 1: 07:05 น. Morning Brief (3 นาที)')
  }

  return (
    <div className={`space-y-5 ${presenterMode ? 'text-base' : 'text-sm'}`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            Game 8C · CEO 10-Min Boss Run & Sunday Review
          </span>
          <h3 className="mt-2 text-lg font-bold text-slate-900">
            จังหวะบริหาร CEO: รายวัน 10 นาที (3-2-5) + วันอาทิตย์ 30 นาที
          </h3>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          รีเซ็ตเกม (Reset Demo)
        </button>
      </div>

      {/* 4-Phase Timeline Tabs */}
      <div className="grid gap-2 sm:grid-cols-4" role="tablist" aria-label="4 ช่วงเวลาของ CEO">
        {BOSS_PHASES.map((phase, idx) => {
          const isCurrent = phaseIdx === idx
          const isSolved = phase.options.some(
            (o) => o.id === chosenAnswers[phase.id] && o.isOptimal
          )
          const Icon =
            phase.id === 'morning'
              ? Sun
              : phase.id === 'midday'
                ? ShieldCheck
                : phase.id === 'afternoon'
                  ? Zap
                  : Archive

          return (
            <button
              key={phase.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => setPhaseIdx(idx)}
              className={`rounded-xl border p-3 text-left transition-all motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-blue-600 ${
                isCurrent
                  ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-600/15'
                  : isSolved
                    ? 'border-emerald-300 bg-emerald-50/60'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-700">
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {phase.timeLabel}
                </span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                  {phase.duration}
                </span>
              </div>
              <div className="mt-1 text-xs font-bold text-slate-900">{phase.title}</div>
              <div className="mt-1 text-[11px] font-semibold">
                {isSolved ? '✅ ผ่านแล้ว' : '⏳ รอตัดสินใจ'}
              </div>
            </button>
          )
        })}
      </div>

      {/* Active Phase Card */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-bold text-slate-900">
            {currentPhase.timeLabel} · {currentPhase.title} ({currentPhase.duration})
          </div>
          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-700 border border-slate-200">
            สำเร็จ {completedPhases}/4 ช่วง
          </span>
        </div>

        <p className="rounded-lg border border-slate-200 bg-white p-3.5 text-sm text-slate-800">
          {currentPhase.scenario}
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          {currentPhase.options.map((opt) => {
            const chosen = chosenAnswers[currentPhase.id] === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleChooseOption(currentPhase, opt.id)}
                aria-pressed={chosen}
                className={`rounded-xl border p-3.5 text-left text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  chosen && opt.isOptimal
                    ? 'border-emerald-400 bg-emerald-50 text-emerald-950'
                    : chosen && !opt.isOptimal
                      ? 'border-rose-400 bg-rose-50 text-rose-950'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50/40'
                }`}
              >
                {opt.label}
              </button>
            )
          })}
        </div>

        <div className="flex justify-between pt-1">
          <button
            type="button"
            disabled={phaseIdx === 0}
            onClick={() => setPhaseIdx((i) => Math.max(0, i - 1))}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40"
          >
            ← ช่วงก่อนหน้า
          </button>
          <button
            type="button"
            disabled={phaseIdx === BOSS_PHASES.length - 1}
            onClick={() => setPhaseIdx((i) => Math.min(BOSS_PHASES.length - 1, i + 1))}
            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
          >
            <Play className="h-3 w-3" aria-hidden="true" />
            ช่วงถัดไป →
          </button>
        </div>
      </div>

      {/* Wealth 3 Pillars Scorecard when finished */}
      {allDone && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4">
          <div className="flex items-center gap-2 font-bold text-emerald-950">
            <Sparkles className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <span>OnePersonCEO Wealth Scorecard · เงิน · เวลา · สุขภาพ</span>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded-lg bg-white p-3 border border-emerald-200">
              <div className="font-bold text-slate-900">💰 เงิน (Money)</div>
              <p className="mt-1 text-slate-600">กำไร 5,160 บ./วัน (154,800 บ./เดือน) พร้อม Watchdog คุม Paid POAS</p>
            </div>
            <div className="rounded-lg bg-white p-3 border border-emerald-200">
              <div className="font-bold text-slate-900">⏳ เวลา (Time)</div>
              <p className="mt-1 text-slate-600">บริหาร 10 นาที/วัน + 30 นาทีวันอาทิตย์ ไม่ต้องเฝ้า 20 แท็บ</p>
            </div>
            <div className="rounded-lg bg-white p-3 border border-emerald-200">
              <div className="flex items-center gap-1 font-bold text-slate-900">
                <HeartPulse className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                สุขภาพ (Health)
              </div>
              <p className="mt-1 text-slate-600">ย้ายงานจบเข้า 04-Archives + Post-Mortem เข้า RAG สมองสงบตลอดสัปดาห์</p>
            </div>
          </div>
        </div>
      )}

      <div
        aria-live="polite"
        className={`rounded-xl border p-3.5 text-xs font-medium ${
          allDone
            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
            : 'border-slate-200 bg-slate-50 text-slate-800'
        }`}
      >
        {feedback}
      </div>
    </div>
  )
}
