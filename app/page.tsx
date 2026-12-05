import Link from 'next/link'
import { Plus, BookOpen, Clock, TrendingUp, ArrowRight } from 'lucide-react'
import { getProjects } from '@/lib/notion'
import { DashboardProjectsTable } from './DashboardProjectsTable'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const projects = await getProjects()

  // Calculate some basic stats
  const activeProjectsCount = projects.filter(p => p.status !== 'Done' && p.status !== 'เสร็จสิ้น').length

  const serializedProjects = projects.map((project) => ({
    id: project.id,
    title: project.title,
    status: project.status,
    formattedDate: new Date(project.lastEditedTime).toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
  }))

  return (
    <div className="space-y-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-border">
        <div>
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">ภาพรวม (Overview)</h1>
          <p className="text-slate-500 mt-1 text-sm">ยินดีต้อนรับกลับครับ นี่คือไฮไลท์สตูดิโอของคุณวันนี้</p>
        </div>
        <Link href="/briefing">
          <button className="bg-primary text-primary-foreground hover:opacity-90 px-5 py-2.5 rounded-md flex items-center gap-2 text-sm font-medium transition-all shadow-sm shadow-blue-200">
            <Plus size={16} />
            สร้างโปรเจกต์ใหม่
          </button>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="โปรเจกต์ทั้งหมด"
          value={projects.length.toString()}
          icon={BookOpen}
          trend={`กำลังดำเนินการ ${activeProjectsCount}`}
          trendUp={true}
        />
        <StatCard
          title="โปรเจกต์ใหม่ (เดือนนี้)"
          value="1"
          icon={Clock}
          trend="+1 สัปดาห์นี้"
          trendUp={true}
        />
        <StatCard
          title="อัตราความสำเร็จ"
          value="100%"
          icon={TrendingUp}
          trend="เป็นไปตามแผน"
          trendUp={true}
        />
      </div>

      {/* Financial Tools Suite Banner */}
      <div className="rounded-xl border border-blue-200 bg-white p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            ✨ 4-in-1 Institutional Financial Tools
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            ชุดเครื่องมือวางแผนการเงิน & จำลองพอร์ตระดับสถาบัน (Monte Carlo & Payoff Lab)
          </h2>
          <p className="text-sm text-slate-600">
            ประกอบด้วย 1) Retire Rich Planner · 2) Institutional Portfolio Simulator (Global Waterfall) · 3) Structured Note Simulator (12 รูปแบบ) · 4) Quant Dashboard
          </p>
        </div>
        <Link href="/financial-tools" className="shrink-0">
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center gap-2 shadow-xs cursor-pointer">
            เปิดใช้งาน Financial Tools <ArrowRight size={16} />
          </button>
        </Link>
      </div>

      {/* All Projects with Search, Pagination & Show-All */}
      <DashboardProjectsTable projects={serializedProjects} />
    </div>
  )
}

function StatCard({ title, value, icon: Icon, trend, trendUp }: any) {
  return (
    <div className="p-6 rounded-lg border border-border bg-white hover:border-blue-200 hover:shadow-sm transition-all duration-200">
      <div className="flex items-start justify-between mb-4">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <Icon size={18} className="text-blue-500" />
      </div>
      <div>
        <h3 className="text-3xl font-semibold text-foreground tracking-tight">{value}</h3>
        <p className={`text-xs mt-2 ${trendUp ? 'text-emerald-600' : 'text-red-600'}`}>
          {trend}
        </p>
      </div>
    </div>
  )
}
