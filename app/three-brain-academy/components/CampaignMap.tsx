'use client'

import {
  CheckCircle2,
  Lock,
  PlayCircle,
  Presentation,
  Sparkles,
  Trophy,
} from 'lucide-react'
import {
  ACADEMY_ACTS,
  ACADEMY_BADGES,
  ACADEMY_MISSIONS,
  computeMissionXp,
} from '@/lib/threeBrainAcademyData'
import type {
  AcademyMission,
  AcademyProgressState,
  MissionProgress,
} from '@/lib/threeBrainAcademyTypes'

interface CampaignMapProps {
  progress: AcademyProgressState
  selectedMissionId: string | null
  onSelectMission: (missionId: string) => void
}

export function isMissionCompleted(mp?: MissionProgress): boolean {
  return Boolean(mp?.gamePassed && mp?.bossCompleted)
}

export default function CampaignMap({
  progress,
  selectedMissionId,
  onSelectMission,
}: CampaignMapProps) {
  const missionIndexById = new Map<string, number>()
  ACADEMY_MISSIONS.forEach((m, idx) => missionIndexById.set(m.id, idx))

  function isMissionUnlocked(mission: AcademyMission): boolean {
    if (progress.freeExplore || progress.presenterMode) return true
    const idx = missionIndexById.get(mission.id) ?? 0
    if (idx === 0) return true
    const prevMission = ACADEMY_MISSIONS[idx - 1]
    const prevMp = progress.missions[prevMission.id]
    return Boolean(prevMp?.gamePassed || prevMp?.bossCompleted)
  }

  return (
    <div className="space-y-8">
      {/* RPG Journey by Acts */}
      <section aria-labelledby="campaign-map-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="campaign-map-heading"
              className="text-xl font-bold text-slate-900 tracking-tight"
            >
              เส้นทางภารกิจ 3-Brain OS (13 บทเรียน · 5 ภาค)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              เรียนผ่านคลิปสั้น → เล่นมินิเกมจำลอง → ลงมือทำจริงใน Google Antigravity IDE เพื่อปลดล็อกด่านถัดไป
            </p>
          </div>
          {(progress.freeExplore || progress.presenterMode) && (
            <div className="flex flex-wrap items-center gap-2">
              {progress.freeExplore && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  โหมดสำรวจอิสระ (ปลดล็อกครบ 13 บท)
                </span>
              )}
              {progress.presenterMode && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  <Presentation className="w-3.5 h-3.5" aria-hidden="true" />
                  โหมดสอนสด (ปลดล็อกทุกบท)
                </span>
              )}
            </div>
          )}
        </div>

        <div className="space-y-6">
          {ACADEMY_ACTS.map((act) => {
            const actMissions = ACADEMY_MISSIONS.filter((m) => m.actId === act.id)
            const actDoneCount = actMissions.filter((m) =>
              isMissionCompleted(progress.missions[m.id])
            ).length

            return (
              <div
                key={act.id}
                className={`rounded-2xl border ${act.borderClass} bg-white p-4 sm:p-5 shadow-xs`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${act.badgeBg} ${act.badgeText}`}
                      >
                        {act.label}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        สำเร็จ {actDoneCount} / {actMissions.length} บท
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                      {act.thaiTitle}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600">{act.subtitle}</p>
                  </div>
                  <div
                    className="h-1.5 w-28 rounded-full bg-slate-100 overflow-hidden mt-1"
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300 motion-reduce:transition-none"
                      style={{
                        width: `${actMissions.length ? Math.round((actDoneCount / actMissions.length) * 100) : 0}%`,
                        backgroundColor: act.accentColor,
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                  {actMissions.map((mission) => {
                    const mp = progress.missions[mission.id]
                    const unlocked = isMissionUnlocked(mission)
                    const completed = isMissionCompleted(mp)
                    const missionXp = computeMissionXp(mp)
                    const isSelected = selectedMissionId === mission.id

                    const dots: { label: string; done: boolean }[] = [
                      { label: 'คลิป', done: Boolean(mp?.videoWatched) },
                      { label: 'สรุป', done: Boolean(mp?.conceptCompleted) },
                      { label: 'เกม', done: Boolean(mp?.gamePassed) },
                      { label: 'IDE Boss', done: Boolean(mp?.bossCompleted) },
                    ]

                    return (
                      <button
                        key={mission.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onSelectMission(mission.id)}
                        className={`text-left rounded-xl border p-4 transition-all motion-reduce:transition-none flex flex-col justify-between gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                          !unlocked
                            ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed opacity-75'
                            : completed
                            ? 'bg-emerald-50/40 border-emerald-200 hover:border-emerald-400 hover:shadow-sm cursor-pointer'
                            : isSelected
                            ? 'bg-blue-50/60 border-blue-500 ring-2 ring-blue-200 cursor-pointer'
                            : 'bg-white border-slate-200 hover:border-blue-400 hover:bg-blue-50/20 hover:shadow-sm cursor-pointer'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                              {mission.chapterNo === 0
                                ? 'Prologue · บทนำ'
                                : `Chapter ${mission.chapterNo}`}
                            </span>
                            {!unlocked ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-500">
                                <Lock className="w-3 h-3" aria-hidden="true" />
                                ล็อกอยู่
                              </span>
                            ) : completed ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                                <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                                สำเร็จแล้ว
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800">
                                <PlayCircle className="w-3 h-3" aria-hidden="true" />
                                พร้อมลุย
                              </span>
                            )}
                          </div>

                          <h4
                            className={`text-sm font-bold leading-snug ${
                              unlocked ? 'text-slate-900' : 'text-slate-500'
                            }`}
                          >
                            {mission.title}
                          </h4>
                          <p
                            className={`text-xs leading-relaxed line-clamp-2 ${
                              unlocked ? 'text-slate-600' : 'text-slate-400'
                            }`}
                          >
                            {mission.subtitle}
                          </p>
                        </div>

                        <div className="space-y-2.5 pt-2 border-t border-slate-100">
                          {/* 4-dot micro-progress */}
                          <div
                            className="flex items-center justify-between gap-1.5"
                            aria-label="ความคืบหน้าย่อย 4 ขั้น"
                          >
                            {dots.map((dot) => (
                              <div
                                key={dot.label}
                                className="flex items-center gap-1 text-[11px] font-medium"
                              >
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    dot.done
                                      ? 'bg-emerald-500'
                                      : unlocked
                                      ? 'bg-slate-200'
                                      : 'bg-slate-200'
                                  }`}
                                  aria-hidden="true"
                                />
                                <span
                                  className={
                                    dot.done
                                      ? 'text-emerald-700 font-semibold'
                                      : unlocked
                                      ? 'text-slate-500'
                                      : 'text-slate-400'
                                  }
                                >
                                  {dot.label}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="flex items-center justify-between text-xs">
                            <span
                              className={`font-semibold ${
                                missionXp > 0 ? 'text-blue-700' : 'text-slate-500'
                              }`}
                            >
                              {missionXp} / 200 XP
                            </span>
                            <span className="text-slate-400">
                              ~{mission.estimatedMinutes} นาที
                            </span>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* 8 Collectible Badges Grid */}
      <section
        aria-labelledby="badges-heading"
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" aria-hidden="true" />
            <h2 id="badges-heading" className="text-lg font-bold text-slate-900">
              ทำเนียบ 8 เหรียญตราความเชี่ยวชาญ (Collectible Badges)
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
            สะสมแล้ว{' '}
            {
              ACADEMY_BADGES.filter(
                (b) =>
                  progress.earnedBadgeIds.includes(b.id) ||
                  b.requiredMissionIds.every((id) =>
                    isMissionCompleted(progress.missions[id])
                  )
              ).length
            }{' '}
            / {ACADEMY_BADGES.length} เหรียญ
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {ACADEMY_BADGES.map((badge) => {
            const earned =
              progress.earnedBadgeIds.includes(badge.id) ||
              badge.requiredMissionIds.every((id) =>
                isMissionCompleted(progress.missions[id])
              )

            return (
              <div
                key={badge.id}
                className={`rounded-xl border p-4 transition-colors ${
                  earned
                    ? 'bg-amber-50/60 border-amber-300 shadow-xs'
                    : 'bg-slate-50/70 border-slate-200 opacity-80'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span
                    className={`text-2xl leading-none ${earned ? '' : 'grayscale opacity-50'}`}
                    aria-hidden="true"
                  >
                    {badge.emoji}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                      earned
                        ? 'bg-amber-200/80 text-amber-900'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {earned ? 'ปลดล็อกแล้ว' : 'ยังไม่ปลดล็อก'}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{badge.title}</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {badge.description}
                </p>
                <p className="text-[11px] font-medium text-slate-500 mt-2">
                  เงื่อนไข: ผ่านบท{' '}
                  {badge.requiredMissionIds
                    .map((id) => id.replace('ch', '#'))
                    .join(' + ')}
                </p>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
