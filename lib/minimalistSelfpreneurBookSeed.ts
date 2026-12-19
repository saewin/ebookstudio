import path from 'path';
import { readFile, writeFile, mkdir, copyFile } from 'fs/promises';
import { existsSync } from 'fs';
import QRCode from 'qrcode';
import { sanitizeBookContent } from './sanitize';
import { ONEPERSON_FUNNEL_PRESETS, buildExecutiveCtaHtml } from './onepersonCeoLinks';
import type { Chapter, ChapterIndexItem, Project } from './localDb';
import minimalistBookData from './books/minimalistSelfpreneur/data.json';
import {
    MINIMALIST_CH6_AI_LEVERAGE,
    MINIMALIST_CH7_REAL_LIFE_EXECUTION,
} from './books/minimalistSelfpreneur/newChapters';
import {
    MINIMALIST_PART1_ASSETS,
    MINIMALIST_PART1_CHAPTERS,
} from './books/minimalistSelfpreneur/part1Chapters';
import {
    MINIMALIST_PART2_ASSETS,
    MINIMALIST_PART2_CHAPTERS,
} from './books/minimalistSelfpreneur/part2Chapters';
import {
    MINIMALIST_PART3_ASSETS,
    MINIMALIST_PART3_CHAPTERS,
} from './books/minimalistSelfpreneur/part3Chapters';

export const MINIMALIST_SELFPRENEUR_BOOK_ID = '5d8a4b21-7e3c-4f90-b128-9c6e2f4a2025';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V1_KEY = 'minimalist_selfpreneur_epub_import_v1';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V2_KEY = 'minimalist_selfpreneur_epub_reflowable_v2';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V3_KEY = 'minimalist_selfpreneur_minimal_covers_v3';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V4_KEY = 'minimalist_selfpreneur_evergreen_v4';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V5_KEY = 'minimalist_selfpreneur_covers_v5';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V6_KEY = 'minimalist_selfpreneur_ch6_ch7_v6';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V7_KEY = 'minimalist_selfpreneur_cases_qr_v7';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V8_KEY = 'minimalist_selfpreneur_typo_paragraph_fix_v8';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V9_KEY = 'minimalist_selfpreneur_front_cover_tones_v9';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V10_KEY = 'minimalist_selfpreneur_links_b1kit_sync_v10';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V11_KEY = 'minimalist_selfpreneur_b1kit_desc_v11';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V12_PART1_KEY = 'minimalist_selfpreneur_bestseller_v12_part1';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V13_PART2_KEY = 'minimalist_selfpreneur_bestseller_v13_part2';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V14_FINAL_KEY = 'minimalist_selfpreneur_bestseller_v14_final';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V15_POLISH_KEY = 'minimalist_selfpreneur_bestseller_v15_readability_polish';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V16_200PAGES_KEY = 'minimalist_selfpreneur_bestseller_v16_200pages_16sections';

// Distinct versioned filenames bypass `Cache-Control: immutable` on CDN/browsers cleanly
export const MINIMALIST_COVER_FRONT_FILE = 'minimalist-cover-front-minimal-v7.png';
export const MINIMALIST_COVER_BACK_FILE = 'minimalist-cover-back-minimal-v6.png';
export const MINIMALIST_COVER_FRONT_URL = `/api/uploads/${MINIMALIST_COVER_FRONT_FILE}`;
export const MINIMALIST_COVER_BACK_URL = `/api/uploads/${MINIMALIST_COVER_BACK_FILE}`;

interface Book1SeedChapter {
    id: string;
    chapterNo: number;
    title: string;
    content: string;
    keyTakeaways?: string;
    keyTerminology?: string;
}

const PART1_CHAPTER_IDS = new Set(MINIMALIST_PART1_CHAPTERS.map((c) => c.id));
const PART2_CHAPTER_IDS = new Set(MINIMALIST_PART2_CHAPTERS.map((c) => c.id));
const PART3_CHAPTER_IDS = new Set(MINIMALIST_PART3_CHAPTERS.map((c) => c.id));

function getOrderedBook1Chapters(): Book1SeedChapter[] {
    return [...MINIMALIST_PART1_CHAPTERS, ...MINIMALIST_PART2_CHAPTERS, ...MINIMALIST_PART3_CHAPTERS]
        .map((c) => ({
            id: c.id,
            chapterNo: c.chapterNo,
            title: c.title,
            content: c.content || '',
            keyTakeaways: c.keyTakeaways || '',
            keyTerminology: c.keyTerminology || '',
        }))
        .sort((a, b) => a.chapterNo - b.chapterNo);
}

export const MINIMALIST_PROJECT_TEMPLATE: Omit<Project, 'createdAt' | 'updatedAt' | 'lastEditedTime'> = {
    id: MINIMALIST_SELFPRENEUR_BOOK_ID,
    title: 'Minimalist Selfpreneur: สร้างธุรกิจที่เรียบง่ายแต่ทรงพลังด้วย Digital Marketing ในยุค AI',
    status: 'Reviewing',
    theme:
        'ฉบับสมบูรณ์ 16 ส่วน (คำนำ + 14 บท + บทสรุป · 25 ภาพประกอบ Swiss-Warm Editorial · 225–240 หน้า A5): แนวคิดธุรกิจจัดการเดี่ยว (Selfpreneur) ผสาน Minimalism, สะพานข้ามฝั่งปลอดภัย, สินค้าตัวเบา & สมการกำไรหนึ่งชิ้น (Unit-First), กฎ 80/20, Digital Marketing (Persona, 12 Brand Archetypes, Funnel, Owned Audience, StoryBrand SB7, SEO+GEO, 5 สูตรคำโฆษณา), คูเมืองมนุษย์ & บทเรียนลูกปัดแอฟริกา, สมองที่สอง P.A.R.A. + 4+1 AI + RFM 12 กลุ่ม, คานงัด & เงินสด 4 กอง, บทที่ 10 (Vibe Coding สร้างเครื่องมือเองไม่ต้องเขียนโค้ด), จิตวิทยาคน Introvert & พลังแห่งปัจจุบันขณะ, จังหวะชีวิตจริง, 5 พิมพ์เขียวคนไทย และบทที่ 14 (อิคิไกในเวลาอันจำกัด & ชีวิต 20 ปี) — อ่านได้ตลอด 10–20 ปีไม่ล้าสมัย',
    audience:
        'มนุษย์เงินเดือนที่อยากสร้างสะพานปลอดภัย, ฟรีแลนซ์และสาย Introvert ที่อยากเลิกขายเวลา, ผู้ประกอบการคนเดียว (One-Person Business) และเจ้าของ SME ที่ต้องการลดขนาดเพื่อเพิ่มกำไรและมีอิสระในการใช้ชีวิต',
    tone: 'Warm Pragmatic Mentor — อบอุ่น จริงใจ กลั่นจากประสบการณ์ตรงกว่า 25 ปี อ่านง่ายและลงมือทำได้จริง',
    coverImageUrl: MINIMALIST_COVER_FRONT_URL,
    backCoverUrl: MINIMALIST_COVER_BACK_URL,
    extraInfo: {
        roleOfBook: 'Book 1 of Selfpreneur Trilogy (Evergreen Bestseller Complete Edition — 16 Sections: คำนำ + 14 บท + บทสรุป · 25 Visuals · 225–240 A5 Pages)',
        coreMessage:
            'ลดทอนความยุ่งยากด้วย Minimalism เพิ่มพูนความรู้สู่ธุรกิจจัดการเดี่ยว เปิดทางความยั่งยืนด้วย Digital Marketing ปลดล็อกความกลัวด้วย AI และทำอิคิไกอย่างสบายใจในเวลาอันจำกัด',
        authorPenName: 'เสวิญ (Saewin · OnePersonCEO)',
        importedFrom: 'selfpreneurR1.epub (Evergreen Bestseller Overhaul v16 Complete 200+ Page Edition — 16 Sections & 25 Visuals)',
    },
};

async function attachBook1Ctas(chapterId: string, content: string): Promise<string> {
    let result = content.trimEnd();

    if (chapterId === MINIMALIST_CH7_REAL_LIFE_EXECUTION.id) {
        if (!result.includes('onepersonceo.com/go/cases')) {
            const casesPreset = ONEPERSON_FUNNEL_PRESETS.find((p) => p.id === 'cases');
            const casesUrl = casesPreset?.url || 'https://onepersonceo.com/go/cases';
            const casesQr = await QRCode.toDataURL(casesUrl, { width: 220, margin: 1 });
            const casesBox = buildExecutiveCtaHtml({
                eyebrow: casesPreset?.eyebrow || 'GLOBAL CASE STUDIES · ONEPERSONCEO',
                title: casesPreset?.title || 'อ่านคลังเคสจริง “ธุรกิจคนเดียวทั่วโลก” ที่สร้างด้วย Minimalism & AI',
                description:
                    casesPreset?.description ||
                    'ถอดรหัสผู้ประกอบการคนเดียวตัวจริงจากทั่วโลก อัปเดตกรณีศึกษาใหม่ทุกวันที่ onepersonceo.com เพื่อเป็นไอเดียต่อยอดธุรกิจของคุณ',
                bonusLabel: casesPreset?.bonusLabel || 'อัปเดตเคสใหม่ทุกวันฟรีที่ onepersonceo.com',
                buttonLabel: casesPreset?.buttonLabel || 'เปิดอ่านเคสทั่วโลกทั้งหมด →',
                url: casesUrl,
                qrDataUrl: casesQr,
                variant: 'dark',
            });
            result = `${result}\n\n${casesBox}`;
        }
    }

    if (chapterId === 'ms-ch6-conclusion') {
        if (!result.includes('onepersonceo.com/go/b1-kit')) {
            const kitUrl = 'https://onepersonceo.com/go/b1-kit';
            const kitQr = await QRCode.toDataURL(kitUrl, { width: 220, margin: 1 });
            const kitBox = buildExecutiveCtaHtml({
                eyebrow: 'BOOK 01 ACTION KIT · ONEPERSONCEO',
                title: 'รับไฟล์ Action Kit + ตารางวิเคราะห์ RFM 12 กลุ่ม (เสริมเล่ม 1) ฟรี',
                description:
                    'รับเทมเพลตจัดระเบียบสมองที่ 2 (P.A.R.A.) และสูตรวิเคราะห์ลูกค้า RFM 12 Segments พร้อมบทความต่อยอดจากเสวิญ สแกน QR Code เพื่อเปิดรับผ่าน Messenger หรืออีเมลได้ทันที',
                bonusLabel: 'พิเศษสำหรับผู้อ่าน Minimalist Selfpreneur',
                buttonLabel: 'เปิดรับ Action Kit ฟรี →',
                url: kitUrl,
                qrDataUrl: kitQr,
                variant: 'dark',
            });
            result = `${result}\n\n${kitBox}`;
        }

        if (!result.includes('onepersonceo.com/go/ebooks')) {
            const ebooksPreset = ONEPERSON_FUNNEL_PRESETS.find((p) => p.id === 'ebooks');
            if (ebooksPreset) {
                const ebooksQr = await QRCode.toDataURL(ebooksPreset.url, { width: 220, margin: 1 });
                const ebooksBox = buildExecutiveCtaHtml({
                    eyebrow: 'ก้าวต่อในชุดไตรภาค SELFPRENEUR · ONEPERSONCEO',
                    title: 'ต่อยอดสู่เล่ม 2 (AI Marketing for One Person) & เล่ม 3 (ฉันนี่แหละประธานบริษัท ยุค AI)',
                    description:
                        'เมื่อวางรากฐานธุรกิจจัดการเดี่ยวเรียบร้อยแล้ว ชมคลังหนังสือชุดไตรภาคฉบับสมบูรณ์เพื่อวางระบบการตลาดระดับทีมใหญ่และสร้างกองทัพ AI Agents ที่ทำงานแทนคุณ 24 ชม.',
                    bonusLabel: 'คลัง E-book ชุดไตรภาค OnePersonCEO · เสวิญ',
                    buttonLabel: 'ดูหนังสือเล่มถัดไปทั้งหมด →',
                    url: ebooksPreset.url,
                    qrDataUrl: ebooksQr,
                    variant: 'light',
                });
                result = `${result}\n\n${ebooksBox}`;
            }
        }
    }

    return `${result}\n`;
}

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

export async function syncMinimalistImagesToUploads(dbDir: string): Promise<number> {
    const uploadsDir = path.dirname(dbDir);
    const sourceDir = path.resolve(dbDir, '..', '..', 'images', 'minimalist-selfpreneur');
    if (!existsSync(sourceDir)) return 0;

    if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
    }

    let copied = 0;
    const filenames: string[] = Array.isArray(minimalistBookData.assetFilenames)
        ? minimalistBookData.assetFilenames
        : [];
    for (const filename of filenames) {
        const src = path.join(sourceDir, filename);
        const dest = path.join(uploadsDir, filename);
        const isCover = filename === 'minimalist-cover-front.png' || filename === 'minimalist-cover-back.png';
        if (existsSync(src) && (isCover || !existsSync(dest))) {
            await copyFile(src, dest);
            copied++;
        }
    }

    // Always sync all 25 Swiss-Warm Editorial assets (Parts 1, 2 & 3) so refreshed PNGs take effect immediately
    for (const filename of [...MINIMALIST_PART1_ASSETS, ...MINIMALIST_PART2_ASSETS, ...MINIMALIST_PART3_ASSETS]) {
        const src = path.join(sourceDir, filename);
        const dest = path.join(uploadsDir, filename);
        if (existsSync(src)) {
            await copyFile(src, dest);
            copied++;
        }
    }

    // Also write distinct versioned cover filenames so browser/CDN `immutable` cache serves fresh PNGs immediately
    const frontSrc = path.join(sourceDir, 'minimalist-cover-front.png');
    const backSrc = path.join(sourceDir, 'minimalist-cover-back.png');
    if (existsSync(frontSrc)) {
        await copyFile(frontSrc, path.join(uploadsDir, MINIMALIST_COVER_FRONT_FILE));
        copied++;
    }
    if (existsSync(backSrc)) {
        await copyFile(backSrc, path.join(uploadsDir, MINIMALIST_COVER_BACK_FILE));
        copied++;
    }

    return copied;
}

export interface MinimalistSeedResult {
    applied: boolean;
    reason?: string;
    projectId: string;
    createdChapterCount: number;
    upgradedChapterCount: number;
    copiedAssetsCount: number;
}

const OLD_CH5_BRIDGE_FRAGMENT =
    'เมื่อคุณวางรากฐานในเล่มนี้ครบแล้ว ขั้นต่อไปคือการนำข้อมูลและบริบทเหล่านี้ไปต่อยอดเป็นระบบการตลาดอัตโนมัติระดับทีมใหญ่ในเล่ม <em>AI Marketing for One Person</em> และยกระดับสู่การบริหารกองทัพผู้ช่วย AI ในเล่ม <em>ฉันนี่แหละประธานบริษัท ยุค AI</em></p>';
const NEW_CH5_BRIDGE_FRAGMENT =
    'แต่การมี AI และข้อมูลลูกค้าอยู่ในมือยังไม่พอ หากคุณยังแบกทุกงานไว้คนเดียวเหมือนเดิม ในบทถัดไปเราจะเปลี่ยนเครื่องมือเหล่านี้ให้กลายเป็น “ระบบคานงัด” ที่ช่วยให้คุณทำงานน้อยลง แต่ธุรกิจเดินหน้าได้เองครับ</p>';

/**
 * Idempotent migration for Minimalist Selfpreneur (Book 1) — v16:
 * Complete 16-section edition (คำนำ + 14 บท + บทสรุป, chapterNo 0..15) with 25 Swiss-Warm
 * Editorial figures (ms-fig-01..25) plus new Ch 10 (Vibe Coding) and Ch 14 (Ikigai 20 Years),
 * keeping /go/cases CTA on ms-ch7-real-life-execution (chapterNo 12) and /go/b1-kit + /go/ebooks
 * CTAs on ms-ch6-conclusion (chapterNo 15).
 */
export async function runMinimalistSelfpreneurBookSeedMigration(
    dbDir: string
): Promise<MinimalistSeedResult> {
    const migrationsFile = path.join(dbDir, 'migrations_state.json');
    const projectsFile = path.join(dbDir, 'projects.json');
    const chaptersIndexFile = path.join(dbDir, 'chapters_index.json');
    const chaptersDir = path.join(dbDir, 'chapters');
    const coversFile = path.join(path.dirname(dbDir), 'project-covers.json');

    if (!existsSync(dbDir)) {
        await mkdir(dbDir, { recursive: true });
    }
    if (!existsSync(chaptersDir)) {
        await mkdir(chaptersDir, { recursive: true });
    }

    let migrationState: Record<string, any> = {};
    try {
        if (existsSync(migrationsFile)) {
            migrationState = JSON.parse(await readFile(migrationsFile, 'utf-8')) || {};
        }
    } catch {
        migrationState = {};
    }

    if (migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V16_200PAGES_KEY]) {
        return {
            applied: false,
            reason: 'already_applied_v16_200pages',
            projectId: MINIMALIST_SELFPRENEUR_BOOK_ID,
            createdChapterCount: 0,
            upgradedChapterCount: 0,
            copiedAssetsCount: 0,
        };
    }

    const copiedAssetsCount = await syncMinimalistImagesToUploads(dbDir);
    const now = new Date().toISOString();

    const projects = await readJsonArraySafe<Project>(projectsFile);
    const existingProjIdx = projects.findIndex((p) => p.id === MINIMALIST_SELFPRENEUR_BOOK_ID);

    if (existingProjIdx < 0) {
        const newProject: Project = {
            ...MINIMALIST_PROJECT_TEMPLATE,
            lastEditedTime: now,
            createdAt: now,
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify([newProject, ...projects], null, 2), 'utf-8');
    } else {
        projects[existingProjIdx] = {
            ...projects[existingProjIdx],
            theme: MINIMALIST_PROJECT_TEMPLATE.theme,
            coverImageUrl: MINIMALIST_COVER_FRONT_URL,
            backCoverUrl: MINIMALIST_COVER_BACK_URL,
            extraInfo: {
                ...(projects[existingProjIdx].extraInfo || {}),
                ...MINIMALIST_PROJECT_TEMPLATE.extraInfo,
            },
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify(projects, null, 2), 'utf-8');
    }

    // Update front & back cover in project-covers.json to v5 minimal edition versioned filenames
    try {
        let coversMap: Record<string, { frontCoverUrl?: string | null; backCoverUrl?: string | null }> = {};
        if (existsSync(coversFile)) {
            coversMap = JSON.parse(await readFile(coversFile, 'utf-8')) || {};
        }
        coversMap[MINIMALIST_SELFPRENEUR_BOOK_ID] = {
            frontCoverUrl: MINIMALIST_COVER_FRONT_URL,
            backCoverUrl: MINIMALIST_COVER_BACK_URL,
        };
        await writeFile(coversFile, JSON.stringify(coversMap, null, 2), 'utf-8');
    } catch {
        // non-fatal
    }

    const v4AlreadyRan = Boolean(migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V4_KEY]);
    const v6AlreadyRan = Boolean(migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V6_KEY]);
    const v12Part1AlreadyRan = Boolean(migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V12_PART1_KEY]);
    const v13Part2AlreadyRan = Boolean(migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V13_PART2_KEY]);
    const v14FinalAlreadyRan = Boolean(migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V14_FINAL_KEY]);
    const v15PolishAlreadyRan = Boolean(migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V15_POLISH_KEY]);
    const v16_200PagesAlreadyRan = Boolean(migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V16_200PAGES_KEY]);
    const allChapters = getOrderedBook1Chapters();
    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    let createdChapterCount = 0;
    let upgradedChapterCount = 0;

    for (const seedChap of allChapters) {
        const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`);
        const isPart1Upgrade = PART1_CHAPTER_IDS.has(seedChap.id);
        const isPart2Upgrade = PART2_CHAPTER_IDS.has(seedChap.id);
        const isPart3Upgrade = PART3_CHAPTER_IDS.has(seedChap.id);
        const isNewExtraChapter =
            seedChap.id === MINIMALIST_CH6_AI_LEVERAGE.id ||
            seedChap.id === MINIMALIST_CH7_REAL_LIFE_EXECUTION.id;
        const isIntro = seedChap.id === 'ms-ch0-intro';
        const isCh4 = seedChap.id === 'ms-ch4-digital-marketing';
        const isCh7 = seedChap.id === MINIMALIST_CH7_REAL_LIFE_EXECUTION.id;
        const isConclusion = seedChap.id === 'ms-ch6-conclusion';
        const isCh5 = seedChap.id === 'ms-ch5-ai-power';

        if (!existsSync(chapterFilePath)) {
            const contentWithCtas = await attachBook1Ctas(seedChap.id, seedChap.content);
            const cleanedContent = sanitizeBookContent(contentWithCtas);
            const chapterRecord: Chapter = {
                id: seedChap.id,
                projectId: MINIMALIST_SELFPRENEUR_BOOK_ID,
                title: seedChap.title,
                chapterNo: seedChap.chapterNo,
                status: 'Reviewing',
                content: cleanedContent,
                hasContent: Boolean(cleanedContent.trim()),
                keyTakeaways: sanitizeBookContent(seedChap.keyTakeaways || ''),
                keyTerminology: sanitizeBookContent(seedChap.keyTerminology || ''),
                createdAt: now,
                updatedAt: now,
            };
            await writeFile(chapterFilePath, JSON.stringify(chapterRecord, null, 2), 'utf-8');
            createdChapterCount++;
        } else if (
            !v16_200PagesAlreadyRan ||
            !v15PolishAlreadyRan ||
            (!v12Part1AlreadyRan && isPart1Upgrade) ||
            (!v13Part2AlreadyRan && isPart2Upgrade) ||
            (!v14FinalAlreadyRan && isPart3Upgrade) ||
            !v4AlreadyRan ||
            (!v6AlreadyRan && isNewExtraChapter)
        ) {
            try {
                const existing: Chapter = JSON.parse(await readFile(chapterFilePath, 'utf-8'));
                const contentWithCtas = await attachBook1Ctas(seedChap.id, seedChap.content);
                const cleanedContent = sanitizeBookContent(contentWithCtas);
                const updated: Chapter = {
                    ...existing,
                    title: seedChap.title,
                    chapterNo: seedChap.chapterNo,
                    content: cleanedContent,
                    hasContent: Boolean(cleanedContent.trim()),
                    keyTakeaways: sanitizeBookContent(seedChap.keyTakeaways || existing.keyTakeaways || ''),
                    keyTerminology: sanitizeBookContent(seedChap.keyTerminology || existing.keyTerminology || ''),
                    updatedAt: now,
                };
                await writeFile(chapterFilePath, JSON.stringify(updated, null, 2), 'utf-8');
                upgradedChapterCount++;
            } catch {
                // skip corrupted file safely
            }
        } else if (isIntro) {
            // Surgical fix for broken mid-word paragraph split, typos, 4-pillar labels, and right-aligned sign-off
            try {
                const existing: Chapter = JSON.parse(await readFile(chapterFilePath, 'utf-8'));
                let patched = existing.content || '';
                patched = patched
                    .replace('องค์ความ</p>\n\n<p>รู้ที่ได้ลงมือพิสูจน์มาแล้ว', 'องค์ความรู้ที่ได้ลงมือพิสูจน์มาแล้ว')
                    .replace(/ความสมดุลย์/g, 'ความสมดุล')
                    .replace(/ปลดล็อค/g, 'ปลดล็อก')
                    .replace(/เสรีภาพแห่งจิดวิญญาณ/g, 'เสรีภาพแห่งจิตวิญญาณ');
                for (const label of [
                    '“ลดทอน” ความยุ่งยาก ด้วย Minimalism',
                    '“เพิ่มพูน” ความรู้ สู่ธุรกิจจัดการเดี่ยวที่ประสบความสำเร็จ',
                    '“เปิดทาง” เริ่มต้นสู่ความยั่งยืนด้วย Digital Marketing',
                    '“ปลดล็อก” ความกลัว ด้วย AI',
                ]) {
                    patched = patched.replace(
                        `<p>${label}</p>`,
                        `<p style="text-align:left;text-indent:0;margin-top:0.55em;margin-bottom:0.15em"><strong>${label}</strong></p>`
                    );
                }
                patched = patched.replace(
                    '<p>เสวิญ</p>\n\n<p>เสรีภาพแห่งจิตวิญญาณ</p>',
                    '<p style="text-align:right;text-indent:0;margin-top:0.75em;margin-bottom:0.1em"><strong>เสวิญ</strong></p>\n\n<p style="text-align:right;text-indent:0;color:#64748b;font-style:italic">เสรีภาพแห่งจิตวิญญาณ</p>'
                );
                if (patched !== (existing.content || '')) {
                    const updated: Chapter = {
                        ...existing,
                        content: sanitizeBookContent(patched),
                        updatedAt: now,
                    };
                    await writeFile(chapterFilePath, JSON.stringify(updated, null, 2), 'utf-8');
                    upgradedChapterCount++;
                }
            } catch {
                // skip safely
            }
        } else if (isCh4) {
            // Surgical update of outdated selfpreneur.club link, typo & chapterNo shift without touching user edits
            try {
                const existing: Chapter = JSON.parse(await readFile(chapterFilePath, 'utf-8'));
                let patched = existing.content || '';
                patched = patched
                    .replace('รายละเอิียด', 'รายละเอียด')
                    .replace(
                        'สามารถติดตาม หนังสือที่เกี่ยวกับโฆษณาได้ที่',
                        'สามารถติดตามหนังสือและบทความเกี่ยวกับการตลาดออนไลน์ได้ที่'
                    )
                    .replace(
                        'www: <a href="https://selfpreneur.club/" target="_blank" rel="noopener noreferrer">https://selfpreneur.club/</a>',
                        '<a href="https://onepersonceo.com/go/ebooks" target="_blank" rel="noopener noreferrer">https://onepersonceo.com/go/ebooks</a>'
                    )
                    .replace(/https:\/\/selfpreneur\.club\/?/gi, 'https://onepersonceo.com/go/ebooks');
                if (patched !== (existing.content || '') || existing.chapterNo !== seedChap.chapterNo) {
                    const updated: Chapter = {
                        ...existing,
                        chapterNo: seedChap.chapterNo,
                        content: sanitizeBookContent(patched),
                        updatedAt: now,
                    };
                    await writeFile(chapterFilePath, JSON.stringify(updated, null, 2), 'utf-8');
                    upgradedChapterCount++;
                }
            } catch {
                // skip safely
            }
        } else if (isNewExtraChapter) {
            // Shift chapterNo for Ch 6 -> 7, Ch 7 -> 8 (and preserve /go/cases QR on Ch 8) without overwriting user edits
            try {
                const existing: Chapter = JSON.parse(await readFile(chapterFilePath, 'utf-8'));
                const withCases = isCh7 ? await attachBook1Ctas(seedChap.id, existing.content || '') : (existing.content || '');
                const contentChanged = withCases.trim() !== (existing.content || '').trim();
                if (contentChanged || existing.chapterNo !== seedChap.chapterNo) {
                    const updated: Chapter = {
                        ...existing,
                        chapterNo: seedChap.chapterNo,
                        content: contentChanged ? sanitizeBookContent(withCases) : existing.content,
                        updatedAt: now,
                    };
                    await writeFile(chapterFilePath, JSON.stringify(updated, null, 2), 'utf-8');
                    upgradedChapterCount++;
                }
            } catch {
                // skip safely
            }
        } else if (isCh5) {
            // Surgical segue, broken paragraph merge & chapterNo shift only — preserves any custom user edits
            try {
                const existing: Chapter = JSON.parse(await readFile(chapterFilePath, 'utf-8'));
                let patched = existing.content || '';
                if (patched.includes(OLD_CH5_BRIDGE_FRAGMENT)) {
                    patched = patched.replace(OLD_CH5_BRIDGE_FRAGMENT, NEW_CH5_BRIDGE_FRAGMENT);
                }
                patched = patched.replace('ตัดสินใจ และ</p>\n\n<p>แก้ปัญหาต่างๆ ได้', 'ตัดสินใจ และแก้ปัญหาต่างๆ ได้');
                if (patched !== (existing.content || '') || existing.chapterNo !== seedChap.chapterNo) {
                    const updated: Chapter = {
                        ...existing,
                        chapterNo: seedChap.chapterNo,
                        content: sanitizeBookContent(patched),
                        updatedAt: now,
                    };
                    await writeFile(chapterFilePath, JSON.stringify(updated, null, 2), 'utf-8');
                    upgradedChapterCount++;
                }
            } catch {
                // skip safely
            }
        } else if (isConclusion) {
            // Shift chapterNo to seedChap.chapterNo (9), sync b1-kit CTA copy to live page, and ensure AI casing without wiping user edits
            try {
                const existing: Chapter = JSON.parse(await readFile(chapterFilePath, 'utf-8'));
                let patchedText = (existing.content || '').replace('ส่วนของ Ai ', 'ส่วนของ AI ');
                patchedText = patchedText
                    .replace('SELFPRENEUR STARTER KIT · BOOK 01', 'BOOK 01 ACTION KIT · ONEPERSONCEO')
                    .replace(
                        'รับชุดเครื่องมือวางระบบธุรกิจคนเดียว (Selfpreneur Starter Kit) ฟรี',
                        'รับไฟล์ Action Kit + ตารางวิเคราะห์ RFM 12 กลุ่ม (เสริมเล่ม 1) ฟรี'
                    )
                    .replace(
                        'รวมเทมเพลต Buyer Persona, ตารางคัดเกรดลูกค้า RFM, แม่แบบ SOP 1 หน้า และตารางแบ่งเงิน 4 กองสำหรับเจ้าของธุรกิจคนเดียว สแกน QR Code เพื่อดาวน์โหลดไปปรับใช้กับธุรกิจของคุณได้ทันที',
                        'รับเทมเพลตจัดระเบียบสมองที่ 2 (P.A.R.A.) และสูตรวิเคราะห์ลูกค้า RFM 12 Segments พร้อมบทความต่อยอดจากเสวิญ สแกน QR Code เพื่อเปิดรับผ่าน Messenger หรืออีเมลได้ทันที'
                    )
                    .replace(
                        'รวมเทมเพลต Buyer Persona, ตารางคัดเกรดลูกค้า RFM, และโครงสร้าง Second Brain สำหรับเจ้าของธุรกิจคนเดียว สแกน QR Code เพื่อดาวน์โหลดไปปรับใช้กับธุรกิจของคุณได้ทันที',
                        'รับเทมเพลตจัดระเบียบสมองที่ 2 (P.A.R.A.) และสูตรวิเคราะห์ลูกค้า RFM 12 Segments พร้อมบทความต่อยอดจากเสวิญ สแกน QR Code เพื่อเปิดรับผ่าน Messenger หรืออีเมลได้ทันที'
                    )
                    .replace(
                        'สิทธิ์พิเศษสำหรับผู้อ่าน Minimalist Selfpreneur',
                        'พิเศษสำหรับผู้อ่าน Minimalist Selfpreneur'
                    )
                    .replace('เปิดรับชุดเครื่องมือฟรี →', 'เปิดรับ Action Kit ฟรี →');
                const withCtas = await attachBook1Ctas(seedChap.id, patchedText);
                const updated: Chapter = {
                    ...existing,
                    chapterNo: seedChap.chapterNo,
                    content: sanitizeBookContent(withCtas),
                    updatedAt: now,
                };
                await writeFile(chapterFilePath, JSON.stringify(updated, null, 2), 'utf-8');
                upgradedChapterCount++;
            } catch {
                // skip safely
            }
        }

        const idxEntry = index.find((item) => item.id === seedChap.id);
        if (!idxEntry) {
            index.push({
                id: seedChap.id,
                projectId: MINIMALIST_SELFPRENEUR_BOOK_ID,
                chapterNo: seedChap.chapterNo,
                title: seedChap.title,
                status: 'Reviewing',
                hasContent: true,
                updatedAt: now,
            });
        } else {
            idxEntry.chapterNo = seedChap.chapterNo;
            idxEntry.title = seedChap.title;
            idxEntry.hasContent = true;
            idxEntry.updatedAt = now;
        }
    }

    // Keep this book's index entries sorted cleanly by chapterNo while preserving all other projects' relative positions
    const msSorted = index
        .filter((item) => item.projectId === MINIMALIST_SELFPRENEUR_BOOK_ID)
        .sort((a, b) => (a.chapterNo ?? 0) - (b.chapterNo ?? 0));
    let msCursor = 0;
    const sortedIndex = index.map((item) =>
        item.projectId === MINIMALIST_SELFPRENEUR_BOOK_ID ? msSorted[msCursor++] : item
    );

    await writeFile(chaptersIndexFile, JSON.stringify(sortedIndex, null, 2), 'utf-8');

    for (const key of [
        MINIMALIST_SELFPRENEUR_MIGRATION_V2_KEY,
        MINIMALIST_SELFPRENEUR_MIGRATION_V3_KEY,
        MINIMALIST_SELFPRENEUR_MIGRATION_V4_KEY,
        MINIMALIST_SELFPRENEUR_MIGRATION_V5_KEY,
        MINIMALIST_SELFPRENEUR_MIGRATION_V6_KEY,
        MINIMALIST_SELFPRENEUR_MIGRATION_V7_KEY,
        MINIMALIST_SELFPRENEUR_MIGRATION_V8_KEY,
        MINIMALIST_SELFPRENEUR_MIGRATION_V9_KEY,
        MINIMALIST_SELFPRENEUR_MIGRATION_V10_KEY,
        MINIMALIST_SELFPRENEUR_MIGRATION_V11_KEY,
        MINIMALIST_SELFPRENEUR_MIGRATION_V12_PART1_KEY,
        MINIMALIST_SELFPRENEUR_MIGRATION_V13_PART2_KEY,
        MINIMALIST_SELFPRENEUR_MIGRATION_V14_FINAL_KEY,
        MINIMALIST_SELFPRENEUR_MIGRATION_V15_POLISH_KEY,
    ]) {
        if (!migrationState[key]) {
            migrationState[key] = {
                appliedAt: now,
                projectId: MINIMALIST_SELFPRENEUR_BOOK_ID,
            };
        }
    }
    migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V16_200PAGES_KEY] = {
        appliedAt: now,
        projectId: MINIMALIST_SELFPRENEUR_BOOK_ID,
        createdChapterCount,
        upgradedChapterCount,
        copiedAssetsCount,
        totalChapters: allChapters.length,
    };
    await writeFile(migrationsFile, JSON.stringify(migrationState, null, 2), 'utf-8');

    return {
        applied: true,
        projectId: MINIMALIST_SELFPRENEUR_BOOK_ID,
        createdChapterCount,
        upgradedChapterCount,
        copiedAssetsCount,
    };
}
