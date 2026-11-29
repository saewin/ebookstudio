import path from 'path';
import { readFile, writeFile, mkdir, copyFile } from 'fs/promises';
import { existsSync } from 'fs';
import QRCode from 'qrcode';
import { sanitizeBookContent } from './sanitize';
import { buildExecutiveCtaHtml } from './onepersonCeoLinks';
import type { Chapter, ChapterIndexItem, Project } from './localDb';
import type { GboBookChapterData } from './books/gboPhytonutrient/types';
import { GBO_CH0 } from './books/gboPhytonutrient/ch0';
import { GBO_CH1 } from './books/gboPhytonutrient/ch1';
import { GBO_CH2 } from './books/gboPhytonutrient/ch2';
import { GBO_CH3 } from './books/gboPhytonutrient/ch3';
import { GBO_CH4 } from './books/gboPhytonutrient/ch4';
import { GBO_CH5 } from './books/gboPhytonutrient/ch5';

export const GBO_PHYTONUTRIENT_BOOK_ID = '7b5e9c34-2d8a-4f16-b390-5a7c1e8d2026';
export const GBO_PHYTONUTRIENT_MIGRATION_V1_KEY = 'gbo_phytonutrient_book_seed_v1';

export const GBO_COVER_FILE = 'gbo-phytonutrient-cover.png';
export const GBO_COVER_URL = `/api/uploads/${GBO_COVER_FILE}`;

export const GBO_PROJECT_TEMPLATE: Omit<Project, 'createdAt' | 'updatedAt' | 'lastEditedTime'> = {
    id: GBO_PHYTONUTRIENT_BOOK_ID,
    title: 'คู่มือฟื้นฟูเซลล์วัย 35+: พลังผักเม็ดสกัดเย็น 9 in 1 เพื่อเลือดสะอาด สมองใส และหลับลึก',
    status: 'Reviewing',
    theme:
        'คู่มือโภชนาการระดับเซลล์แจกฟรีสำหรับผักเม็ดจีบีโอ (GBO ซอฟต์เจล 9 in 1 อย. 13-1-19960-5-0008) เจาะลึกเทคโนโลยีซอฟต์เจลสกัดเย็น คลอโรฟิลล์ผสานโคเอนไซม์ Q10 ลูทีน โกจิเบอร์รี่ และวิตามิน B1, B2, B6, E ตารางทานตามนาฬิกาชีวภาพ และพิมพ์เขียวดูแลสุขภาพ 30 วัน',
    audience:
        'คนทำงานหนักวัย 35–65+ ที่ใช้สายตาหน้าจอสูง พักผ่อนน้อย ทานผักไม่พอ และผู้ดูแลคุณพ่อคุณแม่ที่มองหาซอฟต์เจลทานง่ายมีมาตรฐาน อย. และ GMP ชัดเจน',
    tone: 'Modern Sage — ทันสมัย ชัดเจนด้วยหลักวิทยาศาสตร์โภชนาการ เป็นมิตร อ่านง่ายและลงมือทำตามได้ทันที',
    coverImageUrl: GBO_COVER_URL,
    backCoverUrl: null,
    extraInfo: {
        roleOfBook: 'Free Lead Magnet E-book — ผักเม็ดจีบีโอ (GBO 9 in 1 Softgel Edition)',
        coreMessage:
            'ย่อคุณค่าผักสด 2 กิโลกรัมผสานสารบำรุงระดับเซลล์ 9 ชนิดไว้ในซอฟต์เจลสกัดเย็นที่ทานง่ายทุกวัน เพื่อเลือดสะอาด พลังงานเซลล์ สมองใส สายตาคมชัด และหลับลึก',
        authorPenName: 'ทีมวิจัยโภชนาการ ผักเม็ดจีบีโอ (GBO)',
        productLine: 'WG',
    },
};

export const GBO_CHAPTERS: GboBookChapterData[] = [
    GBO_CH0,
    GBO_CH1,
    GBO_CH2,
    GBO_CH3,
    GBO_CH4,
    GBO_CH5,
];

async function attachGboCta(chapterNo: number, content: string): Promise<string> {
    if (chapterNo !== 5) return content;
    let result = content.trimEnd();
    const ctaUrl = 'https://m.me/102414131635987?ref=gbo_ebook_reader';
    if (!result.includes('m.me/102414131635987')) {
        const qrDataUrl = await QRCode.toDataURL(ctaUrl, { width: 220, margin: 1 });
        const ctaBox = buildExecutiveCtaHtml({
            eyebrow: 'สิทธิ์พิเศษสำหรับผู้อ่าน E-BOOK · ผักเม็ดจีบีโอ (GBO 9 IN 1)',
            title: 'ปรึกษาตารางทานกับทีมผู้เชี่ยวชาญ พร้อมรับสิทธิ์ลูกค้าใหม่ลดทันที 50.-',
            description:
                'สแกน QR Code หรือกดปุ่มด้านล่างเพื่อทัก Inbox เพจหลักผักเม็ดจีบีโอ รับสิทธิ์ทดลอง 1 กระปุก (30 ซอฟต์เจล) ปกติ 520.- เหลือเพียง 470.- หรือดูเซ็ตสุดคุ้ม 2 กระปุก 990.- / 3 กระปุก 1,390.- ส่งฟรี เก็บเงินปลายทางไม่บวกเพิ่ม',
            bonusLabel: 'ผักเม็ดจีบีโอ (GBO) อย. 13-1-19960-5-0008 • ผลิตภัณฑ์เสริมอาหารไม่ใช่ยา',
            buttonLabel: 'ทักแชทรับสิทธิ์ลด 50.- ทันที →',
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

export async function syncGboImagesToUploads(dbDir: string): Promise<number> {
    const uploadsDir = path.dirname(dbDir);
    const sourceDir = path.resolve(dbDir, '..', '..', 'images', 'gbo-phytonutrient');
    if (!existsSync(sourceDir)) return 0;

    if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
    }

    const src = path.join(sourceDir, GBO_COVER_FILE);
    const dest = path.join(uploadsDir, GBO_COVER_FILE);
    if (existsSync(src) && !existsSync(dest)) {
        await copyFile(src, dest);
        return 1;
    }
    return 0;
}

export async function runGboPhytonutrientBookSeedMigration(dbDir: string): Promise<{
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

    const copiedAssetsCount = await syncGboImagesToUploads(dbDir);

    if (migrationState[GBO_PHYTONUTRIENT_MIGRATION_V1_KEY]) {
        return {
            applied: false,
            projectId: GBO_PHYTONUTRIENT_BOOK_ID,
            createdChapterCount: 0,
            copiedAssetsCount,
        };
    }

    const now = new Date().toISOString();

    const projects = await readJsonArraySafe<Project>(projectsFile);
    const existingProjectIdx = projects.findIndex((p) => p.id === GBO_PHYTONUTRIENT_BOOK_ID);
    if (existingProjectIdx < 0) {
        projects.unshift({
            ...GBO_PROJECT_TEMPLATE,
            createdAt: now,
            updatedAt: now,
            lastEditedTime: now,
        });
    } else {
        const existing = projects[existingProjectIdx];
        projects[existingProjectIdx] = {
            ...existing,
            coverImageUrl: existing.coverImageUrl || GBO_COVER_URL,
            updatedAt: now,
        };
    }
    await writeFile(projectsFile, JSON.stringify(projects, null, 2), 'utf-8');

    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    let createdChapterCount = 0;

    for (const seedChap of GBO_CHAPTERS) {
        const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`);
        if (!existsSync(chapterFilePath)) {
            const contentWithCta = await attachGboCta(seedChap.chapterNo, seedChap.content);
            const chapterObj: Chapter = {
                id: seedChap.id,
                projectId: GBO_PHYTONUTRIENT_BOOK_ID,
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
                projectId: GBO_PHYTONUTRIENT_BOOK_ID,
                chapterNo: seedChap.chapterNo,
                title: seedChap.title,
                status: 'Reviewing',
                hasContent: true,
                updatedAt: now,
            });
        }
    }

    await writeFile(chaptersIndexFile, JSON.stringify(index, null, 2), 'utf-8');

    migrationState[GBO_PHYTONUTRIENT_MIGRATION_V1_KEY] = {
        appliedAt: now,
        projectId: GBO_PHYTONUTRIENT_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
        totalChapters: GBO_CHAPTERS.length,
    };
    await writeFile(migrationsFile, JSON.stringify(migrationState, null, 2), 'utf-8');

    return {
        applied: true,
        projectId: GBO_PHYTONUTRIENT_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
    };
}
