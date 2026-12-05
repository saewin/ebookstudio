import path from 'path';
import { readFile, writeFile } from 'fs/promises';
import { existsSync } from 'fs';
import { sanitizeBookContent } from './sanitize';
import type { Chapter, ChapterIndexItem, Project } from './localDb';

export const BOOK3_CH10_CRISP_IMAGES_V1_KEY = 'book3_ch10_crisp_images_v1';

const BOOK3_PROJECT_ID = '2e815c60-8888-43a1-9a8b-69db9385025d';
export const CH10_IMG_OVERVIEW_PATH = '/images/book3/healthscale-growth-engine-overview.png';
export const CH10_IMG_PHASE2_PATH = '/images/book3/healthscale-phase2-24h-engine.png';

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

function stripTags(html: string): string {
    return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function isPhase2Match(text: string): boolean {
    return /Phase\s*2.*HealthScale\s*Growth\s*Engine|เครื่องยนต์ผลิตยอดขายอัตโนมัติตลอด\s*24\s*ชั่วโมง/i.test(text);
}

function isOverviewMatch(text: string): boolean {
    if (isPhase2Match(text)) return false;
    return (
        /HealthScale\s*Growth\s*Engine/i.test(text) &&
        /(?:Vibe\s*Coding|System\s*Thinking|ตัวอย่างระบบจริง)/i.test(text)
    );
}

export function replaceBook3Ch10CrispImages(content: string): {
    updated: string;
    replacedOverview: boolean;
    replacedPhase2: boolean;
} {
    if (!content) {
        return { updated: content, replacedOverview: false, replacedPhase2: false };
    }

    let replacedOverview = false;
    let replacedPhase2 = false;

    // 1. Replace inside <figure>...</figure> blocks (stripping inline box/border styles)
    let updated = content.replace(/<figure\b[^>]*>([\s\S]*?)<\/figure>/gi, (full, inner: string) => {
        const captionMatch = inner.match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i);
        const altMatch = inner.match(/\balt=["']([^"']*)["']/i);
        const combinedMeta = `${captionMatch ? stripTags(captionMatch[1]) : ''} ${altMatch ? altMatch[1] : ''}`.trim();

        let newSrc: string | null = null;
        if (isPhase2Match(combinedMeta)) {
            newSrc = CH10_IMG_PHASE2_PATH;
            replacedPhase2 = true;
        } else if (isOverviewMatch(combinedMeta)) {
            newSrc = CH10_IMG_OVERVIEW_PATH;
            replacedOverview = true;
        }

        if (!newSrc) return full;

        const altText = (altMatch?.[1] || (captionMatch ? stripTags(captionMatch[1]) : '') || 'HealthScale Growth Engine')
            .replace(/"/g, '&quot;');
        const capHtml = captionMatch ? `<figcaption>${stripTags(captionMatch[1])}</figcaption>` : '';
        return `<figure><img src="${newSrc}" alt="${altText}" />${capHtml}</figure>`;
    });

    // 2. Fallback: Markdown image syntax ![alt](oldUrl)
    updated = updated.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (full, alt: string) => {
        if (isPhase2Match(alt)) {
            replacedPhase2 = true;
            return `![${alt}](${CH10_IMG_PHASE2_PATH})`;
        }
        if (isOverviewMatch(alt)) {
            replacedOverview = true;
            return `![${alt}](${CH10_IMG_OVERVIEW_PATH})`;
        }
        return full;
    });

    // 3. Fallback: standalone <img> tags outside <figure> whose alt matches
    updated = updated.replace(/<img\b([^>]*)>/gi, (full, attrs: string) => {
        if (attrs.includes(CH10_IMG_OVERVIEW_PATH) || attrs.includes(CH10_IMG_PHASE2_PATH)) {
            return full;
        }
        const altMatch = attrs.match(/\balt=["']([^"']*)["']/i);
        const alt = altMatch ? altMatch[1] : '';
        if (isPhase2Match(alt)) {
            replacedPhase2 = true;
            return `<img src="${CH10_IMG_PHASE2_PATH}" alt="${alt.replace(/"/g, '&quot;')}" />`;
        }
        if (isOverviewMatch(alt)) {
            replacedOverview = true;
            return `<img src="${CH10_IMG_OVERVIEW_PATH}" alt="${alt.replace(/"/g, '&quot;')}" />`;
        }
        return full;
    });

    return { updated, replacedOverview, replacedPhase2 };
}

export interface Book3Ch10ImagesMigrationResult {
    applied: boolean;
    reason?: string;
    projectId: string | null;
    chapterId: string | null;
    replacedOverview: boolean;
    replacedPhase2: boolean;
}

export async function runBook3Ch10ImagesMigration(dbDir: string): Promise<Book3Ch10ImagesMigrationResult> {
    const migrationsFile = path.join(dbDir, 'migrations_state.json');
    const projectsFile = path.join(dbDir, 'projects.json');
    const chaptersIndexFile = path.join(dbDir, 'chapters_index.json');
    const chaptersDir = path.join(dbDir, 'chapters');

    let migrationState: Record<string, unknown> = {};
    try {
        if (existsSync(migrationsFile)) {
            migrationState = JSON.parse(await readFile(migrationsFile, 'utf-8')) || {};
        }
    } catch {
        migrationState = {};
    }

    if (migrationState[BOOK3_CH10_CRISP_IMAGES_V1_KEY]) {
        return {
            applied: false,
            reason: 'already_applied',
            projectId: null,
            chapterId: null,
            replacedOverview: false,
            replacedPhase2: false,
        };
    }

    const index = await readJsonArraySafe<ChapterIndexItem>(chaptersIndexFile);
    if (index.length === 0) {
        return {
            applied: false,
            reason: 'empty_chapters_index',
            projectId: null,
            chapterId: null,
            replacedOverview: false,
            replacedPhase2: false,
        };
    }

    const projects = await readJsonArraySafe<Project>(projectsFile);
    let targetProjectId: string | null = null;

    const byKnownId = projects.find(
        (p) => p.id === BOOK3_PROJECT_ID && index.some((i) => i.projectId === p.id)
    );
    if (byKnownId) {
        targetProjectId = byKnownId.id;
    }

    if (!targetProjectId) {
        const byTitle = projects.find(
            (p) =>
                (/ฉันนี่แหละประธานบริษัท\s*ยุค\s*AI/i.test(p.title || '') ||
                    /พลิกเกมการตลาดด้วย\s*AI\s*Agent/i.test(p.title || '')) &&
                index.some((i) => i.projectId === p.id)
        );
        if (byTitle) {
            targetProjectId = byTitle.id;
        }
    }

    if (!targetProjectId) {
        for (const item of index.filter((i) => i.chapterNo === 10 || /Vibe\s*Coding/i.test(i.title || ''))) {
            const filePath = path.join(chaptersDir, `${item.id}.json`);
            try {
                if (!existsSync(filePath)) continue;
                const ch = JSON.parse(await readFile(filePath, 'utf-8')) as Chapter;
                if (/HealthScale\s*Growth\s*Engine/i.test(ch.content || '')) {
                    targetProjectId = ch.projectId || item.projectId;
                    break;
                }
            } catch {
                // Skip unreadable file
            }
        }
    }

    if (!targetProjectId) {
        return {
            applied: false,
            reason: 'book3_not_found',
            projectId: null,
            chapterId: null,
            replacedOverview: false,
            replacedPhase2: false,
        };
    }

    const projectIndexItems = index.filter((i) => i.projectId === targetProjectId);
    const ch10IndexItem =
        projectIndexItems.find((i) => i.chapterNo === 10) ||
        projectIndexItems.find((i) => /Vibe\s*Coding/i.test(i.title || ''));

    if (!ch10IndexItem) {
        return {
            applied: false,
            reason: 'ch10_not_found',
            projectId: targetProjectId,
            chapterId: null,
            replacedOverview: false,
            replacedPhase2: false,
        };
    }

    const ch10FilePath = path.join(chaptersDir, `${ch10IndexItem.id}.json`);
    if (!existsSync(ch10FilePath)) {
        return {
            applied: false,
            reason: 'ch10_file_missing',
            projectId: targetProjectId,
            chapterId: ch10IndexItem.id,
            replacedOverview: false,
            replacedPhase2: false,
        };
    }

    const ch10 = JSON.parse(await readFile(ch10FilePath, 'utf-8')) as Chapter;
    const res = replaceBook3Ch10CrispImages(ch10.content || '');
    const now = new Date().toISOString();

    if (res.replacedOverview || res.replacedPhase2) {
        const cleaned = sanitizeBookContent(res.updated);
        const updatedChapter: Chapter = {
            ...ch10,
            content: cleaned,
            hasContent: Boolean(cleaned.trim()),
            updatedAt: now,
        };
        await writeFile(ch10FilePath, JSON.stringify(updatedChapter, null, 2), 'utf-8');
        ch10IndexItem.updatedAt = now;
        await writeFile(chaptersIndexFile, JSON.stringify(index, null, 2), 'utf-8');
    }

    migrationState[BOOK3_CH10_CRISP_IMAGES_V1_KEY] = {
        appliedAt: now,
        projectId: targetProjectId,
        chapterId: ch10.id,
        replacedOverview: res.replacedOverview,
        replacedPhase2: res.replacedPhase2,
    };
    await writeFile(migrationsFile, JSON.stringify(migrationState, null, 2), 'utf-8');

    return {
        applied: res.replacedOverview || res.replacedPhase2,
        projectId: targetProjectId,
        chapterId: ch10.id,
        replacedOverview: res.replacedOverview,
        replacedPhase2: res.replacedPhase2,
    };
}
