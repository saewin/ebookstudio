'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Award, Printer, X } from 'lucide-react'
import {
  ACADEMY_BADGES,
  getLevelForXp,
} from '@/lib/threeBrainAcademyData'
import type {
  AcademyProgressState,
  ReadinessAxis,
} from '@/lib/threeBrainAcademyTypes'
import { isMissionCompleted } from './CampaignMap'

interface CertificateModalProps {
  open: boolean
  onClose: () => void
  progress: AcademyProgressState
  completedCount: number
  readiness: Record<ReadinessAxis, number>
}

export default function CertificateModal({
  open,
  onClose,
  progress,
  completedCount,
  readiness,
}: CertificateModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingId = useId()
  const nameInputId = useId()
  const [studentName, setStudentName] = useState('ผู้ประกอบการ OnePersonCEO')
  const pressedOutsideRef = useRef(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) {
      if (!dialog.open) {
        dialog.showModal()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  const level = getLevelForXp(progress.xp)
  const earnedBadges = ACADEMY_BADGES.filter(
    (b) =>
      progress.earnedBadgeIds.includes(b.id) ||
      b.requiredMissionIds.every((id) => isMissionCompleted(progress.missions[id]))
  )

  const bangkokFormattedDate = new Intl.DateTimeFormat('th-TH', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date())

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
      className="m-auto w-[min(56rem,calc(100vw-2rem))] max-h-[92vh] rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl overscroll-contain backdrop:bg-slate-900/55 backdrop:backdrop-blur-[2px] print:w-full print:max-w-none print:max-h-none print:border-0 print:shadow-none"
    >
      <div className="p-5 sm:p-6 space-y-5 overflow-y-auto max-h-[92vh] print:p-4 print:overflow-visible">
        {/* Controls (hidden in print) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 no-print">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-600" aria-hidden="true" />
            <h1 id={headingId} className="text-lg font-bold text-slate-900">
              ใบประกาศนียบัตร 3-Brain OS Interactive Academy
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              พิมพ์ / บันทึก PDF
            </button>
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              aria-label="ปิดหน้าต่างใบประกาศนียบัตร"
              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="no-print">
          <label
            htmlFor={nameInputId}
            className="block text-xs font-bold text-slate-700 mb-1"
          >
            ชื่อผู้รับใบประกาศนียบัตร (พิมพ์แก้ไขก่อนบันทึก PDF ได้)
          </label>
          <input
            id={nameInputId}
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            className="w-full sm:w-96 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Printable Certificate Card */}
        <div className="rounded-2xl border-4 border-double border-blue-800 bg-gradient-to-br from-white via-blue-50/30 to-amber-50/40 p-6 sm:p-10 space-y-6 text-center shadow-inner print:shadow-none">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
              3-Brain OS Interactive Academy · OnePersonCEO
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              CERTIFICATE OF MASTERY
            </h2>
            <p className="text-xs text-slate-500">
              ขอมอบเกียรติบัตรฉบับนี้เพื่อรับรองความเชี่ยวชาญในการออกแบบและเดินเครื่องระบบสมอง 3 ชั้นบน Google Antigravity IDE
            </p>
          </div>

          <div className="py-4 border-y border-blue-100 space-y-1">
            <div className="text-2xl sm:text-3xl font-black text-blue-900">
              {studentName || 'ผู้ประกอบการ OnePersonCEO'}
            </div>
            <div className="text-sm font-semibold text-slate-700">
              แบรนด์ / กิจการ: {progress.starterKitProfile.brandName}
            </div>
            <div className="inline-flex items-center gap-2 mt-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
              Rank Lv.{level.level} · {level.title} ({progress.xp.toLocaleString()} / 2,600 XP)
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[11px] font-semibold text-slate-500">IDE & Safety</div>
              <div className="text-lg font-extrabold text-slate-900">{readiness.ide_safety}%</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[11px] font-semibold text-slate-500">สมองที่ 1 (ความจำ)</div>
              <div className="text-lg font-extrabold text-blue-700">{readiness.brain1_clarity}%</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[11px] font-semibold text-slate-500">สมองที่ 2 (ผลิตงาน)</div>
              <div className="text-lg font-extrabold text-amber-700">{readiness.brain2_production}%</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[11px] font-semibold text-slate-500">สมองที่ 3 (CEO & RAG)</div>
              <div className="text-lg font-extrabold text-emerald-700">{readiness.brain3_ceo}%</div>
            </div>
          </div>

          {/* Badges Summary */}
          <div className="rounded-xl border border-slate-200 bg-white/80 p-4 text-left space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <span>ความคืบหน้ารวม: {completedCount} / 13 ภารกิจ</span>
              <span>เหรียญตราที่ปลดล็อก: {earnedBadges.length} / {ACADEMY_BADGES.length}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {ACADEMY_BADGES.map((b) => {
                const earned = earnedBadges.some((eb) => eb.id === b.id)
                return (
                  <span
                    key={b.id}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                      earned
                        ? 'bg-amber-50 border-amber-300 text-amber-900'
                        : 'bg-slate-100 border-slate-200 text-slate-400'
                    }`}
                  >
                    <span>{b.emoji}</span>
                    <span>{b.title}</span>
                  </span>
                )
              })}
            </div>
          </div>

          {/* Signature Footer */}
          <div className="flex flex-wrap items-end justify-between gap-4 pt-4 border-t border-slate-200 text-left">
            <div>
              <div className="text-xs text-slate-500">วันที่ออกเกียรติบัตร (เวลาประเทศไทย)</div>
              <div className="text-sm font-bold text-slate-900">{bangkokFormattedDate}</div>
            </div>
            <div className="text-right">
              <div className="text-base font-bold text-blue-900">
                อาจารย์โอ๋ · เสวิญ (OnePersonCEO)
              </div>
              <div className="text-xs text-slate-600">
                ผู้ก่อตั้ง & ผู้สอนหลักสูตร 3-Brain OS Interactive Academy
              </div>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  )
}
