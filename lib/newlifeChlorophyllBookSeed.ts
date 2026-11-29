import path from 'path';
import { readFile, writeFile, mkdir, copyFile } from 'fs/promises';
import { existsSync } from 'fs';
import QRCode from 'qrcode';
import { sanitizeBookContent } from './sanitize';
import { buildExecutiveCtaHtml } from './onepersonCeoLinks';
import type { Chapter, ChapterIndexItem, Project } from './localDb';
import type { HealthBookChapterData } from './books/newlifeChlorophyll/types';
import { NEWLIFE_CH0 } from './books/newlifeChlorophyll/ch0';
import { NEWLIFE_CH1 } from './books/newlifeChlorophyll/ch1';
import { NEWLIFE_CH2 } from './books/newlifeChlorophyll/ch2';
import { NEWLIFE_CH3 } from './books/newlifeChlorophyll/ch3';
import { NEWLIFE_CH4 } from './books/newlifeChlorophyll/ch4';
import { NEWLIFE_CH5 } from './books/newlifeChlorophyll/ch5';

export const NEWLIFE_CHLOROPHYLL_BOOK_ID = '8a3f2d19-6c41-4e7b-9a25-1f8e4d0c2026';
export const NEWLIFE_CHLOROPHYLL_MIGRATION_V1_KEY = 'newlife_chlorophyll_book_seed_v1';

export const NEWLIFE_COVER_FILE = 'newlife-chlorophyll-cover.png';
export const NEWLIFE_COVER_URL = `/api/uploads/${NEWLIFE_COVER_FILE}`;

export const NEWLIFE_PROJECT_TEMPLATE: Omit<Project, 'createdAt' | 'updatedAt' | 'lastEditedTime'> = {
    id: NEWLIFE_CHLOROPHYLL_BOOK_ID,
    title: 'คู่มือโภชนาการผักเม็ดต้นตำรับ: ถอดรหัสคลอโรฟิลล์สกัดเย็นเพื่อชีวิตสมดุล',
    status: 'Reviewing',
    theme:
        'คู่มือโภชนาการแจกฟรีฉบับต้นตำรับ ผักเม็ดนิวไลฟ์ (New Life) ถ่ายทอดเสาหลักสามประการของธรรมชาติบำบัด ศาสตร์หยินหยางของวีทกราสและอัลฟัลฟ่า กลไกคลอโรฟิลล์และสารต้านอนุมูลอิสระ วิธีทานให้ดูดซึมคุ้มค่า และแผนดูแลสุขภาพ 30 วันสำหรับวัย 40+ และผู้ใหญ่ในครอบครัว',
    audience:
        'คนวัยทำงาน วัย 40–65+ ที่ทานผักสดไม่พอ อ่อนเพลียง่าย และลูกหลานที่มองหาโภชนาการธรรมชาติที่ทานง่ายสำหรับดูแลคุณพ่อคุณแม่',
    tone: 'Warm Wise Health Guardian — อบอุ่น น่าเชื่อถือ อธิบายวิทยาศาสตร์โภชนาการเป็นภาษาเข้าใจง่ายและปฏิบัติได้จริง',
    coverImageUrl: NEWLIFE_COVER_URL,
    backCoverUrl: null,
    extraInfo: {
        roleOfBook: 'Free Lead Magnet E-book — ผักเม็ดนิวไลฟ์ (New Life Original Edition)',
        coreMessage:
            'เติมคลอโรฟิลล์สกัดเย็นสมดุลหยินหยางจากวีทกราสและอัลฟัลฟ่าทุกวัน ควบคู่กับเสาหลักสามประการของธรรมชาติบำบัด เพื่อคืนความสดชื่นและสมดุลให้ร่างกาย',
        authorPenName: 'กองบรรณาธิการสุขภาพ ผักเม็ดนิวไลฟ์ (New Life)',
        productLine: 'NL',
    },
};

export const NEWLIFE_CHAPTERS: HealthBookChapterData[] = [
    NEWLIFE_CH0,
    NEWLIFE_CH1,
    NEWLIFE_CH2,
    NEWLIFE_CH3,
    NEWLIFE_CH4,
    NEWLIFE_CH5,
];

async function attachNewlifeCta(chapterNo: number, content: string): Promise<string> {
    if (chapterNo !== 5) return content;
    let result = content.trimEnd();
    const ctaUrl = 'https://m.me/105009844705571?ref=nl_ebook_reader';
    if (!result.includes('m.me/105009844705571')) {
        const qrDataUrl = await QRCode.toDataURL(ctaUrl, { width: 220, margin: 1 });
        const ctaBox = buildExecutiveCtaHtml({
            eyebrow: 'สิทธิ์พิเศษสำหรับผู้อ่าน E-BOOK · ผักเม็ดนิวไลฟ์ (NEW LIFE)',
            title: 'ปรึกษาวิธีทานสำหรับตัวเอง/คุณพ่อคุณแม่ พร้อมรับสิทธิ์ลูกค้าใหม่ลดทันที 100.-',
            description:
                'สแกน QR Code หรือกดปุ่มด้านล่างเพื่อทัก Inbox เพจหลักผักเม็ดนิวไลฟ์ รับสิทธิ์โปรเปิดใจ 1 กระปุก ปกติ 590.- เหลือเพียง 490.- (จำกัดคนละ 2 สิทธิ์) จัดส่งฟรีทั่วไทย เก็บเงินปลายทางไม่บวกเพิ่ม',
            bonusLabel: 'ผักเม็ดนิวไลฟ์ ต้นตำรับคลอโรฟิลล์สกัดเย็น • ผลิตภัณฑ์เสริมอาหารไม่ใช่ยา',
            buttonLabel: 'ทักแชทรับสิทธิ์ลด 100.- ทันที →',
            url: ctaUrl,
            qrDataUrl,
            variant: 'dark',
        });
        result = `${result}\n\n${ctaBox}`;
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

export async function syncNewlifeImagesToUploads(dbDir: string): Promise<number> {
    const uploadsDir = path.dirname(dbDir);
    const sourceDir = path.resolve(dbDir, '..', '..', 'images', 'newlife-chlorophyll');
    if (!existsSync(sourceDir)) return 0;

    if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
    }

    const src = path.join(sourceDir, NEWLIFE_COVER_FILE);
    const dest = path.join(uploadsDir, NEWLIFE_COVER_FILE);
    if (existsSync(src) && !existsSync(dest)) {
        await copyFile(src, dest);
        return 1;
    }
    return 0;
}

export async function runNewlifeChlorophyllBookSeedMigration(dbDir: string): Promise<{
    applied: boolean;
    projectId: string;
    createdChapterCount: number;
    copiedAssetsCount: number;
}> {
    const migrationsFile = path.join(dbDir, 'migrations_state.json');
    const projectsFile = path.join(dbDir, 'projects.json');
    const chaptersIndexFile = path.join(dbDir, 'chapters_index.json');
    const chaptersDir = path.join(dbDir, 'chapters');

    if (!existsSync(dbDir)) await mkdir(dbDir, { recursive: true });
    if (!existsSync(chaptersDir)) await mkdir(chaptersDir, { recursive: true });

    let migrationState: Record<string, any> = {};
    if (existsSync(migrationsFile)) {
        try {
            migrationState = JSON.parse(await readFile(migrationsFile, 'utf-8'));
        } catch {
            migrationState = {};
        }
    }

    const copiedAssetsCount = await syncNewlifeImagesToUploads(dbDir);

    if (migrationState[NEWLIFE_CHLOROPHYLL_MIGRATION_V1_KEY]) {
        return {
            applied: false,
            projectId: NEWLIFE_CHLOROPHYLL_BOOK_ID,
            createdChapterCount: 0,
            copiedAssetsCount,
        };
    }

    const now = new Date().toISOString();

    const projects = await readJsonArraySafe<Project>(projectsFile);
    const existingProjectIdx = projects.findIndex((p) => p.id === NEWLIFE_CHLOROPHYLL_BOOK_ID);
    if (existingProjectIdx < 0) {
        projects.unshift({
            ...NEWLIFE_PROJECT_TEMPLATE,
            createdAt: now,
            updatedAt: now,
            lastEditedTime: now,
        });
    } else {
        const existing = projects[existingProjectIdx];
        projects[existingProjectIdx] = {
            ...existing,
            coverImageUrl: existing.coverImageUrl || NEWLIFE_COVER_URL,
            updatedAt: now,
        };
    }
    await writeFile(projectsFile, JSON.stringify(projects, null, 2), 'utf-8');

    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    let createdChapterCount = 0;

    for (const seedChap of NEWLIFE_CHAPTERS) {
        const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`);
        if (!existsSync(chapterFilePath)) {
            const contentWithCta = await attachNewlifeCta(seedChap.chapterNo, seedChap.content);
            const chapterObj: Chapter = {
                id: seedChap.id,
                projectId: NEWLIFE_CHLOROPHYLL_BOOK_ID,
                chapterNo: seedChap.chapterNo,
                title: seedChap.title,
                status: 'Reviewing',
                content: sanitizeBookContent(contentWithCta),
                hasContent: true,
                keyTakeaways: sanitizeBookContent(seedChap.keyTakeaways),
                keyTerminology: sanitizeBookContent(seedChap.keyTerminology),
                createdAt: now,
                updatedAt: now,
            };
            await writeFile(chapterFilePath, JSON.stringify(chapterObj, null, 2), 'utf-8');
            createdChapterCount++;
        }

        const idxEntry = index.find((item) => item.id === seedChap.id);
        if (!idxEntry) {
            index.push({
                id: seedChap.id,
                projectId: NEWLIFE_CHLOROPHYLL_BOOK_ID,
                chapterNo: seedChap.chapterNo,
                title: seedChap.title,
                status: 'Reviewing',
                hasContent: true,
                updatedAt: now,
            });
        }
    }

    await writeFile(chaptersIndexFile, JSON.stringify(index, null, 2), 'utf-8');

    migrationState[NEWLIFE_CHLOROPHYLL_MIGRATION_V1_KEY] = {
        appliedAt: now,
        projectId: NEWLIFE_CHLOROPHYLL_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
        totalChapters: NEWLIFE_CHAPTERS.length,
    };
    await writeFile(migrationsFile, JSON.stringify(migrationState, null, 2), 'utf-8');

    return {
        applied: true,
        projectId: NEWLIFE_CHLOROPHYLL_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
    };
}
