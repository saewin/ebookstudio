import path from 'path';
import { readFile, writeFile, mkdir, copyFile } from 'fs/promises';
import { existsSync } from 'fs';
import QRCode from 'qrcode';
import { sanitizeBookContent } from './sanitize';
import { ONEPERSON_FUNNEL_PRESETS, buildExecutiveCtaHtml } from './onepersonCeoLinks';
import type { Chapter, ChapterIndexItem, Project } from './localDb';
import type { SeedBookChapterData } from './books/profitEngine/types';
import { ONE_PERSON_TRENDS_2027_CH0 } from './books/onePersonTrends2027/ch0';
import { ONE_PERSON_TRENDS_2027_CH1 } from './books/onePersonTrends2027/ch1';
import { ONE_PERSON_TRENDS_2027_CH2 } from './books/onePersonTrends2027/ch2';
import { ONE_PERSON_TRENDS_2027_CH3 } from './books/onePersonTrends2027/ch3';
import { ONE_PERSON_TRENDS_2027_CH4 } from './books/onePersonTrends2027/ch4';
import { ONE_PERSON_TRENDS_2027_CH5 } from './books/onePersonTrends2027/ch5';

export const ONE_PERSON_TRENDS_2027_BOOK_ID = '2027op16-b00k-4t27-9000-000000002027';
export const ONE_PERSON_TRENDS_2027_MIGRATION_V1_KEY = 'one_person_trends_2027_book_seed_v1';
export const ONE_PERSON_TRENDS_2027_MIGRATION_V2_KEY = 'one_person_trends_2027_book_seed_v2_lead_magnet_pro';
export const ONE_PERSON_TRENDS_2027_MIGRATION_V3_KEY = 'one_person_trends_2027_book_seed_v3_bestseller_swarm';
export const ONE_PERSON_TRENDS_2027_MIGRATION_V4_KEY = 'one_person_trends_2027_book_seed_v4_table_contrast_fix';
export const ONE_PERSON_TRENDS_2027_MIGRATION_V5_KEY = 'one_person_trends_2027_book_seed_v5_trilogy_accuracy';
export const ONE_PERSON_TRENDS_2027_MIGRATION_V6_KEY = 'one_person_trends_2027_book_seed_v6_human_editorial';
export const ONE_PERSON_TRENDS_2027_MIGRATION_V7_KEY = 'one_person_trends_2027_book_seed_v7_powerful_v5_clean_links';
export const ONE_PERSON_TRENDS_2027_MIGRATION_V8_KEY = 'one_person_trends_2027_book_seed_v8_crystal_clear_explainer';
export const ONE_PERSON_TRENDS_2027_MIGRATION_V9_KEY = 'one_person_trends_2027_book_seed_v9_back_cover_10_trends';
export const ONE_PERSON_TRENDS_2027_MIGRATION_V10_KEY = 'one_person_trends_2027_book_seed_v10_unified_4acts_10trends';
export const ONE_PERSON_TRENDS_2027_MIGRATION_V11_KEY = 'one_person_trends_2027_book_seed_v11_trend7_plain_thai';
export const ONE_PERSON_TRENDS_2027_MIGRATION_V12_KEY = 'one_person_trends_2027_book_seed_v12_ch4_crystal_clarity';
export const ONE_PERSON_TRENDS_2027_MIGRATION_V13_KEY = 'one_person_trends_2027_book_seed_v13_stripe_thailand_nuance';
export const ONE_PERSON_TRENDS_2027_MIGRATION_V14_KEY = 'one_person_trends_2027_book_seed_v14_consult_offer';

export const ONE_PERSON_TRENDS_2027_COVER_URL = '/api/uploads/one-person-trends-2027-cover-front-meb.png';
export const ONE_PERSON_TRENDS_2027_BACK_COVER_URL = '/api/uploads/one-person-trends-2027-cover-back-meb-v4.png';

const ASSET_COPY_MAP: Array<{ srcName: string; destName: string }> = [
    { srcName: 'cover-front-2027-meb.png', destName: 'one-person-trends-2027-cover-front-meb.png' },
    { srcName: 'cover-back-2027-meb.png', destName: 'one-person-trends-2027-cover-back-meb-v4.png' },
    { srcName: 'cover-hero-2027.jpg', destName: 'one-person-trends-2027-cover-hero.jpg' },
    { srcName: 'fig2-agentic-ai-guardrails.jpg', destName: 'one-person-trends-2027-fig2-agentic-ai.jpg' },
    { srcName: 'fig3-human-community-moat.jpg', destName: 'one-person-trends-2027-fig3-community-moat.jpg' },
    { srcName: 'fig4-sellable-asset-shield.jpg', destName: 'one-person-trends-2027-fig4-sellable-shield.jpg' },
];

export const ONE_PERSON_TRENDS_2027_PROJECT_TEMPLATE: Omit<
    Project,
    'createdAt' | 'updatedAt' | 'lastEditedTime'
> = {
    id: ONE_PERSON_TRENDS_2027_BOOK_ID,
    title: '10 เทรนด์ธุรกิจปี 2027 สำหรับ One-Person Company: คัมภีร์เปลี่ยนจาก “คนแบกงาน” สู่ “เจ้าของระบบทำกำไร”',
    status: 'Reviewing',
    theme:
        'ฉบับแจกฟรีระดับผู้บริหาร (Free Executive Report 2027) โดย เสวิญ (Saewin · OnePersonCEO) — วิเคราะห์ 10 เทรนด์ธุรกิจคนเดียวปี 2027 จากงานวิจัยระดับโลกและบริบทกฎหมาย-ภาษีไทย ผ่าปัญหาวิกฤตที่ Solopreneur กำลังเจอ พร้อมทางออกเชิงระบบด้วย Agentic AI, กฎ Monday-Test, Vibe Coding, Productized Service, Fractional Executive, GEO/AEO, Paid Micro-Community, Micro-M&A, ระบบรับเงินข้ามประเทศ และเกราะกฎหมาย-ภาษีไทย เชื่อมโยงต่อยอดสู่คลัง E-book ไตรภาค บทความเจาะลึก และช่องทางทักสอบถามโดยตรง',
    audience:
        'ผู้ประกอบการคนเดียว (One-Person Company / Solopreneur), ฟรีแลนซ์มืออาชีพ, ผู้บริหารอาวุโสที่กำลังเปิดบริษัทที่ปรึกษาคนเดียว และเจ้าของธุรกิจดิจิทัลไทยที่ต้องการสร้างอัตรากำไรสุทธิสูงโดยไม่เพิ่มพนักงาน',
    tone: 'Executive Editorial & Research-Backed Lead Magnet — เล่าเรื่องเปิดฉากจริง ตรึงด้วยสถิติวิจัยระดับโลกและตัวเลขบาทจริง จัดรูปเล่มระดับหนังสือพิมพ์จำหน่าย (Executive Callouts, ตารางเปรียบเทียบคมชัด, QR Code & ลิงก์ต่อยอดที่กลมกลืนไม่ยัดเยียด)',
    coverImageUrl: ONE_PERSON_TRENDS_2027_COVER_URL,
    backCoverUrl: ONE_PERSON_TRENDS_2027_BACK_COVER_URL,
    extraInfo: {
        roleOfBook: 'Flagship Free Lead-Magnet E-book & Executive Report 2027 (OnePersonCEO)',
        coreMessage:
            'ความได้เปรียบในปี 2027 ไม่ได้อยู่ที่ใครปั่นงานด้วย AI ได้เยอะสุด แต่คือใครวางระบบ Agentic AI อย่างคุมความเสี่ยงได้ ตั้งราคาตามมูลค่า ชนะใจมนุษย์ท่ามกลางทะเล AI Slop และสร้างบริษัทคนเดียวให้เป็นสินทรัพย์ที่ขายได้จริง',
        antiGoals:
            'ไม่ใช่บทความพยากรณ์เทรนด์ลอยๆ ที่ไม่มีตัวเลขรองรับ และไม่ยัดเยียดขายของแบบฮาร์ดเซลล์ แต่เป็นคัมภีร์แจกฟรีคุณภาพสูงที่เชื่อมผู้อ่านเข้าสู่คลัง E-book และบทความบน onepersonceo.com อย่างเป็นธรรมชาติ',
        authorPenName: 'เสวิญ (Saewin · OnePersonCEO)',
        edition: 'Free Executive Edition 2027',
    },
};

export const ONE_PERSON_TRENDS_2027_CHAPTERS: SeedBookChapterData[] = [
    ONE_PERSON_TRENDS_2027_CH0,
    ONE_PERSON_TRENDS_2027_CH1,
    ONE_PERSON_TRENDS_2027_CH2,
    ONE_PERSON_TRENDS_2027_CH3,
    ONE_PERSON_TRENDS_2027_CH4,
    ONE_PERSON_TRENDS_2027_CH5,
];

const CHAPTER_CTA_PRESET_MAP: Record<number, string[]> = {
    3: ['articles'],
    5: ['ebooks', 'consult'],
};

async function buildPresetCtaHtml(presetId: string): Promise<string> {
    const preset = ONEPERSON_FUNNEL_PRESETS.find((p) => p.id === presetId);
    if (!preset) {
        throw new Error(`Unknown OnePersonCEO preset: ${presetId}`);
    }
    const qrDataUrl = await QRCode.toDataURL(preset.url, { width: 220, margin: 1 });
    return buildExecutiveCtaHtml({
        eyebrow: preset.eyebrow,
        title: preset.title,
        description: preset.description,
        bonusLabel: preset.bonusLabel,
        buttonLabel: preset.buttonLabel,
        url: preset.url,
        qrDataUrl,
        variant: preset.variant,
    });
}

async function attachOnePersonTrendsCtas(chapterNo: number, content: string): Promise<string> {
    const presetIds = CHAPTER_CTA_PRESET_MAP[chapterNo];
    if (!presetIds || presetIds.length === 0) return content;

    let result = content.trimEnd();
    for (const presetId of presetIds) {
        const preset = ONEPERSON_FUNNEL_PRESETS.find((p) => p.id === presetId);
        if (!preset) continue;
        const fragment = `/go/${preset.slug}`;
        const hasCtaBox = new RegExp(
            `executive-cta-box[^\\n]*${fragment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`
        ).test(result);
        if (!hasCtaBox) {
            const boxHtml = await buildPresetCtaHtml(presetId);
            result = `${result}\n\n${boxHtml}`;
        }
    }
    return `${result}\n`;
}

export async function syncOnePersonTrends2027ImagesToUploads(dbDir: string): Promise<number> {
    const uploadsDir = path.dirname(dbDir);
    const sourceDir = path.resolve(dbDir, '..', '..', 'images', 'one-person-trends-2027');
    if (!existsSync(sourceDir)) return 0;

    if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
    }

    let copied = 0;
    for (const item of ASSET_COPY_MAP) {
        const src = path.join(sourceDir, item.srcName);
        const dest = path.join(uploadsDir, item.destName);
        if (existsSync(src) && !existsSync(dest)) {
            await copyFile(src, dest);
            copied++;
        }
    }
    return copied;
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

export interface OnePersonTrends2027SeedResult {
    applied: boolean;
    reason?: string;
    projectId: string;
    createdChapterCount: number;
    copiedAssetsCount: number;
}

/**
 * Idempotent one-time migration (v1–v5 -> v6) to seed & upgrade E-book #16:
 * "10 เทรนด์ธุรกิจปี 2027 สำหรับ One-Person Company" (Free Executive Lead-Magnet Edition)
 * without touching any other books.
 */
export async function runOnePersonTrends2027BookSeedMigration(
    dbDir: string
): Promise<OnePersonTrends2027SeedResult> {
    const migrationsFile = path.join(dbDir, 'migrations_state.json');
    const projectsFile = path.join(dbDir, 'projects.json');
    const chaptersIndexFile = path.join(dbDir, 'chapters_index.json');
    const chaptersDir = path.join(dbDir, 'chapters');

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

    if (migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V14_KEY]) {
        return {
            applied: false,
            reason: 'already_applied_v14',
            projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
            createdChapterCount: 0,
            copiedAssetsCount: 0,
        };
    }

    const copiedAssetsCount = await syncOnePersonTrends2027ImagesToUploads(dbDir);

    const now = new Date().toISOString();
    const projects = await readJsonArraySafe<Project>(projectsFile);
    const existingProjIdx = projects.findIndex((p) => p.id === ONE_PERSON_TRENDS_2027_BOOK_ID);

    if (existingProjIdx < 0) {
        const newProject: Project = {
            ...ONE_PERSON_TRENDS_2027_PROJECT_TEMPLATE,
            lastEditedTime: now,
            createdAt: now,
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify([newProject, ...projects], null, 2), 'utf-8');
    } else {
        projects[existingProjIdx] = {
            ...projects[existingProjIdx],
            theme: ONE_PERSON_TRENDS_2027_PROJECT_TEMPLATE.theme,
            tone: ONE_PERSON_TRENDS_2027_PROJECT_TEMPLATE.tone,
            coverImageUrl: ONE_PERSON_TRENDS_2027_COVER_URL,
            backCoverUrl: ONE_PERSON_TRENDS_2027_BACK_COVER_URL,
            extraInfo: {
                ...(projects[existingProjIdx].extraInfo || {}),
                ...ONE_PERSON_TRENDS_2027_PROJECT_TEMPLATE.extraInfo,
            },
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify(projects, null, 2), 'utf-8');
    }

    // Sync project-covers.json if present so MEB front/back covers display immediately on Production
    const coversFile = path.join(path.dirname(dbDir), 'project-covers.json');
    try {
        let coversMap: Record<string, { frontCoverUrl?: string | null; backCoverUrl?: string | null }> = {};
        if (existsSync(coversFile)) {
            coversMap = JSON.parse(await readFile(coversFile, 'utf-8')) || {};
        }
        coversMap[ONE_PERSON_TRENDS_2027_BOOK_ID] = {
            ...(coversMap[ONE_PERSON_TRENDS_2027_BOOK_ID] || {}),
            frontCoverUrl: ONE_PERSON_TRENDS_2027_COVER_URL,
            backCoverUrl: ONE_PERSON_TRENDS_2027_BACK_COVER_URL,
        };
        await writeFile(coversFile, JSON.stringify(coversMap, null, 2), 'utf-8');
    } catch {
        // Non-fatal if project-covers.json is unavailable
    }

    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    let createdChapterCount = 0;

    for (const seedChap of ONE_PERSON_TRENDS_2027_CHAPTERS) {
        const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`);
        const contentWithCtas = await attachOnePersonTrendsCtas(seedChap.chapterNo, seedChap.content);
        const cleanedContent = sanitizeBookContent(contentWithCtas);
        const cleanedTakeaways = sanitizeBookContent(seedChap.keyTakeaways);
        const cleanedTerminology = sanitizeBookContent(seedChap.keyTerminology);

        if (!existsSync(chapterFilePath)) {
            const chapterRecord: Chapter = {
                id: seedChap.id,
                projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
                title: seedChap.title,
                chapterNo: seedChap.chapterNo,
                status: 'Reviewing',
                content: cleanedContent,
                hasContent: Boolean(cleanedContent.trim()),
                keyTakeaways: cleanedTakeaways,
                keyTerminology: cleanedTerminology,
                createdAt: now,
                updatedAt: now,
            };

            await writeFile(chapterFilePath, JSON.stringify(chapterRecord, null, 2), 'utf-8');
            createdChapterCount++;
        } else {
            // Upgrade v1–v7 -> v8 (idempotent one-time upgrade guarded by V8 migration key)
            try {
                const existing: Chapter = JSON.parse(await readFile(chapterFilePath, 'utf-8'));
                const upgraded: Chapter = {
                    ...existing,
                    title: seedChap.title,
                    content: cleanedContent,
                    hasContent: Boolean(cleanedContent.trim()),
                    keyTakeaways: cleanedTakeaways,
                    keyTerminology: cleanedTerminology,
                    updatedAt: now,
                };
                await writeFile(chapterFilePath, JSON.stringify(upgraded, null, 2), 'utf-8');
            } catch {
                // Keep untouched if unreadable
            }
        }

        const idxEntry = index.find((item) => item.id === seedChap.id);
        if (!idxEntry) {
            index.push({
                id: seedChap.id,
                projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
                chapterNo: seedChap.chapterNo,
                title: seedChap.title,
                status: 'Reviewing',
                hasContent: true,
                updatedAt: now,
            });
        } else {
            idxEntry.title = seedChap.title;
            idxEntry.hasContent = true;
            idxEntry.updatedAt = now;
        }
    }

    await writeFile(chaptersIndexFile, JSON.stringify(index, null, 2), 'utf-8');

    if (!migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V1_KEY]) {
        migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V1_KEY] = {
            appliedAt: now,
            projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
            createdChapterCount,
            copiedAssetsCount,
        };
    }
    if (!migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V2_KEY]) {
        migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V2_KEY] = {
            appliedAt: now,
            projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
            createdChapterCount,
            copiedAssetsCount,
        };
    }
    if (!migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V3_KEY]) {
        migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V3_KEY] = {
            appliedAt: now,
            projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
            createdChapterCount,
            copiedAssetsCount,
        };
    }
    if (!migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V4_KEY]) {
        migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V4_KEY] = {
            appliedAt: now,
            projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
            createdChapterCount,
            copiedAssetsCount,
        };
    }
    if (!migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V5_KEY]) {
        migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V5_KEY] = {
            appliedAt: now,
            projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
            createdChapterCount,
            copiedAssetsCount,
        };
    }
    if (!migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V6_KEY]) {
        migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V6_KEY] = {
            appliedAt: now,
            projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
            createdChapterCount,
            copiedAssetsCount,
        };
    }
    if (!migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V7_KEY]) {
        migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V7_KEY] = {
            appliedAt: now,
            projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
            createdChapterCount,
            copiedAssetsCount,
        };
    }
    if (!migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V8_KEY]) {
        migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V8_KEY] = {
            appliedAt: now,
            projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
            createdChapterCount,
            copiedAssetsCount,
        };
    }
    if (!migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V9_KEY]) {
        migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V9_KEY] = {
            appliedAt: now,
            projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
            createdChapterCount,
            copiedAssetsCount,
        };
    }
    if (!migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V10_KEY]) {
        migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V10_KEY] = {
            appliedAt: now,
            projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
            createdChapterCount,
            copiedAssetsCount,
        };
    }
    if (!migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V11_KEY]) {
        migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V11_KEY] = {
            appliedAt: now,
            projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
            createdChapterCount,
            copiedAssetsCount,
        };
    }
    if (!migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V12_KEY]) {
        migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V12_KEY] = {
            appliedAt: now,
            projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
            createdChapterCount,
            copiedAssetsCount,
        };
    }
    if (!migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V13_KEY]) {
        migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V13_KEY] = {
            appliedAt: now,
            projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
            createdChapterCount,
            copiedAssetsCount,
        };
    }
    migrationState[ONE_PERSON_TRENDS_2027_MIGRATION_V14_KEY] = {
        appliedAt: now,
        projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
    };
    await writeFile(migrationsFile, JSON.stringify(migrationState, null, 2), 'utf-8');

    return {
        applied: true,
        projectId: ONE_PERSON_TRENDS_2027_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
    };
}
