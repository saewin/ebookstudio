'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Gamepad2,
  GraduationCap,
  Plus,
  Presentation,
  Rocket,
  Search,
  Settings,
  Video,
} from 'lucide-react'
import { statusStyles } from '@/lib/constants'
import {
  resolveBookCourseLinks,
  type BookCourseIconKind,
  type BookCourseTone,
} from '@/lib/bookCourseLinks'

export interface DashboardProjectItem {
  id: string
  title: string
  status: string
  formattedDate: string
}

const PAGE_SIZE = 10

const ICON_BOX_TONE_CLASSES: Record<BookCourseTone, string> = {
  indigo: 'bg-indigo-600 text-white border-indigo-700 shadow-xs hover:bg-indigo-700 hover:scale-105',
  emerald: 'bg-emerald-600 text-white border-emerald-700 shadow-xs hover:bg-emerald-700 hover:scale-105',
  violet: 'bg-violet-600 text-white border-violet-700 shadow-xs hover:bg-violet-700 hover:scale-105',
  blue: 'bg-blue-600 text-white border-blue-700 shadow-xs hover:bg-blue-700 hover:scale-105',
  slate: 'bg-slate-700 text-white border-slate-800 shadow-xs hover:bg-slate-800 hover:scale-105',
  muted: 'bg-slate-100 text-slate-500 border-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200',
}

const CHIP_TONE_CLASSES: Record<BookCourseTone, string> = {
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
  violet: 'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100',
  blue: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100',
  slate: 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200',
  muted: 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-blue-50 hover:text-blue-700',
}

function CourseIcon({ kind, size }: { kind: BookCourseIconKind; size: number }) {
  switch (kind) {
    case 'gamepad':
      return <Gamepad2 size={size} />
    case 'rocket':
      return <Rocket size={size} />
    case 'video':
      return <Video size={size} />
    case 'presentation':
      return <Presentation size={size} />
    case 'graduation':
    default:
      return <GraduationCap size={size} />
  }
}

/**
 * Interactive paginated + searchable project list for the Ebook Studio Dashboard,
 * featuring clickable course-entry icons in front of every book title.
 */
export function DashboardProjectsTable({ projects }: { projects: DashboardProjectItem[] }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [onlyWithCourse, setOnlyWithCourse] = useState(false)
  const [page, setPage] = useState(1)
  const [showAll, setShowAll] = useState(false)

  const enrichedProjects = useMemo(
    () =>
      projects.map((p) => ({
        ...p,
        courseInfo: resolveBookCourseLinks(p.id, p.title),
      })),
    [projects]
  )

  const withCourseCount = useMemo(
    () => enrichedProjects.filter((p) => p.courseInfo.hasCourse).length,
    [enrichedProjects]
  )

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return enrichedProjects.filter((p) => {
      if (onlyWithCourse && !p.courseInfo.hasCourse) return false
      if (q && !p.title.toLowerCase().includes(q)) return false
      return true
    })
  }, [enrichedProjects, searchQuery, onlyWithCourse])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const visibleRows = showAll
    ? filtered
    : filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const startIdx = filtered.length === 0 ? 0 : showAll ? 1 : (safePage - 1) * PAGE_SIZE + 1
  const endIdx = showAll ? filtered.length : Math.min(filtered.length, safePage * PAGE_SIZE)

  return (
    <div className="space-y-4 pt-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium text-foreground">
            โปรเจกต์ทั้งหมด ({filtered.length} เล่ม)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            คลิกไอคอนด้านหน้าชื่อหนังสือเพื่อเปิดคอร์สเรียนคู่กับเล่มนั้นได้ทันที (หรือสร้างคอร์สใหม่สำหรับเล่มที่ยังไม่มี)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            aria-pressed={onlyWithCourse}
            onClick={() => {
              setOnlyWithCourse((prev) => !prev)
              setPage(1)
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
              onlyWithCourse
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
            }`}
          >
            <GraduationCap size={14} />
            มีคอร์สคู่กัน ({withCourseCount} เล่ม)
          </button>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPage(1)
              }}
              placeholder="ค้นหาชื่อโปรเจกต์/หนังสือ..."
              className="pl-8 pr-3 py-1.5 text-sm border border-border rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 w-52 sm:w-64"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setShowAll((prev) => !prev)
              setPage(1)
            }}
            className="text-sm text-primary hover:underline font-medium flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            {showAll ? 'แบ่งหน้า (หน้าละ 10)' : `ดูทั้งหมด (${filtered.length} เล่ม)`}
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-border overflow-hidden bg-white shadow-sm shadow-slate-100">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-xs font-medium text-slate-500 uppercase tracking-wider border-b border-border">
              <tr>
                <th className="px-6 py-3 font-medium">คอร์ส / ชื่อโปรเจกต์</th>
                <th className="px-6 py-3 font-medium">สถานะ</th>
                <th className="px-6 py-3 font-medium">จัดการ</th>
                <th className="px-6 py-3 font-medium">อัปเดตล่าสุด</th>
                <th className="px-6 py-3 text-right font-medium">ลิงก์</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visibleRows.map((project) => {
                const statusThai =
                  project.status === 'Reviewing'
                    ? 'รอตรวจทาน'
                    : project.status === 'Drafting'
                      ? 'กำลังเขียน'
                      : project.status === 'Approved'
                        ? 'อนุมัติแล้ว'
                        : project.status === 'Done'
                          ? 'เสร็จสิ้น'
                          : 'รอดำเนินการ'

                const { courseInfo } = project
                const primary = courseInfo.primary
                const allCourseLinks = courseInfo.hasCourse
                  ? [primary, ...courseInfo.extras]
                  : []

                return (
                  <tr key={project.id} className="group hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-start gap-3">
                        <Link
                          href={primary.href}
                          title={primary.label}
                          aria-label={`${primary.label} — ${project.title}`}
                          className={`relative w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                            ICON_BOX_TONE_CLASSES[primary.tone]
                          }`}
                        >
                          <CourseIcon kind={primary.icon} size={18} />
                          {courseInfo.hasCourse && (
                            <span
                              className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 border-2 border-white"
                              aria-hidden="true"
                            />
                          )}
                        </Link>
                        <div className="min-w-0 space-y-1.5">
                          <p className="font-medium text-sm text-foreground">{project.title}</p>
                          {courseInfo.hasCourse ? (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {allCourseLinks.map((courseLink) => (
                                <Link
                                  key={courseLink.href}
                                  href={courseLink.href}
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-colors ${
                                    CHIP_TONE_CLASSES[courseLink.tone]
                                  }`}
                                >
                                  <CourseIcon kind={courseLink.icon} size={11} />
                                  <span>{courseLink.label}</span>
                                </Link>
                              ))}
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                              <span>Ebook Project</span>
                              <span>·</span>
                              <Link
                                href={primary.href}
                                className="text-slate-500 hover:text-blue-600 hover:underline inline-flex items-center gap-1 font-medium"
                              >
                                สร้างคอร์สจากเล่มนี้
                                <ArrowRight size={11} />
                              </Link>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
                          statusStyles[statusThai] || 'bg-slate-50 text-slate-500 border-slate-200'
                        }`}
                      >
                        {statusThai}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Link href={`/writing?projectId=${project.id}`}>
                          <button
                            className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors rounded-md hover:bg-blue-50"
                            title="โต๊ะเขียนงาน"
                          >
                            <Plus size={16} />
                          </button>
                        </Link>
                        <Link href={`/structure?projectId=${project.id}`}>
                          <button
                            className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors rounded-md hover:bg-blue-50"
                            title="โครงสร้างเล่ม"
                          >
                            <Settings size={16} />
                          </button>
                        </Link>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500 uppercase">
                      {project.formattedDate}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/export/view/${project.id}`}>
                        <button className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline font-medium">
                          <ExternalLink size={14} />
                          ดูเล่มจริง
                        </button>
                      </Link>
                    </td>
                  </tr>
                )
              })}

              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    {projects.length === 0
                      ? 'ยังไม่มีโปรเจกต์ในระบบ เริ่มสร้างเล่มแรกของคุณได้เลย!'
                      : `ไม่พบโปรเจกต์ที่ตรงกับเงื่อนไขการค้นหา`}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {!showAll && totalPages > 1 && (
          <div className="px-6 py-3 bg-slate-50 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              แสดง {startIdx}–{endIdx} จากทั้งหมด {filtered.length} เล่ม
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-border bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft size={14} />
                ก่อนหน้า
              </button>
              <span className="font-medium px-2">
                หน้า {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-border bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                หน้าถัดไป
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
