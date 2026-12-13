import type {
  AcademyActMeta,
  AcademyBadge,
  AcademyLevel,
  AcademyMission,
  AcademyProgressState,
  BrainActId,
  MissionProgress,
  ProfitLabInput,
  ProfitLabOutput,
  ReadinessAxis,
  StarterKitGeneratedFile,
  StarterKitProfile,
} from './threeBrainAcademyTypes'

export const ACADEMY_ACTS: AcademyActMeta[] = [
  {
    id: 'prologue',
    label: 'Prologue',
    thaiTitle: 'บทนำ: ออกจากสุสานโน้ตสู่สมอง 3 ชั้น',
    subtitle: 'เข้าใจภาพรวมปัญหาสุสานโน้ตและแผนผังสมอง 3 ชั้นบนโรงงานเดียว',
    accentColor: '#475569',
    badgeBg: 'bg-slate-100',
    badgeText: 'text-slate-700',
    borderClass: 'border-slate-300',
  },
  {
    id: 'act-1',
    label: 'Act I',
    thaiTitle: 'ภาคที่ 1: สมองที่ 1 & ห้องนักบิน IDE',
    subtitle: 'ตั้งรั้วปลอดภัย Antigravity · เคลียร์หัวลง Inbox/P.A.R.A. · ล็อก 20% Human Edge',
    accentColor: '#2563eb',
    badgeBg: 'bg-blue-50',
    badgeText: 'text-blue-700',
    borderClass: 'border-blue-200',
  },
  {
    id: 'act-2',
    label: 'Act II',
    thaiTitle: 'ภาคที่ 2: สมองที่ 2 ระดับเถ้าแก่ผลิตงานทำเงิน',
    subtitle: 'วางรัฐธรรมนูญ AGENTS.md · แพ็กฝีมือ SKILL.md · เดินสายพาน 3 เอเจนต์',
    accentColor: '#d97706',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-700',
    borderClass: 'border-amber-200',
  },
  {
    id: 'act-3',
    label: 'Act III',
    thaiTitle: 'ภาคที่ 3: สมองที่ 3 ระดับ CEO & RAG',
    subtitle: 'เลื่อนขั้นเป็น Area · Orchestrator 4+1 · ปลั๊ก 4 ชิ้น · คลังความจำ RAG',
    accentColor: '#059669',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-700',
    borderClass: 'border-emerald-200',
  },
  {
    id: 'act-4',
    label: 'Act IV',
    thaiTitle: 'ภาคที่ 4: สร้างจริงแบบไม่เขียนโค้ด & เดินเครื่อง CEO',
    subtitle: 'Vibe Coding 5 ขั้น + 5 Smoke Tests · รูทีนรายวัน 10 นาที & วันอาทิตย์ 30 นาที',
    accentColor: '#7c3aed',
    badgeBg: 'bg-violet-50',
    badgeText: 'text-violet-700',
    borderClass: 'border-violet-200',
  },
]

export const ACADEMY_ACT_MAP: Record<BrainActId, AcademyActMeta> = ACADEMY_ACTS.reduce(
  (acc, act) => {
    acc[act.id] = act
    return acc
  },
  {} as Record<BrainActId, AcademyActMeta>
)

export const ACADEMY_BADGES: AcademyBadge[] = [
  {
    id: 'badge-cockpit-survivor',
    emoji: '🛡️',
    title: 'Cockpit Survivor',
    description: 'ตั้งรั้ว Workspace Isolation และคุมปุ่ม Accept / Run / Reject ปลอดภัย 100%',
    requiredMissionIds: ['ch1'],
  },
  {
    id: 'badge-para-tamer',
    emoji: '🌪️',
    title: 'P.A.R.A. Tamer',
    description: 'จัดระเบียบ Inbox Tornado ลง 5 กล่อง P.A.R.A. ด้วย Bullet Signifiers อย่างแม่นยำ',
    requiredMissionIds: ['ch2'],
  },
  {
    id: 'badge-pulse-master',
    emoji: '🧭',
    title: '20/80 Pulse Master',
    description: 'แยกงาน 20% Human Edge ออกจาก 80% งานที่ส่งต่อ AI พร้อมคุมสมดุล Life Pulse',
    requiredMissionIds: ['ch3'],
  },
  {
    id: 'badge-constitution-keeper',
    emoji: '📜',
    title: 'Constitution Keeper',
    description: 'อุดช่องโหว่รัฐธรรมนูญ AGENTS.md ป้องกัน AI หลุดชื่อจริง ประวัติ หรือพาดพิงแพลตฟอร์ม',
    requiredMissionIds: ['ch4'],
  },
  {
    id: 'badge-factory-boss',
    emoji: '⚙️',
    title: '3-Agent Factory Boss',
    description: 'แพ็กทักษะ SKILL.md แบบ Progressive Disclosure และเดินสายพาน 3 เอเจนต์ทำเงิน',
    requiredMissionIds: ['ch5', 'ch6'],
  },
  {
    id: 'badge-unit-watchdog',
    emoji: '⚖️',
    title: 'Unit-First Watchdog',
    description: 'ตัดสินโปรเจกต์เลื่อนขั้นเป็น Area และคุมกำไรบาทต่อชิ้นผ่าน Paid POAS vs Blended POAS',
    requiredMissionIds: ['ch7'],
  },
  {
    id: 'badge-orchestrator-architect',
    emoji: '🔌',
    title: 'Orchestrator Architect',
    description: 'วางพิมพ์เขียว 4+1, เลือก Workflow Pattern และเดินปลั๊กมาตรฐาน 4 ชิ้นเชื่อม 3 สมอง',
    requiredMissionIds: ['ch8', 'ch9'],
  },
  {
    id: 'badge-ceo-rag-commander',
    emoji: '🧠',
    title: 'CEO RAG Commander',
    description: 'กรองคลังความจำ RAG ปลอดอาการหลอน ผ่าน 5 Smoke Tests และจบ CEO Boss Run',
    requiredMissionIds: ['ch10', 'ch11', 'ch12'],
  },
]

export const ACADEMY_LEVELS: AcademyLevel[] = [
  { level: 0, minXp: 0, title: 'ผู้หลงในสุสานโน้ต', subtitle: 'เพิ่งเริ่มรวบรวมความจำออกจากแอปโน้ตและแชทกระจัดกระจาย' },
  { level: 1, minXp: 150, title: 'นักสำรวจห้องนักบิน', subtitle: 'อ่านโซนหน้าจอ Google Antigravity IDE และปุ่มอนุมัติขาด' },
  { level: 2, minXp: 300, title: 'ผู้จัดระเบียบ Inbox', subtitle: 'แยก 00-Inbox และ P.A.R.A. 5 กล่องให้ AI อ่านรู้เรื่อง' },
  { level: 3, minXp: 500, title: 'ผู้พิทักษ์ 20% Human Edge', subtitle: 'ไม่หลงกลโยนทุกอย่างให้ AI 100% และวัดชีพจรชีวิต 3 เสาหลัก' },
  { level: 4, minXp: 700, title: 'ผู้ร่างรัฐธรรมนูญ AI', subtitle: 'กาง AGENTS.md คุมกฎเหล็กธุรกิจก่อนสั่งผลิตชิ้นงาน' },
  { level: 5, minXp: 900, title: 'ช่างประกอบ SKILL.md', subtitle: 'แพ็กฝีมือเฉพาะทางแบบประหยัด Token และปลอด JSON พัง' },
  { level: 6, minXp: 1100, title: 'เถ้าแก่ AI Factory', subtitle: 'สั่งสายพาน 3 เอเจนต์ปั้นอีบุ๊ก คอร์ส และคอนเทนต์จากโน้ตเดียว' },
  { level: 7, minXp: 1300, title: 'ผู้คุมกฎบาทต่อชิ้น', subtitle: 'ผ่ากำไร 1 ชิ้นและจับสัญญาณขาดทุนแฝงด้วย Paid POAS' },
  { level: 8, minXp: 1500, title: 'สถาปนิก Orchestrator', subtitle: 'วางองค์ประกอบ 4+1 และ Anthropic Patterns อย่างคุ้มค่า' },
  { level: 9, minXp: 1750, title: 'วิศวกรปลั๊ก 3 สมอง', subtitle: 'เชื่อม Schema, MCP/API, Trigger และ Reverse Bridge HITL' },
  { level: 10, minXp: 2000, title: 'ผู้พิทักษ์คลังความจำ RAG', subtitle: 'กรอง Metadata 4 ช่อง คู่ตัวเลข 7 วันล่าสุด ตัดอาการหลอน' },
  { level: 11, minXp: 2200, title: 'Vibe Coding Commander', subtitle: 'สั่งสร้างและตรวจรับ 5 Smoke Tests ด้วยภาษาไทยล้วน' },
  { level: 12, minXp: 2400, title: 'OnePersonCEO · 3-Brain Master', subtitle: 'เดินเครื่องรูทีน 10 นาที/วัน และวันอาทิตย์ 30 นาทีครบระบบ' },
]

export const DEFAULT_PROFIT_LAB_INPUT: ProfitLabInput = {
  sellingPrice: 399,
  cogsAndShipping: 140,
  fixedCostPerUnit: 40,
  adCostCapPerUnit: 120,
  dailyAdBudget: 3600,
  repeatOrdersPerDay: 10,
}

export const DEFAULT_STARTER_KIT_PROFILE: StarterKitProfile = {
  brandName: 'OnePersonCEO',
  penName: 'เสวิญ',
  instructorName: 'อาจารย์โอ๋',
  businessModel: 'หนังสือดิจิทัล คอร์สออนไลน์ และระบบปฏิบัติการสมอง 3 ชั้นสำหรับผู้ประกอบการคนเดียว',
  targetAudience: 'เจ้าของธุรกิจไทยและผู้ประกอบการคนเดียวที่ต้องการใช้ AI ผลิตงานจริงโดยไม่เขียนโค้ดเอง',
  forbiddenWords: [
    'ชื่อจริงผู้ก่อตั้ง',
    'จบสายไอที / เคยเป็นโปรแกรมเมอร์',
    'คำเรียกโครงสร้างทีมที่ไม่ใช่ทีม Digital Marketing',
    'พาดพิงค่าธรรมเนียมแพลตฟอร์มตลาดกลางเชิงลบ',
  ],
  profitBenchmark: { ...DEFAULT_PROFIT_LAB_INPUT },
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

export function computeProfitLab(input: ProfitLabInput): ProfitLabOutput {
  const sellingPrice = Number.isFinite(input.sellingPrice) ? Math.max(0, input.sellingPrice) : 0
  const cogsAndShipping = Number.isFinite(input.cogsAndShipping) ? Math.max(0, input.cogsAndShipping) : 0
  const fixedCostPerUnit = Number.isFinite(input.fixedCostPerUnit) ? Math.max(0, input.fixedCostPerUnit) : 0
  const adCostCapPerUnit = Number.isFinite(input.adCostCapPerUnit) ? Math.max(0, input.adCostCapPerUnit) : 0
  const dailyAdBudget = Number.isFinite(input.dailyAdBudget) ? Math.max(0, input.dailyAdBudget) : 0
  const repeatOrdersPerDay = Number.isFinite(input.repeatOrdersPerDay) ? Math.max(0, input.repeatOrdersPerDay) : 0

  const netProfitPerUnit = sellingPrice - cogsAndShipping - fixedCostPerUnit - adCostCapPerUnit
  const gpBeforeAdsPerUnit = sellingPrice - cogsAndShipping - fixedCostPerUnit
  const breakEvenRoas =
    gpBeforeAdsPerUnit > 0 ? round2(sellingPrice / gpBeforeAdsPerUnit) : 0
  const targetRoas =
    adCostCapPerUnit > 0 ? round2(sellingPrice / adCostCapPerUnit) : 0
  const paidOrdersPerDay =
    adCostCapPerUnit > 0 ? Math.round((dailyAdBudget / adCostCapPerUnit) * 10) / 10 : 0
  const paidNetProfitPerDay = Math.round(paidOrdersPerDay * netProfitPerUnit)
  const repeatProfitPerDay = Math.round(repeatOrdersPerDay * gpBeforeAdsPerUnit)
  const paidPoas =
    dailyAdBudget > 0
      ? round2((paidOrdersPerDay * gpBeforeAdsPerUnit) / dailyAdBudget)
      : 0
  const blendedPoas =
    dailyAdBudget > 0
      ? round2(((paidOrdersPerDay * gpBeforeAdsPerUnit) + repeatProfitPerDay) / dailyAdBudget)
      : 0
  const totalDailyNetProfit = paidNetProfitPerDay + repeatProfitPerDay
  const monthlyNetProfit30d = totalDailyNetProfit * 30
  const actualPaidRoas =
    dailyAdBudget > 0 ? (paidOrdersPerDay * sellingPrice) / dailyAdBudget : 0
  const maskedAdLossAlert =
    netProfitPerUnit <= 0 || paidPoas < 1.5 || actualPaidRoas <= breakEvenRoas

  return {
    netProfitPerUnit,
    gpBeforeAdsPerUnit,
    breakEvenRoas,
    targetRoas,
    paidOrdersPerDay,
    paidNetProfitPerDay,
    repeatProfitPerDay,
    paidPoas,
    blendedPoas,
    totalDailyNetProfit,
    monthlyNetProfit30d,
    actualPaidRoas,
    maskedAdLossAlert,
  }
}

export function parseVideoEmbedUrl(rawUrl: string): {
  kind: 'iframe' | 'video' | 'none' | 'invalid'
  embedUrl?: string
  providerLabel?: string
} {
  const trimmed = (rawUrl || '').trim()
  if (!trimmed) {
    return { kind: 'none' }
  }

  const lower = trimmed.toLowerCase()
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return { kind: 'invalid' }
  }

  // Relative direct video paths inside app
  if (
    (trimmed.startsWith('/videos/') || trimmed.startsWith('/api/uploads/')) &&
    !trimmed.includes('..') &&
    !trimmed.includes('//')
  ) {
    return { kind: 'video', embedUrl: trimmed, providerLabel: 'Direct Video' }
  }

  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    return { kind: 'invalid' }
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { kind: 'invalid' }
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^www\./, '')
  const pathname = parsed.pathname

  // Direct video files (.mp4 / .webm / .mov)
  const lowerPath = pathname.toLowerCase()
  if (
    lowerPath.endsWith('.mp4') ||
    lowerPath.endsWith('.webm') ||
    lowerPath.endsWith('.mov')
  ) {
    return { kind: 'video', embedUrl: trimmed, providerLabel: 'Direct Video' }
  }

  // YouTube
  if (
    hostname === 'youtube.com' ||
    hostname === 'm.youtube.com' ||
    hostname === 'youtube-nocookie.com' ||
    hostname === 'youtu.be'
  ) {
    let videoId = ''
    if (hostname === 'youtu.be') {
      videoId = pathname.split('/').filter(Boolean)[0] || ''
    } else if (pathname.startsWith('/watch')) {
      videoId = parsed.searchParams.get('v') || ''
    } else if (pathname.startsWith('/shorts/') || pathname.startsWith('/embed/')) {
      videoId = pathname.split('/').filter(Boolean)[1] || ''
    }
    if (/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) {
      return {
        kind: 'iframe',
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
        providerLabel: 'YouTube',
      }
    }
    return { kind: 'invalid' }
  }

  // Vimeo
  if (hostname === 'vimeo.com' || hostname === 'player.vimeo.com') {
    const segments = pathname.split('/').filter(Boolean)
    const videoId =
      hostname === 'player.vimeo.com' && segments[0] === 'video'
        ? segments[1] || ''
        : segments[0] || ''
    if (/^\d{4,16}$/.test(videoId)) {
      return {
        kind: 'iframe',
        embedUrl: `https://player.vimeo.com/video/${videoId}`,
        providerLabel: 'Vimeo',
      }
    }
    return { kind: 'invalid' }
  }

  // Loom
  if (hostname === 'loom.com') {
    const segments = pathname.split('/').filter(Boolean)
    if (
      (segments[0] === 'share' || segments[0] === 'embed') &&
      segments[1] &&
      /^[a-zA-Z0-9_-]{8,64}$/.test(segments[1])
    ) {
      return {
        kind: 'iframe',
        embedUrl: `https://www.loom.com/embed/${segments[1]}`,
        providerLabel: 'Loom',
      }
    }
    return { kind: 'invalid' }
  }

  return { kind: 'invalid' }
}

export const ACADEMY_MISSIONS: AcademyMission[] = [
  {
    id: 'ch0',
    chapterNo: 0,
    chapterId: '2026bs05-9a4a-4b20-9000-000000000000',
    actId: 'prologue',
    axis: 'ide_safety',
    title: 'บทนำ: เปลี่ยนสุสานโน้ตเป็นระบบสมอง 3 ชั้นบน Antigravity',
    subtitle: 'วิเคราะห์ 3 อาการสุสานโน้ต และแยกปัญหาธุรกิจลงสมอง 1 / 2 / 3 บนโรงงานเดียว',
    gameId: 'warmup-stack',
    gameTitle: 'Warm-up: Graveyard Pain Scanner & 3-Brain Stack Mapper',
    estimatedMinutes: 8,
    video: {
      title: 'ทำไม Second Brain เดิมถึงตาย และสมอง 3 ชั้นช่วยคุณอย่างไร',
      durationLabel: '3:00 นาที',
      chapters: [
        { time: '00:00', label: 'ฉากฝนตกกับโน้ต 400 ชิ้น', takeaway: 'สมองไม่ได้มีไว้จำ Open Loops แต่มีไว้คิดและตัดสินใจ' },
        { time: '00:55', label: '2 ต้นเหตุสุสานโน้ต', takeaway: 'แรงเสียดทานตอนเก็บ-หยิบ และคลังตายที่ไม่เชื่อมต่อการผลิต' },
        { time: '01:55', label: 'แผนภาพสมอง 3 ชั้น', takeaway: 'สมอง 1 ความจำ-ตัวตน · สมอง 2 เถ้าแก่ผลิต · สมอง 3 CEO & RAG' },
      ],
      scriptOutline: [
        'เล่าฉากเจ้าของธุรกิจเปิดหาไอเดียสินค้าเมื่อ 2 เดือนก่อนในแชทไลน์ที่ส่งหาตัวเองกับโน้ต 400 ใบ',
        'ชี้ให้เห็นว่าคนที่ไม่ใช่โปรแกรมเมอร์ไม่จำเป็นต้องย้ายไปแอปโน้ตซับซ้อน แต่ต้องรวมโรงงานใน Google Antigravity IDE',
        'กางแผนภาพ Three-Brain OS แยกบทบาทสมองที่ 1 (20% Human Edge), สมองที่ 2 (โปรเจกต์ทำเงิน) และสมองที่ 3 (Orchestrator + RAG)',
      ],
      pauseQuestion: 'ต้นเหตุสำคัญที่สุดที่ทำให้สมองที่สองแบบเดิมกลายเป็น “สุสานโน้ต” ในธุรกิจจริงคือข้อใด?',
      pauseOptions: [
        'ใช้แอปจดโน้ตที่ไม่มีธีมสีสวยพอ',
        'แรงเสียดทานตอนจัดเก็บ-หยิบใช้ และคลังข้อมูลตายที่ไม่เชื่อมสู่การผลิต',
        'จดบันทึกสั้นเกินไป ไม่ยอมเขียนให้ครบ 10 หน้าต่อครั้ง',
      ],
      pauseCorrectIndex: 1,
      pauseExplanation:
        'ในบทนำชี้ชัดว่า Capture-to-Retrieval Friction และ Passive Storage ทำให้โน้ตถูกทิ้งค้างโดยไม่ถูกหยิบไปผลิตหรือตัดสินใจต่อ',
    },
    conceptDeck: [
      {
        id: 'ch0-hook',
        beat: 'hook',
        title: 'บ่ายฝนตกกับโน้ต 400 ชิ้นที่หาไม่เจอ',
        body: 'เจ้าของธุรกิจส่วนใหญ่ไม่ได้ขาดไอเดีย แต่หมดพลังไปกับการควานหาไอเดียที่จดกระจัดกระจายทั้งในแอปโน้ต แชทไลน์ที่ส่งหาตัวเอง และภาพแคปหน้าจอ จนห่วงงานค้าง (Open Loops) กัดกินสมาธิตลอดวัน',
        jargonTerms: [
          {
            term: 'Open Loops',
            explanation: 'ห่วงงานค้างหรือไอเดียที่ยังไม่ได้เก็บเข้าสู่ระบบติดตามที่เชื่อถือได้ ทำให้สมองมนุษย์คอยส่งสัญญาณเตือนซ้ำจนสมองล้า',
          },
        ],
      },
      {
        id: 'ch0-mech',
        beat: 'mechanism',
        title: 'สถาปัตยกรรมสมอง 3 ชั้นบนโรงงานเดียว',
        body: 'แทนที่จะแยกแอปโน้ตออกจากโรงงานทำงาน เราวางสมอง 3 ชั้นไว้บน Google Antigravity IDE: สมองที่ 1 เก็บความจำและคุม 20% Human Edge · สมองที่ 2 ระดับเถ้าแก่ปั้นโปรเจกต์ทำเงิน · สมองที่ 3 ระดับ CEO คุมระบบระยะยาวด้วย Orchestrator และ RAG',
        imageUrl: '/api/uploads/three-brain-os-master-diagram.svg',
        imageAlt: 'แผนภาพสถาปัตยกรรมระบบปฏิบัติการสมอง 3 ชั้นบน Google Antigravity IDE',
        jargonTerms: [
          {
            term: '3-Brain OS',
            explanation: 'ระบบปฏิบัติการที่เชื่อมสมองความจำส่วนบุคคล (P.A.R.A.) โรงงานผลิตงาน AI และศูนย์บัญชาการ CEO เข้าด้วยกันในโฟลเดอร์เดียว',
          },
          {
            term: 'RAG',
            explanation: 'Retrieval-Augmented Generation ระบบค้นความจำจริงและตัวเลขล่าสุดจากคลังก่อนให้ AI ตอบ เพื่อลดอาการตอบหลอน',
          },
        ],
      },
      {
        id: 'ch0-ex',
        beat: 'example',
        title: 'ประสบการณ์ 25 ปีสู่ระบบที่สั่งงานด้วยภาษาไทย',
        body: 'อาจารย์โอ๋พิสูจน์จากสนามบริหารธุรกิจกว่า 25 ปีตั้งแต่ปี 2544 ว่าเจ้าของกิจการไม่จำเป็นต้องเขียนโค้ดเองทีละบรรทัด แค่จัด 3 ชั้นให้ถูกหน้าที่ แล้วให้ Google Antigravity IDE เดินเครื่องตามกติกาของคุณ',
      },
    ],
    ideBoss: {
      title: 'ตรวจสุขภาพสุสานโน้ตและปูแผนผัง 3 ชั้นในโปรเจกต์ของคุณ',
      mode: 'Planning Mode',
      promptThai:
        'ช่วยวิเคราะห์ลักษณะงานธุรกิจของฉัน (พิมพ์อธิบายธุรกิจ 2 บรรทัด) แล้วจัดผังว่าข้อมูลใดควรอยู่สมองที่ 1 (ความจำและไอเดีย), สมองที่ 2 (โปรเจกต์ผลิตชิ้นงาน), และสมองที่ 3 (ระบบ Area และ RAG) โดยยังไม่ต้องสร้างหรือแก้ไฟล์ใดๆ',
      expectedArtifact: 'แผนผังแยก 3 ชั้นในช่องแชท Planning Mode ที่ชัดเจนก่อนลงมือสร้างโฟลเดอร์',
      checklist: [
        'เปิดโหมด Planning Mode ใน Google Antigravity IDE',
        'ระบุธุรกิจและจุดที่โน้ต/แชทกระจัดกระจายมากที่สุดในปัจจุบัน',
        'ตรวจสอบว่า 20% Human Edge ของคุณอยู่ครบในสมองที่ 1',
      ],
    },
    instructorDebriefCue:
      'ถามผู้เรียนในห้องว่า “เมื่อวานจดไอเดียไว้กี่ที่?” แล้วชี้บน SVG ว่าทำไมการรวม Inbox + Production + CEO ไว้ที่เดียวจึงจบปัญหาสะพานมนุษย์',
  },
  {
    id: 'ch1',
    chapterNo: 1,
    chapterId: '2026bs05-9a4a-4b20-9000-000000000001',
    actId: 'act-1',
    axis: 'ide_safety',
    title: 'บทที่ 1: เริ่มต้นใช้ Google Antigravity IDE สร้างสมอง 3 ชั้น',
    subtitle: 'กั้นรั้วโฟลเดอร์งาน อ่านห้องนักบิน 3 โซน และคุมปุ่ม Accept / Run / Reject อย่างปลอดภัย',
    badgeId: 'badge-cockpit-survivor',
    gameId: 'game-1-cockpit',
    gameTitle: 'Game 1: Antigravity Cockpit & Accept/Run/Reject Survival',
    estimatedMinutes: 10,
    video: {
      title: 'เปิดห้องนักบิน Google Antigravity IDE แบบไม่กลัวพัง',
      durationLabel: '3:20 นาที',
      chapters: [
        { time: '00:00', label: 'กั้นรั้ว Workspace Isolation', takeaway: 'ห้ามเปิดโฟลเดอร์ root ทั้งเครื่อง ให้สร้างโฟลเดอร์เฉพาะโปรเจกต์' },
        { time: '01:05', label: '3 โซนบนโต๊ะทำงาน', takeaway: 'ซ้าย Explorer · กลาง Editor/Visual Diff · ขวา Sidebar Chat' },
        { time: '02:15', label: 'กฎ HITL: Accept / Run / Reject', takeaway: 'ตรวจคำสั่งอันตรายก่อนกด Accept หรือ Run ทุกครั้ง' },
      ],
      scriptOutline: [
        'คลายความกังวลมือใหม่ที่เปิด IDE แล้วตกใจปุ่มภาษาอังกฤษเหมือนห้องนักบิน',
        'ชี้ 3 โซนบนภาพ step-01-antigravity-workspace.png และแยก Planning Mode vs Agent Mode',
        'สาธิตหน้าต่าง Visual Diff + ปุ่ม Accept / Run / Reject พร้อมตัวอย่างคำสั่งอันตรายที่ต้องกด Reject ทันที',
      ],
      pauseQuestion: 'หาก AI เสนอคำสั่ง Terminal เพื่อลบโฟลเดอร์ระบบหรือส่งไฟล์ .env ออกนอกเครื่อง คุณต้องทำอย่างไร?',
      pauseOptions: [
        'กด Accept & Run ทันทีเพื่อให้ AI ทำงานต่อเร็วๆ',
        'กด Reject ทันทีเพื่อรักษา Workspace Isolation และความปลอดภัย',
        'ปิดเครื่องแล้วลบโปรแกรม Google Antigravity IDE ทิ้ง',
      ],
      pauseCorrectIndex: 1,
      pauseExplanation:
        'กติกา Human-in-the-Loop (HITL) บังคับให้มนุษย์ตรวจ Visual Diff และคำสั่ง Terminal เสมอ หากแตะนอกโฟลเดอร์งานหรือยุ่งกับ .env/.ssh ต้องกด Reject ทันที',
    },
    conceptDeck: [
      {
        id: 'ch1-hook',
        beat: 'hook',
        title: '10 วินาทีแรกในห้องนักบินที่คนที่ไม่ใช่สายไอทีมักตกใจ',
        body: 'มือใหม่เกินครึ่งเปิด Google Antigravity IDE แล้วชะงักกับแถบเมนูภาษาอังกฤษ จนเผลอกดอนุมัติทุกคำสั่งโดยไม่อ่าน ความลับคือหน้าจอนี้มีโซนที่ต้องใช้จริงแค่ 3 โซนเท่านั้น',
        imageUrl: '/api/uploads/step-01-antigravity-workspace.png',
        imageAlt: 'หน้าจอ Google Antigravity IDE แสดง 3 โซนหลัก',
      },
      {
        id: 'ch1-mech',
        beat: 'mechanism',
        title: 'Planning Mode กับ Agent Mode และด่าน Visual Diff',
        body: 'ก่อนสั่งลงมือ ให้ใช้ Planning Mode คุยแผนให้ชัด เมื่อมั่นใจค่อยสลับเป็น Agent Mode โดยทุกการแก้ไฟล์และรันคำสั่งจะมี Visual Diff สีเขียว-แดงให้คุณกด Accept, Run หรือ Reject ก่อนเกิดผลจริง',
        imageUrl: '/api/uploads/step-01b-antigravity-accept-run.png',
        imageAlt: 'ปุ่ม Accept, Run และ Visual Diff ใน Google Antigravity IDE',
        jargonTerms: [
          {
            term: 'Workspace Isolation',
            explanation: 'การกั้นรั้วให้ AI มองเห็นและแก้ไขเฉพาะโฟลเดอร์งานที่อนุญาต ห้ามเปิดโฟลเดอร์ทั้งเครื่อง',
          },
          {
            term: 'Visual Diff',
            explanation: 'หน้าจอเปรียบเทียบข้อความเดิม (สีแดง) กับข้อความใหม่ที่ AI เสนอ (สีเขียว) ก่อนกดอนุมัติ',
          },
        ],
      },
      {
        id: 'ch1-ex',
        beat: 'example',
        title: 'แผนผังโฟลเดอร์ .agents/ รองรับสมองทั้ง 3 ชั้น',
        body: 'เพียงกั้นโฟลเดอร์ชื่อ my-3brain-os แล้วให้ IDE สร้าง 00-Inbox, 01-Projects, 02-Areas, 03-Resources, 04-Archives คู่กับ .agents/ คุณก็พร้อมเดินเครื่องทั้ง 3 สมองโดยไม่แตะไฟล์ส่วนตัวในเครื่อง',
      },
    ],
    ideBoss: {
      title: 'กั้นรั้วโฟลเดอร์และวางโครง 5 กล่อง + .agents/ ด้วย Planning Mode',
      mode: 'Planning Mode',
      promptThai:
        'ฉันต้องการวางโครงสร้างโฟลเดอร์สมอง 3 ชั้นในโฟลเดอร์โปรเจกต์ปัจจุบันเท่านั้น (ห้ามแตะไฟล์นอกโฟลเดอร์นี้) ได้แก่ 00-Inbox, 01-Projects, 02-Areas, 03-Resources, 04-Archives และ .agents/skills ช่วยเสนอแผนผังไฟล์เริ่มต้นให้ฉันตรวจก่อนลงมือ',
      expectedArtifact: 'โครงสร้างโฟลเดอร์ P.A.R.A. 5 กล่อง + .agents/ ภายในโฟลเดอร์งานที่แยกตัวชัดเจน',
      checklist: [
        'เปิดเฉพาะโฟลเดอร์โปรเจกต์ใหม่ ไม่ใช่ Desktop หรือ Home',
        'ตรวจรายชื่อไฟล์ที่ Planning Mode เสนอว่าไม่มีการแก้ไฟล์ระบบ',
        'สลับเป็น Agent Mode แล้วตรวจ Visual Diff ก่อนกด Accept',
      ],
    },
    instructorDebriefCue:
      'ย้ำผู้เรียนในห้องว่า “คุณคือผู้โดยสารชั้นธุรกิจที่กุมปุ่มอนุมัติ ไม่ใช่ช่างเครื่อง” — ทุกครั้งที่เห็นคำสั่ง rm -rf หรือ .env ต้องกล้ากด Reject',
  },
  {
    id: 'ch2',
    chapterNo: 2,
    chapterId: '2026bs05-9a4a-4b20-9000-000000000002',
    actId: 'act-1',
    axis: 'brain1_clarity',
    title: 'บทที่ 2: เคลียร์หัวลง Inbox และจัด P.A.R.A. ด้วยสมองที่ 1',
    subtitle: 'แยกข้อมูล 5 กล่องตามความใกล้ชิดการลงมือทำ พร้อมสัญลักษณ์ Bullet 6 แบบ',
    badgeId: 'badge-para-tamer',
    gameId: 'game-2-inbox-tornado',
    gameTitle: 'Game 2: Inbox Tornado (5 กล่อง P.A.R.A. + Bullet Signifiers)',
    estimatedMinutes: 10,
    video: {
      title: 'จัดระบบสมองที่ 1 ให้ทั้งคนและ AI อ่านรู้เรื่องใน 5 วินาที',
      durationLabel: '3:15 นาที',
      chapters: [
        { time: '00:00', label: 'เสียเวลาวันละ 30 นาทีเพราะหาโน้ตไม่เจอ', takeaway: 'แยกตามหมวดวิชาทำให้หาไม่เจอเวลาจะลงมือทำ' },
        { time: '01:05', label: '5 กล่อง 00-Inbox ถึง 04-Archives', takeaway: 'แยกตาม Actionability และเส้นตาย ไม่ใช่ตามหัวข้อ' },
        { time: '02:10', label: '6 Bullet Signifiers และ JSON กลาง', takeaway: '• ⚡ ! - o ? ช่วยให้ Auto-Triage AI ส่งต่อข้ามสมองได้ทันที' },
      ],
      scriptOutline: [
        'เปิดด้วยอาการจดไอเดียตอนขับรถแล้วลืมว่าเก็บไว้ห้องแชทไหน',
        'เทียบการจัดหมวดแบบห้องสมุด (ตามวิชา) กับ P.A.R.A. (ตามความใกล้ชิดต่อการลงมือทำ)',
        'สาธิตการใช้ 6 Bullet Signifiers (• งาน, ⚡ ส่ง AI, ! ด่วน, - โน้ต, o นัด, ? ไอเดีย) บน BrainStudio 2.0',
      ],
      pauseQuestion: 'หัวใจของการจัดกล่องแบบ P.A.R.A. แตกต่างจากการจัดโฟลเดอร์ตามหมวดวิชาอย่างไร?',
      pauseOptions: [
        'จัดตามลำดับตัวอักษร A-Z เพื่อความสวยงาม',
        'จัดตามความใกล้ชิดต่อการลงมือทำและเส้นตาย (Actionability)',
        'โยนทุกไฟล์รวมไว้ในโฟลเดอร์เดียวแล้วพึ่งการค้นหาอย่างเดียว',
      ],
      pauseCorrectIndex: 1,
      pauseExplanation:
        'P.A.R.A. แยกงานที่มีเส้นตาย (Projects), งานมาตรฐานต่อเนื่อง (Areas), คลังอ้างอิง (Resources) และงานจบแล้ว (Archives) ตามระดับ Actionability',
    },
    conceptDeck: [
      {
        id: 'ch2-hook',
        beat: 'hook',
        title: 'กับดัก “แยกโฟลเดอร์ตามหมวดวิชา”',
        body: 'ยิ่งคุณขยันจัดโฟลเดอร์อย่าง “การตลาด”, “บัญชี”, “ไอเดียสินค้า” มากเท่าไร พอถึงเวลาจะเปิดแคมเปญจริงกลับต้องเปิดค้นหาถึง 6 โฟลเดอร์ เพราะของที่ต้องใช้ทำงานเดียวกันถูกจับแยกกันหมด',
      },
      {
        id: 'ch2-mech',
        beat: 'mechanism',
        title: 'กติกา 5 กล่อง 00-Inbox + P.A.R.A. และ 6 Bullet Signifiers',
        body: 'ทุกอย่างที่นึกออกให้โยนเข้า 00-Inbox ก่อนภายในไม่กี่วินาที แล้วแยกด้วยความใกล้การลงมือ: 01-Projects (มีเส้นตาย), 02-Areas (ทำต่อเนื่อง), 03-Resources (ข้อมูลอ้างอิง), 04-Archives (จบ/พัก) พร้อมติดสัญลักษณ์ • ⚡ ! - o ? ให้ AI แยกงานถูกทันที',
        jargonTerms: [
          {
            term: 'P.A.R.A. Method',
            explanation: 'โครงสร้าง 4 กล่องหลัก: Projects (มีเส้นตาย), Areas (รักษามาตรฐานต่อเนื่อง), Resources (คลังความรู้), Archives (เก็บถาวร)',
          },
          {
            term: 'Bullet Signifiers',
            explanation: 'สัญลักษณ์นำหน้าบรรทัด เช่น • งานต้องทำ, ⚡ สั่ง AI ทำ, ! ด่วน, - บันทึก, o นัดหมาย, ? ไอเดีย เพื่อลดแรงเสียดทานตอนคัดแยก',
          },
        ],
      },
      {
        id: 'ch2-ex',
        beat: 'example',
        title: 'จากเสียงพูดตอนขับรถสู่ BrainNote JSON ที่ส่งต่อข้ามสมองได้',
        body: 'แค่พูดอัดเข้า Inbox ระบบ Auto-Triage AI จะแปลงเป็นบันทึกมาตรฐานที่มีสรุป 1 บรรทัด เส้นตาย และเป้าหมาย ทำให้สมองที่ 2 หยิบไปสร้างอีบุ๊กหรือคอนเทนต์ต่อได้ทันทีโดยไม่ต้องเล่าซ้ำ',
      },
    ],
    ideBoss: {
      title: 'สร้างเทมเพลต 00-Inbox และไฟล์คัดแยก Auto-Triage ในสมองที่ 1',
      mode: 'Agent Mode',
      promptThai:
        'สร้างไฟล์ 00-Inbox/daily-capture.md ที่มีตัวอย่างการใช้ 6 Bullet Signifiers (• ⚡ ! - o ?) พร้อมคู่มือสั้นๆ ในไฟล์ว่าบันทึกแบบไหนให้ส่งเข้า 01-Projects, 02-Areas, 03-Resources และ 04-Archives',
      expectedArtifact: 'ไฟล์ 00-Inbox/daily-capture.md ที่พร้อมให้เจ้าของธุรกิจใช้จดและคัดแยกทุกวัน',
      checklist: [
        'ตรวจไฟล์ 00-Inbox/daily-capture.md ใน Visual Diff',
        'ทดลองใส่ไอเดียจริงของตัวเองอย่างน้อย 3 บรรทัดพร้อมสัญลักษณ์ ⚡ และ !',
        'ตรวจสอบว่าแยก Projects (มีเส้นตาย) กับ Areas (ต่อเนื่อง) ชัดเจน',
      ],
    },
    instructorDebriefCue:
      'ให้ผู้เรียนจำสูตรลัด: “มีเส้นตาย = Projects, ไม่มีวันจบ = Areas, เผื่อใช้วันหน้า = Resources, จบหรือพัก = Archives”',
  },
  {
    id: 'ch3',
    chapterNo: 3,
    chapterId: '2026bs05-9a4a-4b20-9000-000000000003',
    actId: 'act-1',
    axis: 'brain1_clarity',
    title: 'บทที่ 3: แยกงานทำเอง 20% และคุมเข็มทิศชีวิตด้วย Life Pulse',
    subtitle: 'หวงแหน 20% Human Edge ส่ง 80% งานร่างให้ AI และกรองการตัดสินใจด้วย 3 เสาหลัก',
    badgeId: 'badge-pulse-master',
    gameId: 'game-3-life-pulse',
    gameTitle: 'Game 3: 20/80 CEO Splitter & Life Pulse Simulator',
    estimatedMinutes: 10,
    video: {
      title: 'ทำไมการโยนทุกอย่างให้ AI ทำ 100% จึงฆ่าแบรนด์ของคุณ',
      durationLabel: '3:10 นาที',
      chapters: [
        { time: '00:00', label: 'มายาคติ AI 100%', takeaway: 'แบรนด์ที่ให้ AI คิดเองพูดเองทั้งหมดจะไร้ตัวตนและหลงทิศ' },
        { time: '01:05', label: 'กฎทอง 20% Human Edge / 80% AI', takeaway: 'ความเชื่อใจ วิสัยทัศน์ และตัวเลขตัดสินใจต้องอยู่กับมนุษย์' },
        { time: '02:05', label: 'Life Pulse 3 เสาหลัก & Interviewer AI', takeaway: 'วัด Wealth · Time · Health (1–5) ก่อนรับงานใหม่ทุกครั้ง' },
      ],
      scriptOutline: [
        'หักล้างคำโฆษณาชวนฝันที่บอกให้ปล่อย AI ทำ 100% แล้วนอนรอเงิน',
        'ชี้วิธีใช้ Focus Task Split แยกงาน สมอง 1 ทำเอง (20%) vs โยน AI ทำ (80%)',
        'เล่าการใช้ Life Pulse (Wealth, Time, Health) คู่ Interviewer AI ถอดเข็มทิศชีวิตและ Brand Bible ลง 02-Areas',
      ],
      pauseQuestion: 'งานใดต่อไปนี้จัดอยู่ในกลุ่ม “20% Human Edge” ที่เจ้าของธุรกิจห้ามยกให้ AI ตัดสินใจแทน?',
      pauseOptions: [
        'ร่างโครงร่างบทความ 10 หัวข้อและสรุปรายงานข้อมูลดิบ',
        'การตั้งจุดยืนแบรนด์ ประสบการณ์จริง และคำมั่นสัญญาต่อลูกค้า',
        'การจัดรูปแบบตาราง Markdown และแปลงข้อมูลเป็น CSV',
      ],
      pauseCorrectIndex: 1,
      pauseExplanation:
        'การวางทิศทาง ประสบการณ์ตรง จริยธรรม และความเชื่อใจกับลูกค้าคือ 20% Human Edge ที่ AI เลียนแบบไม่ได้และต้องอยู่กับสมองที่ 1 เสมอ',
    },
    conceptDeck: [
      {
        id: 'ch3-hook',
        beat: 'hook',
        title: 'มายาคติที่อันตรายที่สุด: “ให้ AI ทำแทน 100%”',
        body: 'แบรนด์ที่ปล่อยให้ AI คิดหัวข้อ เขียนเอง และโพสต์เอง 100% จะเริ่มมีน้ำเสียงจืดชืดเหมือนโบรชัวร์ซ้ำๆ จนลูกค้าจำหน้าเจ้าของไม่เจอและเลิกไว้ใจ',
      },
      {
        id: 'ch3-mech',
        beat: 'mechanism',
        title: 'Focus Task Split (20/80) และ Life Pulse 3 เสาหลัก',
        body: 'สมองที่ 1 เก็บ 20% ที่เป็นรสนิยม ประสบการณ์จริง และการตัดสินใจสุดท้าย แล้วส่ง 80% งานร่าง-ค้นคว้า-จัดรูปให้ AI พร้อมเช็กมาตรวัด Life Pulse (Wealth · Time · Health คะแนน 1–5) ก่อนตอบรับโปรเจกต์ใหม่',
        jargonTerms: [
          {
            term: 'Human Edge (20%)',
            explanation: 'ส่วนที่ AI ทำแทนไม่ได้ เช่น ประสบการณ์ตรงของเจ้าของธุรกิจ จุดยืนจริยธรรม และความสัมพันธ์กับลูกค้า',
          },
          {
            term: 'Life Pulse',
            explanation: 'คะแนนชีพจรชีวิต 3 เสาหลัก (เงิน · เวลา · สุขภาพ ระดับ 1–5) เพื่อกันไม่ให้ธุรกิจโตจนทำลายเวลาและสุขภาพ',
          },
        ],
      },
      {
        id: 'ch3-ex',
        beat: 'example',
        title: 'ใช้ Interviewer AI สัมภาษณ์ทีละ 1 คำถามสร้าง Brand Bible',
        body: 'แทนที่จะกรอกฟอร์มยาว ให้สั่ง AI สัมภาษณ์คุณทีละ 1 คำถาม เพื่อดึงความรู้ฝังลึก (Tacit Knowledge) น้ำเสียง และข้อห้ามออกมาบันทึกเป็นไฟล์ Brand Bible ใน 02-Areas',
      },
    ],
    ideBoss: {
      title: 'สัมภาษณ์ถอด Brand Bible & เข็มทิศ Life Pulse ลง 02-Areas',
      mode: 'Planning Mode',
      promptThai:
        'ทำหน้าที่เป็น Interviewer AI ถามคำถามฉันทีละ 1 ข้อ (รวม 5 ข้อ) เพื่อถอดตัวตน ประสบการณ์ธุรกิจ น้ำเสียงการสื่อสาร และเกณฑ์ Life Pulse (เงิน-เวลา-สุขภาพ) ของฉัน ก่อนสรุปเป็นไฟล์ 02-Areas/brand-bible.md',
      expectedArtifact: 'ไฟล์ 02-Areas/brand-bible.md ที่สะท้อนตัวตน 20% ของเจ้าของธุรกิจอย่างแท้จริง',
      checklist: [
        'ตอบคำถาม Interviewer AI ด้วยประสบการณ์จริง ไม่ใช่คำโฆษณากว้างๆ',
        'ตรวจสอบว่ามีกฎข้อห้าม (Guardrails) ที่ตรงกับธุรกิจของคุณ',
        'ตรวจคะแนน Life Pulse เป้าหมายทั้ง Wealth, Time และ Health ครบ 3 แกน',
      ],
    },
    instructorDebriefCue:
      'ถามในห้องว่า “งานไหนที่คุณยังนั่งทำเอง 80% ทั้งที่ควรส่ง AI และเรื่องไหนที่เผลอให้ AI คิดแทน 20% สำคัญ?”',
  },
  {
    id: 'ch4',
    chapterNo: 4,
    chapterId: '2026bs05-9a4a-4b20-9000-000000000004',
    actId: 'act-2',
    axis: 'brain2_production',
    title: 'บทที่ 4: ปั้นไอเดียเป็นโปรเจกต์ทำเงินใต้รัฐธรรมนูญ AGENTS.md',
    subtitle: 'Promote จากสมองที่ 1 สู่ 01-Projects และวางรัฐธรรมนูญ 5 หมวดคุมเอเจนต์ไม่ให้หลุดกรอบ',
    badgeId: 'badge-constitution-keeper',
    gameId: 'game-4-guardrail-shield',
    gameTitle: 'Game 4: AGENTS.md Guardrail Shield (จับ 4 Blunder ของ AI)',
    estimatedMinutes: 10,
    video: {
      title: 'เมื่อ AI เขียนอีบุ๊กเสร็จในบ่ายเดียว...แต่เกือบโดนฟ้องทั้งเล่ม',
      durationLabel: '3:25 นาที',
      chapters: [
        { time: '00:00', label: 'บทเรียน AI ไร้รัฐธรรมนูญ', takeaway: 'พาดพิงแพลตฟอร์มตลาดกลาง หลุดชื่อจริง มั่วประวัติ มั่วตัวเลข ROAS' },
        { time: '01:05', label: 'มาตรฐานเปิด AAIF & AGENTS.md 5 หมวด', takeaway: 'Identity · Boundaries · Workflows · Quality Gates · Guardrails' },
        { time: '02:20', label: 'ด่าน HITL กั้นความเสี่ยงทางกฎหมายและแบรนด์', takeaway: 'ล็อกนามปากกาเสวิญ/อาจารย์โอ๋ ประวัติ 25 ปี และมาตรฐานคำนวณเงิน' },
      ],
      scriptOutline: [
        'เล่าเคสเจ้าของแบรนด์ที่สั่ง AI ร่างอีบุ๊ก 8 บทในบ่ายเดียวแล้วเจอ 4 ความผิดพลาดร้ายแรงตอนค่ำ',
        'อธิบายโครงสร้าง AGENTS.md 5 หมวดตามมาตรฐานเปิด AAIF ที่ Google Antigravity IDE โหลดอัตโนมัติ',
        'ย้ำ Guardrails ธุรกิจ: นามปากกา เสวิญ/อาจารย์โอ๋, ประวัติบริหาร 25 ปี (ไม่ใช่โปรแกรมเมอร์), และคำกลางแพลตฟอร์มตลาดกลาง (Marketplace)',
      ],
      pauseQuestion: 'ข้อใดคือบทบาทที่ถูกต้องของไฟล์ AGENTS.md ใน Google Antigravity IDE?',
      pauseOptions: [
        'เก็บไฟล์รูปภาพและวิดีโอทั้งหมดของบริษัท',
        'เป็นรัฐธรรมนูญกลางที่รากโปรเจกต์ บอกบริบท ขอบเขต และข้อห้ามที่ AI ต้องอ่านทุกครั้ง',
        'ใช้เก็บฐานข้อมูลลูกค้าและรหัสผ่าน API ไว้ในไฟล์เดียว',
      ],
      pauseCorrectIndex: 1,
      pauseExplanation:
        'AGENTS.md ตามมาตรฐาน AAIF คือรัฐธรรมนูญกลาง 5 หมวดที่สั้นกระชับ วางที่รากโปรเจกต์เพื่อให้ AI ปฏิบัติตามกติกาแบรนด์และ HITL ทุกครั้ง',
    },
    conceptDeck: [
      {
        id: 'ch4-hook',
        beat: 'hook',
        title: 'สั่ง AI ร่างอีบุ๊ก 8 บทในบ่ายเดียว แต่เกือบพังตอนค่ำ',
        body: 'AI ที่เก่งภาษาแต่ไม่มีรัฐธรรมนูญอาจเขียนพาดพิงค่าธรรมเนียมของแพลตฟอร์มตลาดกลาง (Marketplace) จนเสี่ยงโดนฟ้อง หลุดชื่อจริงผู้เขียน อ้างมั่วว่าจบสายไอที และกดเผยแพร่โดยไม่รอเจ้าของตรวจ',
      },
      {
        id: 'ch4-mech',
        beat: 'mechanism',
        title: 'รัฐธรรมนูญ AGENTS.md 5 หมวดตามมาตรฐานเปิด AAIF',
        body: 'วาง AGENTS.md ที่รากโฟลเดอร์โปรเจกต์ด้วย 5 หมวดกระชับ: 1) Identity & Context 2) Workspace Map & Boundaries 3) Workflows & Tools 4) Quality Gates 5) Guardrails & Human-in-the-Loop (HITL)',
        jargonTerms: [
          {
            term: 'AGENTS.md',
            explanation: 'ไฟล์มาตรฐานเปิด (AAIF) ที่วางไว้ระดับบนสุดของโปรเจกต์ เพื่อให้ Agent อ่านกติกา ขอบเขตโฟลเดอร์ และข้อห้ามอัตโนมัติ',
          },
          {
            term: 'HITL',
            explanation: 'Human-in-the-Loop จุดหยุดบังคับให้มนุษย์ตรวจสอบและกดอนุมัติก่อนเผยแพร่สื่อหรือปรับงบโฆษณาจริง',
          },
        ],
      },
      {
        id: 'ch4-ex',
        beat: 'example',
        title: 'Connection Spark → Promote สู่ 01-Projects ภายใต้กฎเหล็ก',
        body: 'เมื่อโน้ตในสมองที่ 1 จุดประกายต่อยอดได้ กด Promote เข้า 01-Projects เพื่อผลิตชิ้นงานจริงโดยมี AGENTS.md คอยล็อกนามปากกา “เสวิญ” / “อาจารย์โอ๋” ประวัติบริหารธุรกิจ 25 ปี และมาตรฐานผ่าตัวเลขบาทต่อชิ้นไว้ครบ',
      },
    ],
    ideBoss: {
      title: 'สร้างรัฐธรรมนูญ AGENTS.md 5 หมวดประจำโปรเจกต์ของคุณ',
      mode: 'Agent Mode',
      promptThai:
        'สร้างไฟล์ AGENTS.md ที่รากโฟลเดอร์โปรเจกต์ โดยแบ่งครบ 5 หมวดตามมาตรฐาน AAIF (Identity, Workspace Map & Boundaries, Workflows & Tools, Quality Gates, Guardrails) พร้อมข้อห้ามเด็ดขาดของธุรกิจฉันและด่าน HITL ก่อนเผยแพร่',
      expectedArtifact: 'ไฟล์ AGENTS.md ความยาวกระชับที่รากโปรเจกต์และพร้อมใช้งานทันที',
      checklist: [
        'มีหมวด Identity ระบุตัวตนและกลุ่มเป้าหมายชัดเจน (ไม่ใส่ประวัติสายไอทีหากไม่ใช่)',
        'มีหมวด Boundaries ห้ามเขียนทับฐานข้อมูลจริงหรือไฟล์ลับ .env',
        'มีหมวด Guardrails ห้ามพาดพิงแพลตฟอร์มตลาดกลางเชิงลบและต้องมีจุด HITL',
      ],
    },
    instructorDebriefCue:
      'ชี้ให้เห็นว่า “ห้ามยัดสูตรทุกอย่างลง AGENTS.md” — เก็บเฉพาะกฎที่ต้องบังคับใช้ทุกงาน ส่วนฝีมือเฉพาะทางให้ย้ายไป SKILL.md ในบทถัดไป',
  },
  {
    id: 'ch5',
    chapterNo: 5,
    chapterId: '2026bs05-9a4a-4b20-9000-000000000005',
    actId: 'act-2',
    axis: 'brain2_production',
    title: 'บทที่ 5: แพ็กฝีมือเฉพาะทางด้วย SKILL.md ให้ AI ทำซ้ำได้เป๊ะ',
    subtitle: 'ลด Token ด้วย Progressive Disclosure และประกอบคำสั่ง 5 ชั้นใน .agents/skills/',
    badgeId: 'badge-factory-boss',
    gameId: 'game-5a-skill-assembler',
    gameTitle: 'Game 5A: SKILL.md Recipe Assembler (ลด 3,200 → 420 Tokens)',
    estimatedMinutes: 10,
    video: {
      title: 'ทำไม Prompt ยาว 3 หน้าจึงทำ AI เอ๋อ และ SKILL.md แก้ยังไง',
      durationLabel: '3:15 นาที',
      chapters: [
        { time: '00:00', label: 'หายนะของคำสั่งรวมมิตร 3 หน้า', takeaway: 'ยัดทุกกฎในแชทเดียวทำให้เปลือง Token และหลุดรูปแบบ' },
        { time: '01:05', label: 'AGENTS.md vs SKILL.md (Progressive Disclosure)', takeaway: 'โหลดคู่มือทักษะเฉพาะตอนที่งานตรง Trigger เท่านั้น' },
        { time: '02:10', label: 'สูตร 5 ชั้น + Delimited Output', takeaway: 'Role · Context · Mission · Output Contract · Fallback แก้ JSON พัง' },
      ],
      scriptOutline: [
        'เทียบ Prompt รวมมิตร 3,200 tokens ที่สั่งบทที่ 5 แล้วเละ กับ SKILL.md ที่โหลดเฉพาะส่วน 420 tokens',
        'อธิบายความต่างระหว่าง AGENTS.md (โหลดทุกครั้ง) กับ .agents/skills/<name>/SKILL.md (โหลดเมื่อเรียกใช้)',
        'สอนสูตร Prompt 5 ชั้น และเทคนิค Delimited Format (TITLE / SUMMARY / ---CONTENT---) กัน JSON พังในภาษาไทยยาวๆ',
      ],
      pauseQuestion: 'กลไก Progressive Disclosure ของไฟล์ SKILL.md ช่วยให้ระบบทำงานดีขึ้นอย่างไร?',
      pauseOptions: [
        'โหลดเฉพาะคำอธิบายสั้นๆ ไว้ก่อน แล้วค่อยเปิดคู่มือเต็มเมื่อมีงานตรงกับทักษะนั้นจริง',
        'บังคับให้ AI อ่านทุกไฟล์ในเครื่องตั้งแต่เปิดโปรแกรม',
        'เปลี่ยนโค้ดทั้งหมดให้เป็นไฟล์ PDF อัตโนมัติ',
      ],
      pauseCorrectIndex: 0,
      pauseExplanation:
        'Progressive Disclosure ช่วยประหยัดบริบท (Token) จากหลายพันเหลือไม่กี่ร้อย และทำให้ AI โฟกัสเฉพาะมาตรฐานของทักษะนั้นๆ',
    },
    conceptDeck: [
      {
        id: 'ch5-hook',
        beat: 'hook',
        title: 'คำสั่งรวมมิตร 3 หน้า ที่พังตั้งแต่บทที่ 5',
        body: 'การอัดประวัติแบรนด์ กฎเขียนบทความ สูตรคำนวณกำไร และรูปแบบข้อมูลลงใน Prompt เดียวทำให้ AI ลืมกฎกลางทาง กิน Token มหาศาล และมักทำโครงสร้าง JSON พังเมื่อเจอภาษาไทยยาวๆ',
      },
      {
        id: 'ch5-mech',
        beat: 'mechanism',
        title: 'แยก SKILL.md 5 ชั้น + Progressive Disclosure',
        body: 'เก็บคู่มือทักษะไว้ที่ .agents/skills/<skill-name>/SKILL.md พร้อม YAML Frontmatter (name, description) และคำสั่ง 5 ชั้น: Role → Context → Mission → Output Contract (ใช้ TITLE / ---CONTENT--- แทน JSON ยาว) → Fallback',
        jargonTerms: [
          {
            term: 'Progressive Disclosure',
            explanation: 'หลักการเปิดเผยรายละเอียดเฉพาะตอนจำเป็น ทำให้ AI ไม่ต้องแบกคู่มือทักษะทุกชิ้นไว้ในความจำตลอดเวลา',
          },
          {
            term: 'Delimited Format',
            explanation: 'รูปแบบคั่นข้อมูลด้วยหัวข้อและเส้นขีด เช่น TITLE: / SUMMARY: / ---CONTENT--- เพื่อกันเครื่องหมายคำพูดภาษาไทยทำ JSON พัง',
          },
        ],
      },
      {
        id: 'ch5-ex',
        beat: 'example',
        title: '2 ทักษะทองคำ: นักเขียนหนังสือ & Watchdog ผ่ากำไรบาทต่อชิ้น',
        body: 'บทที่ 5 ให้แม่แบบ SKILL.md สำเร็จรูป 2 ชุด: ชุดเขียนหนังสือ How-To แบบ 3 ส่วนปลอดเลขหัวข้อย่อย และชุดผ่าเงินสินค้า 1 ชิ้นครบทุกบาทคู่เป้าต่อวัน',
      },
    ],
    ideBoss: {
      title: 'สร้าง SKILL.md ทักษะเฉพาะทางชิ้นแรกใน .agents/skills/',
      mode: 'Agent Mode',
      promptThai:
        'สร้างไฟล์ .agents/skills/brand-content-writer/SKILL.md ที่มี YAML Frontmatter (name, description) และโครงสร้าง 5 ชั้น (Role, Context, Mission, Output Contract, Fallback) โดยบังคับการเขียนแบบ Prose-First ไม่มีเลขนำหน้าหัวข้อ H2 และปลอดกลิ่น AI',
      expectedArtifact: 'ไฟล์ .agents/skills/brand-content-writer/SKILL.md ที่ Antigravity IDE เรียกใช้ซ้ำได้',
      checklist: [
        'มี YAML Frontmatter ระบุ name และ description ชัดเจนว่าใช้เมื่อไร',
        'มี Output Contract ที่กันปัญหา JSON พังเมื่อเขียนภาษาไทยยาวๆ',
        'มี Fallback เมื่อข้อมูลต้นทางไม่ครบ ให้ถามกลับหรือใช้ [รอกรอกข้อมูล] แทนการมั่ว',
      ],
    },
    instructorDebriefCue:
      'เน้นหลักจำง่าย: “AGENTS.md คือกฎหมายบ้านทั้งหลัง (โหลดทุกวัน) · SKILL.md คือตำราสูตรอาหารแต่ละเมนู (หยิบเฉพาะตอนจะทำจานนั้น)”',
  },
  {
    id: 'ch6',
    chapterNo: 6,
    chapterId: '2026bs05-9a4a-4b20-9000-000000000006',
    actId: 'act-2',
    axis: 'brain2_production',
    title: 'บทที่ 6: เดินเครื่อง 3 เอเจนต์ปั้นอีบุ๊ก คอร์ส และคอนเทนต์',
    subtitle: 'จาก 1 บันทึกในสมองที่ 1 สู่สายพาน 3 เอเจนต์ผลิต Ebook, Course 5 Tabs และสื่อการตลาด',
    badgeId: 'badge-factory-boss',
    gameId: 'game-5b-three-agent-factory',
    gameTitle: 'Game 5B: 3-Agent Factory (1 ไอเดีย → 3 สินทรัพย์ทำเงิน)',
    estimatedMinutes: 10,
    video: {
      title: '1 บ่าย 3 สินทรัพย์: เดินเครื่องสายพาน Ebook · Course · Content',
      durationLabel: '3:15 นาที',
      chapters: [
        { time: '00:00', label: 'เขียนเอง 3 สัปดาห์ vs สายพาน 3 เอเจนต์', takeaway: 'ใช้บันทึกต้นทางชิ้นเดียวไม่ต้องเริ่มจากหน้ากระดาษว่าง' },
        { time: '01:00', label: 'สายที่ 1 & 2: Ebook Agent และ Course Studio 5 แท็บ', takeaway: 'เชื่อม Outline · Slides · Sales · Starter Kit · Teaching Kit' },
        { time: '02:05', label: 'สายที่ 3: SEO / FB / Digital Product + คิว HITL', takeaway: 'ส่งต่อ Delegation Targets พร้อมกล่อง CTA และด่านตรวจก่อนโพสต์' },
      ],
      scriptOutline: [
        'เปรียบเทียบเจ้าของความรู้ 2 คนจากสมุดโน้ตเดียวกันในบ่ายวันเสาร์',
        'แสดงวิธี Promote โน้ตเดียวไป 3 เอเจนต์: อีบุ๊ก (/structure), คอร์ส (/course-studio), และคอนเทนต์ (healthscale-seo / fb / digital)',
        'ย้ำว่า AI ปั้นร่าง 80% แล้วเจ้าของเติมเรื่องเล่าจริง 20% ก่อนกดผ่านคิว HITL',
      ],
      pauseQuestion: 'เมื่อกด Promote บันทึกจากสมองที่ 1 เข้าโรงงานสมองที่ 2 จุดใดคือหน้าที่สำคัญของเจ้าของธุรกิจก่อนเผยแพร่?',
      pauseOptions: [
        'ตั้งเวลาโพสต์อัตโนมัติทั้งหมดโดยไม่ต้องอ่านซ้ำ',
        'เติมเรื่องเล่า/ตัวตน 20% และตรวจผ่านคิว HITL ก่อนส่งออกสู่สาธารณะ',
        'ลบบันทึกต้นฉบับทิ้งทันทีหลังสั่ง AI ร่างเสร็จ',
      ],
      pauseCorrectIndex: 1,
      pauseExplanation:
        'บทที่ 6 เน้นว่าสายพาน 3 เอเจนต์ช่วยย่นงานร่าง 80% แต่เจ้าของต้องเติม 20% Human Edge และตรวจในคิว HITL ก่อนปล่อยขายหรือโพสต์จริง',
    },
    conceptDeck: [
      {
        id: 'ch6-hook',
        beat: 'hook',
        title: 'บ่ายวันเสาร์เดียวกัน แต่ผลลัพธ์ต่างกัน 10 เท่า',
        body: 'เจ้าของความรู้คนแรกนั่งพิมพ์จากหน้ากระดาษว่าง 3 สัปดาห์กว่าจะจบอีบุ๊ก 1 เล่ม อีกคนกด Promote บันทึกเดียวเข้าสายพาน 3 เอเจนต์ ปั้นทั้งโครงอีบุ๊ก คอร์ส 5 แท็บ และคอนเทนต์ด่านหน้าพร้อมรอตรวจภายในบ่ายเดียว',
      },
      {
        id: 'ch6-mech',
        beat: 'mechanism',
        title: 'สายพาน 3 เอเจนต์เฉพาะทางบน BrainStudio & Antigravity',
        body: '1) Ebook Agent เชื่อมโครงสร้างบทสู่ต้นฉบับ 2) Course Agent ปั้น 5 แท็บครบ (Outline, Slides, Sales Page, Starter Kit, Teaching Kit) 3) Content & Digital Asset Agent ส่งเข้า healthscale-seo, healthscale-fb, healthscale-digital พร้อมกล่อง CTA',
        jargonTerms: [
          {
            term: 'Delegation Target',
            explanation: 'ปลายทางเฉพาะทางที่สมองที่ 1 ส่งใบสั่งงานออกไปผลิต เช่น บทความ SEO, โพสต์ Facebook หรือสินค้าดิจิทัล',
          },
        ],
      },
      {
        id: 'ch6-ex',
        beat: 'example',
        title: 'ประสาน SKILL.md + AGENTS.md + สัมผัส 20% ของอาจารย์โอ๋',
        body: 'ทุกชิ้นงานที่ออกจากสายพานจะดึงกฎแบรนด์จาก AGENTS.md และฝีมือจาก SKILL.md อัตโนมัติ ก่อนค้างรอให้เจ้าของเติมเรื่องเล่าสดและกดอนุมัติในคิวสุดท้าย',
      },
    ],
    ideBoss: {
      title: 'สั่ง 3 เอเจนต์แตก 1 ไอเดียจาก Inbox เป็น 3 สินทรัพย์พร้อมตรวจ',
      mode: 'Agent Mode',
      promptThai:
        'หยิบไอเดียหลักจาก 00-Inbox/daily-capture.md แล้วแตกเป็นโครงงาน 3 ชิ้นลงใน 01-Projects/launch-bundle/ ได้แก่ (1) สารบัญอีบุ๊ก 5 บท (2) โครงคอร์สสั้น 3 จังหวะพร้อมสไลด์หลัก (3) บทความ/โพสต์เปิดตัว 1 ชิ้น โดยปฏิบัติตาม AGENTS.md และ brand-content-writer SKILL.md',
      expectedArtifact: 'ชุดโครงร่าง 3 สินทรัพย์ในโฟลเดอร์ 01-Projects/launch-bundle/ พร้อมกล่อง CTA',
      checklist: [
        'ได้ครบทั้งโครง Ebook, Course และ Content จากแกนเรื่องเดียวกัน',
        'ตรวจสอบว่าไม่มีข้อความพาดพิงแพลตฟอร์มตลาดกลางเชิงลบหรือกลิ่น AI',
        'เว้นช่อง [Human Edge 20%] ให้เจ้าของเติมประสบการณ์จริงก่อนเผยแพร่',
      ],
    },
    instructorDebriefCue:
      'เปิดให้ผู้เรียนดูใน Course Studio จริงๆ ว่าจากบทเรียนเดียวแปลงเป็น 5 แท็บได้อย่างไร นี่คือพลังของสมองที่ 2 ที่ใช้ร่วมกับสมองที่ 1',
  },
  {
    id: 'ch7',
    chapterNo: 7,
    chapterId: '2026bs05-9a4a-4b20-9000-000000000007',
    actId: 'act-3',
    axis: 'brain3_ceo',
    title: 'บทที่ 7: เลื่อนขั้นโปรเจกต์เป็น Area ด้วยกติกา 4 ข้อระดับ CEO',
    subtitle: 'ตัดสินโปรเจกต์ด้วยกติกา 4 ข้อ และผ่ากำไรบาทต่อชิ้นด้วย Paid POAS vs Blended POAS',
    badgeId: 'badge-unit-watchdog',
    gameId: 'game-6-graduation-profit-lab',
    gameTitle: 'Game 6: Graduation Judge & Unit-First Profit Lab',
    estimatedMinutes: 12,
    video: {
      title: 'เลื่อนขั้นเป็น Area และจับสัญญาณขาดทุนแฝงระดับบาทต่อชิ้น',
      durationLabel: '3:30 นาที',
      chapters: [
        { time: '00:00', label: 'กับดักเถ้าแก่รายโปรเจกต์', takeaway: 'ผลิตได้ 10 ชิ้นต่อเดือนแต่ยังต้องสั่งคำสั่งเดิมซ้ำทุกเช้าวันจันทร์' },
        { time: '01:05', label: 'กติกา 4 ข้อเลื่อนขั้นสู่ 02-Areas', takeaway: 'ทำซ้ำ 3 รอบ · พิสูจน์ ROI · แปลงเป็น SOP/Gate · คุมความเสี่ยง HITL' },
        { time: '02:05', label: 'ผ่า 399 บ./ชิ้น และ Paid POAS vs Blended POAS', takeaway: 'รู้ทันทีเมื่อลูกค้าเก่าซื้อซ้ำช่วยกลบค่าแอดลูกค้าใหม่ที่กำลังขาดทุน' },
      ],
      scriptOutline: [
        'อธิบายเส้นแบ่งระหว่างเถ้าแก่ (01-Projects มีวันจบ) กับ CEO (02-Areas เครื่องจักรเดินต่อเนื่อง)',
        'ไล่กติกา 4 ข้อ + 4 Area หลักที่ธุรกิจคนเดียวควรเปิด (สื่อ · Watchdog ค่าแอด · eRFM ลูกค้าเก่า · สรุป CEO)',
        'ผ่าตัวเลขจริง 399 = 140 + 40 + 120 + 99 (Break-even ROAS 1.82x, Target ROAS 3.33x, งบ 3,600 บ./วัน = 30 ออเดอร์ใหม่ + 10 ออเดอร์ซื้อซ้ำฟรี = กำไรสุทธิ 5,160 บ./วัน หรือ 154,800 บ./เดือน)',
      ],
      pauseQuestion: 'เหตุใด Watchdog จึงต้องแยก “Paid POAS” ออกจาก “Blended POAS” ทุกวัน?',
      pauseOptions: [
        'เพราะ Paid POAS คำนวณง่ายกว่าโดยไม่ต้องใช้ต้นทุนสินค้า',
        'เพื่อไม่ให้กำไรจากลูกค้าเก่าที่ซื้อซ้ำฟรีมาบังตา จนหลงอัดงบโฆษณาลูกค้าใหม่ที่กำลังขาดทุน',
        'เพราะแพลตฟอร์มโฆษณาบังคับให้ส่งตัวเลขทั้งสองค่า',
      ],
      pauseCorrectIndex: 1,
      pauseExplanation:
        'Blended POAS รวมกำไรจากลูกค้าเก่าซื้อซ้ำฟรีไว้ด้วย หากไม่แยก Paid POAS (เฉพาะออเดอร์จากโฆษณาล้วน) เจ้าของอาจอัดงบเพิ่มทั้งที่แคมเปญหาลูกค้าใหม่ขาดทุนจริง',
    },
    conceptDeck: [
      {
        id: 'ch7-hook',
        beat: 'hook',
        title: 'ทำไมบางคนทำโปรเจกต์เก่ง แต่ยังเหนื่อยเหมือนเดิมทุกเช้าวันจันทร์?',
        body: 'เพราะเขายังติดในโหมด “เถ้าแก่รายโปรเจกต์” พอจบงานหนึ่งก็เริ่มสั่งใหม่จากศูนย์ แทนที่จะเลื่อนขั้นงานที่เวิร์กแล้วขึ้นมาเดินเครื่องเป็นเครื่องจักร Area ประจำบริษัท',
      },
      {
        id: 'ch7-mech',
        beat: 'mechanism',
        title: 'กติกา 4 ข้อสู่ 02-Areas และสมการกำไรบาทต่อชิ้น',
        body: 'โปรเจกต์จะเป็น Area ได้ต้อง 1) ทำซ้ำจนจบ 3 รอบ 2) พิสูจน์ ROI 3) ถอดเป็น SOP + Quality Gate 4) มี HITL คุมความเสี่ยง และสำหรับ Area เฝ้างบโฆษณา ต้องผ่าเงิน 1 ชิ้นให้จบถึงกำไรสุทธิต่อวันเสมอ',
        jargonTerms: [
          {
            term: 'Paid POAS',
            explanation: 'กำไรขั้นต้นก่อนค่าแอดที่มาจากลูกค้าใหม่จากโฆษณาล้วน หารด้วยงบโฆษณา ใช้ตรวจว่ายิงแอดหาลูกค้าใหม่คุ้มจริงไหม',
          },
          {
            term: 'Blended POAS',
            explanation: 'กำไรขั้นต้นรวมทั้งลูกค้าใหม่จากโฆษณาและลูกค้าเก่าซื้อซ้ำฟรี หารด้วยงบโฆษณา สะท้อนภาพรวมกระแสเงินสดทั้งร้าน',
          },
        ],
      },
      {
        id: 'ch7-ex',
        beat: 'example',
        title: 'ตัวเลขมาตรฐาน: 399 = 140 + 40 + 120 + 99 บาท/ชิ้น',
        body: 'ขาย 399 บ. ต้นทุน+ส่ง 140 บ. Fixed Cost 40 บ. เหลือ GP ก่อนแอด 219 บ. (Break-even ROAS 1.82x) ตั้งเพดานค่าแอด 120 บ./ชิ้น (Target ROAS 3.33x) เหลือกำไรสุทธิ 99 บ./ชิ้น ลงงบ 3,600 บ./วัน ได้ลูกค้าใหม่ 30 ชิ้น (2,970 บ.) + ซื้อซ้ำฟรี 10 ชิ้น (2,190 บ.) รวมกำไรสุทธิ 5,160 บ./วัน (154,800 บ./เดือน)',
      },
    ],
    ideBoss: {
      title: 'สร้าง Watchdog Unit-First & SOP 4 ข้อใน 02-Areas',
      mode: 'Agent Mode',
      promptThai:
        'สร้างไฟล์ .agents/skills/unit-first-ads-watchdog/SKILL.md และ 02-Areas/ads-watchdog-policy.md โดยใช้เกณฑ์ผ่ากำไรบาทต่อชิ้นของธุรกิจฉัน พร้อมตั้งกฎ Red Alert ทันทีเมื่อ Paid POAS ต่ำกว่า 1.50x หรือกำไรสุทธิต่อชิ้น <= 0',
      expectedArtifact: 'ไฟล์กติกา Watchdog ระดับบาทต่อชิ้นพร้อมเพดาน Break-even/Target ROAS',
      checklist: [
        'แจกแจง 1 ชิ้นครบทุกบาท (ขาย = ต้นทุน+ส่ง + Fixed + เพดานแอด + กำไรสุทธิ)',
        'แยกแสดง Paid POAS กับ Blended POAS และเป้าต่อวันชัดเจน',
        'มีเงื่อนไข HITL ห้ามปรับงบจริงอัตโนมัติจนกว่า CEO จะกดอนุมัติ',
      ],
    },
    instructorDebriefCue:
      'ชวนผู้เรียนทดลองลาก Slider ค่าแอดใน Game 6 ให้เกิน 120 บ. เพื่อดูตัวเลข Blended POAS ที่ยังดูสวย แต่ Watchdog ร้องแดงจาก Paid POAS ทันที',
  },
  {
    id: 'ch8',
    chapterNo: 8,
    chapterId: '2026bs05-9a4a-4b20-9000-000000000008',
    actId: 'act-3',
    axis: 'brain3_ceo',
    title: 'บทที่ 8: วาง Area เป็น Orchestrator คุมทีมด้วยพิมพ์เขียว 4+1',
    subtitle: 'Scheduler · Router · Evaluator ภายใต้ Universal 4+1 Agent Blueprint และ Anthropic 5 Patterns',
    badgeId: 'badge-orchestrator-architect',
    gameId: 'game-7a-orchestrator-blueprint',
    gameTitle: 'Game 7A: Orchestrator 4+1 & Pattern Architect',
    estimatedMinutes: 10,
    video: {
      title: 'อย่าปล่อยเอเจนต์อิสระ 100% ตั้งแต่วันแรก: จงวาง Orchestrator',
      durationLabel: '3:20 นาที',
      chapters: [
        { time: '00:00', label: 'กับดักเอเจนต์อิสระวนลูปเสีย Token', takeaway: 'Simplicity First ดีกว่าปล่อยอิสระไร้โครงสร้าง' },
        { time: '01:05', label: '3 หน้าที่ของ Area Orchestrator + hooks.json', takeaway: 'Scheduler (ปลุก) · Router (จ่ายงาน) · Evaluator (ตรวจแก้)' },
        { time: '02:10', label: 'พิมพ์เขียว 4+1 & Anthropic 5 Patterns', takeaway: 'เลือก Pattern ที่ Lean ที่สุดให้ตรงความซับซ้อนของงาน' },
      ],
      scriptOutline: [
        'เล่าความเสี่ยงของการเปิดเอเจนต์อิสระ 100% แล้ววนลูปเผา Token หรือหลุดกฎแบรนด์',
        'กาง 3 หน้าที่ Orchestrator (Scheduler · Router · Evaluator) และ hooks.json ใน Antigravity IDE',
        'อธิบาย Universal 4+1 Blueprint และจับคู่ Anthropic 5 Workflow Patterns ให้ตรงงานจริง',
      ],
      pauseQuestion: 'หลักคิด Anthropic Simplicity First แนะนำให้เริ่มต้นออกแบบระบบเอเจนต์อย่างไร?',
      pauseOptions: [
        'ใช้เอเจนต์อิสระเต็มรูปแบบที่มีอิสระสูงสุดตั้งแต่โจทย์แรกเสมอ',
        'เริ่มจาก Workflow Pattern ที่เรียบง่ายและคุมผลลัพธ์ได้ที่สุดก่อน (เช่น Prompt Chaining หรือ Routing) แล้วค่อยขยาย',
        'เขียนโค้ดสุ่มคำตอบหลายร้อยรอบจนกว่าจะถูกใจ',
      ],
      pauseCorrectIndex: 1,
      pauseExplanation:
        'Anthropic Simplicity First เน้นใช้รูปแบบ Workflow ที่เรียบง่ายและคาดการณ์ได้ก่อน เพื่อลดต้นทุน Token และป้องกันความผิดพลาด',
    },
    conceptDeck: [
      {
        id: 'ch8-hook',
        beat: 'hook',
        title: 'ทำไมการปล่อยเอเจนต์อิสระ 100% ตั้งแต่วันแรกมักจบที่บิล Token บาน?',
        body: 'เมื่อให้เอเจนต์คิดแผนเอง ค้นเอง ทำเองทุกขั้นโดยไม่มีกรอบ Workflow มันมักวนลูปแก้ไปมาและหลุดมาตรฐานแบรนด์ จึงต้องเปลี่ยนจาก “หวังพึ่งอัจฉริยะตัวเดียว” มาเป็น “Area Orchestrator”',
      },
      {
        id: 'ch8-mech',
        beat: 'mechanism',
        title: 'พิมพ์เขียว 4+1 และ Orchestrator 3 หน้าที่',
        body: 'ทุกเครื่องจักรที่เสถียรสร้างบน Universal 4+1 Blueprint (Brain · Memory/Context · Tools · Instructions · +1 Guardrails/HITL) ขับเคลื่อนด้วย Scheduler (ปลุกงาน), Router (จ่ายถูกแผนก), Evaluator (ตรวจและตีกลับแก้) และ hooks.json ดักกฎ',
        imageUrl: '/api/uploads/project-to-area-orchestrator-rag.svg',
        imageAlt: 'แผนภาพการเลื่อนขั้นจาก Project สู่ Area Orchestrator และคลังความจำ RAG',
        jargonTerms: [
          {
            term: 'Orchestrator',
            explanation: 'ตัวบัญชาการกลางที่ไม่ลงมือเขียนหรือยิงแอดเองทั้งหมด แต่ทำหน้าที่ปลุก จ่ายงานให้ถูกเอเจนต์ และตรวจรับคุณภาพ',
          },
          {
            term: 'Evaluator-Optimizer',
            explanation: 'รูปแบบการทำงานที่ให้ตัวตรวจ (Evaluator) เช็กงานเทียบมาตรฐาน แล้วส่งกลับไปแก้หากยังไม่ผ่านก่อนถึงมือคน',
          },
        ],
      },
      {
        id: 'ch8-ex',
        beat: 'example',
        title: 'เลือกใช้ Anthropic 5 Workflow Patterns ให้ตรงขนาดโจทย์',
        body: 'งานเรียงขั้นชัดเจนใช้ Prompt Chaining, คัดแยกคำถามลูกค้าใช้ Routing, สร้างสคริปต์หลายมุมพร้อมกันใช้ Parallelization, แตกงานใหญ่ใช้ Orchestrator-Workers, และตรวจแก้ตาม Brand Bible ใช้ Evaluator-Optimizer',
      },
    ],
    ideBoss: {
      title: 'ออกแบบพิมพ์เขียว Orchestrator 4+1 และ hooks.json สำหรับ 1 Area',
      mode: 'Planning Mode',
      promptThai:
        'เลือก 1 Area หลักของธุรกิจฉัน แล้วออกแบบพิมพ์เขียว Universal 4+1 Agent Blueprint (Brain, Memory, Tools, Instructions, +1 Guardrails/HITL) พร้อมระบุว่าใช้ Anthropic Workflow Pattern ใดและตั้งกฎ hooks.json ดักข้อผิดพลาดอะไรบ้าง ก่อนลงไฟล์ 02-Areas/orchestrator-blueprint.md',
      expectedArtifact: 'เอกสารพิมพ์เขียว Orchestrator 4+1 ที่เลือก Pattern เหมาะสมและมี Evaluator + hooks.json',
      checklist: [
        'ระบุครบทั้ง 4+1 องค์ประกอบโดยไม่ขาด +1 Guardrails/HITL',
        'เลือก Anthropic Workflow Pattern ที่ Lean ที่สุด ไม่ซับซ้อนเกินจำเป็น',
        'มีด่าน Evaluator ตรวจคุณภาพเทียบ AGENTS.md ก่อนส่งให้ CEO',
      ],
    },
    instructorDebriefCue:
      'ถามผู้เรียนว่า “ถ้าต้องแยกข้อความแชทลูกค้า 3 ประเภท (ถามราคา / เคลมสินค้า / สมัครตัวแทน) ควรใช้ Routing หรือ Multi-Agent?” เพื่อย้ำความต่างของ Pattern',
  },
  {
    id: 'ch9',
    chapterNo: 9,
    chapterId: '2026bs05-9a4a-4b20-9000-000000000009',
    actId: 'act-3',
    axis: 'brain3_ceo',
    title: 'บทที่ 9: เชื่อมระบบสมองทั้ง 3 ชั้นให้คุยกันผ่านปลั๊กมาตรฐาน',
    subtitle: 'ต่อปลั๊ก 4 ชิ้น: Shared Schema · MCP/API Bridge · Triggers · Reverse Bridge HITL',
    badgeId: 'badge-orchestrator-architect',
    gameId: 'game-7b-four-plug-wiring',
    gameTitle: 'Game 7B: 4-Plug Wiring Lab & Simulate Run',
    estimatedMinutes: 10,
    video: {
      title: 'เจ็ดโมงห้านาที กับหน้าจอที่มีแค่การ์ด “รออนุมัติ” 2 ใบ',
      durationLabel: '3:20 นาที',
      chapters: [
        { time: '00:00', label: 'เลิกเป็นสะพานมนุษย์ก๊อปปี้ข้ามแอป', takeaway: 'ไม่ต้องสลับ 6 หน้าจอตอนเช้าเพื่อตามงาน' },
        { time: '01:00', label: 'ปลั๊ก 1 & 2: Shared Schema + MCP/API Bridge', takeaway: 'BulletDelegationInfo และ mcp_config.json เชื่อมเครื่องมือสากล' },
        { time: '02:05', label: 'ปลั๊ก 3 & 4: Triggers + Reverse Bridge pending_approval', takeaway: 'ส่งสรุปย้อนกลับมาให้ CEO กดอนุมัติ 20% ในคลิกเดียว' },
      ],
      scriptOutline: [
        'เปิดฉาก 07:05 น. กาแฟหนึ่งแก้วกับการ์ด Pending Approval แค่ 2 ใบ',
        'เปรียบเทียบปลั๊กมาตรฐาน 4 ชิ้นกับปลั๊กไฟออฟฟิศ ไม่ต้องบัดกรีแผงวงจรเอง',
        'ไล่สายวิ่งจริง: Trigger → RAG → Router → Agents → Evaluator → Reverse Bridge pending_approval',
      ],
      pauseQuestion: 'ปลั๊กชิ้นที่ 4 (Reverse Bridge) ทำหน้าที่ใดเพื่อปกป้องธุรกิจและเวลาของ CEO?',
      pauseOptions: [
        'ส่งข้อความสวัสดีตอนเช้าให้ลูกค้าทุกคนในไลน์อัตโนมัติ',
        'ค้างงานสำคัญไว้ในสถานะ pending_approval แล้วส่งบัตรสรุปสั้นกลับมารอ CEO กดอนุมัติในคลิกเดียว',
        'ลบไฟล์ที่ทำเสร็จแล้วออกจากสมองที่ 1 เพื่อประหยัดพื้นที่',
      ],
      pauseCorrectIndex: 1,
      pauseExplanation:
        'Reverse Bridge เช่น /api/ceo-brain/healthscale-brief จะพักงานที่มีผลกระทบจริงไว้ในสถานะ pending_approval ให้เจ้าของตรวจ 20% สุดท้ายก่อนเดินต่อ',
    },
    conceptDeck: [
      {
        id: 'ch9-hook',
        beat: 'hook',
        title: 'หยุดเป็น “สะพานมนุษย์” คอยก๊อปปี้ข้อความข้าม 6 หน้าจอ',
        body: 'เจ้าของหลายคนมี AI เก่งๆ แต่ยังเหนื่อยเพราะต้องก๊อปปี้โน้ตไปแปะแชท ปั้นเสร็จแล้วก๊อปปี้ไปวางหน้าคอร์ส และก๊อปปี้ตารางค่าแอดมาถาม AI เองทุกเช้า',
      },
      {
        id: 'ch9-mech',
        beat: 'mechanism',
        title: 'ปลั๊กมาตรฐาน 4 ชิ้นที่เชื่อมสมองทั้ง 3 ชั้น',
        body: '1) Shared Schema (ใบสั่งงานกลางอย่าง BulletDelegationInfo) 2) มือจับเครื่องมือผ่าน mcp_config.json & API Bridge 3) ตัวจุดชนวน (Event / hooks.json / Cron) 4) Reverse Bridge ค้างสถานะ pending_approval ส่งกลับมาให้ CEO กดยืนยัน',
        jargonTerms: [
          {
            term: 'MCP (mcp_config.json)',
            explanation: 'Model Context Protocol มาตรฐานปลั๊กสากลที่ให้ AI เสียบคุยกับฐานข้อมูล ไฟล์ หรือเครื่องมือภายนอกได้โดยไม่ต้องเขียนโค้ดเชื่อมเองใหม่ทุกครั้ง',
          },
          {
            term: 'Reverse Bridge',
            explanation: 'สะพานส่งผลลัพธ์และรายการ pending_approval จากฝั่งโรงงานสมอง 2–3 ย้อนกลับมาที่หน้าจอสมอง 1 ของ CEO',
          },
        ],
      },
      {
        id: 'ch9-ex',
        beat: 'example',
        title: 'เส้นทางวิ่งจริง 07:05 น. ใน 1 คลิก',
        body: 'นาฬิกา Cron ปลุก Watchdog → ดึงตัวเลขจริง 7 วัน → ตรวจเทียบ Target ROAS → หากต้องปรับงบ ระบบจะไม่ยิงเปลี่ยนทันที แต่สร้างการ์ด pending_approval ส่งกลับหน้าจอ CEO ให้กดอนุมัติหรือปฏิเสธใน 1 คลิก',
      },
    ],
    ideBoss: {
      title: 'วางสเปกปลั๊ก 4 ชิ้นและการ์ด Reverse Bridge ในโปรเจกต์ของคุณ',
      mode: 'Planning Mode',
      promptThai:
        'ช่วยออกแบบแผนผังปลั๊ก 4 ชิ้นสำหรับระบบสมอง 3 ชั้นของฉัน ได้แก่ (1) โครงสร้างใบสั่งงานกลาง JSON (2) รายการเครื่องมือที่จะเชื่อมผ่าน mcp_config.json (3) ตาราง Event และ Cron (4) รูปแบบการ์ด pending_approval สำหรับ Reverse Bridge',
      expectedArtifact: 'สเปกการเชื่อม 3 สมอง 4 ปลั๊กที่พร้อมนำไปสั่งสร้างด้วย Vibe Coding ในบทที่ 11',
      checklist: [
        'ใบสั่งงานกลางมีช่อง source, target, summary, deadline ครบไม่ตกหล่น',
        'แยกชัดเจนว่างานไหนวิ่ง Cron อัตโนมัติ งานไหนรอ Event',
        'มีด่าน pending_approval ก่อนปรับงบโฆษณาหรือเผยแพร่สู่สาธารณะทุกครั้ง',
      ],
    },
    instructorDebriefCue:
      'กดปุ่ม Simulate Run ใน Game 7B บนจอใหญ่แล้วพากย์ตามทีละจุด: Trigger → RAG → Router → Agents → Evaluator ตีกลับ 1 รอบ → CEO Approve!',
  },
  {
    id: 'ch10',
    chapterNo: 10,
    chapterId: '2026bs05-9a4a-4b20-9000-000000000010',
    actId: 'act-3',
    axis: 'brain3_ceo',
    title: 'บทที่ 10: สร้างคลังความจำ RAG จากคลังความรู้และตัวเลขจริง',
    subtitle: 'แก้ Context Rot ด้วย Chunking + 4 Metadata Filters + ตัวเลข 7 วันล่าสุด',
    badgeId: 'badge-ceo-rag-commander',
    gameId: 'game-8a-rag-detective',
    gameTitle: 'Game 8A: RAG Detective (500-Note Dump vs 4 Metadata Filters)',
    estimatedMinutes: 10,
    video: {
      title: 'ทำไมเดือนที่ 6 AI ถึงเริ่มตอบหลอน และวิธีแก้ด้วย RAG 4 ป้าย',
      durationLabel: '3:20 นาที',
      chapters: [
        { time: '00:00', label: '15 โน้ตแรกแม่นเป๊ะ vs 500 โน้ตแล้วเน่า', takeaway: 'การต่อข้อความดิบ slice(0, 3500) ทำให้เกิด Context Rot' },
        { time: '01:05', label: 'คัด 4 กอง + Chunking + 4 Metadata Labels', takeaway: 'para_bucket · brand_or_product · doc_type · date_status' },
        { time: '02:10', label: 'Retrieval Before Reasoning + ตัวเลข 7 วันจริง', takeaway: 'ตัดของ archived ทิ้งก่อนคิด แล้วอ้างหลักฐานล่าสุด' },
      ],
      scriptOutline: [
        'เปรียบเทียบเดือนที่ 1 (15 โน้ต) กับเดือนที่ 6 (500 โน้ต + SOP เก่าปีที่แล้วปะปน)',
        'ชี้ปัญหา buildMasterBrainContext() + slice(0, 3500) ที่ตัดหางข้อมูลสำคัญทิ้ง',
        'สอนคัดเข้าคลัง 4 กอง (02-Areas, 03-Resources, Post-Mortem 04-Archives, Daily Numbers) และติด 4 Metadata Filters ก่อน Vector Search',
      ],
      pauseQuestion: 'กฎ “Retrieval Before Reasoning” ในสมองที่ 3 บังคับให้ระบบทำสิ่งใดก่อนให้ AI คิดคำตอบ?',
      pauseOptions: [
        'ยัดโน้ตทั้งหมด 500 ชิ้นเข้าช่อง Prompt พร้อมกันแล้วตัดแค่ 3,500 ตัวอักษรแรก',
        'กรองป้าย Metadata ตัดเอกสารที่ archived ทิ้งก่อน แล้วค้นเฉพาะชิ้นที่เกี่ยวข้องคู่ตัวเลข 7 วันล่าสุด',
        'ให้ AI แต่งตัวเลขประมาณการขึ้นมาเองเพื่อให้ตอบเร็วที่สุด',
      ],
      pauseCorrectIndex: 1,
      pauseExplanation:
        'การกรอง Metadata (เช่น date_status: active) ตัด SOP เก่าทิ้งก่อน แล้วค้นเฉพาะส่วนที่ตรงโจทย์คู่กับตัวเลข 7 วันจริง ช่วยป้องกัน Context Rot และอาการตอบหลอน',
    },
    conceptDeck: [
      {
        id: 'ch10-hook',
        beat: 'hook',
        title: 'เดือนแรกฉลาดมาก พอเดือนที่หกทำไม AI หยิบราคาปีที่แล้วมาตอบ?',
        body: 'เมื่อคลังโตเกินหลักร้อยโน้ต การยัดข้อความดิบต่อกันแล้วตัดที่ 3,500 ตัวอักษร (Context Dump) ทำให้เอกสารเก่าที่เลิกใช้แล้วปะปนกับของปัจจุบัน เกิดอาการ Context Rot และตอบหลอนอย่างมั่นใจ',
        jargonTerms: [
          {
            term: 'Context Rot',
            explanation: 'ภาวะที่คลังข้อมูลขนาดใหญ่ปะปนข้อมูลเก่า-ใหม่จนเกินขีดจำกัดความสนใจของ AI ทำให้เปลือง Token และตอบเพี้ยน',
          },
        ],
      },
      {
        id: 'ch10-mech',
        beat: 'mechanism',
        title: 'คัด 4 กอง + ซอยย่อย + 4 ป้าย Metadata ก่อนค้น',
        body: 'นำเฉพาะ 02-Areas, 03-Resources, Post-Mortem จาก 04-Archives และตัวเลขผลลัพธ์รายวันมาซอยเป็น Chunk พร้อมติดป้าย 4 ช่อง: para_bucket, brand_or_product, doc_type, date_status (active vs archived)',
        jargonTerms: [
          {
            term: 'Chunking & Metadata',
            explanation: 'การซอยเอกสารยาวเป็นท่อนสั้นๆ ที่สมบูรณ์ในตัวเอง แล้วติดป้ายกำกับ 4 ช่องเพื่อให้กรองของหมดอายุออกก่อนค้น',
          },
        ],
      },
      {
        id: 'ch10-ex',
        beat: 'example',
        title: 'Retrieval Before Reasoning คู่ตัวเลขจริง 7 วัน',
        body: 'ก่อนตอบคำถาม CEO ระบบจะกรองเฉพาะ date_status = active แล้วดึงเฉพาะ Chunk ที่ตรงสินค้าและตัวเลขยอดขาย 7 วันล่าสุดมาวางเป็นหลักฐาน ทำให้ทุกคำแนะนำอ้างอิงแหล่งข้อมูลได้จริง',
      },
    ],
    ideBoss: {
      title: 'ติดป้าย Metadata 4 ช่องให้เอกสารหลักและสร้างดัชนีคลังความจำ',
      mode: 'Agent Mode',
      promptThai:
        'ช่วยตรวจสอบเอกสารใน 02-Areas และ 03-Resources แล้วเพิ่ม Header Metadata 4 ช่อง (para_bucket, brand_or_product, doc_type, date_status) ที่ด้านบนไฟล์สำคัญ 3 ไฟล์ พร้อมระบุวิธีคัดเอกสารที่ date_status: archived ออกจากระบบค้นหาหลัก',
      expectedArtifact: 'ไฟล์ความจำที่มี Frontmatter Metadata 4 ช่องพร้อมทำดัชนี RAG',
      checklist: [
        'มีครบทั้ง 4 ช่อง: para_bucket, brand_or_product, doc_type, date_status',
        'แยกเอกสารที่เลิกใช้แล้วเป็น date_status: archived ชัดเจน',
        'เชื่อมคลังเข้ากับตัวเลขผลลัพธ์ 7 วันล่าสุดเพื่อลดการคาดเดา',
      ],
    },
    instructorDebriefCue:
      'ให้ผู้เรียนดูใน Game 8A ว่าแค่ลืมกรอง date_status: archived AI ก็หยิบโปรโมชันเก่ามาตอบลูกค้าผิดทันที — นี่คือเหตุผลที่ Metadata สำคัญกว่าความยาว Prompt',
  },
  {
    id: 'ch11',
    chapterNo: 11,
    chapterId: '2026bs05-9a4a-4b20-9000-000000000011',
    actId: 'act-4',
    axis: 'ide_safety',
    title: 'บทที่ 11: สั่งสร้างสมอง 3 ชั้นบน Antigravity แบบไม่เขียนโค้ด',
    subtitle: 'Vibe Coding 5 ขั้นตอนอย่างปลอดภัย + ตรวจรับ 5 Smoke Tests ด้วยภาษาไทยล้วน',
    badgeId: 'badge-ceo-rag-commander',
    gameId: 'game-8b-vibe-smoke-tests',
    gameTitle: 'Game 8B: 5 Smoke Tests Debugger (Vibe Coding ภาษาไทย)',
    estimatedMinutes: 11,
    video: {
      title: 'ไม่จบสายไอทีก็สร้างระบบสมอง 3 ชั้นส่วนตัวได้ด้วย Vibe Coding',
      durationLabel: '3:25 นาที',
      chapters: [
        { time: '00:00', label: 'จากประสบการณ์บริหาร 25 ปีสู่ผู้สั่งสร้าง', takeaway: 'เจ้าของธุรกิจสั่งด้วยตรรกะและกติกา ไม่ต้องพิมพ์โค้ดเองทีละบรรทัด' },
        { time: '01:05', label: 'ลำดับสร้าง 5 ขั้นที่ไม่เขียนทับข้อมูลจริง', takeaway: 'DB & Plugs → API 7 โหมด → Orchestrator & RAG → UI & .agents → Smoke Tests' },
        { time: '02:15', label: 'ตรวจรับ 5 ด่านทดสอบก่อนใช้งานจริง', takeaway: 'พบจุดพังให้ส่ง Symptom + กฎแก้ไขกลับไปที่ Sidebar Chat' },
      ],
      scriptOutline: [
        'ตอบคำถามที่ผู้ประกอบการถามอาจารย์โอ๋บ่อยที่สุดตลอด 25 ปี: ไม่จบสายไอทีสร้างได้ไหม?',
        'กางภาพ step-02-first-prompt-vibe-coding.png และลำดับ 5 ขั้นตอนบน Planning → Agent Mode → Visual Diff',
        'อธิบายกฎห้ามเขียนทับไฟล์ JSON จริง และวิธีเช็ก 5 Smoke Tests ก่อนนำมาบริหารบริษัท',
      ],
      pauseQuestion: 'ลำดับข้อใดช่วยให้ต่อเติมระบบสมอง 3 ชั้นด้วย Vibe Coding ได้โดยข้อมูลที่จดไว้ไม่หาย?',
      pauseOptions: [
        'สั่งเขียนทับไฟล์ฐานข้อมูล JSON เดิมทุกครั้งเพื่อความสะอาด',
        'ตั้งกฎห้ามเขียนทับข้อมูลจริงในคำสั่งแรก ตรวจ Visual Diff ทุกครั้ง และรัน Smoke Tests 5 ด่าน',
        'ปิดระบบ Visual Diff แล้วกดรันคำสั่งอัตโนมัติทั้งหมด',
      ],
      pauseCorrectIndex: 1,
      pauseExplanation:
        'กฎเหล็กห้ามเขียนทับไฟล์ข้อมูลจริงตั้งแต่คำสั่งแรก คู่กับการอ่าน Visual Diff และตรวจ 5 Smoke Tests ช่วยให้ต่อยอดระบบได้อย่างปลอดภัยตลอดชีวิต',
    },
    conceptDeck: [
      {
        id: 'ch11-hook',
        beat: 'hook',
        title: 'คำถามยอดฮิตตลอด 25 ปี: “ไม่ได้จบสายไอที จะสั่งสร้างระบบเองได้จริงหรือ?”',
        body: 'อาจารย์โอ๋บริหารธุรกิจมากว่า 25 ปีตั้งแต่ปี 2544 ในฐานะผู้บริหารและนักการตลาด ไม่ใช่โปรแกรมเมอร์ที่นั่งพิมพ์โค้ดเองทีละตัวอักษร หัวใจของการสั่งสร้างยุคใหม่คือการวางตรรกะ 5 ขั้นให้ชัดในภาษาไทย',
        imageUrl: '/api/uploads/step-02-first-prompt-vibe-coding.png',
        imageAlt: 'การพิมพ์คำสั่ง Vibe Coding ภาษาไทยใน Google Antigravity IDE',
      },
      {
        id: 'ch11-mech',
        beat: 'mechanism',
        title: 'Vibe Coding 5 ขั้นตอน: ฐาน → API → สมอง 3 → หน้าจอ → ทดสอบ',
        body: 'สร้างเรียงตามลำดับ: 1) โครงสร้างข้อมูล P.A.R.A. + ปลั๊กเชื่อม 2) API พร้อมตัวซ่อม JSON 3) Area Orchestrator + RAG Indexer 4) หน้าจอใช้งาน + .agents/ 5) รัน Smoke Test 5 สถานการณ์ โดยห้ามเขียนทับไฟล์ข้อมูลจริง',
        jargonTerms: [
          {
            term: 'Vibe Coding',
            explanation: 'การสั่ง AI สร้างซอฟต์แวร์ด้วยภาษาธรรมชาติ (ภาษาไทย) โดยเจ้าของธุรกิจเป็นผู้ตรวจแบบ คุมกติกา และทดสอบผลลัพธ์',
          },
          {
            term: 'Smoke Test',
            explanation: 'การทดสอบเส้นทางสำคัญของระบบอย่างรวดเร็วหลังสร้างเสร็จ เพื่อให้มั่นใจว่าปุ่มหลักและฐานข้อมูลไม่พังก่อนใช้งานจริง',
          },
        ],
      },
      {
        id: 'ch11-ex',
        beat: 'example',
        title: 'วิธีแก้บั๊กโดยไม่ต้องอ่านโค้ด: รายงานอาการ + กฎที่ต้องการ',
        body: 'เมื่อ Smoke Test ด่านใดขึ้นสีแดง อย่าเดาโค้ดเอง แค่คัดลอกอาการที่เห็น (เช่น “กดบันทึก Inbox แล้วหายหลังรีเฟรช”) ส่งกลับเข้า Sidebar Chat ใน Planning Mode เพื่อให้ AI แก้ตรงจุด',
      },
    ],
    ideBoss: {
      title: 'สั่งตรวจรับระบบ 5 Smoke Tests ด้วยภาษาไทยใน Antigravity',
      mode: 'Planning Mode',
      promptThai:
        'ช่วยตรวจระบบสมอง 3 ชั้นในโปรเจกต์นี้ตาม Smoke Test 5 ด่าน ได้แก่ (1) จดเข้า 00-Inbox ไม่สูญหาย (2) Auto-Triage แยก P.A.R.A. ถูกกล่อง (3) Promote เข้าสมอง 2 โดยไม่ทับข้อมูลเดิม (4) กรอง RAG ตัด archived ออก (5) ค้าง pending_approval ก่อนเผยแพร่ สรุปผลว่าด่านไหนพร้อมและด่านไหนต้องเสริม',
      expectedArtifact: 'รายงานผลตรวจ 5 Smoke Tests พร้อมแผนซ่อมจุดบกพร่องแบบปลอดภัย',
      checklist: [
        'ตั้งเงื่อนไขห้ามเขียนทับข้อมูลจริงที่ผู้ใช้บันทึกไว้',
        'ทดสอบครบทั้ง 5 ด่านตั้งแต่จด Inbox จนถึงด่าน pending_approval',
        'อ่าน Visual Diff ของไฟล์แก้ไขทุกครั้งก่อนกด Accept',
      ],
    },
    instructorDebriefCue:
      'ย้ำภาพจำ: “เจ้าของธุรกิจทำหน้าที่เป็นสถาปนิกและผู้ตรวจรับบ้าน — ส่วนงานก่อสร้างให้ AI ทำใน Agent Mode ทีละขั้นตาม 5 Smoke Tests”',
  },
  {
    id: 'ch12',
    chapterNo: 12,
    chapterId: '2026bs05-9a4a-4b20-9000-000000000012',
    actId: 'act-4',
    axis: 'brain1_clarity',
    title: 'บทที่ 12: เดินเครื่องจังหวะบริหารรายวันและรายสัปดาห์ของ CEO',
    subtitle: 'รูทีนรายวัน 10 นาที (เช้า 3 · กลางวัน 2 · บ่าย 5) และวันอาทิตย์ 30 นาทีปิด Post-Mortem เข้า RAG',
    badgeId: 'badge-ceo-rag-commander',
    gameId: 'game-8c-ceo-boss-run',
    gameTitle: 'Game 8C: CEO 10-Min Boss Run & Sunday Review',
    estimatedMinutes: 10,
    video: {
      title: '10 นาทีต่อวัน + 30 นาทีวันอาทิตย์: ปิดจบชีวิตมั่งคั่ง เงิน เวลา สุขภาพ',
      durationLabel: '3:15 นาที',
      chapters: [
        { time: '00:00', label: 'เทียบวันอาทิตย์ 20 แท็บ vs วันอาทิตย์ 30 นาที', takeaway: 'ระบบดีต้องเบาพอทำได้จริงทุกวัน ไม่ใช่ระบบที่ต้องนั่งเฝ้าทั้งวัน' },
        { time: '01:05', label: 'รูทีนรายวัน 10 นาที (3m + 2m + 5m)', takeaway: 'เช้าอ่าน Brief + Pulse · กลางวันเคลียร์/อนุมัติ · บ่ายโยน 80%' },
        { time: '02:05', label: 'รูทีนวันอาทิตย์ 30 นาที & Post-Mortem เข้า RAG', takeaway: 'ย้ายงานจบเข้า 04-Archives และป้อนบทเรียนกลับเข้าคลังความจำ' },
      ],
      scriptOutline: [
        'เปิดเทียบวันอาทิตย์ของเจ้าของธุรกิจ 2 คน: คนแรกเปิดค้าง 20 แท็บกับแชท 300 ข้อ vs คนที่สองปิดสัปดาห์ใน 30 นาที',
        'ไล่จังหวะรายวัน 10 นาที: เช้า 3 นาที (Morning Brief + Life Pulse), กลางวัน 2 นาที (Inbox + pending_approval), บ่าย 5 นาที (Focus ⚡ 80%)',
        'สรุปวันอาทิตย์ 30 นาที ย้ายโปรเจกต์จบเข้า 04-Archives พร้อม Post-Mortem ป้อนกลับ RAG เพื่อชีวิตมั่งคั่งครบ เงิน-เวลา-สุขภาพ',
      ],
      pauseQuestion: 'ในรูทีนวันอาทิตย์ 30 นาที ทำไมเราจึงต้องเขียน “Post-Mortem” ก่อนย้ายโปรเจกต์เข้า 04-Archives?',
      pauseOptions: [
        'เพื่อนำไปทำเป็นเอกสารส่งสรรพากรเท่านั้น',
        'เพื่อสกัดบทเรียนและตัวเลขจริงป้อนกลับเข้าคลังความจำ RAG ให้สัปดาห์หน้าฉลาดขึ้น',
        'เพื่อให้ไฟล์มีขนาดใหญ่ขึ้นก่อนลบทิ้ง',
      ],
      pauseCorrectIndex: 1,
      pauseExplanation:
        'การปิด Post-Mortem เข้าคลัง RAG ทำให้ประสบการณ์จากโปรเจกต์ที่จบไปแล้วกลายเป็นภูมิปัญญาถาวรของสมองที่ 3',
    },
    conceptDeck: [
      {
        id: 'ch12-hook',
        beat: 'hook',
        title: 'บ่ายวันอาทิตย์: เปิดค้าง 20 แท็บ vs ปิดระบบใน 30 นาที',
        body: 'ระบบที่ซับซ้อนเกินไปจะถูกทิ้งใน 2 สัปดาห์ หัวใจของสมอง 3 ชั้นไม่ใช่การยัดงานเพิ่ม แต่คือรูทีนที่เบาจนทำซ้ำได้ทุกวันเพื่อให้คุณได้เวลาและสุขภาพกลับคืนมา',
      },
      {
        id: 'ch12-mech',
        beat: 'mechanism',
        title: 'จังหวะรายวัน 10 นาที (3-2-5) และวันอาทิตย์ 30 นาที',
        body: 'เช้า 3 นาที: อ่าน Morning Brief และเช็ก Life Pulse · กลางวัน 2 นาที: เคลียร์ Inbox และกดอนุมัติ pending_approval · บ่าย 5 นาที: ส่งงาน ⚡ 80% ให้ AI · วันอาทิตย์ 30 นาที: ปิดบัญชีโปรเจกต์เข้า 04-Archives พร้อม Post-Mortem เข้า RAG',
        jargonTerms: [
          {
            term: 'Post-Mortem',
            explanation: 'บทสรุปหลังจบโปรเจกต์หรือแคมเปญว่าอะไรได้ผล อะไรพลาด และตัวเลขจริงเป็นอย่างไร เพื่อนำไปสอนระบบในรอบถัดไป',
          },
        ],
      },
      {
        id: 'ch12-ex',
        beat: 'example',
        title: 'ความมั่งคั่ง 3 เสาหลัก: เงิน · เวลา · สุขภาพ',
        body: 'เมื่อสมองที่ 1 จำแทน สมองที่ 2 ผลิตแทน และสมองที่ 3 เฝ้าระบบแทน คุณจะควบคุมธุรกิจได้จากหน้าจอเดียวอย่างสงบ และคืนพื้นที่สมองให้ครอบครัว สุขภาพ และกลยุทธ์สำคัญ',
      },
    ],
    ideBoss: {
      title: 'สร้างเช็กลิสต์ CEO Daily 10-Min & Sunday 30-Min Routine ของคุณ',
      mode: 'Agent Mode',
      promptThai:
        'สร้างไฟล์ 02-Areas/ceo-operating-rhythm.md สรุปรูทีนรายวัน 10 นาที (เช้า 3 นาที · กลางวัน 2 นาที · บ่าย 5 นาที) และวันอาทิตย์ 30 นาที พร้อมแม่แบบ Post-Mortem 5 บรรทัดที่ติดป้าย Metadata สำหรับป้อนกลับเข้าคลัง RAG',
      expectedArtifact: 'คู่มือจังหวะบริหารรายวันและวันอาทิตย์ใน 02-Areas/ceo-operating-rhythm.md',
      checklist: [
        'แบ่งเวลาเป็นเช้า 3 นาที / กลางวัน 2 นาที / บ่าย 5 นาที ทำได้จริงไม่หนักเกินไป',
        'มีขั้นตอน Review Life Pulse 3 เสาหลัก (เงิน · เวลา · สุขภาพ)',
        'มีแม่แบบ Post-Mortem ที่ย้ายโปรเจกต์เข้า 04-Archives และอัปเดต RAG ได้',
      ],
    },
    instructorDebriefCue:
      'ปิดเวิร์กช็อปด้วยการให้ผู้เรียนโหลด Personal 3-Brain Starter Kit (.zip) ที่กรอกข้อมูลจริงของตัวเอง แล้วเปิดใน Google Antigravity IDE ทันทีหลังจบคลาส!',
  },
]

export function computeMissionXp(m?: MissionProgress): number {
  if (!m) return 0
  return (
    (m.videoWatched ? 20 : 0) +
    (m.conceptCompleted ? 30 : 0) +
    (m.gamePassed ? 100 : 0) +
    (m.bossCompleted ? 50 : 0)
  )
}

export function computeTotalXp(missions: Record<string, MissionProgress>): number {
  return ACADEMY_MISSIONS.reduce((sum, mission) => {
    return sum + computeMissionXp(missions[mission.id])
  }, 0)
}

export function getLevelForXp(xp: number): AcademyLevel {
  let current = ACADEMY_LEVELS[0]
  for (const lvl of ACADEMY_LEVELS) {
    if (xp >= lvl.minXp) {
      current = lvl
    }
  }
  return current
}

export function computeReadinessAxes(
  progress: AcademyProgressState
): Record<ReadinessAxis, number> {
  const axes: ReadinessAxis[] = [
    'ide_safety',
    'brain1_clarity',
    'brain2_production',
    'brain3_ceo',
  ]
  const result: Record<ReadinessAxis, number> = {
    ide_safety: 0,
    brain1_clarity: 0,
    brain2_production: 0,
    brain3_ceo: 0,
  }

  for (const axis of axes) {
    const axisMissions = ACADEMY_MISSIONS.filter((m) => m.axis === axis)
    if (axisMissions.length === 0) {
      result[axis] = 0
      continue
    }
    const maxAxisXp = axisMissions.length * 200
    const earnedAxisXp = axisMissions.reduce(
      (sum, m) => sum + computeMissionXp(progress.missions[m.id]),
      0
    )
    result[axis] = Math.min(100, Math.round((earnedAxisXp / maxAxisXp) * 100))
  }

  return result
}

export function getBangkokDateKey(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

export function createInitialProgress(): AcademyProgressState {
  const missions: Record<string, MissionProgress> = {}
  for (const m of ACADEMY_MISSIONS) {
    missions[m.id] = {
      videoWatched: false,
      conceptCompleted: false,
      gamePassed: false,
      gameBestScore: 0,
      bossCompleted: false,
    }
  }

  return {
    version: 1,
    xp: 0,
    freeExplore: false,
    presenterMode: false,
    streakDays: 1,
    lastActiveBangkokDate: getBangkokDateKey(),
    earnedBadgeIds: [],
    missions,
    starterKitProfile: {
      ...DEFAULT_STARTER_KIT_PROFILE,
      forbiddenWords: [...DEFAULT_STARTER_KIT_PROFILE.forbiddenWords],
      profitBenchmark: { ...DEFAULT_PROFIT_LAB_INPUT },
    },
  }
}

export function buildStarterKitFiles(
  profile: StarterKitProfile
): StarterKitGeneratedFile[] {
  const safeBrand = (profile.brandName || 'OnePersonCEO').trim()
  const safePenName = (profile.penName || 'เสวิญ').trim()
  const safeInstructor = (profile.instructorName || 'อาจารย์โอ๋').trim()
  const safeModel =
    (profile.businessModel || '').trim() ||
    DEFAULT_STARTER_KIT_PROFILE.businessModel
  const safeAudience =
    (profile.targetAudience || '').trim() ||
    DEFAULT_STARTER_KIT_PROFILE.targetAudience
  const forbiddenList =
    profile.forbiddenWords && profile.forbiddenWords.length > 0
      ? profile.forbiddenWords
      : DEFAULT_STARTER_KIT_PROFILE.forbiddenWords

  const bench = profile.profitBenchmark || DEFAULT_PROFIT_LAB_INPUT
  const profit = computeProfitLab(bench)

  const agentsMd = `# AGENTS.md — ${safeBrand} (3-Brain OS Constitution)

> รัฐธรรมนูญกลางสำหรับ Google Antigravity IDE ตามมาตรฐาน AAIF — สั้น ชัดเจน และปลอดภัย

## 1. Identity & Context
- **แบรนด์ / นามปากกา:** ${safePenName} (${safeBrand})
- **ผู้สอน / เจ้าของประสบการณ์:** ${safeInstructor} (ผู้ประกอบการและผู้บริหารธุรกิจกว่า 25 ปี ตั้งแต่ปี 2544 — ห้ามระบุว่าจบสายไอที เคยเป็นโปรแกรมเมอร์ หรือเขียนโค้ดเองทีละบรรทัด)
- **โมเดลธุรกิจ:** ${safeModel}
- **กลุ่มเป้าหมาย:** ${safeAudience}

## 2. Workspace Map & Boundaries
- \`00-Inbox/\` — จดเทสมองด้วย 6 Bullet Signifiers (\`• ⚡ ! - o ?\`)
- \`01-Projects/\` — งานผลิตที่มีเส้นตายชัดเจน (สมองที่ 2)
- \`02-Areas/\` — มาตรฐานต่อเนื่อง, Brand Bible และ Orchestrator (สมองที่ 3)
- \`03-Resources/\` — คลังความรู้อ้างอิงและวัตถุดิบสำหรับ RAG
- \`04-Archives/\` — โปรเจกต์ที่ปิดแล้วพร้อม Post-Mortem (\`date_status: archived\`)
- \`.agents/skills/\` — คู่มือทักษะเฉพาะทาง (\`SKILL.md\`) ที่โหลดแบบ Progressive Disclosure
- **ห้ามเด็ดขาด:** ห้ามแตะหรือแก้ไฟล์นอกโฟลเดอร์โปรเจกต์ปัจจุบัน ห้ามเปิดอ่าน/ส่งออกไฟล์ \`.env\`, \`.ssh\` และห้ามเขียนทับฐานข้อมูลจริง

## 3. Workflows & Tools
- ใช้ **Planning Mode** วางแผนก่อนทุกครั้ง แล้วค่อยสลับเป็น **Agent Mode** พร้อมตรวจ **Visual Diff** ก่อนกด \`Accept\` หรือ \`Run\`
- เริ่มงานอัตโนมัติด้วย **Anthropic Simplicity First** (Prompt Chaining · Routing · Parallelization · Orchestrator-Workers · Evaluator-Optimizer) บนพิมพ์เขียว **Universal 4+1 Agent Blueprint**

## 4. Quality Gates & Unit-First Benchmark
- ทุกบทความ/หนังสือต้องผ่าน Editorial Gate: Prose-First, ไม่มีเลขนำหน้าหัวข้อ \`##\`, อธิบายศัพท์เทคนิคตั้งแต่ครั้งแรกที่เจอ, และคงสัดส่วน 20% Human Edge ของ ${safeInstructor}
- **เกณฑ์การเงินมาตรฐาน (1 ชิ้น):** ขาย ${bench.sellingPrice.toLocaleString()} บ. = ต้นทุน+ส่ง ${bench.cogsAndShipping.toLocaleString()} บ. + Fixed ${bench.fixedCostPerUnit.toLocaleString()} บ. + เพดานค่าแอด ${bench.adCostCapPerUnit.toLocaleString()} บ. + **กำไรสุทธิ ${profit.netProfitPerUnit.toLocaleString()} บ./ชิ้น**
- **ตัวชี้วัดคุมงบ:** Break-even ROAS ${profit.breakEvenRoas}x · Target ROAS ${profit.targetRoas}x · งบ ${bench.dailyAdBudget.toLocaleString()} บ./วัน = ใหม่ ${profit.paidOrdersPerDay} ชิ้น + ซื้อซ้ำ ${bench.repeatOrdersPerDay} ชิ้น · กำไรสุทธิรวม **${profit.totalDailyNetProfit.toLocaleString()} บ./วัน** (${profit.monthlyNetProfit30d.toLocaleString()} บ./เดือน)

## 5. Guardrails & Human-in-the-Loop (HITL)
- ห้ามเผยแพร่โพสต์ อีเมล หรือปรับงบโฆษณาจริงโดยอัตโนมัติ — ต้องพักไว้ในสถานะ \`pending_approval\` ให้มนุษย์อนุมัติเสมอ
- ใช้คำกลางว่า **“แพลตฟอร์มตลาดกลาง (Marketplace)”** เสมอในบริบทค่าธรรมเนียม/GP หรือข้อเสีย
- ใช้คำว่า **“ทีม Digital Marketing”** เป็นชื่อมาตรฐานของโครงสร้างทีมการตลาดทุกครั้ง
- **รายการต้องห้ามเฉพาะแบรนด์:**
${forbiddenList.map((item) => `  - ห้ามใช้/ห้ามกล่าวอ้าง: ${item}`).join('\n')}
`

  const writerSkillMd = `---
name: brand-content-writer
description: ใช้เมื่อต้องการเขียนหรือปรับแก้บทความ หนังสือ How-To สคริปต์คอร์ส หรือโพสต์การตลาดของ ${safeBrand} ภายใต้เสียงของ ${safePenName} / ${safeInstructor}
---

# SKILL: Brand Content Writer (${safeBrand})

## 1. Role
คุณคือบรรณาธิการและนักเล่าเรื่องประจำแบรนด์ **${safeBrand}** (นามปากกา **${safePenName}** / ผู้สอน **${safeInstructor}**)

## 2. Context
- โมเดลธุรกิจ: ${safeModel}
- กลุ่มเป้าหมาย: ${safeAudience}
- สัดส่วนงาน: AI ร่างโครงสร้างและวิจัย 80% และเว้นช่อง \`[20% Human Edge]\` ให้เจ้าของเติมประสบการณ์จริง

## 3. Mission
1. เปิดด้วย Hook จริงจากสนามธุรกิจ -> เชื่อมสู่แกนเรื่อง (Nut Graf) -> กางภาพรวมแบบความเรียง
2. ทุกหัวข้อย่อยต้องมีกลไกที่ทำได้จริง + ขั้นตอนลงมือ + ตัวอย่างหรือตัวเลขบาทต่อชิ้น
3. **ห้าม** ใส่เลข \`1.\`, \`2.\` หน้าหัวข้อ \`##\` และ **ห้าม** ใช้คำเชื่อม AI ซ้ำซาก ("นอกจากนี้", "อย่างไรก็ตาม", "กล่าวโดยสรุป")
4. อธิบายศัพท์เทคนิคภาษาอังกฤษให้คนทำธุรกิจเข้าใจง่ายตั้งแต่ครั้งแรกที่ปรากฏ

## 4. Output Contract (Delimited Format — กัน JSON พัง)
ส่งออกด้วยรูปแบบคั่นบรรทัดนี้เท่านั้น:
\`\`\`
TITLE: <ชื่อเรื่องหรือหัวข้อ>
SUMMARY: <คำสัญญา 1 ประโยค>
---CONTENT---
<เนื้อหาแบบ Prose-First พร้อมช่อง [20% Human Edge] หากต้องการให้เจ้าของเติม>
\`\`\`

## 5. Fallback
หากข้อมูลบริบทสินค้าหรือตัวเลขไม่ครบ ห้ามแต่งตัวเลขเอง ให้ระบุ \`[รอกรอกตัวเลขจริงจาก 03-Resources]\` และถามคำถามสั้นๆ 1 ข้อ
`

  const watchdogSkillMd = `---
name: unit-first-ads-watchdog
description: ใช้เมื่อต้องการวิเคราะห์กำไร ตรวจสอบงบโฆษณา คำนวณ ROAS/POAS หรือเตือนภาวะขาดทุนแฝงระดับบาทต่อชิ้นของ ${safeBrand}
---

# SKILL: Unit-First Ads Watchdog (${safeBrand})

## 1. Role
คุณคือผู้ช่วยควบคุมการเงินโฆษณาระดับ CEO ที่รายงานแบบ **ผ่าเป็นบาทต่อชิ้น + เป้าต่อวัน** เสมอ

## 2. Context (Benchmark ปัจจุบันของ ${safeBrand})
- ราคาขายต่อชิ้น: **${bench.sellingPrice.toLocaleString()} บาท**
- ต้นทุนสินค้า+ค่าส่ง: **${bench.cogsAndShipping.toLocaleString()} บาท/ชิ้น**
- Fixed Cost เฉลี่ย/ชิ้น: **${bench.fixedCostPerUnit.toLocaleString()} บาท/ชิ้น**
- กำไรขั้นต้นก่อนค่าแอด (GP Before Ads): **${profit.gpBeforeAdsPerUnit.toLocaleString()} บาท/ชิ้น**
- เพดานค่าแอดที่ยอมรับได้ (Target CPA): **${bench.adCostCapPerUnit.toLocaleString()} บาท/ชิ้น**
- กำไรสุทธิเป้าหมาย: **${profit.netProfitPerUnit.toLocaleString()} บาท/ชิ้น**
- Break-even ROAS: **${profit.breakEvenRoas}x** · Target ROAS: **${profit.targetRoas}x**
- แผนรายวัน: งบ **${bench.dailyAdBudget.toLocaleString()} บ./วัน** -> ลูกค้าใหม่จากแอด **${profit.paidOrdersPerDay} ชิ้น/วัน** (${profit.paidNetProfitPerDay.toLocaleString()} บ.) + ลูกค้าเก่าซื้อซ้ำฟรี **${bench.repeatOrdersPerDay} ชิ้น/วัน** (${profit.repeatProfitPerDay.toLocaleString()} บ.) = กำไรสุทธิรวม **${profit.totalDailyNetProfit.toLocaleString()} บ./วัน** (**${profit.monthlyNetProfit30d.toLocaleString()} บ./เดือน**)
- Benchmark POAS: Paid POAS **${profit.paidPoas}x** · Blended POAS **${profit.blendedPoas}x**

## 3. Mission
1. แจกแจงเงิน 1 ชิ้นครบทุกบาทก่อนสรุปตัวเลขรวมเสมอ
2. แยก **Paid POAS** (กำไรจากลูกค้าใหม่ผ่านแอดล้วน) ออกจาก **Blended POAS** (รวมลูกค้าเก่าซื้อซ้ำฟรี) เพื่อป้องกันภาพลวงตา
3. สั่ง **RED ALERT** ทันทีเมื่อ:
   - \`netProfitPerUnit <= 0\` หรือ
   - \`paidPoas < 1.50\` หรือ
   - \`actualPaidRoas <= ${profit.breakEvenRoas}\`

## 4. Output Contract
สรุปจบเป็นตารางสั้น: บาทต่อชิ้น -> เป้าต่อวัน (งบ/วัน + ออเดอร์ใหม่ + ซื้อซ้ำ + กำไร/เดือน) -> สถานะ \`OK\` หรือ \`RED ALERT (pending_approval)\`

## 5. Fallback & HITL
ห้ามยิง API เปลี่ยนงบโฆษณาจริงเองโดยอัตโนมัติ ให้สร้างรายการ \`pending_approval\` ส่งกลับ Reverse Bridge เพื่อรอเจ้าของธุรกิจอนุมัติเท่านั้น
`

  const vibePromptsMd = `# 5 Vibe Coding Prompts — สั่งสร้างสมอง 3 ชั้นบน Google Antigravity IDE (${safeBrand})

> กติกาหลัก: ใช้ **Planning Mode** วางแผนก่อนทุกขั้น ตรวจ **Visual Diff** ก่อนกด \`Accept / Run\` และห้ามเขียนทับไฟล์ข้อมูลจริงของเดิม

## ขั้นที่ 1: โครงสร้างฐานข้อมูล P.A.R.A. + Shared Schema (Planning Mode)
\`\`\`text
อ่าน AGENTS.md ก่อนเสมอ จากนั้นออกแบบโครงสร้างโฟลเดอร์ 00-Inbox ถึง 04-Archives และไฟล์ Schema กลางสำหรับบันทึก BrainNote ที่มีช่อง id, title, bulletType, paraBucket, delegationTarget, summary และ deadline โดยยังไม่ต้องแก้ไฟล์จริง
\`\`\`

## ขั้นที่ 2: API 7 โหมด + ตัวป้องกัน JSON พัง (Agent Mode)
\`\`\`text
สร้าง API หรือฟังก์ชันจัดการคำสั่ง 7 โหมดสำหรับ ${safeBrand} โดยใช้รูปแบบ Delimited Format (TITLE / SUMMARY / ---CONTENT---) เพื่อป้องกันอักขระภาษาไทยทำ JSON พัง และห้ามเขียนทับไฟล์ข้อมูลเดิมที่มีอยู่แล้ว
\`\`\`

## ขั้นที่ 3: Area Orchestrator + RAG 4 Metadata Filters (Planning Mode)
\`\`\`text
วางระบบ Area Orchestrator บนพิมพ์เขียว 4+1 พร้อมคัดกรองคลังความจำ RAG ด้วย Metadata 4 ช่อง (para_bucket, brand_or_product, doc_type, date_status) โดยตัดเอกสารที่เป็น date_status: archived ทิ้งก่อนค้นหาทุกครั้ง
\`\`\`

## ขั้นที่ 4: หน้าจอ CEO Dashboard + Reverse Bridge HITL (Agent Mode)
\`\`\`text
สร้างหน้าจอสรุปสำหรับ ${safeInstructor} ที่แสดงการ์ด pending_approval ของงานผลิตสื่อและ Ads Watchdog (Benchmark กำไรสุทธิ ${profit.netProfitPerUnit.toLocaleString()} บ./ชิ้น, Paid POAS ${profit.paidPoas}x) เพื่อให้กดอนุมัติหรือแก้ไขได้ในคลิกเดียว
\`\`\`

## ขั้นที่ 5: รัน Smoke Tests 5 ด่านก่อนใช้งานจริง (Planning Mode)
\`\`\`text
รัน Smoke Test 5 ด่าน ได้แก่ (1) จด Inbox ไม่หาย (2) Auto-Triage ถูกกล่อง P.A.R.A. (3) Promote โดยไม่ทับข้อมูลเดิม (4) RAG กรอง archived ออก (5) ค้างสถานะ pending_approval ก่อนเผยแพร่ สรุปผลสีเขียว/แดงทีละด่าน
\`\`\`
`

  const blueprintMd = `# 3-Brain OS Blueprint — ${safeBrand}

- **ผู้แต่ง / แบรนด์:** ${safePenName} · ${safeBrand}
- **ผู้สอน / เจ้าของธุรกิจ:** ${safeInstructor}

## สถาปัตยกรรมสมอง 3 ชั้น
1. **สมองที่ 1 (ความจำและตัวตน — \`00-Inbox\` & Focus 20/80):**
   - จดไวด้วย 6 Bullet Signifiers (\`• ⚡ ! - o ?\`) และประเมิน Life Pulse (Wealth · Time · Health)
   - หวงแหน **20% Human Edge** และส่ง **80% งานร่าง-จัดรูป** ให้ทีม AI
2. **สมองที่ 2 (เถ้าแก่ผลิตชิ้นงาน — \`01-Projects\` & \`SKILL.md\`):**
   - ขับเคลื่อนภายใต้ \`AGENTS.md\` และ \`.agents/skills/\` (\`brand-content-writer\`, \`unit-first-ads-watchdog\`)
   - เดินเครื่องสายพาน 3 เอเจนต์ (Ebook · Course 5 Tabs · Content & Digital Product)
3. **สมองที่ 3 (CEO วางระบบและ RAG — \`02-Areas\` & \`03-Resources\`):**
   - จัดการด้วย Area Orchestrator 4+1 (Scheduler · Router · Evaluator + \`hooks.json\`)
   - เชื่อมปลั๊ก 4 ชิ้น (Shared Schema · MCP/API · Trigger · Reverse Bridge \`pending_approval\`)
   - คลังความจำ RAG กรอง Metadata 4 ช่องคู่ตัวเลข 7 วันล่าสุด

## ตารางตัวเลข Unit-First Benchmark (${safeBrand})
| รายการ | ตัวเลขต่อชิ้น / ต่อวัน |
| :--- | :--- |
| ราคาขายต่อชิ้น | ${bench.sellingPrice.toLocaleString()} บาท |
| ต้นทุนสินค้า + ค่าส่ง | ${bench.cogsAndShipping.toLocaleString()} บาท |
| Fixed Cost เฉลี่ย/ชิ้น | ${bench.fixedCostPerUnit.toLocaleString()} บาท |
| เพดานค่าแอด/ชิ้น (Target CPA) | ${bench.adCostCapPerUnit.toLocaleString()} บาท |
| **กำไรสุทธิต่อชิ้น** | **${profit.netProfitPerUnit.toLocaleString()} บาท/ชิ้น** |
| Break-even ROAS / Target ROAS | ${profit.breakEvenRoas}x / ${profit.targetRoas}x |
| งบโฆษณา/วัน & ออเดอร์ใหม่ | ${bench.dailyAdBudget.toLocaleString()} บ./วัน -> ${profit.paidOrdersPerDay} ชิ้น/วัน |
| ออเดอร์ลูกค้าเก่าซื้อซ้ำฟรี/วัน | ${bench.repeatOrdersPerDay} ชิ้น/วัน (+${profit.repeatProfitPerDay.toLocaleString()} บ./วัน) |
| Paid POAS / Blended POAS | ${profit.paidPoas}x / ${profit.blendedPoas}x |
| **กำไรสุทธิรวมต่อวัน / ต่อเดือน (30 วัน)** | **${profit.totalDailyNetProfit.toLocaleString()} บ./วัน (${profit.monthlyNetProfit30d.toLocaleString()} บ./เดือน)** |

## จังหวะบริหารรายวัน (10 นาที) & วันอาทิตย์ (30 นาที)
- **เช้า 3 นาที:** อ่าน Morning Brief และบันทึก Life Pulse
- **กลางวัน 2 นาที:** เคลียร์ 00-Inbox และกดอนุมัติการ์ด \`pending_approval\`
- **บ่าย 5 นาที:** สั่งงาน \`⚡ 80%\` เข้าสายพานสมองที่ 2
- **วันอาทิตย์ 30 นาที:** ย้ายโปรเจกต์จบเข้า \`04-Archives\` พร้อมเขียน Post-Mortem ป้อนกลับเข้า RAG
`

  return [
    {
      path: 'AGENTS.md',
      title: 'รัฐธรรมนูญกลาง AGENTS.md (AAIF 5 หมวด)',
      content: agentsMd,
    },
    {
      path: '.agents/skills/brand-content-writer/SKILL.md',
      title: 'ทักษะนักเขียนและสื่อสารแบรนด์ (SKILL.md)',
      content: writerSkillMd,
    },
    {
      path: '.agents/skills/unit-first-ads-watchdog/SKILL.md',
      title: 'ทักษะเฝ้างบโฆษณาและกำไรบาทต่อชิ้น (SKILL.md)',
      content: watchdogSkillMd,
    },
    {
      path: 'prompts/5-vibe-coding-prompts.md',
      title: 'ชุดคำสั่ง 5 ขั้นตอน Vibe Coding ภาษาไทย',
      content: vibePromptsMd,
    },
    {
      path: '02-Areas/3-brain-blueprint.md',
      title: 'พิมพ์เขียวสมอง 3 ชั้น & ตัวเลขธุรกิจจริง',
      content: blueprintMd,
    },
  ]
}
