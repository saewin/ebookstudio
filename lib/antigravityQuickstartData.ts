export type QuickstartSegmentId = 'seg-1' | 'seg-2' | 'seg-3' | 'seg-4'

export type QuickstartShotId =
  | 'shot-01'
  | 'shot-02'
  | 'shot-03'
  | 'shot-04'
  | 'shot-05'
  | 'shot-06'
  | 'shot-07'
  | 'shot-08'
  | 'shot-09'
  | 'shot-10'
  | 'shot-11'
  | 'shot-12'

export type QuickstartCaptureType = 'type_a' | 'type_b'

export interface QuickstartInspectionPoint {
  number: number
  label: string
  detail: string
  xPercent: number
  yPercent: number
}

export interface QuickstartSegment {
  id: QuickstartSegmentId
  stepNumber: number
  title: string
  subtitle: string
  timecode: string
  durationLabel: string
  durationSeconds: number
  goal: string
  screenHighlights: string[]
  checklist: string[]
  shotIds: QuickstartShotId[]
  promptIds: string[]
}

export interface QuickstartShotSpec {
  id: QuickstartShotId
  order: number
  segmentId: QuickstartSegmentId
  timecode: string
  captureType: QuickstartCaptureType
  captureSourceLabel: string
  hasHybridAppPreview?: boolean
  title: string
  screenInstruction: string
  overlayText: string
  aspectRatioNote: string
  hotspots: QuickstartInspectionPoint[]
}

export interface QuickstartPromptItem {
  id: string
  order: number
  title: string
  mode: 'Planning Mode' | 'Agent Mode' | 'Inline Command (⌘+I / Ctrl+I)'
  targetFiles: string[]
  whenToUse: string
  expectedOutcome: string
  promptText: string
}

export interface QuickstartPitfall {
  id: string
  order: number
  symptom: string
  rootCause: string
  fixIn30Seconds: string
  preventionRule: string
}

export interface QuickstartTeleprompterCue {
  id: string
  segmentId: QuickstartSegmentId
  shotId: QuickstartShotId
  timecode: string
  title: string
  cameraCue: string
  displayScript: string
  ttsScript: string
  ttsNote: string
}

export interface QuickstartOsInstaller {
  id: 'mac' | 'windows' | 'linux'
  osLabel: string
  requirements: string
  installerPackages: string[]
  installSteps: string[]
}

export interface QuickstartPermissionLevel {
  id: 'request-review' | 'auto' | 'turbo'
  name: string
  recommendedForBeginners: boolean
  badge: string
  summary: string
  behavior: string
}

export interface QuickstartIdeZone {
  id: 'explorer' | 'editor-terminal' | 'sidebar-chat'
  order: number
  name: string
  positionLabel: string
  shortcut?: string
  thaiRole: string
  beginnerTip: string
}

export interface QuickstartModality {
  id: 'tab' | 'inline' | 'sidebar'
  order: number
  levelLabel: string
  name: string
  trigger: string
  bestFor: string
  controls: string
}

export interface QuickstartFiveTool {
  order: number
  name: string
  thaiLabel: string
  howToUse: string
}

export interface QuickstartUnitFirstInput {
  price: number
  cogsShipping: number
  fixedCost: number
  adCap: number
  dailyBudget: number
  paidUnits: number
  repeatUnits: number
}

export interface QuickstartUnitFirstOutput {
  grossProfitPerUnit: number
  targetNetProfitPerUnit: number
  breakEvenRoas: number
  targetRoas: number
  paidGrossProfit: number
  totalGrossProfit: number
  paidPoas: number
  blendedPoas: number
  actualPaidRoas: number
  dailyNetProfit: number
  monthlyNetProfit: number
  isRedAlert: boolean
}

export interface QuickstartUnitPreset {
  id: string
  label: string
  badge: string
  description: string
  input: QuickstartUnitFirstInput
}

export interface QuickstartStarterKitFileMeta {
  key: 'index' | 'styles' | 'app' | 'agents' | 'prompts' | 'skill'
  apiFilename: 'index.html' | 'styles.css' | 'app.js' | 'AGENTS.md' | 'PROMPTS.md' | 'SKILL.md'
  zipPath: string
  apiUrl: string
  contentType: string
  title: string
  description: string
}

export interface QuickstartStarterKitEntry {
  meta: QuickstartStarterKitFileMeta
  content: string
}

export interface QuickstartShotMediaRecord {
  assetFilename: string
  updatedAt: string
  originalName: string
}

export interface QuickstartMediaState {
  masterVideoUrl: string
  shots: Partial<Record<QuickstartShotId, QuickstartShotMediaRecord>>
}

export const QUICKSTART_MEDIA_API_PATH = '/api/antigravity-quickstart/media'
export const QUICKSTART_DEMO_API_BASE = '/api/antigravity-quickstart/demo'

export const VALID_SHOT_IDS = [
  'shot-01',
  'shot-02',
  'shot-03',
  'shot-04',
  'shot-05',
  'shot-06',
  'shot-07',
  'shot-08',
  'shot-09',
  'shot-10',
  'shot-11',
  'shot-12',
] as const satisfies readonly QuickstartShotId[]

export const VALID_SHOT_ID_SET: ReadonlySet<string> = new Set(VALID_SHOT_IDS)

/** Strict asset filename regex: shot-01-<timestamp>.png|jpg|jpeg|webp */
export const SHOT_ASSET_FILENAME_REGEX =
  /^shot-(0[1-9]|1[0-2])-\d+\.(png|jpg|jpeg|webp)$/

export const ALLOWED_SHOT_IMAGE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
] as const

export const ALLOWED_SHOT_IMAGE_MIME_SET: ReadonlySet<string> = new Set(
  ALLOWED_SHOT_IMAGE_MIME_TYPES
)

export const MAX_SHOT_FILE_BYTES = 10 * 1024 * 1024 // 10 MB

export const QUICKSTART_BRAND_FACTS = {
  brandName: 'OnePersonCEO',
  penName: 'เสวิญ',
  penNameTtsPronunciation: 'เส-วิน',
  instructorName: 'อาจารย์โอ๋',
  downloadUrl: 'https://antigravity.google/download',
  workspaceFolderName: 'my-first-antigravity-app',
  appTitle: 'OnePersonCEO Mini Profit & Idea Desk',
  totalDurationLabel: '14:00 นาที',
  permissionHierarchy: 'Deny > Ask > Allow',
} as const

export const QUICKSTART_OS_INSTALLERS: QuickstartOsInstaller[] = [
  {
    id: 'mac',
    osLabel: 'macOS',
    requirements: 'macOS 12 ขึ้นไป (IDE) / macOS 13 ขึ้นไป (Antigravity 2.0 App)',
    installerPackages: ['Apple Silicon (M1–M4) .dmg', 'Intel .dmg'],
    installSteps: [
      'เข้า https://antigravity.google/download เลือกปุ่ม Mac แล้วเลือกชิป Apple Silicon หรือ Intel',
      'เปิดไฟล์ .dmg แล้วลากไอคอน Google Antigravity ลงโฟลเดอร์ Applications',
      'เปิดแอปครั้งแรกแล้วกด Sign in ด้วย Personal Google Account',
    ],
  },
  {
    id: 'windows',
    osLabel: 'Windows',
    requirements: 'Windows 10 / Windows 11 (64-bit)',
    installerPackages: ['x64 .exe', 'ARM64 .exe'],
    installSteps: [
      'เข้า https://antigravity.google/download เลือกปุ่ม Windows แล้วดาวน์โหลดตัวติดตั้ง .exe',
      'ดับเบิลคลิกไฟล์ .exe กด Next จนเสร็จ (ไม่จำเป็นต้องตั้งค่า PATH เอง)',
      'เปิด Google Antigravity IDE แล้วกด Sign in ด้วยบัญชี Google',
    ],
  },
  {
    id: 'linux',
    osLabel: 'Linux',
    requirements: 'Ubuntu / Debian / Fedora (64-bit Desktop)',
    installerPackages: ['.tar.gz'],
    installSteps: [
      'เข้า https://antigravity.google/download เลือกปุ่ม Linux ดาวน์โหลดแพ็กเกจ .tar.gz',
      'แตกไฟล์ลงโฟลเดอร์ใช้งานแล้วรันตัวเรียกแอป Antigravity',
      'ล็อกอินผ่านเบราว์เซอร์ด้วยบัญชี Google เพื่อเปิดใช้งานสิทธิ์เริ่มต้นฟรี',
    ],
  },
]

export const QUICKSTART_PERMISSION_LEVELS: QuickstartPermissionLevel[] = [
  {
    id: 'request-review',
    name: 'Request Review',
    recommendedForBeginners: true,
    badge: 'แนะนำสำหรับมือใหม่ 100%',
    summary: 'สมดุลและปลอดภัยที่สุด: AI ทำงานใน Sandbox และต้องขออนุญาตคุณก่อนออกนอกรั้วหรือรันคำสั่งสำคัญ',
    behavior:
      'Terminal Sandbox เปิดทำงานอัตโนมัติ การเข้าถึงไฟล์นอกโฟลเดอร์งาน อินเทอร์เน็ต หรือ MCP จะถามผู้ใช้งานก่อนทุกครั้ง ตามลำดับความสำคัญ Deny > Ask > Allow',
  },
  {
    id: 'auto',
    name: 'Auto',
    recommendedForBeginners: false,
    badge: 'สำหรับงานที่คุ้นเคยแล้ว',
    summary: 'ให้ AI ตัดสินใจรันคำสั่งทั่วไปใน Sandbox ได้คล่องขึ้น แต่ยังเคารพกฎ Deny และขอบเขตโปรเจกต์',
    behavior:
      'เหมาะหลังคุณอ่าน Visual Diff และเข้าใจโครงสร้างโฟลเดอร์ดีแล้ว ยังคงยึดลำดับสิทธิ์ Deny > Ask > Allow เหนือกว่าเสมอ',
  },
  {
    id: 'turbo',
    name: 'Turbo',
    recommendedForBeginners: false,
    badge: 'ไม่แนะนำให้มือใหม่เปิด',
    summary: 'รันคำสั่งต่อเนื่องแทบไม่หยุดถาม หากเผลอเปิดตั้งแต่เริ่มต้นอาจแก้ไฟล์เร็วเกินกว่าจะตรวจทัน',
    behavior:
      'สงวนไว้เฉพาะผู้ดูแลระบบที่ตั้ง Allowlist/Denylist และ Sandbox เข้มงวดแล้วเท่านั้น มือใหม่ควรล็อกไว้ที่ Request Review',
  },
]

export const QUICKSTART_IDE_ZONES: QuickstartIdeZone[] = [
  {
    id: 'explorer',
    order: 1,
    name: 'Explorer (ซ้าย)',
    positionLabel: 'แถบซ้ายสุด',
    thaiRole: 'ตู้เก็บเอกสารของโปรเจกต์นี้เท่านั้น แสดงเฉพาะไฟล์และโฟลเดอร์ภายใน my-first-antigravity-app',
    beginnerTip: 'ถ้าเห็นโฟลเดอร์ Desktop หรือ Documents ทั้งเครื่อง แปลว่าเปิดผิดระดับ ให้สั่ง Open Folder ใหม่ทันที',
  },
  {
    id: 'editor-terminal',
    order: 2,
    name: 'Editor & Terminal (กลาง)',
    positionLabel: 'พื้นที่ตรงกลาง',
    shortcut: '⌘+J (Mac) / Ctrl+J (Win/Linux)',
    thaiRole: 'โต๊ะตรวจงานจริง เปิดดูไฟล์ Visual Diff สีแดง/เขียว และเปิด Terminal ด้านล่างเมื่อจำเป็น',
    beginnerTip: 'เจ้าของธุรกิจไม่ต้องพิมพ์โค้ดเองในโซนนี้ แต่ใช้ตรวจสีเขียว (เพิ่ม) และสีแดง (ลบ) ก่อนกด Accept',
  },
  {
    id: 'sidebar-chat',
    order: 3,
    name: 'Sidebar Chat / Agent Side Panel (ขวา)',
    positionLabel: 'แผงแชทด้านขวา',
    thaiRole: 'ห้องสั่งการภาษาไทยที่คุยกับ AI เลือกโหมด Planning หรือ Agent เลือกโมเดล และชี้ไฟล์ด้วย @',
    beginnerTip: 'ใช้งานร่วมกับ Antigravity 2.0 (แอปเดสก์ท็อปคู่ขนาน) ได้ทันทีเพราะใช้สมองและโฟลเดอร์ .agents/ ชุดเดียวกัน',
  },
]

export const QUICKSTART_MODALITIES: QuickstartModality[] = [
  {
    id: 'tab',
    order: 1,
    levelLabel: '1. Passive',
    name: 'Antigravity Tab (Autocomplete & Supercomplete)',
    trigger: 'พิมพ์แล้วกด Tab',
    bestFor: 'เติมข้อความหรือโค้ดต่อเนื่องอัตโนมัติ กระโดดไปยังจุดแก้ถัดไปด้วย Tab to Jump',
    controls: 'กด Tab เพื่อรับทั้งหมด · กด Esc เพื่อยกเลิก · กด ⌘+→ (Mac) / Ctrl+→ (Win/Linux) เพื่อรับทีละคำ',
  },
  {
    id: 'inline',
    order: 2,
    levelLabel: '2. Instructive',
    name: 'Inline Command',
    trigger: '⌘+I (Mac) / Ctrl+I (Win/Linux)',
    bestFor: 'คลุมดำจุดที่ต้องการปรับแล้วสั่งแก้เฉพาะบล็อกนั้น หรือสร้างโค้ดใหม่ตรงตำแหน่งเคอร์เซอร์',
    controls: 'พิมพ์คำสั่งภาษาไทยสั้นๆ แล้วตรวจ Visual Diff เฉพาะจุดนั้นก่อนกด Accept',
  },
  {
    id: 'sidebar',
    order: 3,
    levelLabel: '3. Collaborative',
    name: 'Sidebar Chat (Planning Mode & Agent Mode)',
    trigger: 'แผงแชทด้านขวา',
    bestFor: 'วางแผนทั้งระบบด้วย Planning Mode ก่อน แล้วค่อยสลับเป็น Agent Mode ให้สร้าง/แก้หลายไฟล์และตรวจงานจริง',
    controls: 'ใช้คู่กับ Visual Diff + ปุ่ม Accept (Option+Enter / Alt+Enter), Run และ Reject (Human-in-the-Loop)',
  },
]

export const QUICKSTART_FIVE_TOOLS: QuickstartFiveTool[] = [
  {
    order: 1,
    name: 'Open Folder',
    thaiLabel: 'กั้นรั้วโฟลเดอร์งานเดี่ยว',
    howToUse: 'เปิดเฉพาะโฟลเดอร์ my-first-antigravity-app เพื่อจำกัดขอบเขตไม่ให้ AI แตะไฟล์ส่วนตัวในเครื่อง',
  },
  {
    order: 2,
    name: 'Planning Mode vs Agent Mode + Model Picker',
    thaiLabel: 'โหมดวางแผน vs โหมดลงมือ + เลือกโมเดล',
    howToUse: 'ใช้ Planning Mode คุยแผนและตรวจรายการไฟล์ก่อนเสมอ แล้วสลับเป็น Agent Mode เมื่อมั่นใจ (แพ็กเกจฟรี/Plus ใช้ Gemini 4 Hydrogen ได้ทันที)',
  },
  {
    order: 3,
    name: '@ Mentions & / Slash Commands',
    thaiLabel: 'ชี้เป้าหมายและเรียกคำสั่งลัด',
    howToUse: 'พิมพ์ @ เพื่ออ้างอิงไฟล์ เช่น @AGENTS.md หรือ @app.js และพิมพ์ / เพื่อเรียกเวิร์กโฟลว์สำเร็จรูป',
  },
  {
    order: 4,
    name: 'Inline Command (⌘+I / Ctrl+I) & Antigravity Tab',
    thaiLabel: 'แก้เฉพาะจุดทันใจและเติมอัตโนมัติ',
    howToUse: 'คลุมดำส่วนที่อยากแก้แล้วกด ⌘+I (Mac) หรือ Ctrl+I (Win/Linux) ไม่ต้องเสียเวลาสร้างใหม่ทั้งไฟล์',
  },
  {
    order: 5,
    name: 'Visual Diff + Accept / Run / Reject',
    thaiLabel: 'ด่านตรวจมนุษย์ (HITL)',
    howToUse: 'ตรวจแถบสีแดง (ของเดิมที่ลบ) และสีเขียว (ของใหม่ที่เพิ่ม) ก่อนกด Accept (Option+Enter / Alt+Enter), Run หรือ Reject',
  },
]

export const QUICKSTART_SEGMENTS: QuickstartSegment[] = [
  {
    id: 'seg-1',
    stepNumber: 1,
    title: 'ดาวน์โหลด ติดตั้ง ล็อกอิน Google และตั้งรั้วปลอดภัย',
    subtitle: 'เริ่มจากศูนย์จนเปิดห้องทำงานที่ปลอดภัยใน 2.5 นาที',
    timecode: '00:00–02:30',
    durationLabel: '2:30 นาที',
    durationSeconds: 150,
    goal: 'ติดตั้ง Google Antigravity IDE ให้ถูกระบบปฏิบัติการ ล็อกอิน Personal Google Account เลือก Role Knowledge Work ล็อกสิทธิ์ Request Review และแยกโฟลเดอร์เดี่ยว my-first-antigravity-app',
    screenHighlights: [
      'หน้าเว็บ https://antigravity.google/download แยกปุ่ม Mac (Apple Silicon/Intel .dmg), Windows (x64/ARM64 .exe) และ Linux (.tar.gz)',
      'หน้าจอ Sign in ด้วย Personal Google Account (บัญชีองค์กร Google Workspace กด Use Business Account ผ่าน Google Cloud) + หน้า Role Picker เลือก Knowledge Work หรือ Skip',
      'Settings > General > Global Permissions ตั้งเป็น Request Review (ลำดับกฎ Deny > Ask > Allow) แล้วกด Open Folder เลือกเฉพาะโฟลเดอร์ my-first-antigravity-app',
    ],
    checklist: [
      'ดาวน์โหลดและติดตั้ง Google Antigravity IDE จาก https://antigravity.google/download',
      'ล็อกอินด้วย Personal Google Account และเลือก Role เป็น Knowledge Work',
      'ตรวจ Global Permissions ให้เป็น Request Review เพื่อเปิด Sandbox และถามก่อนออกนอกรั้ว',
      'สร้างและเปิดโฟลเดอร์เดี่ยวชื่อ my-first-antigravity-app (ห้ามเปิด Desktop หรือ Home ทั้งเครื่อง)',
    ],
    shotIds: ['shot-01', 'shot-02', 'shot-03'],
    promptIds: [],
  },
  {
    id: 'seg-2',
    stepNumber: 2,
    title: 'ทัวร์หน้าจอจริง 3 โซน · 3 Modality · 5 เครื่องมือสำคัญ',
    subtitle: 'อ่านห้องนักบินให้ขาดใน 3 นาที โดยไม่ต้องจบสายไอที',
    timecode: '02:30–05:30',
    durationLabel: '3:00 นาที',
    durationSeconds: 180,
    goal: 'รู้จัก 3 โซนบนหน้าจอจริง เทียบ Antigravity IDE กับ Antigravity 2.0 App ใน 20 วินาที และใช้ 3 Modality + 5 เครื่องมือคุม AI อย่างแม่นยำ',
    screenHighlights: [
      '3 โซนหลัก: ซ้าย Explorer · กลาง Editor & Terminal (⌘+J / Ctrl+J) · ขวา Sidebar Chat / Agent Side Panel',
      '3 Modality ตามเอกสารทางการ: Passive (Antigravity Tab) · Instructive (Inline Command ⌘+I / Ctrl+I) · Collaborative (Sidebar Planning Mode & Agent Mode)',
      '5 เครื่องมือสำคัญ: Open Folder · สวิตช์ Planning/Agent + Model Picker · @ Mentions & / Slash Commands · ⌘+I & Tab · Visual Diff (แดง/เขียว) + Accept/Run/Reject',
    ],
    checklist: [
      'แยกหน้าที่ 3 โซน (Explorer / Editor & Terminal / Sidebar Chat) ได้ใน 10 วินาที',
      'เข้าใจว่า Antigravity IDE และ Antigravity 2.0 App ใช้สมองและโฟลเดอร์ .agents/ ชุดเดียวกัน',
      'แยกออกว่าตอนไหนใช้ Planning Mode (วางแผน) vs Agent Mode (ลงมือ) vs ⌘+I (แก้เฉพาะจุด)',
      'อ่าน Visual Diff แถบแดง-เขียวก่อนกด Accept (Option+Enter / Alt+Enter) หรือ Reject เป็น',
    ],
    shotIds: ['shot-04', 'shot-05', 'shot-06'],
    promptIds: [],
  },
  {
    id: 'seg-3',
    stepNumber: 3,
    title: 'ลงมือสร้าง “OnePersonCEO Mini Profit & Idea Desk” ใช้ได้จริง',
    subtitle: 'สั่ง 3 Prompt ภาษาไทย ได้เว็บแอปธุรกิจเปิดใช้งานได้ทันทีในเบราว์เซอร์',
    timecode: '05:30–11:30',
    durationLabel: '6:00 นาที',
    durationSeconds: 360,
    goal: 'ใช้ Prompt 1 (Planning Mode) สร้าง AGENTS.md ใช้ Prompt 2 (Agent Mode) สร้าง index.html + styles.css + app.js และใช้ Prompt 3 (⌘+I) อัปเกรด 3 Presets + Red Alert + ปุ่มคัดลอกสรุป',
    screenHighlights: [
      'Prompt 1 ใน Planning Mode: วางกติกา Zero-Dependency, แบรนด์ เสวิญ / อาจารย์โอ๋ และสูตร Unit-First & Daily-Ops (399 = 140+40+120+99 -> 5,160 บ./วัน)',
      'Prompt 2 ใน Agent Mode อ้าง @AGENTS.md: สร้าง 3 ไฟล์พร้อม Visual Diff -> กด Accept all -> ดับเบิลคลิก index.html เปิดใช้งานจริง',
      'Prompt 3 ผ่าน Inline Command (⌘+I / Ctrl+I) อ้าง @index.html @app.js: เพิ่ม 3 ปุ่มจำลองสถานการณ์ (Presets), Red Alert เมื่อขาดทุนแฝง และคัดลอกสรุปเข้า LINE/Chat',
    ],
    checklist: [
      'ส่ง Prompt 1 ใน Planning Mode ตรวจแผน แล้วกด Accept เพื่อสร้างไฟล์ AGENTS.md',
      'สลับเป็น Agent Mode ส่ง Prompt 2 อ้าง @AGENTS.md ตรวจ Visual Diff แล้วกด Accept all',
      'ดับเบิลคลิก index.html ทดสอบจดไอเดียลง P.A.R.A. และตรวจยอดกำไรสุทธิ 5,160 บ./วัน (154,800 บ./เดือน)',
      'ส่ง Prompt 3 ด้วย ⌘+I (หรือ Sidebar Chat) อัปเกรด 3 Presets แล้วกดปุ่ม Red Alert ทดสอบเตือนขาดทุนแฝง',
    ],
    shotIds: ['shot-07', 'shot-08', 'shot-09', 'shot-10'],
    promptIds: ['prompt-1', 'prompt-2', 'prompt-3'],
  },
  {
    id: 'seg-4',
    stepNumber: 4,
    title: 'ฝัง .agents/ และ SKILL.md ให้ AI จำสูตรธุรกิจตลอดกาล + ต่อยอด 3-Brain OS',
    subtitle: 'ปิดจ๊อบ 14 นาทีพร้อมระบบสมองจำสูตรกำไรทุกแชทใหม่',
    timecode: '11:30–14:00',
    durationLabel: '2:30 นาที',
    durationSeconds: 150,
    goal: 'รู้จักการทำงานของ .agents/skills/unit-first-profit/SKILL.md และ AGENTS.md ที่ทำให้ AI โหลดสูตร Unit-First อัตโนมัติในทุกแชทใหม่ แล้วส่งต่อสู่ /three-brain-academy',
    screenHighlights: [
      'เปิดไฟล์ .agents/skills/unit-first-profit/SKILL.md ดูโครงสร้าง YAML frontmatter + สูตรผ่าบาทต่อชิ้น + กฎ Red Alert',
      'ทดสอบเปิดแชทใหม่แล้วถามให้วิเคราะห์ตัวเลขโฆษณาโดยไม่ต้องอธิบายสูตรซ้ำ',
      'สลับเข้า /three-brain-academy ชี้แผนผัง 3 สมองและภารกิจที่ 1–13 เพื่อต่อยอดสู่ระบบ OnePersonCEO เต็มรูปแบบ',
    ],
    checklist: [
      'ตรวจสอบว่ามีโฟลเดอร์ .agents/skills/unit-first-profit/SKILL.md อยู่ในโปรเจกต์เดียวกับ AGENTS.md',
      'ทดสอบเปิดแชทใหม่ใน Sidebar Chat แล้วให้ AI สรุปตัวเลขบาทต่อชิ้นตาม SKILL.md',
      'กดปุ่ม Export Daily Brief (.md) จากแอปตัวอย่างเก็บไว้ใช้งานจริง',
      'ไปต่อที่ /three-brain-academy เพื่อสร้าง 3-Brain OS ครบ 13 ภารกิจ',
    ],
    shotIds: ['shot-11', 'shot-12'],
    promptIds: [],
  },
]

export const QUICKSTART_SHOTS: QuickstartShotSpec[] = [
  {
    id: 'shot-01',
    order: 1,
    segmentId: 'seg-1',
    timecode: '00:00–00:50',
    captureType: 'type_a',
    captureSourceLabel: 'Type A · หน้าเว็บจริง (antigravity.google/download)',
    title: 'หน้าดาวน์โหลด Google Antigravity อย่างเป็นทางการ',
    screenInstruction:
      'เปิดเว็บ https://antigravity.google/download ชี้ปุ่มดาวน์โหลดแยก Mac (Apple Silicon/Intel .dmg), Windows (x64/ARM64 .exe) และ Linux (.tar.gz)',
    overlayText: 'antigravity.google/download · ฟรีเริ่มต้น',
    aspectRatioNote: '16:9 (1920x1080) หน้าเว็บเต็มจอไม่ตัดแถบ URL',
    hotspots: [
      {
        number: 1,
        label: 'URL ทางการ',
        detail: 'ตรวจโดเมน https://antigravity.google/download เสมอเพื่อความปลอดภัย',
        xPercent: 24,
        yPercent: 10,
      },
      {
        number: 2,
        label: 'ตัวเลือก Mac / Windows / Linux',
        detail: 'เลือกแพ็กเกจตรงเครื่อง: Mac เลือก Apple Silicon หรือ Intel, Windows เลือก .exe',
        xPercent: 50,
        yPercent: 52,
      },
      {
        number: 3,
        label: 'สิทธิ์เริ่มต้นฟรี',
        detail: 'เริ่มต้นใช้งานได้ฟรีด้วยบัญชี Google ส่วนตัว ไม่ต้องมีพื้นฐานเขียนโค้ด',
        xPercent: 76,
        yPercent: 72,
      },
    ],
  },
  {
    id: 'shot-02',
    order: 2,
    segmentId: 'seg-1',
    timecode: '00:50–01:45',
    captureType: 'type_b',
    captureSourceLabel: 'Type B · หน้าจอแอป/IDE บนเครื่องจริง',
    title: 'Sign in ด้วย Personal Google Account และหน้า Role Picker',
    screenInstruction:
      'เปิด Google Antigravity IDE ครั้งแรก กด Sign in ด้วย Personal Google Account (กรณีบัญชีองค์กรชี้ปุ่ม Use Business Account) และเลือก Role เป็น Knowledge Work',
    overlayText: 'Personal Google Account · Role: Knowledge Work',
    aspectRatioNote: '16:9 แคปหน้าต่างต้อนรับและเบราว์เซอร์ล็อกอิน (เบลออีเมลส่วนตัวหากจำเป็น)',
    hotspots: [
      {
        number: 1,
        label: 'Sign in with Google',
        detail: 'ใช้ Personal Google Account ได้ทันที (บัญชี Workspace องค์กรเลือก Use Business Account)',
        xPercent: 32,
        yPercent: 40,
      },
      {
        number: 2,
        label: 'Role Picker: Knowledge Work',
        detail: 'เลือก Knowledge Work เพื่อให้หน้าตาและคำแนะนำเหมาะกับงานธุรกิจและเอกสาร (หรือกด Skip ได้)',
        xPercent: 64,
        yPercent: 58,
      },
    ],
  },
  {
    id: 'shot-03',
    order: 3,
    segmentId: 'seg-1',
    timecode: '01:45–02:30',
    captureType: 'type_b',
    captureSourceLabel: 'Type B · หน้าจอ Google Antigravity IDE จริง',
    title: 'ล็อกสิทธิ์ Request Review และเปิดโฟลเดอร์เดี่ยว my-first-antigravity-app',
    screenInstruction:
      'เข้า Settings > General > Global Permissions ตั้งเป็น Request Review จากนั้นสร้างโฟลเดอร์ my-first-antigravity-app แล้วกด Open Folder',
    overlayText: 'Request Review (Deny > Ask > Allow) + แยกโฟลเดอร์เดี่ยว',
    aspectRatioNote: '16:9 แสดงหน้า Settings และหน้าต่างเลือก Open Folder',
    hotspots: [
      {
        number: 1,
        label: 'Global Permissions: Request Review',
        detail: 'เปิด Sandbox และถามผู้ใช้ก่อนเสมอเมื่อแตะไฟล์นอกโฟลเดอร์งาน เว็บ หรือ MCP',
        xPercent: 36,
        yPercent: 34,
      },
      {
        number: 2,
        label: 'ลำดับกฎ Deny > Ask > Allow',
        detail: 'คำสั่งต้องห้าม (Deny) ชนะทุกอย่างเสมอ ป้องกันเผลอทำลายไฟล์สำคัญ',
        xPercent: 68,
        yPercent: 46,
      },
      {
        number: 3,
        label: 'Open Folder เฉพาะโปรเจกต์',
        detail: 'เปิดเฉพาะโฟลเดอร์ my-first-antigravity-app ห้ามเปิด Desktop หรือ Home ทั้งก้อน',
        xPercent: 50,
        yPercent: 76,
      },
    ],
  },
  {
    id: 'shot-04',
    order: 4,
    segmentId: 'seg-2',
    timecode: '02:30–03:30',
    captureType: 'type_b',
    captureSourceLabel: 'Type B · หน้าจอ Google Antigravity IDE จริง',
    title: 'ทัวร์ 3 โซนบนหน้าจอจริง + เทียบ Antigravity 2.0 App ใน 20 วินาที',
    screenInstruction:
      'ซูมชี้ 3 โซนของ IDE: ซ้าย Explorer, กลาง Editor & Terminal (⌘+J / Ctrl+J), ขวา Sidebar Chat แล้วสลับให้ดูหน้าต่าง Antigravity 2.0 สั้นๆ',
    overlayText: '3 โซน: Explorer · Editor/Terminal · Sidebar Chat',
    aspectRatioNote: '16:9 เปิดโปรเจกต์ว่างให้เห็นครบทั้ง 3 โซนซ้าย-กลาง-ขวาชัดเจน',
    hotspots: [
      {
        number: 1,
        label: 'โซนซ้าย: Explorer',
        detail: 'รายชื่อไฟล์และโฟลเดอร์ในโปรเจกต์นี้เท่านั้น (รวมโฟลเดอร์ .agents/)',
        xPercent: 14,
        yPercent: 45,
      },
      {
        number: 2,
        label: 'โซนกลาง: Editor & Terminal',
        detail: 'พื้นที่เปิดไฟล์ ตรวจ Visual Diff แดง/เขียว และเปิด Terminal ด้วย ⌘+J / Ctrl+J',
        xPercent: 48,
        yPercent: 45,
      },
      {
        number: 3,
        label: 'โซนขวา: Sidebar Chat / Agent Side Panel',
        detail: 'หน้าต่างสั่งงาน AI ภาษาไทยที่แชร์สมองและ .agents/ ชุดเดียวกับ Antigravity 2.0 App',
        xPercent: 84,
        yPercent: 45,
      },
    ],
  },
  {
    id: 'shot-05',
    order: 5,
    segmentId: 'seg-2',
    timecode: '03:30–04:30',
    captureType: 'type_b',
    captureSourceLabel: 'Type B · หน้าจอ Google Antigravity IDE จริง',
    title: 'สวิตช์ Planning Mode vs Agent Mode · Model Picker · @ และ /',
    screenInstruction:
      'คลิกสลับ Planning Mode กับ Agent Mode ใน Sidebar Chat เปิดเมนูเลือกโมเดล (เช่น Gemini 4 Hydrogen) และพิมพ์ @ กับ / ให้เห็นเมนูลอย',
    overlayText: 'Planning = วางแผน · Agent = ลงมือ · @ ชี้ไฟล์ · / คำสั่งลัด',
    aspectRatioNote: '16:9 เน้นแผง Sidebar Chat ด้านขวาให้เห็นตัวอักษรอ่านง่าย',
    hotspots: [
      {
        number: 1,
        label: 'สวิตช์ Planning / Agent',
        detail: 'Planning Mode คิดแผนก่อนยังไม่แก้ไฟล์ · Agent Mode ลงมือสร้างและรันงานจริง',
        xPercent: 78,
        yPercent: 78,
      },
      {
        number: 2,
        label: 'Model Picker',
        detail: 'เลือกโมเดล Gemini สำหรับงานวางแผนหรืองานลงมือ (ผู้ใช้ฟรี/Plus ใช้ Gemini 4 Hydrogen)',
        xPercent: 88,
        yPercent: 78,
      },
      {
        number: 3,
        label: 'พิมพ์ @ และ /',
        detail: '@ แนบไฟล์/โฟลเดอร์เป้าหมายให้ตรงจุด · / เรียก Workflow คำสั่งลัด',
        xPercent: 82,
        yPercent: 56,
      },
    ],
  },
  {
    id: 'shot-06',
    order: 6,
    segmentId: 'seg-2',
    timecode: '04:30–05:30',
    captureType: 'type_b',
    captureSourceLabel: 'Type B · หน้าจอ Google Antigravity IDE จริง',
    title: 'Inline Command (⌘+I), Antigravity Tab และ Visual Diff HITL',
    screenInstruction:
      'คลุมดำบรรทัดใน Editor แล้วกด ⌘+I (Ctrl+I), โชว์ Antigravity Tab แถบสีจาง และชี้แถบ Visual Diff แดง/เขียวพร้อมปุ่ม Accept / Run / Reject',
    overlayText: '⌘+I แก้เฉพาะจุด · Tab เติมอัตโนมัติ · Visual Diff HITL',
    aspectRatioNote: '16:9 โฟกัสโซนกลาง Editor ขณะแสดง Inline Command และ Visual Diff',
    hotspots: [
      {
        number: 1,
        label: 'Inline Command (⌘+I / Ctrl+I)',
        detail: 'แก้เฉพาะบล็อกที่คลุมดำโดยไม่กระทบส่วนอื่นของไฟล์',
        xPercent: 46,
        yPercent: 32,
      },
      {
        number: 2,
        label: 'Antigravity Tab',
        detail: 'กด Tab รับคำแนะนำอัตโนมัติ หรือ ⌘+→ / Ctrl+→ รับทีละคำ กด Esc ยกเลิก',
        xPercent: 46,
        yPercent: 52,
      },
      {
        number: 3,
        label: 'Visual Diff + Accept / Run / Reject',
        detail: 'ตรวจแดง (ลบ) เขียว (เพิ่ม) ก่อนกด Accept (Option+Enter / Alt+Enter) เสมอ',
        xPercent: 58,
        yPercent: 72,
      },
    ],
  },
  {
    id: 'shot-07',
    order: 7,
    segmentId: 'seg-3',
    timecode: '05:30–07:00',
    captureType: 'type_b',
    captureSourceLabel: 'Type B · หน้าจอ Google Antigravity IDE จริง',
    title: 'Prompt 1 (Planning Mode) วางแผนและสร้างรัฐธรรมนูญ AGENTS.md',
    screenInstruction:
      'เลือก Planning Mode วาง Prompt 1 ใน Sidebar Chat รอ AI เสนอแผน ตรวจขั้นตอนแล้วอนุมัติสร้างไฟล์ AGENTS.md',
    overlayText: 'Prompt 1 (Planning Mode) → ได้ไฟล์ AGENTS.md',
    aspectRatioNote: '16:9 เห็น Sidebar Chat พิมพ์ Prompt 1 และไฟล์ AGENTS.md เปิดใน Editor',
    hotspots: [
      {
        number: 1,
        label: 'ยืนยันโหมด Planning Mode',
        detail: 'วางแผนและล็อกกติกาธุรกิจก่อนสร้างไฟล์แอปจริง ลดโอกาสทำผิดทาง',
        xPercent: 80,
        yPercent: 76,
      },
      {
        number: 2,
        label: 'ตรวจแผนและกดอนุมัติ',
        detail: 'อ่านรายการไฟล์ที่จะสร้างและสูตร Unit-First ก่อนกด Accept สร้าง AGENTS.md',
        xPercent: 50,
        yPercent: 48,
      },
      {
        number: 3,
        label: 'ไฟล์ AGENTS.md ใน Explorer',
        detail: 'ระบุแบรนด์ เสวิญ / อาจารย์โอ๋ กฎ Zero-Dependency และตัวเลข Benchmark ครบถ้วน',
        xPercent: 16,
        yPercent: 30,
      },
    ],
  },
  {
    id: 'shot-08',
    order: 8,
    segmentId: 'seg-3',
    timecode: '07:00–09:00',
    captureType: 'type_b',
    captureSourceLabel: 'Type B · หน้าจอ Google Antigravity IDE จริง',
    title: 'Prompt 2 (Agent Mode + @AGENTS.md) สร้างแอป 3 ไฟล์พร้อมใช้งาน',
    screenInstruction:
      'สลับเป็น Agent Mode พิมพ์ Prompt 2 พร้อมอ้าง @AGENTS.md รอ AI สร้าง index.html, styles.css, app.js แล้วตรวจ Visual Diff ก่อนกด Accept all',
    overlayText: 'Prompt 2 (@AGENTS.md) → index.html + styles.css + app.js',
    aspectRatioNote: '16:9 แสดง Visual Diff ของไฟล์ที่สร้างใหม่และปุ่ม Accept all',
    hotspots: [
      {
        number: 1,
        label: 'สลับเป็น Agent Mode + @AGENTS.md',
        detail: 'บังคับให้ Agent อ่านกติกาจากรัฐธรรมนูญก่อนลงมือสร้าง 3 ไฟล์',
        xPercent: 82,
        yPercent: 62,
      },
      {
        number: 2,
        label: 'ไฟล์ใหม่ 3 ไฟล์ใน Explorer',
        detail: 'index.html, styles.css และ app.js แบบ Zero-Dependency ดับเบิลคลิกเปิดได้เลย',
        xPercent: 15,
        yPercent: 38,
      },
      {
        number: 3,
        label: 'ตรวจ Visual Diff แล้วกด Accept all',
        detail: 'เช็กชื่อไฟล์ให้อยู่ใน my-first-antigravity-app ทั้งหมดก่อนอนุมัติ',
        xPercent: 54,
        yPercent: 78,
      },
    ],
  },
  {
    id: 'shot-09',
    order: 9,
    segmentId: 'seg-3',
    timecode: '09:00–10:15',
    captureType: 'type_a',
    captureSourceLabel: 'Type A · แอปตัวอย่างจริงในเบราว์เซอร์',
    title: 'เปิดใช้งาน OnePersonCEO Mini Profit & Idea Desk จริง',
    screenInstruction:
      'ดับเบิลคลิก index.html ทดลองจดไอเดียลง P.A.R.A. ฝั่งซ้าย ดูผลลัพธ์ Unit-First ฝั่งขวา (5,160 บ./วัน = 154,800 บ./เดือน) และกด Export Daily Brief (.md)',
    overlayText: '5,160 บ./วัน (154,800 บ./เดือน) · Export Daily Brief (.md)',
    aspectRatioNote: '16:9 แสดงหน้าต่างเบราว์เซอร์ของแอปตัวอย่างเต็มจอ',
    hotspots: [
      {
        number: 1,
        label: 'P.A.R.A. Idea Pad (ฝั่งซ้าย)',
        detail: 'จดโน้ตแยก Inbox / Projects / Areas / Resources บันทึกลง localStorage อัตโนมัติ',
        xPercent: 25,
        yPercent: 48,
      },
      {
        number: 2,
        label: 'ผ่าเงิน 1 ชิ้น & เป้าต่อวัน (ฝั่งขวา)',
        detail: 'ขาย 399 = 140 + 40 + 120 + กำไรสุทธิ 99 บ./ชิ้น · 5,160 บ./วัน (154,800 บ./เดือน)',
        xPercent: 72,
        yPercent: 44,
      },
      {
        number: 3,
        label: 'ปุ่ม Export Daily Brief (.md)',
        detail: 'ส่งออกรายงานไอเดียและตัวเลขกำไรรายวันเป็นไฟล์ Markdown ใช้งานต่อได้ทันที',
        xPercent: 78,
        yPercent: 80,
      },
    ],
  },
  {
    id: 'shot-10',
    order: 10,
    segmentId: 'seg-3',
    timecode: '10:15–11:30',
    captureType: 'type_b',
    captureSourceLabel: 'Type B · หน้าจอ IDE (⌘+I) + ทดสอบบนแอปจริง (Type A)',
    hasHybridAppPreview: true,
    title: 'Prompt 3 (⌘+I) เพิ่ม 3 Presets · Red Alert สด · คัดลอกสรุปเข้าแชท',
    screenInstruction:
      'กด ⌘+I (Ctrl+I) หรือ Sidebar Chat อ้าง @index.html @app.js ส่ง Prompt 3 กด Accept แล้วรีเฟรชเบราว์เซอร์เพื่อกดปุ่ม Preset Red Alert และปุ่มคัดลอกสรุป',
    overlayText: 'Prompt 3 → Red Alert เมื่อ ROAS < 1.82x หรือ Paid POAS < 1.0x',
    aspectRatioNote: '16:9 แสดงช่วงสั่งงานใน IDE ควบคู่ผล Red Alert บนหน้าแอปจริง',
    hotspots: [
      {
        number: 1,
        label: 'อ้าง @index.html @app.js ด้วย ⌘+I',
        detail: 'เจาะจงไฟล์ที่ต้องการอัปเกรดและย้ำไม่ให้แก้สูตรคำนวณหลักให้เพี้ยน',
        xPercent: 38,
        yPercent: 34,
      },
      {
        number: 2,
        label: '3 ปุ่มจำลองสถานการณ์ (Presets)',
        detail: 'สลับดู Benchmark 5,160 บ./วัน · Red Alert ขาดทุนแฝง · Scale เป้า 10,000 บ./วัน ใน 1 คลิก',
        xPercent: 68,
        yPercent: 48,
      },
      {
        number: 3,
        label: 'แบนเนอร์ Red Alert + คัดลอกสรุป',
        detail: 'แจ้งเตือนทันทีเมื่อ ROAS ต่ำกว่า 1.82x หรือ Paid POAS ต่ำกว่า 1.0x พร้อมปุ่มคัดลอกส่ง LINE',
        xPercent: 74,
        yPercent: 72,
      },
    ],
  },
  {
    id: 'shot-11',
    order: 11,
    segmentId: 'seg-4',
    timecode: '11:30–12:50',
    captureType: 'type_b',
    captureSourceLabel: 'Type B · หน้าจอ Google Antigravity IDE จริง',
    title: 'เปิด .agents/skills/unit-first-profit/SKILL.md และทดสอบในแชทใหม่',
    screenInstruction:
      'เปิดไฟล์ .agents/skills/unit-first-profit/SKILL.md ใน Editor ชี้ YAML frontmatter แล้วเปิด New Chat ถามวิเคราะห์ค่าโฆษณาให้ AI ตอบเป็นบาทต่อชิ้นทันที',
    overlayText: '.agents/skills/unit-first-profit/SKILL.md · AI จำตลอดกาล',
    aspectRatioNote: '16:9 แสดงไฟล์ SKILL.md ใน Editor และแชทใหม่ที่เรียกใช้ทักษะอัตโนมัติ',
    hotspots: [
      {
        number: 1,
        label: 'ตำแหน่งโฟลเดอร์ .agents/skills/',
        detail: 'IDE โหลดทักษะใน <project-root>/.agents/ อัตโนมัติแบบประหยัด Token',
        xPercent: 16,
        yPercent: 36,
      },
      {
        number: 2,
        label: 'YAML frontmatter (name + description)',
        detail: 'ส่วนหัวบอก AI ว่าทักษะนี้ควรถูกเรียกใช้เมื่อถามเรื่องกำไร ค่าโฆษณา หรือ ROAS/POAS',
        xPercent: 46,
        yPercent: 28,
      },
      {
        number: 3,
        label: 'New Chat ตอบตามสูตรทันที',
        detail: 'ไม่ต้องพิมพ์สอนสูตรซ้ำ AI จะผ่าบาทต่อชิ้น + เป้าต่อวันให้ทุกครั้ง',
        xPercent: 82,
        yPercent: 52,
      },
    ],
  },
  {
    id: 'shot-12',
    order: 12,
    segmentId: 'seg-4',
    timecode: '12:50–14:00',
    captureType: 'type_a',
    captureSourceLabel: 'Type A · หน้าเว็บจริง (/three-brain-academy)',
    title: 'ต่อยอดจาก 15-Minute Quickstart สู่ 3-Brain OS (13 ภารกิจ)',
    screenInstruction:
      'เปิดหน้า /three-brain-academy ในเว็บ ebookStudio ชี้ Mission 1 และแผนผังสมอง 3 ชั้นเพื่อให้ผู้เรียนต่อยอดระบบ AI Workforce ครบวงจร',
    overlayText: 'Next Step → /three-brain-academy (13 ภารกิจ 3-Brain OS)',
    aspectRatioNote: '16:9 แคปหน้าเว็บ /three-brain-academy แสดงแถบภารกิจและแผนผัง 3 สมอง',
    hotspots: [
      {
        number: 1,
        label: 'เส้นทาง 13 ภารกิจ (ch0–ch12)',
        detail: 'จากบทนำสู่สมองที่ 1, สมองที่ 2 ผลิตชิ้นงาน และสมองที่ 3 Orchestrator + RAG',
        xPercent: 28,
        yPercent: 40,
      },
      {
        number: 2,
        label: 'Mission 1: Cockpit Survivor',
        detail: 'บททดสอบแรกที่เชื่อมตรงจากคู่มือ Antigravity 15 นาทีนี้',
        xPercent: 60,
        yPercent: 56,
      },
    ],
  },
]

export const QUICKSTART_PROMPTS: QuickstartPromptItem[] = [
  {
    id: 'prompt-1',
    order: 1,
    title: 'Prompt 1: วางแผนและสร้างไฟล์ AGENTS.md (Planning Mode)',
    mode: 'Planning Mode',
    targetFiles: ['AGENTS.md'],
    whenToUse: 'ใช้เป็นคำสั่งแรกใน Sidebar Chat โดยเปิดโหมด Planning Mode ก่อนสร้างไฟล์แอปใดๆ',
    expectedOutcome:
      'AI เสนอแผนโครงสร้างโปรเจกต์ให้คุณตรวจ และสร้างไฟล์ AGENTS.md ที่ล็อกแบรนด์ กติกา Zero-Dependency และสูตร Unit-First ครบถ้วน',
    promptText: `ช่วยวางแผนสร้างโปรเจกต์เว็บแอปภาษาไทยชื่อ "OnePersonCEO Mini Profit & Idea Desk" ในโฟลเดอร์ปัจจุบันเท่านั้น โดยยังไม่ต้องสร้างไฟล์แอปจริง ขอให้เริ่มจากสร้างไฟล์ AGENTS.md ตามมาตรฐาน AAIF ที่มีข้อกำหนดดังนี้:
1. ตัวตนและแบรนด์: ใช้ชื่อแบรนด์ "OnePersonCEO", นามปากกาผู้เขียน "เสวิญ", และชื่อผู้สอน "อาจารย์โอ๋" (ผู้ประกอบการและผู้บริหารธุรกิจกว่า 25 ปี ตั้งแต่ปี 2544 — ห้ามระบุว่าจบสายไอที เคยเป็นโปรแกรมเมอร์ หรือเขียนโค้ดเองทีละบรรทัด ห้ามใส่ชื่อจริงผู้ก่อตั้ง)
2. กติกาภาษาและแพลตฟอร์ม: ใช้คำว่า "แพลตฟอร์มตลาดกลาง (Marketplace)" ในบริบทค่าธรรมเนียมหรือข้อเสีย และใช้คำว่า "ทีม Digital Marketing" เป็นชื่อมาตรฐานของทีมการตลาด
3. กติกาทางเทคนิค: เป็นเว็บแอปแบบ Standalone Zero-Dependency 100% (มีแค่ index.html, styles.css, app.js) เปิดใช้งานได้ทันทีเมื่อดับเบิลคลิก index.html โดยไม่ต้องติดตั้ง Node.js หรือเซิร์ฟเวอร์
4. สูตรมาตรฐาน Unit-First & Daily-Ops ที่ต้องยึดเป็น Benchmark:
   - ราคาขาย 399 บ. = ต้นทุนสินค้า+ส่ง 140 บ. + Fixed Cost เฉลี่ย/ชิ้น 40 บ. + เพดานค่าโฆษณา 120 บ. + กำไรสุทธิเป้าหมาย 99 บ./ชิ้น (กำไรขั้นต้นก่อนค่าโฆษณา 219 บ./ชิ้น)
   - Break-even ROAS = 1.82x, Target ROAS = 3.33x
   - แผนต่อวัน: งบโฆษณา 3,600 บ./วัน, ลูกค้าใหม่จากโฆษณา 30 ชิ้น/วัน, ลูกค้าเก่าซื้อซ้ำฟรี 10 ชิ้น/วัน -> Paid POAS = 1.83x, Blended POAS = 2.43x, กำไรสุทธิรวม 5,160 บ./วัน (154,800 บ./เดือน)
5. Human-in-the-Loop (HITL): ห้ามแตะไฟล์นอกโฟลเดอร์นี้ ห้ามอ่านหรือส่งออก .env และให้ตรวจ Visual Diff ก่อนอนุมัติทุกครั้ง`,
  },
  {
    id: 'prompt-2',
    order: 2,
    title: 'Prompt 2: สั่ง Agent Mode สร้างเว็บแอป 3 ไฟล์พร้อมใช้งานจริง',
    mode: 'Agent Mode',
    targetFiles: ['AGENTS.md', 'index.html', 'styles.css', 'app.js'],
    whenToUse: 'ใช้หลังจากกด Accept สร้าง AGENTS.md แล้ว ให้สลับสวิตช์เป็น Agent Mode',
    expectedOutcome:
      'ได้ไฟล์ index.html, styles.css และ app.js แบบ Light-First 2 แผงที่ดับเบิลคลิกเปิดใช้ได้ทันทีพร้อม Benchmark 5,160 บ./วัน',
    promptText: `อ้างอิงกติกาและตัวเลข Benchmark ทั้งหมดจาก @AGENTS.md แล้วสร้างเว็บแอป "OnePersonCEO Mini Profit & Idea Desk" ด้วยไฟล์ 3 ไฟล์คือ index.html, styles.css และ app.js (Zero-Dependency เปิดผ่าน file:// ได้ทันที)
ความต้องการของหน้าจอแบบ Light-First 2 แผง:
- แผงซ้าย (P.A.R.A. Idea Pad): มีช่องกรอกไอเดีย/งาน, เลือกกลุ่ม P.A.R.A. (00-Inbox, 01-Projects, 02-Areas, 03-Resources), เลือก Bullet Signifier (• งาน, ⚡ ส่ง AI, ! ด่วน, ? ไอเดีย), บันทึกลง localStorage อัตโนมัติ, แสดงรายการพร้อมปุ่มกรองและปุ่มลบ
- แผงขวา (เครื่องคิดเลข Unit-First & Daily-Ops): ช่องกรอก 7 ค่าตั้งต้นตาม Benchmark (399 / 140 / 40 / 120 / 3,600 / 30 / 10) แสดงแถบผ่าเงิน 1 ชิ้นเป็นบาทครบทุกส่วน, Break-even ROAS (1.82x), Target ROAS (3.33x), Paid POAS (1.83x), Blended POAS (2.43x), กำไรสุทธิ 5,160 บ./วัน และ 154,800 บ./เดือน พร้อมแบนเนอร์แจ้งเตือน Red Alert เมื่อ actualPaidRoas < breakEvenRoas หรือ paidPoas < 1
- ปุ่มส่งออก: เพิ่มปุ่ม "Export Daily Brief (.md)" ที่รวมรายการไอเดีย P.A.R.A. และผลสรุปตัวเลข Unit-First ดาวน์โหลดเป็นไฟล์ .md ได้ทันที`,
  },
  {
    id: 'prompt-3',
    order: 3,
    title: 'Prompt 3: Audit & อัปเกรดสดด้วย Inline Command (3 Presets + คัดลอกเข้า LINE)',
    mode: 'Inline Command (⌘+I / Ctrl+I)',
    targetFiles: ['index.html', 'app.js', 'styles.css'],
    whenToUse:
      'ใช้คลุมดำส่วนเครื่องมือใน @index.html หรือเรียกผ่าน Sidebar Chat อ้าง @index.html @app.js หลังเปิดแอปทดสอบรอบแรกแล้ว',
    expectedOutcome:
      'เพิ่ม 3 ปุ่มจำลองสถานการณ์ (รวม Red Alert ขาดทุนแฝง), ปุ่มคัดลอกสรุปเข้า LINE/Chat และตรวจสอบสูตรคำนวณไม่ให้เพี้ยน',
    promptText: `ช่วยตรวจสอบและอัปเกรด @index.html @app.js @styles.css โดยห้ามทำให้สูตรคำนวณ Benchmark (5,160 บ./วัน, 154,800 บ./เดือน) เพี้ยนจาก @AGENTS.md:
1. เพิ่ม 3 ปุ่มจำลองสถานการณ์ (Scenario Presets) เหนือเครื่องคิดเลข:
   - "1. มาตรฐาน (Standard · 5,160 บ./วัน)": ค่า 399 / 140 / 40 / 120 / 3600 / 30 / 10
   - "2. วันแอดแพง · Red Alert (ขาดทุนแฝง)": งบ 3,600 บ./วัน ออเดอร์ใหม่เหลือ 14 ชิ้น/วัน และซื้อซ้ำฟรี 4 ชิ้น/วัน เพื่อทดสอบป้ายเตือนสีแดงทันที
   - "3. ลูกค้าเก่าซื้อซ้ำปัง (7,350 บ./วัน)": งบ 3,600 บ./วัน ออเดอร์ใหม่ 30 ชิ้น/วัน และลูกค้าเก่าซื้อซ้ำฟรี 20 ชิ้น/วัน
2. เพิ่มปุ่ม "คัดลอกสรุปเข้า LINE / Chat" ที่จัดรูปแบบข้อความอ่านง่ายแบบบาทต่อชิ้น + เป้าต่อวัน และแจ้งเตือนสถานะการคัดลอกบนหน้าจอ (aria-live)
3. ตรวจจุดเสี่ยงกรณีกรอกเลข 0 หรือค่าว่างไม่ให้ขึ้น NaN หรือ Infinity`,
  },
]

export const QUICKSTART_PITFALLS: QuickstartPitfall[] = [
  {
    id: 'pitfall-1',
    order: 1,
    symptom: 'เปิด Antigravity ตรง Desktop, Documents หรือ Home ทั้งเครื่อง',
    rootCause: 'ไม่ทันสังเกตว่าหน้าต่างเริ่มต้นไม่ได้ชี้เข้าโฟลเดอร์โปรเจกต์เดี่ยว ทำให้ AI เห็นไฟล์ส่วนตัวที่ไม่เกี่ยวข้อง',
    fixIn30Seconds: 'กดเมนู File > Open Folder แล้วสร้างโฟลเดอร์ใหม่ชื่อ my-first-antigravity-app จากนั้นเปิดเฉพาะโฟลเดอร์นั้นทันที',
    preventionRule: 'สร้างโฟลเดอร์เดี่ยว 1 โปรเจกต์ต่อ 1 งานเสมอ เพื่อรักษา Workspace Isolation 100%',
  },
  {
    id: 'pitfall-2',
    order: 2,
    symptom: 'สั่ง Agent Mode สร้างไฟล์ทันทีโดยไม่ได้วางแผนก่อน',
    rootCause: 'รีบพิมพ์คำสั่งยาวๆ ใน Agent Mode โดยยังไม่มี AGENTS.md จน AI ตีความโครงสร้างหรือสูตรคำนวณผิดทิศ',
    fixIn30Seconds: 'กดสลับสวิตช์เป็น Planning Mode ก่อน ขอให้ AI สรุปแผน 5 ข้อและตรวจไฟล์ AGENTS.md ให้ตรงก่อนค่อยสั่งลงมือ',
    preventionRule: 'กฎทองก่อนเริ่มทุกงาน: Planning Mode วางแผน + AGENTS.md เสร็จก่อนเสมอ แล้วค่อยสลับ Agent Mode',
  },
  {
    id: 'pitfall-3',
    order: 3,
    symptom: 'เผลอเปิด Turbo หรือกด Accept all โดยไม่อ่าน Visual Diff',
    rootCause: 'อยากให้เสร็จเร็วเลยเปิดโหมดอัตโนมัติเต็มขั้น จนไม่ทันตรวจว่า AI ลบหรือแก้ส่วนสำคัญทิ้งไป',
    fixIn30Seconds: 'เปิด Settings > General > Global Permissions ปรับกลับเป็น Request Review และตรวจแถบสีแดง/เขียวใน Visual Diff ทุกครั้งก่อนกด Accept',
    preventionRule: 'จำลำดับสิทธิ์ Deny > Ask > Allow และยึดบทบาทเจ้าของธุรกิจที่เป็นผู้กุมปุ่มอนุมัติ (HITL)',
  },
  {
    id: 'pitfall-4',
    order: 4,
    symptom: 'AI แก้ผิดไฟล์หรือสร้างไฟล์ใหม่ทับของเดิมไม่ตรงจุด',
    rootCause: 'พิมพ์สั่งลอยๆ ในแชทโดยไม่ได้ระบุชื่อไฟล์เป้าหมาย ทำให้ AI ต้องเดาเองว่าหมายถึงไฟล์ไหน',
    fixIn30Seconds: 'พิมพ์ @index.html หรือ @app.js ในแชทเพื่อชี้ไฟล์เป้าหมาย หรือคลุมดำบรรทัดที่ต้องการแก้แล้วกด ⌘+I (Ctrl+I)',
    preventionRule: 'ใช้ @ Mentions ชี้ไฟล์เสมอเมื่อสั่งผ่าน Sidebar Chat และใช้ ⌘+I เมื่อแก้เฉพาะจุด',
  },
  {
    id: 'pitfall-5',
    order: 5,
    symptom: 'ล็อกอินด้วยบัญชี Google Workspace ของบริษัทแล้วติดสิทธิ์หรือหน้าตาซับซ้อน',
    rootCause: 'บัญชีองค์กรบางแห่งปิดสิทธิ์การใช้งานเครื่องมือ AI ภายนอก หรือเลือก Role ไม่ตรงกับงานธุรกิจ',
    fixIn30Seconds: 'Sign out แล้วสลับใช้ Personal Google Account (หรือเลือก Use Business Account ผ่าน Google Cloud ตามสิทธิ์บริษัท) และเลือก Role เป็น Knowledge Work',
    preventionRule: 'ทดสอบครั้งแรกด้วย Personal Google Account เพื่อเริ่มใช้งานฟรีได้ทันทีโดยไม่ติดนโยบายองค์กร',
  },
]

export const TELEPROMPTER_TTS_GUIDELINES = {
  uiPenName: 'เสวิญ',
  ttsPenName: 'เส-วิน',
  ttsRuleSummary:
    'ในหน้าจอ UI ให้สะกดว่า "เสวิญ" เสมอ ส่วนเวลาพากย์เสียงหรือส่งเข้า TTS ให้อ่านว่า "เส-วิน" และใช้คำว่า "โฆษณา" ในบทพากย์เสียงมาตรฐานเพื่อให้ฟังชัดเป็นธรรมชาติ',
} as const

export const TELEPROMPTER_SEGMENTS: QuickstartTeleprompterCue[] = [
  {
    id: 'tp-01',
    segmentId: 'seg-1',
    shotId: 'shot-01',
    timecode: '00:00–00:50',
    title: 'เปิดคลิป + ดาวน์โหลดจาก antigravity.google/download',
    cameraCue: 'Type A · เปิดหน้าเว็บ https://antigravity.google/download ชี้ปุ่ม Mac / Windows / Linux',
    displayScript:
      'สวัสดีครับ ผมอาจารย์โอ๋ นามปากกา เสวิญ จาก OnePersonCEO วันนี้คนทำธุรกิจที่ไม่เคยเขียนโค้ดและไม่ได้จบสายไอทีเลย จะสร้างแอปธุรกิจที่รันใช้งานได้จริงบนเครื่องตัวเองใน 15 นาทีครับ ก้าวแรกเข้า https://antigravity.google/download เลือกเครื่องของตัวเองได้เลยทั้ง Mac, Windows หรือ Linux และเริ่มต้นใช้งานได้ฟรีครับ',
    ttsScript:
      'สวัสดีครับ ผมอาจารย์โอ๋ นามปากกา เส-วิน จาก วันเพอร์ซันซีอีโอ วันนี้คนทำธุรกิจที่ไม่เคยเขียนโค้ดและไม่ได้จบสายไอทีเลย จะสร้างแอปธุรกิจที่รันใช้งานได้จริงบนเครื่องตัวเองในสิบห้านาทีครับ ก้าวแรกเข้า antigravity.google/download เลือกเครื่องของตัวเองได้เลยทั้ง Mac, Windows หรือ Linux และเริ่มต้นใช้งานได้ฟรีครับ',
    ttsNote: 'อ่าน "เสวิญ" เป็น "เส-วิน" · น้ำเสียงอบอุ่น มั่นใจ ไม่เร่งรีบ',
  },
  {
    id: 'tp-02',
    segmentId: 'seg-1',
    shotId: 'shot-02',
    timecode: '00:50–01:45',
    title: 'Sign in Google + เลือก Role Knowledge Work',
    cameraCue: 'Type B · กด Sign in Personal Google Account และเลือก Role Knowledge Work',
    displayScript:
      'ติดตั้งเสร็จแล้วเปิดโปรแกรมขึ้นมา กด Sign in ด้วย Personal Google Account ได้เลยครับ ถ้าใครใช้บัญชีบริษัท Google Workspace ให้เลือก Use Business Account ผ่าน Google Cloud พอเข้ามาหน้า Role Picker ให้เลือก Knowledge Work เพื่อให้หน้าจอเหมาะกับคนทำธุรกิจครับ',
    ttsScript:
      'ติดตั้งเสร็จแล้วเปิดโปรแกรมขึ้นมา กด Sign in ด้วย Personal Google Account ได้เลยครับ ถ้าใครใช้บัญชีบริษัท Google Workspace ให้เลือก Use Business Account ผ่าน Google Cloud พอเข้ามาหน้า Role Picker ให้เลือก Knowledge Work เพื่อให้หน้าจอเหมาะกับคนทำธุรกิจครับ',
    ttsNote: 'ชี้เมาส์ค้าง 2 วินาทีที่ปุ่ม Knowledge Work',
  },
  {
    id: 'tp-03',
    segmentId: 'seg-1',
    shotId: 'shot-03',
    timecode: '01:45–02:30',
    title: 'ตั้งรั้ว Request Review + Open Folder เดี่ยว',
    cameraCue: 'Type B · Settings > Global Permissions (Request Review) + Open Folder my-first-antigravity-app',
    displayScript:
      'ก่อนสั่ง AI ทำงานใดๆ เราต้องตั้งรั้วปลอดภัยสองชั้นครับ ชั้นแรกไปที่ Settings > General > Global Permissions ล็อกเป็น Request Review เพื่อให้ระบบยึดลำดับ Deny > Ask > Allow และถามเราก่อนออกนอกรั้ว ชั้นที่สองสร้างโฟลเดอร์เดี่ยวชื่อ my-first-antigravity-app แล้วกด Open Folder เฉพาะโฟลเดอร์นี้ ห้ามเปิด Desktop ทั้งเครื่องเด็ดขาดครับ',
    ttsScript:
      'ก่อนสั่งเอไอทำงานใดๆ เราต้องตั้งรั้วปลอดภัยสองชั้นครับ ชั้นแรกไปที่ Settings > General > Global Permissions ล็อกเป็น Request Review เพื่อให้ระบบยึดลำดับ Deny มากกว่า Ask มากกว่า Allow และถามเราก่อนออกนอกรั้ว ชั้นที่สองสร้างโฟลเดอร์เดี่ยวชื่อ my-first-antigravity-app แล้วกด Open Folder เฉพาะโฟลเดอร์นี้ ห้ามเปิด Desktop ทั้งเครื่องเด็ดขาดครับ',
    ttsNote: 'เน้นคำว่า "Request Review" และ "my-first-antigravity-app"',
  },
  {
    id: 'tp-04',
    segmentId: 'seg-2',
    shotId: 'shot-04',
    timecode: '02:30–03:30',
    title: 'ทัวร์ 3 โซนหลัก + เทียบ Antigravity 2.0 App',
    cameraCue: 'Type B · ชี้ซ้าย Explorer, กลาง Editor/Terminal, ขวา Sidebar Chat + สลับโชว์ App 2.0 20 วิ',
    displayScript:
      'บนหน้าจอ Google Antigravity IDE มีแค่ 3 โซนที่ต้องรู้จักครับ ซ้ายคือ Explorer ตู้เก็บไฟล์ในโปรเจกต์นี้ กลางคือ Editor เอาไว้ตรวจงานและเปิด Terminal ด้วย ⌘+J หรือ Ctrl+J ส่วนขวาคือ Sidebar Chat ห้องสั่งงาน AI ภาษาไทยครับ และถ้าคุณเห็นแอป Antigravity 2.0 บนเดสก์ท็อป ทั้งสองตัวใช้สมองและโฟลเดอร์ .agents/ ชุดเดียวกันเลยครับ',
    ttsScript:
      'บนหน้าจอ Google Antigravity IDE มีแค่สามโซนที่ต้องรู้จักครับ ซ้ายคือ Explorer ตู้เก็บไฟล์ในโปรเจกต์นี้ กลางคือ Editor เอาไว้ตรวจงานและเปิด Terminal ด้วย Command J หรือ Control J ส่วนขวาคือ Sidebar Chat ห้องสั่งงานเอไอภาษาไทยครับ และถ้าคุณเห็นแอป Antigravity 2.0 บนเดสก์ท็อป ทั้งสองตัวใช้สมองและโฟลเดอร์ dot agents ชุดเดียวกันเลยครับ',
    ttsNote: 'ชี้ตามลำดับ ซ้าย -> กลาง -> ขวา ให้จังหวะสายตาคนดูตามทัน',
  },
  {
    id: 'tp-05',
    segmentId: 'seg-2',
    shotId: 'shot-05',
    timecode: '03:30–04:30',
    title: 'Planning Mode vs Agent Mode + Model + @ และ /',
    cameraCue: 'Type B · สลับสวิตช์ Planning / Agent, เปิด Model Picker, พิมพ์ @ และ /',
    displayScript:
      'ในแผงแชทด้านขวามีปุ่มสำคัญที่คุณต้องแยกให้ออกครับ Planning Mode คือให้ AI คิดแผนให้เราตรวจก่อนโดยยังไม่แก้ไฟล์ ส่วน Agent Mode คือลงมือสร้างและแก้ไฟล์จริง ด้านข้างเลือกโมเดลได้ฟรีด้วย Gemini 4 Hydrogen และจำสองปุ่มลัดไว้ครับ พิมพ์ @ เพื่อชี้ไฟล์เป้าหมาย พิมพ์ / เพื่อเรียกคำสั่งลัดครับ',
    ttsScript:
      'ในแผงแชทด้านขวามีปุ่มสำคัญที่คุณต้องแยกให้ออกครับ Planning Mode คือให้เอไอคิดแผนให้เราตรวจก่อนโดยยังไม่แก้ไฟล์ ส่วน Agent Mode คือลงมือสร้างและแก้ไฟล์จริง ด้านข้างเลือกโมเดลได้ฟรีด้วย Gemini 4 Hydrogen และจำสองปุ่มลัดไว้ครับ พิมพ์แอด เพื่อชี้ไฟล์เป้าหมาย พิมพ์สแลช เพื่อเรียกคำสั่งลัดครับ',
    ttsNote: 'พิมพ์ @ ให้เมนูไฟล์เด้งขึ้นจริงบนจอ',
  },
  {
    id: 'tp-06',
    segmentId: 'seg-2',
    shotId: 'shot-06',
    timecode: '04:30–05:30',
    title: '3 Modality: Tab · ⌘+I · Visual Diff HITL',
    cameraCue: 'Type B · โชว์ Antigravity Tab, กด ⌘+I, ชี้ Visual Diff แดง/เขียว + Accept/Run/Reject',
    displayScript:
      'เวลาจะสั่งงานมี 3 ระดับครับ แบบแรก Passive แค่พิมพ์แล้วกด Tab ให้ Antigravity Tab เติมให้ แบบที่สอง Instructive คลุมดำตรงไหนแล้วกด ⌘+I หรือ Ctrl+I เพื่อแก้เฉพาะจุด และแบบที่สามคือคุยใน Sidebar Chat ครับ ทุกครั้งที่ AI เสนอแก้จะมี Visual Diff สีแดงคือลบ สีเขียวคือเพิ่ม คุณคือผู้บริหารที่ตรวจแล้วค่อยกด Accept, Run หรือ Reject ครับ',
    ttsScript:
      'เวลาจะสั่งงานมีสามระดับครับ แบบแรก Passive แค่พิมพ์แล้วกด Tab ให้ Antigravity Tab เติมให้ แบบที่สอง Instructive คลุมดำตรงไหนแล้วกด Command I หรือ Control I เพื่อแก้เฉพาะจุด และแบบที่สามคือคุยใน Sidebar Chat ครับ ทุกครั้งที่เอไอเสนอแก้จะมี Visual Diff สีแดงคือลบ สีเขียวคือเพิ่ม คุณคือผู้บริหารที่ตรวจแล้วค่อยกด Accept, Run หรือ Reject ครับ',
    ttsNote: 'ย้ำว่าเจ้าของธุรกิจคือคนตรวจอนุมัติ ไม่ใช่คนมานั่งพิมพ์โค้ดเอง',
  },
  {
    id: 'tp-07',
    segmentId: 'seg-3',
    shotId: 'shot-07',
    timecode: '05:30–07:00',
    title: 'Prompt 1 (Planning Mode) สร้างรัฐธรรมนูญ AGENTS.md',
    cameraCue: 'Type B · วาง Prompt 1 ใน Planning Mode -> ตรวจแผน -> Accept สร้าง AGENTS.md',
    displayScript:
      'จากประสบการณ์บริหารธุรกิจมากว่า 25 ปีตั้งแต่ปี 2544 กฎเหล็กคือก่อนสร้างงานต้องมีกติกาครับ ผมเลือก Planning Mode แล้ววาง Prompt 1 เพื่อสร้างไฟล์ AGENTS.md ล็อกแบรนด์ เสวิญ และอาจารย์โอ๋ ล็อกให้แอปไม่ต้องลงโปรแกรมเสริม และใส่สูตรกำไรบาทต่อชิ้น 399 บาท กำไรสุทธิ 99 บาทต่อชิ้น เป้า 5,160 บาทต่อวันไว้เป็นกฎหมายกลางครับ',
    ttsScript:
      'จากประสบการณ์บริหารธุรกิจมากว่ายี่สิบห้าปีตั้งแต่ปีสองพันห้าร้อยสี่สิบสี่ กฎเหล็กคือก่อนสร้างงานต้องมีกติกาครับ ผมเลือก Planning Mode แล้ววาง Prompt 1 เพื่อสร้างไฟล์ AGENTS.md ล็อกแบรนด์ เส-วิน และอาจารย์โอ๋ ล็อกให้แอปไม่ต้องลงโปรแกรมเสริม และใส่สูตรกำไรบาทต่อชิ้นสามร้อยเก้าสิบเก้าบาท กำไรสุทธิเก้าสิบเก้าบาทต่อชิ้น เป้าห้าพันหนึ่งร้อยหกสิบบาทต่อวันไว้เป็นกฎหมายกลางครับ',
    ttsNote: 'อ่าน "เสวิญ" เป็น "เส-วิน" และใช้คำว่า "ค่าโฆษณา" ในทุกจุด',
  },
  {
    id: 'tp-08',
    segmentId: 'seg-3',
    shotId: 'shot-08',
    timecode: '07:00–09:00',
    title: 'Prompt 2 (Agent Mode + @AGENTS.md) สร้างแอป 3 ไฟล์',
    cameraCue: 'Type B · สลับ Agent Mode วาง Prompt 2 อ้าง @AGENTS.md -> Visual Diff -> Accept all',
    displayScript:
      'พอได้ AGENTS.md แล้ว ผมสลับสวิตช์เป็น Agent Mode พิมพ์ Prompt 2 พร้อมแท็ก @AGENTS.md ให้ AI สร้างแอป OnePersonCEO Mini Profit & Idea Desk ครบ 3 ไฟล์ คือ index.html, styles.css และ app.js พอ AI ทำเสร็จ เราไล่ดู Visual Diff ว่าอยู่ในโฟลเดอร์เราจริง แล้วกด Accept all ได้เลยครับ',
    ttsScript:
      'พอได้ AGENTS.md แล้ว ผมสลับสวิตช์เป็น Agent Mode พิมพ์ Prompt 2 พร้อมแท็ก @AGENTS.md ให้เอไอสร้างแอป วันเพอร์ซันซีอีโอ มินิ โพรฟิต แอนด์ ไอเดีย เดสก์ ครบสามไฟล์ คือ index.html, styles.css และ app.js พอเอไอทำเสร็จ เราไล่ดู Visual Diff ว่าอยู่ในโฟลเดอร์เราจริง แล้วกด Accept all ได้เลยครับ',
    ttsNote: 'ชี้ 3 ไฟล์ใน Explorer ซ้ายให้เห็นชัด',
  },
  {
    id: 'tp-09',
    segmentId: 'seg-3',
    shotId: 'shot-09',
    timecode: '09:00–10:15',
    title: 'ดับเบิลคลิก index.html ทดสอบใช้งานจริง',
    cameraCue: 'Type A · เปิด index.html ในเบราว์เซอร์ จดไอเดีย P.A.R.A. + ตรวจ 5,160 บ./วัน + Export .md',
    displayScript:
      'ทีนี้ดับเบิลคลิกไฟล์ index.html เปิดในเบราว์เซอร์ได้เลยครับ ไม่ต้องลง Node.js ไม่ต้องตั้งเซิร์ฟเวอร์ ฝั่งซ้ายจดไอเดียเข้า P.A.R.A. เก็บลงเครื่องทันที ฝั่งขวาผ่าตัวเลขบาทต่อชิ้นครบ: ขาย 399 หักต้นทุนส่ง 140 หักค่าใช้จ่ายคงที่ 40 เหลือกำไรก่อนโฆษณา 219 บาท คุมงบโฆษณา 3,600 บาทต่อวัน ได้ลูกค้าใหม่ 30 ชิ้น ซื้อซ้ำฟรี 10 ชิ้น Paid POAS 1.83 เท่า Blended POAS 2.43 เท่า เหลือกำไรสุทธิ 5,160 บาทต่อวัน หรือ 154,800 บาทต่อเดือน แล้วกด Export Daily Brief เป็นไฟล์ Markdown ได้เลยครับ',
    ttsScript:
      'ทีนี้ดับเบิลคลิกไฟล์ index.html เปิดในเบราว์เซอร์ได้เลยครับ ไม่ต้องลง Node.js ไม่ต้องตั้งเซิร์ฟเวอร์ ฝั่งซ้ายจดไอเดียเข้า P.A.R.A. เก็บลงเครื่องทันที ฝั่งขวาผ่าตัวเลขบาทต่อชิ้นครบ: ขาย 399 หักต้นทุนส่ง 140 หักค่าใช้จ่ายคงที่ 40 เหลือกำไรก่อนโฆษณา 219 บาท คุมงบโฆษณา 3,600 บาทต่อวัน ได้ลูกค้าใหม่ 30 ชิ้น ซื้อซ้ำฟรี 10 ชิ้น Paid POAS 1.83 เท่า Blended POAS 2.43 เท่า เหลือกำไรสุทธิ 5,160 บาทต่อวัน หรือ 154,800 บาทต่อเดือน แล้วกด Export Daily Brief เป็นไฟล์ Markdown ได้เลยครับ',
    ttsNote: 'TTS Checklist: ใช้คำว่า "ค่าโฆษณา/งบโฆษณา" ชัดเจนทุกจุด',
  },
  {
    id: 'tp-10',
    segmentId: 'seg-3',
    shotId: 'shot-10',
    timecode: '10:15–11:30',
    title: 'Prompt 3 (⌘+I) อัปเกรด 3 Presets + Red Alert สด',
    cameraCue: 'Type B (⌘+I) + Type A (รีเฟรชแอป กด Preset Red Alert และคัดลอกเข้า LINE)',
    displayScript:
      'อยากเพิ่มฟีเจอร์ไม่ต้องรื้อใหม่ครับ กลับเข้า IDE กด ⌘+I หรือแท็ก @index.html @app.js ส่ง Prompt 3 เพิ่ม 3 ปุ่มจำลองสถานการณ์กับปุ่มคัดลอกสรุปเข้า LINE พอกด Accept แล้วรีเฟรชหน้าเว็บ ลองกดปุ่ม Red Alert ดูครับ ถ้ายอดขายจากโฆษณาตกลงจน ROAS ต่ำกว่า 1.82 เท่า หรือ Paid POAS ต่ำกว่า 1.0 เท่า แบนเนอร์สีแดงจะเตือนขาดทุนแฝงทันที',
    ttsScript:
      'อยากเพิ่มฟีเจอร์ไม่ต้องรื้อใหม่ครับ กลับเข้า IDE กด Command I หรือแท็ก @index.html @app.js ส่ง Prompt 3 เพิ่มสามปุ่มจำลองสถานการณ์กับปุ่มคัดลอกสรุปเข้า LINE พอกด Accept แล้วรีเฟรชหน้าเว็บ ลองกดปุ่ม Red Alert ดูครับ ถ้ายอดขายจากโฆษณาตกลงจน ROAS ต่ำกว่า 1.82 เท่า หรือ Paid POAS ต่ำกว่า 1.0 เท่า แบนเนอร์สีแดงจะเตือนขาดทุนแฝงทันที',
    ttsNote: 'ค้างภาพแบนเนอร์ Red Alert บนหน้าแอปจริง 3 วินาที',
  },
  {
    id: 'tp-11',
    segmentId: 'seg-4',
    shotId: 'shot-11',
    timecode: '11:30–12:50',
    title: 'ฝัง .agents/skills/unit-first-profit/SKILL.md',
    cameraCue: 'Type B · เปิดไฟล์ SKILL.md แล้วลองเปิด New Chat ถามคำถามธุรกิจ',
    displayScript:
      'เคล็ดลับสุดท้ายที่ทำให้เราไม่ต้องสอน AI ซ้ำทุกวันคือโฟลเดอร์ .agents ครับ เพียงวางไฟล์ SKILL.md ไว้ใน .agents/skills/unit-first-profit/ พอเราเปิดแชทใหม่แล้วโยนตัวเลขโฆษณาหรือค่าธรรมเนียมแพลตฟอร์มตลาดกลางเข้าไป AI จะดึงสูตรบาทต่อชิ้นกับกฎการเตือน Red Alert มาตอบให้ทันทีอัตโนมัติครับ',
    ttsScript:
      'เคล็ดลับสุดท้ายที่ทำให้เราไม่ต้องสอนเอไอซ้ำทุกวันคือโฟลเดอร์ dot agents ครับ เพียงวางไฟล์ SKILL.md ไว้ใน .agents/skills/unit-first-profit/ พอเราเปิดแชทใหม่แล้วโยนตัวเลขโฆษณาหรือค่าธรรมเนียมแพลตฟอร์มตลาดกลางเข้าไป เอไอจะดึงสูตรบาทต่อชิ้นกับกฎการเตือน Red Alert มาตอบให้ทันทีอัตโนมัติครับ',
    ttsNote: 'ย้ำคำกลาง "แพลตฟอร์มตลาดกลาง" ตาม Guardrail',
  },
  {
    id: 'tp-12',
    segmentId: 'seg-4',
    shotId: 'shot-12',
    timecode: '12:50–14:00',
    title: 'ปิดท้ายและส่งต่อสู่ /three-brain-academy',
    cameraCue: 'Type A · เปิดหน้า /three-brain-academy ชี้ 13 ภารกิจ และ Mission 1',
    displayScript:
      'ครบ 14 นาทีแล้วครับ จากคนที่เปิดโปรแกรมไม่เป็น วันนี้คุณมีทั้งห้องทำงานที่ปลอดภัย มีแอปธุรกิจใช้เอง และมี SKILL.md ให้ AI จำสูตรกำไรตลอดกาล ดาวน์โหลดชุดไฟล์เริ่มต้นทั้งหมดได้จากหน้าคู่มือนี้ แล้วไปต่อกันที่ 3-Brain OS Interactive Academy ใน /three-brain-academy เพื่อสร้างทีม AI Workforce ครบ 3 สมองครับ พบกันในภารกิจที่ 1 ครับ',
    ttsScript:
      'ครบสิบสี่นาทีแล้วครับ จากคนที่เปิดโปรแกรมไม่เป็น วันนี้คุณมีทั้งห้องทำงานที่ปลอดภัย มีแอปธุรกิจใช้เอง และมี SKILL.md ให้เอไอจำสูตรกำไรตลอดกาล ดาวน์โหลดชุดไฟล์เริ่มต้นทั้งหมดได้จากหน้าคู่มือนี้ แล้วไปต่อกันที่ ทรีเบรนโอเอส อินเทอร์แอกทีฟ อะคาเดมี ในหน้า three-brain-academy เพื่อสร้างทีม AI Workforce ครบสามสมองครับ พบกันในภารกิจที่หนึ่งครับ',
    ttsNote: 'ปิดจบด้วยรอยยิ้ม + Call to Action ไป /three-brain-academy',
  },
]

export const DEFAULT_QUICKSTART_UNIT_INPUT: QuickstartUnitFirstInput = {
  price: 399,
  cogsShipping: 140,
  fixedCost: 40,
  adCap: 120,
  dailyBudget: 3600,
  paidUnits: 30,
  repeatUnits: 10,
}

export const QUICKSTART_UNIT_PRESETS: QuickstartUnitPreset[] = [
  {
    id: 'standard',
    label: '1. มาตรฐาน (Standard · 5,160 บ./วัน)',
    badge: 'กำไรปกติ',
    description: 'ราคาขาย 399 บ. งบ 3,600 บ./วัน ขายใหม่ 30 + ซ้ำฟรี 10 ชิ้น/วัน',
    input: { ...DEFAULT_QUICKSTART_UNIT_INPUT },
  },
  {
    id: 'red-alert',
    label: '2. วันแอดแพง · Red Alert (ขาดทุนแฝง)',
    badge: 'เตือนสีแดง',
    description: 'งบเท่าเดิม 3,600 บ./วัน แต่ออเดอร์ใหม่เหลือ 14 + ซื้อซ้ำฟรี 4 ชิ้น/วัน (ขาดทุนแฝงจากค่าโฆษณา)',
    input: {
      price: 399,
      cogsShipping: 140,
      fixedCost: 40,
      adCap: 120,
      dailyBudget: 3600,
      paidUnits: 14,
      repeatUnits: 4,
    },
  },
  {
    id: 'repeat-boom',
    label: '3. ลูกค้าเก่าซื้อซ้ำปัง (7,350 บ./วัน)',
    badge: 'ขยายกำไรจากฐานเก่า',
    description: 'งบเดิม 3,600 บ./วัน ออเดอร์ใหม่ 30 + ลูกค้าเก่าซื้อซ้ำฟรีเพิ่มเป็น 20 ชิ้น/วัน',
    input: {
      price: 399,
      cogsShipping: 140,
      fixedCost: 40,
      adCap: 120,
      dailyBudget: 3600,
      paidUnits: 30,
      repeatUnits: 20,
    },
  },
]

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

function sanitizeNonNeg(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0
}

/**
 * Pure Unit-First & Daily-Ops calculator aligned 1:1 with demo-apps/antigravity-15min-quickstart/app.js.
 * Benchmark (`399, 140, 40, 120, 3600, 30, 10`) produces:
 * grossProfitPerUnit=219, targetNetProfitPerUnit=99, breakEvenRoas=1.82, targetRoas=3.33,
 * paidPoas=1.83, blendedPoas=2.43, dailyNetProfit=5160, monthlyNetProfit=154800.
 */
export function computeQuickstartUnitFirst(
  input: QuickstartUnitFirstInput
): QuickstartUnitFirstOutput {
  const price = sanitizeNonNeg(input.price)
  const cogsShipping = sanitizeNonNeg(input.cogsShipping)
  const fixedCost = sanitizeNonNeg(input.fixedCost)
  const adCap = sanitizeNonNeg(input.adCap)
  const dailyBudget = sanitizeNonNeg(input.dailyBudget)
  const paidUnits = sanitizeNonNeg(input.paidUnits)
  const repeatUnits = sanitizeNonNeg(input.repeatUnits)

  const grossProfitPerUnit = round2(price - cogsShipping - fixedCost)
  const targetNetProfitPerUnit = round2(grossProfitPerUnit - adCap)
  const breakEvenRoas = grossProfitPerUnit > 0 ? round2(price / grossProfitPerUnit) : 0
  const targetRoas = adCap > 0 ? round2(price / adCap) : 0

  const paidGrossProfit = round2(paidUnits * grossProfitPerUnit)
  const totalGrossProfit = round2((paidUnits + repeatUnits) * grossProfitPerUnit)
  const paidPoas = dailyBudget > 0 ? round2(paidGrossProfit / dailyBudget) : 0
  const blendedPoas = dailyBudget > 0 ? round2(totalGrossProfit / dailyBudget) : 0
  const actualPaidRoas = dailyBudget > 0 ? round2((paidUnits * price) / dailyBudget) : 0

  const dailyNetProfit = Math.round(totalGrossProfit - dailyBudget)
  const monthlyNetProfit = dailyNetProfit * 30

  const isRedAlert =
    grossProfitPerUnit <= 0 ||
    (dailyBudget > 0 && (actualPaidRoas < breakEvenRoas || paidPoas < 1))

  return {
    grossProfitPerUnit,
    targetNetProfitPerUnit,
    breakEvenRoas,
    targetRoas,
    paidGrossProfit,
    totalGrossProfit,
    paidPoas,
    blendedPoas,
    actualPaidRoas,
    dailyNetProfit,
    monthlyNetProfit,
    isRedAlert,
  }
}

export const STARTER_KIT_FILES: QuickstartStarterKitFileMeta[] = [
  {
    key: 'index',
    apiFilename: 'index.html',
    zipPath: 'index.html',
    apiUrl: `${QUICKSTART_DEMO_API_BASE}/index.html`,
    contentType: 'text/html; charset=utf-8',
    title: 'หน้าเว็บแอปหลัก (index.html)',
    description: 'ดับเบิลคลิกเปิดในเบราว์เซอร์ได้ทันทีแบบ Zero-Dependency',
  },
  {
    key: 'styles',
    apiFilename: 'styles.css',
    zipPath: 'styles.css',
    apiUrl: `${QUICKSTART_DEMO_API_BASE}/styles.css`,
    contentType: 'text/css; charset=utf-8',
    title: 'สไตล์หน้าจอ Light-First (styles.css)',
    description: 'ตกแต่ง 2 แผง P.A.R.A. และเครื่องคิดเลข Unit-First พร้อมป้าย Red Alert',
  },
  {
    key: 'app',
    apiFilename: 'app.js',
    zipPath: 'app.js',
    apiUrl: `${QUICKSTART_DEMO_API_BASE}/app.js`,
    contentType: 'application/javascript; charset=utf-8',
    title: 'ตรรกะคำนวณและบันทึกข้อมูล (app.js)',
    description: 'คำนวณกำไรบาทต่อชิ้น, ROAS/POAS, 3 Presets, localStorage และ Export .md',
  },
  {
    key: 'agents',
    apiFilename: 'AGENTS.md',
    zipPath: 'AGENTS.md',
    apiUrl: `${QUICKSTART_DEMO_API_BASE}/AGENTS.md`,
    contentType: 'text/markdown; charset=utf-8',
    title: 'รัฐธรรมนูญโปรเจกต์ (AGENTS.md)',
    description: 'กติกา AAIF 5 หมวด ล็อกแบรนด์ เสวิญ / อาจารย์โอ๋ และตัวเลข Benchmark',
  },
  {
    key: 'prompts',
    apiFilename: 'PROMPTS.md',
    zipPath: 'PROMPTS.md',
    apiUrl: `${QUICKSTART_DEMO_API_BASE}/PROMPTS.md`,
    contentType: 'text/markdown; charset=utf-8',
    title: 'รวม 3 Thai Prompts จริง (PROMPTS.md)',
    description: 'คำสั่งภาษาไทยครบทั้ง Planning Mode, Agent Mode และ Inline Command ⌘+I',
  },
  {
    key: 'skill',
    apiFilename: 'SKILL.md',
    zipPath: '.agents/skills/unit-first-profit/SKILL.md',
    apiUrl: `${QUICKSTART_DEMO_API_BASE}/SKILL.md`,
    contentType: 'text/markdown; charset=utf-8',
    title: 'ทักษะ AI ประจำโฟลเดอร์ (SKILL.md)',
    description: 'เก็บใน .agents/skills/unit-first-profit/ ให้ AI จำสูตรกำไรทุกแชทใหม่',
  },
]

/**
 * Fallback starter-kit builder when a caller builds ZIP/files offline without reading demo-apps/.
 * On the web client, prefer `fetchQuickstartStarterKitEntries()` so `/api/antigravity-quickstart/demo/[filename]`
 * stays the Single Source of Truth from `demo-apps/antigravity-15min-quickstart/`.
 */
export function buildQuickstartStarterKitEntries(): QuickstartStarterKitEntry[] {
  const agentsContent = `# AGENTS.md — OnePersonCEO Mini Profit & Idea Desk

> รัฐธรรมนูญกลางสำหรับ Google Antigravity IDE (มาตรฐาน AAIF)

## 1. Identity & Context
- **แบรนด์ / นามปากกา:** เสวิญ (OnePersonCEO)
- **ผู้สอน:** อาจารย์โอ๋ (ผู้ประกอบการและผู้บริหารธุรกิจกว่า 25 ปี ตั้งแต่ปี 2544 — ห้ามระบุว่าจบสายไอที เคยเป็นโปรแกรมเมอร์ หรือเขียนโค้ดเองทีละบรรทัด)
- **เป้าหมาย:** เว็บแอปธุรกิจ Standalone Zero-Dependency เปิดใช้งานได้ทันทีด้วยไฟล์ 3 ไฟล์ (\`index.html\`, \`styles.css\`, \`app.js\`)

## 2. Guardrails
- ห้ามระบุชื่อจริงผู้ก่อตั้งเด็ดขาด
- ใช้คำกลางว่า **“แพลตฟอร์มตลาดกลาง (Marketplace)”** เมื่อกล่าวถึงค่าธรรมเนียมหรือข้อเสีย
- ใช้คำว่า **“ทีม Digital Marketing”** เป็นชื่อมาตรฐานของโครงสร้างทีมการตลาด
- ห้ามแตะไฟล์นอกโฟลเดอร์โปรเจกต์ปัจจุบัน และห้ามอ่าน/ส่งออกไฟล์ \`.env\` หรือ \`.ssh\`

## 3. Unit-First & Daily-Ops Benchmark
- ราคาขาย 399 บ. = ต้นทุนสินค้า+ส่ง 140 บ. + Fixed Cost เฉลี่ย/ชิ้น 40 บ. + เพดานค่าโฆษณา 120 บ. + **กำไรสุทธิ 99 บ./ชิ้น** (กำไรขั้นต้นก่อนค่าโฆษณา 219 บ./ชิ้น)
- Break-even ROAS = **1.82x** · Target ROAS = **3.33x**
- งบโฆษณา 3,600 บ./วัน -> ลูกค้าใหม่ 30 ชิ้น/วัน + ลูกค้าเก่าซื้อซ้ำฟรี 10 ชิ้น/วัน
- Paid POAS = **1.83x** · Blended POAS = **2.43x**
- กำไรสุทธิรวม = **5,160 บ./วัน** (**154,800 บ./เดือน**)
`

  const skillContent = `---
name: unit-first-profit
description: ใช้เมื่อวิเคราะห์ราคาขาย ต้นทุน กำไรบาทต่อชิ้น งบโฆษณา ROAS, Paid POAS, Blended POAS หรือแผนยอดขายรายวันของ OnePersonCEO
---

# SKILL: Unit-First Profit & Daily-Ops

## 1. กฎผ่าบาทต่อชิ้นก่อนเสมอ
- กำไรขั้นต้นก่อนค่าโฆษณา (GP/ชิ้น) = ราคาขาย - ต้นทุนสินค้า+ส่ง - Fixed Cost เฉลี่ย/ชิ้น
- กำไรสุทธิเป้าหมาย/ชิ้น = GP/ชิ้น - เพดานค่าโฆษณา/ชิ้น
- Break-even ROAS = ราคาขาย / GP/ชิ้น (Benchmark: 399 / 219 = 1.82x)
- Target ROAS = ราคาขาย / เพดานค่าโฆษณา/ชิ้น (Benchmark: 399 / 120 = 3.33x)

## 2. เป้าหน้างานต่อวัน & แยก POAS ป้องกันภาพลวงตา
- Paid POAS = (ออเดอร์ใหม่จากโฆษณา * GP/ชิ้น) / งบโฆษณาต่อวัน (Benchmark: 1.83x)
- Blended POAS = ((ออเดอร์ใหม่ + ซื้อซ้ำฟรี) * GP/ชิ้น) / งบโฆษณาต่อวัน (Benchmark: 2.43x)
- กำไรสุทธิรวม/วัน = ((ออเดอร์ใหม่ + ซื้อซ้ำฟรี) * GP/ชิ้น) - งบโฆษณาต่อวัน (Benchmark: 5,160 บ./วัน = 154,800 บ./เดือน)

## 3. กฎ Red Alert
- แจ้งเตือนทันทีเมื่อ \`actualPaidRoas < breakEvenRoas\` หรือ \`paidPoas < 1.0\` หรือ \`GP/ชิ้น <= 0\`
`

  const promptsContent = `# 3 Thai Prompts — Google Antigravity IDE 15-Minute Quickstart\n\n${QUICKSTART_PROMPTS.map(
    (p) => `## ${p.title}\n- **Mode:** ${p.mode}\n- **Target:** ${p.targetFiles.join(', ')}\n\n\`\`\`text\n${p.promptText}\n\`\`\`\n`
  ).join('\n')}`

  const fallbackHtml = `<!doctype html>
<html lang="th">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>OnePersonCEO Mini Profit &amp; Idea Desk</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <main class="desk">
    <header class="desk-header">
      <h1>OnePersonCEO Mini Profit &amp; Idea Desk</h1>
      <p>โดย เสวิญ · อาจารย์โอ๋ — P.A.R.A. + Unit-First &amp; Daily-Ops</p>
    </header>
    <section class="grid">
      <article class="panel">
        <h2>P.A.R.A. Idea Pad</h2>
        <form id="idea-form">
          <input id="idea-text" type="text" placeholder="จดไอเดียหรือภารกิจ..." required />
          <select id="idea-bucket">
            <option value="00-Inbox">00-Inbox</option>
            <option value="01-Projects">01-Projects</option>
            <option value="02-Areas">02-Areas</option>
            <option value="03-Resources">03-Resources</option>
          </select>
          <button type="submit">บันทึกไอเดีย</button>
        </form>
        <ul id="idea-list"></ul>
      </article>
      <article class="panel">
        <h2>Unit-First &amp; Daily-Ops</h2>
        <div class="presets">
          <button type="button" data-preset="standard">1. มาตรฐาน (5,160 บ./วัน)</button>
          <button type="button" data-preset="red-alert">2. วันแอดแพง · Red Alert</button>
          <button type="button" data-preset="repeat-boom">3. ลูกค้าเก่าซื้อซ้ำปัง (7,350 บ./วัน)</button>
        </div>
        <div id="unit-inputs" class="inputs"></div>
        <div id="red-alert-box" class="alert hidden">RED ALERT: ขาดทุนแฝงจากค่าโฆษณา!</div>
        <div id="unit-results" class="results"></div>
        <button id="export-md" type="button">Export Daily Brief (.md)</button>
      </article>
    </section>
  </main>
  <script src="app.js"></script>
</body>
</html>
`

  const fallbackCss = `body { font-family: system-ui, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 24px; }
.desk { max-width: 1120px; margin: 0 auto; }
.desk-header { margin-bottom: 20px; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px; }
.panel { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; }
.presets { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
.inputs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.alert { background: #fee2e2; color: #991b1b; padding: 10px 12px; border-radius: 8px; font-weight: 600; margin: 12px 0; }
.hidden { display: none; }
button { background: #2563eb; color: #fff; border: 0; border-radius: 8px; padding: 8px 12px; cursor: pointer; }
`

  const fallbackJs = `function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }
function calculateUnitFirstMetrics(input) {
  var price = Math.max(0, Number(input.price) || 0);
  var cogsShipping = Math.max(0, Number(input.cogsShipping) || 0);
  var fixedCost = Math.max(0, Number(input.fixedCost) || 0);
  var adCap = Math.max(0, Number(input.adCap) || 0);
  var dailyBudget = Math.max(0, Number(input.dailyBudget) || 0);
  var paidUnits = Math.max(0, Number(input.paidUnits) || 0);
  var repeatUnits = Math.max(0, Number(input.repeatUnits) || 0);
  var grossProfitPerUnit = round2(price - cogsShipping - fixedCost);
  var targetNetProfitPerUnit = round2(grossProfitPerUnit - adCap);
  var breakEvenRoas = grossProfitPerUnit > 0 ? round2(price / grossProfitPerUnit) : 0;
  var targetRoas = adCap > 0 ? round2(price / adCap) : 0;
  var paidGrossProfit = round2(paidUnits * grossProfitPerUnit);
  var totalGrossProfit = round2((paidUnits + repeatUnits) * grossProfitPerUnit);
  var paidPoas = dailyBudget > 0 ? round2(paidGrossProfit / dailyBudget) : 0;
  var blendedPoas = dailyBudget > 0 ? round2(totalGrossProfit / dailyBudget) : 0;
  var actualPaidRoas = dailyBudget > 0 ? round2((paidUnits * price) / dailyBudget) : 0;
  var dailyNetProfit = Math.round(totalGrossProfit - dailyBudget);
  var monthlyNetProfit = dailyNetProfit * 30;
  var isRedAlert = grossProfitPerUnit <= 0 || (dailyBudget > 0 && (actualPaidRoas < breakEvenRoas || paidPoas < 1));
  return { grossProfitPerUnit: grossProfitPerUnit, targetNetProfitPerUnit: targetNetProfitPerUnit, breakEvenRoas: breakEvenRoas, targetRoas: targetRoas, paidPoas: paidPoas, blendedPoas: blendedPoas, actualPaidRoas: actualPaidRoas, dailyNetProfit: dailyNetProfit, monthlyNetProfit: monthlyNetProfit, isRedAlert: isRedAlert };
}
`

  const contentMap: Record<QuickstartStarterKitFileMeta['key'], string> = {
    index: fallbackHtml,
    styles: fallbackCss,
    app: fallbackJs,
    agents: agentsContent,
    prompts: promptsContent,
    skill: skillContent,
  }

  return STARTER_KIT_FILES.map((meta) => ({
    meta,
    content: contentMap[meta.key],
  }))
}

/**
 * Client-side helper: fetches all 6 Starter Kit files from the Single Source of Truth
 * Route Handler `/api/antigravity-quickstart/demo/[filename]` (falling back to built-in
 * starter entries if any file is unavailable) so JSZip can pack them directly.
 */
export async function fetchQuickstartStarterKitEntries(): Promise<
  QuickstartStarterKitEntry[]
> {
  const fallbacks = buildQuickstartStarterKitEntries()
  const results = await Promise.all(
    fallbacks.map(async (fallback) => {
      try {
        const res = await fetch(fallback.meta.apiUrl, { cache: 'no-store' })
        if (!res.ok) {
          return fallback
        }
        const text = await res.text()
        if (!text.trim()) {
          return fallback
        }
        return { meta: fallback.meta, content: text }
      } catch {
        return fallback
      }
    })
  )
  return results
}
