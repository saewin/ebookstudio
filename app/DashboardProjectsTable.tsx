'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, BookOpen, ChevronLeft, ChevronRight, ExternalLink, Plus, Search, Settings } from 'lucide-react'
import { statusStyles } from '@/lib/constants'

export interface DashboardProjectItem {
  id: string
  title: string
  status: string
  formattedDate: string
}

const PAGE_SIZE = 10

/**
 * Interactive paginated + searchable project list for the Ebook Studio Dashboard,
 * replacing the static 5-row slice and broken "ดูทั้งหมด -> /structure" link.
 */
export function DashboardProjectsTable({ projects }: { projects: DashboardProjectItem[] }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(1)
  const [showAll, setShowAll] = useState(false)

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return projects
    return projects.filter((p) => p.title.toLowerCase().includes(q))
  }, [projects, searchQuery])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const visibleRows = showAll
    ? filtered
    : filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const startIdx = filtered.length === 0 ? 0 : showAll ? 1 : (safePage - 1) * PAGE_SIZE + 1
  const endIdx = showAll ? filtered.length : Math.min(filtered.length, safePage * PAGE_SIZE)

  return (
    <div className="space-y-4 pt-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-lg font-medium text-foreground">
          โปรเจกต์ทั้งหมด ({filtered.length} เล่ม)
        </h2>

        <div className="flex items-center gap-3">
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
              className="pl-8 pr-3 py-1.5 text-sm border border-border rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 w-56 sm:w-64"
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
                <th className="px-6 py-3 font-medium">ชื่อโปรเจกต์</th>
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

                return (
                  <tr key={project.id} className="group hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-10 bg-blue-50 border border-blue-100 rounded-sm flex items-center justify-center text-blue-200 shrink-0">
                          <BookOpen size={12} />
                        </div>
                        <div>
                          <p className="font-medium text-sm text-foreground">{project.title}</p>
                          <p className="text-xs text-slate-400">Ebook Project</p>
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
                      : `ไม่พบโปรเจกต์ที่ตรงกับ "${searchQuery}"`}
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
