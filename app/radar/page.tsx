import RadarClient from './RadarClient'
import { getRadarState } from '@/lib/radarDb'
import { ensureRadarSchedulerStarted } from '@/lib/radarScheduler'

export const dynamic = 'force-dynamic'

export default async function RadarPage() {
  ensureRadarSchedulerStarted()
  const state = await getRadarState()
  return <RadarClient initialState={state} />
}
