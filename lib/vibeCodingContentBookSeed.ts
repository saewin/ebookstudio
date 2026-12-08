import path from 'path';
import { readFile, writeFile, mkdir, copyFile } from 'fs/promises';
import { existsSync } from 'fs';
import QRCode from 'qrcode';
import { sanitizeBookContent } from './sanitize';
import { ONEPERSON_FUNNEL_PRESETS, buildExecutiveCtaHtml } from './onepersonCeoLinks';
import type { Chapter, ChapterIndexItem, Project } from './localDb';
import type { SeedBookChapterData } from './books/profitEngine/types';
import { VIBE_CODING_CONTENT_CH0 } from './books/vibeCodingContent/ch0';
import { VIBE_CODING_CONTENT_CH1 } from './books/vibeCodingContent/ch1';
import { VIBE_CODING_CONTENT_CH2 } from './books/vibeCodingContent/ch2';
import { VIBE_CODING_CONTENT_CH3 } from './books/vibeCodingContent/ch3';
import { VIBE_CODING_CONTENT_CH4 } from './books/vibeCodingContent/ch4';
import { VIBE_CODING_CONTENT_CH5 } from './books/vibeCodingContent/ch5';
import { VIBE_CODING_CONTENT_CH6 } from './books/vibeCodingContent/ch6';
import { VIBE_CODING_CONTENT_CH7 } from './books/vibeCodingContent/ch7';
import { VIBE_CODING_CONTENT_CH8 } from './books/vibeCodingContent/ch8';

export const VIBE_CODING_CONTENT_BOOK_ID = '2026vc01-b00k-4c0d-9000-000000002026';
export const VIBE_CODING_CONTENT_MIGRATION_V1_KEY = 'vibe_coding_content_book_seed_v1';
export const VIBE_CODING_CONTENT_MIGRATION_V2_KEY = 'vibe_coding_content_book_seed_v2_beginner_ready';

export const VIBE_CODING_CONTENT_COVER_URL = '/api/uploads/vibe-coding-book-cover.png';

export const VIBE_CODING_CONTENT_ASSET_FILENAMES = [
    'vibe-coding-book-cover.png',
    'step-01-antigravity-workspace.png',
    'step-01b-antigravity-accept-run.png',
    'step-02-first-prompt-vibe-coding.png',
    'step-03-app-initial-screen.png',
    'step-04-app-fill-inputs.png',
    'step-05-app-generated-content.png',
    'step-06-app-export-card.png',
    'step-06b-google-ai-studio-apikey.png',
    'step-07-app-api-upgrade.png',
];

const V2_CHAPTER_UPGRADE_MARKERS: Record<number, string> = {
    1: 'step-01b-antigravity-accept-run.png',
    3: 'ดับเบิลคลิกไฟล์',
    6: 'step-06b-google-ai-studio-apikey.png',
};

export const VIBE_CODING_CONTENT_PROJECT_TEMPLATE: Omit<
    Project,
    'createdAt' | 'updatedAt' | 'lastEditedTime'
> = {
    id: VIBE_CODING_CONTENT_BOOK_ID,
    title: 'คู่มือ Vibe Coding สร้างเครื่องมือผลิต Content ด้วย Antigravity: จับมือทำจากศูนย์จนได้โปรแกรมแรก',
    status: 'Reviewing',
    theme:
        'คู่มือภาคปฏิบัติฉบับจับมือทำสำหรับผู้เริ่มต้นที่ไม่เคยใช้ Antigravity และไม่เคยเขียนโค้ดมาก่อน: วิธีเปิดพื้นที่ทำงาน 3 ช่อง, สูตรคำสั่ง Vibe Coding แบบ 3 ชั้น, การสร้างเว็บแอป OnePerson Content Studio บน Localhost, ระบบสร้างพาดหัว+แคปชัน+ภาพคำคม 4:5 พร้อมดาวน์โหลด PNG, เชื่อม Gemini API อย่างปลอดภัย (.env) และวิชาแก้บั๊ก 3 บรรทัดด้วยภาษาคน พร้อมภาพแคปหน้าจอจริงชี้ทีละปุ่ม',
    audience:
        'ผู้ประกอบการคนเดียว (One-Person Company), เจ้าของร้านค้าออนไลน์, และผู้เรียนคอร์ส OnePersonCEO ที่ยังไม่เคยเขียนโค้ดมาก่อนแต่อยากสร้างเครื่องมือผลิต Content ใช้เองได้จริง',
    tone: 'Beginner-Friendly Pragmatic — อ่านง่าย สอนเป็นขั้นเป็นตอน มีภาพแคปหน้าจอจริงพร้อมหมายเลขชี้จุดและชุดคำสั่ง Prompt ให้ก๊อปปี้ทำตามได้ทันที',
    coverImageUrl: VIBE_CODING_CONTENT_COVER_URL,
    backCoverUrl: null,
    extraInfo: {
        roleOfBook: 'Beginner Step-by-Step Vibe Coding Manual & Starter App Kit (OnePersonCEO)',
        coreMessage:
            'เจ้าของธุรกิจไม่ต้องเรียนเขียนโค้ดหลายปี เพียงเข้าใจวิธีสั่งงาน Vibe Coding 3 ชั้นบน Antigravity ก็สร้างโปรแกรมผลิต Content ที่จำโทนแบรนด์และวาดภาพ 4:5 ใช้เองได้ในวันเดียว',
        antiGoals:
            'ไม่ใช่ตำราเขียนโปรแกรมสำหรับวิศวกรซอฟต์แวร์ และไม่ใช่ทฤษฎี AI ลอยๆ แต่เป็นคู่มือจับมือทำทีละหน้าจอจนได้โปรแกรมแรกที่เปิดรันใช้งานได้จริง',
        authorPenName: 'เสวิญ (Saewin · OnePersonCEO)',
        demoAppPath: 'demo-apps/oneperson-content-studio/',
    },
};

export const VIBE_CODING_CONTENT_CHAPTERS: SeedBookChapterData[] = [
    VIBE_CODING_CONTENT_CH0,
    VIBE_CODING_CONTENT_CH1,
    VIBE_CODING_CONTENT_CH2,
    VIBE_CODING_CONTENT_CH3,
    VIBE_CODING_CONTENT_CH4,
    VIBE_CODING_CONTENT_CH5,
    VIBE_CODING_CONTENT_CH6,
    VIBE_CODING_CONTENT_CH7,
    VIBE_CODING_CONTENT_CH8,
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

export async function attachVibeCodingContentCtas(chapterNo: number, content: string): Promise<string> {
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

export async function syncVibeCodingContentImagesToUploads(dbDir: string): Promise<number> {
    const uploadsDir = path.dirname(dbDir);
    const sourceDir = path.resolve(dbDir, '..', '..', 'images', 'vibe-coding-content-book');
    if (!existsSync(sourceDir)) return 0;

    if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
    }

    let copied = 0;
    for (const filename of VIBE_CODING_CONTENT_ASSET_FILENAMES) {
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

export interface VibeCodingContentSeedResult {
    applied: boolean;
    reason?: string;
    projectId: string;
    createdChapterCount: number;
    copiedAssetsCount: number;
}

/**
 * Idempotent one-time migration to seed the Beginner Vibe Coding & Antigravity
 * Content Creation Playbook without overwriting custom user edits.
 */
export async function runVibeCodingContentBookSeedMigration(
    dbDir: string
): Promise<VibeCodingContentSeedResult> {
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

    if (migrationState[VIBE_CODING_CONTENT_MIGRATION_V2_KEY]) {
        return {
            applied: false,
            reason: 'already_applied_v2',
            projectId: VIBE_CODING_CONTENT_BOOK_ID,
            createdChapterCount: 0,
            copiedAssetsCount: 0,
        };
    }

    const copiedAssetsCount = await syncVibeCodingContentImagesToUploads(dbDir);

    const now = new Date().toISOString();
    const projects = await readJsonArraySafe<Project>(projectsFile);
    const existingProjIdx = projects.findIndex((p) => p.id === VIBE_CODING_CONTENT_BOOK_ID);

    if (existingProjIdx < 0) {
        const newProject: Project = {
            ...VIBE_CODING_CONTENT_PROJECT_TEMPLATE,
            lastEditedTime: now,
            createdAt: now,
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify([newProject, ...projects], null, 2), 'utf-8');
    } else if (!projects[existingProjIdx].coverImageUrl) {
        projects[existingProjIdx] = {
            ...projects[existingProjIdx],
            coverImageUrl: VIBE_CODING_CONTENT_COVER_URL,
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify(projects, null, 2), 'utf-8');
    }

    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    let createdChapterCount = 0;

    for (const seedChap of VIBE_CODING_CONTENT_CHAPTERS) {
        const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`);
        const contentWithCtas = await attachVibeCodingContentCtas(seedChap.chapterNo, seedChap.content);
        const cleanedContent = sanitizeBookContent(contentWithCtas);
        const cleanedTakeaways = sanitizeBookContent(seedChap.keyTakeaways);
        const cleanedTerminology = sanitizeBookContent(seedChap.keyTerminology);

        if (!existsSync(chapterFilePath)) {
            const chapterRecord: Chapter = {
                id: seedChap.id,
                projectId: VIBE_CODING_CONTENT_BOOK_ID,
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
            const upgradeMarker = V2_CHAPTER_UPGRADE_MARKERS[seedChap.chapterNo];
            if (upgradeMarker) {
                try {
                    const existing: Chapter = JSON.parse(await readFile(chapterFilePath, 'utf-8'));
                    if (!existing.content || !existing.content.includes(upgradeMarker)) {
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
                    }
                } catch {
                    // Keep existing chapter untouched if unreadable
                }
            }
        }

        const idxEntry = index.find((item) => item.id === seedChap.id);
        if (!idxEntry) {
            index.push({
                id: seedChap.id,
                projectId: VIBE_CODING_CONTENT_BOOK_ID,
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

    if (!migrationState[VIBE_CODING_CONTENT_MIGRATION_V1_KEY]) {
        migrationState[VIBE_CODING_CONTENT_MIGRATION_V1_KEY] = {
            appliedAt: now,
            projectId: VIBE_CODING_CONTENT_BOOK_ID,
            createdChapterCount,
            copiedAssetsCount,
        };
    }
    migrationState[VIBE_CODING_CONTENT_MIGRATION_V2_KEY] = {
        appliedAt: now,
        projectId: VIBE_CODING_CONTENT_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
    };
    await writeFile(migrationsFile, JSON.stringify(migrationState, null, 2), 'utf-8');

    return {
        applied: true,
        projectId: VIBE_CODING_CONTENT_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
    };
}
