import path from 'path';
import { readFile, writeFile, mkdir, copyFile } from 'fs/promises';
import { existsSync } from 'fs';
import QRCode from 'qrcode';
import { sanitizeBookContent } from './sanitize';
import { ONEPERSON_FUNNEL_PRESETS, buildExecutiveCtaHtml } from './onepersonCeoLinks';
import type { Chapter, ChapterIndexItem, Project } from './localDb';
import type { SeedBookChapterData } from './books/profitEngine/types';
import { SAEW_2082_PART1_ASSETS, SAEW_2082_PART1_CHAPTERS } from './books/saewin2082/part1Chapters';
import { SAEW_2082_PART2_ASSETS, SAEW_2082_PART2_CHAPTERS } from './books/saewin2082/part2Chapters';
import { SAEW_2082_PART3_ASSETS, SAEW_2082_PART3_CHAPTERS } from './books/saewin2082/part3Chapters';

export const SAEW_2082_BOOK_ID = '2082sw01-56yr-4111-9000-000000002082';
export const SAEW_2082_MIGRATION_V1_COMPLETE_KEY = 'saewin_2082_scifi_novel_v1_complete';

export const SAEW_2082_COVER_FRONT_FILE = 'saewin-2082-cover-front-v1.png';
export const SAEW_2082_COVER_BACK_FILE = 'saewin-2082-cover-back-v1.png';
export const SAEW_2082_COVER_FRONT_URL = `/api/uploads/${SAEW_2082_COVER_FRONT_FILE}`;
export const SAEW_2082_COVER_BACK_URL = `/api/uploads/${SAEW_2082_COVER_BACK_FILE}`;

export const SAEW_2082_ALL_ASSETS: string[] = [
    SAEW_2082_COVER_FRONT_FILE,
    SAEW_2082_COVER_BACK_FILE,
    ...SAEW_2082_PART1_ASSETS,
    ...SAEW_2082_PART2_ASSETS,
    ...SAEW_2082_PART3_ASSETS,
];

export const SAEW_2082_PROJECT_TEMPLATE: Omit<
    Project,
    'createdAt' | 'updatedAt' | 'lastEditedTime'
> = {
    id: SAEW_2082_BOOK_ID,
    title: 'เสวิญ 2082: 56 ปีจากยูนิคอร์นตัวคนเดียว สู่ความหมายชีวิตในวัย 111 ปี',
    status: 'Reviewing',
    theme:
        'นิยายวิทยาศาสตร์ขนาดยาวที่ทอดข้าม 56 ปี (2026–2082) จากเด็กหนุ่มบาร์เทนเดอร์วัย 16 ที่ต้องดิ้นรนใต้แรงกดดันและหัวใจเต้นผิดจังหวะในวัย 50 สู่การตื่นรู้ด้วย Vibe Coding และอาณาจักรยูนิคอร์นตัวคนเดียวในวัย 55 ก่อนทะลุความเร็วหลุดพ้นแห่งอายุขัยเข้าไปติดอยู่ในกรงกำมะหยี่ของ AI เมืองสีขาวไร้แรงเสียดทาน แฝดดิจิทัลที่สมบูรณ์แบบเกินมนุษย์ และต้องสลายอาณาจักรพันล้านเพื่อค้นพบหุบเขาไมซีเลียมแบบ Solarpunk และอิสรภาพทางจิตวิญญาณที่ชื่อว่า “เสวิญ” ในวัย 111 ปี',
    audience:
        'ผู้อ่านทั่วไปที่ชอบนิยายวิทยาศาสตร์สนุกเข้าใจง่าย ผู้ประกอบการคนเดียว สาย Introvert และคนที่สนใจอนาคตของ AI, Longevity และความหมายของชีวิต',
    tone: 'Literary Sci-Fi Page-Turner — อ่านสนุก เข้าใจง่าย ตื่นเต้น ลึกลับ ผจญภัย แฝงปรัชญาชีวิตและงานวิจัยจริงตลอดเล่ม',
    coverImageUrl: SAEW_2082_COVER_FRONT_URL,
    backCoverUrl: SAEW_2082_COVER_BACK_URL,
    extraInfo: {
        roleOfBook: 'Companion Sci-Fi Novel (OnePersonCEO Universe)',
        authorPenName: 'เสวิญ (Saewin · OnePersonCEO)',
        edition: 'Complete Edition v1 (14 sections + 14 illustrations + Front/Back Covers)',
    },
};

export const SAEW_2082_CHAPTERS: SeedBookChapterData[] = [
    ...SAEW_2082_PART1_CHAPTERS,
    ...SAEW_2082_PART2_CHAPTERS,
    ...SAEW_2082_PART3_CHAPTERS,
].sort((a, b) => a.chapterNo - b.chapterNo);

const CHAPTER_CTA_PRESET_MAP: Record<string, string[]> = {
    'sw-ch13-science-dossier': ['ebooks', 'articles'],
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

export async function attachSaewin2082Ctas(chapterId: string, content: string): Promise<string> {
    const presetIds = CHAPTER_CTA_PRESET_MAP[chapterId];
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

export async function syncSaewin2082ImagesToUploads(dbDir: string): Promise<number> {
    const uploadsDir = path.dirname(dbDir);
    const sourceDir = path.resolve(dbDir, '..', '..', 'images', 'saewin-2082');
    if (!existsSync(sourceDir)) return 0;

    if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
    }

    let copied = 0;
    for (const filename of SAEW_2082_ALL_ASSETS) {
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

export interface Saewin2082SeedResult {
    applied: boolean;
    reason?: string;
    projectId: string;
    createdChapterCount: number;
    copiedAssetsCount: number;
}

/**
 * Idempotent one-time migration to seed the Sci-Fi novel "เสวิญ 2082"
 * without overwriting custom user edits.
 */
export async function runSaewin2082BookSeedMigration(
    dbDir: string
): Promise<Saewin2082SeedResult> {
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

    if (migrationState[SAEW_2082_MIGRATION_V1_COMPLETE_KEY]) {
        return {
            applied: false,
            reason: 'already_applied_v1',
            projectId: SAEW_2082_BOOK_ID,
            createdChapterCount: 0,
            copiedAssetsCount: 0,
        };
    }

    const copiedAssetsCount = await syncSaewin2082ImagesToUploads(dbDir);

    const now = new Date().toISOString();
    const projects = await readJsonArraySafe<Project>(projectsFile);
    const existingProjIdx = projects.findIndex((p) => p.id === SAEW_2082_BOOK_ID);

    if (existingProjIdx < 0) {
        const newProject: Project = {
            ...SAEW_2082_PROJECT_TEMPLATE,
            lastEditedTime: now,
            createdAt: now,
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify([newProject, ...projects], null, 2), 'utf-8');
    } else {
        const existingProj = projects[existingProjIdx];
        const nextFront = existingProj.coverImageUrl || SAEW_2082_COVER_FRONT_URL;
        const nextBack = existingProj.backCoverUrl || SAEW_2082_COVER_BACK_URL;
        if (nextFront !== existingProj.coverImageUrl || nextBack !== existingProj.backCoverUrl) {
            projects[existingProjIdx] = {
                ...existingProj,
                coverImageUrl: nextFront,
                backCoverUrl: nextBack,
                updatedAt: now,
            };
            await writeFile(projectsFile, JSON.stringify(projects, null, 2), 'utf-8');
        }
    }

    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    let createdChapterCount = 0;

    for (const seedChap of SAEW_2082_CHAPTERS) {
        const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`);
        const contentWithCtas = await attachSaewin2082Ctas(seedChap.id, seedChap.content);
        const cleanedContent = sanitizeBookContent(contentWithCtas);
        const cleanedTakeaways = sanitizeBookContent(seedChap.keyTakeaways);
        const cleanedTerminology = sanitizeBookContent(seedChap.keyTerminology);

        if (!existsSync(chapterFilePath)) {
            const chapterRecord: Chapter = {
                id: seedChap.id,
                projectId: SAEW_2082_BOOK_ID,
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
                projectId: SAEW_2082_BOOK_ID,
                chapterNo: seedChap.chapterNo,
                title: seedChap.title,
                status: 'Reviewing',
                hasContent: Boolean(cleanedContent.trim()),
                updatedAt: now,
            });
        }
    }

    await writeFile(chaptersIndexFile, JSON.stringify(index, null, 2), 'utf-8');

    migrationState[SAEW_2082_MIGRATION_V1_COMPLETE_KEY] = {
        appliedAt: now,
        projectId: SAEW_2082_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
    };
    await writeFile(migrationsFile, JSON.stringify(migrationState, null, 2), 'utf-8');

    return {
        applied: true,
        projectId: SAEW_2082_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
    };
}
