'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Radio,
  RefreshCw,
  Loader2,
  Bookmark,
  BookmarkCheck,
  Archive,
  Trash2,
  ExternalLink,
  Brain,
  Copy,
  Check,
  Search,
  Settings2,
  Plus,
  Sparkles,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  TrendingUp,
  Cpu,
  PenLine,
  Eye,
  EyeOff,
  RotateCw,
  Inbox,
  Filter,
} from 'lucide-react'
import {
  RADAR_CATEGORIES,
  RADAR_CATEGORY_MAP,
  type RadarCategory,
  type RadarItem,
  type RadarItemStatus,
  type RadarScanRun,
  type RadarState,
} from '@/lib/radarTypes'

type InboxViewTab = 'inbox' | 'saved' | 'promoted' | 'archived'
type SettingsTab = 'schedule' | 'sources' | 'history'

function formatRelativeThai(iso?: string): string {
  if (!iso) return 'ยังไม่เคยสแกน'
  const diffMs = Date.now() - Date.parse(iso)
  if (!Number.isFinite(diffMs)) return '-'
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'เมื่อสักครู่'
  if (mins < 60) return `${mins} นาทีที่แล้ว`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs} ชม. ที่แล้ว`
  const days = Math.floor(hrs / 24)
  return `${days} วันที่แล้ว`
}

function formatCountdownThai(nextIso?: string, autoEnabled?: boolean): string {
  if (!autoEnabled) return 'ปิดเช็คอัตโนมัติอยู่'
  if (!nextIso) return 'รอสแกนรอบแรก'
  const diffMs = Date.parse(nextIso) - Date.now()
  if (!Number.isFinite(diffMs)) return '-'
  if (diffMs <= 0) return 'ถึงรอบสแกนแล้ว'
  const totalMins = Math.ceil(diffMs / 60000)
  const hrs = Math.floor(totalMins / 60)
  const mins = totalMins % 60
  if (hrs > 0) return `อีก ${hrs} ชม. ${mins} นาที`
  return `อีก ${mins} นาที`
}

function formatThaiDateTime(iso?: string): string {
  if (!iso) return '-'
  try {
    return new Date(iso).toLocaleString('th-TH', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

function getScoreBadgeClass(score: number): string {
  if (score >= 9) return 'bg-rose-600 text-white border-rose-700'
  if (score >= 8) return 'bg-emerald-600 text-white border-emerald-700'
  if (score >= 7) return 'bg-blue-600 text-white border-blue-700'
  return 'bg-slate-100 text-slate-700 border-slate-300'
}

export default function RadarClient({ initialState }: { initialState: RadarState }) {
  const [state, setState] = useState<RadarState>(initialState)
  const [viewTab, setViewTab] = useState<InboxViewTab>('inbox')
  const [selectedCategory, setSelectedCategory] = useState<RadarCategory | 'all'>('all')
  const [minScoreFilter, setMinScoreFilter] = useState<number>(0)
  const [sortBy, setSortBy] = useState<'newest' | 'score'>('newest')
  const [searchQuery, setSearchQuery] = useState('')

  // Live Scan controls
  const [scanCategory, setScanCategory] = useState<RadarCategory | 'all'>('all')
  const [customQuery, setCustomQuery] = useState('')
  const [isScanning, setIsScanning] = useState(false)
  const [scanElapsed, setScanElapsed] = useState(0)
  const [lastBanner, setLastBanner] = useState<{
    type: 'success' | 'error' | 'info'
    text: string
  } | null>(null)

  // Card action states
  const [busyItemId, setBusyItemId] = useState<string | null>(null)
  const [copiedItemId, setCopiedItemId] = useState<string | null>(null)

  // Settings Modal
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('schedule')
  const [savingConfig, setSavingConfig] = useState(false)
  const [showCronToken, setShowCronToken] = useState(false)
  const [copiedCronCmd, setCopiedCronCmd] = useState(false)

  // Add Source Form
  const [newSourceKind, setNewSourceKind] = useState<'google-news' | 'rss'>('google-news')
  const [newSourceName, setNewSourceName] = useState('')
  const [newSourceQueryOrUrl, setNewSourceQueryOrUrl] = useState('')
  const [newSourceCategory, setNewSourceCategory] = useState<RadarCategory>('ai-agents-vibe')
  const [newSourceLang, setNewSourceLang] = useState<'th' | 'en'>('th')
  const [addingSource, setAddingSource] = useState(false)

  // Keep relative countdown fresh
  const [, setTick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 30000)
    return () => clearInterval(t)
  }, [])

  // Scan elapsed seconds timer
  useEffect(() => {
    if (!isScanning) {
      setScanElapsed(0)
      return
    }
    const t = setInterval(() => setScanElapsed((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [isScanning])

  // Auto-check freshness on mount if autoScanEnabled and > intervalHours elapsed since last scan
  useEffect(() => {
    const cfg = state.config
    if (!cfg.autoScanEnabled || !cfg.lastScanAt) return
    const elapsedMs = Date.now() - Date.parse(cfg.lastScanAt)
    const intervalMs = Math.max(1, cfg.intervalHours) * 3600_000
    if (Number.isFinite(elapsedMs) && elapsedMs >= intervalMs && !isScanning) {
      void handleLiveScan({ category: 'all', query: '', silentReason: 'ครบกำหนดรอบ 6 ชม. ระบบสแกนอัปเดตอัตโนมัติให้แล้ว' })
    }
    // Run once on initial open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleLiveScan(opts?: {
    category?: RadarCategory | 'all'
    query?: string
    silentReason?: string
  }) {
    if (isScanning) return
    setIsScanning(true)
    setLastBanner(null)

    const targetCategory = opts?.category ?? scanCategory
    const targetQuery = (opts?.query ?? customQuery).trim()

    try {
      const res = await fetch('/api/radar/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categoryFilter: targetCategory,
          customQuery: targetQuery || undefined,
        }),
      })
      const json = await res.json()
      if (!json?.success) {
        setLastBanner({
          type: 'error',
          text: json?.error || 'สแกนสดไม่สำเร็จ กรุณาลองใหม่อีกครั้ง',
        })
        return
      }

      if (json.state) {
        setState(json.state)
      }
      const run = json.run as RadarScanRun | undefined
      if (run) {
        const modeLabel = run.aiMode === 'gemini' ? 'วิเคราะห์ด้วย Gemini AI' : 'โหมดคัดกรองพื้นฐาน'
        setLastBanner({
          type: run.itemsAdded > 0 ? 'success' : 'info',
          text: `${opts?.silentReason ? `${opts.silentReason} · ` : ''}สแกน ${run.sourcesScanned} แหล่งเสร็จใน ${(run.durationMs / 1000).toFixed(1)} วิ — เพิ่มเข้า Inbox ใหม่ ${run.itemsAdded} เรื่อง (ดึงมา ${run.candidatesFetched}, ข้ามซ้ำ ${run.duplicatesSkipped}, ${modeLabel})`,
        })
        if (run.itemsAdded > 0) {
          setViewTab('inbox')
        }
      }
    } catch (err) {
      setLastBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'เชื่อมต่อระบบสแกนไม่สำเร็จ',
      })
    } finally {
      setIsScanning(false)
    }
  }

  async function handleUpdateStatus(itemId: string, status: RadarItemStatus) {
    setBusyItemId(itemId)
    try {
      const res = await fetch('/api/radar', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update-item-status', itemId, status }),
      })
      const json = await res.json()
      if (json?.success && json.state) {
        setState(json.state)
      }
    } finally {
      setBusyItemId(null)
    }
  }

  async function handlePromoteToBrainStudio(item: RadarItem) {
    setBusyItemId(item.id)
    try {
      const res = await fetch('/api/radar/promote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId: item.id, brainCategory: 'inbox' }),
      })
      const json = await res.json()
      if (!json?.success) {
        setLastBanner({ type: 'error', text: json?.error || 'ส่งเข้า BrainStudio ไม่สำเร็จ' })
        return
      }
      if (json.state) setState(json.state)
      setLastBanner({
        type: 'success',
        text: `ส่ง "${item.title}" เข้า BrainStudio Inbox เรียบร้อยแล้ว`,
      })
    } finally {
      setBusyItemId(null)
    }
  }

  async function handleCopyBrief(item: RadarItem) {
    const cat = RADAR_CATEGORY_MAP[item.category]
    const text = [
      `📡 ${item.title} (${item.score}/10)`,
      `หมวด: ${cat.label} | ที่มา: ${item.sourceName}`,
      '',
      'แก่นสำคัญ:',
      ...item.summaryBullets.map((b) => `- ${b}`),
      '',
      'มุมเอาไปใช้กับ OnePersonCEO:',
      item.ceoAngles.revenue ? `- ทำเงิน: ${item.ceoAngles.revenue}` : null,
      item.ceoAngles.leverage ? `- ลดงานด้วย AI: ${item.ceoAngles.leverage}` : null,
      item.ceoAngles.content ? `- คอนเทนต์/E-book: ${item.ceoAngles.content}` : null,
      '',
      `ลิงก์ต้นฉบับ: ${item.url}`,
    ]
      .filter((line) => line !== null)
      .join('\n')

    try {
      await navigator.clipboard.writeText(text)
      setCopiedItemId(item.id)
      setTimeout(() => setCopiedItemId(null), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  async function handleBulkArchiveLowScore() {
    const res = await fetch('/api/radar', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'bulk-archive-inbox', minScoreBelow: 7 }),
    })
    const json = await res.json()
    if (json?.success && json.state) {
      setState(json.state)
      setLastBanner({
        type: 'info',
        text: 'เก็บรายการคะแนนต่ำกว่า 7 ใน Inbox เข้ากรุเรียบร้อยแล้ว',
      })
    }
  }

  async function handleConfigPatch(patch: Record<string, unknown>) {
    setSavingConfig(true)
    try {
      const res = await fetch('/api/radar', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update-config', ...patch }),
      })
      const json = await res.json()
      if (json?.success && json.state) {
        setState(json.state)
      }
    } finally {
      setSavingConfig(false)
    }
  }

  async function handleToggleSource(sourceId: string, enabled: boolean) {
    const res = await fetch('/api/radar', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle-source', sourceId, enabled }),
    })
    const json = await res.json()
    if (json?.success && json.state) {
      setState(json.state)
    }
  }

  async function handleAddSource(e: React.FormEvent) {
    e.preventDefault()
    if (!newSourceQueryOrUrl.trim()) return
    setAddingSource(true)
    try {
      const res = await fetch('/api/radar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'source',
          kind: newSourceKind,
          name: newSourceName.trim(),
          category: newSourceCategory,
          lang: newSourceLang,
          query: newSourceKind === 'google-news' ? newSourceQueryOrUrl.trim() : undefined,
          url: newSourceKind === 'rss' ? newSourceQueryOrUrl.trim() : undefined,
        }),
      })
      const json = await res.json()
      if (!json?.success) {
        alert(json?.error || 'เพิ่มแหล่งข้อมูลไม่สำเร็จ')
        return
      }
      if (json.state) setState(json.state)
      setNewSourceName('')
      setNewSourceQueryOrUrl('')
    } finally {
      setAddingSource(false)
    }
  }

  async function handleDeleteSource(sourceId: string) {
    const res = await fetch(`/api/radar?sourceId=${encodeURIComponent(sourceId)}`, {
      method: 'DELETE',
    })
    const json = await res.json()
    if (json?.success && json.state) {
      setState(json.state)
    }
  }

  // Counts & Filtered items
  const counts = useMemo(() => {
    let inbox = 0
    let saved = 0
    let promoted = 0
    let archived = 0
    let hotInbox = 0

    const byCategory: Record<RadarCategory, number> = {
      'ai-agents-vibe': 0,
      'solopreneur-models': 0,
      'ai-marketing-ads': 0,
      'solopreneur-cases': 0,
    }

    for (const item of state.items) {
      if (item.status === 'dismissed') continue
      if (item.status === 'inbox') {
        inbox++
        if (item.score >= 8) hotInbox++
      }
      if (item.status === 'saved') saved++
      if (item.status === 'archived') archived++
      if (item.promotedNoteId) promoted++

      const inCurrentView =
        (viewTab === 'inbox' && item.status === 'inbox') ||
        (viewTab === 'saved' && item.status === 'saved') ||
        (viewTab === 'archived' && item.status === 'archived') ||
        (viewTab === 'promoted' && Boolean(item.promotedNoteId))

      if (inCurrentView && byCategory[item.category] !== undefined) {
        byCategory[item.category]++
      }
    }

    return { inbox, saved, promoted, archived, hotInbox, byCategory }
  }, [state.items, viewTab])

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = state.items.filter((item) => {
      if (item.status === 'dismissed') return false
      if (viewTab === 'inbox' && item.status !== 'inbox') return false
      if (viewTab === 'saved' && item.status !== 'saved') return false
      if (viewTab === 'archived' && item.status !== 'archived') return false
      if (viewTab === 'promoted' && !item.promotedNoteId) return false
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false
      if (minScoreFilter > 0 && item.score < minScoreFilter) return false

      if (q) {
        const hay = [
          item.title,
          item.originalTitle || '',
          item.sourceName,
          item.scoreReason,
          ...item.summaryBullets,
          ...item.tags,
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    return list.sort((a, b) => {
      if (sortBy === 'score') {
        return b.score - a.score || Date.parse(b.discoveredAt) - Date.parse(a.discoveredAt)
      }
      return Date.parse(b.discoveredAt) - Date.parse(a.discoveredAt) || b.score - a.score
    })
  }, [state.items, viewTab, selectedCategory, minScoreFilter, searchQuery, sortBy])

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://ebookstudio.aimar.cloud'
  const cronCurlCommand = `curl -sS -X POST "${origin}/api/radar/cron" -H "Authorization: Bearer ${state.config.cronToken}"`
  const crontabLine = `0 */${state.config.intervalHours} * * * ${cronCurlCommand} >/dev/null 2>&1`

  return (
    <div className="min-h-full bg-slate-50/70 pb-16">
      {/* Top Sticky Cockpit Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center shadow-sm shrink-0">
                <Radio size={22} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    OnePersonCEO Radar
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        state.config.autoScanEnabled
                          ? 'bg-emerald-500 animate-pulse'
                          : 'bg-slate-400'
                      }`}
                    />
                    {state.config.autoScanEnabled
                      ? `เช็คอัตโนมัติทุก ${state.config.intervalHours} ชม.`
                      : 'ปิดเช็คอัตโนมัติ'}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-full bg-slate-100 text-slate-600">
                    <Inbox size={12} />
                    Radar Inbox แยกเฉพาะ
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1">
                    <Clock size={13} className="text-slate-400" />
                    สแกนล่าสุด: <strong className="text-slate-700">{formatRelativeThai(state.config.lastScanAt)}</strong>
                  </span>
                  <span>·</span>
                  <span>
                    รอบถัดไป: <strong className="text-blue-700">{formatCountdownThai(state.config.nextScanAt, state.config.autoScanEnabled)}</strong>
                  </span>
                  <span>·</span>
                  <span>
                    แหล่งข่าวเปิดอยู่ {state.sources.filter((s) => s.enabled).length}/{state.sources.length} แหล่ง
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition"
              >
                <Settings2 size={16} />
                ตั้งค่า & แหล่งข่าว
              </button>
              <button
                type="button"
                onClick={() => void handleLiveScan()}
                disabled={isScanning}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 rounded-lg shadow-sm transition cursor-pointer"
              >
                {isScanning ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    กำลังสแกนสด... {scanElapsed}s
                  </>
                ) : (
                  <>
                    <RefreshCw size={16} />
                    สแกนสดตอนนี้
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Live Scan Control Strip (Category / Custom Keyword) */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col md:flex-row items-stretch md:items-center gap-2">
            <div className="flex items-center gap-2 flex-1">
              <select
                value={scanCategory}
                onChange={(e) => setScanCategory(e.target.value as RadarCategory | 'all')}
                className="text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="เลือกหมวดสำหรับสแกนสด"
              >
                <option value="all">สแกนครบทั้ง 4 หมวด</option>
                {RADAR_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    เฉพาะ: {cat.shortLabel}
                  </option>
                ))}
              </select>
              <div className="relative flex-1">
                <Sparkles
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={customQuery}
                  onChange={(e) => setCustomQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !isScanning) {
                      void handleLiveScan()
                    }
                  }}
                  placeholder="เว้นว่างเพื่อสแกนตามฟีดหลัก หรือพิมพ์คำค้นเฉพาะกิจ เช่น MCP, AI Video, Micro-SaaS ไทย..."
                  className="w-full pl-8 pr-8 py-1.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
                {customQuery && (
                  <button
                    type="button"
                    onClick={() => setCustomQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    title="ล้างคำค้น"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
            {customQuery.trim() && (
              <button
                type="button"
                onClick={() => void handleLiveScan()}
                disabled={isScanning}
                className="px-3 py-1.5 text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition"
              >
                สแกนคำค้น &ldquo;{customQuery.trim()}&rdquo;
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-5">
        {/* Feedback Banner */}
        {lastBanner && (
          <div
            className={`flex items-start justify-between gap-3 px-4 py-3 rounded-xl border text-sm ${
              lastBanner.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : lastBanner.type === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : 'bg-blue-50 border-blue-200 text-blue-900'
            }`}
          >
            <div className="flex items-center gap-2">
              {lastBanner.type === 'error' ? (
                <AlertCircle size={17} className="shrink-0 text-rose-600" />
              ) : (
                <CheckCircle2 size={17} className="shrink-0 text-emerald-600" />
              )}
              <span>{lastBanner.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setLastBanner(null)}
              className="text-slate-400 hover:text-slate-600"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setViewTab('inbox')}
            className={`text-left p-4 rounded-xl border bg-white transition ${
              viewTab === 'inbox'
                ? 'border-blue-400 ring-2 ring-blue-100'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="text-xs font-medium text-slate-500">รอคัดกรองใน Radar Inbox</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">{counts.inbox}</span>
              <span className="text-xs text-slate-500">เรื่องใหม่</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setViewTab('inbox')
              setMinScoreFilter(8)
            }}
            className="text-left p-4 rounded-xl border border-slate-200 bg-white hover:border-emerald-300 transition"
          >
            <div className="text-xs font-medium text-slate-500">ไฮไลต์เด็ดใน Inbox (≥ 8/10)</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-emerald-600">{counts.hotInbox}</span>
              <span className="text-xs text-slate-500">น่าหยิบใช้ทันที</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setViewTab('saved')}
            className={`text-left p-4 rounded-xl border bg-white transition ${
              viewTab === 'saved'
                ? 'border-amber-400 ring-2 ring-amber-100'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="text-xs font-medium text-slate-500">เก็บไว้ใช้ (Saved)</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-amber-600">{counts.saved}</span>
              <span className="text-xs text-slate-500">รายการโปรด</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setViewTab('promoted')}
            className={`text-left p-4 rounded-xl border bg-white transition ${
              viewTab === 'promoted'
                ? 'border-indigo-400 ring-2 ring-indigo-100'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="text-xs font-medium text-slate-500">ส่งเข้า BrainStudio แล้ว</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-indigo-600">{counts.promoted}</span>
              <span className="text-xs text-slate-500">ต่อยอดใน P.A.R.A.</span>
            </div>
          </button>
        </div>

        {/* Dedicated Inbox Tabs + Filter Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'inbox', label: 'Inbox ใหม่', count: counts.inbox },
                  { id: 'saved', label: 'เก็บไว้ใช้', count: counts.saved },
                  { id: 'promoted', label: 'ส่งเข้า BrainStudio แล้ว', count: counts.promoted },
                  { id: 'archived', label: 'เก็บเข้ากรุ', count: counts.archived },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    viewTab === tab.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.2 text-xs rounded-full ${
                      viewTab === tab.id
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            {viewTab === 'inbox' && counts.inbox > 0 && (
              <button
                type="button"
                onClick={() => void handleBulkArchiveLowScore()}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 inline-flex items-center gap-1 px-2.5 py-1 rounded-md hover:bg-slate-100 transition"
              >
                <Archive size={13} />
                เก็บเรื่องคะแนน &lt; 7 เข้ากรุ
              </button>
            )}
          </div>

          {/* 4 Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition ${
                selectedCategory === 'all'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
              }`}
            >
              ทุกหมวดหมู่
            </button>
            {RADAR_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition ${
                    active
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-[11px] px-1.5 py-0.2 rounded-full ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {counts.byCategory[cat.id]}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Search + Score + Sort */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาใน Radar Inbox (พาดหัว, แหล่งข่าว, แท็ก)..."
                className="w-full pl-9 pr-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-1 text-xs text-slate-500">
                <Filter size={13} />
                <select
                  value={minScoreFilter}
                  onChange={(e) => setMinScoreFilter(Number(e.target.value))}
                  className="text-xs sm:text-sm border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700"
                >
                  <option value={0}>ทุกคะแนน</option>
                  <option value={7}>คะแนน ≥ 7 (น่าสนใจ)</option>
                  <option value={8}>คะแนน ≥ 8 (เด็ดมาก)</option>
                  <option value={9}>คะแนน ≥ 9 (เปลี่ยนเกม)</option>
                </select>
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'newest' | 'score')}
                className="text-xs sm:text-sm border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700"
              >
                <option value="newest">เรียงตามล่าสุด</option>
                <option value="score">เรียงตามคะแนนสูงสุด</option>
              </select>
            </div>
          </div>
        </div>

        {/* Feed Cards or Empty State */}
        {filteredItems.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Radio size={28} />
            </div>
            <div className="space-y-1 max-w-md mx-auto">
              <h3 className="text-lg font-bold text-slate-900">
                {state.items.length === 0
                  ? 'ยังไม่มีข้อมูลใน Radar Inbox'
                  : 'ไม่พบรายการที่ตรงกับตัวกรองตอนนี้'}
              </h3>
              <p className="text-sm text-slate-500">
                {state.items.length === 0
                  ? 'กดปุ่ม “สแกนสดรอบแรก” เพื่อให้เรดาร์ดึงข่าวสดทั้ง 4 หมวดของ OnePersonCEO และสรุปเป็นการ์ดภาษาไทยให้ทันที'
                  : 'ลองสลับแท็บ, ล้างตัวกรองคะแนน/หมวดหมู่ หรือกด “สแกนสดตอนนี้” เพื่อดึงข่าวรอบใหม่'}
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => void handleLiveScan({ category: 'all', query: '' })}
                disabled={isScanning}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition cursor-pointer"
              >
                {isScanning ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    กำลังสแกนสด... {scanElapsed}s
                  </>
                ) : (
                  <>
                    <RefreshCw size={16} />
                    {state.items.length === 0 ? 'สแกนสดรอบแรกเลย' : 'สแกนสดตอนนี้'}
                  </>
                )}
              </button>
              {(selectedCategory !== 'all' || minScoreFilter > 0 || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all')
                    setMinScoreFilter(0)
                    setSearchQuery('')
                  }}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
                >
                  ล้างตัวกรองทั้งหมด
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredItems.map((item) => {
              const catMeta = RADAR_CATEGORY_MAP[item.category]
              const isBusy = busyItemId === item.id

              return (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-blue-200 hover:shadow-sm transition"
                >
                  {/* Top Meta Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 text-xs font-bold rounded-full border ${getScoreBadgeClass(
                          item.score
                        )}`}
                      >
                        {item.score}/10
                      </span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full border ${catMeta.badgeClass}`}
                      >
                        {catMeta.label}
                      </span>
                      <span className="px-2 py-0.5 text-[11px] font-medium rounded-full bg-slate-100 text-slate-600">
                        {item.lang === 'th' ? 'ไทย' : 'EN'}
                      </span>
                      {item.aiAnalyzed && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-full bg-indigo-50 text-indigo-700">
                          <Sparkles size={11} />
                          AI สรุปแล้ว
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span className="font-medium text-slate-600 truncate max-w-[240px]">
                        {item.sourceName}
                      </span>
                      <span>·</span>
                      <span title={formatThaiDateTime(item.publishedAt)}>
                        {formatRelativeThai(item.publishedAt)}
                      </span>
                    </div>
                  </div>

                  {/* Headline & Original Link */}
                  <div className="space-y-1">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-start gap-2 text-lg font-bold text-slate-900 hover:text-blue-700 leading-snug"
                    >
                      <span>{item.title}</span>
                      <ExternalLink
                        size={16}
                        className="shrink-0 mt-1 text-slate-400 group-hover:text-blue-600"
                      />
                    </a>
                    {item.originalTitle && (
                      <p className="text-xs text-slate-400">{item.originalTitle}</p>
                    )}
                  </div>

                  {/* 3-Line Thai Summary Bullets */}
                  <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
                    {item.summaryBullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 shrink-0" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  {/* OnePersonCEO Actionable Angles */}
                  {(item.ceoAngles.revenue ||
                    item.ceoAngles.leverage ||
                    item.ceoAngles.content) && (
                    <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        มุมเอาไปใช้กับ OnePersonCEO
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                        {item.ceoAngles.revenue && (
                          <div className="p-2.5 rounded-lg bg-white border border-emerald-100">
                            <div className="font-semibold text-emerald-700 flex items-center gap-1 mb-1">
                              <TrendingUp size={13} />
                              มุมทำเงิน / สินค้า
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                              {item.ceoAngles.revenue}
                            </p>
                          </div>
                        )}
                        {item.ceoAngles.leverage && (
                          <div className="p-2.5 rounded-lg bg-white border border-violet-100">
                            <div className="font-semibold text-violet-700 flex items-center gap-1 mb-1">
                              <Cpu size={13} />
                              มุมลดงานด้วย AI
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                              {item.ceoAngles.leverage}
                            </p>
                          </div>
                        )}
                        {item.ceoAngles.content && (
                          <div className="p-2.5 rounded-lg bg-white border border-blue-100">
                            <div className="font-semibold text-blue-700 flex items-center gap-1 mb-1">
                              <PenLine size={13} />
                              มุมคอนเทนต์ / E-book
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                              {item.ceoAngles.content}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Footer: Score Reason, Tags & Actions */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="space-y-1.5">
                      <p className="text-xs text-slate-500">
                        <strong className="text-slate-700">เหตุผลคะแนน:</strong> {item.scoreReason}
                      </p>
                      {item.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 text-[11px] bg-slate-100 text-slate-600 rounded-md"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {item.status !== 'saved' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleUpdateStatus(item.id, 'saved')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition"
                        >
                          <Bookmark size={13} />
                          เก็บไว้ใช้
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleUpdateStatus(item.id, 'inbox')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition"
                        >
                          <BookmarkCheck size={13} />
                          เก็บไว้แล้ว
                        </button>
                      )}

                      {item.promotedNoteId ? (
                        <Link
                          href="/brain-studio"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition"
                        >
                          <Brain size={13} />
                          อยู่ใน BrainStudio แล้ว
                        </Link>
                      ) : (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handlePromoteToBrainStudio(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 bg-white hover:bg-indigo-50 border border-indigo-200 rounded-lg transition"
                        >
                          <Brain size={13} />
                          ส่งเข้า BrainStudio
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => void handleCopyBrief(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition"
                      >
                        {copiedItemId === item.id ? (
                          <>
                            <Check size={13} className="text-emerald-600" />
                            คัดลอกแล้ว
                          </>
                        ) : (
                          <>
                            <Copy size={13} />
                            คัดลอกบรีฟ
                          </>
                        )}
                      </button>

                      {item.status !== 'archived' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleUpdateStatus(item.id, 'archived')}
                          className="inline-flex items-center gap-1 px-2 py-1.5 text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition"
                          title="เก็บเข้ากรุ"
                        >
                          <Archive size={14} />
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleUpdateStatus(item.id, 'dismissed')}
                        className="inline-flex items-center gap-1 px-2 py-1.5 text-xs text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="ซ่อนรายการนี้"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      {/* Settings, Sources & 6-Hour Cron Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  ตั้งค่า OnePersonCEO Radar & รอบเช็คทุก 6 ชม.
                </h2>
                <p className="text-xs text-slate-500">
                  จัดการความถี่สแกนอัตโนมัติ, แหล่งข่าวทั้ง 4 หมวด และประวัติการสแกน
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Sub-tabs */}
            <div className="px-6 pt-3 border-b border-slate-100 flex items-center gap-2">
              {(
                [
                  { id: 'schedule', label: 'ตั้งค่าทุก 6 ชม. & Cron' },
                  { id: 'sources', label: `แหล่งข้อมูล (${state.sources.length})` },
                  { id: 'history', label: `ประวัติการสแกน (${state.runs.length})` },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSettingsTab(t.id)}
                  className={`px-3 py-2 text-sm font-medium border-b-2 transition ${
                    settingsTab === t.id
                      ? 'border-blue-600 text-blue-700'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              {settingsTab === 'schedule' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50/70">
                      <div>
                        <div className="text-sm font-semibold text-slate-900">
                          เปิดสแกนอัตโนมัติตามรอบเวลา
                        </div>
                        <div className="text-xs text-slate-500">
                          ระบบเซิร์ฟเวอร์จะตรวจเช็คและดึงข่าวให้อัตโนมัติ
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={state.config.autoScanEnabled}
                        disabled={savingConfig}
                        onChange={(e) =>
                          void handleConfigPatch({ autoScanEnabled: e.target.checked })
                        }
                        className="w-5 h-5 accent-blue-600"
                      />
                    </label>

                    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70">
                      <div className="text-sm font-semibold text-slate-900 mb-1.5">
                        ความถี่ในการเช็ค (ชั่วโมง)
                      </div>
                      <select
                        value={state.config.intervalHours}
                        disabled={savingConfig}
                        onChange={(e) =>
                          void handleConfigPatch({ intervalHours: Number(e.target.value) })
                        }
                        className="w-full text-sm bg-white border border-slate-300 rounded-lg px-3 py-1.5"
                      >
                        <option value={3}>ทุก 3 ชั่วโมง</option>
                        <option value={6}>ทุก 6 ชั่วโมง (แนะนำ)</option>
                        <option value={12}>ทุก 12 ชั่วโมง</option>
                        <option value={24}>วันละ 1 ครั้ง (24 ชั่วโมง)</option>
                      </select>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70">
                      <div className="text-sm font-semibold text-slate-900 mb-1.5">
                        คะแนนขั้นต่ำที่จะเก็บเข้า Inbox
                      </div>
                      <select
                        value={state.config.minScoreToKeep}
                        disabled={savingConfig}
                        onChange={(e) =>
                          void handleConfigPatch({ minScoreToKeep: Number(e.target.value) })
                        }
                        className="w-full text-sm bg-white border border-slate-300 rounded-lg px-3 py-1.5"
                      >
                        <option value={5}>≥ 5/10 (กว้าง — เก็บเยอะ)</option>
                        <option value={6}>≥ 6/10 (สมดุล — แนะนำ)</option>
                        <option value={7}>≥ 7/10 (เข้มข้น — เฉพาะเรื่องดี)</option>
                        <option value={8}>≥ 8/10 (คัดพิเศษ — เฉพาะเรื่องเด็ด)</option>
                      </select>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70">
                      <div className="text-sm font-semibold text-slate-900 mb-1.5">
                        จำนวนสูงสุดที่เพิ่มต่อรอบสแกน
                      </div>
                      <select
                        value={state.config.maxItemsPerScan}
                        disabled={savingConfig}
                        onChange={(e) =>
                          void handleConfigPatch({ maxItemsPerScan: Number(e.target.value) })
                        }
                        className="w-full text-sm bg-white border border-slate-300 rounded-lg px-3 py-1.5"
                      >
                        <option value={10}>10 เรื่อง / รอบ</option>
                        <option value={16}>16 เรื่อง / รอบ (แนะนำ)</option>
                        <option value={24}>24 เรื่อง / รอบ</option>
                      </select>
                    </div>
                  </div>

                  {/* External Cron Instructions */}
                  <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/60 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-blue-950">
                          Cron Endpoint สำหรับยิงปลุกทุก {state.config.intervalHours} ชม. (เสริมความชัวร์ 100%)
                        </h3>
                        <p className="text-xs text-blue-800/80 mt-0.5">
                          แอปมีตัวจับเวลาในเซิร์ฟเวอร์ทำงานให้อยู่แล้ว แต่ถ้าต้องการความชัวร์แม้รีสตาร์ตเซิร์ฟเวอร์ สามารถตั้ง crontab บน Linux หรือ GitHub Actions ยิงมาที่ URL นี้ได้ทันที
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                        <span>Crontab / cURL Command</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setShowCronToken((v) => !v)}
                            className="inline-flex items-center gap-1 text-blue-700 hover:underline"
                          >
                            {showCronToken ? <EyeOff size={13} /> : <Eye size={13} />}
                            {showCronToken ? 'ซ่อน Token' : 'แสดง Token'}
                          </button>
                          <button
                            type="button"
                            disabled={savingConfig}
                            onClick={() => void handleConfigPatch({ rotateCronToken: true })}
                            className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900"
                          >
                            <RotateCw size={12} />
                            สร้าง Token ใหม่
                          </button>
                        </div>
                      </div>
                      <pre className="p-3 rounded-lg bg-slate-900 text-slate-100 text-xs overflow-x-auto">
                        {showCronToken
                          ? crontabLine
                          : crontabLine.replace(state.config.cronToken, '••••••••••••••••••••••••')}
                      </pre>
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(crontabLine)
                          setCopiedCronCmd(true)
                          setTimeout(() => setCopiedCronCmd(false), 1800)
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-blue-200 text-blue-700 rounded-lg hover:bg-blue-50"
                      >
                        {copiedCronCmd ? <Check size={13} /> : <Copy size={13} />}
                        {copiedCronCmd ? 'คัดลอกคำสั่ง Crontab แล้ว' : 'คัดลอกคำสั่ง Crontab'}
                      </button>
                    </div>
                  </div>
                </>
              )}

              {settingsTab === 'sources' && (
                <div className="space-y-5">
                  {/* Add New Source Form */}
                  <form
                    onSubmit={handleAddSource}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3"
                  >
                    <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <Plus size={16} className="text-blue-600" />
                      เพิ่มแหล่งข่าวหรือคำค้นที่อยากให้เรดาร์จับตา
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <select
                        value={newSourceKind}
                        onChange={(e) =>
                          setNewSourceKind(e.target.value as 'google-news' | 'rss')
                        }
                        className="text-xs sm:text-sm bg-white border border-slate-300 rounded-lg px-2.5 py-2"
                      >
                        <option value="google-news">คำค้น Google News (ง่ายสุด)</option>
                        <option value="rss">RSS / Atom Feed URL</option>
                      </select>

                      <select
                        value={newSourceCategory}
                        onChange={(e) => setNewSourceCategory(e.target.value as RadarCategory)}
                        className="text-xs sm:text-sm bg-white border border-slate-300 rounded-lg px-2.5 py-2"
                      >
                        {RADAR_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.shortLabel}
                          </option>
                        ))}
                      </select>

                      <select
                        value={newSourceLang}
                        onChange={(e) => setNewSourceLang(e.target.value as 'th' | 'en')}
                        className="text-xs sm:text-sm bg-white border border-slate-300 rounded-lg px-2.5 py-2"
                      >
                        <option value="th">ภาษาไทย (TH)</option>
                        <option value="en">ภาษาอังกฤษ (EN)</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={newSourceName}
                        onChange={(e) => setNewSourceName(e.target.value)}
                        placeholder="ชื่อแหล่งข่าว (ไม่ใส่ก็ได้ ระบบตั้งให้)"
                        className="text-sm bg-white border border-slate-300 rounded-lg px-3 py-2"
                      />
                      <input
                        type="text"
                        required
                        value={newSourceQueryOrUrl}
                        onChange={(e) => setNewSourceQueryOrUrl(e.target.value)}
                        placeholder={
                          newSourceKind === 'google-news'
                            ? 'คำค้น เช่น "AI Automation" OR "หาเงินออนไลน์"'
                            : 'https://example.com/feed.xml'
                        }
                        className="text-sm bg-white border border-slate-300 rounded-lg px-3 py-2"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={addingSource}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg disabled:opacity-60"
                    >
                      {addingSource ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                      เพิ่มเข้าเรดาร์
                    </button>
                  </form>

                  {/* Sources List */}
                  <div className="space-y-2">
                    {state.sources.map((src) => {
                      const cat = RADAR_CATEGORY_MAP[src.category]
                      return (
                        <div
                          key={src.id}
                          className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3 bg-white"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-slate-900 truncate">
                                {src.name}
                              </span>
                              <span
                                className={`px-2 py-0.5 text-[10px] font-semibold rounded-full border ${cat.badgeClass}`}
                              >
                                {cat.shortLabel}
                              </span>
                              <span className="px-1.5 py-0.5 text-[10px] rounded bg-slate-100 text-slate-600 uppercase">
                                {src.lang}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-400 truncate mt-0.5">
                              {src.query ? `คำค้น: ${src.query}` : src.url}
                            </div>
                            {src.lastError && (
                              <div className="text-[11px] text-rose-600 mt-0.5">
                                ล่าสุดผิดพลาด: {src.lastError}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <input
                              type="checkbox"
                              checked={src.enabled}
                              onChange={(e) => void handleToggleSource(src.id, e.target.checked)}
                              className="w-4 h-4 accent-blue-600"
                              title="เปิด/ปิดแหล่งข่าว"
                            />
                            <button
                              type="button"
                              onClick={() => void handleDeleteSource(src.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                              title="ลบแหล่งข่าว"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {settingsTab === 'history' && (
                <div className="space-y-2">
                  {state.runs.length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-8">
                      ยังไม่มีประวัติการสแกน กดปุ่ม “สแกนสดตอนนี้” เพื่อเริ่มรอบแรกได้เลย
                    </p>
                  ) : (
                    state.runs.map((run) => (
                      <div
                        key={run.id}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div className="space-y-0.5">
                          <div className="font-semibold text-slate-800 flex items-center gap-2">
                            <span>{formatThaiDateTime(run.finishedAt)}</span>
                            <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                              {run.trigger === 'manual'
                                ? 'สแกนสด'
                                : run.trigger === 'cron'
                                  ? 'Cron 6 ชม.'
                                  : 'อัตโนมัติ 6 ชม.'}
                            </span>
                            {run.customQuery && (
                              <span className="text-indigo-700">คำค้น: &ldquo;{run.customQuery}&rdquo;</span>
                            )}
                          </div>
                          <div className="text-slate-500">
                            แหล่งข่าว {run.sourcesScanned} (พลาด {run.sourcesFailed}) · ดึงมา{' '}
                            {run.candidatesFetched} · ข้ามซ้ำ {run.duplicatesSkipped} ·{' '}
                            {run.aiMode === 'gemini' ? 'Gemini AI' : 'คัดกรองพื้นฐาน'}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                            +{run.itemsAdded} ใหม่
                          </span>
                          <span className="text-slate-400">
                            {(run.durationMs / 1000).toFixed(1)}s
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
