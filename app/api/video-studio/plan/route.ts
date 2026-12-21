import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import type { VideoPreset, VideoShot } from '@/lib/videoStudioTypes'

export async function POST(req: NextRequest) {
  try {
    const { conceptTh, preset, aspectRatio } = (await req.json()) as {
      conceptTh?: string
      preset?: VideoPreset
      aspectRatio?: '9:16' | '16:9'
    }

    if (!conceptTh?.trim()) {
      return NextResponse.json({ error: 'กรุณาใส่ไอเดียหรือคอนเซปต์คลิปภาษาไทยก่อนครับ' }, { status: 400 })
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY_2 || process.env.GEMINI_API_KEY_3
    if (!apiKey) {
      return NextResponse.json({ error: 'ไม่พบ GEMINI_API_KEY ใน .env.local' }, { status: 500 })
    }

    const ratio = aspectRatio === '16:9' ? '16:9' : '9:16'
    const selectedPreset: VideoPreset = preset || 'visual-metaphor-split'

    const presetGuidance: Record<VideoPreset, string> = {
      'onepersonceo-stickman-duality':
        'Create 1 snappy 11-second 2D flat-vector minimalist stickman infographic split-screen video (inspired by Loose Strings viral style): off-white studio background with soft vignette, thin vertical center divider, solid black rounded stick figures with soft diagonal floor shadows, bold uppercase left vs right top headers with contrasting cost/time counters (topLabels), red popping liability/pain tags on the left vs clean minimalist habit + glowing home/freedom asset icons (cash, heart, clock) on the right, smooth mid-video zoom-out reveal, and a punchy 2-line aphorism punchline. Snappy UI pop/tick SFX + minimalist lo-fi beat.',
      'cashflow-pipeline-pipes':
        'Create 1 punchy 15-second 2.5D dark industrial cashflow simulation motion graphics video (inspired by 1 Income vs 5 Incomes 68K-like viral Reel): dark brown brick wall with warm overhead spotlights, left side 1 metallic pipe vs right side 5 labeled metallic pipes with white pill tags pouring gold coins and green cash bills into metal buckets with glowing green digital LED counters. Mid-video, giant bright red scissors (e.g. BOSS / LAYOFF / ALGORITHM) snip the main pipe on both sides with a spark flash; left stops completely while camera zooms onto right side showing the other 4 pipes still pouring cash nonstop. Coin clinks + scissor snip SFX.',
      'parallel-paths-comic':
        'Create 1 silent 15-second 2D hand-drawn indie cartoon comic parable (inspired by Waiting vs Climbing viral Reel): dark-letterboxed 9:16 frame containing two stacked horizontal comic panels (top and bottom), warm earthy muted watercolor palette with dark ink outlines, zero text inside the video, expressive stickman with large round warm-peach head. First 4 seconds BOTH panels are visually identical; then top stays comfortable/waiting and ends in lonely dim sunset, while bottom puts in effort/climbs and reaches a sweeping golden summit overflowing with abundance. Emotional indie piano music.',
      'visual-metaphor-split':
        'Create 1 continuous single-take 14-second photorealistic 3D macro CGI visual metaphor split-screen (50/50 left vs right separated by a glowing vertical light barrier, locked-off static macro camera, 0 cuts, dark/burnt pain side on left vs bright/fresh renewal side on right, minimalist 2-word topLabels left/right, emotional ambient piano + crisp Foley SFX, zero cluttered text).',
      'brand-story-9x16':
        'Create 3 punchy 5-second vertical 9:16 cinematic shots (Total 15s): Shot 1 = Crisis/Pain Point Hook, Shot 2 = AI Workforce / System Shift, Shot 3 = Free-Spirited OnePersonCEO Before-After Payoff (young Thai male entrepreneur, clean-shaven, no glasses, casual linen/t-shirt, NO suit/tie).',
      'product-cinematic-9x16':
        'Create 2 ultra-crisp 7-second vertical 9:16 macro CGI product showcase shots with dramatic studio lighting, floating particle physics, smooth slow-motion reveal, and clean visual storytelling.',
    }

    const systemPrompt = `You are an elite viral short-form AI Video Director for OnePersonCEO (Saewin).
Convert the user's Thai concept into a production-ready ${ratio} video shot list optimized for Gemini Omni 1.2 Flash and ComfyUI (Wan 2.1 I2V / MiniMax H3).

Preset Mode: ${selectedPreset}
Guidance: ${presetGuidance[selectedPreset]}

Return STRICT valid JSON only (no markdown fences) with this exact schema:
{
  "projectTitle": "Short punchy Thai title",
  "shots": [
    {
      "title": "Short Thai shot title",
      "beatLabel": "e.g. 0-14s Single-Take 4-Beat Arc or Hook 0-5s",
      "durationSec": 14,
      "cameraStyle": "Concise English camera/lens style",
      "topLabels": { "left": "2026", "right": "2027" },
      "promptEn": "Detailed, vivid photorealistic English prompt describing composition, subject, lighting, textures, motion arc, and mood. Always mention vertical ${ratio} framing.",
      "negativePrompt": "blurry, low quality, watermark, distorted hands, gibberish text",
      "audioCue": "Music + Foley SFX description"
    }
  ]
}
Note: durationSec MUST be an integer between 3 and 15. Only include topLabels if appropriate for split-screen/before-after.`

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: `Thai Concept:\n${conceptTh}` }] }],
          systemInstruction: { parts: [{ text: systemPrompt }] },
          generationConfig: {
            temperature: 0.7,
            responseMimeType: 'application/json',
          },
        }),
      }
    )

    if (!res.ok) {
      const errText = await res.text()
      return NextResponse.json({ error: `Gemini API Error: ${errText.slice(0, 300)}` }, { status: 500 })
    }

    const data = await res.json()
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}'
    const parsed = JSON.parse(rawText) as {
      projectTitle?: string
      shots?: Array<Partial<VideoShot>>
    }

    const now = new Date().toISOString()
    const shots: VideoShot[] = (parsed.shots || []).map((s, idx) => ({
      id: 'shot-' + crypto.randomBytes(4).toString('hex'),
      index: idx + 1,
      title: s.title || `ช็อตที่ ${idx + 1}`,
      beatLabel: s.beatLabel || `Beat ${idx + 1}`,
      durationSec: Math.min(15, Math.max(3, Number(s.durationSec) || 8)),
      cameraStyle: s.cameraStyle || `Vertical ${ratio} cinematic macro`,
      promptEn: s.promptEn || '',
      negativePrompt: s.negativePrompt || 'blurry, low quality, watermark, distorted',
      audioCue: s.audioCue || 'Emotional ambient piano + subtle Foley SFX',
      topLabels: s.topLabels?.left || s.topLabels?.right ? s.topLabels : undefined,
      status: 'idle',
      updatedAt: now,
    }))

    return NextResponse.json({
      ok: true,
      projectTitle: parsed.projectTitle || conceptTh.slice(0, 60),
      shots,
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'AI Director failed' },
      { status: 500 }
    )
  }
}
