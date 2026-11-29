import path from 'path';
import { readFile, writeFile, mkdir, copyFile } from 'fs/promises';
import { existsSync } from 'fs';
import { sanitizeBookContent } from './sanitize';
import type { Chapter, ChapterIndexItem, Project } from './localDb';
import promptBookData from './books/promptDigitalMarketing/data.json';

export const PROMPT_MARKETING_BOOK_ID = '8e2f6a19-4c7d-4b51-a309-7f1e8c2b2025';
export const PROMPT_MARKETING_MIGRATION_V1_KEY = 'prompt_digital_marketing_epub_import_v1';

export const PROMPT_MARKETING_COVER_FRONT_URL = '/api/uploads/prompt-mastery-cover-front.png';
export const PROMPT_MARKETING_COVER_BACK_URL = '/api/uploads/prompt-mastery-cover-back.png';

export const PROMPT_MARKETING_PROJECT_TEMPLATE: Omit<Project, 'createdAt' | 'updatedAt' | 'lastEditedTime'> = {
    id: PROMPT_MARKETING_BOOK_ID,
    title: 'Prompt Digital Marketing Mastery: พลิกเกมการตลาดดิจิทัลด้วยคำสั่ง AI',
    status: 'Reviewing',
    theme:
        'เจาะลึกการใช้ Prompt AI พลิกเกมการตลาดดิจิทัล ตั้งแต่ Prompt Frameworks 101 (R-T-F, AIDA, PAS, 4P, STP), เครื่องมือ AI, เขียนคอนเทนต์, ทำโฆษณาแม่นเป้า, วิเคราะห์ข้อมูล, สร้าง Workflow และเคสศึกษาธุรกิจจริง',
    audience:
        'นักการตลาดดิจิทัล, ผู้ประกอบการ, เจ้าของแบรนด์ออนไลน์ และ Selfpreneur ที่ต้องการใช้คำสั่ง AI เพิ่มยอดขาย ลดต้นทุน และยกระดับการทำงานอย่างมืออาชีพ',
    tone: 'Practical Playbook — กระชับ ชัดเจน มีตัวอย่าง Prompt พร้อมใช้และแผนภาพประกอบทุกขั้นตอน',
    coverImageUrl: PROMPT_MARKETING_COVER_FRONT_URL,
    backCoverUrl: PROMPT_MARKETING_COVER_BACK_URL,
    extraInfo: {
        roleOfBook: 'Book 2 of Selfpreneur Trilogy (Prompt Digital Marketing Mastery)',
        coreMessage:
            'เปลี่ยนคำสั่ง AI ให้เป็นกลยุทธ์ พลิกเกมการตลาดดิจิทัลให้ล้ำหน้า ทั้งคอนเทนต์ โฆษณา วิเคราะห์ข้อมูล และ Workflow อัตโนมัติ',
        authorPenName: 'เสวิญ (Saewin · Selfpreneur.club)',
        importedFrom: 'พลิกเกมการตลาดดิจิทัลP2.epub (Reflowable InDesign Original)',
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

export async function syncPromptMarketingImagesToUploads(dbDir: string): Promise<number> {
    const uploadsDir = path.dirname(dbDir);
    const sourceDir = path.resolve(dbDir, '..', '..', 'images', 'prompt-digital-marketing');
    if (!existsSync(sourceDir)) return 0;

    if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
    }

    let copied = 0;
    const filenames: string[] = Array.isArray(promptBookData.assetFilenames)
        ? promptBookData.assetFilenames
        : [];
    for (const filename of filenames) {
        const src = path.join(sourceDir, filename);
        const dest = path.join(uploadsDir, filename);
        if (existsSync(src) && !existsSync(dest)) {
            await copyFile(src, dest);
            copied++;
        }
    }
    return copied;
}

export interface PromptMarketingSeedResult {
    applied: boolean;
    reason?: string;
    projectId: string;
    createdChapterCount: number;
    copiedAssetsCount: number;
}

/**
 * Idempotent one-time migration to import Prompt Digital Marketing Mastery (Book 2)
 * into Ebook Studio on both local and production without ever overwriting user edits.
 */
export async function runPromptMarketingBookSeedMigration(
    dbDir: string
): Promise<PromptMarketingSeedResult> {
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

    if (migrationState[PROMPT_MARKETING_MIGRATION_V1_KEY]) {
        return {
            applied: false,
            reason: 'already_applied_v1',
            projectId: PROMPT_MARKETING_BOOK_ID,
            createdChapterCount: 0,
            copiedAssetsCount: 0,
        };
    }

    const copiedAssetsCount = await syncPromptMarketingImagesToUploads(dbDir);
    const now = new Date().toISOString();

    const projects = await readJsonArraySafe<Project>(projectsFile);
    const existingProjIdx = projects.findIndex((p) => p.id === PROMPT_MARKETING_BOOK_ID);

    if (existingProjIdx < 0) {
        const newProject: Project = {
            ...PROMPT_MARKETING_PROJECT_TEMPLATE,
            lastEditedTime: now,
            createdAt: now,
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify([newProject, ...projects], null, 2), 'utf-8');
    }

    // Register front & back cover in project-covers.json if not already customized
    try {
        let coversMap: Record<string, { frontCoverUrl?: string | null; backCoverUrl?: string | null }> = {};
        if (existsSync(coversFile)) {
            coversMap = JSON.parse(await readFile(coversFile, 'utf-8')) || {};
        }
        if (!coversMap[PROMPT_MARKETING_BOOK_ID]) {
            coversMap[PROMPT_MARKETING_BOOK_ID] = {
                frontCoverUrl: PROMPT_MARKETING_COVER_FRONT_URL,
                backCoverUrl: PROMPT_MARKETING_COVER_BACK_URL,
            };
            await writeFile(coversFile, JSON.stringify(coversMap, null, 2), 'utf-8');
        }
    } catch {
        // non-fatal
    }

    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    let createdChapterCount = 0;

    for (const seedChap of promptBookData.chapters) {
        const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`);
        const cleanedContent = sanitizeBookContent(seedChap.content || '');

        if (!existsSync(chapterFilePath)) {
            const chapterRecord: Chapter = {
                id: seedChap.id,
                projectId: PROMPT_MARKETING_BOOK_ID,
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
        }

        const idxEntry = index.find((item) => item.id === seedChap.id);
        if (!idxEntry) {
            index.push({
                id: seedChap.id,
                projectId: PROMPT_MARKETING_BOOK_ID,
                chapterNo: seedChap.chapterNo,
                title: seedChap.title,
                status: 'Reviewing',
                hasContent: true,
                updatedAt: now,
            });
        }
    }

    await writeFile(chaptersIndexFile, JSON.stringify(index, null, 2), 'utf-8');

    migrationState[PROMPT_MARKETING_MIGRATION_V1_KEY] = {
        appliedAt: now,
        projectId: PROMPT_MARKETING_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
    };
    await writeFile(migrationsFile, JSON.stringify(migrationState, null, 2), 'utf-8');

    return {
        applied: true,
        projectId: PROMPT_MARKETING_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
    };
}
