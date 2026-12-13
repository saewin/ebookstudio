'use client'

import { useId, useMemo, useState } from 'react'
import JSZip from 'jszip'
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileCode2,
  FolderArchive,
  RotateCcw,
} from 'lucide-react'
import {
  DEFAULT_STARTER_KIT_PROFILE,
  buildStarterKitFiles,
  computeProfitLab,
} from '@/lib/threeBrainAcademyData'
import type { ProfitLabInput, StarterKitProfile } from '@/lib/threeBrainAcademyTypes'

interface StarterKitBuilderProps {
  profile: StarterKitProfile
  onChangeProfile: (next: StarterKitProfile) => void
}

const GUARDRAIL_PATTERNS: { pattern: RegExp; warning: string }[] = [
  {
    pattern: /จบสายไอที|เคยเป็นโปรแกรมเมอร์|เขียนโค้ดเองทีละบรรทัด/i,
    warning:
      'ตรวจพบคำต้องห้ามด้านประวัติผู้สอน (ห้ามระบุว่าจบสายไอที / เคยเป็นโปรแกรมเมอร์ / เขียนโค้ดเองทีละบรรทัด)',
  },
  {
    pattern:
      /(shopee|lazada|tiktok\s*shop|ช้อปปี้|ลาซาด้า|ติ๊กต๊อก\s*ช็อป).*(แพง|หักโหด|เอาเปรียบ|ค่าธรรมเนียมสูง|gp\s*โหด)/i,
    warning:
      'ตรวจพบการเอ่ยชื่อ Marketplace คู่กับบริบทเชิงลบเรื่องค่าธรรมเนียม — แนะนำให้เปลี่ยนเป็นคำกลาง “แพลตฟอร์มตลาดกลาง (Marketplace)”',
  },
]

export default function StarterKitBuilder({
  profile,
  onChangeProfile,
}: StarterKitBuilderProps) {
  const brandId = useId()
  const penId = useId()
  const instructorId = useId()
  const modelId = useId()
  const audienceId = useId()
  const forbiddenId = useId()

  const [activeTabIdx, setActiveTabIdx] = useState(0)
  const [copiedPath, setCopiedPath] = useState<string | null>(null)
  const [zipStatus, setZipStatus] = useState<string | null>(null)
  const [downloading, setDownloading] = useState(false)

  const files = useMemo(() => buildStarterKitFiles(profile), [profile])
  const activeFile = files[activeTabIdx] ?? files[0]
  const profit = useMemo(
    () => computeProfitLab(profile.profitBenchmark),
    [profile.profitBenchmark]
  )

  const guardrailWarnings = useMemo(() => {
    const combined = [
      profile.brandName,
      profile.penName,
      profile.instructorName,
      profile.businessModel,
      profile.targetAudience,
    ].join('\n')
    const found: string[] = []
    for (const rule of GUARDRAIL_PATTERNS) {
      if (rule.pattern.test(combined)) {
        found.push(rule.warning)
      }
    }
    return found
  }, [profile])

  function updateProfitField(field: keyof ProfitLabInput, rawValue: string) {
    const num = Number(rawValue)
    onChangeProfile({
      ...profile,
      profitBenchmark: {
        ...profile.profitBenchmark,
        [field]: Number.isFinite(num) ? Math.max(0, num) : 0,
      },
    })
  }

  async function handleCopyFile(path: string, content: string) {
    try {
      await navigator.clipboard.writeText(content)
      setCopiedPath(path)
      setTimeout(() => setCopiedPath((prev) => (prev === path ? null : prev)), 1800)
    } catch {
      setZipStatus('ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาเลือกข้อความแล้วคัดลอกด้วยตนเอง')
    }
  }

  async function handleDownloadZip() {
    setDownloading(true)
    setZipStatus(null)
    try {
      const zip = new JSZip()
      for (const file of files) {
        zip.file(file.path, file.content)
      }
      const blob = await zip.generateAsync({ type: 'blob' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'my-3brain-starter-kit.zip'
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      setZipStatus(
        'ดาวน์โหลด my-3brain-starter-kit.zip สำเร็จ (ครบ 5 ไฟล์พร้อมเปิดใน Google Antigravity IDE)'
      )
    } catch {
      setZipStatus('เกิดข้อผิดพลาดในการสร้างไฟล์ ZIP กรุณาลองใหม่อีกครั้ง')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <section
      id="starter-kit-builder"
      aria-labelledby="starter-kit-heading"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full">
            <FolderArchive className="w-3.5 h-3.5" aria-hidden="true" />
            Personal 3-Brain Starter Kit Generator
          </div>
          <h2
            id="starter-kit-heading"
            className="text-xl font-bold text-slate-900"
          >
            สร้างชุดไฟล์เริ่มต้นสมอง 3 ชั้น (.zip) พร้อมใช้ใน Antigravity IDE
          </h2>
          <p className="text-sm text-slate-600">
            ปรับชื่อแบรนด์ นามปากกา และตัวเลขกำไรต่อชิ้นของคุณ แล้วดูตัวอย่างสด 5 ไฟล์ก่อนดาวน์โหลด
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onChangeProfile({
                ...DEFAULT_STARTER_KIT_PROFILE,
                forbiddenWords: [...DEFAULT_STARTER_KIT_PROFILE.forbiddenWords],
                profitBenchmark: { ...DEFAULT_STARTER_KIT_PROFILE.profitBenchmark },
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            คืนค่ามาตรฐาน
          </button>
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={downloading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-bold shadow-xs cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            {downloading ? 'กำลังแพ็กไฟล์ ZIP...' : 'ดาวน์โหลด my-3brain-starter-kit.zip'}
          </button>
        </div>
      </div>

      {/* Guardrail Warning Banner */}
      <div aria-live="polite">
        {guardrailWarnings.length > 0 && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-600" aria-hidden="true" />
              คำเตือน Guardrail (กรุณาตรวจสอบข้อความก่อนดาวน์โหลด):
            </div>
            <ul className="list-disc list-inside text-xs text-amber-900 space-y-0.5">
              {guardrailWarnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}
        {zipStatus && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
            {zipStatus}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Editable Form */}
        <div className="lg:col-span-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor={brandId}
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                ชื่อแบรนด์ / บริษัท
              </label>
              <input
                id={brandId}
                type="text"
                value={profile.brandName}
                onChange={(e) =>
                  onChangeProfile({ ...profile, brandName: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor={penId}
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                นามปากกา / ผู้แต่ง
              </label>
              <input
                id={penId}
                type="text"
                value={profile.penName}
                onChange={(e) =>
                  onChangeProfile({ ...profile, penName: e.target.value })
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor={instructorId}
              className="block text-xs font-bold text-slate-700 mb-1"
            >
              ชื่อผู้สอน / ประธานบริษัท
            </label>
            <input
              id={instructorId}
              type="text"
              value={profile.instructorName}
              onChange={(e) =>
                onChangeProfile({ ...profile, instructorName: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor={modelId}
              className="block text-xs font-bold text-slate-700 mb-1"
            >
              โมเดลธุรกิจหลัก
            </label>
            <textarea
              id={modelId}
              rows={2}
              value={profile.businessModel}
              onChange={(e) =>
                onChangeProfile({ ...profile, businessModel: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor={audienceId}
              className="block text-xs font-bold text-slate-700 mb-1"
            >
              กลุ่มเป้าหมายหลัก
            </label>
            <textarea
              id={audienceId}
              rows={2}
              value={profile.targetAudience}
              onChange={(e) =>
                onChangeProfile({ ...profile, targetAudience: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor={forbiddenId}
              className="block text-xs font-bold text-slate-700 mb-1"
            >
              รายการต้องห้ามเฉพาะแบรนด์ (บรรทัดละ 1 ข้อ)
            </label>
            <textarea
              id={forbiddenId}
              rows={3}
              value={profile.forbiddenWords.join('\n')}
              onChange={(e) =>
                onChangeProfile({
                  ...profile,
                  forbiddenWords: e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Unit-First Profit Benchmark */}
          <fieldset className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
            <legend className="text-xs font-bold text-slate-800 px-1">
              ตัวเลขกำไรมาตรฐาน (Unit-First Benchmark)
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {(
                [
                  ['sellingPrice', 'ราคาขาย/ชิ้น (บ.)'],
                  ['cogsAndShipping', 'ต้นทุน+ส่ง/ชิ้น'],
                  ['fixedCostPerUnit', 'Fixed Cost/ชิ้น'],
                  ['adCostCapPerUnit', 'เพดานค่าแอด/ชิ้น'],
                  ['dailyAdBudget', 'งบแอด/วัน (บ.)'],
                  ['repeatOrdersPerDay', 'ซื้อซ้ำฟรี/วัน'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    {label}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={profile.profitBenchmark[key]}
                    onChange={(e) => updateProfitField(key, e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ))}
            </div>

            <div className="rounded-lg bg-white border border-slate-200 p-2.5 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-600">กำไรสุทธิต่อชิ้น:</span>
                <span
                  className={`font-bold ${
                    profit.netProfitPerUnit > 0 ? 'text-emerald-700' : 'text-red-600'
                  }`}
                >
                  {profit.netProfitPerUnit.toLocaleString()} บ./ชิ้น
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Paid POAS / Blended POAS:</span>
                <span className="font-bold text-slate-900">
                  {profit.paidPoas}x / {profit.blendedPoas}x
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">กำไรสุทธิรวมต่อเดือน (30 วัน):</span>
                <span className="font-bold text-blue-700">
                  {profit.monthlyNetProfit30d.toLocaleString()} บ./เดือน
                </span>
              </div>
            </div>
          </fieldset>
        </div>

        {/* Right: 5-File Live Preview Tabs */}
        <div className="lg:col-span-7 flex flex-col rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden">
          <div
            role="tablist"
            aria-label="ตัวอย่าง 5 ไฟล์ในชุด Starter Kit"
            className="flex items-center gap-1 overflow-x-auto p-2 bg-slate-100 border-b border-slate-200"
          >
            {files.map((file, idx) => {
              const shortName = file.path.split('/').slice(-2).join('/')
              const selected = idx === activeTabIdx
              return (
                <button
                  key={file.path}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTabIdx(idx)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    selected
                      ? 'bg-white text-blue-700 shadow-xs border border-blue-200'
                      : 'text-slate-600 hover:bg-white/70'
                  }`}
                >
                  <FileCode2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{shortName}</span>
                </button>
              )
            })}
          </div>

          {activeFile && (
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-white border-b border-slate-200">
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    {activeFile.path}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {activeFile.title}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyFile(activeFile.path, activeFile.content)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  {copiedPath === activeFile.path ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      คัดลอกแล้ว
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      คัดลอกไฟล์นี้
                    </>
                  )}
                </button>
              </div>

              <pre className="p-4 text-xs leading-relaxed font-mono text-slate-800 overflow-auto max-h-[460px] whitespace-pre-wrap break-words bg-slate-50">
                {activeFile.content}
              </pre>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
