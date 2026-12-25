import path from 'path'
import crypto from 'crypto'
import { existsSync } from 'fs'
import { mkdir, readFile, writeFile } from 'fs/promises'
import type {
  RadarCategory,
  RadarConfig,
  RadarItem,
  RadarItemStatus,
  RadarScanRun,
  RadarSource,
  RadarState,
} from './radarTypes'

const DB_DIR = path.join(process.cwd(), 'public', 'uploads', 'db')
const RADAR_STATE_FILE = path.join(DB_DIR, 'radar_state.json')
const CURRENT_SCHEMA_VERSION = 1

export function buildGoogleNewsRssUrl(query: string, lang: 'th' | 'en'): string {
  const encoded = encodeURIComponent(query.trim())
  if (lang === 'th') {
    return `https://news.google.com/rss/search?q=${encoded}&hl=th&gl=TH&ceid=TH:th`
  }
  return `https://news.google.com/rss/search?q=${encoded}&hl=en-US&gl=US&ceid=US:en`
}

export function createDefaultRadarSources(): RadarSource[] {
  return [
    // 1. AI Agents & Vibe Coding
    {
      id: 'src-gnews-en-agents',
      name: 'Google News (EN): AI Agents & Vibe Coding',
      url: buildGoogleNewsRssUrl(
        '"AI agents" OR "vibe coding" OR "Claude Code" OR "MCP server" OR "agentic workflow"',
        'en'
      ),
      category: 'ai-agents-vibe',
      kind: 'google-news',
      lang: 'en',
      query: '"AI agents" OR "vibe coding" OR "Claude Code" OR "MCP server" OR "agentic workflow"',
      enabled: true,
    },
    {
      id: 'src-gnews-th-agents',
      name: 'Google News (ไทย): AI Agent & Vibe Coding',
      url: buildGoogleNewsRssUrl(
        '"AI Agent" OR "Vibe Coding" OR "สร้างแอปด้วย AI" OR "เอไอทำงานแทน"',
        'th'
      ),
      category: 'ai-agents-vibe',
      kind: 'google-news',
      lang: 'th',
      query: '"AI Agent" OR "Vibe Coding" OR "สร้างแอปด้วย AI" OR "เอไอทำงานแทน"',
      enabled: true,
    },
    {
      id: 'src-hn-agents',
      name: 'Hacker News: AI Agents & Coding',
      url: 'https://hnrss.org/newest?q=AI+agent+OR+vibe+coding+OR+MCP&points=25',
      category: 'ai-agents-vibe',
      kind: 'rss',
      lang: 'en',
      enabled: true,
    },
    {
      id: 'src-github-ai',
      name: 'GitHub Blog: AI & Developer Tools',
      url: 'https://github.blog/ai-and-ml/feed/',
      category: 'ai-agents-vibe',
      kind: 'rss',
      lang: 'en',
      enabled: true,
    },

    // 2. โมเดลหาเงินคนเดียว & Micro-SaaS
    {
      id: 'src-gnews-en-microsaas',
      name: 'Google News (EN): One-Person Business & Micro-SaaS',
      url: buildGoogleNewsRssUrl(
        '"one-person business" OR "micro SaaS" OR "solopreneur" AI revenue',
        'en'
      ),
      category: 'solopreneur-models',
      kind: 'google-news',
      lang: 'en',
      query: '"one-person business" OR "micro SaaS" OR "solopreneur" AI revenue',
      enabled: true,
    },
    {
      id: 'src-gnews-th-microsaas',
      name: 'Google News (ไทย): ธุรกิจคนเดียว & หาเงินด้วย AI',
      url: buildGoogleNewsRssUrl(
        '"ธุรกิจคนเดียว" OR "Micro SaaS" OR "หารายได้ด้วย AI" OR "ดิจิทัลโปรดักต์"',
        'th'
      ),
      category: 'solopreneur-models',
      kind: 'google-news',
      lang: 'th',
      query: '"ธุรกิจคนเดียว" OR "Micro SaaS" OR "หารายได้ด้วย AI" OR "ดิจิทัลโปรดักต์"',
      enabled: true,
    },
    {
      id: 'src-hn-show',
      name: 'Hacker News: Show HN (เครื่องมือ & SaaS ใหม่)',
      url: 'https://hnrss.org/show?points=25',
      category: 'solopreneur-models',
      kind: 'rss',
      lang: 'en',
      enabled: true,
    },
    {
      id: 'src-producthunt',
      name: 'Product Hunt: สินค้าดิจิทัลเปิดตัวใหม่',
      url: 'https://www.producthunt.com/feed',
      category: 'solopreneur-models',
      kind: 'rss',
      lang: 'en',
      enabled: true,
    },

    // 3. การตลาด & ยิงแอดยุค AI
    {
      id: 'src-gnews-en-marketing',
      name: 'Google News (EN): AI Marketing & Performance Ads',
      url: buildGoogleNewsRssUrl(
        '"AI marketing" OR "Meta ads" AI OR "performance marketing" AI automation',
        'en'
      ),
      category: 'ai-marketing-ads',
      kind: 'google-news',
      lang: 'en',
      query: '"AI marketing" OR "Meta ads" AI OR "performance marketing" AI automation',
      enabled: true,
    },
    {
      id: 'src-gnews-th-marketing',
      name: 'Google News (ไทย): การตลาด & ยิงแอดยุค AI',
      url: buildGoogleNewsRssUrl(
        '"การตลาด AI" OR "ยิงแอด" AI OR "ทำคอนเทนต์ด้วย AI" OR "MarTech"',
        'th'
      ),
      category: 'ai-marketing-ads',
      kind: 'google-news',
      lang: 'th',
      query: '"การตลาด AI" OR "ยิงแอด" AI OR "ทำคอนเทนต์ด้วย AI" OR "MarTech"',
      enabled: true,
    },
    {
      id: 'src-sel-marketing',
      name: 'Search Engine Land: Digital & AI Marketing',
      url: 'https://searchengineland.com/feed',
      category: 'ai-marketing-ads',
      kind: 'rss',
      lang: 'en',
      enabled: true,
    },

    // 4. เคส Solopreneur ไทย & ต่างประเทศ
    {
      id: 'src-gnews-en-cases',
      name: 'Google News (EN): Solo Founder & Indie Hacker Stories',
      url: buildGoogleNewsRssUrl(
        '"solo founder" revenue OR "indie hacker" OR "one-person company" million',
        'en'
      ),
      category: 'solopreneur-cases',
      kind: 'google-news',
      lang: 'en',
      query: '"solo founder" revenue OR "indie hacker" OR "one-person company" million',
      enabled: true,
    },
    {
      id: 'src-gnews-th-cases',
      name: 'Google News (ไทย): เคส Solopreneur & ผู้ประกอบการยุค AI',
      url: buildGoogleNewsRssUrl(
        'Solopreneur OR "ผู้ประกอบการคนเดียว" OR "เจ้าของธุรกิจคนเดียว" AI',
        'th'
      ),
      category: 'solopreneur-cases',
      kind: 'google-news',
      lang: 'th',
      query: 'Solopreneur OR "ผู้ประกอบการคนเดียว" OR "เจ้าของธุรกิจคนเดียว" AI',
      enabled: true,
    },
    {
      id: 'src-reddit-solopreneur',
      name: 'Reddit r/solopreneur: ประเด็นเด่นประจำสัปดาห์',
      url: 'https://www.reddit.com/r/solopreneur/top/.rss?t=week',
      category: 'solopreneur-cases',
      kind: 'rss',
      lang: 'en',
      enabled: true,
    },
  ]
}

export function generateCronToken(): string {
  return crypto.randomBytes(24).toString('hex')
}

export function createInitialRadarState(): RadarState {
  const now = new Date()
  const next = new Date(now.getTime() + 6 * 3600_000)
  return {
    version: CURRENT_SCHEMA_VERSION,
    config: {
      autoScanEnabled: true,
      intervalHours: 6,
      minScoreToKeep: 6,
      maxItemsPerScan: 16,
      nextScanAt: next.toISOString(),
      cronToken: process.env.RADAR_CRON_SECRET?.trim() || generateCronToken(),
    },
    sources: createDefaultRadarSources(),
    items: [],
    runs: [],
  }
}

async function ensureDbDir(): Promise<void> {
  if (!existsSync(DB_DIR)) {
    await mkdir(DB_DIR, { recursive: true })
  }
}

function migrateRadarState(raw: Partial<RadarState>): { state: RadarState; migrated: boolean } {
  const fallback = createInitialRadarState()
  let migrated = false

  const config: RadarConfig = {
    autoScanEnabled:
      typeof raw.config?.autoScanEnabled === 'boolean'
        ? raw.config.autoScanEnabled
        : fallback.config.autoScanEnabled,
    intervalHours:
      typeof raw.config?.intervalHours === 'number' && raw.config.intervalHours >= 1
        ? raw.config.intervalHours
        : 6,
    minScoreToKeep:
      typeof raw.config?.minScoreToKeep === 'number'
        ? Math.min(10, Math.max(1, raw.config.minScoreToKeep))
        : 6,
    maxItemsPerScan:
      typeof raw.config?.maxItemsPerScan === 'number'
        ? Math.min(40, Math.max(4, raw.config.maxItemsPerScan))
        : 16,
    lastScanAt: raw.config?.lastScanAt,
    nextScanAt: raw.config?.nextScanAt,
    cronToken:
      raw.config?.cronToken && raw.config.cronToken.length >= 16
        ? raw.config.cronToken
        : fallback.config.cronToken,
  }

  if (!raw.config?.cronToken) {
    migrated = true
  }

  const sources =
    Array.isArray(raw.sources) && raw.sources.length > 0 ? raw.sources : fallback.sources
  if (!Array.isArray(raw.sources) || raw.sources.length === 0) {
    migrated = true
  }

  const items = Array.isArray(raw.items) ? raw.items : []
  const runs = Array.isArray(raw.runs) ? raw.runs : []

  const version = typeof raw.version === 'number' ? raw.version : 0
  if (version < CURRENT_SCHEMA_VERSION) {
    migrated = true
  }

  return {
    state: {
      version: CURRENT_SCHEMA_VERSION,
      config,
      sources,
      items,
      runs,
    },
    migrated,
  }
}

export async function getRadarState(): Promise<RadarState> {
  await ensureDbDir()
  if (!existsSync(RADAR_STATE_FILE)) {
    const initial = createInitialRadarState()
    await saveRadarState(initial)
    return initial
  }

  try {
    const rawText = await readFile(RADAR_STATE_FILE, 'utf-8')
    const parsed = JSON.parse(rawText) as Partial<RadarState>
    const { state, migrated } = migrateRadarState(parsed)
    if (migrated) {
      await saveRadarState(state)
    }
    return state
  } catch {
    const initial = createInitialRadarState()
    await saveRadarState(initial)
    return initial
  }
}

export async function saveRadarState(state: RadarState): Promise<RadarState> {
  await ensureDbDir()
  const trimmed: RadarState = {
    ...state,
    version: CURRENT_SCHEMA_VERSION,
    // Keep at most 400 newest items and 30 scan runs so JSON remains fast
    items: state.items.slice(0, 400),
    runs: state.runs.slice(0, 30),
  }
  await writeFile(RADAR_STATE_FILE, JSON.stringify(trimmed, null, 2), 'utf-8')
  return trimmed
}

export async function updateRadarItemStatus(
  itemId: string,
  status: RadarItemStatus
): Promise<RadarState> {
  const state = await getRadarState()
  state.items = state.items.map((item) =>
    item.id === itemId ? { ...item, status } : item
  )
  return saveRadarState(state)
}

export async function updateRadarItemCategory(
  itemId: string,
  category: RadarCategory
): Promise<RadarState> {
  const state = await getRadarState()
  state.items = state.items.map((item) =>
    item.id === itemId ? { ...item, category } : item
  )
  return saveRadarState(state)
}

export async function markRadarItemPromoted(
  itemId: string,
  noteId: string
): Promise<RadarState> {
  const state = await getRadarState()
  const now = new Date().toISOString()
  state.items = state.items.map((item) =>
    item.id === itemId
      ? {
          ...item,
          status: item.status === 'inbox' ? 'saved' : item.status,
          promotedNoteId: noteId,
          promotedAt: now,
        }
      : item
  )
  return saveRadarState(state)
}

export async function deleteRadarItem(itemId: string): Promise<RadarState> {
  const state = await getRadarState()
  state.items = state.items.filter((item) => item.id !== itemId)
  return saveRadarState(state)
}

export async function bulkArchiveReadInbox(minScoreBelow?: number): Promise<RadarState> {
  const state = await getRadarState()
  state.items = state.items.map((item) => {
    if (item.status !== 'inbox') return item
    if (typeof minScoreBelow === 'number' && item.score >= minScoreBelow) return item
    return { ...item, status: 'archived' }
  })
  return saveRadarState(state)
}

export async function updateRadarConfig(
  patch: Partial<RadarConfig> & { rotateCronToken?: boolean }
): Promise<RadarState> {
  const state = await getRadarState()
  const nextInterval =
    typeof patch.intervalHours === 'number' && patch.intervalHours >= 1
      ? Math.min(168, Math.max(1, Math.round(patch.intervalHours)))
      : state.config.intervalHours

  const baseTime = state.config.lastScanAt ? new Date(state.config.lastScanAt).getTime() : Date.now()
  const nextScanAt = new Date(baseTime + nextInterval * 3600_000).toISOString()

  state.config = {
    ...state.config,
    autoScanEnabled:
      typeof patch.autoScanEnabled === 'boolean'
        ? patch.autoScanEnabled
        : state.config.autoScanEnabled,
    intervalHours: nextInterval,
    minScoreToKeep:
      typeof patch.minScoreToKeep === 'number'
        ? Math.min(10, Math.max(1, Math.round(patch.minScoreToKeep)))
        : state.config.minScoreToKeep,
    maxItemsPerScan:
      typeof patch.maxItemsPerScan === 'number'
        ? Math.min(40, Math.max(4, Math.round(patch.maxItemsPerScan)))
        : state.config.maxItemsPerScan,
    nextScanAt,
    cronToken: patch.rotateCronToken ? generateCronToken() : state.config.cronToken,
  }

  return saveRadarState(state)
}

export async function upsertRadarSource(source: RadarSource): Promise<RadarState> {
  const state = await getRadarState()
  const idx = state.sources.findIndex((s) => s.id === source.id)
  if (idx >= 0) {
    state.sources[idx] = { ...state.sources[idx], ...source }
  } else {
    state.sources.unshift(source)
  }
  return saveRadarState(state)
}

export async function deleteRadarSource(sourceId: string): Promise<RadarState> {
  const state = await getRadarState()
  state.sources = state.sources.filter((s) => s.id !== sourceId)
  return saveRadarState(state)
}

export async function appendRadarScanResult(params: {
  newItems: RadarItem[]
  run: RadarScanRun
  sourceUpdates: Map<string, { lastFetchedAt?: string; lastError?: string }>
}): Promise<RadarState> {
  const state = await getRadarState()
  const existingKeys = new Set(state.items.map((item) => item.dedupKey))
  const freshUnique = params.newItems.filter((item) => {
    if (existingKeys.has(item.dedupKey)) return false
    existingKeys.add(item.dedupKey)
    return true
  })

  state.items = [...freshUnique, ...state.items]
  state.runs = [params.run, ...state.runs].slice(0, 30)
  state.sources = state.sources.map((src) => {
    const upd = params.sourceUpdates.get(src.id)
    if (!upd) return src
    return {
      ...src,
      lastFetchedAt: upd.lastFetchedAt ?? src.lastFetchedAt,
      lastError: upd.lastError,
    }
  })

  const finishedMs = new Date(params.run.finishedAt).getTime()
  state.config = {
    ...state.config,
    lastScanAt: params.run.finishedAt,
    nextScanAt: new Date(finishedMs + state.config.intervalHours * 3600_000).toISOString(),
  }

  return saveRadarState(state)
}

export function verifyCronSecret(provided: string | null | undefined, storedToken: string): boolean {
  const candidate = (provided || '').trim()
  if (!candidate) return false
  const envSecret = process.env.RADAR_CRON_SECRET?.trim()
  const validSecrets = [storedToken, ...(envSecret ? [envSecret] : [])].filter(Boolean)

  for (const secret of validSecrets) {
    const a = Buffer.from(candidate)
    const b = Buffer.from(secret)
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return true
    }
  }
  return false
}
