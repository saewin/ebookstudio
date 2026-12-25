'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  FileText,
  ListOrdered,
  PenTool,
  Image as ImageIcon,
  Settings,
  BookUp,
  GraduationCap,
  Landmark,
  Presentation,
  Brain,
  BookMarked,
  Network,
  Gamepad2,
  Rocket,
  Calculator,
  Clapperboard,
  Gift,
  Radio,
  type LucideIcon,
} from 'lucide-react'

const productionLinks: { href: string; icon: LucideIcon; label: string; badge?: string }[] = [
  { href: '/', icon: LayoutDashboard, label: 'แดชบอร์ด' },
  { href: '/ceo-brain', icon: BookMarked, label: 'CeoBrain', badge: 'OS' },
  { href: '/brain-studio', icon: Brain, label: 'BrainStudio', badge: 'AI' },
  { href: '/radar', icon: Radio, label: 'OnePersonCEO Radar', badge: '6 ชม.' },
  { href: '/briefing', icon: FileText, label: 'ห้องบรีฟงาน' },
  { href: '/structure', icon: ListOrdered, label: 'กระดานโครงสร้าง' },
  { href: '/writing', icon: PenTool, label: 'โต๊ะเขียนงาน' },
  { href: '/diagram-studio', icon: Network, label: 'สร้าง Diagram', badge: 'NEW' },
  { href: '/video-studio', icon: Clapperboard, label: 'AI Video Studio 9:16', badge: 'HYBRID' },
  { href: '/gallery', icon: ImageIcon, label: 'แกลเลอรี่ภาพ' },
  { href: '/export', icon: BookUp, label: 'โรงงานประกอบเล่ม' },
  { href: '/course-studio', icon: Presentation, label: 'สร้างคอร์ส', badge: 'PRO' },
  { href: '/course-builder', icon: GraduationCap, label: 'สร้างบทเรียน' },
]

const threeBrainLinks: { href: string; icon: LucideIcon; label: string; badge?: string }[] = [
  { href: '/antigravity-quickstart', icon: Rocket, label: 'คู่มือ Antigravity 15 นาที', badge: 'START' },
  { href: '/mini-profit-desk', icon: Calculator, label: 'Mini Profit & Idea Desk', badge: 'DEMO' },
  { href: '/three-brain-academy', icon: Gamepad2, label: '3-Brain Academy', badge: 'PLAY' },
]

const financialLinks = [
  {
    href: '/financial-tools',
    icon: Landmark,
    label: 'Financial Tools',
    badge: '4-in-1',
  },
]

const systemLinks: { href: string; icon: LucideIcon; label: string; badge?: string; external?: boolean }[] = [
  {
    href: 'https://dashboard.aimar.cloud/dashboard/courses-lms',
    icon: Gift,
    label: 'ทดสอบชวนเพื่อน (LMS)',
    badge: 'TEST',
    external: true,
  },
  { href: '/settings', icon: Settings, label: 'ตั้งค่า' },
]

export default function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname === href || pathname?.startsWith(href + '/')
  }

  return (
    <nav className="flex-1 px-4 space-y-7 overflow-y-auto">
      <div>
        <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-3 px-3">
          การผลิต (Production)
        </div>
        <div className="space-y-0.5">
          {productionLinks.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              icon={item.icon}
              label={item.label}
              badge={item.badge}
              active={isActive(item.href)}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-3 px-3">
          3-Brain OS &amp; Antigravity
        </div>
        <div className="space-y-0.5">
          {threeBrainLinks.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              icon={item.icon}
              label={item.label}
              badge={item.badge}
              active={isActive(item.href)}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-3 px-3">
          เครื่องมือการเงิน (FinTools)
        </div>
        <div className="space-y-0.5">
          {financialLinks.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              icon={item.icon}
              label={item.label}
              badge={item.badge}
              active={isActive(item.href)}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-3 px-3">
          ระบบ (System)
        </div>
        <div className="space-y-0.5">
          {systemLinks.map((item) => (
            <NavLink
              key={item.href}
              href={item.href}
              icon={item.icon}
              label={item.label}
              badge={item.badge}
              external={item.external}
              active={isActive(item.href)}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>
    </nav>
  )
}

function NavLink({
  href,
  icon: Icon,
  label,
  active,
  badge,
  external,
  onNavigate,
}: {
  href: string
  icon: LucideIcon
  label: string
  active?: boolean
  badge?: string
  external?: boolean
  onNavigate?: () => void
}) {
  const cls = `group flex items-center justify-between px-3 py-2 rounded-md transition-all duration-200 ${
    active
      ? 'bg-blue-50 text-blue-700 font-semibold shadow-xs border border-blue-100'
      : 'text-slate-600 hover:text-blue-700 hover:bg-blue-50/50'
  }`
  const inner = (
    <>
      <span className="flex items-center min-w-0">
        <Icon
          size={16}
          className={`mr-3 shrink-0 ${
            active ? 'text-blue-700' : 'text-slate-400 group-hover:text-blue-700'
          }`}
        />
        <span className="text-sm truncate">{label}</span>
      </span>
      {badge && (
        <span
          className={`ml-2 px-1.5 py-0.5 text-[10px] font-bold rounded-full shrink-0 ${
            active
              ? 'bg-blue-600 text-white'
              : 'bg-blue-50 text-blue-700 border border-blue-200'
          }`}
        >
          {badge}
        </span>
      )}
    </>
  )
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={onNavigate} className={cls}>
        {inner}
      </a>
    )
  }
  return (
    <Link href={href} onClick={onNavigate} className={cls}>
      {inner}
    </Link>
  )
}
