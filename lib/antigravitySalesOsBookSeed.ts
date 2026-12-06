import path from 'path';
import { readFile, writeFile, mkdir, copyFile } from 'fs/promises';
import { existsSync } from 'fs';
import QRCode from 'qrcode';
import { sanitizeBookContent } from './sanitize';
import { ONEPERSON_FUNNEL_PRESETS, buildExecutiveCtaHtml } from './onepersonCeoLinks';
import type { Chapter, ChapterIndexItem, Project } from './localDb';
import type { SeedBookChapterData } from './books/profitEngine/types';
import { ANTIGRAVITY_SALES_OS_CH0 } from './books/antigravitySalesOs/ch0';
import { ANTIGRAVITY_SALES_OS_CH1 } from './books/antigravitySalesOs/ch1';
import { ANTIGRAVITY_SALES_OS_CH2 } from './books/antigravitySalesOs/ch2';
import { ANTIGRAVITY_SALES_OS_CH3 } from './books/antigravitySalesOs/ch3';
import { ANTIGRAVITY_SALES_OS_CH4 } from './books/antigravitySalesOs/ch4';
import { ANTIGRAVITY_SALES_OS_CH5 } from './books/antigravitySalesOs/ch5';
import { ANTIGRAVITY_SALES_OS_CH6 } from './books/antigravitySalesOs/ch6';
import { ANTIGRAVITY_SALES_OS_CH7 } from './books/antigravitySalesOs/ch7';
import { ANTIGRAVITY_SALES_OS_CH8 } from './books/antigravitySalesOs/ch8';

export const ANTIGRAVITY_SALES_OS_BOOK_ID = '2026ag01-5a1e-4050-9000-000000002026';
export const ANTIGRAVITY_SALES_OS_MIGRATION_V1_KEY = 'antigravity_sales_os_book_seed_v1';
export const ANTIGRAVITY_SALES_OS_MIGRATION_V2_KEY = 'antigravity_sales_os_book_seed_v2_infographic';

export const ANTIGRAVITY_SALES_OS_COVER_URL = '/api/uploads/antigravity-sales-os-cover.png';

export const ANTIGRAVITY_SALES_OS_ASSET_FILENAMES = [
    'antigravity-sales-os-cover.png',
    'full-funnel-os-thai-infographic.png',
];

export const ANTIGRAVITY_SALES_OS_PROJECT_TEMPLATE: Omit<Project, 'createdAt' | 'updatedAt' | 'lastEditedTime'> = {
    id: ANTIGRAVITY_SALES_OS_BOOK_ID,
    title: 'คุมทั้งเครื่องจักรขายด้วย Antigravity: พิมพ์เขียว Full-Funnel Marketing & Sales OS สำหรับผู้ประกอบการคนเดียว',
    status: 'Reviewing',
    theme:
        'Flagship Playbook ภาคปฏิบัติครบวงจรตั้งแต่ต้นน้ำยันปิดบิลด้วย Antigravity: 4+1 Agent Blueprint, Meta Ads API Auto-Pilot, โรงงานภาพสตูดิโอ+Icebreakers, พนักงานขาย AI 24 ชม. พร้อม Dual-Layer Guardrails, AI Vision ตรวจสลิป+Code-Level Gate ใบปะหน้า, Follow-up <24 ชม. & >24 ชม. (API + Chrome Extension), Google Ads และ Starter Kit พร้อมใช้จริง',
    audience:
        'ผู้ประกอบการคนเดียว (One-Person Company), เจ้าของแบรนด์ออนไลน์ และผู้บริหาร SME ที่ไม่ใช่สายโปรแกรมเมอร์แต่อยากคุมระบบยิงแอด ปิดการขาย และติดตามลูกค้าครบวงจรด้วย AI',
    tone: 'Pragmatic Veteran — ตรงไปตรงมา เข้มข้นด้วยสถาปัตยกรรมจริง กฎ Guardrails จริง สคริปต์คำสั่งจริง และตัวเลขบาทต่อชิ้นที่ลงมือทำตามได้ทันที',
    coverImageUrl: ANTIGRAVITY_SALES_OS_COVER_URL,
    backCoverUrl: null,
    extraInfo: {
        roleOfBook: 'Flagship Practical Playbook & Starter Kit (OnePersonCEO)',
        coreMessage:
            'AI แยกชิ้นแค่ช่วยพิมพ์งานไวขึ้น แต่ Full-Funnel Marketing & Sales OS บน Antigravity คือการคุมเครื่องจักรขายครบวงจรตั้งแต่ยิงแอด ปิดการขาย ตรวจสลิป ยันซื้อซ้ำด้วยตัวคนเดียว',
        antiGoals:
            'ไม่ใช่ตำราทฤษฎี AI ลอยๆ และไม่ใช่คู่มือสอนเขียนโค้ดสำหรับโปรแกรมเมอร์ แต่เป็นพิมพ์เขียวสั่งการสำหรับเจ้าของธุรกิจที่ต้องการกำไรและเวลาคืนจริง',
        authorPenName: 'เสวิญ (Saewin · OnePersonCEO)',
    },
};

export const ANTIGRAVITY_SALES_OS_CHAPTERS: SeedBookChapterData[] = [
    ANTIGRAVITY_SALES_OS_CH0,
    ANTIGRAVITY_SALES_OS_CH1,
    ANTIGRAVITY_SALES_OS_CH2,
    ANTIGRAVITY_SALES_OS_CH3,
    ANTIGRAVITY_SALES_OS_CH4,
    ANTIGRAVITY_SALES_OS_CH5,
    ANTIGRAVITY_SALES_OS_CH6,
    ANTIGRAVITY_SALES_OS_CH7,
    ANTIGRAVITY_SALES_OS_CH8,
];

const CHAPTER_CTA_PRESET_MAP: Record<number, string[]> = {
    2: ['ebooks'],
    4: ['ceo2'],
    6: ['consult'],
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

export async function attachAntigravitySalesOsCtas(chapterNo: number, content: string): Promise<string> {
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

export async function syncAntigravitySalesOsImagesToUploads(dbDir: string): Promise<number> {
    const uploadsDir = path.dirname(dbDir);
    const sourceDir = path.resolve(dbDir, '..', '..', 'images', 'antigravity-sales-os');
    if (!existsSync(sourceDir)) return 0;

    if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
    }

    let copied = 0;
    for (const filename of ANTIGRAVITY_SALES_OS_ASSET_FILENAMES) {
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

export interface AntigravitySalesOsSeedResult {
    applied: boolean;
    reason?: string;
    projectId: string;
    createdChapterCount: number;
    copiedAssetsCount: number;
}

/**
 * Idempotent one-time migration to seed the Flagship Book
 * "คุมทั้งเครื่องจักรขายด้วย Antigravity: Full-Funnel Marketing & Sales OS"
 * without ever overwriting custom user edits.
 */
export async function runAntigravitySalesOsBookSeedMigration(
    dbDir: string
): Promise<AntigravitySalesOsSeedResult> {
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

    if (migrationState[ANTIGRAVITY_SALES_OS_MIGRATION_V2_KEY]) {
        return {
            applied: false,
            reason: 'already_applied_v2',
            projectId: ANTIGRAVITY_SALES_OS_BOOK_ID,
            createdChapterCount: 0,
            copiedAssetsCount: 0,
        };
    }

    const copiedAssetsCount = await syncAntigravitySalesOsImagesToUploads(dbDir);

    const now = new Date().toISOString();
    const projects = await readJsonArraySafe<Project>(projectsFile);
    const existingProjIdx = projects.findIndex((p) => p.id === ANTIGRAVITY_SALES_OS_BOOK_ID);

    if (existingProjIdx < 0) {
        const newProject: Project = {
            ...ANTIGRAVITY_SALES_OS_PROJECT_TEMPLATE,
            lastEditedTime: now,
            createdAt: now,
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify([newProject, ...projects], null, 2), 'utf-8');
    } else if (!projects[existingProjIdx].coverImageUrl) {
        projects[existingProjIdx] = {
            ...projects[existingProjIdx],
            coverImageUrl: ANTIGRAVITY_SALES_OS_COVER_URL,
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify(projects, null, 2), 'utf-8');
    }

    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    let createdChapterCount = 0;

    for (const seedChap of ANTIGRAVITY_SALES_OS_CHAPTERS) {
        const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`);
        const contentWithCtas = await attachAntigravitySalesOsCtas(seedChap.chapterNo, seedChap.content);
        const cleanedContent = sanitizeBookContent(contentWithCtas);
        const cleanedTakeaways = sanitizeBookContent(seedChap.keyTakeaways);
        const cleanedTerminology = sanitizeBookContent(seedChap.keyTerminology);

        if (!existsSync(chapterFilePath)) {
            const chapterRecord: Chapter = {
                id: seedChap.id,
                projectId: ANTIGRAVITY_SALES_OS_BOOK_ID,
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
        } else if (seedChap.chapterNo === 0) {
            try {
                const existing: Chapter = JSON.parse(await readFile(chapterFilePath, 'utf-8'));
                if (existing.content && !existing.content.includes('full-funnel-os-thai-infographic.png')) {
                    const updated: Chapter = {
                        ...existing,
                        content: cleanedContent,
                        hasContent: true,
                        updatedAt: now,
                    };
                    await writeFile(chapterFilePath, JSON.stringify(updated, null, 2), 'utf-8');
                }
            } catch {
                // Keep existing chapter untouched if unreadable
            }
        }

        const idxEntry = index.find((item) => item.id === seedChap.id);
        if (!idxEntry) {
            index.push({
                id: seedChap.id,
                projectId: ANTIGRAVITY_SALES_OS_BOOK_ID,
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

    if (!migrationState[ANTIGRAVITY_SALES_OS_MIGRATION_V1_KEY]) {
        migrationState[ANTIGRAVITY_SALES_OS_MIGRATION_V1_KEY] = {
            appliedAt: now,
            projectId: ANTIGRAVITY_SALES_OS_BOOK_ID,
            createdChapterCount,
            copiedAssetsCount,
        };
    }
    migrationState[ANTIGRAVITY_SALES_OS_MIGRATION_V2_KEY] = {
        appliedAt: now,
        projectId: ANTIGRAVITY_SALES_OS_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
    };
    await writeFile(migrationsFile, JSON.stringify(migrationState, null, 2), 'utf-8');

    return {
        applied: true,
        projectId: ANTIGRAVITY_SALES_OS_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
    };
}
