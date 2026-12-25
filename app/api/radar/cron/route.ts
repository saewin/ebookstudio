import { NextRequest, NextResponse } from 'next/server'
import { getRadarState, verifyCronSecret } from '@/lib/radarDb'
import { runRadarScan } from '@/lib/radarScanner'
import { ensureRadarSchedulerStarted } from '@/lib/radarScheduler'

export const maxDuration = 60

function extractToken(request: NextRequest): string | null {
  const auth = request.headers.get('authorization')
  if (auth && /^Bearer\s+/i.test(auth)) {
    return auth.replace(/^Bearer\s+/i, '').trim()
  }
  const headerToken = request.headers.get('x-radar-cron-token')
  if (headerToken) return headerToken.trim()
  return request.nextUrl.searchParams.get('token')
}

async function handleCron(request: NextRequest) {
  try {
    ensureRadarSchedulerStarted()
    const state = await getRadarState()
    const providedToken = extractToken(request)

    if (!verifyCronSecret(providedToken, state.config.cronToken)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: invalid radar cron token' },
        { status: 401 }
      )
    }

    const force = request.nextUrl.searchParams.get('force') === '1'
    if (!force && !state.config.autoScanEnabled) {
      return NextResponse.json({
        success: true,
        skipped: true,
        reason: 'auto-scan-disabled',
      })
    }

    const intervalMs = Math.max(1, state.config.intervalHours) * 3600_000
    const lastScanMs = state.config.lastScanAt ? Date.parse(state.config.lastScanAt) : 0
    // Allow 5-minute tolerance so exact 6-hour cron schedules never get skipped by a few seconds
    const toleranceMs = 5 * 60 * 1000

    if (!force && lastScanMs > 0 && Date.now() - lastScanMs < intervalMs - toleranceMs) {
      return NextResponse.json({
        success: true,
        skipped: true,
        reason: 'interval-not-elapsed',
        lastScanAt: state.config.lastScanAt,
        nextScanAt: state.config.nextScanAt,
      })
    }

    const result = await runRadarScan({
      trigger: 'cron',
      categoryFilter: 'all',
    })

    return NextResponse.json({
      success: true,
      skipped: false,
      run: result.run,
      itemsAdded: result.addedItems.length,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Cron scan failed'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  return handleCron(request)
}

export async function POST(request: NextRequest) {
  return handleCron(request)
}
