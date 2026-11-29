import path from 'path';
import { readFile, writeFile, mkdir, copyFile } from 'fs/promises';
import { existsSync } from 'fs';
import { sanitizeBookContent } from './sanitize';
import type { Chapter, ChapterIndexItem, Project } from './localDb';
import minimalistBookData from './books/minimalistSelfpreneur/data.json';

export const MINIMALIST_SELFPRENEUR_BOOK_ID = '5d8a4b21-7e3c-4f90-b128-9c6e2f4a2025';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V1_KEY = 'minimalist_selfpreneur_epub_import_v1';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V2_KEY = 'minimalist_selfpreneur_epub_reflowable_v2';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V3_KEY = 'minimalist_selfpreneur_minimal_covers_v3';

export const MINIMALIST_COVER_FRONT_URL = '/api/uploads/minimalist-cover-front.png?v=3';
export const MINIMALIST_COVER_BACK_URL = '/api/uploads/minimalist-cover-back.png?v=3';

export const MINIMALIST_PROJECT_TEMPLATE: Omit<Project, 'createdAt' | 'updatedAt' | 'lastEditedTime'> = {
    id: MINIMALIST_SELFPRENEUR_BOOK_ID,
    title: 'Minimalist Selfpreneur: สร้างธุรกิจที่เรียบง่ายแต่ทรงพลังด้วย Digital Marketing ในยุค AI',
    status: 'Reviewing',
    theme:
        'แนวคิดธุรกิจจัดการเดี่ยว (Selfpreneur) ผสาน Minimalism, Digital Marketing (Buyer Persona, Funnel, Keyword, Ads, Content) และพลังของ AI (Second Brain, RFM) เพื่อสร้างธุรกิจที่ไม่เป็นภาระแต่ทำรายได้สม่ำเสมอ',
    audience:
        'มนุษย์เงินเดือนที่อยากเป็นนายตัวเอง, ผู้ประกอบการคนเดียว (One-Person Business) และเจ้าของ SME ที่ต้องการลดความซับซ้อน เพิ่มกำไร และมีอิสระในการใช้ชีวิต',
    tone: 'Warm Pragmatic Mentor — อบอุ่น จริงใจ กลั่นจากประสบการณ์ตรง อ่านง่ายและลงมือทำได้จริง',
    coverImageUrl: MINIMALIST_COVER_FRONT_URL,
    backCoverUrl: MINIMALIST_COVER_BACK_URL,
    extraInfo: {
        roleOfBook: 'Book 1 of Selfpreneur Trilogy (Foundation — Minimalism + Digital Marketing + AI)',
        coreMessage:
            'ลดทอนความยุ่งยากด้วย Minimalism เพิ่มพูนความรู้สู่ธุรกิจจัดการเดี่ยว เปิดทางความยั่งยืนด้วย Digital Marketing และปลดล็อกความกลัวด้วย AI',
        authorPenName: 'เสวิญ (Saewin · Selfpreneur.club)',
        importedFrom: 'selfpreneurR1.epub (InDesign Original 206 Pages)',
    },
};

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

/**
 * Idempotent migration to import (v1) and upgrade to Reflowable EPUB (v2: native tables,
 * ul/ol lists, zero cross-page line splits) for Minimalist Selfpreneur (Book 1)
 * on both local and production without overwriting future custom user edits.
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

    if (migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V3_KEY]) {
        return {
            applied: false,
            reason: 'already_applied_v3',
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
            coverImageUrl: MINIMALIST_COVER_FRONT_URL,
            backCoverUrl: MINIMALIST_COVER_BACK_URL,
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify(projects, null, 2), 'utf-8');
    }

    // Update front & back cover in project-covers.json to v3 minimal edition covers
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

    // Only upgrade chapter content if v2 hasn't already run (preserves any custom edits after v2)
    const shouldSeedChapters = !migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V2_KEY];
    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    let createdChapterCount = 0;
    let upgradedChapterCount = 0;

    if (shouldSeedChapters) {
        for (const seedChap of minimalistBookData.chapters) {
            const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`);
            const cleanedContent = sanitizeBookContent(seedChap.content || '');

            if (!existsSync(chapterFilePath)) {
                const chapterRecord: Chapter = {
                    id: seedChap.id,
                    projectId: MINIMALIST_SELFPRENEUR_BOOK_ID,
                    title: seedChap.title,
                    chapterNo: seedChap.chapterNo,
                    status: 'Reviewing',
                    content: cleanedContent,
                    hasContent: Boolean(cleanedContent.trim()),
                    keyTakeaways: '',
                    keyTerminology: '',
                    createdAt: now,
                    updatedAt: now,
                };
                await writeFile(chapterFilePath, JSON.stringify(chapterRecord, null, 2), 'utf-8');
                createdChapterCount++;
            } else {
                try {
                    const existing: Chapter = JSON.parse(await readFile(chapterFilePath, 'utf-8'));
                    const updated: Chapter = {
                        ...existing,
                        title: seedChap.title,
                        content: cleanedContent,
                        hasContent: Boolean(cleanedContent.trim()),
                        updatedAt: now,
                    };
                    await writeFile(chapterFilePath, JSON.stringify(updated, null, 2), 'utf-8');
                    upgradedChapterCount++;
                } catch {
                    // skip corrupted file safely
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
                idxEntry.title = seedChap.title;
                idxEntry.hasContent = true;
                idxEntry.updatedAt = now;
            }
        }
        await writeFile(chaptersIndexFile, JSON.stringify(index, null, 2), 'utf-8');
    }

    if (!migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V2_KEY]) {
        migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V2_KEY] = {
            appliedAt: now,
            projectId: MINIMALIST_SELFPRENEUR_BOOK_ID,
            createdChapterCount,
            upgradedChapterCount,
        };
    }
    migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V3_KEY] = {
        appliedAt: now,
        projectId: MINIMALIST_SELFPRENEUR_BOOK_ID,
        copiedAssetsCount,
        frontCoverUrl: MINIMALIST_COVER_FRONT_URL,
        backCoverUrl: MINIMALIST_COVER_BACK_URL,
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
