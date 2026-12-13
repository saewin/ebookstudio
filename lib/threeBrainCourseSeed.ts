import type {
  CourseProject,
  CourseSession,
  CourseSlide,
  StarterKitFile,
} from './courseStudioTypes'
import {
  ACADEMY_ACT_MAP,
  ACADEMY_MISSIONS,
  DEFAULT_STARTER_KIT_PROFILE,
  buildStarterKitFiles,
} from './threeBrainAcademyData'

export const THREE_BRAIN_COURSE_ID = 'course-three-brain-os-academy'

const STARTER_KIT_DESCRIPTIONS: Record<string, string> = {
  'AGENTS.md':
    'รัฐธรรมนูญกลาง 5 หมวดตามมาตรฐาน AAIF สำหรับวางที่รากโฟลเดอร์โปรเจกต์ Google Antigravity IDE',
  '.agents/skills/brand-content-writer/SKILL.md':
    'คู่มือทักษะนักเขียนและสื่อสารแบรนด์ (Progressive Disclosure + Delimited Format กัน JSON พัง)',
  '.agents/skills/unit-first-ads-watchdog/SKILL.md':
    'คู่มือทักษะ Watchdog ผ่ากำไรบาทต่อชิ้น แยก Paid POAS vs Blended POAS พร้อมกฎ Red Alert',
  'prompts/5-vibe-coding-prompts.md':
    'ชุดคำสั่งภาษาไทย 5 ขั้นตอนสำหรับ Vibe Coding ระบบสมอง 3 ชั้นบน Planning/Agent Mode',
  '02-Areas/3-brain-blueprint.md':
    'พิมพ์เขียวสถาปัตยกรรมสมอง 3 ชั้น คู่ตารางตัวเลข Unit-First Benchmark และรูทีน CEO',
}

function buildAcademySessions(): CourseSession[] {
  return ACADEMY_MISSIONS.map((m) => {
    const act = ACADEMY_ACT_MAP[m.actId]
    const timeRange =
      m.chapterNo === 0
        ? 'บทนำ · 10 นาที'
        : `บทที่ ${m.chapterNo} · 10 นาที`
    const isCh1 = m.id === 'ch1'

    return {
      id: `tb-${m.id}`,
      timeRange,
      title: m.title,
      brainTag: `${act.label} · ${act.thaiTitle.split(':')[0]}`,
      durationMinutes: 10,
      teachingMinutes: 3,
      workshopMinutes: 7,
      summary: isCh1
        ? `${m.subtitle} (มีคู่มือหน้าจอจริง 14 นาทีสำหรับมือใหม่ที่ /antigravity-quickstart)`
        : m.subtitle,
      objectives: [
        ...m.video.chapters.map((ch) => `${ch.label}: ${ch.takeaway}`),
        `ตรวจรับผลงานจริงใน Google Antigravity IDE: ${m.ideBoss.expectedArtifact}`,
        ...(isCh1
          ? [
              'ปูพื้นฐาน Google Antigravity IDE ใน 14 นาที (/antigravity-quickstart) ครบ 3 Modality (Tab · Inline ⌘+I · Agent Chat) และโหลด Starter Kit 6 ไฟล์ไปรันจริงได้ทันที',
            ]
          : []),
      ],
      topics: [
        ...m.video.chapters.map((ch) => `[${ch.time}] ${ch.label} — ${ch.takeaway}`),
        ...m.conceptDeck.map((card) => `Concept (${card.beat.toUpperCase()}): ${card.title}`),
        ...(isCh1
          ? [
              'Quickstart 14 นาที (/antigravity-quickstart): ติดตั้ง 3 OS, Role Picker, Request Review, 3 โซน, 3 Modality และทดสอบแอป OnePersonCEO Mini Profit & Idea Desk (Starter Kit 6 ไฟล์)',
            ]
          : []),
      ],
      workshopTitle: m.gameTitle,
      workshopSteps: [
        ...(isCh1
          ? [
              '[ก่อนเริ่ม 14 นาที · Quickstart มือใหม่] เปิดคู่มือหน้าจอจริง /antigravity-quickstart เพื่อติดตั้ง ล็อกอิน Google รู้จัก 3 โซน 3 Modality และดาวน์โหลด Starter Kit (6 ไฟล์) ทดลองรันแอปตัวอย่างธุรกิจบนเครื่อง',
            ]
          : []),
        `[3 นาที · Video + Concept] ชมคลิป "${m.video.title}" (${m.video.durationLabel}) แล้วตอบคำถาม Video Pause & Check: "${m.video.pauseQuestion}"`,
        `[5 นาที · Mini-Game] เล่น ${m.gameTitle} ในหน้า 3-Brain Academy (/three-brain-academy) ให้ผ่านเกณฑ์เพื่อปลดล็อก XP และความพร้อม`,
        `[2 นาที · IDE Boss (${m.ideBoss.mode})] ${m.ideBoss.title} — ผลลัพธ์ที่ต้องได้: ${m.ideBoss.expectedArtifact}`,
      ],
      deliverable: m.ideBoss.expectedArtifact,
    }
  })
}

function buildAcademySlides(): CourseSlide[] {
  const theme = 'executive-blue' as const

  const rawSlides: Omit<CourseSlide, 'slideNo' | 'theme'>[] = [
    {
      id: 'tb-sl-01',
      sessionId: 'tb-ch0',
      layout: 'hero',
      kicker: 'ONEPERSONCEO · 3-BRAIN OS INTERACTIVE ACADEMY',
      title: '3-Brain OS Interactive Academy: สร้างระบบสมอง 3 ชั้นบน Google Antigravity IDE',
      subtitle:
        'เลิกเป็นคอร์สวิดีโอดูผ่านๆ — เรียนผ่านคลิปสั้น 3 นาที + เล่น 8 เกมจำลองสถานการณ์ + ลงมือสั่งงานจริงบน Google Antigravity IDE',
      bullets: [
        '13 ภารกิจ Interactive (Prologue + Acts I–IV) ครอบคลุมสมอง 1 ความจำ-ตัวตน, สมอง 2 ผลิตงานทำเงิน และสมอง 3 CEO & RAG',
        'ออกแบบโดย เสวิญ (OnePersonCEO) / อาจารย์โอ๋ จากประสบการณ์บริหารธุรกิจกว่า 25 ปี ตั้งแต่ปี 2544',
        'ไม่จำเป็นต้องจบสายไอทีหรือพิมพ์โค้ดเอง — สั่งสร้างและตรวจรับเป็นภาษาไทยล้วนอย่างปลอดภัย',
      ],
      highlightBox:
        'เป้าหมายจบคลาส: คุณได้โฟลเดอร์ my-3brain-os ที่มี AGENTS.md, SKILL.md, กติกา Watchdog และรูทีน 10 นาที/วันพร้อมใช้ทันที',
      speakerNotes:
        'เปิดห้องด้วยการถามผู้เรียนว่า "เมื่อวานจดไอเดียงานหรือข้อความลูกค้าไว้กี่แอป?" แล้วชวนเปลี่ยนจากคนดูคลิปมาเป็นผู้เล่นที่ลงมือทำจริง 13 ภารกิจ',
    },
    {
      id: 'tb-sl-02',
      sessionId: 'tb-ch0',
      layout: 'two-col',
      kicker: 'PROLOGUE · THE GRAVEYARD PROBLEM',
      title: 'ทำไม Second Brain แบบเดิมจึงกลายเป็น “สุสานโน้ต”?',
      subtitle: 'ปัญหาไม่ได้อยู่ที่คุณขี้เกียจจด แต่อยู่ที่โครงสร้างการเก็บแยกขาดจากโรงงานทำงาน',
      bullets: [
        'แอปโน้ต 400 ชิ้น + แชทไลน์ที่ส่งหาตัวเอง = Open Loops กัดกินสมาธิทุกบ่าย',
      ],
      leftTitle: 'สุสานโน้ตแบบเดิม (Passive Storage)',
      leftBullets: [
        'แรงเสียดทานสูงตอนเก็บ-หยิบ: แยกโฟลเดอร์ตามหมวดวิชาจนหาของใช้งานจริงไม่เจอ',
        'คลังข้อมูลตาย: โน้ตหยุดอยู่ที่หน้าจด ไม่ถูกส่งต่อให้ AI ช่วยผลิตชิ้นงาน',
        'มนุษย์ต้องเป็นสะพานก๊อปปี้ข้อความข้าม 6 หน้าจอทุกเช้า',
      ],
      rightTitle: 'ระบบสมอง 3 ชั้น (3-Brain OS)',
      rightBullets: [
        'สมองที่ 1 (ความจำและตัวตน): จดไวใน 00-Inbox และหวงแหน 20% Human Edge',
        'สมองที่ 2 (เถ้าแก่ผลิตชิ้นงาน): เปลี่ยนบันทึกเดียวเป็น Ebook, Course และคอนเทนต์',
        'สมองที่ 3 (CEO & RAG): Area Orchestrator + ปลั๊ก 4 ชิ้น + คลังความจำปลอดอาการหลอน',
      ],
      speakerNotes:
        'เล่าฉากบ่ายฝนตกที่เปิดหาไอเดียเมื่อ 2 เดือนก่อนไม่เจอ แล้วย้ำว่าคนทำธุรกิจไม่ควรเสียพลังสมองไปกับ Open Loops',
    },
    {
      id: 'tb-sl-03',
      sessionId: 'tb-ch0',
      layout: 'diagram',
      kicker: 'PROLOGUE · MASTER ARCHITECTURE',
      title: 'แผนผังสถาปัตยกรรมสมอง 3 ชั้นบนโรงงานเดียว',
      subtitle: 'เชื่อม 00-Inbox -> 01-Projects -> 02-Areas & RAG ภายในโฟลเดอร์เดียวบน Google Antigravity IDE',
      bullets: [
        'สมองที่ 1: เก็บความจำ P.A.R.A. + Life Pulse (Wealth · Time · Health) และ 20% Human Edge',
        'สมองที่ 2: ผลิตงานภายใต้รัฐธรรมนูญ AGENTS.md และทักษะเฉพาะทาง SKILL.md',
        'สมองที่ 3: Area Orchestrator 4+1, ปลั๊กมาตรฐาน 4 ชิ้น และคลัง RAG คู่ตัวเลข 7 วันล่าสุด',
      ],
      visualImageUrl: '/api/uploads/three-brain-os-master-diagram.svg',
      visualSourceLabel: 'Three-Brain OS Master Diagram',
      highlightBox:
        'จำง่าย: สมอง 1 จำแทนและถือเข็มทิศ · สมอง 2 ปั้นชิ้นงานทำเงิน · สมอง 3 เฝ้ากำไรและคุมระบบระยะยาว',
      speakerNotes:
        'ชี้ทีละชั้นบนภาพ three-brain-os-master-diagram.svg เพื่อให้ผู้เรียนเห็นภาพรวมทั้ง 13 บทเรียนในหน้าเดียวก่อนเข้า Warm-up Game',
    },
    {
      id: 'tb-sl-04',
      sessionId: 'tb-ch1',
      layout: 'diagram',
      kicker: 'ACT I · CHAPTER 1 · COCKPIT SAFETY',
      title: 'เปิดห้องนักบิน Google Antigravity IDE แบบไม่กลัวพัง',
      subtitle: 'กั้นรั้ว Workspace Isolation และอ่านหน้าจอให้เป็นแค่ 3 โซนหลัก',
      bullets: [
        'โซนซ้าย (Explorer): เห็นเฉพาะโฟลเดอร์โปรเจกต์ my-3brain-os — ห้ามเปิด Root หรือ Desktop ทั้งเครื่อง',
        'โซนกลาง (Editor / Visual Diff): ดูการแก้ไขไฟล์สีเขียว-แดงก่อนเกิดผลจริง',
        'โซนขวา (Sidebar Chat): สั่งงานภาษาไทยด้วย Planning Mode ก่อนสลับ Agent Mode',
      ],
      visualImageUrl: '/api/uploads/step-01-antigravity-workspace.png',
      visualSourceLabel: 'Google Antigravity IDE Workspace (3 Zones)',
      speakerNotes:
        'ช่วยลดความกลัวของผู้เรียนที่ไม่ได้จบสายไอที ย้ำว่าเราใช้แค่ 3 โซนนี้บนหน้าจอ ไม่ต้องท่องคำสั่งโปรแกรมเมอร์',
    },
    {
      id: 'tb-sl-05',
      sessionId: 'tb-ch1',
      layout: 'workshop',
      kicker: 'ACT I · CHAPTER 1 · HITL GATE',
      title: 'ด่าน Visual Diff และปุ่ม Accept / Run / Reject',
      subtitle: 'คุณคือผู้โดยสารชั้นธุรกิจที่กุมปุ่มอนุมัติ — อ่านก่อนกดทุกครั้ง',
      bullets: [
        'Planning Mode: คุยแผน โครงสร้างโฟลเดอร์ และตรวจความเสี่ยงโดยยังไม่แก้ไฟล์จริง',
        'Agent Mode + Visual Diff: ตรวจสีแดง (ของเดิม) เทียบสีเขียว (ของใหม่) ก่อนกด Accept',
        'กฎ Reject ทันที: หากพบคำสั่งลบไฟล์ระบบ (rm -rf) หรือยุ่งกับไฟล์ลับ (.env / .ssh) ให้กด Reject ทันที',
      ],
      visualImageUrl: '/api/uploads/step-01b-antigravity-accept-run.png',
      visualSourceLabel: 'Visual Diff & Accept / Run / Reject Controls',
      highlightBox:
        'Game 1 Survival Tip: ความเร็วไม่ใช่เป้าหมายสูงสุด — ความปลอดภัยของข้อมูลและโฟลเดอร์งานคืออันดับ 1',
      speakerNotes:
        'พาผู้เรียนดูปุ่ม Accept / Run / Reject บนภาพ step-01b-antigravity-accept-run.png แล้วเชื่อมเข้า Game 1: Antigravity Cockpit Survival',
    },
    {
      id: 'tb-sl-06',
      sessionId: 'tb-ch2',
      layout: 'two-col',
      kicker: 'ACT I · CHAPTER 2 · BRAIN 1 & P.A.R.A.',
      title: 'จัดระเบียบ 5 กล่อง P.A.R.A. + 6 Bullet Signifiers',
      subtitle: 'เลิกแยกโฟลเดอร์ตามหมวดวิชา แล้วแยกตามความใกล้ชิดต่อการลงมือทำ (Actionability)',
      bullets: [
        'ทุกไอเดียเข้า 00-Inbox ใน 5 วินาที ก่อน Auto-Triage AI แยกเข้ากล่องที่ใช่',
      ],
      leftTitle: '5 กล่องมาตรฐานใน sm1 (Actionability)',
      leftBullets: [
        '00-Inbox: เททุกอย่างลงก่อนด้วย 6 Bullet Signifiers (• ⚡ ! - o ?)',
        '01-Projects: งานมีเส้นตายชัดเจน (สมองที่ 2 หยิบไปผลิต)',
        '02-Areas: งานมาตรฐานต่อเนื่องไม่มีวันจบ (Brand Bible / Watchdog)',
        '03-Resources & 04-Archives: คลังอ้างอิง & งานปิดจบพร้อม Post-Mortem',
      ],
      rightTitle: '6 Bullet Signifiers ให้ AI อ่านขาด',
      rightBullets: [
        '• งานที่ต้องทำ (Task) / ! ด่วนวิกฤตต้องจัดการวันนี้',
        '⚡ สั่งต่อสายพาน AI ในสมองที่ 2 ช่วยร่าง 80%',
        '- บันทึกข้อเท็จจริง / o นัดหมาย / ? ไอเดียรอต่อยอด',
        'แปลงเป็น BrainNote JSON กลาง ส่งข้ามสมองได้ไม่ต้องเล่าซ้ำ',
      ],
      speakerNotes:
        'ให้ผู้เรียนจำสูตรลัด 4 คำ: มีเส้นตาย = Projects · ทำต่อเนื่อง = Areas · เผื่อใช้ = Resources · จบแล้ว = Archives',
    },
    {
      id: 'tb-sl-07',
      sessionId: 'tb-ch3',
      layout: 'concept',
      kicker: 'ACT I · CHAPTER 3 · 20% HUMAN EDGE & LIFE PULSE',
      title: 'กฎทอง 20% Human Edge และเข็มทิศ Life Pulse 3 เสาหลัก',
      subtitle: 'เหตุใดการปล่อยให้ AI ทำแทน 100% จึงทำให้แบรนด์ตายอย่างช้าๆ',
      bullets: [
        '20% Human Edge (ห้ามโยนให้ AI): จุดยืนแบรนด์ ประสบการณ์ตรง 25 ปี คำมั่นสัญญาต่อลูกค้า และการอนุมัติขั้นสุดท้าย',
        '80% งานส่งต่อ AI: ค้นคว้า ร่างโครงสร้าง จัดรูปแบบตาราง แปลงไฟล์ และสรุปรายงานดิบ',
        'Interviewer AI: สั่ง AI ถามทีละ 1 คำถามเพื่อถอด Tacit Knowledge ออกมาเป็น 02-Areas/brand-bible.md',
        'Life Pulse Filter (คะแนน 1–5): เช็ก Wealth · Time · Health ทุกครั้งก่อนตอบรับโปรเจกต์ใหม่',
      ],
      highlightBox:
        'ธุรกิจที่โตแต่ Time กับ Health ตกต่ำกว่าเกณฑ์ Life Pulse คือสัญญาณเตือนให้หยุดและคัดงานใหม่ทันที',
      speakerNotes:
        'ชวนผู้เรียนเล่น Game 3 แยกงาน 20% vs 80% และทดลองให้คะแนน Life Pulse ของตัวเองในสัปดาห์ที่ผ่านมา',
    },
    {
      id: 'tb-sl-08',
      sessionId: 'tb-ch4',
      layout: 'case-study',
      kicker: 'ACT II · CHAPTER 4 · CONSTITUTION GUARDRAILS',
      title: 'บทเรียนราคาแพง: AI ร่างอีบุ๊ก 8 บทเสร็จบ่าย...แต่เกือบโดนฟ้องตอนค่ำ',
      subtitle: '4 ความผิดพลาดร้ายแรงเมื่อสั่ง AI ทำงานโดยไม่มีรัฐธรรมนูญ AGENTS.md',
      bullets: [
        'Blunder #1 (ความเสี่ยงกฎหมาย): พาดพิงค่าธรรมเนียมหรือ GP ของแพลตฟอร์มตลาดกลางเชิงลบ -> ต้องใช้คำกลางว่า “แพลตฟอร์มตลาดกลาง (Marketplace)” เสมอ',
        'Blunder #2 (หลุดข้อมูลส่วนตัว): ใส่ชื่อจริงผู้เขียนแทนที่จะใช้นามปากกา “เสวิญ” หรือ “อาจารย์โอ๋”',
        'Blunder #3 (มั่วประวัติผู้เขียน): อ้างว่าผู้ก่อตั้งจบสายไอทีหรือเคยเป็นโปรแกรมเมอร์ ทั้งที่จริงคือผู้บริหารธุรกิจ 25+ ปี (ตั้งแต่ปี 2544)',
        'Blunder #4 (ข้ามด่าน HITL): กดเผยแพร่สื่อหรือปรับงบโฆษณาจริงโดยไม่พักไว้ในสถานะ pending_approval',
      ],
      highlightBox:
        'วิธีแก้: วาง AGENTS.md 5 หมวด (Identity · Boundaries · Workflows · Quality Gates · Guardrails) ตามมาตรฐานเปิด AAIF ที่รากโปรเจกต์',
      speakerNotes:
        'ชวนเล่น Game 4: Guardrail Shield ให้ผู้เรียนสวมบทบรรณาธิการกดจับ 4 Blunder ให้ทันก่อนไฟล์ถูกเผยแพร่',
    },
    {
      id: 'tb-sl-09',
      sessionId: 'tb-ch5',
      layout: 'two-col',
      kicker: 'ACT II · CHAPTER 5 · SKILL.MD & TOKEN EFFICIENCY',
      title: 'แพ็กฝีมือเฉพาะทางด้วย SKILL.md (ลด 3,200 → 420 Tokens)',
      subtitle: 'แยกกฎหมายบ้าน (AGENTS.md) ออกจากตำราสูตรอาหาร (.agents/skills/<name>/SKILL.md)',
      bullets: [
        'Progressive Disclosure โหลดคู่มือเฉพาะตอนที่งานตรงกับ Trigger เท่านั้น',
      ],
      leftTitle: 'Prompt รวมมิตร 3 หน้า (แบบเดิม)',
      leftBullets: [
        'ยัดทุกกฎลงแชทเดียว กินบริบท 3,200+ Tokens ทุกครั้ง',
        'พอสั่งงานยาวๆ เกินบทที่ 5 AI เริ่มลืมกฎและออกทะเล',
        'สั่งตอบเป็น JSON ยาวๆ แล้วพังเพราะเครื่องหมายคำพูดภาษาไทย',
      ],
      rightTitle: 'SKILL.md 5 ชั้น + Delimited Format',
      rightBullets: [
        'โหลดคำอธิบายสั้นๆ 420 Tokens ก่อน แล้วค่อยเปิดคู่มือเต็มเมื่อใช้จริง',
        'โครงสร้าง 5 ชั้น: Role · Context · Mission · Output Contract · Fallback',
        'ใช้ TITLE: / SUMMARY: / ---CONTENT--- กัน JSON พัง 100%',
      ],
      speakerNotes:
        'เน้นย้ำความต่างระหว่าง AGENTS.md (โหลดทุกงาน) กับ SKILL.md (หยิบเฉพาะเมนูที่จะทำ) แล้วพาทำ Game 5A',
    },
    {
      id: 'tb-sl-10',
      sessionId: 'tb-ch6',
      layout: 'workshop',
      kicker: 'ACT II · CHAPTER 6 · 3-AGENT PRODUCTION FACTORY',
      title: 'เดินเครื่องสายพาน 3 เอเจนต์: 1 ไอเดีย → 3 สินทรัพย์ทำเงิน',
      subtitle: 'Promote บันทึกเดียวจาก 00-Inbox เข้าสู่โรงงานผลิต Ebook · Course · Content ในบ่ายเดียว',
      bullets: [
        'สายพานที่ 1 (Ebook Agent): แปลงบันทึกเป็นโครงสร้างบทแบบ 3 ส่วน ปลอดเลขหัวข้อ H2 และปลอดกลิ่น AI',
        'สายพานที่ 2 (Course Agent): แตกเป็น Course Studio 5 แท็บครบ (Outline · Slides · Sales Page · Starter Kit · Teaching Kit)',
        'สายพานที่ 3 (Content & Digital Asset Agent): ส่งต่อ healthscale-seo / fb / digital พร้อมกล่อง CTA ชัดเจน',
        'ด่านสุดท้าย (20% Human Edge): เว้นช่องให้เจ้าของเติมเรื่องเล่าจริงและตรวจผ่านคิว HITL ก่อนส่งออก',
      ],
      highlightBox:
        'Game 5B Challenge: สั่งเดินสายพานทั้ง 3 เส้นให้ครบ โดยไม่ให้กฎ Brand Bible และความถูกต้องของตัวเลขหลุดแม้แต่จุดเดียว',
      speakerNotes:
        'เปิดหน้าจอ Course Studio ให้ผู้เรียนเห็นของจริงว่าคอร์ส 5 แท็บประกอบร่างจากบันทึกต้นทางอย่างไร',
    },
    {
      id: 'tb-sl-11',
      sessionId: 'tb-ch7',
      layout: 'concept',
      kicker: 'ACT III · CHAPTER 7 · GRADUATION TO 02-AREAS',
      title: 'กติกา 4 ข้อเลื่อนขั้นโปรเจกต์สู่ 02-Areas ระดับ CEO',
      subtitle: 'เลิกเป็นเถ้าแก่ที่ต้องสั่งงานเดิมซ้ำทุกเช้าวันจันทร์ — เปลี่ยนงานที่เวิร์กให้เป็นเครื่องจักร Area',
      bullets: [
        'ข้อ 1 (Repeatability): ทำโปรเจกต์นั้นซ้ำจนจบสมบูรณ์อย่างน้อย 3 รอบจนเห็นรูปแบบชัดเจน',
        'ข้อ 2 (Proven ROI): พิสูจน์ตัวเลขกำไรสุทธิหรือเวลาที่ประหยัดได้จริง ไม่ใช่แค่ทำแล้วรู้สึกดี',
        'ข้อ 3 (SOP + Quality Gate): ถอดขั้นตอนเป็น SOP และ SKILL.md ที่มีเกณฑ์ผ่าน/ไม่ผ่านวัดได้',
        'ข้อ 4 (HITL Risk Guard): วางด่าน pending_approval กันความเสี่ยงก่อนยิงโฆษณาหรือสื่อสารสู่สาธารณะ',
      ],
      highlightBox:
        '4 Area ทองคำของ OnePersonCEO: (1) สื่อและคอนเทนต์ (2) Watchdog ค่าแอด (3) ดูแลลูกค้าเก่า eRFM (4) สรุปผู้บริหาร CEO Brief',
      speakerNotes:
        'อธิบายจุดตัดระหว่าง 01-Projects (มีวันจบ) กับ 02-Areas (เครื่องจักรที่เดินต่อเนื่อง)',
    },
    {
      id: 'tb-sl-12',
      sessionId: 'tb-ch7',
      layout: 'case-study',
      kicker: 'ACT III · CHAPTER 7 · BOOK 5 UNIT-FIRST STANDARD',
      title: 'ผ่าเงิน 1 ชิ้นและจับสัญญาณขาดทุนแฝง: Paid POAS vs Blended POAS',
      subtitle: 'ตัวอย่างมาตรฐาน 399 = 140 + 40 + 120 + 99 (ต้องผ่าเป็นบาทต่อชิ้น + เป้าต่อวันทุกครั้ง)',
      bullets: [
        'ผ่า 1 ชิ้น: ขาย 399 บ. = ต้นทุน+ส่ง 140 บ. + Fixed 40 บ. + เพดานค่าแอด 120 บ. + กำไรสุทธิ 99 บ./ชิ้น (GP ก่อนแอด 219 บ.)',
        'เกณฑ์คุมงบ: Break-even ROAS 1.82x (จุดเท่าทุนค่าแอด 219 บ./ชิ้น) · Target ROAS 3.33x (คุมค่าแอดไม่เกิน 120 บ./ชิ้น)',
        'แผนหน้างานต่อวัน: ลงงบโฆษณา 3,600 บ./วัน = ขายลูกค้าใหม่ 30 ชิ้น (กำไรสุทธิ 2,970 บ.) + ลูกค้าเก่าซื้อซ้ำฟรี 10 ชิ้น (2,190 บ.) -> รวม 30+10 ออเดอร์/วัน',
        'Paid POAS 1.83x (เฉพาะออเดอร์จากแอดล้วน) vs Blended POAS 2.43x (รวมลูกค้าเก่าซื้อซ้ำฟรี) -> กำไรสุทธิรวม 5,160 บ./วัน หรือ 154,800 บ./เดือน',
      ],
      highlightBox:
        'คำเตือน Watchdog: ห้ามให้ Blended POAS 2.43x มาบังตาหาก Paid POAS ร่วงต่ำกว่า 1.50x — เพราะนั่นแปลว่ากำไรลูกค้าเก่ากำลังถูกใช้กลบค่าแอดลูกค้าใหม่ที่ขาดทุน!',
      speakerNotes:
        'สไลด์หัวใจของ Book 5 Unit-First Standard! พาผู้เรียนไล่ทีละบาทจาก 399 -> 99 บ./ชิ้น -> 5,160 บ./วัน -> 154,800 บ./เดือน แล้วเปิด Game 6 ลองลาก Slider ค่าแอดให้ดูอาการ Masked Ad Loss',
    },
    {
      id: 'tb-sl-13',
      sessionId: 'tb-ch8',
      layout: 'diagram',
      kicker: 'ACT III · CHAPTER 8 · ORCHESTRATOR & RAG',
      title: 'วาง Area เป็น Orchestrator ภายใต้พิมพ์เขียว Universal 4+1',
      subtitle: 'Scheduler · Router · Evaluator + hooks.json แทนการปล่อยเอเจนต์อิสระ 100%',
      bullets: [
        'Universal 4+1 Blueprint: Brain · Memory/Context · Tools · Instructions · +1 Guardrails/HITL',
        '3 หน้าที่หลักของ Orchestrator: Scheduler (ปลุกงานตามเวลา/Event) · Router (จ่ายงานถูกแผนก) · Evaluator (ตรวจแก้ก่อนถึงมือคน)',
        'Anthropic Simplicity First: เลือก Workflow Pattern ที่ Lean ที่สุดก่อน (Prompt Chaining · Routing · Parallelization · Orchestrator-Workers · Evaluator-Optimizer)',
      ],
      visualImageUrl: '/api/uploads/project-to-area-orchestrator-rag.svg',
      visualSourceLabel: 'Project to Area Orchestrator & RAG Architecture',
      speakerNotes:
        'ชี้เส้นทางการเลื่อนขั้นบน project-to-area-orchestrator-rag.svg และย้ำกฎ Anthropic Simplicity First ว่าอย่าใช้ Multi-Agent เกินจำเป็น',
    },
    {
      id: 'tb-sl-14',
      sessionId: 'tb-ch8',
      layout: 'two-col',
      kicker: 'ACT III · CHAPTER 8 · WORKFLOW PATTERNS',
      title: 'เลือก Anthropic 5 Workflow Patterns ให้ตรงขนาดโจทย์ธุรกิจ',
      subtitle: 'ระบบที่ดีไม่ใช่ระบบที่ซับซ้อนที่สุด แต่คือระบบที่คาดการณ์ผลลัพธ์และคุมต้นทุนได้แม่นที่สุด',
      bullets: [
        'ใน Game 7A คุณจะได้เลือก Pattern ที่เหมาะที่สุดสำหรับ 4 สถานการณ์จริงในบริษัทคนเดียว',
      ],
      leftTitle: 'งานสายตรง & งานคัดแยก',
      leftBullets: [
        'Prompt Chaining: งานเป็นลำดับขั้น (ถอด Brief -> วางโครง -> เขียนบท) มี Gate เช็กทุกขั้น',
        'Routing: คัดแยกข้อความลูกค้า (ถามราคา / เคลมสินค้า / สมัครตัวแทน) ส่งถูกช่องทาง',
        'Parallelization: แตกสคริปต์วิดีโอ 3 มุมหรือตรวจ Guardrails พร้อมกันเพื่อลดเวลารอ',
      ],
      rightTitle: 'งานซับซ้อน & งานคุมมาตรฐาน',
      rightBullets: [
        'Orchestrator-Workers: แตกแคมเปญใหญ่ให้เอเจนต์เฉพาะทางหลายสายช่วยกันทำแล้วรวมผล',
        'Evaluator-Optimizer: ให้ตัวตรวจเช็กเทียบ Brand Bible และตัวเลข Unit-First แล้วตีกลับแก้จนผ่าน',
        'ด่าน +1 Guardrails: ทุก Pattern ต้องจบที่คิวอนุมัติของมนุษย์เมื่อมีผลต่อเงินหรือชื่อเสียง',
      ],
      speakerNotes:
        'ยกตัวอย่างโจทย์แยกแชทลูกค้า 3 ประเภทในห้องเพื่อทดสอบความเข้าใจก่อนเข้า Game 7A',
    },
    {
      id: 'tb-sl-15',
      sessionId: 'tb-ch9',
      layout: 'concept',
      kicker: 'ACT III · CHAPTER 9 · 4 STANDARD PLUGS',
      title: 'เชื่อม 3 สมองด้วยปลั๊กมาตรฐาน 4 ชิ้น (จบยุคสะพานมนุษย์)',
      subtitle: '07:05 น. กาแฟหนึ่งแก้ว กับการ์ด “รออนุมัติ (pending_approval)” แค่ 2 ใบ',
      bullets: [
        'ปลั๊กที่ 1 · Shared Schema: ใบสั่งงานกลาง (เช่น BulletDelegationInfo) ที่ทุกสมองอ่านโครงสร้างเดียวกัน',
        'ปลั๊กที่ 2 · MCP / API Bridge: มือจับเครื่องมือผ่าน mcp_config.json เชื่อมไฟล์ ฐานข้อมูล และเครื่องมือภายนอก',
        'ปลั๊กที่ 3 · Triggers (Event / hooks.json / Cron): ตัวจุดชนวนปลุกระบบให้ทำงานตรงเวลาโดยไม่ต้องคอยสั่งเอง',
        'ปลั๊กที่ 4 · Reverse Bridge (pending_approval): ส่งบัตรสรุปสั้นจากสมอง 2–3 ย้อนกลับหน้าจอสมอง 1 ให้ CEO กดอนุมัติ 20% ในคลิกเดียว',
      ],
      highlightBox:
        'จำภาพสายวิ่งใน Game 7B: Trigger -> RAG -> Router -> Agents -> Evaluator ตีกลับ 1 รอบ -> Reverse Bridge (CEO Approve)',
      speakerNotes:
        'เทียบปลั๊ก 4 ชิ้นกับปลั๊กไฟมาตรฐานในออฟฟิศ ไม่ต้องบัดกรีแผงวงจรเอง พร้อมกด Simulate Run ใน Game 7B ให้ดูสดๆ',
    },
    {
      id: 'tb-sl-16',
      sessionId: 'tb-ch10',
      layout: 'two-col',
      kicker: 'ACT III · CHAPTER 10 · RAG MEMORY ENGINE',
      title: 'แก้โรค AI ตอบหลอนเดือนที่ 6 ด้วย RAG 4 ป้าย Metadata',
      subtitle: 'หยุดทำ 500-Note Context Dump (slice 3,500 ตัวอักษร) แล้วใช้ Retrieval Before Reasoning',
      bullets: [
        'ยิ่งคลังใหญ่ขึ้น การกรอง Metadata ก่อนค้นหาสำคัญกว่าการเขียน Prompt ยาว',
      ],
      leftTitle: 'อาการ Context Rot (แบบเดิม)',
      leftBullets: [
        'ต่อโน้ต 500 ชิ้นติดกันแล้วตัดหางด้วย slice(0, 3500)',
        'SOP ราคาโปรโมชันปีที่แล้วปะปนกับสินค้าปัจจุบัน',
        'AI ตอบอย่างมั่นใจด้วยข้อมูลหมดอายุเพราะไม่รู้ว่าอันไหนเลิกใช้แล้ว',
      ],
      rightTitle: 'คลัง RAG 4 กอง + 4 Metadata Filters',
      rightBullets: [
        'คัด 4 กอง: 02-Areas, 03-Resources, Post-Mortem 04-Archives, ตัวเลข 7 วันล่าสุด',
        'ซอย Chunk พอดีคำ พร้อมติดป้าย 4 ช่อง: para_bucket · brand_or_product · doc_type · date_status',
        'กรอง date_status = active ก่อนค้นหาทุกครั้ง เพื่อความแม่นยำ 100%',
      ],
      speakerNotes:
        'เล่าเคสโปรโมชันเก่าที่ทำ AI ตอบลูกค้าผิดใน Game 8A แล้วให้ผู้เรียนทดลองติด Metadata 4 ช่องด้วยตัวเอง',
    },
    {
      id: 'tb-sl-17',
      sessionId: 'tb-ch11',
      layout: 'diagram',
      kicker: 'ACT IV · CHAPTER 11 · NO-CODE VIBE CODING',
      title: 'สั่งสร้างระบบสมอง 3 ชั้นบน Antigravity ด้วยภาษาไทย (Vibe Coding)',
      subtitle: 'ไม่จบสายไอทีก็สร้างเครื่องมือส่วนตัวใช้ได้ ผ่านลำดับสร้าง 5 ขั้น + 5 Smoke Tests',
      bullets: [
        'ขั้น 1–2: วางโครง P.A.R.A. + Schema กลาง + API พร้อมตัวกัน JSON พัง (Delimited Format)',
        'ขั้น 3–4: เชื่อม Area Orchestrator + RAG 4 ป้าย + หน้าจอค้างการ์ด pending_approval',
        'ขั้น 5 (5 Smoke Tests): จดไม่หาย -> Auto-Triage ถูกกล่อง -> Promote ไม่ทับของเดิม -> RAG กรอง archived -> ค้างอนุมัติก่อนปล่อย',
      ],
      visualImageUrl: '/api/uploads/step-02-first-prompt-vibe-coding.png',
      visualSourceLabel: 'Thai Vibe Coding Prompt in Google Antigravity IDE',
      highlightBox:
        'กฎแก้บั๊กสำหรับผู้บริหาร: เจอจุดพังไม่ต้องเดาโค้ดเอง — ส่ง “อาการที่เห็น + กฎที่ต้องการ” กลับเข้า Planning Mode',
      speakerNotes:
        'ย้ำจุดยืนของอาจารย์โอ๋ตลอด 25 ปี: เจ้าของธุรกิจทำหน้าที่เป็นสถาปนิกและผู้ตรวจรับบ้านตาม 5 Smoke Tests ใน Game 8B',
    },
    {
      id: 'tb-sl-18',
      sessionId: 'tb-ch12',
      layout: 'workshop',
      kicker: 'ACT IV · CHAPTER 12 · CEO OPERATING RHYTHM',
      title: 'เดินเครื่องจังหวะบริหาร: รายวัน 10 นาที & วันอาทิตย์ 30 นาที',
      subtitle: 'ระบบที่ยั่งยืนต้องเบาพอทำได้ทุกวัน เพื่อคืนเวลา เงิน และสุขภาพให้ชีวิตคุณ',
      bullets: [
        'เช้า 3 นาที: เปิดอ่าน Morning Brief จากสมอง 3 และเช็กคะแนน Life Pulse (Wealth · Time · Health)',
        'กลางวัน 2 นาที: เคลียร์ 00-Inbox และกดอนุมัติการ์ด pending_approval ในคลิกเดียว',
        'บ่าย 5 นาที: ส่งงาน ⚡ 80% เข้าสายพานสมอง 2 แล้วเติม 20% Human Edge',
        'วันอาทิตย์ 30 นาที: ปิดโปรเจกต์จบเข้า 04-Archives พร้อมเขียน Post-Mortem 5 บรรทัดป้อนกลับเข้าคลัง RAG',
      ],
      highlightBox:
        'ภารกิจปิดคลาส (Game 8C): พิชิตรูทีน 10 นาที + วันอาทิตย์ 30 นาที แล้วดาวน์โหลด Personal 3-Brain Starter Kit (.zip) ไปเปิดใน Antigravity ทันที!',
      speakerNotes:
        'เทียบภาพวันอาทิตย์ 20 แท็บแชท 300 ข้อกับวันอาทิตย์ 30 นาทีที่สงบและมีเวลาให้ครอบครัว',
    },
    {
      id: 'tb-sl-19',
      sessionId: 'tb-ch12',
      layout: 'quote',
      kicker: 'CLOSING · ONEPERSONCEO PHILOSOPHY',
      title: '“สมองของคุณไม่ได้มีไว้จำ Open Loops 400 ชิ้น — แต่มีไว้ถือเข็มทิศ 20% ที่สร้างอิสรภาพให้ชีวิต”',
      subtitle: 'เสวิญ (Saewin · OnePersonCEO) / อาจารย์โอ๋ — ผู้ประกอบการและผู้บริหารธุรกิจกว่า 25 ปี',
      bullets: [
        'สมองที่ 1 เก็บความจำและตัวตน · สมองที่ 2 ผลิตชิ้นงานทำเงิน · สมองที่ 3 เฝ้ากำไรระดับบาทต่อชิ้นและป้อนบทเรียนกลับ RAG',
        'วันจันทร์หน้าคุณไม่ต้องเริ่มจากหน้ากระดาษว่างอีกต่อไป — เพราะโรงงาน 3 ชั้นของคุณพร้อมเดินเครื่องแล้ว',
      ],
      highlightBox:
        'Next Step: ดาวน์โหลด Starter Kit (.zip) จาก Tab 4 หรือหน้า /three-brain-academy แล้วรันคำสั่งแรกใน Google Antigravity IDE วันนี้',
      speakerNotes:
        'ปิดท้ายอย่างอบอุ่นและทรงพลัง เชิญผู้เรียนตรวจความพร้อม 4 แกนใน Radar Chart และรับใบรับรอง 3-Brain Master',
    },
    {
      id: 'tb-sl-20',
      sessionId: 'tb-ch12',
      layout: 'concept',
      kicker: 'BONUS · HYBRID LEARNING & CERTIFICATION',
      title: 'แผนลงมือทำ 7 วันแรกหลังจบ Interactive Academy',
      subtitle: 'เปลี่ยนคะแนนในเกมให้เป็นรายได้และเวลาว่างจริงในธุรกิจของคุณ',
      bullets: [
        'วันที่ 1–2: กั้นโฟลเดอร์ my-3brain-os, วาง AGENTS.md และนำเข้า 00-Inbox/daily-capture.md',
        'วันที่ 3–4: สัมภาษณ์ Interviewer AI สร้าง Brand Bible และติดตั้ง 2 ทักษะทองคำใน .agents/skills/',
        'วันที่ 5–6: ใส่ตัวเลขสินค้า 1 ชิ้นจริงลงใน Unit-First Watchdog และตรวจผล 5 Smoke Tests',
        'วันที่ 7 (วันอาทิตย์ 30 นาที): ปิดสัปดาห์แรกด้วยการเขียน Post-Mortem เข้า RAG และตรวจ Life Pulse 3 เสาหลัก',
      ],
      speakerNotes:
        'แนะนำให้ผู้เรียนใช้โหมด Presenter หรือทบทวน Checkpoint ในหน้า Academy เพื่อคุมวินัย 7 วันแรก',
    },
  ]

  return rawSlides.map((sl, index) => ({
    ...sl,
    slideNo: index + 1,
    theme,
  }))
}

function buildAcademyStarterKitFiles(): StarterKitFile[] {
  const generated = buildStarterKitFiles(DEFAULT_STARTER_KIT_PROFILE)
  const ids = [
    'tb-kit-agents-md',
    'tb-kit-writer-skill',
    'tb-kit-watchdog-skill',
    'tb-kit-vibe-prompts',
    'tb-kit-blueprint',
  ]

  return generated.map((item, idx) => {
    const parts = item.path.split('/')
    const folder = parts.length > 1 ? parts.slice(0, -1).join('/') : 'root'
    return {
      id: ids[idx] || `tb-kit-${idx + 1}`,
      path: item.path,
      folder,
      title: item.title,
      description:
        STARTER_KIT_DESCRIPTIONS[item.path] ||
        `ไฟล์ตั้งต้นสำหรับ Google Antigravity IDE (${item.path})`,
      content: item.content,
    }
  })
}

export function createThreeBrainAcademyCourse(): CourseProject {
  const now = new Date().toISOString()

  return {
    id: THREE_BRAIN_COURSE_ID,
    seriesTitle: 'OnePersonCEO · 3-Brain OS Series',
    title: '3-Brain OS Interactive Academy: สร้างระบบสมอง 3 ชั้นบน Google Antigravity IDE',
    subtitle:
      'คอร์สปฏิวัติการเรียน AI สำหรับผู้ประกอบการ: คลิปสั้น 3 นาที + 8 เกมจำลองสถานการณ์ + 13 ภารกิจสั่งงานจริงบน Google Antigravity IDE',
    bigIdea:
      'เลิกเรียน AI แบบนั่งดูวิดีโอยาวๆ แล้วลืม — เปลี่ยนมาฝึกตัดสินใจผ่านคลิปสั้น 3 นาที + เกมจำลอง 8 เกม + ลงมือสร้างระบบสมอง 3 ชั้นบน Google Antigravity IDE ด้วยภาษาไทยล้วน',
    format: 'online-course',
    durationLabel: '13 ภารกิจ Interactive (คลิปสั้น + 8 เกม + Antigravity Lab)',
    instructor: 'เสวิญ (Saewin · OnePersonCEO) / อาจารย์โอ๋',
    targetAudience:
      'เจ้าของธุรกิจ ผู้ประกอบการคนเดียว และผู้ที่ไม่ได้จบสายไอทีที่ต้องการสร้างระบบความจำ โรงงานผลิตงาน AI และศูนย์บัญชาการกำไรระดับ CEO บน Google Antigravity IDE',
    status: 'ready',
    slideTheme: 'executive-blue',
    createdAt: now,
    updatedAt: now,
    preWorkChecklist: [
      {
        id: 'tb-pw-1',
        text: 'ติดตั้ง Google Antigravity IDE บนเครื่องคอมพิวเตอร์และเปิดทดลองใช้งานเบื้องต้นให้เรียบร้อย',
        required: true,
      },
      {
        id: 'tb-pw-2',
        text: 'สร้างโฟลเดอร์งานแยกเฉพาะชื่อ my-3brain-os เพื่อความปลอดภัยแบบ Workspace Isolation',
        required: true,
      },
      {
        id: 'tb-pw-3',
        text: 'เตรียมไอเดียสินค้าหรือโปรเจกต์ธุรกิจจริง 1 ชิ้นสำหรับใช้ทดลองสายพานสมองที่ 1 และสมองที่ 2',
        required: true,
      },
      {
        id: 'tb-pw-4',
        text: 'เตรียมตัวเลขราคาขาย ต้นทุนสินค้า+ค่าส่ง ค่าใช้จ่ายคงที่ และงบโฆษณาต่อวันจริงสำหรับเข้า Unit-First Profit Lab',
        required: false,
      },
    ],
    sessions: buildAcademySessions(),
    slides: buildAcademySlides(),
    salesPage: {
      heroEyebrow: 'INTERACTIVE ACADEMY · 13 MISSIONS · 8 MINI-GAMES · ANTIGRAVITY IDE LAB',
      heroHeadline:
        'หยุดดูคอร์สวิดีโอยาวๆ แล้วทำไม่เป็น — มาสร้างระบบ “สมอง 3 ชั้น” ด้วย 8 เกมจำลอง + สั่งงานจริงบน Google Antigravity IDE',
      heroSubheadline:
        'บทเรียน Hybrid 13 ภารกิจ (คลิปสั้นตอนละ 3 นาที + Concept Deck + 8 เกม Interactive + IDE Boss) ที่พาเจ้าของธุรกิจที่ไม่ได้จบสายไอทีวางระบบความจำ P.A.R.A., โรงงาน 3 เอเจนต์, Watchdog ผ่ากำไรบาทต่อชิ้น และคลัง RAG จนพร้อมใช้งานจริง',
      heroCta: 'เข้าสู่ 3-Brain OS Interactive Academy ทันที',
      painPointsTitle: 'ทำไมคอร์ส AI ทั่วไปจึงจบลงที่ “ดูจบแต่เปิดหน้าคอมแล้วยังทำไม่ถูก”?',
      painPoints: [
        'วิดีโอยาว 20–40 นาทีต่อตอน ดูจบแล้วง่วง พอเปิดโปรแกรมจริงไม่รู้ว่าควรคลิกปุ่มไหนหรือห้ามกดปุ่มไหน',
        'โน้ตไอเดียและ Prompt กระจัดกระจายอยู่หลายแอป (สุสานโน้ต) ทำให้ต้องเริ่มเล่าบริบทแบรนด์ให้ AI ฟังใหม่ทุกเช้า',
        'AI ตอบหลอน พูดพาดพิงความเสี่ยงทางกฎหมาย หรือทำตัวเลขกำไร-ROAS เพี้ยนเพราะไม่มีรัฐธรรมนูญ AGENTS.md และคลัง RAG คอยคุม',
        'ดูตัวเลข Blended ROAS แล้วหลงคิดว่าร้านกำไร ทั้งที่ค่าแอดลูกค้าใหม่ (Paid POAS) กำลังแอบขาดทุนทุกวัน',
      ],
      bigIdeaTitle: 'สูตร Hybrid 3-7-2: ดูคลิปสั้น 3 นาที · เล่นเกมจำลอง 5 นาที · สั่งงานจริงบน IDE 2 นาที',
      bigIdeaStory:
        'จากประสบการณ์ผู้ประกอบการและผู้บริหารธุรกิจกว่า 25 ปีตั้งแต่ปี 2544 ของอาจารย์โอ๋ (เสวิญ · OnePersonCEO) เราพบว่าผู้บริหารไม่ได้ต้องการนั่งฟังทฤษฎีเขียนโค้ดยาวเหยียด แต่ต้องการสนามซ้อมที่ปลอดภัยก่อนสั่งงานจริง — 3-Brain OS Interactive Academy จึงย่อทุกบทเป็นคลิปสั้น 3 นาทีที่มี Video Pause & Check, เกมจำลอง 8 เกมให้ลองพลาดในห้องซ้อม (เช่น กด Reject คำสั่งลบไฟล์, จับ 4 Blunder, ลาก Slider ผ่ากำไร 399 บ./ชิ้น, เดินสายปลั๊ก 4 ชิ้น) แล้วปิดท้ายด้วยโจทย์ IDE Boss บน Google Antigravity IDE พร้อมชุดไฟล์ Starter Kit ปรับแต่งตามธุรกิจคุณอัตโนมัติ',
      threeBrains: [
        {
          brain: 'สมองที่ 1 · Memory & Human Edge (Act I)',
          role: 'ห้องนักบินปลอดภัย + Inbox P.A.R.A. + เข็มทิศ 20%',
          description:
            'กั้นรั้ว Workspace Isolation บน Google Antigravity IDE เคลียร์หัวลง 00-Inbox ด้วย 6 Bullet Signifiers และล็อก 20% Human Edge คู่ Life Pulse (เงิน · เวลา · สุขภาพ)',
        },
        {
          brain: 'สมองที่ 2 · AI Production Factory (Act II)',
          role: 'รัฐธรรมนูญ AGENTS.md + SKILL.md + 3 เอเจนต์ทำเงิน',
          description:
            'วางกฎหมายบ้าน AGENTS.md 5 หมวด แพ็กฝีมือ SKILL.md ลด Token 85% และเดินสายพาน 3 เอเจนต์ปั้น Ebook, Course และคอนเทนต์จากบันทึกเดียว',
        },
        {
          brain: 'สมองที่ 3 · CEO Orchestrator & RAG (Acts III–IV)',
          role: 'Unit-First Watchdog + ปลั๊ก 4 ชิ้น + Vibe Coding 5 ด่าน',
          description:
            'ผ่ากำไรบาทต่อชิ้น (Paid POAS vs Blended POAS) วางพิมพ์เขียว 4+1 เชื่อมคลัง RAG 4 Metadata และเดินเครื่องรูทีน 10 นาที/วัน + 30 นาทีวันอาทิตย์',
        },
      ],
      deliverables: [
        {
          title: '1. ภารกิจ Interactive ครบ 13 บท (Prologue + Acts I–IV)',
          detail:
            'ครบทั้งคลิปสั้น 3 นาที, Video Pause & Check, Concept Cards 3 จังหวะ (Hook · Mechanism · Example) และโจทย์ IDE Boss Prompt ภาษาไทย',
        },
        {
          title: '2. ห้องปฏิบัติการ 8 Mini-Games จำลองสถานการณ์จริง',
          detail:
            'ฝึกกด Accept/Run/Reject, จัด Inbox Tornado, แยกงาน 20/80, จับผิด AGENTS.md, ประกอบ SKILL.md, ผ่ากำไร Profit Lab, เดินปลั๊ก 4 ชิ้น, กรอง RAG และตรวจ 5 Smoke Tests',
        },
        {
          title: '3. Personal 3-Brain Starter Kit Generator (.ZIP)',
          detail:
            'กรอกชื่อแบรนด์ ตัวเลขราคา-ต้นทุน และคำต้องห้ามของคุณ แล้วดาวน์โหลดชุดไฟล์ AGENTS.md, SKILL.md, Watchdog และ Vibe Prompts ไปเปิดใน Google Antigravity IDE ได้ทันที',
        },
        {
          title: '4. เรดาร์วัดความพร้อม 4 แกน + 8 เหรียญตรา + ใบรับรอง CEO',
          detail:
            'ติดตาม XP, Streak รายวัน และความพร้อมทั้ง IDE Safety, Brain 1 Clarity, Brain 2 Production และ Brain 3 CEO แบบเห็นผลจริง',
        },
      ],
      whoIsFor: [
        'เจ้าของธุรกิจและผู้ประกอบการคนเดียวที่อยากใช้ Google Antigravity IDE สร้างระบบทำงานครบวงจรโดยไม่ต้องเขียนโค้ดเอง',
        'คนที่เบื่อคอร์สวิดีโอยาวๆ แล้วอยากลงมือเล่นเกมฝึกตัดสินใจและสั่ง AI ทำงานจริงทีละขั้น',
        'ผู้ที่อ่านซีรีส์หนังสือ OnePersonCEO แล้วต้องการสนามฝึก Interactive + Starter Kit ไปติดตั้งใช้งานในกิจการทันที',
      ],
      whoIsNotFor: [
        'นักพัฒนาซอฟต์แวร์ระดับลึกที่ต้องการเรียนการเขียนคอมไพเลอร์หรือโครงสร้างพื้นฐานเซิร์ฟเวอร์ระดับ Kernel',
        'ผู้ที่ไม่ต้องการเปิด Google Antigravity IDE หรือไม่ยอมกรอกตัวเลขต้นทุน-ราคาขายจริงของธุรกิจตัวเอง',
      ],
      pricingTiers: [
        {
          id: 'tb-tier-selfpaced',
          name: 'Self-Paced Academy + Starter Kit',
          badge: 'เริ่มต้นทันที',
          price: '2,900 บ.',
          originalPrice: '4,900 บ.',
          description:
            'เข้าใช้งาน 3-Brain OS Interactive Academy ครบ 13 ภารกิจ 8 เกม + Personal Starter Kit Generator ตลอดชีพ',
          features: [
            'ปลดล็อกครบทั้ง 13 ภารกิจ (คลิปสั้น + Concept Deck + 8 เกม + IDE Boss)',
            'สร้างและดาวน์โหลดชุด Starter Kit (.ZIP) เฉพาะแบรนด์ของคุณไม่จำกัดครั้ง',
            'รับสไลด์สรุปและอัปเดตเวอร์ชันใหม่ฟรีตลอดชีพ',
          ],
        },
        {
          id: 'tb-tier-live-workshop',
          name: 'Live Workshop 1 วัน + Academy',
          badge: 'คุ้มที่สุด · แนะนำ',
          price: '9,900 บ.',
          originalPrice: '15,900 บ.',
          description:
            'เรียนสดแบบลงมือทำจริงเต็มวันพร้อมอาจารย์โอ๋ในโหมด Presenter + รับสิทธิ์เข้า Academy และคลังไฟล์ทั้งหมด',
          features: [
            'สิทธิประโยชน์ครบทุกอย่างในแพ็ก Self-Paced Academy + Starter Kit',
            'เวิร์กช็อปสด 1 วันเต็ม: พาติดตั้งโฟลเดอร์ my-3brain-os, รัน IDE Boss และดีบักหน้างานจริง',
            'ตรวจโครงสร้าง AGENTS.md, SKILL.md และตัวเลข Unit-First Profit Lab ของธุรกิจคุณในห้อง',
            'เข้ากลุ่มอัปเดตเทมเพลตและถาม-ตอบหลังจบคลาส 30 วัน',
          ],
          highlighted: true,
        },
        {
          id: 'tb-tier-exec-audit',
          name: 'Executive Implementation & 1-on-1 Audit',
          badge: 'รับจำนวนจำกัด',
          price: '29,000 บ.',
          originalPrice: '45,000 บ.',
          description:
            'วางสถาปัตยกรรมสมอง 3 ชั้น, Area Orchestrator และตัวชี้วัดกำไรเฉพาะธุรกิจแบบส่วนตัวกับอาจารย์โอ๋',
          features: [
            'สิทธิประโยชน์ครบทุกอย่างในแพ็ก Live Workshop 1 วัน + Academy',
            'Private 1-on-1 Architecture & Profit Audit 2 ครั้ง (ครั้งละ 90 นาที)',
            'ช่วยออกแบบ SKILL.md เฉพาะทาง, โครงสร้างคลังความจำ RAG และกฎ Watchdog ให้ตรงรุ่นสินค้าจริง',
            'ตรวจรับ 5 Smoke Tests พร้อมส่งมอบระบบที่เดินเครื่องได้ทันทีในกิจการของคุณ',
          ],
        },
      ],
      guarantee:
        'รับประกันความเข้าใจและใช้งานได้จริง 7 วัน — หากทดลองเล่น Prologue และ Act I แล้วรู้สึกว่าไม่เหมาะกับสไตล์การทำงาน แจ้งทีมงานขอคืนเงินเต็มจำนวน 100%',
      faqs: [
        {
          id: 'tb-faq-1',
          question: 'ไม่จบสายไอที ไม่เคยเขียนโค้ดมาก่อน เล่นและทำตามได้จริงไหม?',
          answer:
            'ได้ 100% ครับ คอร์สนี้ออกแบบโดยอาจารย์โอ๋ (เสวิญ) จากมุมมองผู้บริหารธุรกิจ 25 ปี ไม่ใช่โปรแกรมเมอร์ ทุกภารกิจใช้เกมจำลองให้เข้าใจตรรกะก่อน แล้วค่อยนำ Prompt ภาษาไทยไปวางใน Google Antigravity IDE พร้อมอ่าน Visual Diff ตามเช็กลิสต์ทีละขั้นครับ',
        },
        {
          id: 'tb-faq-2',
          question: 'รูปแบบการเรียนต่างจากคอร์สวิดีโอออนไลน์ทั่วไปอย่างไร?',
          answer:
            'เราไม่ปล่อยให้คุณนั่งดูคลิปยาว 30 นาทีแล้วลืมครับ แต่ใช้จังหวะ 3-7-2: ดูคลิปสั้น 3 นาทีพร้อมคำถามหยุดคิด, เล่น Mini-Game 5 นาทีเพื่อฝึกตัดสินใจจริง (เช่น ยิงแอด, คัด Inbox, จับผิด AI) แล้วลงมือทำ IDE Boss 2 นาทีบนเครื่องของคุณเองครับ',
        },
        {
          id: 'tb-faq-3',
          question: 'ต้องเตรียมคอมพิวเตอร์สเปกแรงหรือเสียค่าซอฟต์แวร์แพงๆ เพิ่มไหม?',
          answer:
            'ใช้คอมพิวเตอร์โน้ตบุ๊กทั่วไปที่ติดตั้ง Google Antigravity IDE และเบราว์เซอร์สมัยใหม่ก็เริ่มได้ทันทีครับ ส่วนไฟล์ Starter Kit ที่สร้างจาก Academy เป็น Markdown มาตรฐานเปิดที่เบาและเป็นกรรมสิทธิ์ของคุณ 100% ครับ',
        },
      ],
    },
    launchPosts: [
      {
        id: 'tb-post-fb',
        channel: 'facebook',
        label: 'Facebook Launch Post',
        title: 'คอร์ส AI ยุคใหม่ไม่ควรให้คุณนั่งดูวิดีโอ 5 ชั่วโมงแล้วเปิดคอมไม่ถูก — ขอแนะนำ 3-Brain OS Interactive Academy',
        hook: 'หลายคนซื้อคอร์ส AI มาดองไว้เต็มเครื่อง เพราะดูวิดีโอไป 20 นาทีก็ง่วง พอถึงเวลาต้องเปิดโปรแกรมจริงกลับกลัวกดผิดจนไฟล์ในเครื่องพัง',
        body: 'ผม (อาจารย์โอ๋ · เสวิญ) เลยรื้อรูปแบบคอร์สออนไลน์แบบเดิมทิ้ง แล้วสร้าง “3-Brain OS Interactive Academy” ที่เปลี่ยนการเรียนรู้ให้เป็นระบบ Hybrid 13 ภารกิจ:\n\n1️⃣ คลิปสั้นตอนละ 3 นาที + คำถาม Pause & Check กันดูผ่านๆ\n2️⃣ 8 เกมจำลองสถานการณ์จริง — ฝึกกด Accept/Run/Reject กันเครื่องพัง, แยก Inbox Tornado, จับ 4 Blunder ใน AGENTS.md, ประกอบ SKILL.md, ผ่าตัวเลข 399 = 140 + 40 + 120 + 99 บาท/ชิ้น และดีบัก 5 Smoke Tests\n3️⃣ ลงมือสั่งงานจริงบน Google Antigravity IDE ด้วยภาษาไทยล้วน (ไม่ต้องจบสายไอที) พร้อมโหลด Starter Kit (.ZIP) เฉพาะแบรนด์ของคุณกลับไปใช้ได้เลย',
        cta: 'ใครอยากลองสัมผัสประสบการณ์เรียน AI แบบเล่นเกม + ลงมือสร้างสมอง 3 ชั้นจริง ทักแชตหรือพิมพ์ “3Brain” เพื่อดูแผนที่ทั้ง 13 ภารกิจได้เลยครับ',
      },
      {
        id: 'tb-post-tiktok',
        channel: 'tiktok-reels',
        label: 'TikTok / Reels 60s Script',
        title: 'เลิกดูคอร์ส AI แบบหลับคาจอ! นี่คือคอร์สที่มี “8 เกมจำลอง + สั่งงาน Antigravity IDE” ในหน้าเดียว',
        hook: '[0–3 วิ] ซื้อคอร์ส AI ทีไร ดูวิดีโอจบแต่ไม่กล้ากดรันจริงบนคอมใช่ไหมครับ?',
        body: '[4–32 วิ] ใน 3-Brain OS Interactive Academy คุณไม่ได้แค่นั่งดูคลิปครับ ทุกบทใช้สูตร 3-7-2: ดูคลิปสั้น 3 นาที, เล่น Mini-Game 5 นาที — เช่น เกมจับคำสั่งอันตรายในห้องนักบิน Antigravity, เกมจับผิด AI ที่เกือบพาโดนฟ้อง, และ Profit Lab ผ่ากำไร 399 บาท/ชิ้น แยก Paid POAS ออกจาก Blended POAS ให้เห็นชัดก่อนเสียเงินยิงแอดจริง\n[33–50 วิ] พอผ่านเกมก็เอา Prompt ภาษาไทยไปวางใน Google Antigravity IDE ของคุณ พร้อมดาวน์โหลด Starter Kit (.ZIP) ที่กรอกชื่อแบรนด์คุณให้เรียบร้อยแล้ว',
        cta: '[51–60 วิ] คอมเมนต์ “สมอง3ชั้น” หรือกดลิงก์หน้าโปรไฟล์เพื่อเข้าทดลองสนามซ้อม Interactive ได้เลยครับ',
      },
      {
        id: 'tb-post-line',
        channel: 'line-oa',
        label: 'LINE OA Broadcast',
        title: 'เปิดประตูแล้ว! 3-Brain OS Interactive Academy (คลิปสั้น + 8 เกมจำลอง + Google Antigravity IDE Lab)',
        hook: 'สวัสดีครับทุกท่าน อาจารย์โอ๋ (เสวิญ) เปิดตัวคอร์สปฏิวัติการเรียน AI แบบ Interactive เต็มรูปแบบแล้ววันนี้ครับ',
        body: 'คอร์สนี้ไม่ได้มีแค่วิดีโอนั่งฟังเฉยๆ แต่ผสาน 3 กลไกในหน้าจอเดียว:\n✅ คลิปสั้น 3 นาที + Video Pause & Check สรุปแก่นชัดไม่อ้อมค้อม\n✅ 8 Mini-Games จำลองหน้างานจริง (ตั้งแต่จัด P.A.R.A., กันข้อมูลหลุด, ผ่ากำไร 399 บ./ชิ้น, เดินปลั๊ก 4 ชิ้น ไปจนถึงกรอง RAG)\n✅ IDE Boss Lab บน Google Antigravity IDE + แจกไฟล์ Starter Kit (.ZIP) เฉพาะธุรกิจคุณ\n\nเลือกรับได้ทั้งแบบ Self-Paced (2,900 บ.), Live Workshop 1 วัน + Academy (9,900 บ.) หรือ Executive 1-on-1 Audit (29,000 บ.) ครับ',
        cta: 'กดปุ่มด้านล่างหรือพิมพ์ “ดูรายละเอียด 3-Brain” เพื่อรับตัวอย่างบทนำและแผนที่ 13 ภารกิจครับ',
      },
      {
        id: 'tb-post-email',
        channel: 'email',
        label: 'Email Newsletter',
        title: 'Subject: ทำไมคอร์สนี้ถึงไม่ให้คุณนั่งดูวิดีโอยาวๆ (เปิดตัว 3-Brain OS Interactive Academy)',
        hook: 'สวัสดีครับผู้อ่าน OnePersonCEO — ปัญหาใหญ่ที่สุดของคอร์ส AI คือ “ดูแล้วเข้าใจ แต่พอเปิดหน้าจอจริงไม่กล้าลงมือทำ”',
        body: 'จากประสบการณ์บริหารธุรกิจกว่า 25 ปี ผมออกแบบ “3-Brain OS Interactive Academy” ให้เป็นห้องปฏิบัติการแบบ Hybrid แทนการดูวิดีโอทางเดียว:\n\n- Prologue & Act I (บทนำ–บทที่ 3): ฝึกกั้นรั้ว Google Antigravity IDE, กด Accept/Run/Reject อย่างปลอดภัย, จัด 00-Inbox P.A.R.A. และล็อก 20% Human Edge\n- Act II (บทที่ 4–6): วางรัฐธรรมนูญ AGENTS.md, แพ็ก SKILL.md ลด Token จาก 3,200 เหลือ 420 และเดินสายพาน 3 เอเจนต์\n- Act III (บทที่ 7–10): เลื่อนขั้นเป็น Area, ผ่ากำไร 399 = 140 + 40 + 120 + 99 บ./ชิ้น (Paid POAS 1.83x vs Blended POAS 2.43x), วาง Orchestrator 4+1, ต่อปลั๊ก 4 ชิ้น และกรองคลัง RAG\n- Act IV (บทที่ 11–12): สั่งสร้างด้วย Vibe Coding 5 ขั้น ตรวจ 5 Smoke Tests และเดินเครื่องรูทีน 10 นาที/วัน\n\nทุกภารกิจจบใน 10 นาทีด้วยสูตร คลิปสั้น 3 นาที + เกมจำลอง 5 นาที + สั่งงาน IDE จริง 2 นาที พร้อมปุ่มดาวน์โหลด Starter Kit (.ZIP) สำหรับแบรนด์ของคุณครับ',
        cta: 'เข้าชมรายละเอียดแพ็กเกจ Self-Paced (2,900 บ.) และ Live Workshop (9,900 บ.) ได้เลยครับ',
      },
    ],
    starterKitFiles: buildAcademyStarterKitFiles(),
    teachingKit: {
      instructorChecklist: [
        'เปิดหน้า /three-brain-academy?mode=presenter บนจอกลางเพื่อปลดล็อกทั้ง 13 ภารกิจและซ่อนแถบ XP สำหรับฉายสด',
        'เปิดคู่มือหน้าจอจริง 14 นาที (/antigravity-quickstart) และโหมดสตูดิโอ (/antigravity-quickstart?mode=studio) เพื่อตรวจ Teleprompter 12 ช็อตและไฟล์แจก Starter Kit 6 ไฟล์ให้พร้อมก่อนเริ่มคลาส',
        'ตรวจสอบสไลด์ SVG ทั้ง 2 ใบ (/api/uploads/three-brain-os-master-diagram.svg และ project-to-area-orchestrator-rag.svg) และภาพหน้าจอ IDE ให้คมชัดก่อนเริ่มคลาส',
        'ให้ผู้เรียนทุกคนสร้างโฟลเดอร์ my-3brain-os แยกเดี่ยวในเครื่องก่อนเปิด Google Antigravity IDE (ห้ามเปิดโฟลเดอร์ Home/Desktop)',
        'เตรียมไฟล์ Starter Kit (.ZIP) ประจำคอร์สและทดสอบการกรอกโปรไฟล์ + ดาวน์โหลดล่วงหน้า',
      ],
      roomEquipment: [
        'โปรเจกเตอร์หรือจอ LED ความละเอียด Full HD ขึ้นไป (เพื่อให้เห็นตัวอักษรใน Visual Diff และ Profit Lab ชัดเจน)',
        'Wi-Fi ความเร็วสูงและปลั๊กพ่วงประจำทุกโต๊ะสำหรับเปิด Google Antigravity IDE และหน้าเว็บ Interactive Academy พร้อมกัน',
        'ไมโครโฟนไร้สายสำหรับวิทยากรเดินตรวจหน้าจอผู้เรียนช่วงทำ IDE Boss',
      ],
      liveDemoSteps: [
        '[Presenter Mode] เข้าลิงก์ /three-brain-academy?mode=presenter เพื่อให้สามารถกระโดดข้ามไปยัง ch0–ch12 และสาธิตแต่ละเกมสดบนจอใหญ่ได้ทันที',
        '[Quickstart 14 นาที · /antigravity-quickstart & ?mode=studio] พาผู้เรียนมือใหม่ดูคู่มือหน้าจอจริง 12 ช็อต (3 โซน · 3 Modality · Request Review) และเปิด Live Preview / แจก Starter Kit (.zip) 6 ไฟล์ของแอป OnePersonCEO Mini Profit & Idea Desk',
        '[Video Pause & Check Cues] ในแต่ละบท เปิดคลิปสั้น 3 นาทีแล้วกด Pause ตรงคำถามกลางคลิป ให้ผู้เรียนทั้งห้องยกมือโหวตตัวเลือกก่อนเฉลยเพื่อกระตุ้นการคิด',
        '[Game 1–2 Cues · Cockpit & Inbox Tornado] สาธิตการกด Reject คำสั่ง rm -rf / .env ใน Game 1 แล้วแข่งคัดการ์ด 6 Bullet Signifiers ลง 5 กล่อง P.A.R.A. ใน Game 2',
        '[Game 3–4 Cues · 20/80 Pulse & Guardrail Shield] ให้ผู้เรียนช่วยกันแยกงาน 20% Human Edge ใน Game 3 และช่วยจับ 4 Blunder ใน Game 4 (ชื่อจริง, จบสายไอที, พาดพิงแพลตฟอร์ม, ข้าม HITL)',
        '[Game 5A–5B Cues · SKILL.md & 3-Agent Factory] แสดงการลด Token จาก 3,200 เหลือ 420 ใน Game 5A และเดินสายพาน 1 ไอเดียเป็น 3 สินทรัพย์ใน Game 5B',
        '[Game 6 Cue · Unit-First Profit Lab] เปิดตัวเลขตั้งต้น 399 = 140 + 40 + 120 + 99 (กำไร 5,160 บ./วัน หรือ 154,800 บ./เดือน) แล้วลาก Slider ค่าแอดให้เกิน 120 บ. เพื่อโชว์ Watchdog ร้องเตือน Paid POAS ทั้งที่ Blended POAS ยังดูสูง',
        '[Game 7A–7B Cues · Orchestrator & 4-Plug Simulate Run] จับคู่ Anthropic 5 Patterns ใน Game 7A แล้วกดปุ่ม Simulate Run ใน Game 7B พากย์สด: Trigger -> RAG -> Router -> Agents -> Evaluator -> Reverse Bridge (CEO Approve)',
        '[Game 8A–8C Cues · RAG Detective, 5 Smoke Tests & Boss Run] แสดงอาการ AI ตอบราคาเก่าเมื่อไม่กรอง date_status: archived ใน Game 8A ไล่ซ่อม 5 Smoke Tests ใน Game 8B และปิดด้วยรูทีน 10 นาที/วัน + อาทิตย์ 30 นาทีใน Game 8C',
      ],
      thirtyDayRoadmap: [
        {
          week: 'สัปดาห์ที่ 1 · รั้วปลอดภัย & สมองที่ 1',
          focus: 'ติดตั้ง Workspace Isolation, จัด P.A.R.A. 5 กล่อง และถอด Brand Bible 20%',
          tasks: [
            'ตั้งโฟลเดอร์ my-3brain-os และผ่าน Game 1–3 ใน Academy',
            'จดข้อมูลเข้า 00-Inbox/daily-capture.md ต่อเนื่อง 7 วันด้วย 6 Bullet Signifiers',
            'สัมภาษณ์ Interviewer AI เพื่อสร้างไฟล์ 02-Areas/brand-bible.md ฉบับจริง',
          ],
        },
        {
          week: 'สัปดาห์ที่ 2 · รัฐธรรมนูญ & สมองที่ 2 ผลิตงาน',
          focus: 'วาง AGENTS.md, แพ็ก SKILL.md 2 ชิ้น และเดินสายพาน 3 เอเจนต์',
          tasks: [
            'ปรับแต่งและติดตั้ง AGENTS.md ที่รากโปรเจกต์ให้ครบ 5 หมวด AAIF',
            'ติดตั้ง brand-content-writer SKILL.md และผลิตชุดคอนเทนต์หรือโครงอีบุ๊กแรกโดยคง 20% Human Edge',
          ],
        },
        {
          week: 'สัปดาห์ที่ 3 · สมองที่ 3 ระดับ CEO & RAG',
          focus: 'ติดตั้ง Watchdog บาทต่อชิ้น, ปลั๊ก 4 ชิ้น และคลัง RAG 4 ป้าย Metadata',
          tasks: [
            'กรอกตัวเลขสินค้าจริงลงใน unit-first-ads-watchdog SKILL.md และตั้งเกณฑ์ Paid POAS',
            'ติดป้าย Metadata 4 ช่องให้ไฟล์สำคัญใน 02-Areas และ 03-Resources พร้อมแยก archived',
          ],
        },
        {
          week: 'สัปดาห์ที่ 4 · Vibe Coding & รูทีน CEO ยั่งยืน',
          focus: 'ตรวจรับ 5 Smoke Tests และวิ่งครบจังหวะ 10 นาที/วัน + อาทิตย์ 30 นาที',
          tasks: [
            'รัน 5 Smoke Tests ใน Planning Mode บน Google Antigravity IDE จนผ่านครบทุกด่าน',
            'ทำ Sunday Review 30 นาทีแรก: ย้ายงานจบเข้า 04-Archives และเขียน Post-Mortem ป้อนกลับเข้า RAG',
          ],
        },
      ],
      upsellBridgeTitle:
        'ต่อยอดสู่ Executive Implementation & 1-on-1 Architecture Audit (หรือระบบ Enterprise 3-Brain)',
      upsellBridgeScript:
        'ขอแสดงความยินดีกับทุกท่านที่ผ่านครบทั้ง 13 ภารกิจ 8 เกม และดาวน์โหลด Personal 3-Brain Starter Kit (.zip) เรียบร้อยแล้วครับ ตอนนี้คุณมีทั้งพิมพ์เขียว สกิล และมาตรฐานคุมกำไรระดับบาทต่อชิ้นอยู่ในมือแล้ว — สำหรับเจ้าของธุรกิจที่อยากให้ผมเข้าไปช่วย Audit ตัวเลข Watchdog, ออกแบบ SKILL.md เฉพาะทาง และเชื่อมระบบ RAG กับข้อมูลจริงของบริษัทแบบ 1-on-1 สามารถนัดหมายเข้าสู่โปรแกรม Executive Implementation (29,000 บ.) เพื่อเดินเครื่องเต็มระบบในกิจการของคุณได้ทันทีครับ',
    },
  }
}
