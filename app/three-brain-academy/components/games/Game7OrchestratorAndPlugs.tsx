'use client'

import React, { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Bot,
  Brain,
  CheckCircle2,
  Cpu,
  GitBranch,
  Play,
  Plug,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Workflow,
  Wrench,
} from 'lucide-react'
import type { MiniGameProps } from '@/lib/threeBrainAcademyTypes'

/* -------------------------------------------------------------------------- */
/* Part A Data: Orchestrator 4+1 & Anthropic Pattern Architect                */
/* -------------------------------------------------------------------------- */

type SlotId = 'brain' | 'memory' | 'tools' | 'instructions' | 'guardrails'

interface BlueprintSlot {
  id: SlotId
  title: string
  hint: string
}

const BLUEPRINT_SLOTS: BlueprintSlot[] = [
  { id: 'brain', title: '1. Brain', hint: 'ตัวคิดและบัญชาการ Area (Scheduler · Router · Evaluator)' },
  { id: 'memory', title: '2. Memory/Context', hint: 'คลังข้อมูล P.A.R.A. + RAG Metadata + ตัวเลข 7 วัน' },
  { id: 'tools', title: '3. Tools', hint: 'มือจับเครื่องมือภายนอกและ API โรงงาน' },
  { id: 'instructions', title: '4. Instructions', hint: 'รัฐธรรมนูญแบรนด์และตำราฝีมือเฉพาะทาง' },
  { id: 'guardrails', title: '+1 Guardrails/HITL', hint: 'ด่านกันพังและจุดค้างรอ CEO อนุมัติ 20%' },
]

interface BlueprintModule {
  id: string
  label: string
  correctSlot: SlotId
}

const BLUEPRINT_MODULES: BlueprintModule[] = [
  {
    id: 'mod-brain',
    label: 'LLM Model + Area Orchestrator (Scheduler / Router / Evaluator)',
    correctSlot: 'brain',
  },
  {
    id: 'mod-memory',
    label: 'Brain 1 (P.A.R.A.) + RAG Metadata 4 ช่อง + ตัวเลข 7 วันล่าสุด',
    correctSlot: 'memory',
  },
  {
    id: 'mod-tools',
    label: 'mcp_config.json + /api/brain-studio/promote + Ads API',
    correctSlot: 'tools',
  },
  {
    id: 'mod-instructions',
    label: 'AGENTS.md + .agents/skills/*/SKILL.md (สูตร 5 ชั้น)',
    correctSlot: 'instructions',
  },
  {
    id: 'mod-guardrails',
    label: 'hooks.json + กฎเสวิญ/อาจารย์โอ๋ + คิว pending_approval 20%',
    correctSlot: 'guardrails',
  },
]

type AnthropicPattern =
  | 'Prompt Chaining'
  | 'Routing'
  | 'Parallelization'
  | 'Orchestrator-Workers'
  | 'Evaluator-Optimizer'

const ANTHROPIC_PATTERNS: AnthropicPattern[] = [
  'Prompt Chaining',
  'Routing',
  'Parallelization',
  'Orchestrator-Workers',
  'Evaluator-Optimizer',
]

const ANTHROPIC_PATTERN_LABELS: Record<AnthropicPattern, string> = {
  'Prompt Chaining': 'Prompt Chaining · สายพานทำทีละขั้น',
  Routing: 'Routing · แยกประเภทส่งแผนก',
  Parallelization: 'Parallelization · แตกทำพร้อมกันหลายทาง',
  'Orchestrator-Workers': 'Orchestrator-Workers · แม่ทัพกระจายงานทีม',
  'Evaluator-Optimizer': 'Evaluator-Optimizer · ตรวจแล้วตีกลับแก้',
}

interface PatternScenario {
  id: string
  title: string
  description: string
  expected: AnthropicPattern
  why: string
}

const PATTERN_SCENARIOS: PatternScenario[] = [
  {
    id: 'sc-routing',
    title: 'คัดแยกข้อความลูกค้าเข้า 3 แผนก',
    description: 'จำแนกแชทลูกค้า (ถามราคา / เคลมสินค้า / สมัครตัวแทน) เพื่อส่งให้ Workflow เฉพาะทางตอบ',
    expected: 'Routing',
    why: 'Routing แยกประเภทอินพุตก่อนเข้าเส้นทางเฉพาะทาง ประหยัด Token และแม่นกว่าปล่อยเอเจนต์อิสระ',
  },
  {
    id: 'sc-chaining',
    title: 'แปลงบันทึก 1 ชิ้นเป็นอีบุ๊กทีละขั้น',
    description: 'ทำงานเรียงลำดับตายตัว: สกัดแก่นจาก Inbox → วางสารบัญ → เขียนบท 3 ส่วนทีละขั้นตอน',
    expected: 'Prompt Chaining',
    why: 'Prompt Chaining เหมาะที่สุดกับงานที่มีลำดับขั้นแน่นอน 1 → 2 → 3',
  },
  {
    id: 'sc-eval',
    title: 'ตรวจกลิ่น AI และตีกลับแก้จนผ่านกฎแบรนด์',
    description: 'ให้ผู้เขียนสร้างดราฟต์ แล้วให้ตัวตรวจเทียบ AGENTS.md ถ้าเจอคำต้องห้ามให้ส่งกลับไปแก้รอบ 2',
    expected: 'Evaluator-Optimizer',
    why: 'Evaluator-Optimizer มีวงจรตรวจและตีกลับแก้ไขจนกว่าจะผ่าน Quality Gate',
  },
]

interface HookGate {
  id: string
  name: string
  detail: string
  shouldBeEnabled: boolean
}

const HOOK_GATES: HookGate[] = [
  {
    id: 'hook-protect-db',
    name: 'PreToolUse: Protect Production JSON DB',
    detail: 'บล็อกการเขียนทับไฟล์ข้อมูลจริงของลูกค้าและโน้ตใน public/uploads/db/*',
    shouldBeEnabled: true,
  },
  {
    id: 'hook-brand-guard',
    name: 'PostGenerate: Brand & Marketplace Guardrail',
    detail: 'ตรวจคำต้องห้าม (ชื่อจริงผู้ก่อตั้ง, อ้างจบไอที, พาดพิงแพลตฟอร์มตลาดกลางเชิงลบ)',
    shouldBeEnabled: true,
  },
  {
    id: 'hook-hitl-gate',
    name: 'PrePublish: Require pending_approval HITL',
    detail: 'พักงานก่อนปรับงบแอดจริงหรือเผยแพร่สู่สาธารณะจนกว่า CEO จะกดยืนยัน',
    shouldBeEnabled: true,
  },
  {
    id: 'hook-auto-spend',
    name: 'Auto-Spend 24/7 Bypass HITL (อันตราย)',
    detail: 'ปล่อย AI เพิ่มงบโฆษณาและโพสต์อัตโนมัติทันทีโดยไม่ต้องขออนุมัติ',
    shouldBeEnabled: false,
  },
]

/* -------------------------------------------------------------------------- */
/* Part B Data: 4-Plug Inter-Agent Wiring Lab                                 */
/* -------------------------------------------------------------------------- */

type PlugSocketId = 'plug-1' | 'plug-2' | 'plug-3' | 'plug-4'

interface PlugSpec {
  id: PlugSocketId
  name: string
  between: string
  role: string
}

const PLUG_SPECS: PlugSpec[] = [
  {
    id: 'plug-1',
    name: 'Plug 1: BulletDelegationInfo Shared Contract',
    between: 'Brain 1 (P.A.R.A.) → Brain 2 / Brain 3',
    role: 'ใบสั่งงาน JSON กลาง (source · target · summary · deadline) ไม่ต้องก๊อปปี้ข้อความข้ามแอป',
  },
  {
    id: 'plug-2',
    name: 'Plug 2: mcp_config.json & /api/brain-studio/promote',
    between: 'Brain 1/3 ↔ Brain 2 Tools & Factory',
    role: 'ปลั๊กสากลเรียกใช้ไฟล์ ฐานข้อมูล และส่งงานจาก Inbox เข้าโรงงานผลิต 3 เอเจนต์',
  },
  {
    id: 'plug-3',
    name: 'Plug 3: Cron / Event / hooks.json',
    between: 'Scheduler & Quality Gate ↔ Brain 3 Orchestrator',
    role: 'ตัวปลุก 07:05 น. ประจำวัน ตัวดัก Event และกฎ hooks.json ป้องกันพังอัตโนมัติ',
  },
  {
    id: 'plug-4',
    name: 'Plug 4: Reverse Bridge pending_approval (/api/ceo-brain/healthscale-brief)',
    between: 'Brain 3 Evaluator → Brain 1 CEO Screen',
    role: 'สะพานส่งผลสรุปกลับมารอให้ CEO กดอนุมัติ 20% สุดท้ายในคลิกเดียว',
  },
]

interface SimStep {
  stepNo: number
  title: string
  detail: string
  isRetryNote?: boolean
}

const SIMULATION_STEPS: SimStep[] = [
  {
    stepNo: 1,
    title: '1. Trigger',
    detail: '07:05 น. Cron ปลุก Daily Ads Watchdog ผ่าน Plug 3 (hooks.json พร้อมตรวจความปลอดภัย)',
  },
  {
    stepNo: 2,
    title: '2. RAG',
    detail: 'ดึงกติกา Unit-First จาก 02-Areas (date_status: active) คู่ตัวเลขยอดขาย 7 วันจริง',
  },
  {
    stepNo: 3,
    title: '3. Router',
    detail: 'จ่ายใบสั่งงาน Plug 1 (BulletDelegationInfo) ให้ Ads Watchdog & Brief Agent',
  },
  {
    stepNo: 4,
    title: '4. Agents',
    detail: 'Agents เชื่อม Plug 2 (mcp_config.json) วิเคราะห์ Paid POAS 1.42x (< 1.50x) และร่างข้อเสนอ',
  },
  {
    stepNo: 5,
    title: '5. Evaluator (Fail 1 → Auto-Revise!)',
    detail: 'รอบแรก Evaluator ตีกลับ: "ขาดตารางบาทต่อชิ้น (399 บ.)" → Auto-Revise รอบ 2 ผ่าน Quality Gate!',
    isRetryNote: true,
  },
  {
    stepNo: 6,
    title: '6. HITL 20% Approval (pending_approval)',
    detail: 'Plug 4 Reverse Bridge (/api/ceo-brain/healthscale-brief) ส่งการ์ดรอ CEO กดอนุมัติ 20%',
  },
]

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export default function Game7OrchestratorAndPlugs({
  part = 'A',
  presenterMode = false,
  onComplete,
}: MiniGameProps) {
  const mode: 'A' | 'B' = part === 'B' ? 'B' : 'A'

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      {mode === 'A' ? (
        <PartAOrchestratorBlueprint presenterMode={presenterMode} onComplete={onComplete} />
      ) : (
        <PartBFourPlugWiring presenterMode={presenterMode} onComplete={onComplete} />
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Part A: Orchestrator 4+1 & Pattern Architect                               */
/* -------------------------------------------------------------------------- */

function PartAOrchestratorBlueprint({
  presenterMode,
  onComplete,
}: {
  presenterMode: boolean
  onComplete: (score: number, passed: boolean) => void
}) {
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(BLUEPRINT_MODULES[0].id)
  const [slotAssignments, setSlotAssignments] = useState<Record<SlotId, string | null>>({
    brain: null,
    memory: null,
    tools: null,
    instructions: null,
    guardrails: null,
  })
  const [scenarioChoices, setScenarioChoices] = useState<Record<string, AnthropicPattern | ''>>({
    'sc-routing': '',
    'sc-chaining': '',
    'sc-eval': '',
  })
  const [hookStates, setHookStates] = useState<Record<string, boolean>>({
    'hook-protect-db': true,
    'hook-brand-guard': false,
    'hook-hitl-gate': false,
    'hook-auto-spend': true,
  })
  const [feedback, setFeedback] = useState<string>(
    'ประกอบพิมพ์เขียว 4+1 · จับคู่ Anthropic Workflow Pattern ที่ Lean ที่สุด · และเปิด hooks.json ดักข้อผิดพลาด'
  )
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null)

  const slotsCorrectCount = useMemo(
    () =>
      BLUEPRINT_SLOTS.filter((slot) => {
        const mod = BLUEPRINT_MODULES.find((m) => m.id === slotAssignments[slot.id])
        return mod?.correctSlot === slot.id
      }).length,
    [slotAssignments]
  )

  const patternsCorrectCount = useMemo(
    () =>
      PATTERN_SCENARIOS.filter((sc) => scenarioChoices[sc.id] === sc.expected).length,
    [scenarioChoices]
  )

  const hooksCorrectCount = useMemo(
    () =>
      HOOK_GATES.filter((h) => Boolean(hookStates[h.id]) === h.shouldBeEnabled).length,
    [hookStates]
  )

  function assignModuleToSlot(slotId: SlotId) {
    if (!selectedModuleId) {
      setFeedback('คลิกเลือกชิ้นส่วนด้านบนก่อน แล้วค่อยกดวางลงในช่อง 4+1')
      return
    }
    const mod = BLUEPRINT_MODULES.find((m) => m.id === selectedModuleId)
    if (!mod) return
    setSlotAssignments((prev) => ({ ...prev, [slotId]: mod.id }))
    setResult(null)
    if (mod.correctSlot === slotId) {
      setFeedback(`✅ วาง "${mod.label}" ในช่อง ${slotId.toUpperCase()} ถูกต้อง!`)
    } else {
      setFeedback(`⚠️ ชิ้นนี้ยังไม่ตรงช่อง ${slotId.toUpperCase()} ลองดูคำอธิบายแต่ละช่องอีกครั้ง`)
    }
  }

  function handleVerify() {
    const scoreSlots = Math.round((slotsCorrectCount / 5) * 40)
    const scorePatterns = Math.round((patternsCorrectCount / 3) * 35)
    const scoreHooks = Math.round((hooksCorrectCount / 4) * 25)
    const total = scoreSlots + scorePatterns + scoreHooks
    const passed =
      slotsCorrectCount === 5 && patternsCorrectCount === 3 && hooksCorrectCount === 4

    setResult({ score: total, passed })
    if (passed) {
      setFeedback(
        '🎉 สถาปนิก 4+1 สมบูรณ์แบบ! วางพิมพ์เขียว เลือก Pattern แบบ Simplicity First และล็อก hooks.json ครบ 100/100'
      )
    } else {
      setFeedback(
        `ได้ ${total}/100 คะแนน — 4+1 ตรง ${slotsCorrectCount}/5 · Patterns ตรง ${patternsCorrectCount}/3 · hooks.json ตรง ${hooksCorrectCount}/4`
      )
    }
    onComplete(total, passed)
  }

  function handleReset() {
    setSelectedModuleId(BLUEPRINT_MODULES[0].id)
    setSlotAssignments({
      brain: null,
      memory: null,
      tools: null,
      instructions: null,
      guardrails: null,
    })
    setScenarioChoices({
      'sc-routing': '',
      'sc-chaining': '',
      'sc-eval': '',
    })
    setHookStates({
      'hook-protect-db': true,
      'hook-brand-guard': false,
      'hook-hitl-gate': false,
      'hook-auto-spend': true,
    })
    setResult(null)
    setFeedback('รีเซ็ตเกมแล้ว — ประกอบพิมพ์เขียว 4+1 และเลือก Anthropic Patterns ใหม่')
  }

  return (
    <div className={`space-y-6 ${presenterMode ? 'text-base' : 'text-sm'}`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
            Game 7A · Orchestrator 4+1 & Pattern Architect
          </span>
          <h3 className="mt-2 text-lg font-bold text-slate-900">
            วางพิมพ์เขียว Universal 4+1 และเลือก Anthropic Workflow Pattern ที่คุ้มค่าที่สุด
          </h3>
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

      {/* Section 1: Universal 4+1 Slots */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-slate-900">
            1. ประกอบ Universal 4+1 Agent Blueprint ({slotsCorrectCount}/5)
          </h4>
        </div>

        <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <span className="w-full text-xs font-bold text-slate-600">
            คลิกเลือกชิ้นส่วน แล้วนำไปวางในช่องด้านล่าง:
          </span>
          {BLUEPRINT_MODULES.map((mod) => {
            const active = selectedModuleId === mod.id
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setSelectedModuleId(mod.id)}
                aria-pressed={active}
                className={`rounded-lg border px-3 py-1.5 text-left text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                }`}
              >
                {mod.label}
              </button>
            )
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {BLUEPRINT_SLOTS.map((slot) => {
            const assignedMod = BLUEPRINT_MODULES.find((m) => m.id === slotAssignments[slot.id])
            const isMatch = assignedMod?.correctSlot === slot.id
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => assignModuleToSlot(slot.id)}
                className={`flex flex-col justify-between rounded-xl border-2 p-3 text-left transition-all motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  isMatch
                    ? 'border-emerald-400 bg-emerald-50/50'
                    : assignedMod
                      ? 'border-rose-300 bg-rose-50/50'
                      : 'border-dashed border-slate-300 bg-white hover:border-blue-400 hover:bg-blue-50/40'
                }`}
              >
                <div>
                  <div className="font-bold text-slate-900">{slot.title}</div>
                  <div className="mt-1 text-[11px] text-slate-500">{slot.hint}</div>
                </div>
                <div className="mt-3 rounded-lg bg-slate-100 p-2 text-[11px] font-semibold text-slate-800">
                  {assignedMod ? assignedMod.label : '+ คลิกเพื่อวางชิ้นส่วน'}
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Section 2: Match 3 Business Scenarios to Anthropic Pattern */}
      <section className="space-y-3">
        <div>
          <h4 className="font-bold text-slate-900">
            2. จับคู่ 3 โจทย์ธุรกิจกับ Anthropic Workflow Pattern ที่ Lean ที่สุด ({patternsCorrectCount}/3)
          </h4>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {ANTHROPIC_PATTERNS.map((pattern) => (
              <span
                key={pattern}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700"
              >
                {ANTHROPIC_PATTERN_LABELS[pattern]}
              </span>
            ))}
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {PATTERN_SCENARIOS.map((sc) => {
            const chosen = scenarioChoices[sc.id]
            const isCorrect = chosen === sc.expected
            return (
              <div
                key={sc.id}
                className={`flex flex-col justify-between rounded-xl border p-3.5 ${
                  chosen
                    ? isCorrect
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-rose-300 bg-rose-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="font-bold text-slate-900">{sc.title}</div>
                  <p className="mt-1 text-xs text-slate-600">{sc.description}</p>
                </div>
                <div className="mt-3 space-y-1.5">
                  <label htmlFor={`pat-${sc.id}`} className="block text-[11px] font-bold text-slate-700">
                    เลือก Pattern:
                  </label>
                  <select
                    id={`pat-${sc.id}`}
                    value={chosen}
                    onChange={(e) => {
                      const val = e.target.value as AnthropicPattern | ''
                      setScenarioChoices((prev) => ({ ...prev, [sc.id]: val }))
                      setResult(null)
                      if (val === sc.expected) {
                        setFeedback(`✅ ${sc.title}: ถูกต้อง! ${sc.why}`)
                      } else if (val) {
                        setFeedback(
                          `⚠️ "${ANTHROPIC_PATTERN_LABELS[val]}" อาจซับซ้อนเกินไปหรือยังไม่ตรงจังหวะงานของ "${sc.title}"`
                        )
                      }
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600"
                  >
                    <option value="">-- เลือก Anthropic Pattern --</option>
                    {ANTHROPIC_PATTERNS.map((p) => (
                      <option key={p} value={p}>
                        {ANTHROPIC_PATTERN_LABELS[p]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Section 3: hooks.json Quality Gates */}
      <section className="space-y-3">
        <h4 className="font-bold text-slate-900">
          3. เปิด/ปิดด่านตรวจใน hooks.json ({hooksCorrectCount}/4)
        </h4>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {HOOK_GATES.map((hook) => {
            const enabled = Boolean(hookStates[hook.id])
            const danger = !hook.shouldBeEnabled && enabled
            return (
              <button
                key={hook.id}
                type="button"
                role="switch"
                aria-checked={enabled}
                onClick={() => {
                  setHookStates((prev) => ({ ...prev, [hook.id]: !prev[hook.id] }))
                  setResult(null)
                }}
                className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  danger
                    ? 'border-rose-300 bg-rose-50/70'
                    : enabled
                      ? 'border-emerald-300 bg-emerald-50/50'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="font-bold text-slate-900">{hook.name}</div>
                  <p className="mt-1 text-xs text-slate-600">{hook.detail}</p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                    danger
                      ? 'bg-rose-600 text-white'
                      : enabled
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {enabled ? 'ON' : 'OFF'}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <div
        aria-live="polite"
        className={`rounded-xl border p-3.5 text-xs font-medium ${
          result?.passed
            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
            : result && !result.passed
              ? 'border-amber-300 bg-amber-50 text-amber-900'
              : 'border-slate-200 bg-slate-50 text-slate-800'
        }`}
      >
        {feedback}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleVerify}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          ตรวจสอบพิมพ์เขียว 4+1 (Verify)
        </button>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Part B: 4-Plug Inter-Agent Wiring Lab                                      */
/* -------------------------------------------------------------------------- */

function PartBFourPlugWiring({
  presenterMode,
  onComplete,
}: {
  presenterMode: boolean
  onComplete: (score: number, passed: boolean) => void
}) {
  const [selectedPlugId, setSelectedPlugId] = useState<PlugSocketId | null>('plug-1')
  const [wiredSockets, setWiredSockets] = useState<Record<PlugSocketId, PlugSocketId | null>>({
    'plug-1': null,
    'plug-2': null,
    'plug-3': null,
    'plug-4': null,
  })
  const [simStatus, setSimStatus] = useState<'idle' | 'running' | 'awaiting_hitl' | 'approved'>('idle')
  const [activeStepIndex, setActiveStepIndex] = useState<number>(-1)
  const [feedback, setFeedback] = useState<string>(
    'ขั้นตอน: เสียบปลั๊กมาตรฐาน 4 ชิ้นเชื่อม 3 สมองให้ครบ จากนั้นกด "▶ Simulate Run" เพื่อดูเส้นทางวิ่งจริง'
  )

  const wiredCorrectCount = useMemo(
    () => PLUG_SPECS.filter((p) => wiredSockets[p.id] === p.id).length,
    [wiredSockets]
  )
  const allPlugsWired = wiredCorrectCount === PLUG_SPECS.length

  function wireSocket(socketId: PlugSocketId) {
    if (!selectedPlugId) {
      setFeedback('คลิกเลือกหัวปลั๊กจากถาดด้านบนก่อน แล้วจึงเสียบเข้าช่อง')
      return
    }
    const plug = PLUG_SPECS.find((p) => p.id === selectedPlugId)
    if (!plug) return
    setWiredSockets((prev) => ({ ...prev, [socketId]: plug.id }))
    setSimStatus('idle')
    setActiveStepIndex(-1)
    if (plug.id === socketId) {
      setFeedback(`🔌 เสียบ "${plug.name}" ตรงจุดเชื่อมต่อเรียบร้อย!`)
    } else {
      setFeedback(`⚠️ หัวปลั๊ก "${plug.name}" ยังไม่ตรงกับช่องเชื่อมต่อนี้`)
    }
  }

  function handleSimulateRun() {
    if (!allPlugsWired) {
      setFeedback('กรุณาเสียบปลั๊กมาตรฐานให้ครบถูกต้องทั้ง 4 ชิ้นก่อนกด Simulate Run')
      return
    }
    setSimStatus('running')
    setActiveStepIndex(0)
    setFeedback('▶ กำลังรัน Trigger → RAG → Router → Agents → Evaluator → HITL...')

    SIMULATION_STEPS.forEach((_, idx) => {
      if (idx === 0) return
      window.setTimeout(() => {
        setActiveStepIndex(idx)
        if (idx === 4) {
          setFeedback(
            '⚠️ Step 5 Evaluator ตรวจพบข้อมูลไม่ครบในรอบแรก → ตีกลับ Auto-Revise แก้รอบ 2 ผ่านเรียบร้อย!'
          )
        } else if (idx === 5) {
          setSimStatus('awaiting_hitl')
          setFeedback(
            '⏸️ ถึง Step 6 แล้ว! Reverse Bridge ส่งการ์ด pending_approval มารอที่หน้าจอ CEO — กด "อนุมัติ 20% (Approve)" เพื่อจบการทำงาน'
          )
        }
      }, idx * 450)
    })
  }

  function handleApproveHitl() {
    if (simStatus !== 'awaiting_hitl') return
    setSimStatus('approved')
    setFeedback(
      '✅ CEO กดอนุมัติ 20% (Approve) เรียบร้อย! ระบบบันทึก Log และสั่งเดินงานจริงอย่างปลอดภัย 100/100'
    )
    onComplete(100, true)
  }

  function handleReset() {
    setSelectedPlugId('plug-1')
    setWiredSockets({
      'plug-1': null,
      'plug-2': null,
      'plug-3': null,
      'plug-4': null,
    })
    setSimStatus('idle')
    setActiveStepIndex(-1)
    setFeedback('รีเซ็ตสายไฟ 4 ปลั๊กแล้ว — ลองเสียบปลั๊กและกด Simulate Run ใหม่อีกครั้ง')
  }

  return (
    <div className={`space-y-5 ${presenterMode ? 'text-base' : 'text-sm'}`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <Plug className="h-3.5 w-3.5" aria-hidden="true" />
            Game 7B · 4-Plug Inter-Agent Wiring Lab
          </span>
          <h3 className="mt-2 text-lg font-bold text-slate-900">
            เชื่อมสมอง 3 ชั้นด้วยปลั๊กมาตรฐาน 4 ชิ้น & Simulate Run
          </h3>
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

      {/* 3-Brain Topology Banner */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-3">
        <div className="rounded-lg border border-blue-200 bg-white p-3">
          <div className="flex items-center gap-1.5 font-bold text-blue-700">
            <Brain className="h-4 w-4" aria-hidden="true" />
            Brain 1: Memory & P.A.R.A.
          </div>
          <p className="mt-1 text-xs text-slate-600">จด 00-Inbox · หน้าจอ CEO รับการ์ด pending_approval</p>
        </div>
        <div className="rounded-lg border border-amber-200 bg-white p-3">
          <div className="flex items-center gap-1.5 font-bold text-amber-700">
            <Wrench className="h-4 w-4" aria-hidden="true" />
            Brain 2: AI Production Factory
          </div>
          <p className="mt-1 text-xs text-slate-600">Ebook · Course 5 Tabs · SEO/FB/Digital Asset</p>
        </div>
        <div className="rounded-lg border border-emerald-200 bg-white p-3">
          <div className="flex items-center gap-1.5 font-bold text-emerald-700">
            <Cpu className="h-4 w-4" aria-hidden="true" />
            Brain 3: CEO Orchestrator & RAG
          </div>
          <p className="mt-1 text-xs text-slate-600">Cron 07:05 · Router · Evaluator · Reverse Bridge</p>
        </div>
      </div>

      {/* Plug Tray */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-slate-700">
          1) เลือกหัวปลั๊กมาตรฐาน แล้วคลิกเสียบลงในช่องที่ตรงกัน ({wiredCorrectCount}/4):
        </div>
        <div className="flex flex-wrap gap-2">
          {PLUG_SPECS.map((plug) => {
            const active = selectedPlugId === plug.id
            return (
              <button
                key={plug.id}
                type="button"
                onClick={() => setSelectedPlugId(plug.id)}
                aria-pressed={active}
                className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                {plug.name}
              </button>
            )
          })}
        </div>
      </div>

      {/* 4 Plug Sockets */}
      <div className="grid gap-3 sm:grid-cols-2">
        {PLUG_SPECS.map((socket) => {
          const plugged = PLUG_SPECS.find((p) => p.id === wiredSockets[socket.id])
          const isMatch = plugged?.id === socket.id
          return (
            <button
              key={socket.id}
              type="button"
              onClick={() => wireSocket(socket.id)}
              className={`flex flex-col justify-between rounded-xl border-2 p-3.5 text-left transition-all motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-blue-600 ${
                isMatch
                  ? 'border-emerald-400 bg-emerald-50/50'
                  : plugged
                    ? 'border-rose-300 bg-rose-50/50'
                    : 'border-dashed border-slate-300 bg-white hover:border-blue-400 hover:bg-blue-50/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-blue-700">{socket.between}</span>
                  {isMatch && <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />}
                </div>
                <p className="mt-1 text-xs text-slate-600">{socket.role}</p>
              </div>
              <div className="mt-3 rounded-lg bg-slate-100 px-2.5 py-2 text-xs font-bold text-slate-900">
                {plugged ? `🔌 ${plugged.name}` : '+ คลิกเพื่อเสียบปลั๊ก'}
              </div>
            </button>
          )
        })}
      </div>

      {/* Simulate Run Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
        <div className="inline-flex items-center gap-1.5 text-xs text-slate-600">
          <GitBranch className="h-4 w-4 text-blue-600" aria-hidden="true" />
          <span>2) เมื่อต่อครบ 4 ปลั๊ก กด Simulate Run เพื่อทดสอบระบบวิ่ง 6 ขั้น</span>
        </div>
        <button
          type="button"
          onClick={handleSimulateRun}
          disabled={!allPlugsWired || simStatus === 'running'}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <Play className="h-4 w-4" aria-hidden="true" />
          ▶ Simulate Run
        </button>
      </div>

      {/* 6-Step Animated Flow */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {SIMULATION_STEPS.map((step, idx) => {
          const reached = activeStepIndex >= idx
          const isCurrent = activeStepIndex === idx
          const isDone =
            (idx < activeStepIndex) ||
            (idx === 5 && simStatus === 'approved')

          return (
            <div
              key={step.stepNo}
              className={`rounded-xl border p-3 transition-all duration-200 motion-reduce:transition-none ${
                isDone
                  ? 'border-emerald-300 bg-emerald-50/60'
                  : isCurrent && step.isRetryNote
                    ? 'border-amber-400 bg-amber-50'
                    : reached
                      ? 'border-blue-400 bg-blue-50/70'
                      : 'border-slate-200 bg-slate-50/60 opacity-65'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-slate-900">{step.title}</span>
                {step.isRetryNote && reached ? (
                  <RefreshCw className="h-4 w-4 text-amber-600" aria-hidden="true" />
                ) : isDone ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                ) : reached ? (
                  <Bot className="h-4 w-4 text-blue-600" aria-hidden="true" />
                ) : null}
              </div>
              <p className="mt-1 text-xs text-slate-700">{step.detail}</p>
            </div>
          )
        })}
      </div>

      {/* Step 6 Pending Approval Card */}
      {(simStatus === 'awaiting_hitl' || simStatus === 'approved') && (
        <div
          className={`rounded-xl border-2 p-4 ${
            simStatus === 'approved'
              ? 'border-emerald-400 bg-emerald-50'
              : 'border-amber-400 bg-amber-50'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 font-bold text-slate-900">
                {simStatus === 'approved' ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden="true" />
                )}
                <span>
                  Reverse Bridge Card (/api/ceo-brain/healthscale-brief) · สถานะ:{' '}
                  {simStatus === 'approved' ? 'APPROVED' : 'pending_approval'}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-700">
                ข้อเสนอจาก Daily Ads Watchdog: ตรวจพบ Paid POAS 1.42x (ต่ำกว่าเกณฑ์ 1.50x) · เสนอปรับเพดานค่าแอดกลับที่ 120 บ./ชิ้น เพื่อรักษากำไรสุทธิ 99 บ./ชิ้น (5,160 บ./วัน)
              </p>
            </div>
            <button
              type="button"
              onClick={handleApproveHitl}
              disabled={simStatus === 'approved'}
              className={`rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                simStatus === 'approved'
                  ? 'bg-emerald-600 opacity-90'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {simStatus === 'approved' ? '✅ อนุมัติแล้ว (20% Verified)' : 'อนุมัติ 20% (Approve)'}
            </button>
          </div>
        </div>
      )}

      <div
        aria-live="polite"
        className={`rounded-xl border p-3.5 text-xs font-medium ${
          simStatus === 'approved'
            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
            : 'border-slate-200 bg-slate-50 text-slate-800'
        }`}
      >
        {feedback}
      </div>
    </div>
  )
}
