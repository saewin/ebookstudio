'use client'

import React, { useMemo, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Bot,
  CheckCircle2,
  Cpu,
  FileText,
  Layers,
  Megaphone,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wrench,
  AlertTriangle,
} from 'lucide-react'
import type { MiniGameProps } from '@/lib/threeBrainAcademyTypes'

/* -------------------------------------------------------------------------- */
/* Part A Data: SKILL.md Recipe Assembler                                     */
/* -------------------------------------------------------------------------- */

interface FrontmatterOption {
  id: string
  label: string
  snippet: string
  tokenDelta: number
  isCorrect: boolean
  reason: string
}

const FRONTMATTER_OPTIONS: FrontmatterOption[] = [
  {
    id: 'bloated-dump',
    label: 'แบบยัดทุกอย่างในคำอธิบายเดียว',
    snippet: `---\nname: all-in-one-writer\ndescription: "อ่านประวัติบริษัท 25 ปี กฎทุกข้อ และตัวอย่าง 20 หน้าตลอดเวลา..."\n---`,
    tokenDelta: 0,
    isCorrect: false,
    reason: 'คำอธิบายยาวและกว้างเกินไป ทำให้ AI โหลดข้อมูลเกินจำเป็นตั้งแต่ยังไม่เริ่มงาน',
  },
  {
    id: 'crisp-progressive',
    label: 'แบบกระชับ Progressive Disclosure (แนะนำ)',
    snippet: `---\nname: brand-content-writer\ndescription: "โหลดเมื่อเขียนบท How-To อีบุ๊ก หรือโพสต์จากโน้ต BrainStudio ตามกฎเสวิญ"\n---`,
    tokenDelta: -1400,
    isCorrect: true,
    reason: 'เปิดเฉพาะป้ายชื่อและเงื่อนไข Trigger (-1,400 tokens) แล้วค่อยเปิดคู่มือเต็มเฉพาะตอนใช้งานจริง',
  },
  {
    id: 'always-load',
    label: 'แบบบังคับ alwaysLoad: true ทุกแชท',
    snippet: `---\nname: global-skill\nalwaysLoad: true\ndescription: "โหลดทับ AGENTS.md ทุกครั้งที่เปิดแชทใหม่"\n---`,
    tokenDelta: 250,
    isCorrect: false,
    reason: 'การตั้ง alwaysLoad ทำให้ไฟล์ SKILL.md กลายเป็นภาระติดตัวทุกแชทเหมือนเปิดตำราอาหารค้างไว้ทั้งวัน',
  },
]

interface PromptLayerBlock {
  id: string
  title: string
  thaiLabel: string
  preview: string
}

const TARGET_LAYER_ORDER = ['role', 'context', 'mission', 'output', 'fallback'] as const

const LAYER_BLOCKS_MAP: Record<string, PromptLayerBlock> = {
  role: {
    id: 'role',
    title: '1. Role',
    thaiLabel: 'บทบาทผู้เชี่ยวชาญ',
    preview: 'นักเขียน How-To แบรนด์ OnePersonCEO (นามปากกา เสวิญ) ที่อธิบายเรื่องธุรกิจ-AI ให้เข้าใจง่าย',
  },
  context: {
    id: 'context',
    title: '2. Context',
    thaiLabel: 'บริบทและกลุ่มผู้อ่าน',
    preview: 'อ้างอิงบันทึก 00-Inbox/01-Projects ของเจ้าของธุรกิจคนเดียว ไม่จบสายไอทีก็ทำตามได้',
  },
  mission: {
    id: 'mission',
    title: '3. Mission & Rules',
    thaiLabel: 'ภารกิจและกฎเหล็ก',
    preview: 'ยึด AGENTS.md: ประสบการณ์บริหาร 25 ปี (CGWay–Ksher), เป็นกลางต่อแพลตฟอร์มตลาดกลาง',
  },
  output: {
    id: 'output',
    title: '4. Output Contract',
    thaiLabel: 'รูปแบบผลลัพธ์กัน JSON พัง',
    preview: 'ใช้ Delimited Format: TITLE: / SUMMARY: / ---CONTENT--- แทน JSON ยาวในภาษาไทย',
  },
  fallback: {
    id: 'fallback',
    title: '5. Fallback',
    thaiLabel: 'ทางหนีทีไล่เมื่อข้อมูลไม่ครบ',
    preview: 'ห้ามเดาตัวเลขเอง! หากขาดต้นทุนหรือเรื่องเล่าจริง ให้แทรก [รอกรอกข้อมูล] แล้วถามกลับ',
  },
}

const INITIAL_SHUFFLED_LAYERS = ['output', 'role', 'fallback', 'context', 'mission']

interface QualityRuleToggle {
  id: string
  label: string
  description: string
  shouldBeOn: boolean
  tokenSave: number
}

const QUALITY_RULES: QualityRuleToggle[] = [
  {
    id: 'no-numbered-h2',
    label: '0 numbered H2s (ห้ามใส่เลขหน้าหัวข้อย่อย)',
    description: 'ไม่ใส่ 1. 2. 3. หน้า <h2> เพื่อให้บทอ่านลื่นไหลแบบหนังสือจริง ไม่ใช่ชีทติวเตอร์',
    shouldBeOn: true,
    tokenSave: 200,
  },
  {
    id: 'three-part-howto',
    label: '3-part How-To (กลไก + วิธีทำ + ตัวอย่างจริง)',
    description: 'ทุกหัวข้อต้องอธิบายกลไก วิธีลงมือทีละขั้น และตัวอย่างจับต้องได้เสมอ',
    shouldBeOn: true,
    tokenSave: 200,
  },
  {
    id: 'unit-first-math',
    label: 'Unit-First math (ผ่าบาทต่อชิ้น + เป้าต่อวัน)',
    description: 'ทุกตัวเลขกำไร/ROAS/POAS ต้องผ่าเป็นบาทต่อชิ้นและยอดต่อวัน ห้ามโยนสูตรลอยๆ',
    shouldBeOn: true,
    tokenSave: 180,
  },
  {
    id: 'dump-full-bio',
    label: 'ยัดประวัติ + บทเก่า 3 หน้าทุกครั้งที่สั่ง (กับดัก)',
    description: 'แนบข้อความดิบทั้งหมดเข้า Prompt ทุกรอบโดยไม่ผ่าน SKILL.md',
    shouldBeOn: false,
    tokenSave: -950,
  },
]

/* -------------------------------------------------------------------------- */
/* Part B Data: 3-Agent Factory                                               */
/* -------------------------------------------------------------------------- */

interface SeedNoteItem {
  id: string
  title: string
  sourceFile: string
  summary: string
  outputs: {
    ebook: string
    course: string
    content: string
  }
}

const SEED_NOTES: SeedNoteItem[] = [
  {
    id: 'seed-unit-first',
    title: 'ผ่ากำไร 399 บ. คู่ Paid POAS ป้องกันขาดทุนแฝง',
    sourceFile: '00-Inbox/2026-unit-first-ads.md',
    summary: '399 = 140 + 40 + 120 + 99 บ./ชิ้น · แยก Paid POAS ออกจาก Blended POAS',
    outputs: {
      ebook: 'บทที่ 6: สมการกำไรบาทต่อชิ้น (กลไก Paid POAS + วิธีคำนวณทีละขั้น + เคส 399 บ.)',
      course: 'Course 5 Tabs: Outline + Slides 3 จังหวะ + Sales Page 399 + Starter Kit + Teaching Cue',
      content: 'SEO "วิธีดู Paid POAS ไม่ให้แอดกินกำไร" + FB Post 300 คำ + ตารางคำนวณ Digital Product + CTA',
    },
  },
  {
    id: 'seed-2080-edge',
    title: 'กฎ 20/80 ล็อกเรื่องเล่าจริงของอาจารย์โอ๋ ก่อนสั่ง AI',
    sourceFile: '00-Inbox/2026-human-edge-20.md',
    summary: 'กัน AI เขียนกลวงด้วยประสบการณ์ 25 ปีตั้งแต่ปี 2544 และคิวตรวจ 20% Human Edge',
    outputs: {
      ebook: 'บทที่ 3: ล็อก 20% Human Edge (ทำไม AI 100% ถึงไร้ชีวิต + เช็กลิสต์เติมเรื่องจริง)',
      course: 'Course 5 Tabs: เวิร์กช็อปแยกงาน 20/80 + สไลด์เปรียบเทียบ + หน้าขาย + Prompt Kit + Debrief',
      content: 'SEO "20% Human Edge สำหรับเจ้าของธุรกิจ" + FB Story + เทมเพลตการ์ดตรวจงาน + กล่อง CTA',
    },
  },
  {
    id: 'seed-cockpit-safety',
    title: 'รั้ว Antigravity ปลอดภัย: Planning Mode & Visual Diff',
    sourceFile: '00-Inbox/2026-cockpit-fence.md',
    summary: 'สั่งงานแบบไม่เขียนทับไฟล์จริงด้วย Workspace Isolation และตรวจ Diff ก่อนกด Accept',
    outputs: {
      ebook: 'บทที่ 1: ห้องนักบินไม่เขียนโค้ด (Planning vs Agent Mode + การอ่าน Visual Diff)',
      course: 'Course 5 Tabs: แผนที่ห้องนักบิน + สไลด์ปุ่ม Accept/Reject + Sales + รั้ว Starter + Lab Cue',
      content: 'SEO "ใช้ AI IDE อย่างปลอดภัยสำหรับผู้บริหาร" + FB Carousel + เช็กลิสต์ 5 จุด + CTA',
    },
  },
]

interface SkillCartridge {
  id: string
  name: string
  filePath: string
  targetBayId: 'ebook' | 'course' | 'content'
  desc: string
}

const SKILL_CARTRIDGES: SkillCartridge[] = [
  {
    id: 'cart-ebook',
    name: 'book-chapter-writer',
    filePath: '.agents/skills/book-chapter-writer/SKILL.md',
    targetBayId: 'ebook',
    desc: 'เขียนบท 3 ส่วน (กลไก+วิธีทำ+ตัวอย่าง) · 0 เลข H2 · เชื่อมโครงสร้าง /structure',
  },
  {
    id: 'cart-course',
    name: 'course-5-tab-architect',
    filePath: '.agents/skills/course-5-tab-architect/SKILL.md',
    targetBayId: 'course',
    desc: 'แตก 1 แกนคิดเป็น Course Studio 5 แท็บครบ (Outline/Slides/Sales/Starter/Teaching)',
  },
  {
    id: 'cart-content',
    name: 'brand-content-writer',
    filePath: '.agents/skills/brand-content-writer/SKILL.md',
    targetBayId: 'content',
    desc: 'ผลิต SEO / FB / Digital Product พร้อมกล่อง CTA โดยคุมกฎแบรนด์ เสวิญ 100%',
  },
]

interface AgentBayMeta {
  id: 'ebook' | 'course' | 'content'
  title: string
  routeLabel: string
  outputBadge: string
}

const AGENT_BAYS: AgentBayMeta[] = [
  {
    id: 'ebook',
    title: 'Ebook Agent',
    routeLabel: 'ปลายทาง: /structure (สารบัญ & ต้นฉบับบท)',
    outputBadge: 'Ebook Asset',
  },
  {
    id: 'course',
    title: 'Course Agent (5 Tabs)',
    routeLabel: 'ปลายทาง: /course-studio (Outline·Slides·Sales·Starter·Teaching)',
    outputBadge: 'Course 5-Tab Bundle',
  },
  {
    id: 'content',
    title: 'Content & Digital Asset Agent',
    routeLabel: 'ปลายทาง: healthscale-seo / fb / digital',
    outputBadge: 'SEO / FB / Digital Product',
  },
]

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export default function Game5SkillAndFactory({
  part = 'A',
  presenterMode = false,
  onComplete,
}: MiniGameProps) {
  const mode: 'A' | 'B' = part === 'B' ? 'B' : 'A'

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      {mode === 'A' ? (
        <PartASkillAssembler presenterMode={presenterMode} onComplete={onComplete} />
      ) : (
        <PartBThreeAgentFactory presenterMode={presenterMode} onComplete={onComplete} />
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Part A Component                                                           */
/* -------------------------------------------------------------------------- */

function PartASkillAssembler({
  presenterMode,
  onComplete,
}: {
  presenterMode: boolean
  onComplete: (score: number, passed: boolean) => void
}) {
  const [selectedFrontmatterId, setSelectedFrontmatterId] = useState<string>('bloated-dump')
  const [layerOrder, setLayerOrder] = useState<string[]>(INITIAL_SHUFFLED_LAYERS)
  const [selectedSwapId, setSelectedSwapId] = useState<string | null>(null)
  const [ruleState, setRuleState] = useState<Record<string, boolean>>({
    'no-numbered-h2': false,
    'three-part-howto': false,
    'unit-first-math': false,
    'dump-full-bio': true,
  })
  const [feedback, setFeedback] = useState<string>(
    'เลือก YAML Frontmatter ที่กระชับ จัดเรียงบล็อกคำสั่ง 5 ชั้น และตั้งค่ากฎคุณภาพเพื่อลด Token จาก 3,200 เหลือ 420'
  )
  const [submittedResult, setSubmittedResult] = useState<{ score: number; passed: boolean } | null>(
    null
  )

  const frontmatter = useMemo(
    () => FRONTMATTER_OPTIONS.find((f) => f.id === selectedFrontmatterId) ?? FRONTMATTER_OPTIONS[0],
    [selectedFrontmatterId]
  )

  const orderCorrectCount = useMemo(
    () => layerOrder.filter((id, idx) => id === TARGET_LAYER_ORDER[idx]).length,
    [layerOrder]
  )
  const isOrderExact = orderCorrectCount === TARGET_LAYER_ORDER.length

  const rulesExact = useMemo(
    () => QUALITY_RULES.every((r) => Boolean(ruleState[r.id]) === r.shouldBeOn),
    [ruleState]
  )

  // Deterministic Progressive Disclosure token meter: 3,200 -> 420 tokens
  const exactTokenCount = useMemo(() => {
    let saved = 0
    if (frontmatter.id === 'crisp-progressive') saved += 1400
    else if (frontmatter.id === 'always-load') saved -= 250

    saved += isOrderExact ? 800 : orderCorrectCount * 100

    if (ruleState['no-numbered-h2']) saved += 180
    if (ruleState['three-part-howto']) saved += 160
    if (ruleState['unit-first-math']) saved += 140
    if (!ruleState['dump-full-bio']) saved += 100

    return Math.max(420, 3200 - saved)
  }, [frontmatter.id, isOrderExact, orderCorrectCount, ruleState])

  const tokenPercent = Math.min(100, Math.round((exactTokenCount / 3200) * 100))
  const isOptimal = frontmatter.isCorrect && isOrderExact && rulesExact && exactTokenCount === 420

  function moveLayer(index: number, direction: -1 | 1) {
    const target = index + direction
    if (target < 0 || target >= layerOrder.length) return
    const next = [...layerOrder]
    ;[next[index], next[target]] = [next[target], next[index]]
    setLayerOrder(next)
    setSubmittedResult(null)
    setFeedback(`ย้าย "${LAYER_BLOCKS_MAP[next[target]].title}" เรียบร้อย — ตรงตำแหน่ง ${next.filter((id, i) => id === TARGET_LAYER_ORDER[i]).length}/5 ชั้น`)
  }

  function handleBlockClickToSwap(id: string) {
    if (!selectedSwapId) {
      setSelectedSwapId(id)
      setFeedback(`เลือก "${LAYER_BLOCKS_MAP[id].title}" แล้ว — กดอีกบล็อกเพื่อสลับตำแหน่ง หรือใช้ปุ่มลูกศรขึ้น/ลง`)
      return
    }
    if (selectedSwapId === id) {
      setSelectedSwapId(null)
      return
    }
    const idxA = layerOrder.indexOf(selectedSwapId)
    const idxB = layerOrder.indexOf(id)
    const next = [...layerOrder]
    ;[next[idxA], next[idxB]] = [next[idxB], next[idxA]]
    setLayerOrder(next)
    setSelectedSwapId(null)
    setSubmittedResult(null)
    setFeedback(`สลับตำแหน่งสำเร็จ — จัดเรียงถูกต้อง ${next.filter((x, i) => x === TARGET_LAYER_ORDER[i]).length}/5 ชั้น`)
  }

  function toggleRule(id: string) {
    setRuleState((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      const rule = QUALITY_RULES.find((r) => r.id === id)
      if (rule) {
        if (!rule.shouldBeOn && next[id]) {
          setFeedback('คำเตือน: การแนบประวัติ 3 หน้าทุกครั้งทำ Token พุ่ง! ควรปิดตัวเลือกนี้แล้วใช้ SKILL.md แทน')
        } else {
          setFeedback(`อัปเดตกฎ "${rule.label}" แล้ว`)
        }
      }
      return next
    })
    setSubmittedResult(null)
  }

  function handleVerify() {
    let score = 0
    if (frontmatter.isCorrect) score += 30
    score += Math.round((orderCorrectCount / 5) * 40)
    const rulesScore = QUALITY_RULES.reduce(
      (acc, r) => acc + (Boolean(ruleState[r.id]) === r.shouldBeOn ? 7.5 : 0),
      0
    )
    score += Math.round(rulesScore)
    const passed = score >= 85 && isOptimal

    setSubmittedResult({ score, passed })
    if (passed) {
      setFeedback('ยอดเยี่ยม! SKILL.md ประกอบสมบูรณ์ เหลือ 420 tokens (Progressive Disclosure) พร้อมใช้งานจริง')
    } else {
      const hints: string[] = []
      if (!frontmatter.isCorrect) hints.push('เลือก YAML Frontmatter แบบ Progressive Disclosure')
      if (!isOrderExact) hints.push('เรียง 5 ชั้นให้ครบ Role -> Context -> Mission & Rules -> Output Contract -> Fallback')
      if (!rulesExact) hints.push('เปิดกฎคุณภาพ 3 ข้อ และปิดกับดักยัดประวัติ 3 หน้า')
      setFeedback(`ได้ ${score}/100 คะแนน — แนะนำแก้ไข: ${hints.join(' · ')}`)
    }
    onComplete(score, passed)
  }

  function handleReset() {
    setSelectedFrontmatterId('bloated-dump')
    setLayerOrder(INITIAL_SHUFFLED_LAYERS)
    setSelectedSwapId(null)
    setRuleState({
      'no-numbered-h2': false,
      'three-part-howto': false,
      'unit-first-math': false,
      'dump-full-bio': true,
    })
    setSubmittedResult(null)
    setFeedback('รีเซ็ตเกมแล้ว — ลองประกอบสูตร SKILL.md เพื่อลด Token จาก 3,200 เหลือ 420 tokens')
  }

  return (
    <div className={`space-y-5 ${presenterMode ? 'text-base' : 'text-sm'}`}>
      {/* Header + Reset */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
            Game 5A · SKILL.md Recipe Assembler
          </span>
          <h3 className="mt-2 text-lg font-bold text-slate-900">
            ประกอบตำราฝีมือ .agents/skills/brand-content-writer/SKILL.md
          </h3>
          <p className="mt-0.5 text-slate-600">
            เปลี่ยน Prompt รวมมิตร 3,200 tokens ให้เหลือ 420 tokens ด้วย Progressive Disclosure และโครงสร้าง 5 ชั้น
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          รีเซ็ตเกม (Reset Demo)
        </button>
      </div>

      {/* Live Token Meter */}
      <div
        className={`rounded-xl border p-4 transition-colors duration-200 motion-reduce:transition-none ${
          isOptimal
            ? 'border-emerald-300 bg-emerald-50/70'
            : exactTokenCount <= 1200
              ? 'border-blue-200 bg-blue-50/60'
              : 'border-amber-200 bg-amber-50/70'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu
              className={`h-5 w-5 ${isOptimal ? 'text-emerald-600' : 'text-blue-600'}`}
              aria-hidden="true"
            />
            <span className="font-bold text-slate-900">Progressive Disclosure Token Meter</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className={`text-2xl font-extrabold tabular-nums ${
                isOptimal ? 'text-emerald-700' : exactTokenCount > 1800 ? 'text-rose-700' : 'text-blue-700'
              }`}
            >
              {exactTokenCount.toLocaleString()} tokens
            </span>
            <span className="text-xs text-slate-500">/ เป้าหมาย 420 tokens (จากเดิม 3,200)</span>
          </div>
        </div>
        <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className={`h-full rounded-full transition-all duration-300 motion-reduce:transition-none ${
              isOptimal ? 'bg-emerald-600' : exactTokenCount > 1800 ? 'bg-rose-500' : 'bg-blue-600'
            }`}
            style={{ width: `${tokenPercent}%` }}
          />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>
            ลดภาระบริบทแล้ว:{' '}
            <strong className="text-slate-900">
              {Math.round(((3200 - exactTokenCount) / 3200) * 100)}%
            </strong>
          </span>
          <span>
            {isOptimal
              ? '✅ เหลือ 420 tokens (โหลดเฉพาะหัวข้อสั้นๆ ก่อนเปิดคู่มือเมื่อต้องใช้จริง)'
              : '⚡ จัดให้ครบทั้ง 3 ส่วนเพื่อลดลงถึง 420 tokens'}
          </span>
        </div>
      </div>

      {/* Step 1: YAML Frontmatter Trigger */}
      <section className="space-y-2.5">
        <h4 className="flex items-center gap-2 font-bold text-slate-900">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs text-white">
            1
          </span>
          เลือก YAML Frontmatter Trigger ให้โหลดเฉพาะตอนเรียกใช้
        </h4>
        <div className="grid gap-3 md:grid-cols-3">
          {FRONTMATTER_OPTIONS.map((opt) => {
            const active = selectedFrontmatterId === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSelectedFrontmatterId(opt.id)
                  setSubmittedResult(null)
                  setFeedback(opt.reason)
                }}
                aria-pressed={active}
                className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-600/20'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">{opt.label}</span>
                  </div>
                  <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900 p-2.5 text-[11px] leading-relaxed text-slate-100">
                    {opt.snippet}
                  </pre>
                </div>
                <p className="mt-2 text-xs text-slate-600">{opt.reason}</p>
              </button>
            )
          })}
        </div>
      </section>

      {/* Step 2: 5-Layer Prompt Ordering */}
      <section className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="flex items-center gap-2 font-bold text-slate-900">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs text-white">
              2
            </span>
            จัดเรียงคำสั่ง 5 ชั้น (Role → Context → Mission & Rules → Output Contract → Fallback)
          </h4>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
            ตรงตำแหน่ง {orderCorrectCount}/5 ชั้น
          </span>
        </div>
        <p className="text-xs text-slate-600">
          กดปุ่มลูกศรขึ้น/ลง (คีย์บอร์ดหรือเมาส์) หรือคลิก 2 บล็อกเพื่อสลับตำแหน่ง
        </p>

        <div className="space-y-2">
          {layerOrder.map((id, idx) => {
            const block = LAYER_BLOCKS_MAP[id]
            const isSlotCorrect = TARGET_LAYER_ORDER[idx] === id
            const isSelected = selectedSwapId === id
            return (
              <div
                key={id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 transition-colors motion-reduce:transition-none ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-600/20'
                    : isSlotCorrect
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-slate-200 bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleBlockClickToSwap(id)}
                  className="flex flex-1 items-start gap-3 text-left focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                      isSlotCorrect
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{block.title}</span>
                      <span className="text-xs font-medium text-slate-500">({block.thaiLabel})</span>
                      {isSlotCorrect && (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          ตรงชั้นที่ {idx + 1}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">{block.preview}</p>
                  </div>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveLayer(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`ย้าย ${block.title} ขึ้น`}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveLayer(idx, 1)}
                    disabled={idx === layerOrder.length - 1}
                    aria-label={`ย้าย ${block.title} ลง`}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-600"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Step 3: Quality Rules */}
      <section className="space-y-2.5">
        <h4 className="flex items-center gap-2 font-bold text-slate-900">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs text-white">
            3
          </span>
          เปิด/ปิดกฎคุณภาพและกันกลิ่น AI
        </h4>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {QUALITY_RULES.map((rule) => {
            const isOn = Boolean(ruleState[rule.id])
            const isTrapActive = !rule.shouldBeOn && isOn
            return (
              <button
                key={rule.id}
                type="button"
                role="switch"
                aria-checked={isOn}
                onClick={() => toggleRule(rule.id)}
                className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-all motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  isTrapActive
                    ? 'border-rose-300 bg-rose-50/70'
                    : isOn
                      ? 'border-emerald-300 bg-emerald-50/60'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="font-semibold text-slate-900">{rule.label}</div>
                  <p className="mt-1 text-xs text-slate-600">{rule.description}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                    isTrapActive
                      ? 'bg-rose-600 text-white'
                      : isOn
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {isOn ? 'ON' : 'OFF'}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Live Feedback & Action */}
      <div
        aria-live="polite"
        className={`rounded-xl border p-3.5 text-xs font-medium ${
          submittedResult?.passed
            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
            : submittedResult && !submittedResult.passed
              ? 'border-amber-300 bg-amber-50 text-amber-900'
              : 'border-slate-200 bg-slate-50 text-slate-700'
        }`}
      >
        {feedback}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-500">
          กติกาผ่าน: Frontmatter กระชับ + เรียงครบ 5 ชั้น + เปิดกฎ 3 ข้อ + เหลือ 420 tokens
        </div>
        <button
          type="button"
          onClick={handleVerify}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          ตรวจสอบสูตร SKILL.md (Verify)
        </button>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Part B Component: 3-Agent Factory                                          */
/* -------------------------------------------------------------------------- */

function PartBThreeAgentFactory({
  presenterMode,
  onComplete,
}: {
  presenterMode: boolean
  onComplete: (score: number, passed: boolean) => void
}) {
  const [selectedSeedId, setSelectedSeedId] = useState<string>(SEED_NOTES[0].id)
  const [selectedCartridgeId, setSelectedCartridgeId] = useState<string | null>(SKILL_CARTRIDGES[0].id)
  const [bayAssignments, setBayAssignments] = useState<Record<'ebook' | 'course' | 'content', string | null>>({
    ebook: null,
    course: null,
    content: null,
  })
  const [launchStage, setLaunchStage] = useState<'idle' | 'running' | 'ready_hitl' | 'approved'>('idle')
  const [laneProgress, setLaneProgress] = useState<number>(0)
  const [approvedLanes, setApprovedLanes] = useState<Record<'ebook' | 'course' | 'content', boolean>>({
    ebook: false,
    course: false,
    content: false,
  })
  const [feedback, setFeedback] = useState<string>(
    'ขั้นตอน: (1) เลือกบันทึกต้นทางจาก 00-Inbox (2) เสียบตลับ SKILL.md ให้ครบ 3 ช่อง (3) กด Launch เดินสายพานผลิต!'
  )

  const selectedSeed = useMemo(
    () => SEED_NOTES.find((s) => s.id === selectedSeedId) ?? SEED_NOTES[0],
    [selectedSeedId]
  )

  const allBaysCorrect = useMemo(
    () =>
      AGENT_BAYS.every((bay) => {
        const assigned = bayAssignments[bay.id]
        const cart = SKILL_CARTRIDGES.find((c) => c.id === assigned)
        return cart?.targetBayId === bay.id
      }),
    [bayAssignments]
  )

  function handleAssignBay(bayId: 'ebook' | 'course' | 'content') {
    if (!selectedCartridgeId) {
      setFeedback('กรุณาคลิกเลือกตลับ SKILL.md ด้านบนก่อน แล้วค่อยกดเสียบเข้าช่อง Agent')
      return
    }
    const cart = SKILL_CARTRIDGES.find((c) => c.id === selectedCartridgeId)
    if (!cart) return
    setBayAssignments((prev) => ({ ...prev, [bayId]: cart.id }))
    setLaunchStage('idle')
    setLaneProgress(0)
    if (cart.targetBayId === bayId) {
      setFeedback(`เสียบตลับ "${cart.name}" ลงช่อง ${bayId.toUpperCase()} ถูกต้อง!`)
    } else {
      setFeedback(
        `คำเตือน: "${cart.name}" ออกแบบมาสำหรับ ${cart.targetBayId.toUpperCase()} Agent ลองเปลี่ยนให้ตรงแผนก`
      )
    }
  }

  function handleLaunchFactory() {
    if (!allBaysCorrect) {
      setFeedback('กรุณาเสียบตลับ SKILL.md ให้ตรงทั้ง 3 ช่อง Agent ก่อนเปิดสายพานผลิต')
      return
    }
    setLaunchStage('running')
    setLaneProgress(25)
    setFeedback('กำลังโหลด AGENTS.md + ตลับ SKILL.md ทั้ง 3 ช่อง...')

    window.setTimeout(() => {
      setLaneProgress(65)
      setFeedback('สายพานกำลังปั้นร่าง 80%: Ebook · Course 5 Tabs · SEO/FB/Digital Product...')
    }, 350)

    window.setTimeout(() => {
      setLaneProgress(100)
      setLaunchStage('ready_hitl')
      setFeedback(
        'ผลิต 3 สินทรัพย์เสร็จแล้ว! เหลือขั้นตอนสุดท้าย: ตรวจเติม 20% Human Edge และกดอนุมัติครบทั้ง 3 ช่อง'
      )
    }, 750)
  }

  function toggleApproveLane(bayId: 'ebook' | 'course' | 'content') {
    if (launchStage !== 'ready_hitl' && launchStage !== 'approved') return
    setApprovedLanes((prev) => {
      const next = { ...prev, [bayId]: !prev[bayId] }
      const count = Object.values(next).filter(Boolean).length
      if (count === 3) {
        setLaunchStage('approved')
        setFeedback('เยี่ยมมาก! 1 บันทึกแตกเป็น 3 สินทรัพย์ทำเงินและผ่านด่าน 20% Human Edge เรียบร้อย')
        onComplete(100, true)
      } else {
        setFeedback(`อนุมัติ 20% Human Edge แล้ว ${count}/3 ชิ้น — เหลืออีก ${3 - count} ชิ้น`)
      }
      return next
    })
  }

  function handleReset() {
    setSelectedSeedId(SEED_NOTES[0].id)
    setSelectedCartridgeId(SKILL_CARTRIDGES[0].id)
    setBayAssignments({ ebook: null, course: null, content: null })
    setLaunchStage('idle')
    setLaneProgress(0)
    setApprovedLanes({ ebook: false, course: false, content: false })
    setFeedback('รีเซ็ตสายพาน 3 เอเจนต์แล้ว — เลือกบันทึกและเสียบตลับ SKILL.md ใหม่อีกครั้ง')
  }

  return (
    <div className={`space-y-5 ${presenterMode ? 'text-base' : 'text-sm'}`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Game 5B · 3-Agent Factory
          </span>
          <h3 className="mt-2 text-lg font-bold text-slate-900">
            โรงงานสมองที่ 2: 1 บันทึก → 3 เอเจนต์ผลิตสินทรัพย์ทำเงิน
          </h3>
          <p className="mt-0.5 text-slate-600">
            เลือกบันทึกจาก 00-Inbox เสียบตลับ SKILL.md เข้า 3 ช่อง แล้วกด Launch เพื่อเดินสายพานพร้อมกัน
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          รีเซ็ตเกม (Reset Demo)
        </button>
      </div>

      {/* Step 1: Seed Note */}
      <section className="space-y-2.5">
        <h4 className="flex items-center gap-2 font-bold text-slate-900">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs text-white">
            1
          </span>
          เลือก Seed Note ต้นทางจากสมองที่ 1 (00-Inbox)
        </h4>
        <div className="grid gap-3 md:grid-cols-3">
          {SEED_NOTES.map((seed) => {
            const active = selectedSeedId === seed.id
            return (
              <button
                key={seed.id}
                type="button"
                onClick={() => {
                  setSelectedSeedId(seed.id)
                  setLaunchStage('idle')
                  setLaneProgress(0)
                  setApprovedLanes({ ebook: false, course: false, content: false })
                }}
                aria-pressed={active}
                className={`rounded-xl border p-3.5 text-left transition-all motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="text-[11px] font-mono text-slate-500">{seed.sourceFile}</div>
                <div className="mt-1 font-bold text-slate-900">{seed.title}</div>
                <p className="mt-1 text-xs text-slate-600">{seed.summary}</p>
              </button>
            )
          })}
        </div>
      </section>

      {/* Step 2: Skill Cartridges + 3 Agent Bays */}
      <section className="space-y-3">
        <h4 className="flex items-center gap-2 font-bold text-slate-900">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs text-white">
            2
          </span>
          เลือกตลับ SKILL.md แล้วคลิกช่อง Agent เพื่อติดตั้ง
        </h4>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <span className="text-xs font-bold text-slate-700">ถาดตลับ SKILL.md:</span>
          {SKILL_CARTRIDGES.map((cart) => {
            const active = selectedCartridgeId === cart.id
            return (
              <button
                key={cart.id}
                type="button"
                onClick={() => setSelectedCartridgeId(cart.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                }`}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                {cart.name}
              </button>
            )
          })}
        </div>

        {/* 3 Agent Bays */}
        <div className="grid gap-3 md:grid-cols-3">
          {AGENT_BAYS.map((bay) => {
            const assignedId = bayAssignments[bay.id]
            const assignedCart = SKILL_CARTRIDGES.find((c) => c.id === assignedId)
            const isMatch = assignedCart?.targetBayId === bay.id
            const isWrong = Boolean(assignedCart) && !isMatch
            const Icon =
              bay.id === 'ebook' ? BookOpen : bay.id === 'course' ? Layers : Megaphone

            const laneOutput =
              bay.id === 'ebook'
                ? selectedSeed.outputs.ebook
                : bay.id === 'course'
                  ? selectedSeed.outputs.course
                  : selectedSeed.outputs.content

            return (
              <div
                key={bay.id}
                className={`flex flex-col justify-between rounded-xl border p-4 transition-all motion-reduce:transition-none ${
                  isMatch
                    ? 'border-emerald-300 bg-emerald-50/40'
                    : isWrong
                      ? 'border-rose-300 bg-rose-50/50'
                      : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-bold text-slate-900">
                      <Icon className="h-4 w-4 text-blue-600" aria-hidden="true" />
                      {bay.title}
                    </span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      {bay.outputBadge}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">{bay.routeLabel}</div>

                  <button
                    type="button"
                    onClick={() => handleAssignBay(bay.id)}
                    className={`mt-3 w-full rounded-lg border-2 border-dashed p-2.5 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                      isMatch
                        ? 'border-emerald-400 bg-white text-emerald-900'
                        : isWrong
                          ? 'border-rose-400 bg-white text-rose-900'
                          : 'border-slate-300 bg-slate-50 text-slate-600 hover:border-blue-400 hover:bg-blue-50/50'
                    }`}
                  >
                    {assignedCart ? (
                      <div>
                        <div className="flex items-center justify-between gap-1 font-bold">
                          <span>📦 {assignedCart.name}</span>
                          {isWrong && <AlertTriangle className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />}
                        </div>
                        <div className="mt-0.5 text-[11px] opacity-80">{assignedCart.desc}</div>
                      </div>
                    ) : (
                      <span>+ คลิกเพื่อเสียบตลับที่เลือกเข้าช่องนี้</span>
                    )}
                  </button>
                </div>

                {/* Production Lane Bar + Output */}
                <div className="mt-3 border-t border-slate-200/80 pt-3">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                    <span>สายพานผลิต</span>
                    <span>{laneProgress}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full transition-all duration-300 motion-reduce:transition-none ${
                        laneProgress === 100 ? 'bg-emerald-600' : 'bg-blue-600'
                      }`}
                      style={{ width: `${laneProgress}%` }}
                    />
                  </div>

                  {(launchStage === 'ready_hitl' || launchStage === 'approved') && (
                    <div className="mt-3 space-y-2 rounded-lg border border-slate-200 bg-white p-2.5">
                      <div className="text-xs font-semibold text-slate-900">{laneOutput}</div>
                      <button
                        type="button"
                        onClick={() => toggleApproveLane(bay.id)}
                        aria-pressed={approvedLanes[bay.id]}
                        className={`w-full rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                          approvedLanes[bay.id]
                            ? 'bg-emerald-600 text-white'
                            : 'border border-blue-600 bg-blue-50 text-blue-700 hover:bg-blue-100'
                        }`}
                      >
                        {approvedLanes[bay.id]
                          ? '✅ เติม 20% Human Edge & อนุมัติแล้ว'
                          : '✍️ เติมเรื่องเล่า 20% & กดอนุมัติ'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Launch Bar + Live Feedback */}
      <div
        aria-live="polite"
        className={`rounded-xl border p-3.5 text-xs font-medium ${
          launchStage === 'approved'
            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
            : 'border-slate-200 bg-slate-50 text-slate-800'
        }`}
      >
        {feedback}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1.5 text-xs text-slate-600">
          <Bot className="h-4 w-4 text-blue-600" aria-hidden="true" />
          <span>กฎแบรนด์ AGENTS.md: เสวิญ · อาจารย์โอ๋ · 25 ปี · เป็นกลางต่อแพลตฟอร์มตลาดกลาง ทำงานอัตโนมัติ</span>
        </div>
        <button
          type="button"
          onClick={handleLaunchFactory}
          disabled={launchStage === 'running'}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          {launchStage === 'running' ? (
            <Sparkles className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
          Launch 3-Agent Factory
        </button>
      </div>
    </div>
  )
}
