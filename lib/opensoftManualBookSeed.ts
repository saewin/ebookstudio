import path from 'path';
import { readFile, writeFile, mkdir, copyFile } from 'fs/promises';
import { existsSync } from 'fs';
import { sanitizeBookContent } from './sanitize';
import type { Chapter, ChapterIndexItem, Project } from './localDb';
import type { SeedBookChapterData } from './books/profitEngine/types';
import { OPENSOFT_MANUAL_CH0 } from './books/opensoftManual/ch0';
import { OPENSOFT_MANUAL_CH1 } from './books/opensoftManual/ch1';
import { OPENSOFT_MANUAL_CH2 } from './books/opensoftManual/ch2';
import { OPENSOFT_MANUAL_CH3 } from './books/opensoftManual/ch3';
import { OPENSOFT_MANUAL_CH4 } from './books/opensoftManual/ch4';

export const OPENSOFT_MANUAL_BOOK_ID = '2026os01-1800-4000-9000-000000000001';
export const OPENSOFT_MANUAL_MIGRATION_V1_KEY = 'opensoft_manual_book_seed_v1';
export const OPENSOFT_MANUAL_MIGRATION_V2_KEY = 'opensoft_manual_book_seed_v2_blurred_screenshots';
export const OPENSOFT_MANUAL_MIGRATION_V3_KEY = 'opensoft_manual_book_seed_v3_cache_bust';
export const OPENSOFT_MANUAL_MIGRATION_V4_KEY = 'opensoft_manual_book_seed_v4_ch3_ch4';
export const OPENSOFT_MANUAL_COVER_URL = '/api/uploads/opensoft-manual-cover.png?v=2';

export const OPENSOFT_MANUAL_ASSET_FILENAMES = [
    'opensoft-manual-cover.png',
    'opensoft-manual-overview-flow.png',
    'opensoft-manual-sys1-flow.png',
    'opensoft-manual-sys2-flow.png',
    'opensoft-manual-dashboard.png',
    'opensoft-manual-ssm110.png',
    'opensoft-manual-ssm111.png',
    'opensoft-manual-ssm120.png',
    'opensoft-manual-prm170.png',
    'opensoft-manual-ssm130.png',
    'opensoft-manual-ssm160.png',
    'opensoft-manual-ssm170.png',
    'opensoft-manual-ssm180.png',
    'opensoft-manual-ssm200.png',
    'opensoft-manual-ssm210.png',
    'opensoft-manual-ssm220.png',
    'opensoft-manual-ssm230.png',
    'opensoft-manual-apm110.png',
    'opensoft-manual-apm120.png',
    'opensoft-manual-apm130.png',
    'opensoft-manual-apm140.png',
    'opensoft-manual-apm150.png',
    'opensoft-manual-apm136.png',
    'opensoft-manual-sys3-flow.png',
    'opensoft-manual-sys4-flow.png',
    'opensoft-manual-apm260c.png',
    'opensoft-manual-apm270c.png',
    'opensoft-manual-apm210c.png',
    'opensoft-manual-app210c.png',
    'opensoft-manual-apq110c.png',
    'opensoft-manual-apr310c.png',
    'opensoft-manual-apr320c.png',
    'opensoft-manual-apr330c.png',
    'opensoft-manual-apr380c.png',
];

export const OPENSOFT_MANUAL_PROJECT_TEMPLATE: Omit<Project, 'createdAt' | 'updatedAt' | 'lastEditedTime'> = {
    id: OPENSOFT_MANUAL_BOOK_ID,
    title: 'คู่มือการใช้งานระบบบัญชีและการผลิต OpSoft ครบ 18 ระบบ',
    status: 'Reviewing',
    theme:
        'คู่มือปฏิบัติงานฉบับมาตรฐานครบทั้ง 18 ระบบของ OpSoft (opensoft.aimar.cloud) — เน้นแผนภาพ Flow การทำงาน ขั้นตอนหน้าจอบันทึกข้อมูลหลักทีละขั้นพร้อมภาพหน้าจอจริง และตารางสรุปรายงานตรวจสอบประจำวัน (บทนำ + ระบบ 1–4: ตั้งค่าระบบ, จัดซื้อและรับสินค้า, ตั้งเบิกและจ่ายเงิน, เจ้าหนี้การค้า)',
    audience:
        'พนักงานปฏิบัติงานทุกแผนก (จัดซื้อ คลังสินค้า ขาย ทะเบียน การเงิน บัญชี ภาษี) หัวหน้าแผนก และผู้บริหารที่ใช้งานระบบ OpSoft',
    tone: 'คู่มือปฏิบัติงานมืออาชีพ — กระชับ ชัดเจน เป็นลำดับขั้น อ้างอิงชื่อเมนูและปุ่มจริงบนหน้าจอภาษาไทย 100%',
    coverImageUrl: OPENSOFT_MANUAL_COVER_URL,
    backCoverUrl: null,
    extraInfo: {
        roleOfBook: 'Official ERP User Handbook (OpSoft 18 Systems)',
        coreMessage:
            'ทุกคนในองค์กรทำงานบนมาตรฐานเดียวกันด้วยคู่มือที่ตรงกับหน้าจอจริงทุกปุ่ม ทุกขั้นตอน และเชื่อมโยงภาพใหญ่ครบทั้ง 18 ระบบ',
        antiGoals:
            'ไม่ใส่โค้ดหรือศัพท์เทคนิคฐานข้อมูลที่พนักงานหน้างานไม่จำเป็นต้องรู้ แต่เน้นลำดับขั้นตอนที่เปิดทำตามได้จริงทันที',
    },
};

export const OPENSOFT_MANUAL_CHAPTERS: SeedBookChapterData[] = [
    OPENSOFT_MANUAL_CH0,
    OPENSOFT_MANUAL_CH1,
    OPENSOFT_MANUAL_CH2,
    OPENSOFT_MANUAL_CH3,
    OPENSOFT_MANUAL_CH4,
];

export async function syncOpensoftManualImagesToUploads(
    dbDir: string,
    overwrite = false
): Promise<number> {
    const uploadsDir = path.dirname(dbDir);
    const sourceDir = path.resolve(dbDir, '..', '..', 'images', 'opensoft-manual');
    if (!existsSync(sourceDir)) return 0;

    if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true });
    }

    let copied = 0;
    for (const filename of OPENSOFT_MANUAL_ASSET_FILENAMES) {
        const src = path.join(sourceDir, filename);
        const dest = path.join(uploadsDir, filename);
        if (existsSync(src) && (overwrite || !existsSync(dest))) {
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

export interface OpensoftManualSeedResult {
    applied: boolean;
    reason?: string;
    projectId: string;
    createdChapterCount: number;
    copiedAssetsCount: number;
}

/**
 * Idempotent one-time migration to seed the OpSoft 18-System User Manual
 * (Prototype: Intro + System 1 + System 2) without ever overwriting custom edits.
 */
export async function runOpensoftManualBookSeedMigration(
    dbDir: string
): Promise<OpensoftManualSeedResult> {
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

    if (migrationState[OPENSOFT_MANUAL_MIGRATION_V4_KEY]) {
        return {
            applied: false,
            reason: 'already_applied_v4',
            projectId: OPENSOFT_MANUAL_BOOK_ID,
            createdChapterCount: 0,
            copiedAssetsCount: 0,
        };
    }

    const copiedAssetsCount = await syncOpensoftManualImagesToUploads(dbDir, true);

    const now = new Date().toISOString();
    const projects = await readJsonArraySafe<Project>(projectsFile);
    const existingProjIdx = projects.findIndex((p) => p.id === OPENSOFT_MANUAL_BOOK_ID);

    if (existingProjIdx < 0) {
        const newProject: Project = {
            ...OPENSOFT_MANUAL_PROJECT_TEMPLATE,
            lastEditedTime: now,
            createdAt: now,
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify([newProject, ...projects], null, 2), 'utf-8');
    } else if (!projects[existingProjIdx].coverImageUrl) {
        projects[existingProjIdx] = {
            ...projects[existingProjIdx],
            coverImageUrl: OPENSOFT_MANUAL_COVER_URL,
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify(projects, null, 2), 'utf-8');
    }

    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    let createdChapterCount = 0;

    for (const seedChap of OPENSOFT_MANUAL_CHAPTERS) {
        const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`);
        const cleanedContent = sanitizeBookContent(seedChap.content);
        const cleanedTakeaways = sanitizeBookContent(seedChap.keyTakeaways);
        const cleanedTerminology = sanitizeBookContent(seedChap.keyTerminology);

        if (!existsSync(chapterFilePath)) {
            const chapterRecord: Chapter = {
                id: seedChap.id,
                projectId: OPENSOFT_MANUAL_BOOK_ID,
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
            // Bust browser 1-year immutable cache on /api/uploads/opensoft-manual-*.png without overwriting user prose
            // Also surgically update ch0 TOC status for Chapters 3 & 4 if still marked pending
            try {
                const existing: Chapter = JSON.parse(await readFile(chapterFilePath, 'utf-8'));
                if (existing.content) {
                    let updatedContent = existing.content.replace(
                        /(\/api\/uploads\/opensoft-manual-[a-z0-9-]+\.png)(?!\?v=2)/g,
                        '$1?v=2'
                    );
                    if (seedChap.id === OPENSOFT_MANUAL_CH0.id) {
                        updatedContent = updatedContent
                            .replace(
                                'ได้จัดทำ **บทนำ + บทที่ 1–2** เสร็จสมบูรณ์พร้อมภาพหน้าจอจริง',
                                'ได้จัดทำ **บทนำ + บทที่ 1–4** เสร็จสมบูรณ์พร้อมภาพหน้าจอจริงที่เบลอข้อมูลส่วนบุคคลแล้ว'
                            )
                            .replace(
                                '| บทที่ 3 | ระบบตั้งเบิกและจ่ายเงิน | เตรียมจัดทำเฟสถัดไป |',
                                '| บทที่ 3 | ระบบตั้งเบิกและจ่ายเงิน (4 หน้าจอบันทึก + 3 รายงานประจำวัน) | **พร้อมใช้งาน** |'
                            )
                            .replace(
                                '| บทที่ 4 | ระบบเจ้าหนี้การค้า | เตรียมจัดทำเฟสถัดไป |',
                                '| บทที่ 4 | ระบบเจ้าหนี้การค้า (1 หน้าจอสอบถาม 11 มุมมอง + 8 รายงาน) | **พร้อมใช้งาน** |'
                            );
                    }
                    if (updatedContent !== existing.content) {
                        await writeFile(
                            chapterFilePath,
                            JSON.stringify({ ...existing, content: updatedContent, updatedAt: now }, null, 2),
                            'utf-8'
                        );
                    }
                }
            } catch {
                // Keep existing chapter untouched if unreadable
            }
        }

        const existingIdx = index.findIndex((item) => item.id === seedChap.id);
        if (existingIdx < 0) {
            index.push({
                id: seedChap.id,
                projectId: OPENSOFT_MANUAL_BOOK_ID,
                chapterNo: seedChap.chapterNo,
                title: seedChap.title,
                status: 'Reviewing',
                hasContent: true,
                updatedAt: now,
            });
        }
    }

    await writeFile(chaptersIndexFile, JSON.stringify(index, null, 2), 'utf-8');

    migrationState[OPENSOFT_MANUAL_MIGRATION_V1_KEY] = migrationState[OPENSOFT_MANUAL_MIGRATION_V1_KEY] || {
        appliedAt: now,
        projectId: OPENSOFT_MANUAL_BOOK_ID,
    };
    migrationState[OPENSOFT_MANUAL_MIGRATION_V2_KEY] = migrationState[OPENSOFT_MANUAL_MIGRATION_V2_KEY] || {
        appliedAt: now,
        projectId: OPENSOFT_MANUAL_BOOK_ID,
    };
    migrationState[OPENSOFT_MANUAL_MIGRATION_V3_KEY] = migrationState[OPENSOFT_MANUAL_MIGRATION_V3_KEY] || {
        appliedAt: now,
        projectId: OPENSOFT_MANUAL_BOOK_ID,
    };
    migrationState[OPENSOFT_MANUAL_MIGRATION_V4_KEY] = {
        appliedAt: now,
        projectId: OPENSOFT_MANUAL_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
    };
    await writeFile(migrationsFile, JSON.stringify(migrationState, null, 2), 'utf-8');

    return {
        applied: true,
        projectId: OPENSOFT_MANUAL_BOOK_ID,
        createdChapterCount,
        copiedAssetsCount,
    };
}
