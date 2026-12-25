import { NextRequest, NextResponse } from 'next/server'
import { saveBrainNote, type BrainCategory } from '@/lib/brainStudioDb'
import { getRadarState, markRadarItemPromoted } from '@/lib/radarDb'
import { RADAR_CATEGORY_MAP } from '@/lib/radarTypes'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const itemId = String(body?.itemId || '').trim()
    const targetCategory = (body?.brainCategory || 'inbox') as BrainCategory

    if (!itemId) {
      return NextResponse.json({ success: false, error: 'Missing itemId' }, { status: 400 })
    }

    const radarState = await getRadarState()
    const item = radarState.items.find((i) => i.id === itemId)
    if (!item) {
      return NextResponse.json({ success: false, error: 'ไม่พบรายการ Radar นี้' }, { status: 404 })
    }

    const catMeta = RADAR_CATEGORY_MAP[item.category]
    const now = new Date().toISOString()

    const anglesSection = [
      item.ceoAngles.revenue ? `- **มุมสร้างรายได้:** ${item.ceoAngles.revenue}` : null,
      item.ceoAngles.leverage ? `- **มุมลดแรงงานด้วย AI:** ${item.ceoAngles.leverage}` : null,
      item.ceoAngles.content ? `- **มุมแตกคอนเทนต์ / E-book / คอร์ส:** ${item.ceoAngles.content}` : null,
    ]
      .filter(Boolean)
      .join('\n')

    const content = `# ${item.title}

> **ที่มา:** ${item.sourceName} | **หมวดเรดาร์:** ${catMeta.label} | **คะแนน OnePersonCEO:** ${item.score}/10
> **ลิงก์ต้นฉบับ:** ${item.url}
${item.originalTitle ? `> **หัวข้อต้นฉบับ:** ${item.originalTitle}\n` : ''}
## แก่นสำคัญ
${item.summaryBullets.map((b) => `- ${b}`).join('\n')}

## มุมเอาไปใช้กับ OnePersonCEO
${anglesSection || '- ต่อยอดเป็นไอเดียคอนเทนต์หรือระบบงานได้ทันที'}

## เหตุผลการคัดกรอง
${item.scoreReason}
`

    const noteId = `brain-radar-${Date.now()}`
    const note = await saveBrainNote({
      id: noteId,
      category: targetCategory,
      title: `[Radar] ${item.title}`,
      slug: `radar-${item.dedupKey}.md`,
      summary: item.summaryBullets[0] || item.scoreReason,
      tags: Array.from(new Set(['Radar', catMeta.shortLabel, ...item.tags])).slice(0, 6),
      pinned: item.score >= 9,
      content,
      createdAt: now,
      updatedAt: now,
    })

    const updatedRadarState = await markRadarItemPromoted(item.id, note.id)

    return NextResponse.json({
      success: true,
      noteId: note.id,
      brainStudioUrl: '/brain-studio',
      state: updatedRadarState,
    })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'ไม่สามารถส่งเข้า BrainStudio ได้'
    return NextResponse.json({ success: false, error: message }, { status: 500 })
  }
}
