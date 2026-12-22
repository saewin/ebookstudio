'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import {
  Play,
  Square,
  Download,
  Sparkles,
  Volume2,
  VolumeX,
  RotateCcw,
  Film,
  CheckCircle2,
} from 'lucide-react'

type MotionTemplate = 'stickman-duality' | 'cashflow-pipes'

interface StickmanConfig {
  leftHeader: string
  rightHeader: string
  currency: string
  leftTarget: number
  rightTarget: number
  unitSuffix: string
  leftTags: string[]
  rightBadges: string[]
  punchline1: string
  punchline2: string
}

interface PipesConfig {
  leftHeader: string
  rightHeader: string
  currency: string
  leftPipe: string
  rightPipes: string[]
  scissorsLabel: string
  punchline: string
}

const DEFAULT_STICKMAN: StickmanConfig = {
  leftHeader: 'OLD CEO',
  rightHeader: 'ONE-PERSON CEO',
  currency: '฿',
  leftTarget: 120000,
  rightTarget: 3500,
  unitSuffix: '/ด.',
  leftTags: ['เช่าออฟฟิศ ฿25,000', 'ทีมงาน 5 คน ฿85,000', 'ประชุมทั้งวัน', 'หมดไฟ'],
  rightBadges: ['เวลา', 'เงินสด', 'สุขภาพ', 'อิสระ'],
  punchline1: 'ธุรกิจใหญ่ไม่ได้วัดจากจำนวนลูกน้อง',
  punchline2: 'แต่วัดจากระบบ AI ที่คุณสร้าง',
}

const STICKMAN_EPISODES: { label: string; config: StickmanConfig }[] = [
  {
    label: 'EP.1 ต้นทุน/เดือน (฿120,000 vs ฿3,500)',
    config: DEFAULT_STICKMAN,
  },
  {
    label: 'EP.2 แอดมิน vs AI 24 ชม. (฿18,000 vs ฿2,500)',
    config: {
      leftHeader: 'OLD CEO',
      rightHeader: 'ONE-PERSON CEO',
      currency: '฿',
      leftTarget: 18000,
      rightTarget: 2500,
      unitSuffix: '/ด.',
      leftTags: ['แอดมินลาออก', 'แชทค้างตอน 5 ทุ่ม', 'ตอบไม่ทันลูกค้าหนี', 'จ่ายเงินเดือนเต็ม'],
      rightBadges: ['ตอบใน 10 วิ', '24 ชม.', 'ไม่ลาป่วย', 'ปิดยอดไว'],
      punchline1: 'ยอดขายหายไม่ใช่เพราะแอดไม่ปัง',
      punchline2: 'แต่เพราะคุณยังใช้แรงคนตอบแชท 24 ชม.',
    },
  },
  {
    label: 'EP.3 ชั่วโมงทำงาน/วัน (12 ชม. vs 4 ชม.)',
    config: {
      leftHeader: 'OLD CEO',
      rightHeader: 'ONE-PERSON CEO',
      currency: '',
      leftTarget: 12,
      rightTarget: 4,
      unitSuffix: ' ชม./วัน',
      leftTags: ['แก้ปัญหาจุกจิก', 'ตามงานลูกน้อง', 'ทำเองทุกอย่าง', 'ไม่มีเวลาให้บ้าน'],
      rightBadges: ['AI รัน 80%', 'คนคุม 20%', 'โฟกัสกลยุทธ์', 'มีชีวิตจริง'],
      punchline1: 'ทำงานหนักวันละ 12 ชั่วโมงไม่ใช่ความภูมิใจ',
      punchline2: 'ถ้าธุรกิจหยุดหมุนทันทีที่คุณพัก',
    },
  },
  {
    label: 'EP.4 งบทำคอนเทนต์/SEO (฿45,000 vs ฿2,500)',
    config: {
      leftHeader: 'OLD CEO',
      rightHeader: 'ONE-PERSON CEO',
      currency: '฿',
      leftTarget: 45000,
      rightTarget: 2500,
      unitSuffix: '/ด.',
      leftTags: ['จ้างทีม 3 คน', 'ลงได้ 4 โพสต์/ด.', 'คิดหัวข้อไม่ออก', 'เพจร้าง'],
      rightBadges: ['1 ไอเดีย=10 สื่อ', '2 ชม./สัปดาห์', 'ติด Google', 'โตอัตโนมัติ'],
      punchline1: 'คนทำคอนเทนต์ชนะไม่ใช่คนที่มีทีมใหญ่สุด',
      punchline2: 'แต่คือคนที่มีระบบ AI ผลิตสื่อสม่ำเสมอที่สุด',
    },
  },
]

const DEFAULT_PIPES: PipesConfig = {
  leftHeader: '1 INCOME',
  rightHeader: '5 AI INCOMES',
  currency: '฿',
  leftPipe: 'JOB',
  rightPipes: ['JOB', 'EBOOK', 'WORKSHOP', 'AI APP', 'CONTENT'],
  scissorsLabel: 'BOSS',
  punchline: 'อย่าฝากชีวิตไว้กับท่อรายได้แค่ท่อเดียว',
}

const CANVAS_W = 720
const CANVAS_H = 1280

function easeOutBack(t: number) {
  const c1 = 1.70158
  const c3 = c1 + 1
  const x = Math.min(1, Math.max(0, t))
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}

function easeInOutCubic(t: number) {
  const x = Math.min(1, Math.max(0, t))
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.closePath()
}

function drawStickman(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  scale: number,
  pose: 'stressed' | 'calm' | 'celebrate' | 'slump',
  color = '#111827'
) {
  ctx.save()
  ctx.translate(cx, baseY)
  ctx.scale(scale, scale)

  // Soft diagonal floor shadow
  ctx.fillStyle = 'rgba(0,0,0,0.12)'
  ctx.beginPath()
  ctx.ellipse(12, 6, 44, 10, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = 14

  const hunch = pose === 'stressed' || pose === 'slump' ? 14 : 0

  // Legs
  ctx.beginPath()
  ctx.moveTo(0, -65)
  ctx.lineTo(-22, 0)
  ctx.moveTo(0, -65)
  ctx.lineTo(22, 0)
  ctx.stroke()

  // Torso
  ctx.lineWidth = 18
  ctx.beginPath()
  ctx.moveTo(0, -65)
  ctx.lineTo(hunch * 0.6, -135)
  ctx.stroke()

  // Head
  ctx.beginPath()
  ctx.arc(hunch, -168, 26, 0, Math.PI * 2)
  ctx.fill()

  // Arms
  ctx.lineWidth = 12
  ctx.beginPath()
  if (pose === 'celebrate') {
    ctx.moveTo(0, -125)
    ctx.lineTo(-42, -172)
    ctx.moveTo(0, -125)
    ctx.lineTo(42, -172)
  } else if (pose === 'calm') {
    ctx.moveTo(0, -125)
    ctx.lineTo(-32, -92)
    ctx.lineTo(-10, -86)
    ctx.moveTo(0, -125)
    ctx.lineTo(32, -92)
    ctx.lineTo(14, -86)
  } else if (pose === 'stressed') {
    ctx.moveTo(hunch * 0.5, -125)
    ctx.lineTo(-24 + hunch, -155)
    ctx.moveTo(hunch * 0.5, -125)
    ctx.lineTo(34 + hunch, -155)
  } else {
    ctx.moveTo(hunch * 0.5, -125)
    ctx.lineTo(-26 + hunch, -72)
    ctx.moveTo(hunch * 0.5, -125)
    ctx.lineTo(26 + hunch, -72)
  }
  ctx.stroke()
  ctx.restore()
}

export default function Motion2DRenderer() {
  const [template, setTemplate] = useState<MotionTemplate>('stickman-duality')
  const [stickman, setStickman] = useState<StickmanConfig>(DEFAULT_STICKMAN)
  const [pipes, setPipes] = useState<PipesConfig>(DEFAULT_PIPES)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [progressSec, setProgressSec] = useState(0)
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null)
  const [recordedMime, setRecordedMime] = useState<string>('video/webm')

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const triggeredEventsRef = useRef<Set<string>>(new Set())

  const totalDuration = template === 'stickman-duality' ? 11 : 15

  const playSfx = useCallback(
    (type: 'pop' | 'tick' | 'snip' | 'chime', dest?: MediaStreamAudioDestinationNode) => {
      if (!soundEnabled && !dest) return
      const ctx = audioCtxRef.current
      if (!ctx) return
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      if (type === 'pop') {
        osc.type = 'sine'
        osc.frequency.setValueAtTime(320, now)
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.08)
        gain.gain.setValueAtTime(0.16, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1)
      } else if (type === 'tick') {
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(920, now)
        gain.gain.setValueAtTime(0.07, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04)
      } else if (type === 'snip') {
        osc.type = 'sawtooth'
        osc.frequency.setValueAtTime(600, now)
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.22)
        gain.gain.setValueAtTime(0.24, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24)
      } else {
        osc.type = 'sine'
        osc.frequency.setValueAtTime(523.25, now)
        osc.frequency.setValueAtTime(659.25, now + 0.1)
        osc.frequency.setValueAtTime(783.99, now + 0.2)
        gain.gain.setValueAtTime(0.16, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55)
      }

      osc.connect(gain)
      if (soundEnabled) gain.connect(ctx.destination)
      if (dest) gain.connect(dest)
      osc.start(now)
      osc.stop(now + 0.6)
    },
    [soundEnabled]
  )

  const renderStickmanFrame = useCallback(
    (ctx: CanvasRenderingContext2D, t: number, dest?: MediaStreamAudioDestinationNode) => {
      // Off-white radial vignette studio backdrop
      const bg = ctx.createRadialGradient(
        CANVAS_W / 2,
        CANVAS_H * 0.48,
        80,
        CANVAS_W / 2,
        CANVAS_H * 0.48,
        CANVAS_H * 0.72
      )
      bg.addColorStop(0, '#f9fafb')
      bg.addColorStop(1, '#e2e8f0')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

      // Thin vertical center divider
      ctx.strokeStyle = '#cbd5e1'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(CANVAS_W / 2, 130)
      ctx.lineTo(CANVAS_W / 2, CANVAS_H - 130)
      ctx.stroke()

      // Live ticking counters (0 -> 5.5s)
      const countP = easeInOutCubic(t / 5.5)
      const leftVal = Math.round(stickman.leftTarget * countP)
      const rightVal = Math.round(stickman.rightTarget * Math.min(1, countP * 1.15))

      // Top HUD headers & counters
      ctx.textAlign = 'center'
      ctx.fillStyle = '#0f172a'
      ctx.font = '800 34px system-ui, -apple-system, sans-serif'
      ctx.fillText(stickman.leftHeader, CANVAS_W * 0.25, 195)
      ctx.fillText(stickman.rightHeader, CANVAS_W * 0.75, 195)

      ctx.font = '800 44px ui-monospace, SFMono-Regular, monospace'
      ctx.fillStyle = '#dc2626'
      ctx.fillText(
        `${stickman.currency}${leftVal.toLocaleString()}${stickman.unitSuffix}`,
        CANVAS_W * 0.25,
        255
      )
      ctx.fillStyle = '#059669'
      ctx.fillText(
        `${stickman.currency}${rightVal.toLocaleString()}${stickman.unitSuffix}`,
        CANVAS_W * 0.75,
        255
      )

      // Zoom-out reveal progress (5.5s -> 7.2s)
      const zoomOut = easeInOutCubic((t - 5.5) / 1.7)
      const charScale = 1.2 - zoomOut * 0.42
      const floorY = 980 + zoomOut * 85

      // Stage 2 Environments (fade in with zoomOut)
      if (zoomOut > 0.02) {
        ctx.save()
        ctx.globalAlpha = zoomOut

        // Left cramped dark office cubicle
        ctx.fillStyle = '#475569'
        drawRoundedRect(ctx, 48, floorY - 280, 260, 280, 12)
        ctx.fill()
        ctx.fillStyle = '#1e293b'
        ctx.fillRect(72, floorY - 245, 95, 70)
        ctx.fillRect(188, floorY - 245, 95, 70)
        // Red bill stacks
        ctx.fillStyle = '#ef4444'
        for (let i = 0; i < 4; i++) {
          ctx.fillRect(62 + i * 16, floorY - 38 - i * 12, 46, 12)
        }

        // Right bright modern 2-story home with glowing yellow windows
        ctx.fillStyle = '#ffffff'
        ctx.strokeStyle = '#0f172a'
        ctx.lineWidth = 4
        drawRoundedRect(ctx, CANVAS_W / 2 + 46, floorY - 310, 268, 310, 14)
        ctx.fill()
        ctx.stroke()

        // Glowing warm yellow windows
        ctx.fillStyle = '#fde047'
        ctx.shadowColor = '#facc15'
        ctx.shadowBlur = 18
        ctx.fillRect(CANVAS_W / 2 + 76, floorY - 270, 85, 75)
        ctx.fillRect(CANVAS_W / 2 + 196, floorY - 270, 85, 75)
        ctx.fillRect(CANVAS_W / 2 + 196, floorY - 155, 85, 85)
        ctx.shadowBlur = 0

        // Door
        ctx.fillStyle = '#10b981'
        drawRoundedRect(ctx, CANVAS_W / 2 + 86, floorY - 130, 72, 130, 8)
        ctx.fill()
        ctx.restore()
      }

      // Draw Left & Right Stickmen
      drawStickman(
        ctx,
        CANVAS_W * 0.25,
        floorY,
        charScale,
        t < 5.5 ? 'stressed' : 'slump',
        '#111827'
      )
      drawStickman(
        ctx,
        CANVAS_W * 0.75,
        floorY,
        charScale,
        t < 7.2 ? 'calm' : 'celebrate',
        '#0f172a'
      )

      // Laptop + AI Orbital Nodes on Right side (Stage 1)
      if (zoomOut < 0.85) {
        ctx.save()
        ctx.globalAlpha = 1 - zoomOut
        const lx = CANVAS_W * 0.75
        const ly = floorY - 115
        ctx.fillStyle = '#0f172a'
        drawRoundedRect(ctx, lx - 36, ly, 72, 44, 6)
        ctx.fill()
        ctx.fillStyle = '#10b981'
        ctx.fillRect(lx - 30, ly + 6, 60, 32)
        // Orbiting AI dots
        for (let i = 0; i < 4; i++) {
          const ang = t * 2.2 + (i * Math.PI) / 2
          const ox = lx + Math.cos(ang) * 95
          const oy = ly - 30 + Math.sin(ang) * 42
          ctx.fillStyle = '#10b981'
          ctx.beginPath()
          ctx.arc(ox, oy, 10, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }

      // Popping Red Cost Tags on Left (1.0s, 2.1s, 3.2s, 4.3s)
      stickman.leftTags.forEach((tag, i) => {
        const start = 0.9 + i * 1.05
        if (t < start) return
        const key = `tag-${i}`
        if (!triggeredEventsRef.current.has(key)) {
          triggeredEventsRef.current.add(key)
          playSfx('pop', dest)
        }
        const pop = easeOutBack((t - start) / 0.35)
        const tx = CANVAS_W * 0.25 + (i % 2 === 0 ? -18 : 18)
        const ty = 490 + i * 62
        ctx.save()
        ctx.translate(tx, ty)
        ctx.scale(pop, pop)
        ctx.fillStyle = '#dc2626'
        drawRoundedRect(ctx, -125, -24, 250, 48, 24)
        ctx.fill()
        ctx.fillStyle = '#ffffff'
        ctx.font = '700 22px system-ui, -apple-system, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(tag, 0, 8)
        ctx.restore()
      })

      // Floating Green Asset Badges on Right (7.2s+)
      stickman.rightBadges.forEach((badge, i) => {
        const start = 7.1 + i * 0.45
        if (t < start) return
        const key = `badge-${i}`
        if (!triggeredEventsRef.current.has(key)) {
          triggeredEventsRef.current.add(key)
          playSfx('pop', dest)
        }
        const pop = easeOutBack((t - start) / 0.35)
        const floatY = Math.sin(t * 3 + i) * 6
        const bx = CANVAS_W / 2 + 95 + (i % 2) * 165
        const by = 525 + Math.floor(i / 2) * 76 + floatY
        ctx.save()
        ctx.translate(bx, by)
        ctx.scale(pop, pop)
        ctx.fillStyle = '#059669'
        drawRoundedRect(ctx, -68, -24, 136, 48, 24)
        ctx.fill()
        ctx.fillStyle = '#ffffff'
        ctx.font = '700 24px system-ui, -apple-system, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(`✓ ${badge}`, 0, 8)
        ctx.restore()
      })

      // Centered 2-Line Punchline (6.4s & 8.4s)
      if (t >= 6.4) {
        const a1 = Math.min(1, (t - 6.4) / 0.5)
        ctx.save()
        ctx.globalAlpha = a1
        ctx.fillStyle = 'rgba(255,255,255,0.92)'
        drawRoundedRect(ctx, 44, 305, CANVAS_W - 88, 132, 20)
        ctx.fill()
        ctx.fillStyle = '#0f172a'
        ctx.font = '800 32px system-ui, -apple-system, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(stickman.punchline1, CANVAS_W / 2, 360)
        if (t >= 8.2) {
          const key = 'punch-2'
          if (!triggeredEventsRef.current.has(key)) {
            triggeredEventsRef.current.add(key)
            playSfx('chime', dest)
          }
          ctx.globalAlpha = Math.min(1, (t - 8.2) / 0.5)
          ctx.fillStyle = '#059669'
          ctx.font = '900 36px system-ui, -apple-system, sans-serif'
          ctx.fillText(stickman.punchline2, CANVAS_W / 2, 412)
        }
        ctx.restore()
      }

      // Brand Footer
      ctx.fillStyle = '#64748b'
      ctx.font = '600 20px system-ui, -apple-system, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('ONEPERSONCEO.COM', CANVAS_W / 2, CANVAS_H - 55)
    },
    [stickman, playSfx]
  )

  const renderPipesFrame = useCallback(
    (ctx: CanvasRenderingContext2D, t: number, dest?: MediaStreamAudioDestinationNode) => {
      // Dark industrial brick background
      ctx.fillStyle = '#1c1410'
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

      // Subtle brick pattern
      ctx.strokeStyle = 'rgba(255,255,255,0.04)'
      ctx.lineWidth = 2
      for (let row = 0; row < 32; row++) {
        const y = row * 40
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(CANVAS_W, y)
        ctx.stroke()
        const offset = (row % 2) * 45
        for (let col = 0; col < 10; col++) {
          ctx.beginPath()
          ctx.moveTo(col * 90 + offset, y)
          ctx.lineTo(col * 90 + offset, y + 40)
          ctx.stroke()
        }
      }

      // Warm overhead cone spotlights
      const drawSpot = (cx: number) => {
        const grad = ctx.createRadialGradient(cx, 120, 20, cx, 550, 480)
        grad.addColorStop(0, 'rgba(251, 191, 36, 0.24)')
        grad.addColorStop(1, 'rgba(251, 191, 36, 0)')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)
      }
      drawSpot(CANVAS_W * 0.25)
      drawSpot(CANVAS_W * 0.75)

      const cutTime = 6.5
      const isCut = t >= cutTime
      const zoomRight = easeInOutCubic((t - 7.8) / 1.8)

      if (isCut && !triggeredEventsRef.current.has('snip')) {
        triggeredEventsRef.current.add('snip')
        playSfx('snip', dest)
      }

      ctx.save()
      // Smooth camera zoom onto right side after cut
      if (zoomRight > 0) {
        const scale = 1 + zoomRight * 0.42
        ctx.translate(CANVAS_W * 0.5, CANVAS_H * 0.55)
        ctx.scale(scale, scale)
        ctx.translate(-CANVAS_W * (0.5 + zoomRight * 0.18), -CANVAS_H * 0.55)
      }

      // Headers
      ctx.textAlign = 'center'
      ctx.font = '900 38px system-ui, -apple-system, sans-serif'
      ctx.fillStyle = '#ffffff'
      ctx.fillText(pipes.leftHeader, CANVAS_W * 0.25, 190)
      ctx.fillText(pipes.rightHeader, CANVAS_W * 0.73, 190)

      // Helper to draw a pipe + pouring coins
      const drawPipe = (
        x: number,
        label: string,
        flowing: boolean,
        crossedOut: boolean,
        seedOffset: number
      ) => {
        // Metallic pipe
        const pg = ctx.createLinearGradient(x - 14, 0, x + 14, 0)
        pg.addColorStop(0, '#475569')
        pg.addColorStop(0.5, '#cbd5e1')
        pg.addColorStop(1, '#334155')
        ctx.fillStyle = pg
        ctx.fillRect(x - 12, 230, 24, 340)

        // White pill tag
        ctx.fillStyle = '#ffffff'
        drawRoundedRect(ctx, x - 44, 310 + (seedOffset % 2) * 44, 88, 30, 15)
        ctx.fill()
        ctx.fillStyle = '#0f172a'
        ctx.font = '800 15px system-ui, sans-serif'
        ctx.fillText(label, x, 330 + (seedOffset % 2) * 44)

        if (crossedOut) {
          ctx.strokeStyle = '#ef4444'
          ctx.lineWidth = 5
          ctx.beginPath()
          ctx.moveTo(x - 42, 325 + (seedOffset % 2) * 44)
          ctx.lineTo(x + 42, 325 + (seedOffset % 2) * 44)
          ctx.stroke()
        }

        // Falling coins & green bills
        if (flowing) {
          for (let c = 0; c < 4; c++) {
            const cy = 580 + (((t * 260 + c * 95 + seedOffset * 37) % 280))
            if (c % 2 === 0) {
              ctx.fillStyle = '#fbbf24'
              ctx.beginPath()
              ctx.arc(x + Math.sin(cy * 0.04) * 6, cy, 10, 0, Math.PI * 2)
              ctx.fill()
            } else {
              ctx.fillStyle = '#22c55e'
              ctx.fillRect(x - 12, cy - 6, 24, 13)
            }
          }
        }
      }

      // Left single pipe
      drawPipe(CANVAS_W * 0.25, pipes.leftPipe, !isCut, isCut, 0)

      // Right 5 pipes
      const rightStart = CANVAS_W * 0.54
      const rightGap = 68
      pipes.rightPipes.slice(0, 5).forEach((label, idx) => {
        const px = rightStart + idx * rightGap
        const isJobPipe = idx === 0
        drawPipe(px, label, !(isJobPipe && isCut), isJobPipe && isCut, idx + 1)
      })

      // Red BOSS Scissors animation around cutTime (5.6s -> 7.6s)
      if (t >= 5.6 && t <= 7.8) {
        const scissorP = Math.min(1, (t - 5.6) / 0.9)
        const sx1 = CANVAS_W * 0.25
        const sx2 = rightStart
        ;[sx1, sx2].forEach((sx) => {
          ctx.save()
          ctx.translate(sx, 480)
          ctx.fillStyle = '#ef4444'
          drawRoundedRect(ctx, -46, -24, 92, 40, 12)
          ctx.fill()
          ctx.fillStyle = '#ffffff'
          ctx.font = '900 18px system-ui, sans-serif'
          ctx.fillText(`✂ ${pipes.scissorsLabel}`, 0, 2)
          if (Math.abs(t - cutTime) < 0.35) {
            ctx.fillStyle = '#fde047'
            ctx.beginPath()
            ctx.arc(0, 0, 34 * scissorP, 0, Math.PI * 2)
            ctx.fill()
          }
          ctx.restore()
        })
      }

      // Metal Buckets + Green LED Counters
      const leftAmount = Math.round(Math.min(t, cutTime) * 4200)
      const rightAmount = Math.round(
        t < cutTime ? t * 14500 : cutTime * 14500 + (t - cutTime) * 18500
      )

      const drawBucket = (bx: number, bw: number, amount: number, active: boolean) => {
        ctx.fillStyle = '#334155'
        drawRoundedRect(ctx, bx - bw / 2, 855, bw, 175, 16)
        ctx.fill()
        ctx.strokeStyle = '#94a3b8'
        ctx.lineWidth = 4
        ctx.stroke()

        // LED Panel
        ctx.fillStyle = '#020617'
        drawRoundedRect(ctx, bx - bw / 2 + 16, 915, bw - 32, 62, 10)
        ctx.fill()
        ctx.fillStyle = active ? '#4ade80' : '#ef4444'
        ctx.shadowColor = active ? '#22c55e' : '#ef4444'
        ctx.shadowBlur = 12
        ctx.font = '800 30px ui-monospace, SFMono-Regular, monospace'
        ctx.fillText(`${pipes.currency}${amount.toLocaleString()}`, bx, 956)
        ctx.shadowBlur = 0
      }

      drawBucket(CANVAS_W * 0.25, 220, leftAmount, !isCut)
      drawBucket(CANVAS_W * 0.73, 330, rightAmount, true)

      ctx.restore()

      // Bottom Punchline Banner (after cut)
      if (t >= 8.5) {
        ctx.save()
        ctx.globalAlpha = Math.min(1, (t - 8.5) / 0.6)
        ctx.fillStyle = 'rgba(0,0,0,0.78)'
        drawRoundedRect(ctx, 40, CANVAS_H - 180, CANVAS_W - 80, 76, 16)
        ctx.fill()
        ctx.fillStyle = '#fde047'
        ctx.font = '800 28px system-ui, -apple-system, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(pipes.punchline, CANVAS_W / 2, CANVAS_H - 133)
        ctx.restore()
      }

      ctx.fillStyle = '#94a3b8'
      ctx.font = '600 20px system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('ONEPERSONCEO.COM', CANVAS_W / 2, CANVAS_H - 45)
    },
    [pipes, playSfx]
  )

  const drawAtTime = useCallback(
    (t: number, dest?: MediaStreamAudioDestinationNode) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      if (template === 'stickman-duality') {
        renderStickmanFrame(ctx, t, dest)
      } else {
        renderPipesFrame(ctx, t, dest)
      }
    },
    [template, renderStickmanFrame, renderPipesFrame]
  )

  // Draw preview frame when config changes
  useEffect(() => {
    if (!isPlaying && !isRecording) {
      drawAtTime(template === 'stickman-duality' ? 8.8 : 9.5)
    }
  }, [template, stickman, pipes, isPlaying, isRecording, drawAtTime])

  const stopPlayback = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop()
    }
    setIsPlaying(false)
    setIsRecording(false)
  }, [])

  const startRun = useCallback(
    (record: boolean) => {
      stopPlayback()
      const canvas = canvasRef.current
      if (!canvas) return
      triggeredEventsRef.current = new Set()

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const audioCtx = new AudioCtx()
      audioCtxRef.current = audioCtx
      const audioDest = record ? audioCtx.createMediaStreamDestination() : undefined

      if (record) {
        setRecordedUrl(null)
        const canvasStream = canvas.captureStream(30)
        const combinedTracks = [
          ...canvasStream.getVideoTracks(),
          ...(audioDest ? audioDest.stream.getAudioTracks() : []),
        ]
        const combinedStream = new MediaStream(combinedTracks)
        const preferredMime = MediaRecorder.isTypeSupported('video/mp4;codecs=avc1')
          ? 'video/mp4;codecs=avc1'
          : MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
          ? 'video/webm;codecs=vp9'
          : 'video/webm'
        setRecordedMime(preferredMime)

        const chunks: Blob[] = []
        const recorder = new MediaRecorder(combinedStream, {
          mimeType: preferredMime,
          videoBitsPerSecond: 5_000_000,
        })
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.push(e.data)
        }
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: preferredMime })
          const url = URL.createObjectURL(blob)
          setRecordedUrl(url)
          setIsRecording(false)
          setIsPlaying(false)
          audioCtx.close().catch(() => {})
        }
        recorderRef.current = recorder
        recorder.start()
        setIsRecording(true)
      }

      setIsPlaying(true)
      const startTime = performance.now()
      let lastBeatIdx = -1

      const tick = (now: number) => {
        const elapsed = (now - startTime) / 1000
        setProgressSec(Math.min(totalDuration, elapsed))

        // Subtle rhythmic tick pulse every 0.5s
        const beatIdx = Math.floor(elapsed * 2)
        if (beatIdx !== lastBeatIdx && elapsed < totalDuration - 0.5) {
          lastBeatIdx = beatIdx
          playSfx('tick', audioDest)
        }

        drawAtTime(Math.min(totalDuration, elapsed), audioDest)

        if (elapsed >= totalDuration) {
          if (record && recorderRef.current && recorderRef.current.state !== 'inactive') {
            recorderRef.current.stop()
          } else {
            setIsPlaying(false)
            audioCtx.close().catch(() => {})
          }
          return
        }
        rafRef.current = requestAnimationFrame(tick)
      }

      rafRef.current = requestAnimationFrame(tick)
    },
    [stopPlayback, totalDuration, drawAtTime, playSfx]
  )

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const downloadExt = recordedMime.includes('mp4') ? 'mp4' : 'webm'

  return (
    <div className="p-6 rounded-2xl border-2 border-emerald-500/35 bg-gradient-to-br from-emerald-500/5 via-card to-sky-500/5 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
            <Sparkles className="w-4 h-4" /> โหมดฟรี 0 บาท • ไม่ต้องใช้ API วิดีโอ • ตัวหนังสือไทยคมเป๊ะ 100%
          </div>
          <h2 className="text-xl font-bold mt-1">
            เรนเดอร์คลิปไวรัล 2D Motion 9:16 ในเบราว์เซอร์ (พร้อมเสียง SFX ในตัว)
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTemplate('stickman-duality')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              template === 'stickman-duality'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'border-border hover:bg-muted'
            }`}
          >
            1. Stickman Duality (33K ไลก์ • 11 วิ)
          </button>
          <button
            type="button"
            onClick={() => setTemplate('cashflow-pipes')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              template === 'cashflow-pipes'
                ? 'bg-amber-600 text-white border-amber-600'
                : 'border-border hover:bg-muted'
            }`}
          >
            2. Cashflow Pipes ท่อรายได้ (68K ไลก์ • 15 วิ)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Controls */}
        <div className="lg:col-span-7 space-y-4">
          {template === 'stickman-duality' && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-muted-foreground">
                เลือกตอนไวรัล OLD CEO vs ONE-PERSON CEO (คลิกเดียวเปลี่ยนข้อความทั้งหมด):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {STICKMAN_EPISODES.map((ep) => (
                  <button
                    key={ep.label}
                    type="button"
                    onClick={() => setStickman(ep.config)}
                    className="px-2.5 py-1.5 rounded-lg border border-border bg-background hover:border-emerald-500 hover:bg-emerald-500/10 text-[11px] font-medium transition"
                  >
                    {ep.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {template === 'stickman-duality' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-muted-foreground">หัวข้อฝั่งซ้าย (Pain / ต้นทุนเก่า)</label>
                <input
                  value={stickman.leftHeader}
                  onChange={(e) => setStickman({ ...stickman, leftHeader: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>
              <div>
                <label className="text-muted-foreground">หัวข้อฝั่งขวา (OnePersonCEO)</label>
                <input
                  value={stickman.rightHeader}
                  onChange={(e) => setStickman({ ...stickman, rightHeader: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>
              <div>
                <label className="text-muted-foreground">ตัวเลขวิ่งฝั่งซ้าย (บาท/เดือน)</label>
                <input
                  type="number"
                  value={stickman.leftTarget}
                  onChange={(e) =>
                    setStickman({ ...stickman, leftTarget: Number(e.target.value) || 0 })
                  }
                  className="w-full mt-1 rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>
              <div>
                <label className="text-muted-foreground">ตัวเลขวิ่งฝั่งขวา (บาท/เดือน)</label>
                <input
                  type="number"
                  value={stickman.rightTarget}
                  onChange={(e) =>
                    setStickman({ ...stickman, rightTarget: Number(e.target.value) || 0 })
                  }
                  className="w-full mt-1 rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-muted-foreground">ป้ายสีแดงฝั่งซ้าย (คั่นด้วยลูกน้ำ ,)</label>
                <input
                  value={stickman.leftTags.join(', ')}
                  onChange={(e) =>
                    setStickman({
                      ...stickman,
                      leftTags: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                        .slice(0, 4),
                    })
                  }
                  className="w-full mt-1 rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-muted-foreground">ป้ายผลลัพธ์สีเขียวฝั่งขวา (คั่นด้วยลูกน้ำ ,)</label>
                <input
                  value={stickman.rightBadges.join(', ')}
                  onChange={(e) =>
                    setStickman({
                      ...stickman,
                      rightBadges: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                        .slice(0, 4),
                    })
                  }
                  className="w-full mt-1 rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>
              <div>
                <label className="text-muted-foreground">คำคมกลางจอ บรรทัดที่ 1</label>
                <input
                  value={stickman.punchline1}
                  onChange={(e) => setStickman({ ...stickman, punchline1: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>
              <div>
                <label className="text-muted-foreground">คำคมกลางจอ บรรทัดที่ 2 (สีเขียวเน้น)</label>
                <input
                  value={stickman.punchline2}
                  onChange={(e) => setStickman({ ...stickman, punchline2: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-muted-foreground">หัวข้อฝั่งซ้าย</label>
                <input
                  value={pipes.leftHeader}
                  onChange={(e) => setPipes({ ...pipes, leftHeader: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>
              <div>
                <label className="text-muted-foreground">หัวข้อฝั่งขวา</label>
                <input
                  value={pipes.rightHeader}
                  onChange={(e) => setPipes({ ...pipes, rightHeader: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>
              <div>
                <label className="text-muted-foreground">ชื่อท่อฝั่งซ้าย (ที่จะโดนตัด)</label>
                <input
                  value={pipes.leftPipe}
                  onChange={(e) => setPipes({ ...pipes, leftPipe: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>
              <div>
                <label className="text-muted-foreground">ป้ายกรรไกรสีแดง (ตัวตัดท่อ)</label>
                <input
                  value={pipes.scissorsLabel}
                  onChange={(e) => setPipes({ ...pipes, scissorsLabel: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-muted-foreground">ชื่อ 5 ท่อรายได้ฝั่งขวา (คั่นด้วยลูกน้ำ ,)</label>
                <input
                  value={pipes.rightPipes.join(', ')}
                  onChange={(e) =>
                    setPipes({
                      ...pipes,
                      rightPipes: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean)
                        .slice(0, 5),
                    })
                  }
                  className="w-full mt-1 rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-muted-foreground">ข้อความสรุปท้ายคลิป</label>
                <input
                  value={pipes.punchline}
                  onChange={(e) => setPipes({ ...pipes, punchline: e.target.value })}
                  className="w-full mt-1 rounded-lg border border-border bg-background px-3 py-2"
                />
              </div>
            </div>
          )}

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {!isPlaying ? (
              <button
                type="button"
                onClick={() => startRun(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border hover:bg-muted text-xs font-semibold"
              >
                <Play className="w-4 h-4" /> เล่นพรีวิว ({totalDuration} วิ)
              </button>
            ) : (
              <button
                type="button"
                onClick={stopPlayback}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600 text-white text-xs font-semibold"
              >
                <Square className="w-4 h-4" /> หยุด ({progressSec.toFixed(1)}s / {totalDuration}s)
              </button>
            )}

            <button
              type="button"
              disabled={isRecording}
              onClick={() => startRun(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm transition"
            >
              <Film className="w-4 h-4" />
              {isRecording
                ? `กำลังอัดคลิป... ${progressSec.toFixed(1)}s / ${totalDuration}s`
                : `เรนเดอร์ & สร้างไฟล์คลิปฟรี (${totalDuration} วิ)`}
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((s) => !s)}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border border-border text-xs"
              title="เปิด/ปิดเสียง SFX"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              {soundEnabled ? 'เสียง SFX: เปิด' : 'เสียง SFX: ปิด'}
            </button>

            <button
              type="button"
              onClick={() => {
                setStickman(DEFAULT_STICKMAN)
                setPipes(DEFAULT_PIPES)
              }}
              className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl border border-border text-xs text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="w-3.5 h-3.5" /> รีเซ็ตค่าเริ่มต้น
            </button>
          </div>

          {recordedUrl && (
            <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4" /> เรนเดอร์เสร็จสมบูรณ์! พร้อมอัปลง Reels / TikTok หรือใส่เพลงเพิ่มใน CapCut
              </div>
              <a
                href={recordedUrl}
                download={`onepersonceo-${template}-9x16.${downloadExt}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                <Download className="w-4 h-4" /> ดาวน์โหลดคลิป (.{downloadExt})
              </a>
            </div>
          )}
        </div>

        {/* Right: 9:16 Live Canvas Preview */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="w-full max-w-[260px] aspect-[9/16] rounded-2xl overflow-hidden border-2 border-border shadow-xl bg-black">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="text-[11px] text-muted-foreground mt-2">
            9:16 HD (720×1280 @ 30fps) • กด “เรนเดอร์ &amp; สร้างไฟล์คลิปฟรี” รอ {totalDuration} วินาทีได้ไฟล์ทันที
          </div>
        </div>
      </div>
    </div>
  )
}
