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
    projects: [stickmanDualityProject, metaphorProject, brandStoryProject],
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
    // Idempotent seed migration: ensure OnePersonCEO Stickman Duality template exists
    if (!projects.some((p) => p.id === 'vid-onepersonceo-stickman-duality')) {
      projects.unshift(seed.projects[0])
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
