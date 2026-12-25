import { NextRequest, NextResponse } from 'next/server'
import { getRadarState } from '@/lib/radarDb'
import { isRadarScanRunning, runRadarScan } from '@/lib/radarScanner'
import { ensureRadarSchedulerStarted } from '@/lib/radarScheduler'
import type { RadarCategory } from '@/lib/radarTypes'

export const maxDuration = 60

export async function GET() {
  ensureRadarSchedulerStarted()
  return NextResponse.json({
    success: true,
    isScanning: isRadarScanRunning(),
  })
}

export async function POST(request: NextRequest) {
  try {
    ensureRadarSchedulerStarted()
    const body = await request.json().catch(() => ({}))
    const categoryFilter = (body?.categoryFilter || 'all') as RadarCategory | 'all'
    const customQuery = typeof body?.customQuery === 'string' ? body.customQuery.trim() : ''

    const result = await runRadarScan({
      trigger: 'manual',
      categoryFilter,
      customQuery: customQuery || undefined,
    })

    const state = await getRadarState()
    return NextResponse.json({
      success: true,
      run: result.run,
      addedItems: result.addedItems,
      state,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'สแกนสดไม่สำเร็จ'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
