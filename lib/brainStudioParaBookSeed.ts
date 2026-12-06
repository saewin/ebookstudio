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

export const BRAIN_STUDIO_PARA_BOOK_ID = '2026bs05-9a4a-4b20-9000-000000002026';
export const BRAIN_STUDIO_PARA_MIGRATION_V1_KEY = 'brain_studio_para_book_seed_v1';

export const BRAIN_STUDIO_PARA_COVER_URL = '/api/uploads/brain-studio-para-cover.png';

export const BRAIN_STUDIO_PARA_ASSET_FILENAMES = ['brain-studio-para-cover.png'];

export const BRAIN_STUDIO_PARA_PROJECT_TEMPLATE: Omit<Project, 'createdAt' | 'updatedAt' | 'lastEditedTime'> = {
    id: BRAIN_STUDIO_PARA_BOOK_ID,
    title: 'สร้างสมองที่ 2 (P.A.R.A.) ยุคใหม่ด้วย AI Agents: บริหารสมองให้มีไว้คิด ไม่ได้มีไว้จำ พร้อมพิมพ์เขียว BrainStudio, AGENTS.md และ SKILL.md',
    status: 'Reviewing',
    theme:
        'คู่มือปฏิบัติการสร้างสมองที่ 2 ยุค AI สำหรับผู้ประกอบการคนเดียว: สถาปัตยกรรม Inbox + P.A.R.A. และ Master Context, ถอดรหัส 7 บุคลิก AI Agent ประจำ BrainStudio 2.0, สูตรเขียน Prompt ระดับโปรดักชัน 5 ชั้น, ถอดเข็มทิศชีวิต-Brand Bible-SOP, คู่มือเขียน AGENTS.md และ SKILL.md พร้อมแจกชุด Prompt 5 ขั้นตอนสั่ง AI สร้างระบบเอง',
    audience:
        'ผู้ประกอบการคนเดียว (OnePersonCEO), เจ้าของแบรนด์, ฟรีแลนซ์, นักเขียน และผู้บริหารที่ต้องการเคลียร์สมอง จัดระเบียบความรู้ และใช้ AI Agents ทำงานแทนอย่างเป็นระบบโดยไม่ต้องเรียนจบสายโปรแกรมเมอร์',
    tone: 'Pragmatic Veteran — กระชับ จริงใจ เหมือนรุ่นพี่ในสนามธุรกิจเปิดหลังบ้านให้ดูจริง พร้อม Prompt แม่แบบ AGENTS.md / SKILL.md และขั้นตอนที่ลงมือทำตามได้ทันที',
    coverImageUrl: BRAIN_STUDIO_PARA_COVER_URL,
    backCoverUrl: null,
    extraInfo: {
        roleOfBook: 'Book 5 — AI Second Brain & Agent Architecture Playbook (OnePersonCEO)',
        coreMessage:
            'สมองมนุษย์มีไว้คิดและตัดสินใจ ไม่ได้มีไว้จำ — เปลี่ยนคลังโน้ต P.A.R.A. ที่เคยเป็นสุสานไฟล์ ให้กลายเป็นสมองปฏิบัติการที่มี AI Agents 7 บุคลิกพร้อมรัฐธรรมนูญ AGENTS.md และคู่มือ SKILL.md ทำงานแทนคุณทุกวัน',
        antiGoals:
            'ไม่สอนจดโน้ตสวยงามแล้วทิ้งไว้เฉยๆ และไม่สอนเขียนโค้ดเชิงทฤษฎีสำหรับวิศวกรซอฟต์แวร์ แต่สอนสถาปัตยกรรมและชุดคำสั่งจริงที่เจ้าของธุรกิจนำไปสร้างและใช้งานได้ทันที',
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
];

const CHAPTER_CTA_PRESET_MAP: Record<number, string[]> = {
    2: ['ebooks'],
    5: ['ceo2'],
    7: ['consult'],
    8: ['ceo2', 'articles'],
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
    const sourceDir = path.resolve(dbDir, '..', '..', 'images', 'brain-studio-para');
    if (!existsSync(sourceDir)) return 0;

    if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
    }

    let copied = 0;
    for (const filename of BRAIN_STUDIO_PARA_ASSET_FILENAMES) {
        const src = path.join(sourceDir, filename);
        const dest = path.join(uploadsDir, filename);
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
