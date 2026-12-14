import path from 'path';
import { readFile, writeFile, mkdir, copyFile } from 'fs/promises';
import { existsSync } from 'fs';
import QRCode from 'qrcode';
import { sanitizeBookContent } from './sanitize';
import { ONEPERSON_FUNNEL_PRESETS, buildExecutiveCtaHtml } from './onepersonCeoLinks';
import type { Chapter, ChapterIndexItem, Project } from './localDb';
import type { SeedBookChapterData } from './books/profitEngine/types';
import { BRAIN_STUDIO_PARA_CH0 } from './books/brainStudioPara/ch0';
import { BRAIN_STUDIO_PARA_CH1 } from './books/brainStudioPara/ch1';
import { BRAIN_STUDIO_PARA_CH2 } from './books/brainStudioPara/ch2';
import { BRAIN_STUDIO_PARA_CH3 } from './books/brainStudioPara/ch3';
import { BRAIN_STUDIO_PARA_CH4 } from './books/brainStudioPara/ch4';
import { BRAIN_STUDIO_PARA_CH5 } from './books/brainStudioPara/ch5';
import { BRAIN_STUDIO_PARA_CH6 } from './books/brainStudioPara/ch6';
import { BRAIN_STUDIO_PARA_CH7 } from './books/brainStudioPara/ch7';
import { BRAIN_STUDIO_PARA_CH8 } from './books/brainStudioPara/ch8';
import { BRAIN_STUDIO_PARA_CH9 } from './books/brainStudioPara/ch9';
import { BRAIN_STUDIO_PARA_CH10 } from './books/brainStudioPara/ch10';
import { BRAIN_STUDIO_PARA_CH11 } from './books/brainStudioPara/ch11';
import { BRAIN_STUDIO_PARA_CH12 } from './books/brainStudioPara/ch12';

export const BRAIN_STUDIO_PARA_BOOK_ID = '2026bs05-9a4a-4b20-9000-000000002026';
export const BRAIN_STUDIO_PARA_MIGRATION_V1_KEY = 'brain_studio_para_book_seed_v1';
export const BRAIN_STUDIO_PARA_MIGRATION_V2_KEY = 'brain_studio_para_book_seed_v2_3brain_os';
export const BRAIN_STUDIO_PARA_MIGRATION_V3_KEY = 'brain_studio_para_book_seed_v3_manifesto_meaning';

export const BRAIN_STUDIO_PARA_COVER_URL = '/api/uploads/brain-studio-para-cover.png';

export const BRAIN_STUDIO_PARA_ASSET_FILENAMES = [
    'brain-studio-para-cover.png',
    'three-brain-os-master-diagram.svg',
    'project-to-area-orchestrator-rag.svg',
];

const VIBE_CODING_SHARED_ASSET_FILENAMES = [
    'step-01-antigravity-workspace.png',
    'step-01b-antigravity-accept-run.png',
];

export const BRAIN_STUDIO_PARA_PROJECT_TEMPLATE: Omit<Project, 'createdAt' | 'updatedAt' | 'lastEditedTime'> = {
    id: BRAIN_STUDIO_PARA_BOOK_ID,
    title: 'ระบบปฏิบัติการสมอง 3 ชั้นบน Google Antigravity IDE (3-Brain OS)',
    status: 'Reviewing',
    theme:
        'ผสานปรัชญา OnePersonCEO 8 บทสู่พิมพ์เขียวปฏิบัติจริงบน Google Antigravity IDE: โอนภาระ “อดีต” ให้คลัง RAG และโอนงาน “อนาคต” ให้ทีมเอเจนต์กับ Area Orchestrator ขยันแข่งกับเงินเฟ้อแทนเรา เพื่อสร้างอาณาเขต มีตังค์ · มีเวลา · มีสุข(ภาพ) และคืนสมองมนุษย์กลับสู่ปัจจุบันขณะ (The Now) เพื่อค้นหาความหมายที่แท้จริงของชีวิต',
    audience:
        'ผู้ประกอบการคนเดียว (OnePersonCEO), เจ้าของแบรนด์, ฟรีแลนซ์, นักเขียน และผู้บริหารที่ไม่ใช่สายโปรแกรมเมอร์ แต่อยากออกจากวงล้อหนูถีบจักรด้วยการสร้างระบบสมอง 3 ชั้นบน Google Antigravity IDE ให้เหลือสมองและเวลาไว้ใช้กับความหมายของชีวิต',
    tone: 'Pragmatic Philosopher & Veteran — ลุ่มลึกแต่จับต้องได้จริง เหมือนรุ่นพี่ในสนามธุรกิจ 25+ ปีที่ผสานปรัชญาชีวิตสี่พันสัปดาห์ พลังแห่งจิตปัจจุบัน และความจริงทางเศรษฐศาสตร์เข้ากับแผนภาพ 3-Brain OS แม่แบบ AGENTS.md / SKILL.md และชุดคำสั่ง Google Antigravity IDE ที่ลงมือทำได้ทันที',
    coverImageUrl: BRAIN_STUDIO_PARA_COVER_URL,
    backCoverUrl: null,
    extraInfo: {
        roleOfBook: 'Book 5 (V3 Manifesto Edition) — 3-Brain Operating System on Google Antigravity IDE (OnePersonCEO)',
        coreMessage:
            'ปลดแอกสมองมนุษย์จากกรงขังงานซ้ำและเงินเฟ้อด้วยระบบสมอง 3 ชั้นบน Google Antigravity IDE: สมองที่ 1 ล้างหัวคืนจิตสู่ปัจจุบันขณะ (Inbox + P.A.R.A. + Life Pulse 3 เสาหลัก) และสงวนทักษะแก่นแท้ 20%, สมองที่ 2 ระดับเถ้าแก่แปลงความรู้เป็นทรัพย์สินแท้ใต้ AGENTS.md + SKILL.md, และสมองที่ 3 ระดับ CEO เดินเครื่อง Area Orchestrator + RAG แทนเรา 24 ชม. เพื่อให้เหลือสมองมนุษย์ไว้ค้นหาความหมายที่แท้จริงของชีวิต',
        antiGoals:
            'ไม่สอนจดโน้ตสวยงามแล้วทิ้งเป็นสุสานไฟล์ ไม่สอนอัปเกรดตัวเองให้เหนื่อยหนักขึ้นในวงล้อเดิม และไม่สอนเขียนโค้ดเชิงทฤษฎีสำหรับวิศวกรซอฟต์แวร์ แต่สอนสร้างระบบสมอง 3 ชั้นที่เป็นกรรมสิทธิ์ของตัวเอง 100% เพื่อคืนเวลาและสมองให้ชีวิตจริง',
        authorPenName: 'เสวิญ (Saewin · OnePersonCEO)',
    },
};

export const BRAIN_STUDIO_PARA_CHAPTERS: SeedBookChapterData[] = [
    BRAIN_STUDIO_PARA_CH0,
    BRAIN_STUDIO_PARA_CH1,
    BRAIN_STUDIO_PARA_CH2,
    BRAIN_STUDIO_PARA_CH3,
    BRAIN_STUDIO_PARA_CH4,
    BRAIN_STUDIO_PARA_CH5,
    BRAIN_STUDIO_PARA_CH6,
    BRAIN_STUDIO_PARA_CH7,
    BRAIN_STUDIO_PARA_CH8,
    BRAIN_STUDIO_PARA_CH9,
    BRAIN_STUDIO_PARA_CH10,
    BRAIN_STUDIO_PARA_CH11,
    BRAIN_STUDIO_PARA_CH12,
];

const CHAPTER_CTA_PRESET_MAP: Record<number, string[]> = {
    3: ['ebooks'],
    6: ['ceo2'],
    9: ['ceo2'],
    11: ['consult'],
    12: ['ceo2', 'articles'],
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

export async function attachBrainStudioParaCtas(chapterNo: number, content: string): Promise<string> {
    const presetIds = CHAPTER_CTA_PRESET_MAP[chapterNo];
    if (!presetIds || presetIds.length === 0) return content;

    let result = content.trimEnd();
    for (const presetId of presetIds) {
        const preset = ONEPERSON_FUNNEL_PRESETS.find((p) => p.id === presetId);
        if (!preset) continue;
        const fragment = `/go/${preset.slug}`;
        const hasCtaBox = new RegExp(`executive-cta-box[^\\n]*${fragment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(
            result
        );
        if (!hasCtaBox) {
            const boxHtml = await buildPresetCtaHtml(presetId);
            result = `${result}\n\n${boxHtml}`;
        }
    }
    return `${result}\n`;
}

export async function syncBrainStudioParaImagesToUploads(dbDir: string): Promise<number> {
    const uploadsDir = path.dirname(dbDir);
    const relSourceDir = path.resolve(dbDir, '..', '..', 'images', 'brain-studio-para');
    const sourceDir = existsSync(relSourceDir)
        ? relSourceDir
        : path.join(process.cwd(), 'public', 'images', 'brain-studio-para');

    const relVibeDir = path.resolve(dbDir, '..', '..', 'images', 'vibe-coding-content-book');
    const vibeSourceDir = existsSync(relVibeDir)
        ? relVibeDir
        : path.join(process.cwd(), 'public', 'images', 'vibe-coding-content-book');

    if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
    }

    let copied = 0;
    if (existsSync(sourceDir)) {
        for (const filename of BRAIN_STUDIO_PARA_ASSET_FILENAMES) {
            const src = path.join(sourceDir, filename);
            const dest = path.join(uploadsDir, filename);
            if (existsSync(src) && !existsSync(dest)) {
                await copyFile(src, dest);
                copied++;
            }
        }
    }

    if (existsSync(vibeSourceDir)) {
        for (const filename of VIBE_CODING_SHARED_ASSET_FILENAMES) {
            const src = path.join(vibeSourceDir, filename);
            const dest = path.join(uploadsDir, filename);
            if (existsSync(src) && !existsSync(dest)) {
                await copyFile(src, dest);
                copied++;
            }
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

export interface BrainStudioParaSeedResult {
    applied: boolean;
    reason?: string;
    projectId: string;
    createdChapterCount: number;
    copiedAssetsCount: number;
}

/**
 * Idempotent one-time migration to seed Book 5:
 * "สร้างสมองที่ 2 (P.A.R.A.) ยุคใหม่ด้วย AI Agents (BrainStudio 2.0 Edition)"
 * without ever overwriting custom user edits.
 */
export async function runBrainStudioParaBookSeedMigration(dbDir: string): Promise<BrainStudioParaSeedResult> {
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

    if (migrationState[BRAIN_STUDIO_PARA_MIGRATION_V1_KEY]) {
        return {
            applied: false,
            reason: 'already_applied_v1',
            projectId: BRAIN_STUDIO_PARA_BOOK_ID,
            createdChapterCount: 0,
            copiedAssetsCount: 0,
        };
    }

    const copiedAssetsCount = await syncBrainStudioParaImagesToUploads(dbDir);

    const now = new Date().toISOString();
    const projects = await readJsonArraySafe<Project>(projectsFile);
    const existingProjIdx = projects.findIndex((p) => p.id === BRAIN_STUDIO_PARA_BOOK_ID);

    if (existingProjIdx < 0) {
        const newProject: Project = {
            ...BRAIN_STUDIO_PARA_PROJECT_TEMPLATE,
            lastEditedTime: now,
            createdAt: now,
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify([newProject, ...projects], null, 2), 'utf-8');
    } else if (!projects[existingProjIdx].coverImageUrl) {
        projects[existingProjIdx] = {
            ...projects[existingProjIdx],
            coverImageUrl: BRAIN_STUDIO_PARA_COVER_URL,
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify(projects, null, 2), 'utf-8');
    }

    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    let createdChapterCount = 0;

    for (const seedChap of BRAIN_STUDIO_PARA_CHAPTERS) {
        const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`);
        const contentWithCtas = await attachBrainStudioParaCtas(seedChap.chapterNo, seedChap.content);
        const cleanedContent = sanitizeBookContent(contentWithCtas);
        const cleanedTakeaways = sanitizeBookContent(seedChap.keyTakeaways);
        const cleanedTerminology = sanitizeBookContent(seedChap.keyTerminology);

        if (!existsSync(chapterFilePath)) {
            const chapterRecord: Chapter = {
                id: seedChap.id,
                projectId: BRAIN_STUDIO_PARA_BOOK_ID,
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
        }

        const idxEntry = index.find((item) => item.id === seedChap.id);
        if (!idxEntry) {
            index.push({
                id: seedChap.id,
                projectId: BRAIN_STUDIO_PARA_BOOK_ID,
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

    migrationState[BRAIN_STUDIO_PARA_MIGRATION_V1_KEY] = {
        appliedAt: now,
        projectId: BRAIN_STUDIO_PARA_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
    };
    await writeFile(migrationsFile, JSON.stringify(migrationState, null, 2), 'utf-8');

    return {
        applied: true,
        projectId: BRAIN_STUDIO_PARA_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
    };
}

export interface BrainStudioParaV2Result {
    applied: boolean;
    reason?: string;
    projectId: string;
    createdChapterCount: number;
    updatedChapterCount: number;
    skippedCustomEdits: string[];
    copiedAssetsCount: number;
}

/**
 * Idempotent v2 migration to upgrade Book 5 to the 13-chapter
 * "ระบบปฏิบัติการสมอง 3 ชั้นบน Google Antigravity IDE (3-Brain OS)"
 * without ever overwriting custom user edits.
 */
export async function runBrainStudioParaBookV2Migration(dbDir: string): Promise<BrainStudioParaV2Result> {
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

    if (migrationState[BRAIN_STUDIO_PARA_MIGRATION_V2_KEY]) {
        return {
            applied: false,
            reason: 'already_applied_v2',
            projectId: BRAIN_STUDIO_PARA_BOOK_ID,
            createdChapterCount: 0,
            updatedChapterCount: 0,
            skippedCustomEdits: [],
            copiedAssetsCount: 0,
        };
    }

    const copiedAssetsCount = await syncBrainStudioParaImagesToUploads(dbDir);
    const v1AppliedAt: string | undefined = migrationState[BRAIN_STUDIO_PARA_MIGRATION_V1_KEY]?.appliedAt;

    const now = new Date().toISOString();
    const projects = await readJsonArraySafe<Project>(projectsFile);
    const existingProjIdx = projects.findIndex((p) => p.id === BRAIN_STUDIO_PARA_BOOK_ID);

    if (existingProjIdx < 0) {
        const newProject: Project = {
            ...BRAIN_STUDIO_PARA_PROJECT_TEMPLATE,
            lastEditedTime: now,
            createdAt: now,
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify([newProject, ...projects], null, 2), 'utf-8');
    } else {
        const proj = projects[existingProjIdx];
        const shouldUpdateProject =
            !v1AppliedAt ||
            proj.updatedAt === v1AppliedAt ||
            proj.title.startsWith('สร้างสมองที่ 2 (P.A.R.A.) ยุคใหม่ด้วย AI Agents');

        if (shouldUpdateProject) {
            projects[existingProjIdx] = {
                ...proj,
                title: BRAIN_STUDIO_PARA_PROJECT_TEMPLATE.title,
                theme: BRAIN_STUDIO_PARA_PROJECT_TEMPLATE.theme,
                audience: BRAIN_STUDIO_PARA_PROJECT_TEMPLATE.audience,
                tone: BRAIN_STUDIO_PARA_PROJECT_TEMPLATE.tone,
                coverImageUrl: proj.coverImageUrl || BRAIN_STUDIO_PARA_COVER_URL,
                backCoverUrl:
                    proj.backCoverUrl !== undefined ? proj.backCoverUrl : BRAIN_STUDIO_PARA_PROJECT_TEMPLATE.backCoverUrl,
                extraInfo: {
                    ...(proj.extraInfo || {}),
                    ...BRAIN_STUDIO_PARA_PROJECT_TEMPLATE.extraInfo,
                },
                lastEditedTime: now,
                updatedAt: now,
            };
            await writeFile(projectsFile, JSON.stringify(projects, null, 2), 'utf-8');
        }
    }

    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    let createdChapterCount = 0;
    let updatedChapterCount = 0;
    const skippedCustomEdits: string[] = [];

    for (const seedChap of BRAIN_STUDIO_PARA_CHAPTERS) {
        const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`);
        const contentWithCtas = await attachBrainStudioParaCtas(seedChap.chapterNo, seedChap.content);
        const cleanedContent = sanitizeBookContent(contentWithCtas);
        const cleanedTakeaways = sanitizeBookContent(seedChap.keyTakeaways);
        const cleanedTerminology = sanitizeBookContent(seedChap.keyTerminology);

        let savedChapter: Chapter;

        if (!existsSync(chapterFilePath)) {
            const chapterRecord: Chapter = {
                id: seedChap.id,
                projectId: BRAIN_STUDIO_PARA_BOOK_ID,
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
            savedChapter = chapterRecord;
        } else {
            let existing: Chapter | null = null;
            try {
                existing = JSON.parse(await readFile(chapterFilePath, 'utf-8')) as Chapter;
            } catch {
                existing = null;
            }

            if (existing && v1AppliedAt && existing.updatedAt === v1AppliedAt) {
                const updatedChapter: Chapter = {
                    ...existing,
                    projectId: BRAIN_STUDIO_PARA_BOOK_ID,
                    title: seedChap.title,
                    chapterNo: seedChap.chapterNo,
                    content: cleanedContent,
                    hasContent: Boolean(cleanedContent.trim()),
                    keyTakeaways: cleanedTakeaways,
                    keyTerminology: cleanedTerminology,
                    updatedAt: now,
                };
                await writeFile(chapterFilePath, JSON.stringify(updatedChapter, null, 2), 'utf-8');
                updatedChapterCount++;
                savedChapter = updatedChapter;
            } else {
                skippedCustomEdits.push(seedChap.id);
                savedChapter = existing || {
                    id: seedChap.id,
                    projectId: BRAIN_STUDIO_PARA_BOOK_ID,
                    title: seedChap.title,
                    chapterNo: seedChap.chapterNo,
                    status: 'Reviewing',
                    content: '',
                    hasContent: false,
                    updatedAt: now,
                };
            }
        }

        const idxEntry = index.find((item) => item.id === seedChap.id);
        const actualHasContent =
            savedChapter.hasContent !== undefined ? savedChapter.hasContent : Boolean(savedChapter.content?.trim());
        const actualUpdatedAt = savedChapter.updatedAt || now;

        if (!idxEntry) {
            index.push({
                id: seedChap.id,
                projectId: BRAIN_STUDIO_PARA_BOOK_ID,
                chapterNo: savedChapter.chapterNo,
                title: savedChapter.title,
                status: savedChapter.status || 'Reviewing',
                hasContent: actualHasContent,
                updatedAt: actualUpdatedAt,
            });
        } else {
            idxEntry.projectId = BRAIN_STUDIO_PARA_BOOK_ID;
            idxEntry.chapterNo = savedChapter.chapterNo;
            idxEntry.title = savedChapter.title;
            idxEntry.status = savedChapter.status || idxEntry.status;
            idxEntry.hasContent = actualHasContent;
            idxEntry.updatedAt = actualUpdatedAt;
        }
    }

    await writeFile(chaptersIndexFile, JSON.stringify(index, null, 2), 'utf-8');

    migrationState[BRAIN_STUDIO_PARA_MIGRATION_V2_KEY] = {
        appliedAt: now,
        projectId: BRAIN_STUDIO_PARA_BOOK_ID,
        createdChapterCount,
        updatedChapterCount,
        skippedCustomEdits,
        copiedAssetsCount,
        totalChapters: BRAIN_STUDIO_PARA_CHAPTERS.length,
    };
    await writeFile(migrationsFile, JSON.stringify(migrationState, null, 2), 'utf-8');

    return {
        applied: true,
        projectId: BRAIN_STUDIO_PARA_BOOK_ID,
        createdChapterCount,
        updatedChapterCount,
        skippedCustomEdits,
        copiedAssetsCount,
    };
}

/**
 * Idempotent v3 migration to upgrade Book 5 to the OnePersonCEO 8-Part Manifesto
 * & Meaning-of-Life Edition ("เหลือสมองมนุษย์ไว้ค้นหาความหมายของชีวิต")
 * without ever overwriting custom manual user edits.
 */
export async function runBrainStudioParaBookV3Migration(dbDir: string): Promise<BrainStudioParaV2Result> {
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

    if (migrationState[BRAIN_STUDIO_PARA_MIGRATION_V3_KEY]) {
        return {
            applied: false,
            reason: 'already_applied_v3',
            projectId: BRAIN_STUDIO_PARA_BOOK_ID,
            createdChapterCount: 0,
            updatedChapterCount: 0,
            skippedCustomEdits: [],
            copiedAssetsCount: 0,
        };
    }

    const copiedAssetsCount = await syncBrainStudioParaImagesToUploads(dbDir);
    const v1AppliedAt: string | undefined = migrationState[BRAIN_STUDIO_PARA_MIGRATION_V1_KEY]?.appliedAt;
    const v2AppliedAt: string | undefined = migrationState[BRAIN_STUDIO_PARA_MIGRATION_V2_KEY]?.appliedAt;

    const now = new Date().toISOString();
    const projects = await readJsonArraySafe<Project>(projectsFile);
    const existingProjIdx = projects.findIndex((p) => p.id === BRAIN_STUDIO_PARA_BOOK_ID);

    if (existingProjIdx < 0) {
        const newProject: Project = {
            ...BRAIN_STUDIO_PARA_PROJECT_TEMPLATE,
            lastEditedTime: now,
            createdAt: now,
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify([newProject, ...projects], null, 2), 'utf-8');
    } else {
        const proj = projects[existingProjIdx];
        const shouldUpdateProject =
            (!v2AppliedAt && !v1AppliedAt) ||
            (v2AppliedAt && proj.updatedAt === v2AppliedAt) ||
            (v1AppliedAt && proj.updatedAt === v1AppliedAt) ||
            proj.title === BRAIN_STUDIO_PARA_PROJECT_TEMPLATE.title;

        if (shouldUpdateProject) {
            projects[existingProjIdx] = {
                ...proj,
                title: BRAIN_STUDIO_PARA_PROJECT_TEMPLATE.title,
                theme: BRAIN_STUDIO_PARA_PROJECT_TEMPLATE.theme,
                audience: BRAIN_STUDIO_PARA_PROJECT_TEMPLATE.audience,
                tone: BRAIN_STUDIO_PARA_PROJECT_TEMPLATE.tone,
                coverImageUrl: proj.coverImageUrl || BRAIN_STUDIO_PARA_COVER_URL,
                backCoverUrl:
                    proj.backCoverUrl !== undefined ? proj.backCoverUrl : BRAIN_STUDIO_PARA_PROJECT_TEMPLATE.backCoverUrl,
                extraInfo: {
                    ...(proj.extraInfo || {}),
                    ...BRAIN_STUDIO_PARA_PROJECT_TEMPLATE.extraInfo,
                },
                lastEditedTime: now,
                updatedAt: now,
            };
            await writeFile(projectsFile, JSON.stringify(projects, null, 2), 'utf-8');
        }
    }

    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    let createdChapterCount = 0;
    let updatedChapterCount = 0;
    const skippedCustomEdits: string[] = [];

    for (const seedChap of BRAIN_STUDIO_PARA_CHAPTERS) {
        const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`);
        const contentWithCtas = await attachBrainStudioParaCtas(seedChap.chapterNo, seedChap.content);
        const cleanedContent = sanitizeBookContent(contentWithCtas);
        const cleanedTakeaways = sanitizeBookContent(seedChap.keyTakeaways);
        const cleanedTerminology = sanitizeBookContent(seedChap.keyTerminology);

        let savedChapter: Chapter;

        if (!existsSync(chapterFilePath)) {
            const chapterRecord: Chapter = {
                id: seedChap.id,
                projectId: BRAIN_STUDIO_PARA_BOOK_ID,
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
            savedChapter = chapterRecord;
        } else {
            let existing: Chapter | null = null;
            try {
                existing = JSON.parse(await readFile(chapterFilePath, 'utf-8')) as Chapter;
            } catch {
                existing = null;
            }

            const isUntouchedSeed =
                Boolean(existing) &&
                ((Boolean(v2AppliedAt) && existing!.updatedAt === v2AppliedAt) ||
                    (Boolean(v1AppliedAt) && existing!.updatedAt === v1AppliedAt));

            if (existing && isUntouchedSeed) {
                const updatedChapter: Chapter = {
                    ...existing,
                    projectId: BRAIN_STUDIO_PARA_BOOK_ID,
                    title: seedChap.title,
                    chapterNo: seedChap.chapterNo,
                    content: cleanedContent,
                    hasContent: Boolean(cleanedContent.trim()),
                    keyTakeaways: cleanedTakeaways,
                    keyTerminology: cleanedTerminology,
                    updatedAt: now,
                };
                await writeFile(chapterFilePath, JSON.stringify(updatedChapter, null, 2), 'utf-8');
                updatedChapterCount++;
                savedChapter = updatedChapter;
            } else {
                skippedCustomEdits.push(seedChap.id);
                savedChapter = existing || {
                    id: seedChap.id,
                    projectId: BRAIN_STUDIO_PARA_BOOK_ID,
                    title: seedChap.title,
                    chapterNo: seedChap.chapterNo,
                    status: 'Reviewing',
                    content: '',
                    hasContent: false,
                    updatedAt: now,
                };
            }
        }

        const idxEntry = index.find((item) => item.id === seedChap.id);
        const actualHasContent =
            savedChapter.hasContent !== undefined ? savedChapter.hasContent : Boolean(savedChapter.content?.trim());
        const actualUpdatedAt = savedChapter.updatedAt || now;

        if (!idxEntry) {
            index.push({
                id: seedChap.id,
                projectId: BRAIN_STUDIO_PARA_BOOK_ID,
                chapterNo: savedChapter.chapterNo,
                title: savedChapter.title,
                status: savedChapter.status || 'Reviewing',
                hasContent: actualHasContent,
                updatedAt: actualUpdatedAt,
            });
        } else {
            idxEntry.projectId = BRAIN_STUDIO_PARA_BOOK_ID;
            idxEntry.chapterNo = savedChapter.chapterNo;
            idxEntry.title = savedChapter.title;
            idxEntry.status = savedChapter.status || idxEntry.status;
            idxEntry.hasContent = actualHasContent;
            idxEntry.updatedAt = actualUpdatedAt;
        }
    }

    await writeFile(chaptersIndexFile, JSON.stringify(index, null, 2), 'utf-8');

    migrationState[BRAIN_STUDIO_PARA_MIGRATION_V3_KEY] = {
        appliedAt: now,
        projectId: BRAIN_STUDIO_PARA_BOOK_ID,
        createdChapterCount,
        updatedChapterCount,
        skippedCustomEdits,
        copiedAssetsCount,
        totalChapters: BRAIN_STUDIO_PARA_CHAPTERS.length,
    };
    await writeFile(migrationsFile, JSON.stringify(migrationState, null, 2), 'utf-8');

    return {
        applied: true,
        projectId: BRAIN_STUDIO_PARA_BOOK_ID,
        createdChapterCount,
        updatedChapterCount,
        skippedCustomEdits,
        copiedAssetsCount,
    };
}
