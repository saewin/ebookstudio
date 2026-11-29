import path from 'path';
import { readFile, writeFile, mkdir, copyFile } from 'fs/promises';
import { existsSync } from 'fs';
import QRCode from 'qrcode';
import { sanitizeBookContent } from './sanitize';
import { ONEPERSON_FUNNEL_PRESETS, buildExecutiveCtaHtml } from './onepersonCeoLinks';
import type { Chapter, ChapterIndexItem, Project } from './localDb';
import promptBookData from './books/promptDigitalMarketing/data.json';
import { BOOK2_PART1_CHAPTERS, type Book2ChapterSeed } from './books/promptDigitalMarketing/part1';
import { BOOK2_PART2_CHAPTERS } from './books/promptDigitalMarketing/part2';
import { BOOK2_PART3_CHAPTERS } from './books/promptDigitalMarketing/part3';

export const PROMPT_MARKETING_BOOK_ID = '8e2f6a19-4c7d-4b51-a309-7f1e8c2b2025';
export const PROMPT_MARKETING_MIGRATION_V1_KEY = 'prompt_digital_marketing_epub_import_v1';
export const PROMPT_MARKETING_MIGRATION_V2_KEY = 'ai_marketing_one_person_evergreen_v2';
export const PROMPT_MARKETING_MIGRATION_V3_KEY = 'ai_marketing_one_person_covers_v3';
export const PROMPT_MARKETING_MIGRATION_V4_KEY = 'ai_marketing_one_person_covers_v4';
export const PROMPT_MARKETING_MIGRATION_V5_KEY = 'ai_marketing_one_person_cases_qr_v5';

// Distinct versioned filenames bypass `Cache-Control: immutable` on CDN/browsers cleanly
export const PROMPT_MARKETING_COVER_FRONT_FILE = 'prompt-mastery-cover-front-minimal-v4.png';
export const PROMPT_MARKETING_COVER_BACK_FILE = 'prompt-mastery-cover-back-minimal-v4.png';
export const PROMPT_MARKETING_COVER_FRONT_URL = `/api/uploads/${PROMPT_MARKETING_COVER_FRONT_FILE}`;
export const PROMPT_MARKETING_COVER_BACK_URL = `/api/uploads/${PROMPT_MARKETING_COVER_BACK_FILE}`;

export const AI_MARKETING_ONE_PERSON_CHAPTERS: Book2ChapterSeed[] = [
    ...BOOK2_PART1_CHAPTERS,
    ...BOOK2_PART2_CHAPTERS,
    ...BOOK2_PART3_CHAPTERS,
];

export const PROMPT_MARKETING_PROJECT_TEMPLATE: Omit<Project, 'createdAt' | 'updatedAt' | 'lastEditedTime'> = {
    id: PROMPT_MARKETING_BOOK_ID,
    title: 'AI Marketing for One Person: ทำการตลาดระดับทีมใหญ่ ด้วยตัวคนเดียวในยุค AI',
    status: 'Reviewing',
    theme:
        'คู่มืออ้างอิงระยะยาว (Evergreen Playbook) สำหรับเจ้าของธุรกิจคนเดียวในการวางระบบการตลาดยุค AI ครบวงจร ตั้งแต่ Context Architecture 5 ชั้น, เฟรมเวิร์กการตลาดอมตะ (R-T-F · AIDA · PAS · 4P · STP), แผนที่เครื่องมือ 5 บทบาท, ระบบผลิตคอนเทนต์ 1-to-Many, ยิงโฆษณา Creative-as-Targeting + Lead Magnet, อ่านตัวเลขกำไร MVPr/POAS, สายพาน Workflow + Human-in-the-Loop, GEO และแผนปฏิบัติการ 14 วัน',
    audience:
        'เจ้าของธุรกิจคนเดียว (One-Person Business), ผู้ประกอบการ SME, เจ้าของแบรนด์ออนไลน์ และนักการตลาดดิจิทัลที่ต้องการสร้างผลงานการตลาดระดับทีมใหญ่และคุมกำไรจริงด้วยตัวคนเดียว',
    tone: 'Evergreen Pragmatic Playbook — กระชับ จริงใจ ใช้ภาษาคนธรรมดา มีตารางคำนวณ แม่แบบพร้อมใช้ และกรณีศึกษาทั้งไทยและต่างประเทศ',
    coverImageUrl: PROMPT_MARKETING_COVER_FRONT_URL,
    backCoverUrl: PROMPT_MARKETING_COVER_BACK_URL,
    extraInfo: {
        roleOfBook: 'Book 2 of Selfpreneur Trilogy (Evergreen 2nd Edition — AI Marketing for One Person)',
        coreMessage:
            'เครื่องมือ AI เปลี่ยนทุกปี แต่โครงสร้างบริบท (Context Architecture), จิตวิทยาผู้ซื้อ และสมการกำไรสุทธิไม่เคยล้าสมัย — วางระบบการตลาดให้คนคนเดียวคุมเกมได้เทียบเท่าทีมใหญ่',
        authorPenName: 'เสวิญ (Saewin · OnePersonCEO)',
        edition: '2nd Edition (Evergreen Playbook)',
    },
};

async function attachBook2Ctas(chapterNo: number, content: string): Promise<string> {
    let result = content.trimEnd();

    if (chapterNo === 3) {
        const url = 'https://onepersonceo.com/go/b2-kit';
        const qrDataUrl = await QRCode.toDataURL(url, { width: 220, margin: 1 });
        const boxHtml = buildExecutiveCtaHtml({
            eyebrow: 'LIVING COMPANION KIT · ONEPERSONCEO',
            title: 'รับตารางเปรียบเทียบเครื่องมือ AI อัปเดตล่าสุด & ชุดแม่แบบ Context 5 ชั้นฟรี',
            description:
                'เพราะเครื่องมือ AI พัฒนาและเปลี่ยนรุ่นอยู่ตลอด ทีมงานจึงอัปเดตตารางเครื่องมือตามงบประมาณและแม่แบบการ์ดธุรกิจให้ฟรีตลอดชีพบนเว็บไซต์ สแกน QR Code เพื่อเปิดใช้งานได้ทันที',
            bonusLabel: 'อัปเดตสดตลอดชีพสำหรับผู้อ่าน AI Marketing for One Person',
            buttonLabel: 'เปิดตารางเครื่องมืออัปเดตล่าสุด →',
            url,
            qrDataUrl,
            variant: 'dark',
        });
        result = `${result}\n\n${boxHtml}`;
    } else if (chapterNo === 6) {
        const preset = ONEPERSON_FUNNEL_PRESETS.find((p) => p.id === 'articles');
        if (preset) {
            const qrDataUrl = await QRCode.toDataURL(preset.url, { width: 220, margin: 1 });
            const boxHtml = buildExecutiveCtaHtml({
                eyebrow: preset.eyebrow,
                title: preset.title,
                description: preset.description,
                bonusLabel: preset.bonusLabel,
                buttonLabel: preset.buttonLabel,
                url: preset.url,
                qrDataUrl,
                variant: preset.variant,
            });
            result = `${result}\n\n${boxHtml}`;
        }
    } else if (chapterNo === 8) {
        if (!result.includes('onepersonceo.com/go/cases')) {
            const preset = ONEPERSON_FUNNEL_PRESETS.find((p) => p.id === 'cases');
            if (preset) {
                const qrDataUrl = await QRCode.toDataURL(preset.url, { width: 220, margin: 1 });
                const boxHtml = buildExecutiveCtaHtml({
                    eyebrow: preset.eyebrow,
                    title: preset.title,
                    description: preset.description,
                    bonusLabel: preset.bonusLabel,
                    buttonLabel: preset.buttonLabel,
                    url: preset.url,
                    qrDataUrl,
                    variant: preset.variant,
                });
                result = `${result}\n\n${boxHtml}`;
            }
        }
    } else if (chapterNo === 10) {
        // Strip legacy live-course CTA box if present, then ensure Global Cases + Trilogy Ebooks boxes are attached
        result = result
            .replace(/<div\s+class=["']executive-cta-box[^"']*["']>[^\n]*onepersonceo\.com\/go\/ceo2[^\n]*<\/div>/g, '')
            .replace(/\n{3,}/g, '\n\n')
            .trimEnd();
        for (const presetId of ['cases', 'ebooks']) {
            const preset = ONEPERSON_FUNNEL_PRESETS.find((p) => p.id === presetId);
            if (!preset) continue;
            if (result.includes(preset.url.replace(/^https?:\/\//i, ''))) continue;
            const qrDataUrl = await QRCode.toDataURL(preset.url, { width: 220, margin: 1 });
            const boxHtml = buildExecutiveCtaHtml({
                eyebrow: preset.eyebrow,
                title: preset.title,
                description: preset.description,
                bonusLabel: preset.bonusLabel,
                buttonLabel: preset.buttonLabel,
                url: preset.url,
                qrDataUrl,
                variant: preset.variant,
            });
            result = `${result}\n\n${boxHtml}`;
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
        const isCover = filename === 'prompt-mastery-cover-front.png' || filename === 'prompt-mastery-cover-back.png';
        if (existsSync(src) && (isCover || !existsSync(dest))) {
            await copyFile(src, dest);
            copied++;
        }
    }

    // Write distinct versioned cover filenames to bypass browser/CDN `immutable` cache immediately
    const frontSrc = path.join(sourceDir, 'prompt-mastery-cover-front.png');
    const backSrc = path.join(sourceDir, 'prompt-mastery-cover-back.png');
    if (existsSync(frontSrc)) {
        await copyFile(frontSrc, path.join(uploadsDir, PROMPT_MARKETING_COVER_FRONT_FILE));
        copied++;
    }
    if (existsSync(backSrc)) {
        await copyFile(backSrc, path.join(uploadsDir, PROMPT_MARKETING_COVER_BACK_FILE));
        copied++;
    }

    return copied;
}

export interface PromptMarketingSeedResult {
    applied: boolean;
    reason?: string;
    projectId: string;
    createdChapterCount: number;
    upgradedChapterCount: number;
    copiedAssetsCount: number;
}

/**
 * Idempotent migration to import (v1), upgrade to Evergreen 2nd Edition (v2),
 * and apply the Quiet-Luxury Minimalist A4 cover suite (v3) for
 * "AI Marketing for One Person: ทำการตลาดระดับทีมใหญ่ ด้วยตัวคนเดียวในยุค AI"
 * across both local and production without overwriting custom user edits.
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

    if (migrationState[PROMPT_MARKETING_MIGRATION_V5_KEY]) {
        return {
            applied: false,
            reason: 'already_applied_v5',
            projectId: PROMPT_MARKETING_BOOK_ID,
            createdChapterCount: 0,
            upgradedChapterCount: 0,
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
    } else {
        projects[existingProjIdx] = {
            ...projects[existingProjIdx],
            title: PROMPT_MARKETING_PROJECT_TEMPLATE.title,
            theme: PROMPT_MARKETING_PROJECT_TEMPLATE.theme,
            audience: PROMPT_MARKETING_PROJECT_TEMPLATE.audience,
            tone: PROMPT_MARKETING_PROJECT_TEMPLATE.tone,
            coverImageUrl: PROMPT_MARKETING_COVER_FRONT_URL,
            backCoverUrl: PROMPT_MARKETING_COVER_BACK_URL,
            extraInfo: {
                ...(projects[existingProjIdx].extraInfo || {}),
                ...PROMPT_MARKETING_PROJECT_TEMPLATE.extraInfo,
            },
            lastEditedTime: now,
            updatedAt: now,
        };
        await writeFile(projectsFile, JSON.stringify(projects, null, 2), 'utf-8');
    }

    // Update front & back cover in project-covers.json to v3 Minimalist A4 versioned filenames
    try {
        let coversMap: Record<string, { frontCoverUrl?: string | null; backCoverUrl?: string | null }> = {};
        if (existsSync(coversFile)) {
            coversMap = JSON.parse(await readFile(coversFile, 'utf-8')) || {};
        }
        coversMap[PROMPT_MARKETING_BOOK_ID] = {
            frontCoverUrl: PROMPT_MARKETING_COVER_FRONT_URL,
            backCoverUrl: PROMPT_MARKETING_COVER_BACK_URL,
        };
        await writeFile(coversFile, JSON.stringify(coversMap, null, 2), 'utf-8');
    } catch {
        // non-fatal
    }

    // Only seed/upgrade chapter content if v2 hasn't already run (preserves any custom edits after v2)
    const shouldSeedChapters = !migrationState[PROMPT_MARKETING_MIGRATION_V2_KEY];
    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    let createdChapterCount = 0;
    let upgradedChapterCount = 0;

    if (shouldSeedChapters) {
        for (const seedChap of AI_MARKETING_ONE_PERSON_CHAPTERS) {
            const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`);
            const contentWithCtas = await attachBook2Ctas(seedChap.chapterNo, seedChap.content);
            const cleanedContent = sanitizeBookContent(contentWithCtas);
            const cleanedTakeaways = sanitizeBookContent(seedChap.keyTakeaways);
            const cleanedTerminology = sanitizeBookContent(seedChap.keyTerminology);

            if (!existsSync(chapterFilePath)) {
                const chapterRecord: Chapter = {
                    id: seedChap.id,
                    projectId: PROMPT_MARKETING_BOOK_ID,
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
                try {
                    const existing: Chapter = JSON.parse(await readFile(chapterFilePath, 'utf-8'));
                    const updated: Chapter = {
                        ...existing,
                        title: seedChap.title,
                        content: cleanedContent,
                        hasContent: Boolean(cleanedContent.trim()),
                        keyTakeaways: cleanedTakeaways,
                        keyTerminology: cleanedTerminology,
                        updatedAt: now,
                    };
                    await writeFile(chapterFilePath, JSON.stringify(updated, null, 2), 'utf-8');
                    upgradedChapterCount++;
                } catch {
                    // skip safely
                }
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
            } else {
                idxEntry.title = seedChap.title;
                idxEntry.hasContent = true;
                idxEntry.updatedAt = now;
            }
        }
        await writeFile(chaptersIndexFile, JSON.stringify(index, null, 2), 'utf-8');
    } else {
        // Surgically attach /go/cases to Ch 8 & swap /go/ceo2 -> /go/cases + /go/ebooks in Ch 10 without touching other edits
        for (const targetNo of [8, 10]) {
            const seedChap = AI_MARKETING_ONE_PERSON_CHAPTERS.find((c) => c.chapterNo === targetNo);
            if (!seedChap) continue;
            const chapterFilePath = path.join(chaptersDir, `${seedChap.id}.json`);
            if (!existsSync(chapterFilePath)) continue;
            try {
                const existing: Chapter = JSON.parse(await readFile(chapterFilePath, 'utf-8'));
                const updatedContent = sanitizeBookContent(await attachBook2Ctas(targetNo, existing.content || ''));
                if (updatedContent.trim() !== (existing.content || '').trim()) {
                    await writeFile(
                        chapterFilePath,
                        JSON.stringify({ ...existing, content: updatedContent, updatedAt: now }, null, 2),
                        'utf-8'
                    );
                    upgradedChapterCount++;
                }
            } catch {
                // skip safely
            }
        }
    }

    if (!migrationState[PROMPT_MARKETING_MIGRATION_V2_KEY]) {
        migrationState[PROMPT_MARKETING_MIGRATION_V2_KEY] = {
            appliedAt: now,
            projectId: PROMPT_MARKETING_BOOK_ID,
            createdChapterCount,
            upgradedChapterCount,
        };
    }
    if (!migrationState[PROMPT_MARKETING_MIGRATION_V3_KEY]) {
        migrationState[PROMPT_MARKETING_MIGRATION_V3_KEY] = {
            appliedAt: now,
            projectId: PROMPT_MARKETING_BOOK_ID,
            copiedAssetsCount,
            frontCoverUrl: PROMPT_MARKETING_COVER_FRONT_URL,
            backCoverUrl: PROMPT_MARKETING_COVER_BACK_URL,
        };
    }
    if (!migrationState[PROMPT_MARKETING_MIGRATION_V4_KEY]) {
        migrationState[PROMPT_MARKETING_MIGRATION_V4_KEY] = {
            appliedAt: now,
            projectId: PROMPT_MARKETING_BOOK_ID,
            copiedAssetsCount,
            frontCoverUrl: PROMPT_MARKETING_COVER_FRONT_URL,
            backCoverUrl: PROMPT_MARKETING_COVER_BACK_URL,
        };
    }
    migrationState[PROMPT_MARKETING_MIGRATION_V5_KEY] = {
        appliedAt: now,
        projectId: PROMPT_MARKETING_BOOK_ID,
        upgradedChapterCount,
        copiedAssetsCount,
    };
    await writeFile(migrationsFile, JSON.stringify(migrationState, null, 2), 'utf-8');

    return {
        applied: true,
        projectId: PROMPT_MARKETING_BOOK_ID,
        createdChapterCount,
        upgradedChapterCount,
        copiedAssetsCount,
    };
}
