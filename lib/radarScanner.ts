import crypto from 'crypto'
import { callGeminiNative } from './actions'
import {
  appendRadarScanResult,
  buildGoogleNewsRssUrl,
  getRadarState,
} from './radarDb'
import {
  RADAR_CATEGORIES,
  type RadarCategory,
  type RadarCeoAngles,
  type RadarItem,
  type RadarScanRun,
  type RadarScanTrigger,
  type RadarSource,
} from './radarTypes'

interface RawFeedCandidate {
  dedupKey: string
  title: string
  url: string
  snippet: string
  publishedAt: string
  sourceId: string
  sourceName: string
  defaultCategory: RadarCategory
  lang: 'th' | 'en'
}

interface AiScoredCandidate {
  index: number
  category?: string
  score: number
  scoreReason?: string
  thaiTitle?: string
  summaryBullets?: string[]
  ceoAngles?: {
    revenue?: string
    leverage?: string
    content?: string
  }
  tags?: string[]
}

const VALID_CATEGORIES = new Set<RadarCategory>(RADAR_CATEGORIES.map((c) => c.id))

// Concurrency lock across API & scheduler invocations
const globalForRadarLock = globalThis as typeof globalThis & {
  __onePersonCeoRadarScanInFlight?: Promise<{
    run: RadarScanRun
    addedItems: RadarItem[]
  }> | null
}

export function isRadarScanRunning(): boolean {
  return Boolean(globalForRadarLock.__onePersonCeoRadarScanInFlight)
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16)
      return Number.isFinite(code) ? String.fromCodePoint(code) : ''
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10)
      return Number.isFinite(code) ? String.fromCodePoint(code) : ''
    })
}

function stripHtml(input: string): string {
  return decodeHtmlEntities(input)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractTagValue(block: string, tagNames: string[]): string {
  for (const tag of tagNames) {
    const regex = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i')
    const match = block.match(regex)
    if (match?.[1]) {
      return match[1].trim()
    }
  }
  return ''
}

function extractAtomLink(block: string): string {
  // Prefer rel="alternate" href="..."
  const altMatch = block.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["'][^>]*\/?>/i)
  if (altMatch?.[1]) return decodeHtmlEntities(altMatch[1].trim())
  const hrefMatch = block.match(/<link[^>]*href=["']([^"']+)["'][^>]*\/?>/i)
  if (hrefMatch?.[1]) return decodeHtmlEntities(hrefMatch[1].trim())
  const plainLink = extractTagValue(block, ['link', 'guid'])
  return stripHtml(plainLink)
}

function normalizeUrlForDedup(rawUrl: string): string {
  try {
    const u = new URL(rawUrl.trim())
    const dropPrefixes = ['utm_', 'fbclid', 'gclid', 'mc_', 'ref', 'source']
    for (const key of Array.from(u.searchParams.keys())) {
      const lower = key.toLowerCase()
      if (dropPrefixes.some((p) => lower === p || lower.startsWith(p))) {
        u.searchParams.delete(key)
      }
    }
    u.hash = ''
    const cleanPath = u.pathname.replace(/\/+$/, '') || '/'
    return `${u.hostname.toLowerCase().replace(/^www\./, '')}${cleanPath}${u.search}`
  } catch {
    return rawUrl.trim().toLowerCase()
  }
}

function normalizeTitleForDedup(title: string): string {
  return title
    .toLowerCase()
    .replace(/\s+-\s+[^-]{2,40}$/, '') // strip trailing " - Publisher" from Google News titles
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

function makeDedupKey(url: string, title: string): string {
  const normTitle = normalizeTitleForDedup(title)
  const normUrl = normalizeUrlForDedup(url)
  // Google News URLs are opaque redirect tokens, so dedup primarily on normalized title for news.google.com
  const basis = normUrl.startsWith('news.google.com/') && normTitle.length >= 12
    ? `title:${normTitle}`
    : `url:${normUrl}`
  return crypto.createHash('sha1').update(basis).digest('hex').slice(0, 16)
}

function parseDateSafe(raw: string): string {
  if (!raw) return new Date().toISOString()
  const ms = Date.parse(raw)
  if (!Number.isFinite(ms)) return new Date().toISOString()
  return new Date(ms).toISOString()
}

function parseRssOrAtom(xml: string, source: RadarSource): RawFeedCandidate[] {
  const results: RawFeedCandidate[] = []
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || []
  const entryMatches = itemMatches.length > 0 ? [] : xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || []
  const blocks = itemMatches.length > 0 ? itemMatches : entryMatches

  for (const block of blocks.slice(0, 18)) {
    const rawTitle = extractTagValue(block, ['title'])
    const title = stripHtml(rawTitle)
    if (!title || title.length < 6) continue

    const rawUrl = itemMatches.length > 0
      ? stripHtml(extractTagValue(block, ['link', 'guid'])) || extractAtomLink(block)
      : extractAtomLink(block)

    if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) continue

    const rawDesc = extractTagValue(block, [
      'description',
      'summary',
      'content:encoded',
      'content',
    ])
    const snippet = stripHtml(rawDesc).slice(0, 420)
    const rawDate = extractTagValue(block, ['pubDate', 'published', 'updated', 'dc:date'])
    const publishedAt = parseDateSafe(stripHtml(rawDate))

    results.push({
      dedupKey: makeDedupKey(rawUrl, title),
      title: title.slice(0, 220),
      url: rawUrl,
      snippet,
      publishedAt,
      sourceId: source.id,
      sourceName: source.name,
      defaultCategory: source.category,
      lang: source.lang,
    })
  }

  return results
}

async function fetchSourceFeed(source: RadarSource): Promise<RawFeedCandidate[]> {
  const res = await fetch(source.url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (compatible; OnePersonCEORadar/1.0; +https://ebookstudio.aimar.cloud)',
      Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*',
    },
    signal: AbortSignal.timeout(10000),
    cache: 'no-store',
  })

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} ${res.statusText}`)
  }

  const xml = await res.text()
  return parseRssOrAtom(xml, source)
}

function stripCodeFences(raw: string): string {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()
}

function safeParseJsonArray(raw: string): AiScoredCandidate[] {
  const cleaned = stripCodeFences(raw)
  const arrStart = cleaned.indexOf('[')
  const arrEnd = cleaned.lastIndexOf(']')
  if (arrStart >= 0 && arrEnd > arrStart) {
    const parsed = JSON.parse(cleaned.slice(arrStart, arrEnd + 1))
    if (Array.isArray(parsed)) return parsed
  }

  const objStart = cleaned.indexOf('{')
  const objEnd = cleaned.lastIndexOf('}')
  if (objStart >= 0 && objEnd > objStart) {
    const parsed = JSON.parse(cleaned.slice(objStart, objEnd + 1))
    if (Array.isArray(parsed?.items)) return parsed.items
    if (Array.isArray(parsed?.results)) return parsed.results
  }

  return []
}

function fallbackScoreCandidate(candidate: RawFeedCandidate): RadarItem {
  const haystack = `${candidate.title} ${candidate.snippet}`.toLowerCase()
  const highValueKeywords = [
    'agent',
    'vibe coding',
    'mcp',
    'solopreneur',
    'one-person',
    'one person',
    'micro saas',
    'micro-saas',
    'solo founder',
    'indie hacker',
    'revenue',
    'mrr',
    'automation',
    'meta ads',
    'ai marketing',
    'ธุรกิจคนเดียว',
    'ผู้ประกอบการคนเดียว',
    'หารายได้',
    'ยิงแอด',
    'การตลาด',
    'สร้างแอป',
  ]
  const hits = highValueKeywords.filter((kw) => haystack.includes(kw))
  const score = Math.min(9, Math.max(5, 5 + Math.min(4, hits.length)))
  const now = new Date().toISOString()

  return {
    id: `rad-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
    dedupKey: candidate.dedupKey,
    category: candidate.defaultCategory,
    title: candidate.title,
    originalTitle: candidate.lang === 'en' ? candidate.title : undefined,
    url: candidate.url,
    sourceId: candidate.sourceId,
    sourceName: candidate.sourceName,
    lang: candidate.lang,
    publishedAt: candidate.publishedAt,
    discoveredAt: now,
    score,
    scoreReason:
      hits.length > 0
        ? `พบคำสำคัญตรงกลุ่ม OnePersonCEO (${hits.slice(0, 3).join(', ')}) [โหมดคัดกรองพื้นฐาน]`
        : 'ดึงข่าวสดจากแหล่งติดตามหลักของเรดาร์ [โหมดคัดกรองพื้นฐาน]',
    summaryBullets: [
      candidate.snippet
        ? candidate.snippet.slice(0, 180)
        : `ข่าวจาก ${candidate.sourceName} เกี่ยวกับ "${candidate.title}"`,
      'เปิดลิงก์ต้นฉบับเพื่อดูรายละเอียดและตัวเลขทั้งหมด',
    ],
    ceoAngles: {
      content: 'สามารถหยิบประเด็นนี้ไปสรุปเป็นโพสต์สั้นหรือเคสตัวอย่างในคอร์ส/หนังสือได้',
    },
    tags: hits.slice(0, 4).length > 0 ? hits.slice(0, 4) : ['Radar', candidate.defaultCategory],
    status: 'inbox',
    aiAnalyzed: false,
  }
}

async function scoreBatchWithAi(
  batch: RawFeedCandidate[]
): Promise<{ items: RadarItem[]; usedAi: boolean }> {
  const inputPayload = batch.map((c, idx) => ({
    index: idx,
    defaultCategory: c.defaultCategory,
    lang: c.lang,
    sourceName: c.sourceName,
    publishedAt: c.publishedAt,
    title: c.title,
    snippet: c.snippet,
  }))

  const systemPrompt = `คุณคือ "OnePersonCEO Radar Analyst" ประจำ Ebook Studio (แบรนด์ OnePersonCEO)
หน้าที่ของคุณคือคัดกรองและสรุปข่าว/บทความ/เคสธุรกิจสำหรับ "ผู้ประกอบการคนเดียว (One-Person Company)" ที่ใช้ AI สร้างรายได้ ลดแรงงาน และผลิตคอนเทนต์/E-book/คอร์ส

หมวดหมู่ที่มีทั้งหมด 4 หมวด (เลือกหมวดที่ตรงที่สุดสำหรับแต่ละรายการ):
1. "ai-agents-vibe" = AI Agents & Vibe Coding (เครื่องมือ AI, Agent workflows, MCP, Vibe Coding, Automation)
2. "solopreneur-models" = โมเดลหาเงินคนเดียว & Micro-SaaS (ธุรกิจคนเดียว, Micro-SaaS, Digital products, Productized service)
3. "ai-marketing-ads" = การตลาด & ยิงแอดยุค AI (AI Marketing, Performance Ads, Content Systems, Distribution)
4. "solopreneur-cases" = เคส Solopreneur ไทย & ต่างประเทศ (กรณีศึกษาคนทำธุรกิจคนเดียว, รายได้จริง, บทเรียนผู้ก่อตั้ง)

เกณฑ์ให้คะแนน (score: 1-10):
- 9-10: เปลี่ยนเกมจริง ทำเงินหรือลดงานคนเดียวได้ทันที มีตัวเลข/เครื่องมือ/วิธีทำชัด
- 7-8: น่าสนใจมาก เหมาะเอาไปปรับใช้ในธุรกิจคนเดียว หรือแตกเป็นคอนเทนต์/บทหนังสือได้ทันที
- 5-6: พอมีประโยชน์เป็นภาพรวมเทรนด์ แต่ยังไม่ลึกหรือยังไม่เฉพาะทางพอ
- 1-4: ข่าวทั่วไป ข่าวดราม่า ข่าวองค์กรใหญ่ที่ไม่เกี่ยวกับธุรกิจคนเดียว หรือ PR ลอยๆ

กฎเหล็กสำคัญ:
- เขียนสรุปเป็นภาษาไทยที่กระชับ คม เข้าใจง่าย อ่านจบใน 30 วินาที (ไม่เยิ่นเว้อ ไม่มีคำเกริ่นกลวง)
- ห้ามกล่าวพาดพิงแพลตฟอร์มตลาดกลางในเชิงลบ (ถ้าจำเป็นให้ใช้คำกลางว่า "แพลตฟอร์มตลาดกลาง")
- ห้ามระบุชื่อจริงของผู้ก่อตั้งแบรนด์ OnePersonCEO
- ตอบกลับเป็น JSON เท่านั้นในรูปแบบ:
{
  "items": [
    {
      "index": 0,
      "category": "ai-agents-vibe",
      "score": 8,
      "scoreReason": "เหตุผลสั้น 1 ประโยคที่ให้คะแนนนี้",
      "thaiTitle": "พาดหัวภาษาไทยที่คม ชัด อ่านแล้วรู้แก่นทันที",
      "summaryBullets": [
        "แก่นสำคัญข้อ 1 (สั้น กระชับ มีข้อมูล/ตัวเลขถ้ามี)",
        "แก่นสำคัญข้อ 2",
        "แก่นสำคัญข้อ 3"
      ],
      "ceoAngles": {
        "revenue": "มุมเอาไปต่อยอดทำเงินหรือสร้างสินค้า (สั้น 1 ประโยค)",
        "leverage": "มุมเอาไปลดงานหรือใช้ AI แทนทีมงาน (สั้น 1 ประโยค)",
        "content": "มุมเอาไปทำคอนเทนต์ / บท E-book / คอร์ส (สั้น 1 ประโยค)"
      },
      "tags": ["แท็กสั้น1", "แท็กสั้น2", "แท็กสั้น3"]
    }
  ]
}`

  const userPrompt = `ประเมินและสรุปรายการต่อไปนี้ทั้งหมด ${batch.length} รายการ (ห้ามข้าม index ใดๆ):\n${JSON.stringify(
    inputPayload,
    null,
    2
  )}`

  try {
    const raw = await callGeminiNative(
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      'gemini-2.5-flash',
      true
    )

    const parsed = safeParseJsonArray(raw)
    if (!parsed.length) {
      return {
        items: batch.map(fallbackScoreCandidate),
        usedAi: false,
      }
    }

    const byIndex = new Map<number, AiScoredCandidate>()
    for (const entry of parsed) {
      if (typeof entry?.index === 'number') {
        byIndex.set(entry.index, entry)
      }
    }

    const now = new Date().toISOString()
    const items: RadarItem[] = batch.map((candidate, idx) => {
      const ai = byIndex.get(idx)
      if (!ai) return fallbackScoreCandidate(candidate)

      const categoryCandidate = ai.category as RadarCategory | undefined
      const category =
        categoryCandidate && VALID_CATEGORIES.has(categoryCandidate)
          ? categoryCandidate
          : candidate.defaultCategory

      const score = Math.min(10, Math.max(1, Math.round(Number(ai.score) || 5)))
      const bullets = Array.isArray(ai.summaryBullets)
        ? ai.summaryBullets
            .map((b) => String(b || '').trim())
            .filter(Boolean)
            .slice(0, 3)
        : []

      const ceoAngles: RadarCeoAngles = {
        revenue: ai.ceoAngles?.revenue?.trim() || undefined,
        leverage: ai.ceoAngles?.leverage?.trim() || undefined,
        content: ai.ceoAngles?.content?.trim() || undefined,
      }

      const tags = Array.isArray(ai.tags)
        ? ai.tags
            .map((t) => String(t || '').trim())
            .filter(Boolean)
            .slice(0, 5)
        : []

      return {
        id: `rad-${Date.now()}-${idx}-${crypto.randomBytes(3).toString('hex')}`,
        dedupKey: candidate.dedupKey,
        category,
        title: ai.thaiTitle?.trim() || candidate.title,
        originalTitle:
          ai.thaiTitle?.trim() && ai.thaiTitle.trim() !== candidate.title
            ? candidate.title
            : undefined,
        url: candidate.url,
        sourceId: candidate.sourceId,
        sourceName: candidate.sourceName,
        lang: candidate.lang,
        publishedAt: candidate.publishedAt,
        discoveredAt: now,
        score,
        scoreReason: ai.scoreReason?.trim() || 'ประเมินความสอดคล้องกับโมเดล OnePersonCEO',
        summaryBullets:
          bullets.length > 0
            ? bullets
            : [candidate.snippet.slice(0, 180) || candidate.title],
        ceoAngles,
        tags: tags.length > 0 ? tags : [category],
        status: 'inbox',
        aiAnalyzed: true,
      }
    })

    return { items, usedAi: true }
  } catch (err) {
    console.warn('[RadarScanner] AI scoring failed, falling back to heuristic scoring:', err)
    return {
      items: batch.map(fallbackScoreCandidate),
      usedAi: false,
    }
  }
}

function selectBalancedCandidates(
  candidates: RawFeedCandidate[],
  maxCount: number
): RawFeedCandidate[] {
  // Sort newest first within each category, then round-robin pick so all 4 categories get represented
  const grouped = new Map<RadarCategory, RawFeedCandidate[]>()
  for (const c of candidates) {
    const arr = grouped.get(c.defaultCategory) || []
    arr.push(c)
    grouped.set(c.defaultCategory, arr)
  }

  for (const arr of grouped.values()) {
    arr.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
  }

  const selected: RawFeedCandidate[] = []
  const categories = Array.from(grouped.keys())
  let round = 0

  while (selected.length < maxCount) {
    let addedInRound = false
    for (const cat of categories) {
      const arr = grouped.get(cat) || []
      if (round < arr.length) {
        selected.push(arr[round])
        addedInRound = true
        if (selected.length >= maxCount) break
      }
    }
    if (!addedInRound) break
    round++
  }

  return selected
}

export async function runRadarScan(options?: {
  trigger?: RadarScanTrigger
  categoryFilter?: RadarCategory | 'all'
  customQuery?: string
}): Promise<{ run: RadarScanRun; addedItems: RadarItem[] }> {
  if (globalForRadarLock.__onePersonCeoRadarScanInFlight) {
    return globalForRadarLock.__onePersonCeoRadarScanInFlight
  }

  const job = executeRadarScan(options).finally(() => {
    globalForRadarLock.__onePersonCeoRadarScanInFlight = null
  })
  globalForRadarLock.__onePersonCeoRadarScanInFlight = job
  return job
}

async function executeRadarScan(options?: {
  trigger?: RadarScanTrigger
  categoryFilter?: RadarCategory | 'all'
  customQuery?: string
}): Promise<{ run: RadarScanRun; addedItems: RadarItem[] }> {
  const startedAt = new Date()
  const trigger: RadarScanTrigger = options?.trigger || 'manual'
  const categoryFilter = options?.categoryFilter || 'all'
  const customQuery = options?.customQuery?.trim() || ''

  const state = await getRadarState()
  const existingDedupKeys = new Set(state.items.map((item) => item.dedupKey))
  const existingTitles = new Set(
    state.items.flatMap((item) => [
      normalizeTitleForDedup(item.title),
      ...(item.originalTitle ? [normalizeTitleForDedup(item.originalTitle)] : []),
    ])
  )

  let activeSources: RadarSource[] = []
  if (customQuery) {
    const targetCat: RadarCategory =
      categoryFilter !== 'all' ? categoryFilter : 'ai-agents-vibe'
    activeSources = [
      {
        id: 'adhoc-gnews-th',
        name: `สแกนสด (ไทย): ${customQuery}`,
        url: buildGoogleNewsRssUrl(customQuery, 'th'),
        category: targetCat,
        kind: 'google-news',
        lang: 'th',
        query: customQuery,
        enabled: true,
      },
      {
        id: 'adhoc-gnews-en',
        name: `สแกนสด (EN): ${customQuery}`,
        url: buildGoogleNewsRssUrl(customQuery, 'en'),
        category: targetCat,
        kind: 'google-news',
        lang: 'en',
        query: customQuery,
        enabled: true,
      },
    ]
  } else {
    activeSources = state.sources.filter(
      (s) => s.enabled && (categoryFilter === 'all' || s.category === categoryFilter)
    )
  }

  const sourceUpdates = new Map<string, { lastFetchedAt?: string; lastError?: string }>()
  let sourcesFailed = 0

  // Step 1: Collect feeds in parallel (Parallelization pattern)
  const settled = await Promise.allSettled(
    activeSources.map(async (source) => {
      const items = await fetchSourceFeed(source)
      return { source, items }
    })
  )

  const seenInRun = new Set<string>()
  const unseenCandidates: RawFeedCandidate[] = []
  let duplicatesSkipped = 0
  let candidatesFetched = 0

  const fourteenDaysAgo = Date.now() - 14 * 24 * 3600_000

  for (let i = 0; i < settled.length; i++) {
    const res = settled[i]
    const source = activeSources[i]
    const fetchedAt = new Date().toISOString()

    if (res.status === 'rejected') {
      sourcesFailed++
      const msg = res.reason instanceof Error ? res.reason.message : String(res.reason)
      if (!source.id.startsWith('adhoc-')) {
        sourceUpdates.set(source.id, { lastError: msg.slice(0, 180) })
      }
      continue
    }

    if (!source.id.startsWith('adhoc-')) {
      sourceUpdates.set(source.id, { lastFetchedAt: fetchedAt, lastError: undefined })
    }

    for (const candidate of res.value.items) {
      candidatesFetched++
      const normTitle = normalizeTitleForDedup(candidate.title)

      if (
        existingDedupKeys.has(candidate.dedupKey) ||
        seenInRun.has(candidate.dedupKey) ||
        (normTitle.length >= 12 && existingTitles.has(normTitle))
      ) {
        duplicatesSkipped++
        continue
      }

      // Filter stale entries (> 14 days old) unless custom ad-hoc query
      const pubMs = Date.parse(candidate.publishedAt)
      if (!customQuery && Number.isFinite(pubMs) && pubMs < fourteenDaysAgo) {
        continue
      }

      seenInRun.add(candidate.dedupKey)
      if (normTitle.length >= 12) existingTitles.add(normTitle)
      unseenCandidates.push(candidate)
    }
  }

  // Step 2: Pick a balanced set of newest unseen candidates to keep AI latency & cost lean
  const maxToEvaluate = Math.min(24, Math.max(8, state.config.maxItemsPerScan + 4))
  const selectedCandidates = selectBalancedCandidates(unseenCandidates, maxToEvaluate)

  // Step 3: Batch evaluate & synthesize with AI (Evaluator + Prompt Chaining)
  const scoredItems: RadarItem[] = []
  let usedAi = false

  if (selectedCandidates.length > 0) {
    const chunkSize = 12
    const chunks: RawFeedCandidate[][] = []
    for (let i = 0; i < selectedCandidates.length; i += chunkSize) {
      chunks.push(selectedCandidates.slice(i, i + chunkSize))
    }

    const batchResults = await Promise.all(chunks.map((chunk) => scoreBatchWithAi(chunk)))
    for (const br of batchResults) {
      if (br.usedAi) usedAi = true
      scoredItems.push(...br.items)
    }
  }

  // Filter by minimum score (for ad-hoc custom searches, lower floor by 1 so user always sees relevant results)
  const scoreFloor = customQuery
    ? Math.max(4, state.config.minScoreToKeep - 1)
    : state.config.minScoreToKeep

  const keptItems = scoredItems
    .filter((item) => item.score >= scoreFloor)
    .sort((a, b) => b.score - a.score || Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, state.config.maxItemsPerScan)

  const finishedAt = new Date()
  const run: RadarScanRun = {
    id: `run-${Date.now()}`,
    startedAt: startedAt.toISOString(),
    finishedAt: finishedAt.toISOString(),
    durationMs: finishedAt.getTime() - startedAt.getTime(),
    trigger,
    categoryFilter,
    customQuery: customQuery || undefined,
    sourcesScanned: activeSources.length,
    sourcesFailed,
    candidatesFetched,
    itemsAdded: keptItems.length,
    duplicatesSkipped,
    aiMode: usedAi ? 'gemini' : 'fallback',
  }

  await appendRadarScanResult({
    newItems: keptItems,
    run,
    sourceUpdates,
  })

  return { run, addedItems: keptItems }
}
