export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { ensureRadarSchedulerStarted } = await import('@/lib/radarScheduler')
    ensureRadarSchedulerStarted()
  }
}
