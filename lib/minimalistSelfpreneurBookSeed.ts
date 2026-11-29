import path from 'path';
import { readFile, writeFile, mkdir, copyFile } from 'fs/promises';
import { existsSync } from 'fs';
import QRCode from 'qrcode';
import { sanitizeBookContent } from './sanitize';
import { ONEPERSON_FUNNEL_PRESETS, buildExecutiveCtaHtml } from './onepersonCeoLinks';
import type { Chapter, ChapterIndexItem, Project } from './localDb';
import minimalistBookData from './books/minimalistSelfpreneur/data.json';

export const MINIMALIST_SELFPRENEUR_BOOK_ID = '5d8a4b21-7e3c-4f90-b128-9c6e2f4a2025';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V1_KEY = 'minimalist_selfpreneur_epub_import_v1';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V2_KEY = 'minimalist_selfpreneur_epub_reflowable_v2';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V3_KEY = 'minimalist_selfpreneur_minimal_covers_v3';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V4_KEY = 'minimalist_selfpreneur_evergreen_v4';
export const MINIMALIST_SELFPRENEUR_MIGRATION_V5_KEY = 'minimalist_selfpreneur_covers_v5';

// Distinct versioned filenames bypass `Cache-Control: immutable` on CDN/browsers cleanly
export const MINIMALIST_COVER_FRONT_FILE = 'minimalist-cover-front-minimal-v5.png';
export const MINIMALIST_COVER_BACK_FILE = 'minimalist-cover-back-minimal-v5.png';
export const MINIMALIST_COVER_FRONT_URL = `/api/uploads/${MINIMALIST_COVER_FRONT_FILE}`;
export const MINIMALIST_COVER_BACK_URL = `/api/uploads/${MINIMALIST_COVER_BACK_FILE}`;

export const MINIMALIST_PROJECT_TEMPLATE: Omit<Project, 'createdAt' | 'updatedAt' | 'lastEditedTime'> = {
    id: MINIMALIST_SELFPRENEUR_BOOK_ID,
    title: 'Minimalist Selfpreneur: สร้างธุรกิจที่เรียบง่ายแต่ทรงพลังด้วย Digital Marketing ในยุค AI',
    status: 'Reviewing',
    theme:
        'แนวคิดธุรกิจจัดการเดี่ยว (Selfpreneur) ผสาน Minimalism, Digital Marketing (Buyer Persona, Funnel, Keyword, SEO+GEO, Ads, Content) และพลังของ AI (Second Brain, RFM) เพื่อสร้างธุรกิจที่ไม่เป็นภาระแต่ทำรายได้สม่ำเสมอ',
    audience:
        'มนุษย์เงินเดือนที่อยากเป็นนายตัวเอง, ผู้ประกอบการคนเดียว (One-Person Business) และเจ้าของ SME ที่ต้องการลดความซับซ้อน เพิ่มกำไร และมีอิสระในการใช้ชีวิต',
    tone: 'Warm Pragmatic Mentor — อบอุ่น จริงใจ กลั่นจากประสบการณ์ตรง อ่านง่ายและลงมือทำได้จริง',
    coverImageUrl: MINIMALIST_COVER_FRONT_URL,
    backCoverUrl: MINIMALIST_COVER_BACK_URL,
    extraInfo: {
        roleOfBook: 'Book 1 of Selfpreneur Trilogy (Evergreen Edition — Minimalism + Digital Marketing + AI)',
        coreMessage:
            'ลดทอนความยุ่งยากด้วย Minimalism เพิ่มพูนความรู้สู่ธุรกิจจัดการเดี่ยว เปิดทางความยั่งยืนด้วย Digital Marketing และปลดล็อกความกลัวด้วย AI',
        authorPenName: 'เสวิญ (Saewin · Selfpreneur.club)',
        importedFrom: 'selfpreneurR1.epub (Evergreen Polished Edition)',
    },
};

async function attachBook1Ctas(chapterNo: number, content: string): Promise<string> {
    let result = content.trimEnd();

    if (chapterNo === 6) {
        if (!result.includes('onepersonceo.com/go/b1-kit')) {
            const kitUrl = 'https://onepersonceo.com/go/b1-kit';
            const kitQr = await QRCode.toDataURL(kitUrl, { width: 220, margin: 1 });
            const kitBox = buildExecutiveCtaHtml({
                eyebrow: 'SELFPRENEUR STARTER KIT · BOOK 01',
                title: 'รับชุดเครื่องมือวางระบบธุรกิจคนเดียว (Selfpreneur Starter Kit) ฟรี',
                description:
                    'รวมเทมเพลต Buyer Persona, ตารางคัดเกรดลูกค้า RFM, และโครงสร้าง Second Brain สำหรับเจ้าของธุรกิจคนเดียว สแกน QR Code เพื่อดาวน์โหลดไปปรับใช้กับธุรกิจของคุณได้ทันที',
                bonusLabel: 'สิทธิ์พิเศษสำหรับผู้อ่าน Minimalist Selfpreneur',
                buttonLabel: 'เปิดรับชุดเครื่องมือฟรี →',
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

/**
 * Idempotent migration for Minimalist Selfpreneur (Book 1) — v4 Evergreen Polish + Minimalist Covers + Ch 6 CTA/QR.
 * Applies once on local and production without overwriting future user edits.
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

    if (migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V5_KEY]) {
        return {
            applied: false,
            reason: 'already_applied_v5',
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

    // Update front & back cover in project-covers.json to v4 minimal edition versioned filenames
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

    // Only upgrade chapter content if v4 hasn't already run (preserves any custom user edits after v4)
    const shouldSeedChapters = !migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V4_KEY];
    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    let createdChapterCount = 0;
    let upgradedChapterCount = 0;

    if (shouldSeedChapters) {
        for (const seedChap of minimalistBookData.chapters) {
            const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`);
            const contentWithCtas = await attachBook1Ctas(seedChap.chapterNo, seedChap.content || '');
            const cleanedContent = sanitizeBookContent(contentWithCtas);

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
    if (!migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V3_KEY]) {
        migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V3_KEY] = {
            appliedAt: now,
            projectId: MINIMALIST_SELFPRENEUR_BOOK_ID,
            frontCoverUrl: MINIMALIST_COVER_FRONT_URL,
            backCoverUrl: MINIMALIST_COVER_BACK_URL,
        };
    }
    if (!migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V4_KEY]) {
        migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V4_KEY] = {
            appliedAt: now,
            projectId: MINIMALIST_SELFPRENEUR_BOOK_ID,
            createdChapterCount,
            upgradedChapterCount,
            copiedAssetsCount,
            frontCoverUrl: MINIMALIST_COVER_FRONT_URL,
            backCoverUrl: MINIMALIST_COVER_BACK_URL,
        };
    }
    migrationState[MINIMALIST_SELFPRENEUR_MIGRATION_V5_KEY] = {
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
