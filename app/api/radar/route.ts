import { NextRequest, NextResponse } from 'next/server'
import {
  buildGoogleNewsRssUrl,
  bulkArchiveReadInbox,
  deleteRadarItem,
  deleteRadarSource,
  getRadarState,
  updateRadarConfig,
  updateRadarItemCategory,
  updateRadarItemStatus,
  upsertRadarSource,
} from '@/lib/radarDb'
import { ensureRadarSchedulerStarted } from '@/lib/radarScheduler'
import { isRadarScanRunning } from '@/lib/radarScanner'
import type { RadarCategory, RadarItemStatus, RadarSource } from '@/lib/radarTypes'

export async function GET() {
  try {
    ensureRadarSchedulerStarted()
    const state = await getRadarState()
    return NextResponse.json({
      success: true,
      state,
      isScanning: isRadarScanRunning(),
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load Radar state'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const action = body?.action as string | undefined

    if (action === 'update-item-status') {
      const { itemId, status } = body as { itemId?: string; status?: RadarItemStatus }
      if (!itemId || !status) {
        return NextResponse.json({ success: false, error: 'Missing itemId or status' }, { status: 400 })
      }
      const state = await updateRadarItemStatus(itemId, status)
      return NextResponse.json({ success: true, state })
    }

    if (action === 'update-item-category') {
      const { itemId, category } = body as { itemId?: string; category?: RadarCategory }
      if (!itemId || !category) {
        return NextResponse.json({ success: false, error: 'Missing itemId or category' }, { status: 400 })
      }
      const state = await updateRadarItemCategory(itemId, category)
      return NextResponse.json({ success: true, state })
    }

    if (action === 'bulk-archive-inbox') {
      const minScoreBelow =
        typeof body?.minScoreBelow === 'number' ? body.minScoreBelow : undefined
      const state = await bulkArchiveReadInbox(minScoreBelow)
      return NextResponse.json({ success: true, state })
    }

    if (action === 'update-config') {
      const state = await updateRadarConfig({
        autoScanEnabled: body?.autoScanEnabled,
        intervalHours: body?.intervalHours,
        minScoreToKeep: body?.minScoreToKeep,
        maxItemsPerScan: body?.maxItemsPerScan,
        rotateCronToken: Boolean(body?.rotateCronToken),
      })
      return NextResponse.json({ success: true, state })
    }

    if (action === 'toggle-source') {
      const { sourceId, enabled } = body as { sourceId?: string; enabled?: boolean }
      if (!sourceId || typeof enabled !== 'boolean') {
        return NextResponse.json({ success: false, error: 'Missing sourceId or enabled' }, { status: 400 })
      }
      const current = await getRadarState()
      const found = current.sources.find((s) => s.id === sourceId)
      if (!found) {
        return NextResponse.json({ success: false, error: 'Source not found' }, { status: 404 })
      }
      const state = await upsertRadarSource({ ...found, enabled })
      return NextResponse.json({ success: true, state })
    }

    return NextResponse.json({ success: false, error: 'Unknown PATCH action' }, { status: 400 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update Radar'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const entity = body?.entity || 'source'

    if (entity === 'source') {
      const kind = body?.kind === 'google-news' ? 'google-news' : 'rss'
      const lang = body?.lang === 'th' ? 'th' : 'en'
      const category = (body?.category || 'ai-agents-vibe') as RadarCategory
      const name = String(body?.name || '').trim()
      const query = String(body?.query || '').trim()
      let url = String(body?.url || '').trim()

      if (kind === 'google-news') {
        if (!query) {
          return NextResponse.json(
            { success: false, error: 'กรุณาระบุคำค้นสำหรับ Google News' },
            { status: 400 }
          )
        }
        url = buildGoogleNewsRssUrl(query, lang)
      } else if (!/^https?:\/\//i.test(url)) {
        return NextResponse.json(
          { success: false, error: 'กรุณาระบุ RSS/Atom URL ที่ขึ้นต้นด้วย http:// หรือ https://' },
          { status: 400 }
        )
      }

      const source: RadarSource = {
        id: body?.id || `src-custom-${Date.now()}`,
        name: name || (kind === 'google-news' ? `Google News (${lang.toUpperCase()}): ${query}` : url),
        url,
        category,
        kind,
        lang,
        query: kind === 'google-news' ? query : undefined,
        enabled: true,
      }

      const state = await upsertRadarSource(source)
      return NextResponse.json({ success: true, source, state }, { status: 201 })
    }

    return NextResponse.json({ success: false, error: 'Unknown POST entity' }, { status: 400 })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to save Radar source'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const itemId = searchParams.get('itemId')
    const sourceId = searchParams.get('sourceId')

    if (itemId) {
      const state = await deleteRadarItem(itemId)
      return NextResponse.json({ success: true, state })
    }
    if (sourceId) {
      const state = await deleteRadarSource(sourceId)
      return NextResponse.json({ success: true, state })
    }

    return NextResponse.json(
      { success: false, error: 'Missing itemId or sourceId' },
      { status: 400 }
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete Radar record'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
