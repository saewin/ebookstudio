export type BrainActId = 'prologue' | 'act-1' | 'act-2' | 'act-3' | 'act-4'

export type ReadinessAxis =
  | 'ide_safety'
  | 'brain1_clarity'
  | 'brain2_production'
  | 'brain3_ceo'

export type GameId =
  | 'warmup-stack'
  | 'game-1-cockpit'
  | 'game-2-inbox-tornado'
  | 'game-3-life-pulse'
  | 'game-4-guardrail-shield'
  | 'game-5a-skill-assembler'
  | 'game-5b-three-agent-factory'
  | 'game-6-graduation-profit-lab'
  | 'game-7a-orchestrator-blueprint'
  | 'game-7b-four-plug-wiring'
  | 'game-8a-rag-detective'
  | 'game-8b-vibe-smoke-tests'
  | 'game-8c-ceo-boss-run'

export interface JargonTerm {
  term: string
  explanation: string
}

export interface ConceptCard {
  id: string
  beat: 'hook' | 'mechanism' | 'example'
  title: string
  body: string
  imageUrl?: string
  imageAlt?: string
  jargonTerms?: JargonTerm[]
}

export interface MissionVideoChapter {
  time: string
  label: string
  takeaway: string
}

export interface MissionVideoSpec {
  title: string
  durationLabel: string
  defaultUrl?: string
  chapters: MissionVideoChapter[]
  scriptOutline: string[]
  pauseQuestion: string
  pauseOptions: string[]
  pauseCorrectIndex: number
  pauseExplanation: string
}

export interface IdeBossMission {
  title: string
  mode: 'Planning Mode' | 'Agent Mode'
  promptThai: string
  expectedArtifact: string
  checklist: string[]
}

export interface AcademyMission {
  id: string
  chapterNo: number
  chapterId: string
  actId: BrainActId
  axis: ReadinessAxis
  title: string
  subtitle: string
  badgeId?: string
  gameId: GameId
  gameTitle: string
  estimatedMinutes: number
  video: MissionVideoSpec
  conceptDeck: ConceptCard[]
  ideBoss: IdeBossMission
  instructorDebriefCue: string
}

export interface AcademyActMeta {
  id: BrainActId
  label: string
  thaiTitle: string
  subtitle: string
  accentColor: string
  badgeBg: string
  badgeText: string
  borderClass: string
}

export interface AcademyBadge {
  id: string
  emoji: string
  title: string
  description: string
  requiredMissionIds: string[]
}

export interface AcademyLevel {
  level: number
  minXp: number
  title: string
  subtitle: string
}

export interface ProfitLabInput {
  sellingPrice: number
  cogsAndShipping: number
  fixedCostPerUnit: number
  adCostCapPerUnit: number
  dailyAdBudget: number
  repeatOrdersPerDay: number
}

export interface ProfitLabOutput {
  netProfitPerUnit: number
  gpBeforeAdsPerUnit: number
  breakEvenRoas: number
  targetRoas: number
  paidOrdersPerDay: number
  paidNetProfitPerDay: number
  repeatProfitPerDay: number
  paidPoas: number
  blendedPoas: number
  totalDailyNetProfit: number
  monthlyNetProfit30d: number
  actualPaidRoas: number
  maskedAdLossAlert: boolean
}

export interface StarterKitProfile {
  brandName: string
  penName: string
  instructorName: string
  businessModel: string
  targetAudience: string
  forbiddenWords: string[]
  profitBenchmark: ProfitLabInput
}

export interface MissionProgress {
  videoWatched: boolean
  conceptCompleted: boolean
  gamePassed: boolean
  gameBestScore: number
  bossCompleted: boolean
}

export interface AcademyProgressState {
  version: 1
  xp: number
  freeExplore: boolean
  presenterMode: boolean
  streakDays: number
  lastActiveBangkokDate: string
  earnedBadgeIds: string[]
  missions: Record<string, MissionProgress>
  starterKitProfile: StarterKitProfile
}

export interface MiniGameProps {
  missionId: string
  part?: 'A' | 'B' | 'C'
  presenterMode?: boolean
  onComplete: (score: number, passed: boolean) => void
}

export interface StarterKitGeneratedFile {
  path: string
  title: string
  content: string
}
