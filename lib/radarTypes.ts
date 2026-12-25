export type RadarCategory =
  | 'ai-agents-vibe'
  | 'solopreneur-models'
  | 'ai-marketing-ads'
  | 'solopreneur-cases'

export type RadarItemStatus = 'inbox' | 'saved' | 'archived' | 'dismissed'

export type RadarScanTrigger = 'manual' | 'auto-interval' | 'cron'

export interface RadarCategoryMeta {
  id: RadarCategory
  label: string
  shortLabel: string
  description: string
  accent: string
  badgeClass: string
}

export const RADAR_CATEGORIES: RadarCategoryMeta[] = [
  {
    id: 'ai-agents-vibe',
    label: 'AI Agents & Vibe Coding',
    shortLabel: 'AI Agents & Vibe',
    description: 'เครื่องมือ AI รุ่นใหม่, Agent Workflows, MCP, Vibe Coding และระบบอัตโนมัติแทนทีมงาน',
    accent: 'violet',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  {
    id: 'solopreneur-models',
    label: 'โมเดลหาเงินคนเดียว & Micro-SaaS',
    shortLabel: 'หาเงินคนเดียว & Micro-SaaS',
    description: 'โมเดลธุรกิจคนเดียว, Micro-SaaS, Digital Products, Productized Services และระบบรายได้อัตโนมัติ',
    accent: 'emerald',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    id: 'ai-marketing-ads',
    label: 'การตลาด & ยิงแอดยุค AI',
    shortLabel: 'การตลาด & ยิงแอด AI',
    description: 'กลยุทธ์ยิงแอดยุคใหม่, Performance Marketing, คอนเทนต์ด้วย AI และระบบกระจายช่องทาง',
    accent: 'blue',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    id: 'solopreneur-cases',
    label: 'เคส Solopreneur ไทย & ต่างประเทศ',
    shortLabel: 'เคส Solopreneur',
    description: 'กรณีศึกษาผู้ประกอบการคนเดียวตัวจริง ทั้งไทยและต่างประเทศ พร้อมตัวเลขและบทเรียนที่ใช้ตามได้',
    accent: 'amber',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
]

export const RADAR_CATEGORY_MAP: Record<RadarCategory, RadarCategoryMeta> =
  RADAR_CATEGORIES.reduce(
    (acc, item) => {
      acc[item.id] = item
      return acc
    },
    {} as Record<RadarCategory, RadarCategoryMeta>
  )

export interface RadarSource {
  id: string
  name: string
  url: string
  category: RadarCategory
  kind: 'rss' | 'google-news'
  lang: 'th' | 'en'
  enabled: boolean
  query?: string
  lastFetchedAt?: string
  lastError?: string
}

export interface RadarCeoAngles {
  revenue?: string
  leverage?: string
  content?: string
}

export interface RadarItem {
  id: string
  dedupKey: string
  category: RadarCategory
  title: string
  originalTitle?: string
  url: string
  sourceId: string
  sourceName: string
  lang: 'th' | 'en'
  publishedAt: string
  discoveredAt: string
  score: number // 1-10
  scoreReason: string
  summaryBullets: string[]
  ceoAngles: RadarCeoAngles
  tags: string[]
  status: RadarItemStatus
  promotedNoteId?: string
  promotedAt?: string
  aiAnalyzed: boolean
}

export interface RadarScanRun {
  id: string
  startedAt: string
  finishedAt: string
  durationMs: number
  trigger: RadarScanTrigger
  categoryFilter?: RadarCategory | 'all'
  customQuery?: string
  sourcesScanned: number
  sourcesFailed: number
  candidatesFetched: number
  itemsAdded: number
  duplicatesSkipped: number
  aiMode: 'gemini' | 'fallback'
  error?: string
}

export interface RadarConfig {
  autoScanEnabled: boolean
  intervalHours: number
  minScoreToKeep: number
  maxItemsPerScan: number
  lastScanAt?: string
  nextScanAt?: string
  cronToken: string
}

export interface RadarState {
  version: number
  config: RadarConfig
  sources: RadarSource[]
  items: RadarItem[]
  runs: RadarScanRun[]
}
