import type { SeedBookChapterData } from '../profitEngine/types';

export const BRAIN_STUDIO_PARA_CH11: SeedBookChapterData = {
    id: '2026bs05-9a4a-4b20-9000-000000000011',
    chapterNo: 11,
    title: 'บทที่ 11: สั่งสร้างสมอง 3 ชั้นบน Antigravity แบบไม่เขียนโค้ด',
    keyTakeaways: [
        '- การสั่งสร้าง “My 3-Brain OS” เป็นของตัวเองคือหัวใจของหลัก “อธิปไตยและกรรมสิทธิ์ (Sovereign Ownership)” ในปรัชญา OnePersonCEO — คุณเป็นเจ้าของฐานข้อมูล กฎ และคลังปัญญา 100% ไม่ใช่ผู้เช่าแพลตฟอร์มตลอดชีวิต',
        '- เจ้าของธุรกิจที่ไม่จบสายไอทีสั่งสร้างระบบสมอง 3 ชั้นส่วนตัวบน Google Antigravity IDE ได้ด้วย Vibe Coding 5 ขั้นตอนบนจังหวะ Planning Mode → Agent Mode → Visual Diff (Accept / Run)',
        '- ลำดับสร้างที่ปลอดภัยและข้อมูลไม่ตีกันคือ ฐานข้อมูล P.A.R.A. + ปลั๊กเชื่อม 3 สมอง → API 7 โหมดพร้อมตัวซ่อม JSON → Area Orchestrator + RAG Indexer → หน้าจอและโฟลเดอร์ .agents/ → Smoke Test 5 ด่าน',
        '- กฎห้ามเขียนทับไฟล์ข้อมูลจริงตั้งแต่คำสั่งแรกและการตรวจแถบสีเขียว–แดง Visual Diff ทุกครั้ง ทำให้ต่อเติมระบบได้ตลอดชีวิตโดยบันทึกสมองไม่สูญหาย',
    ].join('\n'),
    keyTerminology: [
        '- Vibe Coding (การสั่งสร้างซอฟต์แวร์ด้วยภาษามนุษย์): การกำกับสถาปัตยกรรม ความต้องการ และกฎธุรกิจด้วยภาษาไทยให้ผู้ช่วย AI อย่าง Google Antigravity IDE เขียนและประกอบระบบให้แทนการพิมพ์โค้ดเอง',
        '- Smoke Test (การทดสอบเบื้องต้นครบวงจร): การจำลองใช้งานฟังก์ชันสำคัญทุกจุดแบบเร็วหลังสร้างหรือแก้ระบบ เพื่อตรวจว่าทุกส่วนเชื่อมกันจริงและแผนสำรองทำงานครบก่อนนำไปใช้หน้างาน',
    ].join('\n'),
    content: `ตลอดยี่สิบห้าปีในสนามธุรกิจ ตั้งแต่บริหารบริษัทซอฟต์แวร์สามมิติ บริษัทร่วมทุนกับเครือชินวัตรและทีวีไดเร็ค สตาร์ทอัพ จนถึงวันนี้ที่คุมธุรกิจคนเดียว คำถามที่ผู้ประกอบการยกมือถามผมบ่อยที่สุดคือ *“อาจารย์โอ๋ครับ ผมไม่ได้จบสายไอที ไม่รู้ภาษาโปรแกรมเลย จะสร้างระบบสมองสามชั้นใช้เองได้จริงหรือครับ?”*

ความจริงคือ **ตัวผมเองก็ไม่ได้จบสายไอที และไม่เคยนั่งพิมพ์โค้ดเองทีละตัวอักษรเหมือนกันครับ** ตั้งแต่ปี พ.ศ. 2544 ผมทำหน้าที่วางโจทย์ คุมมาตรฐาน และตรวจรับผลลัพธ์ ส่วนงานประกอบระบบทั้งหมดในยุคนี้ **Google Antigravity IDE** รับจบให้ได้ทั้งหมด ที่สำคัญยิ่งกว่าความสะดวกคือหลัก **อธิปไตยและกรรมสิทธิ์ (\`Sovereign Ownership\`)** ของ OnePersonCEO — การสั่งสร้างระบบสมอง 3 ชั้นขึ้นบนเครื่องและคลังข้อมูลของคุณเอง ทำให้คุณเป็น “เจ้าของที่ดินและเครื่องจักร 100 เปอร์เซ็นต์” ไม่ต้องเป็นเพียงผู้เช่าแอปภายนอกที่อาจเปลี่ยนกติกา ขึ้นราคา หรือล็อกข้อมูลความจำชีวิตคุณไว้ข้างในเมื่อไรก็ได้

ทางลัดเปลี่ยนพิมพ์เขียวทั้งเล่มให้เป็นเว็บแอปส่วนตัวคือ **Vibe Coding** (การสั่งสร้างซอฟต์แวร์ด้วยภาษามนุษย์โดยเจ้าของคุมโครงสร้างและตรวจรับงาน) แต่จุดพลาดของมือใหม่คือโยนคำสั่งเดียวสั้นๆ ว่า *“สร้างระบบสมอง 3 ชั้นให้หน่อย”* ซึ่งมักได้แอปที่ข้อมูลตีกันและพังเวลาเจอภาษาไทยยาวๆ เคล็ดลับจริงคือการ **ป้อนคำสั่ง 5 ขั้นตอนทีละชั้น** บนจังหวะมาตรฐานของ Antigravity IDE คือเริ่มใน **\`Planning Mode\`** ให้ AI เสนอแผนมาตรวจก่อน แล้วค่อยสลับเป็น **\`Agent Mode\`** ลงมือเขียนไฟล์ และอ่าน **\`Visual Diff\`** ก่อนกด **\`Accept / Run\`** บทนี้ผมคัดชุดคำสั่งพร้อมใช้งานทั้ง 5 ขั้นมาให้ครบ ตั้งแต่ฐานข้อมูลและปลั๊กเชื่อมระบบสามสมอง หน้าจอร่วมกับคลัง \`RAG\` จนถึงด่านทดสอบ **Smoke Test** (การทดสอบเบื้องต้นครบวงจร) ครบทั้งห้าสถานการณ์จริงครับ

## ชุดคำสั่งสร้างฐานข้อมูลและปลั๊กเชื่อมระบบสามสมอง

กลไกที่ทำให้ระบบสมองสามชั้นนิ่งตั้งแต่รากฐานคือ **การสร้างชั้นข้อมูลถาวรและสะพาน API หลังบ้านให้เสร็จก่อนหน้าจอแสดงผล** หากสั่งสร้างปุ่มกดก่อน AI จะตั้งชื่อช่องข้อมูลระหว่างสมอง 1 สมอง 2 และสมอง 3 ไม่ตรงกัน การเริ่มต้นทุกคำสั่งใน **\`Planning Mode\`** จึงบังคับให้ AI กางผังไฟล์และ \`Schema\` ให้เราตรวจเป็นภาษาไทยก่อนลงมือจริงใน **\`Agent Mode\`**

ขั้นตอนการสั่งงานช่วงแรกบน Google Antigravity IDE มีสี่ก้าวสั้นๆ ดังนี้ครับ

1. เปิดโฟลเดอร์โปรเจกต์ใหม่ที่กั้นรั้วเฉพาะงานนี้ (เช่น \`my-3brain-os\`) แล้วเลือก **\`Planning Mode\`** ใน \`Sidebar Chat\`
2. วาง **คำสั่งชุดแรก** ให้ AI เสนอแผนฐานข้อมูลกลางครบทั้ง 3 สมอง ตรวจกฎห้ามเขียนทับไฟล์เดิมแล้วจึงกดอนุมัติเข้า **\`Agent Mode\`**
3. อ่าน **\`Visual Diff\`** ทุกครั้งที่ระบบขอสร้างไฟล์ เช็กว่าอยู่ใต้โฟลเดอร์ \`my-3brain-os/\` แล้วกด **\`Accept\`** ส่วนคำสั่งติดตั้งใน \`Terminal\` ให้กด **\`Run\`**
4. สลับกลับมาที่ **\`Planning Mode\`** แล้วส่ง **คำสั่งชุดที่สอง** สร้าง API เอเจนต์ 7 โหมด ตัวซ่อม JSON และสะพาน \`Promote\` กับ \`Reverse Bridge\`

**คำสั่งชุดแรก — สร้างฐานข้อมูลกลาง P.A.R.A. และ Schema เชื่อม 3 สมอง:**

\`\`\`text
เริ่มใน Planning Mode ก่อน เสนอแผนไฟล์และ Schema เป็นภาษาไทยให้ฉันตรวจก่อนสลับเข้า Agent Mode

สร้างเว็บแอป Next.js (TypeScript + Tailwind CSS) ชื่อ "My 3-Brain OS"
โดยสร้างชั้นข้อมูลถาวรเก็บลงไฟล์ JSON ที่ data/brain_os_state.json
กฎเหล็ก: ห้ามเขียนทับไฟล์ data/brain_os_state.json เด็ดขาดหากมีอยู่แล้ว และห้ามแตะไฟล์นอกโฟลเดอร์โปรเจกต์นี้

สร้าง Schema ครบทั้ง 3 สมอง:
- BrainNote: id, category ('inbox'|'projects'|'areas'|'resources'|'archives'), title, summary, tags[], pinned, deadline, content (Markdown), createdAt, updatedAt
- FocusTask: id, text, owner ('me'|'ai'), status ('open'|'running'|'pending_approval'|'done'), delegationTarget ('auto-draft'|'ebook'|'course'|'content-seo'|'ads-watchdog'), resultNoteId, createdAt
- LifePulse: date, wealthScore (1-5), timeScore (1-5), healthScore (1-5), reflection
- AreaEngineRule: id, areaName, repeatableCount, provenRoiNote, sopSkillPath, riskCapBaht, activeStatus ('project'|'area')
- DelegationContract: taskId, paraCategory, delegationTarget, brandConstraints, deliverable, status, approvalRequired, briefSummary

สร้างฟังก์ชัน buildMasterBrainContext(state) เรียงความสำคัญ: Areas และ pinned=true -> Projects พร้อมเส้นตาย -> summary 1 บรรทัดของ Resources/Archives ติดป้าย [02-Areas / ชื่อเรื่อง]
สร้างข้อมูลตั้งต้น 3 ใบใน Areas (เข็มทิศ 3 เสาหลัก, Brand Bible, กฎกำไรบาทต่อชิ้น) พร้อม Visual Diff ให้ฉันกด Accept
\`\`\`

**คำสั่งชุดที่สอง — สร้าง API เอเจนต์ 7 โหมด ตัวซ่อม JSON และปลั๊ก Promote / Reverse Bridge:**

\`\`\`text
เริ่มใน Planning Mode เสนอแผน API Routes และตัวป้องกันข้อผิดพลาดให้ฉันตรวจก่อนเข้า Agent Mode

สร้างหลังบ้านโดยเก็บ API Key ใน .env.local เท่านั้น:
เส้นทาง /api/brain-ai รองรับ 7 โหมดโดยดึงบริบทจาก buildMasterBrainContext() ก่อนเสมอ:
- "auto-triage": แยกข้อความดิบหรือเสียงเป็น 1-4 การ์ดลง P.A.R.A. พร้อมเสนอ FocusTask 1 ข้อ ตอบเป็น JSON ล้วน
- "interview-next": ถามสไตล์พอดแคสต์ทีละ 1 ข้อเท่านั้น รวม 4-5 รอบ
- "interview-synthesize": สังเคราะห์บทสัมภาษณ์เป็นโน้ต Markdown ห้ามแต่งข้อมูลเกินจริง
- "decision-filter": เทียบโจทย์กับ Areas/Projects จริง คืน alignmentScore (0-100), wealthImpact, timeImpact, healthImpact, verdict ('do-self'|'delegate-ai'|'say-no'), nextStep 24 ชม.
- "connection-spark": จับคู่โน้ตข้ามกล่องรวม Archives เสนอ 3 ไอเดียพร้อม connectedFrom, whyItWorks, actionIdea
- "organize": ใช้ Delimited Format (TITLE: / SUMMARY: / ---CONTENT---) กัน JSON พังกับภาษาไทยยาวๆ
- "ask-brain" และ "execute-focus-task": ตอบพร้อมอ้างอิง [จาก: กล่อง/ชื่อเรื่อง] และผลิตงานจริงลงคลัง

เส้นทางเชื่อมสมอง 2 และ 3:
- /api/brain-studio/promote: รับ DelegationContract ส่งต่อให้ Specialist Agent สร้างร่างงานใน 01-Projects
- /api/ceo-brain/reverse-bridge: ดึงรายการค้างสถานะ pending_approval พร้อม Brief สั้นสำหรับกดอนุมัติ 1 คลิก

บังคับสร้าง safeParseJsonObject() (ตัด code fence + ซ่อม newline พร้อม fallback) และ parseDelimitedTransform()
เสร็จแล้วตรวจ TypeScript ด้วย npx tsc --noEmit และส่งคำสั่งให้ฉันกด Run ใน Terminal
\`\`\`

## ชุดคำสั่งสร้างหน้าจอใช้งานและคลังความจำระดับซีอีโอ

กลไกช่วงที่สองคือ **การประกอบเครื่องยนต์สมองที่ 3 เข้ากับหน้าจอใช้งานและวางไฟล์แต่งสมองใน \`.agents/\`** เราจะสร้าง \`Area Orchestrator\` ที่มีตัวปลุกงาน ตัวจ่ายงาน และด่านตรวจเทียบกฎแบรนด์ คู่กับ \`RAG Indexer\` ที่หั่นข้อมูล 4 กองพร้อมติดป้าย Metadata 4 ช่องเพื่อตัดของหมดอายุออกก่อนคิด จากนั้นจึงสร้างหน้าจอที่เทความคิดได้ในสิบวินาทีและวางไฟล์ \`AGENTS.md\`, \`.agents/skills/\`, \`mcp_config.json\`, \`hooks.json\` ให้ Antigravity IDE โหลดอัตโนมัติ

ขั้นตอนปฏิบัติยังคงใช้จังหวะ **\`Planning Mode\` → ตรวจแผน → \`Agent Mode\` → \`Visual Diff (Accept / Run)\`** ต่อเนื่องใน **คำสั่งชุดที่สาม** และ **คำสั่งชุดที่สี่** ดังนี้ครับ

**คำสั่งชุดที่สาม — สร้าง Area Orchestrator กติกาเลื่อนขั้น 4 ข้อ และ RAG Indexer:**

\`\`\`text
เริ่มใน Planning Mode เสนอแผนสมองที่ 3 ให้ฉันตรวจก่อนเข้า Agent Mode

เพิ่มโมดูลสมองที่ 3 (CEO Systems Brain):
- Graduation Checker: ตรวจงานใน 01-Projects ครบ 4 เกณฑ์ (ทำซ้ำ 3 รอบ, Proven ROI, เขียนเป็น SOP/Skill ได้, คุมความเสี่ยงและจุดอนุมัติได้)
- Area Orchestrator (พิมพ์เขียว 4+1 & Anthropic 5 Workflow Patterns): มี Scheduler (รอบเช้า 07:00 น. / อาทิตย์ 20:00 น.), Router (จ่ายงานตาม Shared Contract) และ Evaluator Gate (เทียบ Brand Bible และ Guardrails ไม่ผ่านตีกลับแก้) โดยงานแตะงบโฆษณาหรือเผยแพร่สาธารณะต้องหยุดที่ pending_approval เสมอ
- คลังความจำ RAG Indexer (lib/ragMemory.ts): นำเข้า 4 กอง (02-Areas, 03-Resources, 04-Archives Post-Mortem, Daily Metrics 7 วันล่าสุด) หั่น Chunk ติดป้าย Metadata 4 ช่อง (para_bucket, brand_or_product, doc_type, date_status) และสร้าง retrieveContextForOrchestrator() ที่กรองตัด date_status = 'archived' ออกก่อนเสมอ
\`\`\`

**คำสั่งชุดที่สี่ — สร้างหน้าจอ 3-Brain Workspace และชุดไฟล์ .agents/:**

\`\`\`text
เริ่มใน Planning Mode เสนอผังหน้าจอและรายการไฟล์ .agents/ ให้ฉันตรวจก่อนเข้า Agent Mode

สร้างหน้าจอ /brain-studio แบบ Clean Executive Workspace:
- แถบซ้าย: ปุ่ม 5 กล่อง P.A.R.A. พร้อมจำนวนโน้ต
- ด้านบน: ช่องเทความคิดด่วน (พิมพ์ + ปุ่มอัดเสียง) และปุ่ม "ให้ AI คัดแยกลง P.A.R.A."
- แถบ 5 มุมมอง: "เคลียร์สมอง & Focus 20/80", "สัมภาษณ์ถอดสมอง", "กรองการตัดสินใจ", "จุดประกาย & ปั้นโปรเจกต์", "CEO Command Center (Area & RAG)"
- Focus Tasks แยกชัด "สมอง 1 ทำเอง (20%)" กับ "โยน AI (80%)" พร้อมปุ่ม "Promote & ให้ AI ลงมือทำ"
- แท็บ CEO Command Center แสดง Life Pulse, การ์ด Reverse Bridge ที่ค้าง pending_approval ให้กดอนุมัติ 1 คลิก, และช่องถามคลัง RAG พร้อมแสดงป้ายที่มา

พร้อมสร้างไฟล์แต่งสมองในโปรเจกต์:
- AGENTS.md (ที่รากโปรเจกต์): ล็อกตัวตนแบรนด์ กฎห้ามเขียนทับ data/brain_os_state.json และ .env.local บังคับ npx tsc --noEmit 0 error และห้ามใส่เลขนำหน้าหัวข้อ H2
- .agents/skills/how-to-book-writing/SKILL.md และ .agents/skills/unit-first-ads-planner/SKILL.md (มี YAML Frontmatter โหลดแบบ Progressive Disclosure และปลอดเลขนำหน้าหัวข้อ)
- ตัวอย่าง mcp_config.json และ hooks.json

ตรวจ npx tsc --noEmit ให้ผ่าน 0 error แล้วรันเซิร์ฟเวอร์จำลองให้ฉันกด Run เพื่อดูหน้าเว็บจริง
\`\`\`

## ด่านทดสอบระบบห้าสถานการณ์ก่อนนำมาใช้บริหารธุรกิจจริง

กลไกของ **Smoke Test** คือการจำลองสถานการณ์เสี่ยงจริง 5 จุดเพื่อยืนยันว่าตัว \`Fallback\` กันหน้าจอล่มทำงานได้จริง คลัง \`RAG\` ไม่หยิบของหมดอายุมาปน และงานสำคัญหยุดรอคนอนุมัติก่อนปล่อยออกไปหน้าบ้าน ขั้นตอนตรวจรับคือสลับเป็น **\`Agent Mode\`** ส่ง **คำสั่งชุดที่ห้า** ให้ AI รันทดสอบและรายงานผลใน \`Terminal\` จากนั้นลองกดใช้งานจริงตามตาราง 5 ด่านภายในสิบนาที หากพบจุดหลุดให้พิมพ์อาการเป็นภาษาไทยใน \`Sidebar Chat\` เพื่อให้ AI ซ่อมเฉพาะจุด

**คำสั่งชุดที่ห้า — รัน Smoke Test ครบ 5 สถานการณ์จริง:**

\`\`\`text
ใช้ Agent Mode ทดสอบระบบ My 3-Brain OS ทั้ง 5 ด่านแล้วสรุปผลจริงจาก Terminal ให้ฉันดู:
- ทดสอบ Voice & Text Inbox Auto-Triage: ส่งข้อความดิบผสม 3 เรื่อง (โปรเจกต์ + กฎแบรนด์ + ไอเดียคลิป) เข้า "auto-triage" -> ต้องแยกได้ 3 การ์ดตรงกล่องและ JSON ไม่พัง
- ทดสอบ Focus Split 20%/80%: สั่งรันงาน 'ai' 1 ข้อ -> ต้องผลิตชิ้นงานลงคลังและอัปเดตสถานะสำเร็จ
- ทดสอบ Promote ใต้ AGENTS.md & SKILL.md: สั่ง Promote 1 โน้ต -> ผลลัพธ์ต้องปลอดเลขหน้า H2 และตรงกฎแบรนด์
- ทดสอบ RAG กรอง Metadata: วางโน้ตโปรโมชันเก่า ('archived') คู่ของใหม่ ('active') -> retrieveContextForOrchestrator ต้องดึงเฉพาะ 'active' เท่านั้น
- ทดสอบ Reverse Bridge pending_approval: จำลอง Watchdog ขอปรับงบแอด -> ต้องค้าง pending_approval และขึ้นการ์ด Brief รอคนกดอนุมัติ 1 คลิก
หากด่านใดไม่ผ่าน ให้แก้แล้วรันซ้ำจนผ่านครบทั้ง 5 ด่าน
\`\`\`

| ด่านทดสอบ (Smoke Test) | สิ่งที่ต้องลองกดหรือส่งทดสอบ | อาการที่ต้องเห็นเมื่อระบบผ่าน |
| :--- | :--- | :--- |
| **Voice & Text Inbox Auto-Triage** | ส่งข้อความดิบ 3 เรื่องปนกันเข้า Inbox | แยกได้ 3 การ์ดตรงกล่อง P.A.R.A. และเสนอ Focus Task 1 ข้อโดย JSON ไม่พัง |
| **Focus Split 20%/80%** | กดสั่งงานป้ายโยน AI 80% ลงมือทำทันที | AI สร้างชิ้นงานเก็บลงคลังพร้อมลิงก์เปิดอ่านและอัปเดตสถานะอัตโนมัติ |
| **Promote ใต้ AGENTS.md & SKILL.md** | กด Promote 1 ไอเดียไปสร้างร่างงาน | ผลลัพธ์ตรงโทนแบรนด์ ไม่มีเลขนำหน้าหัวข้อย่อย และไม่ละเมิด \`AGENTS.md\` |
| **RAG กรอง Metadata 4 ช่อง** | เทียบโน้ตเก่า (\`archived\`) กับโน้ตใหม่ (\`active\`) | \`RAG\` หยิบเฉพาะเอกสาร \`active\` มาตอบ ไม่เอาข้อมูลหมดอายุมาปน |
| **Reverse Bridge pending_approval** | จำลองคำสั่งปรับงบแอดหรือเผยแพร่สาธารณะ | งานหยุดรอที่ \`pending_approval\` พร้อมการ์ด Brief ให้กดอนุมัติ 1 คลิก |

**ตัวอย่างคำสั่งซ่อมจุดหลุดใน Sidebar Chat:** หากทดสอบพบอาการภาษาไทยยาวๆ แล้วขึ้น \`JSON Parse Error\` เพียงพิมพ์ใน \`Sidebar Chat\` ว่า *“เวลาสั่ง action organize ด้วยข้อความภาษาไทยที่มีเครื่องหมายคำพูดหลายจุด หน้าจอขึ้น Error ช่วยแก้ parseDelimitedTransform() และเพิ่ม Fallback ให้แปลงครบโดยไม่ตัดข้อความกลางคัน แล้วรัน Smoke Test ด่านนั้นซ้ำให้ดู”* AI จะแก้และเปิด \`Visual Diff\` ให้คุณกด \`Accept\` ทันที

เมื่อผ่านครบทั้ง 5 ด่าน คุณจะได้ระบบปฏิบัติการสมอง 3 ชั้นที่เป็นกรรมสิทธิ์ของธุรกิจคุณเอง 100% ปรับแต่งเพิ่มได้ไม่จำกัดโดยเสียเพียงค่าเรียกใช้โมเดล AI ตามจริง แต่ระบบที่ดีที่สุดก็ไร้ความหมายหากไม่ถูกหยิบมาใช้ทุกวัน — ในบทสุดท้ายเราจะมาวาง **จังหวะบริหารรายวัน 10 นาที และรายสัปดาห์ 30 นาที** เพื่อให้ระบบนี้ผลิตเงินและคืนเวลาชีวิตให้คุณตลอดทั้งปีครับ`,
};
