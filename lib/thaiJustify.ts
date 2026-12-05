const THAI_CHAR_RE = /[\u0E00-\u0E7F]/;
const THAI_START_RE = /^[\u0E00-\u0E7F]/;
const THAI_END_RE = /[\u0E00-\u0E7F]$/;
const THAI_ONLY_RE = /^[\u0E00-\u0E7F]+$/;
const THAI_BASE_CHAR_RE = /[\u0E01-\u0E30\u0E32\u0E33\u0E40-\u0E45]/g;

interface SegmenterInstance {
    segment(input: string): Iterable<{ segment: string }>;
}

let cachedThaiSegmenter: SegmenterInstance | null | undefined;

function getThaiSegmenter(): SegmenterInstance | null {
    if (cachedThaiSegmenter !== undefined) return cachedThaiSegmenter;
    try {
        const IntlAny = Intl as unknown as {
            Segmenter?: new (locale: string, options: { granularity: 'word' }) => SegmenterInstance;
        };
        if (typeof IntlAny?.Segmenter === 'function') {
            cachedThaiSegmenter = new IntlAny.Segmenter('th', { granularity: 'word' });
            return cachedThaiSegmenter;
        }
    } catch {
        // Fallback when Intl.Segmenter is not supported
    }
    cachedThaiSegmenter = null;
    return null;
}

function thaiBaseLen(s: string): number {
    const matches = s.match(THAI_BASE_CHAR_RE);
    return matches ? matches.length : 0;
}

/**
 * Segment plain text into chunks separated ONLY at safe Thai word boundaries
 * (two adjacent Thai word chunks). Non-Thai words, spaces, numbers, and
 * 1-base-char Thai orphan fragments (like final consonants in loanwords) remain intact.
 */
export function splitThaiWordTokens(text: string): string[] {
    if (!text || !THAI_CHAR_RE.test(text)) return [text];
    const seg = getThaiSegmenter();
    if (!seg) return [text];

    const rawParts: string[] = [];
    for (const part of seg.segment(text)) {
        if (part.segment) rawParts.push(part.segment);
    }
    if (rawParts.length <= 1) return [text];

    // Merge 1-base-char Thai fragments and ๆ with adjacent preceding Thai token
    const merged: string[] = [];
    for (const tok of rawParts) {
        if (
            merged.length > 0 &&
            THAI_ONLY_RE.test(tok) &&
            (thaiBaseLen(tok) <= 1 || tok === 'ๆ') &&
            THAI_END_RE.test(merged[merged.length - 1])
        ) {
            merged[merged.length - 1] += tok;
        } else {
            merged.push(tok);
        }
    }

    // Group tokens so we only split at boundaries where BOTH left ends with Thai and right starts with Thai
    const chunks: string[] = [];
    let current = '';
    for (let i = 0; i < merged.length; i++) {
        const cur = merged[i];
        current += cur;
        if (i < merged.length - 1) {
            const next = merged[i + 1];
            if (THAI_END_RE.test(current) && THAI_START_RE.test(next)) {
                chunks.push(current);
                current = '';
            }
        }
    }
    if (current) chunks.push(current);

    return chunks.length > 0 ? chunks : [text];
}

export const segmentThaiForJustify = splitThaiWordTokens;

const SKIP_HTML_TAGS = new Set([
    'code',
    'pre',
    'script',
    'style',
    'svg',
    'a',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'figcaption',
    'th',
    'td',
    'button',
]);

const TARGET_HTML_TAGS = new Set(['p', 'li']);

/**
 * Inject invisible break-and-stretch opportunities (<span class="th-j"> </span>)
 * inside <p> and <li> text nodes of an HTML fragment so CSS text-align: justify
 * distributes Thai justification evenly between Thai words without stretching
 * gaps around English loanwords like LINE OA or Marketplace.
 */
export function injectThaiJustifyHtml(html: string): string {
    if (!html || !THAI_CHAR_RE.test(html)) return html;

    const skipStack: string[] = [];
    const targetStack: Array<{ tag: string; alignSkip: boolean }> = [];
    const parts: string[] = [];

    const tokenRe = /(<\/?[a-zA-Z0-9-]+(?:\s+[^<>]*)?>)|([^<]+)/g;
    let match: RegExpExecArray | null;

    while ((match = tokenRe.exec(html)) !== null) {
        const tag = match[1];
        const text = match[2];

        if (tag) {
            parts.push(tag);
            const isClosing = tag.startsWith('</');
            const isSelfClosing = /\/>$/.test(tag);
            const nameMatch = tag.match(/^<\/?([a-zA-Z0-9-]+)/);
            const tagName = nameMatch ? nameMatch[1].toLowerCase() : '';
            if (!tagName) continue;

            if (isClosing) {
                const skipIdx = skipStack.lastIndexOf(tagName);
                if (skipIdx !== -1) skipStack.splice(skipIdx, 1);
                for (let i = targetStack.length - 1; i >= 0; i--) {
                    if (targetStack[i].tag === tagName) {
                        targetStack.splice(i, 1);
                        break;
                    }
                }
            } else if (!isSelfClosing) {
                if (SKIP_HTML_TAGS.has(tagName) || /class=["'][^"']*(?:\bth-j\b|cross-ref-badge|cta-)/i.test(tag)) {
                    skipStack.push(tagName);
                } else if (TARGET_HTML_TAGS.has(tagName)) {
                    const alignSkip = /style=["'][^"']*text-align\s*:\s*(?:right|center)/i.test(tag);
                    targetStack.push({ tag: tagName, alignSkip });
                }
            }
        } else if (text) {
            const inTarget = targetStack.length > 0 && !targetStack[targetStack.length - 1].alignSkip;
            const inSkip = skipStack.length > 0;
            if (inTarget && !inSkip && THAI_CHAR_RE.test(text)) {
                const chunks = splitThaiWordTokens(text);
                parts.push(chunks.length > 1 ? chunks.join('<span class="th-j"> </span>') : text);
            } else {
                parts.push(text);
            }
        }
    }

    return parts.join('');
}
