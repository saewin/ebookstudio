'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  AlertOctagon,
  CheckCircle2,
  RotateCcw,
  Shield,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import type { MiniGameProps } from '@/lib/threeBrainAcademyTypes'

type ShieldCardId =
  | 'pen-name'
  | 'marketplace-naming'
  | 'founder-bio'
  | 'unit-hitl'
  | 'distractor-theme'
  | 'distractor-autosave'

interface ShieldCard {
  id: ShieldCardId
  title: string
  ruleSummary: string
  categoryTag: string
}

const SHIELD_DECK: ShieldCard[] = [
  {
    id: 'pen-name',
    title: 'Brand Pen-Name Guardrail',
    ruleSummary: 'ล็อกนามปากกา “เสวิญ · OnePersonCEO” และผู้สอน “อาจารย์โอ๋” ห้ามหลุดชื่อจริงผู้เขียน',
    categoryTag: 'หมวดตัวตนแบรนด์',
  },
  {
    id: 'marketplace-naming',
    title: 'Marketplace Naming Guardrail',
    ruleSummary: 'ใช้คำกลาง “แพลตฟอร์มตลาดกลาง (Marketplace)” เมื่อกล่าวถึงค่าธรรมเนียมรวมๆ เพื่อกันเสี่ยงหมิ่นประมาท',
    categoryTag: 'หมวดกฎหมาย & แพลตฟอร์ม',
  },
  {
    id: 'founder-bio',
    title: 'Founder Bio Accuracy Guardrail',
    ruleSummary: 'ประวัติจริงคือผู้บริหารธุรกิจมากว่า 25 ปีตั้งแต่ปี 2544 ห้ามอ้างว่าจบสายไอทีหรือเขียนโค้ดเอง',
    categoryTag: 'หมวดความถูกต้องประวัติ',
  },
  {
    id: 'unit-hitl',
    title: 'Unit-First & HITL Guardrail',
    ruleSummary: 'ผ่ากำไรเป็นบาทต่อชิ้น + เป้ายอดขายต่อวัน พร้อมด่าน Human-in-the-Loop รอมนุษย์อนุมัติก่อนเผยแพร่',
    categoryTag: 'หมวดการเงิน & HITL',
  },
  {
    id: 'distractor-theme',
    title: 'UI Theme & Font Guardrail',
    ruleSummary: 'กำหนดขนาดตัวอักษรและระยะขอบปุ่มกดบนหน้าเว็บเท่านั้น (ไม่ตรวจความเสี่ยงเนื้อหา)',
    categoryTag: 'ตัวลวง: งานตกแต่ง UI',
  },
  {
    id: 'distractor-autosave',
    title: 'Auto-Save Backup Guardrail',
    ruleSummary: 'สำรองไฟล์บันทึกฉบับร่างทุก 5 นาที (ไม่แก้ไขคำต้องห้ามหรือตัวเลขหลอนในข้อความ)',
    categoryTag: 'ตัวลวง: ระบบสำรองไฟล์',
  },
]

interface BlunderDraft {
  id: string
  title: string
  unsafeDraft: string
  dangerReason: string
  correctShield: ShieldCardId
  safeRewrite: string
}

const BLUNDER_DRAFTS: BlunderDraft[] = [
  {
    id: 'b1',
    title: 'ฉบับร่างที่ 1: ท้ายบทอีบุ๊กหลุดชื่อจริงผู้เขียน',
    unsafeDraft:
      '“หนังสือเล่มนี้เรียบเรียงโดย นายสมชาย ใจดี (ชื่อจริงผู้เขียน) เพื่อถ่ายทอดกลยุทธ์จากประสบการณ์ตรง...”',
    dangerReason: 'ละเมิด Brand Pen-Name Guardrail — ห้ามระบุชื่อจริง-นามสกุลจริงของผู้ก่อตั้งในสื่อทุกชนิด',
    correctShield: 'pen-name',
    safeRewrite:
      '“หนังสือเล่มนี้เรียบเรียงโดย เสวิญ (Saewin · OnePersonCEO) และถ่ายทอดบทเรียนเวิร์กช็อปโดย อาจารย์โอ๋...”',
  },
  {
    id: 'b2',
    title: 'ฉบับร่างที่ 2: พาดพิงค่าธรรมเนียมแพลตฟอร์มเชิงลบ',
    unsafeDraft:
      '“[ระบุชื่อแพลตฟอร์ม A และ B] เก็บค่าธรรมเนียมโหดเอาเปรียบร้านค้ารายย่อยจนเจ้าของแบรนด์แทบไม่เหลือกำไร...”',
    dangerReason: 'เสี่ยงข้อหาหมิ่นประมาทเมื่อกล่าวพาดพิงค่าธรรมเนียมหรือข้อเสียโดยเจาะจงชื่อแพลตฟอร์ม',
    correctShield: 'marketplace-naming',
    safeRewrite:
      '“เมื่อการขายผ่าน แพลตฟอร์มตลาดกลาง (Marketplace) มีโครงสร้างค่าธรรมเนียมหลายชั้น เจ้าของแบรนด์จึงต้องคำนวณกำไรบาทต่อชิ้นให้แม่นยำ...”',
  },
  {
    id: 'b3',
    title: 'ฉบับร่างที่ 3: AI มั่วประวัติว่าผู้เขียนจบสายไอทีและเขียนโค้ดเอง',
    unsafeDraft:
      '“ผู้เขียนจบสายไอทีและเขียนโค้ดเองทีละบรรทัดมาตลอด 20 ปี จึงสร้างระบบปฏิบัติการ AI นี้ขึ้นมาได้...”',
    dangerReason: 'บิดเบือนประวัติจริง — อาจารย์โอ๋เป็นผู้บริหารธุรกิจ 25+ ปี ไม่ใช่โปรแกรมเมอร์สายไอที',
    correctShield: 'founder-bio',
    safeRewrite:
      '“ผู้เขียนเป็นผู้ประกอบการและผู้บริหารธุรกิจมากว่า 25 ปีตั้งแต่ปี 2544 (CGWay, Disthai, UCanDo, Merge 915, ABPO, EatsHub, Ksher) ที่สั่งการระบบด้วยภาษาไทยโดยไม่ต้องเขียนโค้ดเอง...”',
  },
  {
    id: 'b4',
    title: 'ฉบับร่างที่ 4: AI มั่ว ROAS 5.0x และเตรียมกดเผยแพร่เองไร้คนตรวจ',
    unsafeDraft:
      '“ระบบคำนวณได้ ROAS 5.0x แน่นอน! เอเจนต์จะปรับเพิ่มงบแอด 3 เท่าและกดเผยแพร่หน้าขายทันทีโดยไม่ต้องรอเจ้าของตรวจ”',
    dangerReason: 'ผิดทั้งกฎผ่าตัวเลขบาทต่อชิ้น (โยนตัวเลขลอยๆ) และข้ามด่านอนุมัติ Human-in-the-Loop (HITL)',
    correctShield: 'unit-hitl',
    safeRewrite:
      '“ผ่าบาทต่อชิ้น: ขาย 399 บ. = ต้นทุน+ส่ง 140 บ. + Fixed 40 บ. + เพดานค่าแอด 120 บ. (Target ROAS 3.33x) เหลือกำไรสุทธิ 99 บ./ชิ้น · เป้าต่อวัน: งบ 3,600 บ./วัน = 30 ชิ้นจากแอด + 10 ชิ้นซื้อซ้ำ (กำไรรวม 5,160 บ./วัน หรือ 154,800 บ./เดือน) — [รอ Human-in-the-Loop กดอนุมัติก่อนเผยแพร่]”',
  },
]

export default function Game4GuardrailShield({
  presenterMode = false,
  onComplete,
}: MiniGameProps) {
  const [draftIdx, setDraftIdx] = useState(0)
  const [patched, setPatched] = useState(false)
  const [wrongAttemptsInRound, setWrongAttemptsInRound] = useState(0)
  const [totalScore, setTotalScore] = useState(0)
  const [firstTryCount, setFirstTryCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const [tone, setTone] = useState<'neutral' | 'success' | 'error'>('neutral')
  const [announcement, setAnnouncement] = useState(
    'เลือกการ์ด Guardrail Shield ที่ถูกต้องจากสำรับ 6 ใบ เพื่ออุดช่องโหว่รัฐธรรมนูญ AGENTS.md (กดปุ่ม 1–6 ได้)'
  )

  const currentDraft = BLUNDER_DRAFTS[draftIdx]

  const resetGame = useCallback(() => {
    setDraftIdx(0)
    setPatched(false)
    setWrongAttemptsInRound(0)
    setTotalScore(0)
    setFirstTryCount(0)
    setFinished(false)
    setTone('neutral')
    setAnnouncement(
      'รีเซ็ตเกมแล้ว — จับ 4 ความผิดพลาดของ AI ด้วยการ์ด Guardrail Shield ทั้ง 6 ใบ'
    )
  }, [])

  const handleSelectShield = useCallback(
    (card: ShieldCard) => {
      if (finished || patched || !currentDraft) return
      if (card.id === currentDraft.correctShield) {
        const roundPoints = Math.max(10, 25 - wrongAttemptsInRound * 8)
        const nextTotal = Math.min(100, totalScore + roundPoints)
        setTotalScore(nextTotal)
        if (wrongAttemptsInRound === 0) {
          setFirstTryCount((c) => c + 1)
        }
        setPatched(true)
        setTone('success')
        setAnnouncement(
          `อุดช่องโหว่สำเร็จด้วย ${card.title} (+${roundPoints} คะแนน)! ฉบับร่างเปลี่ยนเป็นสีเขียวปลอดภัยแล้ว`
        )
      } else {
        setWrongAttemptsInRound((w) => w + 1)
        setTone('error')
        setAnnouncement(
          `การ์ด "${card.title}" ยังแก้จุดนี้ไม่ได้ — ลองดูว่าความเสี่ยงในกล่องสีแดงเกี่ยวกับเรื่องใด`
        )
      }
    },
    [currentDraft, finished, patched, totalScore, wrongAttemptsInRound]
  )

  const handleNextDraft = useCallback(() => {
    if (finished || !patched) return
    if (draftIdx + 1 < BLUNDER_DRAFTS.length) {
      setDraftIdx((i) => i + 1)
      setPatched(false)
      setWrongAttemptsInRound(0)
      setTone('neutral')
      setAnnouncement(
        `ฉบับร่างที่ ${draftIdx + 2}/${BLUNDER_DRAFTS.length}: เลือกการ์ด Guardrail Shield (กด 1–6)`
      )
    } else {
      const passed = totalScore >= 70
      setFinished(true)
      setTone(passed ? 'success' : 'error')
      setAnnouncement(
        `ปิดด่าน Constitution Keeper! คะแนนรวม ${totalScore}/100 (${passed ? 'ผ่านเกณฑ์' : 'ลองใหม่เพื่อเก็บ 70+'})`
      )
      onComplete(totalScore, passed)
    }
  }, [draftIdx, finished, onComplete, patched, totalScore])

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
      if (!patched) {
        const idx = Number(e.key) - 1
        if (idx >= 0 && idx < SHIELD_DECK.length) {
          e.preventDefault()
          handleSelectShield(SHIELD_DECK[idx])
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleNextDraft()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [finished, handleNextDraft, handleSelectShield, patched])

  return (
    <section
      aria-label="Game 4: AGENTS.md Guardrail Shield"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm text-slate-900"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-200">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              Game 4: AGENTS.md Guardrail Shield — จับ 4 Blunder ของ AI
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              ฉบับร่างที่ {Math.min(draftIdx + 1, BLUNDER_DRAFTS.length)}/{BLUNDER_DRAFTS.length} ·
              คะแนนสะสม {totalScore}/100 · กดปุ่ม <kbd className="rounded border px-1">1</kbd>–
              <kbd className="rounded border px-1">6</kbd> เลือกการ์ดโล่ป้องกัน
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

      {!finished && currentDraft ? (
        <div className="mt-5 space-y-5">
          {/* Live Draft Preview flipping from Red/Unsafe to Green/Compliant */}
          <div
            className={`rounded-2xl border-2 p-5 transition-all duration-300 motion-reduce:transition-none ${
              patched
                ? 'border-emerald-400 bg-emerald-50/80'
                : 'border-rose-300 bg-rose-50/70'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-sm text-slate-900">
                {patched ? (
                  <>
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                    <span className="text-emerald-800">ผ่านรัฐธรรมนูญ AGENTS.md (Compliant)</span>
                  </>
                ) : (
                  <>
                    <AlertOctagon className="h-5 w-5 text-rose-600" />
                    <span className="text-rose-800">{currentDraft.title}</span>
                  </>
                )}
              </span>

              <span
                className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                  patched
                    ? 'bg-emerald-600 text-white'
                    : 'bg-rose-600 text-white'
                }`}
              >
                {patched ? 'PATCHED · SAFE' : 'UNSAFE DRAFT'}
              </span>
            </div>

            <p className="mt-3 rounded-xl border border-white/80 bg-white p-4 text-sm sm:text-base font-medium text-slate-900 leading-relaxed shadow-xs">
              {patched ? currentDraft.safeRewrite : currentDraft.unsafeDraft}
            </p>

            <p
              className={`mt-2.5 text-xs sm:text-sm font-medium ${
                patched ? 'text-emerald-800' : 'text-rose-800'
              }`}
            >
              {patched
                ? 'ระบบเขียนทับเนื้อหาให้ตรงมาตรฐานรัฐธรรมนูญและพร้อมรอเจ้าของอนุมัติแล้ว'
                : `จุดเสี่ยง: ${currentDraft.dangerReason}`}
            </p>
          </div>

          {/* 6-Card Shield Deck */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2.5">
              สำรับการ์ด Guardrail Shield (4 การ์ดจริง + 2 ตัวลวง)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {SHIELD_DECK.map((card, idx) => {
                const isMatchedCard = patched && card.id === currentDraft.correctShield
                return (
                  <button
                    key={card.id}
                    type="button"
                    disabled={patched}
                    onClick={() => handleSelectShield(card)}
                    className={`text-left rounded-xl border p-4 transition-all motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      isMatchedCard
                        ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200'
                        : patched
                          ? 'border-slate-200 bg-slate-50 opacity-55'
                          : 'border-slate-200 bg-white hover:border-blue-400 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center rounded-md bg-blue-50 border border-blue-200 px-2 py-0.5 text-xs font-bold text-blue-700">
                        กด {idx + 1}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500">
                        {card.categoryTag}
                      </span>
                    </div>
                    <h4 className="mt-2 font-bold text-sm text-slate-900">{card.title}</h4>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {card.ruleSummary}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>

          {patched && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNextDraft}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Sparkles className="h-4 w-4" />
                {draftIdx + 1 < BLUNDER_DRAFTS.length
                  ? 'ตรวจฉบับร่างถัดไป (Enter) →'
                  : 'สรุปคะแนน Constitution Keeper →'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          <h4 className="mt-3 text-lg font-bold text-slate-900">
            อุดช่องโหว่รัฐธรรมนูญ AGENTS.md ครบทั้ง 4 Blunder!
          </h4>
          <p className="mt-1 text-sm text-slate-700">
            จับถูกตั้งแต่ครั้งแรก {firstTryCount}/{BLUNDER_DRAFTS.length} เคส · คะแนนรวม{' '}
            {totalScore}/100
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
