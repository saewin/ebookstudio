import { getRadarState } from './radarDb'
import { isRadarScanRunning, runRadarScan } from './radarScanner'

const CHECK_TICK_MS = 15 * 60 * 1000 // Check every 15 minutes whether intervalHours (default 6h) has elapsed

const globalForScheduler = globalThis as typeof globalThis & {
  __onePersonCeoRadarTimer?: ReturnType<typeof setInterval> | null
  __onePersonCeoRadarBootstrapped?: boolean
}

export async function checkAndRunScheduledRadarScan(): Promise<{
  triggered: boolean
  reason: string
}> {
  if (isRadarScanRunning()) {
    return { triggered: false, reason: 'scan-already-running' }
  }

  const state = await getRadarState()
  if (!state.config.autoScanEnabled) {
    return { triggered: false, reason: 'auto-scan-disabled' }
  }

  const intervalMs = Math.max(1, state.config.intervalHours) * 3600_000
  const lastScanMs = state.config.lastScanAt ? Date.parse(state.config.lastScanAt) : 0
  const nowMs = Date.now()

  if (lastScanMs > 0 && nowMs - lastScanMs < intervalMs) {
    return { triggered: false, reason: 'interval-not-elapsed' }
  }

  try {
    await runRadarScan({ trigger: 'auto-interval', categoryFilter: 'all' })
    return { triggered: true, reason: 'scheduled-scan-completed' }
  } catch (err) {
    console.error('[RadarScheduler] Scheduled scan failed:', err)
    return { triggered: false, reason: 'scan-error' }
  }
}

export function ensureRadarSchedulerStarted(): void {
  if (globalForScheduler.__onePersonCeoRadarBootstrapped) {
    return
  }
  globalForScheduler.__onePersonCeoRadarBootstrapped = true

  // Do not run background timers during Next.js static build phase
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    return
  }

  const timer = setInterval(() => {
    void checkAndRunScheduledRadarScan()
  }, CHECK_TICK_MS)

  if (typeof timer.unref === 'function') {
    timer.unref()
  }

  globalForScheduler.__onePersonCeoRadarTimer = timer
}
