'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  Archive,
  BookOpen,
  CheckCircle2,
  Flame,
  FolderKanban,
  Inbox,
  Layers,
  RotateCcw,
  Timer,
  Wind,
} from 'lucide-react'
import type { MiniGameProps } from '@/lib/threeBrainAcademyTypes'

type ParaBucket = '00-Inbox' | '01-Projects' | '02-Areas' | '03-Resources' | '04-Archives'

interface BulletLegend {
  symbol: '•' | '⚡' | '!' | '-' | 'o' | '?'
  meaning: string
  badgeClass: string
}

const BULLET_LEGEND: BulletLegend[] = [
  { symbol: '•', meaning: 'ทำเอง 20% (CEO Task)', badgeClass: 'bg-slate-100 text-slate-800 border-slate-300' },
  { symbol: '⚡', meaning: 'โยน AI ทำ (Delegate AI)', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' },
  { symbol: '!', meaning: 'ไอเดีย / Spark', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  { symbol: '-', meaning: 'บันทึกอ้างอิง', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { symbol: 'o', meaning: 'นัด / เส้นตาย', badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { symbol: '?', meaning: 'ชั่งใจ W-T-H (Decision Filter)', badgeClass: 'bg-purple-50 text-purple-700 border-purple-200' },
]

interface DumpCard {
  id: string
  bullet: '•' | '⚡' | '!' | '-' | 'o' | '?'
  text: string
  sourceTag: string
  target: ParaBucket
  rationale: string
}

const DUMP_CARDS: DumpCard[] = [
  {
    id: 'c1',
    bullet: '•',
    text: 'โทรยืนยันยอดพิมพ์กล่องแพ็กเกจจิ้งรอบเดือนนี้ก่อน 16:00 น. วันนี้',
    sourceTag: 'Voice Note · 08:40',
    target: '01-Projects',
    rationale:
      'รหัส • คือ CEO Task ที่ต้องลงมือเอง มีเส้นตายชัดเจน (16:00 น. วันนี้) และเป้าหมายจบชัด จึงเข้า 01-Projects ทันที',
  },
  {
    id: 'c2',
    bullet: '⚡',
    text: 'สั่ง AI ร่างหน้าขายคอร์ส Workshop รอบเดือนหน้าให้จบภายในศุกร์นี้',
    sourceTag: 'CeoBrain Quick Dump',
    target: '01-Projects',
    rationale: 'มีกำหนดส่งมอบวันศุกร์นี้และผลลัพธ์เป็นชิ้นงานเฉพาะ จึงจัดอยู่ใน 01-Projects',
  },
  {
    id: 'c3',
    bullet: '•',
    text: 'ตรวจตัวเลข Paid POAS รายวันและปรับเพดานงบแอดทุกเช้า 10 นาที',
    sourceTag: 'Daily CEO Routine',
    target: '02-Areas',
    rationale: 'เป็นมาตรฐานความรับผิดชอบที่ต้องทำต่อเนื่องไม่มีวันปิดโปรเจกต์ จึงเข้า 02-Areas',
  },
  {
    id: 'c4',
    bullet: '!',
    text: 'ไอเดียลอยๆ: ลองทำซีรีส์คลิปสั้นเล่าบทเรียนผิดพลาดตอนยิงแอดยุคเริ่มต้น',
    sourceTag: 'Line Keep Memo',
    target: '00-Inbox',
    rationale:
      'รหัส ! คือ Spark/ไอเดียตั้งต้นที่ยังไม่กำหนดวันทำหรือขอบเขตงาน พักไว้ใน 00-Inbox เพื่อรอทบทวน',
  },
  {
    id: 'c5',
    bullet: '-',
    text: 'สรุปสถิติ Conversion Rate และคำถามยอดฮิตจากไลฟ์เมื่อคืนเก็บไว้อ้างอิง',
    sourceTag: 'Live Debrief Note',
    target: '03-Resources',
    rationale: 'เป็นคลังข้อมูลความรู้และสถิติไว้หยิบใช้วันหน้า ไม่มีเส้นตายงาน จึงเข้า 03-Resources',
  },
  {
    id: 'c6',
    bullet: 'o',
    text: 'นัดทบทวนโทนเสียง Brand Bible & Life Pulse ประจำเดือนทุกวันอาทิตย์สัปดาห์แรก',
    sourceTag: 'Calendar Sync',
    target: '02-Areas',
    rationale: 'เป็นวงรอบการดูแลมาตรฐานแบรนด์และสมดุลชีวิตระยะยาว จึงอยู่ใต้ 02-Areas',
  },
  {
    id: 'c7',
    bullet: '?',
    text: 'ตัดสินใจรับงานบรรยายนอกสถานที่รอบเดือนหน้า หรือโฟกัสปิดรอบขายออนไลน์ (ต้องเคาะคำตอบภายในวันศุกร์นี้)',
    sourceTag: 'W-T-H Decision Filter',
    target: '01-Projects',
    rationale:
      'รหัส ? คือทางแยกชั่งใจด้วยเข็มทิศ Wealth–Time–Health (มั่งคั่ง-เวลา-สุขภาพ) และมีเส้นตายต้องสรุปคำตอบภายในวันศุกร์นี้ จึงจัดอยู่ใน 01-Projects',
  },
  {
    id: 'c8',
    bullet: '-',
    text: 'คู่มือเปรียบเทียบโครงสร้างต้นทุนบนแพลตฟอร์มตลาดกลางและตัวอย่างสคริปต์ขายดี',
    sourceTag: 'Reference Clip',
    target: '03-Resources',
    rationale: 'เป็นวัตถุดิบความรู้และเทมเพลตอ้างอิงสำหรับหลายแคมเปญในอนาคต จึงเข้า 03-Resources',
  },
  {
    id: 'c9',
    bullet: '-',
    text: 'แคมเปญโปรโมตสินค้าหน้าร้อนปีที่แล้ว (ขายครบปิดรอบบัญชีเรียบร้อยแล้ว)',
    sourceTag: 'Legacy Campaign',
    target: '04-Archives',
    rationale: 'งานที่จบสมบูรณ์แล้วต้องย้ายไป 04-Archives เพื่อไม่ให้ AI ดึงข้อมูลเก่ามาปนกับงานปัจจุบัน',
  },
  {
    id: 'c10',
    bullet: '!',
    text: 'ไอเดียผุดตอนขับรถ: ทำชุด Prompt เช็กกำไรรายวันแจกคู่กับอีบุ๊กเล่มใหม่',
    sourceTag: 'Car Voice Capture',
    target: '00-Inbox',
    rationale:
      'รหัส ! คือ Spark/ไอเดียดิบที่เพิ่งเทออกจากหัวและยังไม่ได้จัดเวลาทำ ต้องลง 00-Inbox ก่อนเสมอ',
  },
]

const BUCKETS: {
  id: ParaBucket
  keyHint: string
  subtitle: string
  icon: typeof Inbox
  activeClass: string
}[] = [
  {
    id: '00-Inbox',
    keyHint: '1',
    subtitle: 'พักไว้รอคัดแยก',
    icon: Inbox,
    activeClass: 'border-slate-500 bg-slate-100 text-slate-900',
  },
  {
    id: '01-Projects',
    keyHint: '2',
    subtitle: 'มีเส้นตายชัดเจน',
    icon: FolderKanban,
    activeClass: 'border-blue-500 bg-blue-50 text-blue-900',
  },
  {
    id: '02-Areas',
    keyHint: '3',
    subtitle: 'มาตรฐานต่อเนื่อง',
    icon: Layers,
    activeClass: 'border-emerald-500 bg-emerald-50 text-emerald-900',
  },
  {
    id: '03-Resources',
    keyHint: '4',
    subtitle: 'คลังข้อมูลอ้างอิง',
    icon: BookOpen,
    activeClass: 'border-amber-500 bg-amber-50 text-amber-900',
  },
  {
    id: '04-Archives',
    keyHint: '5',
    subtitle: 'จบแล้ว / พักถาวร',
    icon: Archive,
    activeClass: 'border-violet-500 bg-violet-50 text-violet-900',
  },
]

export default function Game2InboxTornado({
  presenterMode = false,
  onComplete,
}: MiniGameProps) {
  const [cardIndex, setCardIndex] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [combo, setCombo] = useState(1)
  const [maxCombo, setMaxCombo] = useState(1)
  const [points, setPoints] = useState(0)
  const [selectedBucket, setSelectedBucket] = useState<ParaBucket | null>(null)
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null)
  const [arcadeTimerEnabled, setArcadeTimerEnabled] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(60)
  const [finished, setFinished] = useState(false)
  const [announcement, setAnnouncement] = useState(
    'คัดแยกการ์ดจาก CeoBrain ทั้ง 10 ใบเข้า 5 กล่อง P.A.R.A. ด้วยการคลิกหรือกดปุ่ม 1–5'
  )

  const currentCard = DUMP_CARDS[cardIndex]

  const finishRun = useCallback(
    (finalCorrect: number, finalPoints: number) => {
      const normalizedScore = Math.min(
        100,
        Math.round((finalCorrect / DUMP_CARDS.length) * 80 + Math.min(20, finalPoints / 15))
      )
      const passed = finalCorrect >= 7
      setFinished(true)
      setAnnouncement(
        `จบพายุ Inbox! คัดแยกถูก ${finalCorrect}/${DUMP_CARDS.length} การ์ด · คะแนน ${normalizedScore}/100`
      )
      onComplete(normalizedScore, passed)
    },
    [onComplete]
  )

  const resetGame = useCallback(() => {
    setCardIndex(0)
    setCorrectCount(0)
    setCombo(1)
    setMaxCombo(1)
    setPoints(0)
    setSelectedBucket(null)
    setLastCorrect(null)
    setSecondsLeft(60)
    setFinished(false)
    setAnnouncement(
      'รีเซ็ตเกมแล้ว — คัดแยกการ์ด Bullet Signifiers ลง 5 กล่อง P.A.R.A. (กดปุ่ม 1–5 ได้)'
    )
  }, [])

  // Optional 60s Arcade countdown
  useEffect(() => {
    if (!arcadeTimerEnabled || finished) return
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer)
          finishRun(correctCount, points)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [arcadeTimerEnabled, correctCount, finished, finishRun, points])

  const handleSort = useCallback(
    (bucket: ParaBucket) => {
      if (finished || selectedBucket !== null || !currentCard) return
      const isRight = bucket === currentCard.target
      setSelectedBucket(bucket)
      setLastCorrect(isRight)

      if (isRight) {
        const nextCorrect = correctCount + 1
        const nextCombo = Math.min(5, combo + 1)
        const gained = 10 * combo
        setCorrectCount(nextCorrect)
        setCombo(nextCombo)
        setMaxCombo((m) => Math.max(m, nextCombo))
        setPoints((p) => p + gained)
        setAnnouncement(
          `ถูกต้อง (+${gained} แต้ม · Combo x${combo})! ${currentCard.rationale}`
        )
      } else {
        setCombo(1)
        setAnnouncement(
          `การ์ดนี้ควรอยู่ ${currentCard.target} — ${currentCard.rationale}`
        )
      }
    },
    [combo, correctCount, currentCard, finished, selectedBucket]
  )

  const handleNextCard = useCallback(() => {
    if (finished || selectedBucket === null) return
    if (cardIndex + 1 < DUMP_CARDS.length) {
      setCardIndex((i) => i + 1)
      setSelectedBucket(null)
      setLastCorrect(null)
      setAnnouncement(
        `การ์ดที่ ${cardIndex + 2}/${DUMP_CARDS.length}: เลือกกล่อง 1–5 ให้ตรงกับความใกล้การลงมือทำ`
      )
    } else {
      finishRun(correctCount, points)
    }
  }, [cardIndex, correctCount, finishRun, finished, points, selectedBucket])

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
      if (finished) return
      if (selectedBucket === null) {
        const idx = Number(e.key) - 1
        if (idx >= 0 && idx < BUCKETS.length) {
          e.preventDefault()
          handleSort(BUCKETS[idx].id)
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleNextCard()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [finished, handleNextCard, handleSort, selectedBucket])

  return (
    <section
      aria-label="Game 2: Inbox Tornado (5 กล่อง P.A.R.A. และ Bullet Signifiers)"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm text-slate-900"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-200">
            <Wind className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Game 2: Inbox Tornado — แยก 5 กล่อง P.A.R.A. + Bullet Signifiers
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              การ์ด {Math.min(cardIndex + 1, DUMP_CARDS.length)}/{DUMP_CARDS.length} · ถูกแล้ว{' '}
              {correctCount} ใบ · กดปุ่ม <kbd className="rounded border px-1">1</kbd>–
              <kbd className="rounded border px-1">5</kbd> เพื่อคัดแยก
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={arcadeTimerEnabled}
            onClick={() => {
              const next = !arcadeTimerEnabled
              setArcadeTimerEnabled(next)
              if (next) setSecondsLeft(60)
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors motion-reduce:transition-none ${
              arcadeTimerEnabled
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Timer className="h-4 w-4" />
            {arcadeTimerEnabled ? `Arcade: ${secondsLeft} วินาที` : 'จับเวลา 60 วิ (ปิดอยู่)'}
          </button>

          <span className="inline-flex items-center gap-1 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-bold text-orange-800">
            <Flame className="h-4 w-4 text-orange-500" />
            Combo x{combo}
          </span>

          <button
            type="button"
            onClick={resetGame}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            รีเซ็ตเกม (Reset Demo)
          </button>
        </div>
      </div>

      {/* Bullet Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 mr-1">รหัส Bullet:</span>
        {BULLET_LEGEND.map((item) => (
          <span
            key={item.symbol}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-medium ${item.badgeClass}`}
          >
            <strong className="font-mono">{item.symbol}</strong> {item.meaning}
          </span>
        ))}
      </div>

      {/* Live Announcement */}
      <div
        aria-live="polite"
        className={`mt-4 rounded-xl border px-4 py-3 ${
          presenterMode ? 'text-base' : 'text-sm'
        } transition-colors motion-reduce:transition-none ${
          lastCorrect === true
            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
            : lastCorrect === false
              ? 'border-rose-200 bg-rose-50 text-rose-900'
              : 'border-slate-200 bg-slate-50 text-slate-700'
        }`}
      >
        {announcement}
      </div>

      {!finished && currentCard ? (
        <div className="mt-5 space-y-5">
          {/* Active Note Card */}
          <div className="rounded-2xl border-2 border-blue-200 bg-blue-50/40 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 rounded-lg bg-white border border-blue-200 px-3 py-1 text-xs font-bold text-blue-700">
                <span className="font-mono text-base">{currentCard.bullet}</span>
                {BULLET_LEGEND.find((b) => b.symbol === currentCard.bullet)?.meaning}
              </span>
              <span className="text-xs font-medium text-slate-500">
                {currentCard.sourceTag}
              </span>
            </div>
            <p className="mt-3 text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
              {currentCard.text}
            </p>
          </div>

          {/* 5 PARA Buckets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {BUCKETS.map((bucket) => {
              const Icon = bucket.icon
              const isTarget = selectedBucket !== null && currentCard.target === bucket.id
              const isWrongSelected =
                selectedBucket === bucket.id && currentCard.target !== bucket.id
              return (
                <button
                  key={bucket.id}
                  type="button"
                  disabled={selectedBucket !== null}
                  onClick={() => handleSort(bucket.id)}
                  className={`text-left rounded-xl border p-3.5 transition-all motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isTarget
                      ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200'
                      : isWrongSelected
                        ? 'border-rose-400 bg-rose-50'
                        : selectedBucket !== null
                          ? 'border-slate-200 bg-slate-50 opacity-60'
                          : 'border-slate-200 bg-white hover:border-blue-400 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center justify-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                      กด {bucket.keyHint}
                    </span>
                    <Icon className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="mt-2 font-bold text-sm text-slate-900">{bucket.id}</div>
                  <div className="mt-0.5 text-xs text-slate-600">{bucket.subtitle}</div>
                </button>
              )
            })}
          </div>

          {selectedBucket !== null && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNextCard}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {cardIndex + 1 < DUMP_CARDS.length
                  ? 'การ์ดถัดไป (Enter) →'
                  : 'สรุปผล Inbox Tornado →'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          <h4 className="mt-3 text-lg font-bold text-slate-900">
            ปราบพายุ Inbox ลง 5 กล่อง P.A.R.A. สำเร็จ!
          </h4>
          <p className="mt-1 text-sm text-slate-700">
            คัดแยกถูก {correctCount}/{DUMP_CARDS.length} ใบ · Combo สูงสุด x{maxCombo} · คะแนนสะสม{' '}
            {points} แต้ม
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
    </section>
  )
}
