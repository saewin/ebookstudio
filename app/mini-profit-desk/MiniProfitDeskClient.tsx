'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Calculator,
  ExternalLink,
  Gamepad2,
  Rocket,
  Video,
} from 'lucide-react'
import { QUICKSTART_DEMO_API_BASE } from '@/lib/antigravityQuickstartData'

type PresetKey = 'standard' | 'red-alert' | 'repeat-boom'

const PRESET_OPTIONS: {
  key: PresetKey
  label: string
  hint: string
  tone: 'blue' | 'red' | 'emerald'
}[] = [
  {
    key: 'standard',
    label: '1. มาตรฐาน (5,160 บ./วัน)',
    hint: 'ราคา 399 = ต้นทุน 140 + Fixed 40 + เพดานแอด 120 + กำไร 99 บ./ชิ้น | ใหม่ 30 + ซ้ำ 10 ชิ้น/วัน',
    tone: 'blue',
  },
  {
    key: 'red-alert',
    label: '2. วันแอดแพง · Red Alert',
    hint: 'งบ 3,600 บ./วัน ออเดอร์ใหม่เหลือ 14 + ซ้ำ 4 ชิ้น/วัน — ตรวจจับขาดทุนแฝงจากค่าโฆษณา',
    tone: 'red',
  },
  {
    key: 'repeat-boom',
    label: '3. ลูกค้าเก่าซื้อซ้ำปัง (7,350 บ./วัน)',
    hint: 'งบเดิม 3,600 บ./วัน ออเดอร์ใหม่ 30 + ลูกค้าเก่าซื้อซ้ำฟรี 20 ชิ้น/วัน',
    tone: 'emerald',
  },
]

export default function MiniProfitDeskClient() {
  const [preset, setPreset] = useState<PresetKey>('standard')
  const demoSrc = `${QUICKSTART_DEMO_API_BASE}/index.html?preset=${preset}`
  const activeOption = PRESET_OPTIONS.find((item) => item.key === preset) ?? PRESET_OPTIONS[0]

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              <Calculator size={14} />
              OnePersonCEO Live Demo App · เสวิญ · อาจารย์โอ๋
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              OnePersonCEO Mini Profit &amp; Idea Desk
            </h1>
            <p className="text-sm text-slate-600">
              แอปตัวอย่างจริงจากคู่มือ Antigravity 15 นาที — จดไอเดียเข้า P.A.R.A. พร้อมคำนวณกำไร Unit-First &amp; Daily-Ops และตรวจจับ Red Alert
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              href="/antigravity-quickstart"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-blue-700 transition-colors"
            >
              <Rocket size={15} />
              คู่มือ Antigravity 15 นาที
            </Link>
            <Link
              href="/antigravity-quickstart?mode=studio"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors"
            >
              <Video size={15} />
              โหมดสตูดิโออาจารย์โอ๋
            </Link>
            <Link
              href="/three-brain-academy"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-blue-700 transition-colors"
            >
              <Gamepad2 size={15} />
              3-Brain Academy
            </Link>
            <a
              href={demoSrc}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-xs"
            >
              <ExternalLink size={15} />
              เปิดแท็บใหม่เต็มจอ
            </a>
          </div>
        </div>

        {/* Live Preset Switcher */}
        <div className="pt-3 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {PRESET_OPTIONS.map((item) => {
              const isActive = item.key === preset
              const activeClass =
                item.tone === 'red'
                  ? 'bg-red-600 text-white border-red-600 shadow-xs'
                  : item.tone === 'emerald'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                    : 'bg-blue-600 text-white border-blue-600 shadow-xs'

              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setPreset(item.key)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                    isActive
                      ? activeClass
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>
          <p className="text-xs text-slate-600">{activeOption.hint}</p>
        </div>
      </div>

      {/* Embedded Live Demo */}
      <iframe
        key={preset}
        title="OnePersonCEO Mini Profit & Idea Desk"
        src={demoSrc}
        className="w-full min-h-[820px] h-[calc(100vh-220px)] rounded-xl border border-slate-200 bg-white shadow-xs"
      />
    </div>
  )
}
