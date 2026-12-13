'use client'

import { useId } from 'react'
import { MessageCircle, Presentation, Sparkles, X } from 'lucide-react'
import { getLevelForXp } from '@/lib/threeBrainAcademyData'
import type { AcademyMission } from '@/lib/threeBrainAcademyTypes'

interface CoachBubbleProps {
  xp: number
  completedCount: number
  presenterMode: boolean
  activeMission: AcademyMission | null
}

export default function CoachBubble({
  xp,
  completedCount,
  presenterMode,
  activeMission,
}: CoachBubbleProps) {
  const popoverId = useId()
  const level = getLevelForXp(xp)

  return (
    <div className="fixed bottom-5 right-5 z-40 no-print">
      <button
        type="button"
        popoverTarget={popoverId}
        aria-label="เปิดคำแนะนำจากอาจารย์โอ๋ · เสวิญ"
        className="group flex items-center gap-2.5 rounded-full bg-white border-2 border-blue-600 shadow-lg hover:shadow-xl pl-1.5 pr-4 py-1.5 cursor-pointer transition-all motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
      >
        <img
          src="/images/onepersonceo-personas/outfit-casual-2-olive-overshirt.jpg"
          alt="อาจารย์โอ๋ · เสวิญ"
          width={40}
          height={40}
          className="w-10 h-10 rounded-full object-cover object-top border border-slate-200"
        />
        <div className="text-left">
          <div className="text-xs font-bold text-slate-900 flex items-center gap-1">
            <span>โค้ชอาจารย์โอ๋</span>
            {presenterMode && (
              <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                LIVE
              </span>
            )}
          </div>
          <div className="text-[11px] text-blue-700 font-semibold flex items-center gap-1">
            <MessageCircle className="w-3 h-3" aria-hidden="true" />
            <span>เคล็ดลับประจำด่าน</span>
          </div>
        </div>
      </button>

      {/* Native Top-Layer Popover ("auto" allows light-dismiss + Esc) */}
      <div
        id={popoverId}
        {...({ popover: 'auto' } as Record<string, string>)}
        className="m-0 fixed inset-auto bottom-22 right-5 w-[min(22rem,calc(100vw-2.5rem))] rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl text-slate-900"
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <img
              src="/images/onepersonceo-personas/outfit-casual-2-olive-overshirt.jpg"
              alt="อาจารย์โอ๋ · เสวิญ (OnePersonCEO)"
              width={44}
              height={44}
              className="w-11 h-11 rounded-full object-cover object-top border border-blue-200 shrink-0"
            />
            <div>
              <div className="text-sm font-bold text-slate-900">
                อาจารย์โอ๋ · เสวิญ
              </div>
              <div className="text-[11px] font-medium text-slate-500">
                OnePersonCEO · Lv.{level.level} ({completedCount}/13 บท)
              </div>
            </div>
          </div>
          <button
            type="button"
            popoverTarget={popoverId}
            popoverTargetAction="hide"
            aria-label="ปิดกล่องคำแนะนำ"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3 space-y-2.5 text-xs leading-relaxed">
          {activeMission ? (
            <>
              <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 text-slate-800">
                <div className="font-bold text-blue-900 flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  โฟกัสบทที่ {activeMission.chapterNo}: {activeMission.gameTitle}
                </div>
                <p>{activeMission.instructorDebriefCue}</p>
              </div>
              {presenterMode && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-amber-950">
                  <div className="font-bold flex items-center gap-1.5 mb-1 text-amber-900">
                    <Presentation className="w-3.5 h-3.5" aria-hidden="true" />
                    Presenter Live Cue (สำหรับห้องเวิร์กช็อป)
                  </div>
                  <p>
                    เปิดช่วงถาม-ตอบ 60 วินาทีหลังจบเกม แล้วพาผู้เรียนสลับหน้าจอไปตรวจ{' '}
                    <strong>{activeMission.ideBoss.mode}</strong> บน Google Antigravity IDE
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl bg-blue-50 border border-blue-100 p-3 text-slate-800 space-y-1.5">
              <div className="font-bold text-blue-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                เข็มทิศ OnePersonCEO
              </div>
              <p>
                เจ้าของธุรกิจไม่จำเป็นต้องเขียนโค้ดเองทีละบรรทัด — แค่คุม{' '}
                <strong>20% Human Edge</strong> ของคุณให้ชัด แล้วให้สมองทั้ง 3 ชั้นเดินเครื่องตามกฎ{' '}
                <code className="bg-white px-1 rounded border border-blue-200">AGENTS.md</code>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
