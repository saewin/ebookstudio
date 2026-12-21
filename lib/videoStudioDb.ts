import path from 'path'
import { readFile, writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import crypto from 'crypto'
import type { VideoStudioState, VideoProject } from './videoStudioTypes'

const DB_DIR = path.join(process.cwd(), 'public', 'uploads', 'db')
const STATE_FILE = path.join(DB_DIR, 'video_studio_state.json')

function getSeedState(): VideoStudioState {
  const now = new Date().toISOString()

  const stickmanDualityProject: VideoProject = {
    id: 'vid-onepersonceo-stickman-duality',
    title: 'OLD CEO (฿120,000/ด.) vs ONE-PERSON CEO (฿3,500/ด.) — สไตล์ Stickman 11 วิ',
    preset: 'onepersonceo-stickman-duality',
    aspectRatio: '9:16',
    resolution: '1080p',
    preferredEngine: 'cloud-gemini-omni',
    conceptTh:
      'คลิปสั้น 9:16 สไตล์ 2D Flat-Vector Minimalist Stickman (แบบ Reel 33K ไลก์ของ Loose Strings): แบ่งครึ่งซ้าย-ขวา พื้นหลังสีขาวนวลมีเส้นคั่นตรงกลาง ฝั่งซ้าย OLD CEO แบกออฟฟิศและพนักงาน 5 คน ป้ายราคาสีแดงเด้งรัวๆ จนตัวเลขพุ่ง ฿120,000/เดือน ฝั่งขวา ONE-PERSON CEO ใส่เสื้อลำลองถือโน้ตบุ๊ก 1 เครื่อง + ไอคอน AI Agents ตัวเลขนิ่งที่ ฿3,500/เดือน แล้วซูมออกเห็นผลลัพธ์ความอิสระ (เวลา · เงิน · สุขภาพ) พร้อมข้อความ 2 บรรทัดกลางจอ',
    shots: [
      {
        id: 'shot-stickman-1',
        index: 1,
        title: 'Single-Take 11s: OLD CEO vs ONE-PERSON CEO (2D Minimalist Stickman)',
        beatLabel: '0–11s 2-Stage Zoom-Out Reveal (Hook → Counter → Payoff)',
        durationSec: 11,
        cameraStyle: '2D flat-vector minimalist pictogram animation, smooth single zoom-out reveal',
        topLabels: {
          left: 'OLD CEO ฿120,000/mo',
          right: 'ONE-PERSON CEO ฿3,500/mo',
        },
        promptEn:
          'Vertical 9:16 2D flat-vector minimalist stickman infographic motion graphics on a clean off-white studio background with soft radial vignette, split 50/50 down the exact center by a thin vertical grey divider line. Bold clean black geometric uppercase labels at the top: left says "OLD CEO" with a ticking counter rising rapidly to "฿120,000", right says "ONE-PERSON CEO" with a calm counter staying at "฿3,500". Left side shows a rounded solid black stick figure with soft diagonal floor shadow putting on a heavy suit, buried under popping red cost tags (office rent, 5 staff salaries, endless meetings) looking stressed and hunched. Right side shows a relaxed solid black stick figure in a simple casual hoodie opening one sleek laptop surrounded by clean floating emerald AI Agent icons. At 6 seconds, smooth camera zoom-out reveals the environments: left stick figure stands exhausted inside a cramped dark grey office cubicle surrounded by stacked red bills; right stick figure walks calmly out of a bright modern sunlit home with warm yellow glowing windows as colorful minimalist icons (green cash bill, heart, clock, palm tree) pop gently above. Centered bold black two-line punchline fades in cleanly: "BIG BUSINESS ISN\'T HEADCOUNT" / "IT\'S THE SYSTEM YOU BUILD". Crisp vector lines, snappy UI pop motion, zero clutter.',
        negativePrompt:
          '3D realistic human, photo, blurry, messy background, gibberish text, watermark, cluttered layout, shaky camera',
        audioCue:
          'Minimalist rhythmic lo-fi beat + snappy UI pop & cash-counter tick SFX synced to every red tag and asset icon reveal',
        status: 'idle',
        updatedAt: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  }

  const cashflowPipelineProject: VideoProject = {
    id: 'vid-cashflow-1-vs-5-pipes',
    title: '1 ท่อรายได้ (งานประจำ) vs 5 ท่อรายได้ AI Workforce — สไตล์ Cashflow Pipes 15 วิ',
    preset: 'cashflow-pipeline-pipes',
    aspectRatio: '9:16',
    resolution: '1080p',
    preferredEngine: 'cloud-gemini-omni',
    conceptTh:
      'คลิปสั้น 9:16 สไตล์ 2.5D Dark Industrial Cashflow Simulation (แบบ Reel 68K ไลก์): ผนังอิฐมืดพร้อมไฟสปอตไลต์ส่องลงมาที่ถังโลหะ 2 ฝั่ง ฝั่งซ้าย "1 INCOME" มีท่อเดียว (JOB) ฝั่งขวา "5 AI INCOMES" มี 5 ท่อ (JOB, EBOOK, WORKSHOP, AI APP, CONTENT) มีเหรียญทองและธนบัตรไหลลงถังพร้อมตัวเลข LED สีเขียววิ่งขึ้น จากนั้นกรรไกรสีแดง "LAYOFF / BOSS" โผล่มาตัดท่อ JOB ทั้งสองฝั่งจนเกิดประกายไฟ ฝั่งซ้ายหยุดสนิท แต่ฝั่งขวาท่อ AI อีก 4 ท่อยังไหลไม่หยุดจนถังล้น',
    shots: [
      {
        id: 'shot-pipes-1',
        index: 1,
        title: 'Single-Take 15s: 1 INCOME vs 5 AI INCOMES (Cashflow Pipeline Simulation)',
        beatLabel: '0–15s Setup → Red Scissors Disruption → 4 Pipes Still Pouring',
        durationSec: 15,
        cameraStyle: '2.5D dark industrial infographic motion graphics, warm spotlight, zoom-in payoff',
        topLabels: {
          left: '1 INCOME',
          right: '5 AI INCOMES',
        },
        promptEn:
          'Vertical 9:16 2.5D dark industrial cashflow simulation motion graphics against a textured dark brown brick wall with dramatic warm overhead cone spotlights. Top bold white uppercase headers with red digits: left says "1 INCOME", right says "5 AI INCOMES". Left side has one metallic steel pipe labeled with a crisp white pill tag "JOB" pouring gold coins and green cash bills into a metal bucket with a glowing green digital LED counter ticking up. Right side has five parallel metallic steel pipes labeled "JOB", "EBOOK", "WORKSHOP", "AI APP", and "CONTENT" pouring coins and bills rapidly into a larger glowing LED bucket. At 6 seconds, giant bright red scissors labeled "BOSS" appear and snip the "JOB" pipe on BOTH sides with a bright orange spark flash. Left side completely stops flowing as the stickman drops his hands. Camera smoothly zooms onto the right side: the "JOB" pill tag gets struck through in red, while the remaining four AI income pipes keep pouring gold coins and green bills nonstop as the green LED bucket counter climbs rapidly past ฿250,000+. Ultra-crisp metallic textures, glowing LED digits, coin clink and scissor-snip Foley SFX.',
        negativePrompt:
          'blurry, bright flat white background, realistic human face, messy illegible text, watermark, shaky camera',
        audioCue:
          'Motivational tense rhythmic beat + metallic coin clinks, crisp cash flutter, dramatic scissor-snip spark SFX',
        status: 'idle',
        updatedAt: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  }

  const parallelPathsProject: VideoProject = {
    id: 'vid-parallel-paths-comic',
    title: 'รอโอกาส vs สร้างระบบ AI Workforce — สไตล์ Parallel Paths Comic 15 วิ',
    preset: 'parallel-paths-comic',
    aspectRatio: '9:16',
    resolution: '1080p',
    preferredEngine: 'cloud-gemini-omni',
    conceptTh:
      'คลิปสั้น 9:16 สไตล์ 2D Hand-Drawn Indie Cartoon แบ่งจอ บน-ล่าง (แบบ Reel 11K ไลก์): 4 วินาทีแรกทั้งจอบนและจอล่างเหมือนกันเป๊ะคือตัวการ์ตูนนั่งอยู่เชิงผาแล้วกินแอปเปิล 1 ลูกอย่างสบายใจ จากนั้นจอบนยังคงนั่งรอแอปเปิลลูกต่อไปจนพระอาทิตย์ตกดินอย่างโดดเดี่ยว ส่วนจอล่างลุกขึ้นปีนหน้าผา (สื่อถึงการยอมเหนื่อยวางระบบ AI) แล้วขึ้นไปยืนบนยอดเขาที่มองเห็นสวนแอปเปิลกว้างสุดลูกหูลูกตา ไม่มีข้อความรกในภาพ',
    shots: [
      {
        id: 'shot-comic-1',
        index: 1,
        title: 'Single-Take 15s: Waiting vs Climbing (Top/Bottom 2D Indie Comic Parable)',
        beatLabel: '0–4s Identical Start → 4–10s Divergence → 10–15s Emotional Payoff',
        durationSec: 15,
        cameraStyle: '2D hand-drawn indie cartoon, stacked top/bottom horizontal comic panels in 9:16 dark letterbox',
        promptEn:
          'Vertical 9:16 dark-letterboxed frame containing two stacked horizontal 2D hand-drawn indie cartoon comic panels (top panel and bottom panel separated by a thin black bar), warm earthy muted ochre and sage-green watercolor palette with crisp dark ink outlines, zero text inside the video. Expressive minimalist cartoon stickman character with a large round warm-peach head and animated eyes/eyebrows. From 0 to 4 seconds, BOTH top and bottom panels are visually identical: the cartoon character sits peacefully at the base of a tall rocky cliff eating a single bright red apple. From 4 to 10 seconds, the panels diverge: in the top panel, the character stays seated lazily waiting for another apple to fall; in the bottom panel, the character stands up determinedly and climbs step-by-step up the steep rocky cliff. From 10 to 15 seconds, the top panel shifts to a lonely dim orange sunset with the waiting character slumped empty-handed by the barren rock; the bottom panel reveals a sweeping golden-hour summit view where the climber stands triumphantly overlooking an endless lush green orchard overflowing with thousands of bright red apples. Soft emotional indie piano melody.',
        negativePrompt:
          '3D CGI, photorealistic, text, subtitles, watermark, neon colors, violent motion, cluttered frame',
        audioCue: 'Gentle emotional indie piano + soft breeze and warm triumphant chord swell at sunset',
        status: 'idle',
        updatedAt: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  }

  const metaphorProject: VideoProject = {
    id: 'vid-metaphor-2026-2027',
    title: '2026 แบกทุกอย่างเอง vs 2027 มี AI Workforce (Visual Metaphor 9:16)',
    preset: 'visual-metaphor-split',
    aspectRatio: '9:16',
    resolution: '1080p',
    preferredEngine: 'cloud-gemini-omni',
    conceptTh:
      'คลิปสั้น 9:16 สไตล์ Macro 3D CGI แบ่งครึ่งซ้าย-ขวา (เหมือน Reel ไม้ขีดไฟ): ฝั่งซ้ายคือตัวละครไม้ขีดไฟที่ไหม้เกรียมเหนื่อยล้าจากการแบกงานทุกอย่างคนเดียวในปี 2026 ส่งต่อประกายไฟข้ามเส้นแสงสีขาวไปยังฝั่งขวาที่เป็นตัวละครไม้ขีดไฟใหม่สะอาดสดใสในปี 2027 ที่มี AI Workforce ช่วยรันระบบ แล้วเดินก้าวต่อไปอย่างอิสระ',
    shots: [
      {
        id: 'shot-metaphor-1',
        index: 1,
        title: 'Single-Take Split-Screen: 2026 ส่งต่อไฟสู่ 2027',
        beatLabel: '0–14s Continuous Single-Take (4-Beat Arc)',
        durationSec: 14,
        cameraStyle: 'Locked-off eye-level macro 3D CGI, shallow depth-of-field, 0 cuts',
        topLabels: {
          left: '2026',
          right: '2027',
        },
        promptEn:
          'Photorealistic 3D macro CGI vertical 9:16 single continuous locked-off static shot, 50/50 split-screen divided down the exact center by a vertical glowing white light beam. On the dark moody desaturated charcoal-grey left side labeled with tiny clean white sans-serif text "2026" at the upper-left, a miniature anthropomorphic burnt black charred matchstick figure with glowing embers presses its palm against the light barrier, holding the last flickering flame on its head with floating ash particles. On the bright clean off-white studio right side labeled with tiny clean white sans-serif text "2027" at the upper-right, a brand-new clean wooden matchstick figure with a fresh red match head presses its palm opposite. Mid-shot, the warm golden flame transfers across the glowing white barrier from the burnt 2026 figure to ignite the fresh 2027 figure with a tall bright flame. The 2026 figure extinguishes with a thin wisp of rising white smoke and collapses gently into a pile of charred ash, while the newly lit 2027 figure stands tall, turns right, and walks confidently off-frame carrying the bright flame forward. Ultra-crisp wood grain and ash macro textures, cinematic studio lighting, subtle emotional piano and soft flame ignition whoosh.',
        negativePrompt:
          'blurry, low resolution, shaky camera, fast cuts, cluttered text, watermarks, distorted anatomy, cartoon flat 2D, overexposed',
        audioCue:
          'Emotional minimalist solo piano + crisp macro Foley SFX (soft flame ignition whoosh, faint charcoal crackle, gentle breath of wind)',
        status: 'idle',
        updatedAt: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  }

  const brandStoryProject: VideoProject = {
    id: 'vid-story-va-vs-ai',
    title: 'ห้าทุ่มสิบห้า แอดมินลาออก → เปลี่ยนเป็น AI Agent 24 ชม. (3 ช็อต 9:16)',
    preset: 'brand-story-9x16',
    aspectRatio: '9:16',
    resolution: '1080p',
    preferredEngine: 'cloud-gemini-omni',
    conceptTh:
      'คลิปสั้น 9:16 โปรโมตบทความ OnePersonCEO เรื่อง จ้างผู้ช่วยเสมือน vs AI Agent: เปิดด้วยฉากวิกฤตตอนห้าทุ่มแชทเด้งไม่หยุด ตัดเข้าภาพระบบ AI Agent ทำงานแทน 24 ชม. และปิดด้วยภาพเจ้าของธุรกิจนั่งจิบกาแฟชิลๆ มีเวลาว่าง',
    shots: [
      {
        id: 'shot-story-1',
        index: 1,
        title: 'Hook (0–5s): ห้าทุ่มสิบห้า แชทเด้งไม่หยุด',
        beatLabel: 'Hook / Crisis Pain Point',
        durationSec: 5,
        cameraStyle: 'Cinematic handheld close-up, moody blue-hour desk lighting',
        promptEn:
          'Vertical 9:16 cinematic realism, late night 11:15 PM moody desk scene, a tired young Thai entrepreneur (clean-shaven, casual dark t-shirt, no glasses) sits next to a cold untouched dinner plate, illuminated by a smartphone screen overflowing with rapid incoming chat bubbles, subtle camera push-in, shallow depth of field, realistic warm desk lamp contrast.',
        negativePrompt: 'suit, tie, beard, sunglasses, blurry, distorted hands, watermark',
        audioCue: 'Rapid smartphone notification pings + low tense ambient drone',
        status: 'idle',
        updatedAt: now,
      },
      {
        id: 'shot-story-2',
        index: 2,
        title: 'Solution (5–10s): ระบบ AI Workforce รับช่วงต่อ 24 ชม.',
        beatLabel: 'Solution / System Shift',
        durationSec: 5,
        cameraStyle: 'Smooth orbital macro CGI transition into clean futuristic dashboard',
        promptEn:
          'Vertical 9:16 sleek photorealistic 3D visual transition, chaotic floating chat notifications smoothly organize into glowing emerald and gold orbital nodes around a clean minimalist laptop screen displaying a calm AI Agent workflow, crisp glassmorphism light reflections, clean modern studio aesthetic.',
        negativePrompt: 'messy text, gibberish letters, dark muddy colors, low-res',
        audioCue: 'Crisp futuristic chime + uplifting rhythmic pulse',
        status: 'idle',
        updatedAt: now,
      },
      {
        id: 'shot-story-3',
        index: 3,
        title: 'Payoff (10–15s): ชีวิตหลังเปลี่ยน — ประธานบริษัทตัวเบา',
        beatLabel: 'Payoff / Before-After Result',
        durationSec: 5,
        cameraStyle: 'Warm golden morning sunlit medium shot, relaxed lifestyle vibe',
        promptEn:
          'Vertical 9:16 bright sunlit modern cafe in Bangkok morning, the same young Thai entrepreneur (clean-shaven, relaxed beige linen shirt, warm natural smile, no glasses) sips iced coffee calmly while glancing at a single clean notification summary on his phone, effortless free-spirited OnePersonCEO lifestyle, soft golden sunlight, shallow depth of field.',
        negativePrompt: 'suit, tie, office cubicle, beard, sunglasses, stiff posture',
        audioCue: 'Warm acoustic guitar + gentle coffee shop ambience',
        status: 'idle',
        updatedAt: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  }

  return {
    projects: [
      stickmanDualityProject,
      cashflowPipelineProject,
      parallelPathsProject,
      metaphorProject,
      brandStoryProject,
    ],
    colabConfig: {
      workerToken: 'opc-colab-' + crypto.randomBytes(8).toString('hex'),
      driveFolderName: 'OnePersonCEO_VideoStudio',
      defaultModel: 'wan2.1-i2v-14b',
      enableSsdCache: true,
      enableAutoQa: true,
    },
  }
}

export async function readVideoStudioState(): Promise<VideoStudioState> {
  try {
    if (!existsSync(STATE_FILE)) {
      const seed = getSeedState()
      await writeVideoStudioState(seed)
      return seed
    }
    const raw = await readFile(STATE_FILE, 'utf-8')
    const parsed = JSON.parse(raw) as Partial<VideoStudioState>
    const seed = getSeedState()
    const projects =
      Array.isArray(parsed.projects) && parsed.projects.length > 0 ? parsed.projects : seed.projects
    // Idempotent seed migration: ensure all flagship viral templates exist
    let mutated = false
    for (const seedProj of [
      seed.projects[2], // parallel-paths
      seed.projects[1], // cashflow-pipeline
      seed.projects[0], // stickman-duality
    ]) {
      if (seedProj && !projects.some((p) => p.id === seedProj.id)) {
        projects.unshift(seedProj)
        mutated = true
      }
    }
    if (mutated) {
      const upgraded: VideoStudioState = {
        projects,
        colabConfig: parsed.colabConfig ? { ...seed.colabConfig, ...parsed.colabConfig } : seed.colabConfig,
      }
      await writeVideoStudioState(upgraded)
      return upgraded
    }
    return {
      projects,
      colabConfig: parsed.colabConfig ? { ...seed.colabConfig, ...parsed.colabConfig } : seed.colabConfig,
    }
  } catch {
    return getSeedState()
  }
}

export async function writeVideoStudioState(state: VideoStudioState): Promise<void> {
  await mkdir(DB_DIR, { recursive: true })
  await writeFile(STATE_FILE, JSON.stringify(state, null, 2), 'utf-8')
}
