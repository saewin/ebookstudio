export type RenderEngine = 'cloud-gemini-omni' | 'colab-l4-comfyui'

export type VideoPreset =
  | 'onepersonceo-stickman-duality'
  | 'cashflow-pipeline-pipes'
  | 'parallel-paths-comic'
  | 'visual-metaphor-split'
  | 'brand-story-9x16'
  | 'product-cinematic-9x16'

export type ShotStatus = 'idle' | 'queued' | 'rendering' | 'qa-checking' | 'done' | 'failed'

export interface AutoQaReport {
  blackFrameCheck: 'pass' | 'fail' | 'pending'
  staticFrameCheck: 'pass' | 'fail' | 'pending'
  resolution?: string
  durationActual?: number
  fps?: number
  seed?: number
  notes?: string
  checkedAt?: string
}

export interface VideoShot {
  id: string
  index: number
  title: string
  beatLabel: string
  durationSec: number // 3 to 15
  cameraStyle: string
  promptEn: string
  negativePrompt: string
  audioCue: string
  topLabels?: {
    left: string
    right: string
  }
  referenceImageUrl?: string
  firstFrameUrl?: string
  lastFrameUrl?: string
  status: ShotStatus
  engineUsed?: RenderEngine
  outputVideoUrl?: string
  qaReport?: AutoQaReport
  error?: string
  updatedAt: string
}

export interface VideoProject {
  id: string
  title: string
  preset: VideoPreset
  aspectRatio: '9:16' | '16:9'
  resolution: '720p' | '1080p'
  preferredEngine: RenderEngine
  conceptTh: string
  referenceFaceUrl?: string
  shots: VideoShot[]
  createdAt: string
  updatedAt: string
}

export interface ColabWorkerConfig {
  workerToken: string
  driveFolderName: string
  defaultModel: 'wan2.1-i2v-14b' | 'minimax-h3-turbo'
  enableSsdCache: boolean
  enableAutoQa: boolean
  lastHeartbeatAt?: string
  lastGpuName?: string
}

export interface VideoStudioState {
  projects: VideoProject[]
  colabConfig: ColabWorkerConfig
}
