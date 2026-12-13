'use client'

import { useId, useState } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Clock,
  Film,
  Link2,
  Play,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { parseVideoEmbedUrl } from '@/lib/threeBrainAcademyData'
import type { AcademyMission } from '@/lib/threeBrainAcademyTypes'

interface MissionVideoPlayerProps {
  mission: AcademyMission
  customUrl: string
  videoWatched: boolean
  presenterMode: boolean
  onSaveUrl: (missionId: string, url: string) => Promise<{ ok: boolean; error?: string }>
  onMarkWatched: () => void
}

export default function MissionVideoPlayer({
  mission,
  customUrl,
  videoWatched,
  presenterMode,
  onSaveUrl,
  onMarkWatched,
}: MissionVideoPlayerProps) {
  const urlInputId = useId()
  const activeUrl = (customUrl || mission.video.defaultUrl || '').trim()
  const parsed = parseVideoEmbedUrl(activeUrl)

  const [activeChapterIdx, setActiveChapterIdx] = useState(0)
  const [scriptOpen, setScriptOpen] = useState(presenterMode)
  const [urlEditorOpen, setUrlEditorOpen] = useState(false)
  const [draftUrl, setDraftUrl] = useState(customUrl)
  const [savingUrl, setSavingUrl] = useState(false)
  const [urlMessage, setUrlMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [quizFeedback, setQuizFeedback] = useState<{
    passed: boolean
    text: string
  } | null>(null)

  async function handleUrlSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = draftUrl.trim()
    if (trimmed) {
      const check = parseVideoEmbedUrl(trimmed)
      if (check.kind === 'invalid' || check.kind === 'none') {
        setUrlMessage({
          type: 'error',
          text: 'ลิงก์ไม่รองรับ กรุณาใช้ลิงก์ YouTube, Vimeo, Loom หรือไฟล์ .mp4/.webm/.mov ที่ถูกต้อง',
        })
        return
      }
    }
    setSavingUrl(true)
    setUrlMessage(null)
    try {
      const res = await onSaveUrl(mission.id, trimmed)
      if (res.ok) {
        setUrlMessage({
          type: 'success',
          text: trimmed
            ? 'บันทึกลิงก์คลิปวิดีโอเรียบร้อยแล้ว'
            : 'ล้างลิงก์คลิปวิดีโอเรียบร้อยแล้ว',
        })
        setUrlEditorOpen(false)
      } else {
        setUrlMessage({
          type: 'error',
          text: res.error || 'ไม่สามารถบันทึกลิงก์วิดีโอได้',
        })
      }
    } finally {
      setSavingUrl(false)
    }
  }

  async function handleClearUrl() {
    setDraftUrl('')
    setSavingUrl(true)
    setUrlMessage(null)
    try {
      const res = await onSaveUrl(mission.id, '')
      if (res.ok) {
        setUrlMessage({
          type: 'success',
          text: 'ล้างลิงก์คลิปวิดีโอเรียบร้อยแล้ว',
        })
      } else {
        setUrlMessage({
          type: 'error',
          text: res.error || 'ไม่สามารถล้างลิงก์วิดีโอได้',
        })
      }
    } finally {
      setSavingUrl(false)
    }
  }

  function handleOptionSelect(idx: number) {
    setSelectedOption(idx)
    if (idx === mission.video.pauseCorrectIndex) {
      setQuizFeedback({
        passed: true,
        text: mission.video.pauseExplanation,
      })
      onMarkWatched()
    } else {
      setQuizFeedback({
        passed: false,
        text: 'ยังไม่ตรงจุดสำคัญ ลองทบทวน Chapter ด้านบนแล้วเลือกคำตอบใหม่อีกครั้ง',
      })
    }
  }

  return (
    <div className="space-y-4">
      {/* Top Player / Video Studio Card */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        {parsed.kind === 'iframe' && parsed.embedUrl ? (
          <div className="aspect-video w-full bg-slate-950">
            <iframe
              src={parsed.embedUrl}
              title={mission.video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          </div>
        ) : parsed.kind === 'video' && parsed.embedUrl ? (
          <video
            controls
            playsInline
            className="w-full aspect-video bg-black"
            src={parsed.embedUrl}
          />
        ) : (
          <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold">
                  <Film className="w-3.5 h-3.5" aria-hidden="true" />
                  Video Mini-Lesson Studio Card · {mission.video.durationLabel}
                </div>
                <h3 className="text-lg sm:text-xl font-bold leading-snug">
                  {mission.video.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  ช่องวิดีโอนี้พร้อมรองรับคลิปสอนจริงของ{' '}
                  <strong className="text-amber-300">อาจารย์โอ๋ · เสวิญ</strong>{' '}
                  (รองรับ YouTube, Vimeo, Loom หรือไฟล์ <code className="text-blue-200">.mp4</code>)
                  — กดดู Chapter ด้านล่างหรือแนบลิงก์คลิปได้ทันที
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDraftUrl(customUrl)
                  setUrlEditorOpen((v) => !v)
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
              >
                <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                แนบลิงก์คลิปอาจารย์โอ๋
              </button>
            </div>

            {/* Clickable 3-chapter preview inside studio card */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-5">
              {mission.video.chapters.map((ch, idx) => {
                const isActive = activeChapterIdx === idx
                return (
                  <button
                    key={ch.time}
                    type="button"
                    onClick={() => setActiveChapterIdx(idx)}
                    className={`text-left rounded-xl p-3 border transition-all motion-reduce:transition-none cursor-pointer ${
                      isActive
                        ? 'bg-white/15 border-amber-400/70 shadow-xs'
                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                      <Play className="w-3 h-3" aria-hidden="true" />
                      <span>{ch.time}</span>
                    </div>
                    <div className="text-xs font-bold text-white mt-1">
                      {ch.label}
                    </div>
                    <div className="text-[11px] text-slate-300 mt-1 line-clamp-2">
                      {ch.takeaway}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Toolbar + URL Editor */}
        <div className="p-4 bg-slate-50/70 border-t border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                <Clock className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                {mission.video.durationLabel}
              </span>
              {parsed.providerLabel && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800">
                  {parsed.providerLabel}
                </span>
              )}
              {videoWatched && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  ดูคลิป & ผ่าน Pause Check แล้ว (+20 XP)
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraftUrl(customUrl)
                  setUrlEditorOpen((v) => !v)
                }}
                aria-expanded={urlEditorOpen}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                แนบ / แก้ไขลิงก์คลิปวิดีโอ
              </button>

              <button
                type="button"
                onClick={() => setScriptOpen((v) => !v)}
                aria-expanded={scriptOpen}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-900 cursor-pointer"
              >
                <Clapperboard className="w-3.5 h-3.5" aria-hidden="true" />
                สคริปต์ถ่ายทำคลิปสำหรับอาจารย์โอ๋
                {scriptOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {urlEditorOpen && (
            <form
              onSubmit={handleUrlSubmit}
              className="rounded-xl border border-blue-200 bg-white p-3.5 space-y-2.5"
            >
              <label
                htmlFor={urlInputId}
                className="block text-xs font-bold text-slate-800"
              >
                ลิงก์วิดีโอ (YouTube, Vimeo, Loom หรือไฟล์ .mp4 / /api/uploads/...)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id={urlInputId}
                  type="url"
                  inputMode="url"
                  value={draftUrl}
                  onChange={(e) => {
                    setDraftUrl(e.target.value)
                    if (urlMessage) setUrlMessage(null)
                  }}
                  placeholder="https://www.youtube.com/watch?v=... หรือ https://www.loom.com/share/..."
                  className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={savingUrl}
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                  >
                    {savingUrl ? 'กำลังบันทึก...' : 'บันทึกลิงก์'}
                  </button>
                  {customUrl && (
                    <button
                      type="button"
                      disabled={savingUrl}
                      onClick={handleClearUrl}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 hover:bg-red-50 hover:text-red-700 hover:border-red-200 text-xs font-semibold text-slate-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ล้าง
                    </button>
                  )}
                </div>
              </div>
            </form>
          )}

          <div aria-live="polite" className="min-h-[1rem]">
            {urlMessage && (
              <p
                className={`text-xs font-semibold px-3 py-2 rounded-lg ${
                  urlMessage.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {urlMessage.text}
              </p>
            )}
          </div>

          {/* 3 Timestamped Video Chapters (always displayed) */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              สารบัญช่วงเวลาในคลิป (3 Video Chapters)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {mission.video.chapters.map((chapter, idx) => {
                const isActive = activeChapterIdx === idx
                return (
                  <button
                    key={chapter.time}
                    type="button"
                    onClick={() => setActiveChapterIdx(idx)}
                    className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-blue-50 border-blue-300'
                        : 'bg-white border-slate-200 hover:border-blue-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white text-[11px] font-mono font-bold">
                        {chapter.time}
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        {chapter.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {chapter.takeaway}
                    </p>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Collapsible Script Outline for Instructor */}
          {scriptOpen && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                <Clapperboard className="w-4 h-4" aria-hidden="true" />
                <span>สคริปต์ถ่ายทำคลิปสำหรับอาจารย์โอ๋ ({mission.video.durationLabel})</span>
              </div>
              <ol className="list-decimal list-inside space-y-1.5 text-xs text-amber-950 leading-relaxed">
                {mission.video.scriptOutline.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>

      {/* Pause & Check (+20 XP) */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/40 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" aria-hidden="true" />
            <h4 className="text-sm font-bold text-slate-900">
              Pause & Check — ทบทวนความเข้าใจจากคลิป (+20 XP)
            </h4>
          </div>
          {!videoWatched && (
            <button
              type="button"
              onClick={onMarkWatched}
              className="text-xs font-semibold text-blue-700 hover:text-blue-900 underline cursor-pointer"
            >
              ดูสดพร้อมอาจารย์โอ๋จบแล้ว (รับ +20 XP)
            </button>
          )}
        </div>

        <p className="text-sm font-semibold text-slate-800">
          {mission.video.pauseQuestion}
        </p>

        <div className="space-y-2">
          {mission.video.pauseOptions.map((opt, idx) => {
            const isSelected = selectedOption === idx
            const isCorrect = idx === mission.video.pauseCorrectIndex
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleOptionSelect(idx)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer flex items-start gap-2.5 ${
                  isSelected && isCorrect
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                    : isSelected && !isCorrect
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : 'bg-white border-slate-200 hover:border-blue-300 text-slate-800'
                }`}
              >
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full border border-slate-300 text-[11px] font-bold shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{opt}</span>
              </button>
            )
          })}
        </div>

        <div aria-live="polite">
          {quizFeedback && (
            <div
              className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed font-medium ${
                quizFeedback.passed
                  ? 'bg-emerald-100/80 text-emerald-900 border border-emerald-200'
                  : 'bg-amber-100/80 text-amber-900 border border-amber-200'
              }`}
            >
              {quizFeedback.passed ? '✅ ถูกต้อง! ' : '💡 '}
              {quizFeedback.text}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
