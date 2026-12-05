import path from 'path';
import { readFile, writeFile } from 'fs/promises';
import { existsSync } from 'fs';
import { sanitizeBookContent } from './sanitize';
import type { Chapter, ChapterIndexItem, Project } from './localDb';

export const BOOK3_PREFACE_TIME_FREEDOM_V1_KEY = 'book3_preface_time_freedom_v1';

const BOOK3_PROJECT_ID = '2e815c60-8888-43a1-9a8b-69db9385025d';
const DEFAULT_PREFACE_CAPTION = 'คำนำ: จากประธานบริษัทที่เหนื่อยล้า สู่ผู้ควบคุมวงออเคสตรา AI 8 ตำแหน่ง';

async function readJsonArraySafe<T>(filePath: string): Promise<T[]> {
    try {
        if (!existsSync(filePath)) return [];
        const raw = await readFile(filePath, 'utf-8');
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function stripTags(html: string): string {
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function extractInlineIllustration(content: string): { src: string; caption: string } | null {
    if (!content) return null;
    const figureMatch = content.match(/<figure\b[^>]*>[\s\S]*?<\/figure>/i);
    const searchScope = figureMatch ? figureMatch[0] : content;
    const imgMatch = searchScope.match(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/i);
    if (!imgMatch || !imgMatch[1]) return null;

    const src = imgMatch[1].trim();
    const captionMatch = searchScope.match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i);
    const rawCaption = captionMatch ? stripTags(captionMatch[1]) : '';
    const caption = rawCaption || DEFAULT_PREFACE_CAPTION;
    return { src, caption };
}

function buildExpandedPrefaceHtml(illustration: { src: string; caption: string } | null): string {
    const figureBlock = illustration
        ? `<figure><img src="${illustration.src}" alt="${illustration.caption.replace(/"/g, '&quot;')}" /><figcaption>${illustration.caption}</figcaption></figure>`
        : '';

    const parts: string[] = [
        `<p>ตลอดเส้นทางการเขียนหนังสือมาแล้วถึง 2 เล่ม ตั้งแต่ <em>Minimalist Selfpreneur: ยิ่งทำน้อย ยิ่งรวยมาก</em> ที่วางรากฐานชีวิตและการสร้างธุรกิจตัวเบา ไปจนถึง <em>พลิกเกมการตลาดดิจิทัลด้วย Prompt AI</em> ที่ช่วยให้ผู้ประกอบการหลายคนเริ่มต้นสั่งงานปัญญาประดิษฐ์ได้อย่างคล่องแคล่ว ผมได้รับข้อความจากเจ้าของกิจการและผู้บริหารทั่วประเทศแทบทุกสัปดาห์ คำถามหนึ่งที่ถูกถามบ่อยที่สุดไม่ใช่ “AI ทำอะไรได้บ้าง?” แต่เป็นคำถามที่ลึกและเจ็บปวดกว่านั้นมากครับ</p>`,

        `<blockquote><p>“อาจารย์โอ๋ครับ วันนี้ทุกคนในตลาดก็ใช้ ChatGPT พิมพ์ Prompt (ชุดคำสั่งสำหรับสื่อสารกับ AI) เป็นกันหมดแล้ว ยิงแอดก็แพงขึ้น ขายบนแพลตฟอร์มตลาดกลาง (Marketplace) ก็โดนหักค่าธรรมเนียมจนแทบไม่เหลือกำไร เราจะสร้างความได้เปรียบที่ยั่งยืนได้อย่างไร โดยที่ไม่ต้องกลับไปนั่งทำงานหามรุ่งหามค่ำเหมือนเป็นลูกจ้างบริษัทตัวเองอีก?”</p></blockquote>`,

        `<p>คำถามนี้แทงใจดำคนทำธุรกิจแทบทุกคน เพราะเหตุผลตั้งต้นที่เราทุกคนยอมเสี่ยงลาออกจากงานประจำ มาเปิดบริษัทหรือปั้นแบรนด์ของตัวเอง ล้วนเกิดจากความปรารถนาเดียวกัน นั่นคือการได้ครอบครอง <strong>อิสรภาพทางเวลา (Time Freedom)</strong> — การได้เลือกเองว่าเช้าวันนี้จะตื่นกี่โมง จะใช้เวลากับครอบครัวหรือคนที่รักนานแค่ไหน และจะเอาสมองไปคิดสร้างสรรค์อะไรใหม่ๆ โดยไม่ต้องรอใครอนุมัติ แต่ความเป็นจริงของเจ้าของธุรกิจส่วนใหญ่กลับเดินสวนทางกับความฝันนั้นอย่างสิ้นเชิง</p>`,

        `<h2>กับดักที่เจ้าของธุรกิจไม่ค่อยกล้าพูด: เมื่อชีวิตเรากลายเป็น “เครื่องจักรให้องค์กร”</h2>`,

        `<p>ลองสำรวจตารางชีวิตของคุณในสัปดาห์ที่ผ่านมาดูเงียบๆ สักครู่ครับ ตอนเช้าลืมตาตื่นขึ้นมา สิ่งแรกที่มือคว้าหาไม่ใช่แก้วกาแฟหรือรอยยิ้มของคนข้างกาย แต่เป็นหน้าจอมือถือเพื่อเช็กยอดขายเมื่อคืน เช็กต้นทุนค่าโฆษณาที่พุ่งขึ้น และไล่ตอบแชทลูกค้าที่ค้างมาตั้งแต่ตีหนึ่ง ระหว่างวันต้องวิ่งแก้ปัญหาเฉพาะหน้า ตั้งแต่วางแผนคอนเทนต์ ประสานงานแพ็กของ ไปจนถึงนั่งเฝ้าหลังบ้านแอดไม่ให้เงินไหลทิ้ง พอตกดึกที่คนอื่นพักผ่อน คุณยังต้องมานั่งอัปเดตตัวเลขและคิดแคมเปญวันพรุ่งนี้วนซ้ำไม่รู้จบ</p>`,

        `<p>จากประสบการณ์ที่ผมคลุกคลีในฐานะผู้ประกอบการและผู้บริหารธุรกิจมากว่า 25 ปี ตั้งแต่ปี 2544 ผมเห็นภาพเดียวกันนี้ซ้ำแล้วซ้ำเล่า ไม่ว่าจะเป็นพ่อค้าแม่ค้าออนไลน์คนเดียว เจ้าของแบรนด์สินค้าสุขภาพ หรือผู้บริหารบริษัทที่มีทีมงานหลักสิบคน ยิ่งกิจการมียอดขายโตขึ้นเท่าไร เจ้าของกิจการกลับยิ่งมีเวลาเป็นของตัวเองน้อยลงเท่านั้น หลายคนไม่กล้าปิดโทรศัพท์หนีไปพักผ่อนกับครอบครัวแม้แต่สามวัน เพราะรู้แก่ใจว่าทันทีที่ตัวเองวางมือ ทุกฟันเฟืองในบริษัทจะชะงัก ยอดขายจะตก และเงินสดจะสะดุดทันที</p>`,

        `<p>ภาวะแบบนี้คือกับดักที่เจ็บปวดที่สุดของคนทำธุรกิจครับ เราไม่ได้เป็น “เจ้าของบริษัท” อย่างแท้จริง เรากำลังยอมให้ตัวเองเป็น <strong>“เครื่องจักรชิ้นที่ทำงานหนักที่สุดให้องค์กร”</strong> ยอมเอาสุขภาพ เวลาวัยหนุ่มสาว และความสุขในบ้านมาป้อนให้บริษัทเดินหน้าต่อได้วันต่อวัน ทั้งที่ตามหลักการบริหารที่ถูกต้องทุกยุคทุกสมัย <strong>องค์กรต่างหากที่ต้องถูกออกแบบมาให้เป็นเครื่องจักรรับใช้ชีวิตของเรา</strong></p>`,

        `<p>ความฝันของผมในการเขียนหนังสือชุดนี้ชัดเจนมากตั้งแต่วันแรก ผมอยากเห็นผู้ประกอบการคนไทยหลุดพ้นจากวงจรของการเป็นฟันเฟืองที่เหนื่อยล้า คุณควรมีระบบการทำงานที่หมุนเดินหน้าสร้างรายได้ ดูแลลูกค้า และปกป้องกำไรให้คุณได้ตลอด 24 ชั่วโมง โดยที่ระบบนั้นคือ “เครื่องจักรของบริษัท” ส่วนตัวคุณก้าวออกมาอยู่ในตำแหน่งผู้ควบคุมคันโยกและผู้กำหนดทิศทาง ไม่ใช่คนที่ต้องลงไปแบกเครื่องจักรไว้บนบ่าตลอดชีวิต</p>`,

        figureBlock,

        `<h2>เหตุใดจึงต้องมีหนังสือเล่มที่ 3 เล่มนี้ในมือคุณ</h2>`,

        `<p>ย้อนกลับไปในคำนำของหนังสือเล่มที่ 2 ผมเคยเขียนทิ้งท้ายความฝันส่วนตัวเอาไว้สั้นๆ ว่า <em>“ผมเริ่มมีความคิดอยากสร้าง AI มาทำงานแทนหน้าที่ต่างๆ เป็น AI Army คือเป็นกองทัพ AI ที่ทำงานแทนเรา”</em> วันนี้ความฝันนั้นไม่ได้เป็นเพียงตัวอักษรในกระดาษอีกต่อไป ผมได้ลงมือออกแบบ ทดลองสร้าง และพิสูจน์ระบบนี้กับธุรกิจจริงตลอดหลายปีที่ผ่านมา จนกลั่นออกมาเป็นสถาปัตยกรรม <strong>สมอง CEO (CEO Brain)</strong> เพื่อควบคุม <strong>กองทัพพนักงาน AI (AI Agent — ตัวแทนปัญญาประดิษฐ์ที่รับเป้าหมายแล้วคิด วิเคราะห์ และลงมือทำงานต่อเนื่องได้เอง)</strong> ให้ทำงานประสานกันแทนเจ้าของธุรกิจทั้งบริษัท</p>`,

        `<p>เหตุผลที่คนจำนวนมากใช้ AI แล้วชีวิตยังไม่เบาลง เป็นเพราะยังติดอยู่กับการใช้งานแบบเดิม นั่นคือการใช้ AI เหมือน “พจนานุกรมหรือเครื่องพิมพ์ดีดอัจฉริยะ” ที่ต้องคอยนั่งป้อน <code>Prompt</code> ทีละคำสั่ง พิมพ์ถามคำตอบคำ พอจะคิดคอนเทนต์ก็ถามทีหนึ่ง จะวิเคราะห์ตัวเลขแอดก็ต้องก๊อปปี้ตารางมาวางถามใหม่อีกที ผลลัพธ์คือ AI ทำงานเร็วขึ้นจริง แต่คนที่ยังต้องนั่งเฝ้าหน้าจอสั่งงานทุกชั่วโมงก็คือคุณเหมือนเดิม ภาระเวลาของคุณจึงไม่ได้ลดลงเลยแม้แต่นิดเดียว</p>`,

        `<p>จุดเปลี่ยนที่แท้จริงของยุคนี้จึงไม่ใช่การถามว่า “วันนี้พิมพ์ Prompt เก่งขึ้นหรือยัง” แต่คือการยกระดับตัวเองจากผู้พิมพ์คำสั่ง ไปสู่ผู้วางระบบ <strong>บริษัทคนเดียวที่ใช้ระบบอัตโนมัติทำงานแทนทีมใหญ่ (One-Person Company)</strong> หนังสือเล่มนี้จะพาคุณก้าวข้ามกำแพงนั้นด้วยการย้ายความรู้ กติกาธุรกิจ สูตรคิดกำไร และมาตรฐานน้ำเสียงของแบรนด์ทั้งหมดเข้าไปเก็บไว้ใน “สมองกลางขององค์กร” เพียงชุดเดียว แล้วเชื่อมต่อให้พนักงาน AI ทั้ง 8 ตำแหน่งหยิบสมองชุดนั้นไปลงมือทำงานจริง ตั้งแต่งานสร้างตัวตน งานผลิตคอนเทนต์ งานหาลูกค้า งานยิงและเฝ้าคุมงบโฆษณา งานปิดการขาย ไปจนถึงงานดูแลลูกค้าเก่าให้กลับมาซื้อซ้ำฟรี</p>`,

        `<h2>จากบริษัทที่ต้องพึ่งคุณทุกนาที สู่ระบบที่คืนอิสรภาพทางเวลาให้คุณจริง</h2>`,

        `<p>ตลอดเนื้อหาทั้ง 12 บทในมือคุณ เล่มนี้ไม่ได้เขียนขึ้นเพื่อให้คุณอ่านจบแล้วได้แค่แรงบันดาลใจชั่วข้ามคืน แต่ถูกวางโครงสร้างเหมือนพิมพ์เขียวสร้างโรงงานผลิตกำไรทีละขั้นตอน เราจะเริ่มต้นจากการปลดแอกตัวเองออกจากกับดักค่าธรรมเนียมและการแข่งขันตัดราคาบนแพลตฟอร์มตลาดกลาง เพื่อกลับมาสร้างบ้านของตัวเองและสะสม <strong>ฐานข้อมูลลูกค้าที่เป็นทรัพย์สินของบริษัทโดยตรง (First-Party Data)</strong> จากนั้นเราจะลงลึกถึงโครงสร้างสมอง CEO 4 แฟ้มหลัก และสมการกำไรสุทธิระดับบาทต่อชิ้น เพื่อให้ AI ทุกตัวรู้จักคิดเลขเป็นและห้ามผลาญงบโฆษณาของคุณโดยเด็ดขาด</p>`,

        `<p>เมื่อรากฐานความคิดและตัวเลขแข็งแรงแล้ว บทช่วงกลางถึงท้ายเล่มจะพาคุณเดินดูวิธีประกอบพนักงาน AI ทั้ง 8 ตำแหน่งให้ทำงานเชื่อมเป็น <strong>ลำดับขั้นตอนอัตโนมัติ (Workflow)</strong> เดียวกัน ตั้งแต่ด่านหน้าในการดึงดูดลูกค้าไปจนถึงด่านหลังบ้านในการเปลี่ยนผู้ซื้อครั้งแรกให้กลายเป็นลูกค้าประจำ พร้อมแผนลงมือติดตั้งใช้งานจริงภายใน 30 วันแรก โดยใช้หลักการทำงานแบบ 80/20 ยุคใหม่: ให้ระบบ AI แบกงานซ้ำซาก 80% ตลอด 24 ชั่วโมง ส่วนคุณใช้เวลาคุณภาพเพียง 20% ไปกับการตัดสินใจเชิงกลยุทธ์ ตรวจคุณภาพ และสร้างความสัมพันธ์ที่เครื่องจักรทำแทนไม่ได้</p>`,

        `<p>ผมหวังอย่างยิ่งว่าหนังสือเล่มนี้จะเป็นจุดเปลี่ยนที่ทำให้คุณได้ทวงคืนเวลาชีวิตกลับมาเป็นของตัวเองอีกครั้ง ได้กินข้าวเย็นกับครอบครัวโดยไม่ต้องกังวลว่าจะตอบแชทลูกค้าไม่ทัน ได้ออกเดินทางพักผ่อนโดยที่ธุรกิจยังเดินเครื่องทำกำไรอย่างมีวินัย และได้ตื่นขึ้นมาในฐานะ <strong>“ประธานบริษัทตัวจริง”</strong> ที่มีองค์กรทำงานรับใช้ชีวิตคุณอย่างสง่างามและยั่งยืนครับ</p>`,

        `<p style="text-align:right;margin-top:24px;"><strong>เสวิญ (Saewin)</strong><br/><em>ผู้ก่อตั้ง OnePersonCEO</em></p>`,
    ].filter(Boolean);

    return parts.join('\n\n');
}

export interface Book3PrefaceMigrationResult {
    applied: boolean;
    reason?: string;
    projectId: string | null;
    chapterId: string | null;
    preservedIllustrationSrc: string | null;
}

export async function runBook3PrefaceMigration(dbDir: string): Promise<Book3PrefaceMigrationResult> {
    const migrationsFile = path.join(dbDir, 'migrations_state.json');
    const projectsFile = path.join(dbDir, 'projects.json');
    const chaptersIndexFile = path.join(dbDir, 'chapters_index.json');
    const chaptersDir = path.join(dbDir, 'chapters');

    let migrationState: Record<string, unknown> = {};
    try {
        if (existsSync(migrationsFile)) {
            migrationState = JSON.parse(await readFile(migrationsFile, 'utf-8')) || {};
        }
    } catch {
        migrationState = {};
    }

    if (migrationState[BOOK3_PREFACE_TIME_FREEDOM_V1_KEY]) {
        return {
            applied: false,
            reason: 'already_applied',
            projectId: null,
            chapterId: null,
            preservedIllustrationSrc: null,
        };
    }

    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    if (index.length === 0) {
        return {
            applied: false,
            reason: 'empty_chapters_index',
            projectId: null,
            chapterId: null,
            preservedIllustrationSrc: null,
        };
    }

    const projects = await readJsonArraySafe<Project>(projectsFile);
    let targetProjectId: string | null = null;

    const byKnownId = projects.find(
        (p) => p.id === BOOK3_PROJECT_ID && index.some((i) => i.projectId === p.id)
    );
    if (byKnownId) {
        targetProjectId = byKnownId.id;
    }

    if (!targetProjectId) {
        const byTitle = projects.find(
            (p) =>
                (/ฉันนี่แหละประธานบริษัท\s*ยุค\s*AI/i.test(p.title || '') ||
                    /พลิกเกมการตลาดด้วย\s*AI\s*Agent/i.test(p.title || '')) &&
                index.some((i) => i.projectId === p.id)
        );
        if (byTitle) {
            targetProjectId = byTitle.id;
        }
    }

    if (!targetProjectId) {
        for (const item of index.filter((i) => i.chapterNo === 0 || /คำนำ|จากเจ้าของธุรกิจที่เหนื่อยล้า/i.test(i.title || ''))) {
            const filePath = path.join(chaptersDir, `${item.id}.json`);
            try {
                if (!existsSync(filePath)) continue;
                const ch = JSON.parse(await readFile(filePath, 'utf-8')) as Chapter;
                if (
                    /จากเจ้าของธุรกิจที่เหนื่อยล้า/.test(ch.title || '') ||
                    /วงออเคสตรา AI/.test(ch.content || '') ||
                    /Minimalist Selfpreneur/.test(ch.content || '')
                ) {
                    targetProjectId = ch.projectId || item.projectId;
                    break;
                }
            } catch {
                // Skip unreadable file
            }
        }
    }

    if (!targetProjectId) {
        return {
            applied: false,
            reason: 'book3_not_found',
            projectId: null,
            chapterId: null,
            preservedIllustrationSrc: null,
        };
    }

    const projectIndexItems = index.filter((i) => i.projectId === targetProjectId);
    const prefaceIndexItem =
        projectIndexItems.find((i) => i.chapterNo === 0) ||
        projectIndexItems.find((i) => /คำนำ|จากเจ้าของธุรกิจที่เหนื่อยล้า/i.test(i.title || ''));

    if (!prefaceIndexItem) {
        return {
            applied: false,
            reason: 'preface_not_found',
            projectId: targetProjectId,
            chapterId: null,
            preservedIllustrationSrc: null,
        };
    }

    const prefaceFilePath = path.join(chaptersDir, `${prefaceIndexItem.id}.json`);
    if (!existsSync(prefaceFilePath)) {
        return {
            applied: false,
            reason: 'preface_file_missing',
            projectId: targetProjectId,
            chapterId: prefaceIndexItem.id,
            preservedIllustrationSrc: null,
        };
    }

    const prefaceChapter = JSON.parse(await readFile(prefaceFilePath, 'utf-8')) as Chapter;
    const illustration = extractInlineIllustration(prefaceChapter.content || '');
    const rawExpanded = buildExpandedPrefaceHtml(illustration);
    const cleaned = sanitizeBookContent(rawExpanded);
    const now = new Date().toISOString();

    const updatedChapter: Chapter = {
        ...prefaceChapter,
        content: cleaned,
        hasContent: Boolean(cleaned.trim()),
        updatedAt: now,
    };

    await writeFile(prefaceFilePath, JSON.stringify(updatedChapter, null, 2), 'utf-8');

    prefaceIndexItem.hasContent = true;
    prefaceIndexItem.updatedAt = now;
    await writeFile(chaptersIndexFile, JSON.stringify(index, null, 2), 'utf-8');

    migrationState[BOOK3_PREFACE_TIME_FREEDOM_V1_KEY] = {
        appliedAt: now,
        projectId: targetProjectId,
        chapterId: prefaceChapter.id,
        preservedIllustrationSrc: illustration ? illustration.src : null,
    };
    await writeFile(migrationsFile, JSON.stringify(migrationState, null, 2), 'utf-8');

    return {
        applied: true,
        projectId: targetProjectId,
        chapterId: prefaceChapter.id,
        preservedIllustrationSrc: illustration ? illustration.src : null,
    };
}
