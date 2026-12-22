export interface OnePersonFunnelPreset {
  id: string;
  slug: string;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  bonusLabel: string;
  buttonLabel: string;
  url: string;
  variant: 'dark' | 'light';
}

export const ONEPERSON_FUNNEL_PRESETS: OnePersonFunnelPreset[] = [
  {
    id: 'free-kit',
    slug: 'free-kit',
    label: '🎁 รับชุดโบนัส Ebook ฟรี (Messenger + Email)',
    eyebrow: 'COMPANION BONUS KIT · ONEPERSONCEO',
    title: 'รับชุดโบนัส Prompt + Checklist เสริมประจำเล่มฟรี',
    description:
      'สแกน QR Code หรือกดปุ่มด้านล่างเพื่อรับชุดคำสั่ง AI และแนวทางลงมือทำทันทีผ่าน Facebook Messenger หรืออีเมล พร้อมอัปเดตบทเรียนใหม่จากเสวิญ',
    bonusLabel: 'ฟรีสำหรับผู้อ่าน Ebook (เปิดอ่านบนมือถือได้ทันที)',
    buttonLabel: 'รับชุดโบนัสฟรีทันที →',
    url: 'https://onepersonceo.com/go/free-kit',
    variant: 'dark',
  },
  {
    id: 'b1-kit',
    slug: 'b1-kit',
    label: '📘 โบนัสเล่ม 1: Minimalist Selfpreneur',
    eyebrow: 'BOOK 1 BONUS · MINIMALIST SELFPRENEUR',
    title: 'ดาวน์โหลด Action Kit & ตาราง RFM 12 Segments เสริมเล่ม 1',
    description:
      'รับไฟล์โครงสร้างสมองที่ 2 (P.A.R.A.) และตัวอย่างการแบ่งกลุ่มลูกค้า RFM 12 กลุ่ม สำหรับเจ้าของธุรกิจคนเดียวผ่าน Messenger หรืออีเมล',
    bonusLabel: 'พิเศษสำหรับผู้อ่านเล่ม 1',
    buttonLabel: 'รับ Action Kit เล่ม 1 →',
    url: 'https://onepersonceo.com/go/b1-kit',
    variant: 'dark',
  },
  {
    id: 'b2-kit',
    slug: 'b2-kit',
    label: '📗 โบนัสเล่ม 2: AI Marketing for One Person',
    eyebrow: 'BOOK 2 COMPANION · AI MARKETING FOR ONE PERSON',
    title: 'รับชุดแม่แบบ Context 5 ชั้น & ตารางคำนวณ MVPr / POAS ฟรี',
    description:
      'ก๊อปปี้แม่แบบการ์ดบริบทธุรกิจ โครงสร้าง R-T-F / AIDA / PAS และตารางประเมิน MVPr & Max CPA ไปใช้งานทันที พร้อมตารางเปรียบเทียบเครื่องมือ AI อัปเดตสดตลอดชีพ',
    bonusLabel: 'พิเศษสำหรับผู้อ่านเล่ม 2',
    buttonLabel: 'เปิดรับชุดเครื่องมือเล่ม 2 →',
    url: 'https://onepersonceo.com/go/b2-kit',
    variant: 'dark',
  },
  {
    id: 'b3-kit',
    slug: 'b3-kit',
    label: '📙 โบนัสเล่ม 3: ฉันนี่แหละประธานบริษัท ยุค AI',
    eyebrow: 'BOOK 3 BONUS · AI WORKFORCE BLUEPRINT',
    title: 'รับฟรี: ชุดแม่แบบ “สมอง CEO” 4 แฟ้ม + ตารางเช็กกำไรตัวจริง (4-Core AI Context Vault & 3-Fee Audit Sheet)',
    description:
      'เลิกนั่งพิมพ์คำสั่งอธิบายธุรกิจให้ AI ฟังซ้ำๆ ทุกวัน และหยุดยิงแอดแบบ “ขายดีแต่ปลายเดือนไม่เหลือเงิน” — ดาวน์โหลดฟรีครบ 5 ไฟล์พร้อมใช้ใน 15 นาที ทั้งแม่แบบป้อนความจำธุรกิจให้ AI และตารางเทียบกำไรสุทธิแพลตฟอร์มตลาดกลาง vs ช่องทางตรง โดย เสวิญ',
    bonusLabel: 'พิเศษสำหรับผู้อ่านเล่ม 3',
    buttonLabel: 'รับฟรี 5 ไฟล์ “สมอง CEO” →',
    url: 'https://onepersonceo.com/go/b3-kit',
    variant: 'dark',
  },
  {
    id: 'b3-antigravity',
    slug: 'b3-antigravity',
    label: '🤖 โบนัสเล่ม 3 บทที่ 12: พิมพ์เขียว 30 วัน Google Antigravity',
    eyebrow: 'BOOK 3 CH12 BONUS · GOOGLE ANTIGRAVITY 4-WEEK KIT',
    title: 'รับฟรี: ชุดพิมพ์เขียว 30 วัน ปั้นแอปด้วย Google Antigravity (AGENTS.md + SKILL.md)',
    description:
      'ดาวน์โหลดฟรีครบ 4 ไฟล์ตั้งต้นตามพิมพ์เขียวบทที่ 10 & 12: แม่แบบ AGENTS.md, คู่มือ SKILL.md, ชุดคำสั่งสัปดาห์ที่ 1–4 และเช็กลิสต์ความปลอดภัยก่อนเปิดตัวจริง (โดย เสวิญ)',
    bonusLabel: 'พิเศษสำหรับผู้อ่านบทที่ 10 & 12',
    buttonLabel: 'รับฟรี 4 ไฟล์ Antigravity →',
    url: 'https://onepersonceo.com/go/b3-antigravity',
    variant: 'dark',
  },
  {
    id: 'cases',
    slug: 'cases',
    label: '🌍 เคสธุรกิจคนเดียวทั่วโลก (Minimalist & AI อัปเดตทุกวัน)',
    eyebrow: 'GLOBAL CASE STUDIES · ONEPERSONCEO',
    title: 'อ่านคลังเคสจริง “ธุรกิจคนเดียวทั่วโลก” ที่สร้างด้วย Minimalism & AI',
    description:
      'ถอดรหัสผู้ประกอบการคนเดียวตัวจริงจากทั่วโลก (Pieter Levels, Justin Welsh, Carrd และอีกมากมาย) อัปเดตกรณีศึกษาใหม่ทุกวันที่ onepersonceo.com เพื่อเป็นไอเดียต่อยอดธุรกิจของคุณ',
    bonusLabel: 'อัปเดตเคสใหม่ทุกวันฟรีที่ onepersonceo.com',
    buttonLabel: 'เปิดอ่านเคสทั่วโลกทั้งหมด →',
    url: 'https://onepersonceo.com/go/cases',
    variant: 'dark',
  },
  {
    id: 'articles',
    slug: 'articles',
    label: '📰 อ่านบทความความรู้เพิ่มเติม (onepersonceo.com)',
    eyebrow: 'ONEPERSONCEO JOURNAL',
    title: 'ศึกษาบทความเจาะลึกด้าน AI Agent & ธุรกิจคนเดียวเพิ่มเติม',
    description:
      'รวมบทความวิเคราะห์และกรณีศึกษาจริงด้าน Solopreneur, Vibe Coding และ Digital Marketing อัปเดตทุกวันที่ onepersonceo.com',
    bonusLabel: 'คลังความรู้ฟรีอัปเดตทุกวัน',
    buttonLabel: 'อ่านบทความเพิ่มเติม →',
    url: 'https://onepersonceo.com/go/articles',
    variant: 'light',
  },
  {
    id: 'ebooks',
    slug: 'ebooks',
    label: '📚 ดู Ebook ไตรภาคทั้งหมดโดย เสวิญ',
    eyebrow: 'THE ONEPERSONCEO TRILOGY',
    title: 'ดูคอลเลกชัน Ebook ไตรภาคธุรกิจคนเดียว & AI โดย เสวิญ',
    description:
      'ครบทั้ง Minimalist Selfpreneur, AI Marketing for One Person และฉันนี่แหละประธานบริษัท ยุค AI บนเว็บไซต์หลัก',
    bonusLabel: 'หนังสือชุดแนะนำสำหรับผู้ประกอบการคนเดียว',
    buttonLabel: 'ดูหนังสือ Ebook ทั้งหมด →',
    url: 'https://onepersonceo.com/go/ebooks',
    variant: 'light',
  },
  {
    id: 'ceo2',
    slug: 'ceo2',
    label: '🚀 คอร์ส: ฉันนี่แหล่ะประธานบริษัท 2.0',
    eyebrow: 'FLAGSHIP WORKSHOP · EXECUTIVE SALON',
    title: 'ยกระดับสู่ระบบปฏิบัติการ "ฉันนี่แหล่ะประธานบริษัท 2.0"',
    description:
      'Workshop สร้างสมองที่ 2 (P.A.R.A.), Vibe Coding และกองทัพ AI Workforce เต็มรูปแบบ โดย เสวิญ (Saewin)',
    bonusLabel: 'หลักสูตรภาคปฏิบัติ · มีรอบสอนสด & ออนไลน์',
    buttonLabel: 'ดูรายละเอียดคอร์ส 2.0 →',
    url: 'https://onepersonceo.com/go/ceo2',
    variant: 'dark',
  },
  {
    id: 'consult',
    slug: 'consult',
    label: '🏛️ นัดคุยประเมินระบบ AI ฟรี 20 นาที (Fractional AI Executive)',
    eyebrow: 'FRACTIONAL AI EXECUTIVE · 1-ON-1 CONSULTING',
    title: 'นัดคุยประเมินระบบ AI ฟรี 20 นาที กับเสวิญ',
    description:
      'เริ่มต้นคุยประเมินโครงสร้างธุรกิจฟรี 20 นาทีแรก จากนั้นเลือกแพ็กเกจรายเดือน (สัปดาห์ละ 1 วัน · วันละ 6 ชม.) ปกติ 60,000 บ. ช่วงโปรฯ 39,000 บ./เดือน',
    bonusLabel: 'คุยครั้งแรก 20 นาทีฟรี · โปรฯ 39,000 บ./เดือน (จากปกติ 60,000 บ.)',
    buttonLabel: 'นัดคิวคุยฟรี 20 นาที →',
    url: 'https://onepersonceo.com/go/consult',
    variant: 'dark',
  },
];

function escapeAttr(val: string): string {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildExecutiveCtaHtml({
  eyebrow,
  title,
  description,
  bonusLabel,
  buttonLabel,
  url,
  qrDataUrl,
  variant = 'dark',
}: {
  eyebrow: string;
  title: string;
  description: string;
  bonusLabel?: string;
  buttonLabel: string;
  url: string;
  qrDataUrl?: string;
  variant?: 'dark' | 'light';
}): string {
  const boxClass =
    variant === 'light' ? 'executive-cta-box executive-cta-book' : 'executive-cta-box';
  const safeUrl = escapeAttr(url.trim() || 'https://onepersonceo.com');
  const displayUrl = safeUrl.replace(/^https?:\/\//i, '');

  const bonusHtml = bonusLabel?.trim()
    ? `<span class="cta-bonus">${escapeAttr(bonusLabel.trim())}</span>`
    : '';

  const qrHtml = qrDataUrl
    ? `<div class="cta-qr-wrap"><img src="${qrDataUrl}" alt="QR Code" class="cta-qr-img" /><div class="cta-qr-cap">สแกนเปิดเว็บ</div></div>`
    : '';

  // Single clean outer <div> with zero leading indentation so sanitize.ts & CommonMark parse HTML accurately
  return `<div class="${boxClass}"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">${escapeAttr(eyebrow)}</span><h4 class="cta-title">${escapeAttr(title)}</h4><p>${escapeAttr(description)}</p>${bonusHtml}<div><a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="cta-btn">${escapeAttr(buttonLabel)}</a><a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="cta-url-hint">${displayUrl}</a></div></div>${qrHtml}</div></div>`;
}
