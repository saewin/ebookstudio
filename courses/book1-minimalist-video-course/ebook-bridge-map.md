# E-book Bridge Map — จุดแทรกการ์ดวิดีโอเสริม 18 ตอนใน Book 1 (*Minimalist Selfpreneur*)

> **หลักการ:** ใช้โครงสร้าง HTML `.executive-cta-box` มาตรฐานเดียวกับ `lib/onepersonCeoLinks.ts` (zero leading indentation เพื่อให้ CommonMark / `sanitize.ts` แปลงได้อย่างสมบูรณ์ทั้งบนเว็บ, EPUB และ InDesign)  
> **QR Code:** เมื่อนำไปแทรกจริงใน `lib/minimalistSelfpreneurBookSeed.ts` หรือ Chapter Editor สามารถสร้าง QR Data URL จาก `url` ของแต่ละตอน (`https://onepersonceo.com/go/b1-ep01` – `b1-ep18`) ใส่ใน `.cta-qr-wrap` ได้อัตโนมัติ

---

## ตารางจุดแทรกทั้ง 18 จุดใน Book 1 (`projectId: 5d8a4b21-7e3c-4f90-b128-9c6e2f4a2025`)

| ตอน | Chapter ID | ชื่อบทใน E-book | ตำแหน่งแทรกที่แม่นยำ (Exact Anchor) | Bridge URL | ไฟล์ Starter Kit ที่ลิงก์ |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **EP 0.1** | `ms-ch0-intro` | คำนำ: จุดเริ่มต้นของ Minimalist Selfpreneur | **ท้ายคำนำ** (หลังลายเซ็น `เสวิญ · เสรีภาพแห่งจิตวิญญาณ`) | `https://onepersonceo.com/go/b1-ep01` | `README.md` |
| **EP 1.1** | `ms-ch1-minimalist-ai` | บทที่ 1: Minimalist Selfpreneur ในยุค AIฯ | **ท้ายบทที่ 1** (ใต้ภาพ *3 เสาหลักของ Selfpreneur*) | `https://onepersonceo.com/go/b1-ep02` | `01-business-offer-blueprint.md` (ส่วนที่ 1) |
| **EP 2.1** | `ms-ch2-selfpreneur` | บทที่ 2: Selfpreneur ธุรกิจจัดการเดี่ยวฯ | หลังหัวข้อ `<h2>ข้อดีของธุรกิจจัดการเดี่ยว: ยืดหยุ่น อิสระ รวดเร็ว และเรียบง่ายสู่ความสำเร็จ</h2>` (ก่อน `<h2>กำหนดแนวคิดหลักฯ</h2>`) | `https://onepersonceo.com/go/b1-ep03` | `01-business-offer-blueprint.md` (ส่วนที่ 1–2) |
| **EP 2.2** | `ms-ch2-selfpreneur` | บทที่ 2: Selfpreneur ธุรกิจจัดการเดี่ยวฯ | **ท้ายบทที่ 2** (หลังตัวอย่างโซลูชัน *ธุรกิจจัดการเดี่ยว*) | `https://onepersonceo.com/go/b1-ep04` | `01-business-offer-blueprint.md` (ส่วนที่ 3–4) |
| **EP 3.1** | `ms-ch3-minimalist-space` | บทที่ 3: Minimalist เว้นที่ว่างไว้สำหรับสิ่งที่สำคัญฯ | หลังจบช่วง `<h3>วิธีการนำกฎ 80/20 ไปใช้ในธุรกิจจัดการเดี่ยวและส่วนตัว</h3>` (ก่อน `<h3>เน้นกำไรมากกว่ายอดขาย</h3>`) | `https://onepersonceo.com/go/b1-ep05` | `01-business-offer-blueprint.md` (ส่วนที่ 5) |
| **EP 3.2** | `ms-ch3-minimalist-space` | บทที่ 3: Minimalist เว้นที่ว่างไว้สำหรับสิ่งที่สำคัญฯ | **ท้ายบทที่ 3** (ใต้แผนภาพเน้นกำไรมากกว่ายอดขายและย่อหน้าปิดบท) | `https://onepersonceo.com/go/b1-ep06` | `t03-unit-profit-calculator.csv` |
| **EP 4.1** | `ms-ch4-digital-marketing` | บทที่ 4: แนวทาง Digital Marketing สำหรับ Selfpreneur | ท้ายหัวข้อ `<h2>Buyer Personas กลุ่มเป้าหมายของธุรกิจฯ</h2>` (ก่อน `<h2>Customer Journey vs Marketing Funnelฯ</h2>`) | `https://onepersonceo.com/go/b1-ep07` | `02-buying-message-geo-kit.md` (ส่วนที่ 1–2) |
| **EP 4.2** | `ms-ch4-digital-marketing` | บทที่ 4: แนวทาง Digital Marketing สำหรับ Selfpreneur | ท้ายหัวข้อ `<h2>Customer Journey vs Marketing Funnel เริ่มต้นเดินทางสู่ความยั่งยืน</h2>` (ก่อน `<h2>พิชิตโลกออนไลน์ด้วย Keywordฯ</h2>`) | `https://onepersonceo.com/go/b1-ep08` | `02-buying-message-geo-kit.md` (ส่วนที่ 3) |
| **EP 4.3** | `ms-ch4-digital-marketing` | บทที่ 4: แนวทาง Digital Marketing สำหรับ Selfpreneur | ท้ายหัวข้อ `<h2>พิชิตโลกออนไลน์ด้วย Keyword และคำค้นหายุค AI (SEO + GEO)</h2>` (ก่อน `<h3>การโฆษณาและคำโฆษณา</h3>`) | `https://onepersonceo.com/go/b1-ep09` | `02-buying-message-geo-kit.md` (ส่วนที่ 4) |
| **EP 4.4** | `ms-ch4-digital-marketing` | บทที่ 4: แนวทาง Digital Marketing สำหรับ Selfpreneur | ท้ายหัวข้อ `<h2>เฟรมเวิร์ค สำหรับเขียนคำโฆษณาแบบต่างๆ</h2>` (ก่อน `<h2>Content Marketing: มหากาพย์พิชิตใจลูกค้า</h2>`) | `https://onepersonceo.com/go/b1-ep10` | `02-buying-message-geo-kit.md` (ส่วนที่ 5) + `t04` |
| **EP 4.5** | `ms-ch4-digital-marketing` | บทที่ 4: แนวทาง Digital Marketing สำหรับ Selfpreneur | **ท้ายบทที่ 4** (หลังหัวข้อ `<h2>Content Marketing: มหากาพย์พิชิตใจลูกค้า</h2>`) | `https://onepersonceo.com/go/b1-ep11` | `t04-brand-story-8steps-prompt.md` |
| **EP 5.1** | `ms-ch5-ai-power` | บทที่ 5: พลังของ AI ในธุรกิจจัดการเดี่ยว | หลังหัวข้อ `<h3>เครื่องมือ AI สำหรับธุรกิจจัดการเดี่ยว (Selfpreneur)</h3>` (ก่อน `<h3>การสร้างสมองที่ 2 ที่ช่วยเราคิดงาน</h3>`) | `https://onepersonceo.com/go/b1-ep12` | `03-brand-context-para.md` (AI Checklist) |
| **EP 5.2** | `ms-ch5-ai-power` | บทที่ 5: พลังของ AI ในธุรกิจจัดการเดี่ยว | หลังหัวข้อ `<h3>เครื่องมือ AI ที่เหมาะสมสำหรับธุรกิจจัดการเดี่ยว</h3>` (ก่อน `<h2>การใช้ AI เพื่อวิเคราะห์ข้อมูลฯ</h2>`) | `https://onepersonceo.com/go/b1-ep13` | `03-brand-context-para.md` |
| **EP 5.3** | `ms-ch5-ai-power` | บทที่ 5: พลังของ AI ในธุรกิจจัดการเดี่ยว | **ท้ายบทที่ 5** (หลังหัวข้อ `<h3>วิเคราะห์ข้อมูล RFM Module ทำให้ธุรกิจยั่งยืนด้วย AI</h3>`) | `https://onepersonceo.com/go/b1-ep14` | `04-sample-rfm-orders.csv` |
| **EP 6.1** | `ms-ch6-ai-leverage-system` | บทที่ 6: ระบบคานงัดธุรกิจคนเดียวในยุค AIฯ | หลังหัวข้อ `<h2>คานงัดสามชั้นที่ทำให้คนคนเดียวทำงานได้เท่าทีมใหญ่</h2>` (ก่อน `<h2>วางเกราะเงินสดและฐานลูกค้าฯ</h2>`) | `https://onepersonceo.com/go/b1-ep15` | `05-minimalist-sop-cashflow.md` (ส่วนที่ 1–2) |
| **EP 6.2** | `ms-ch6-ai-leverage-system` | บทที่ 6: ระบบคานงัดธุรกิจคนเดียวในยุค AIฯ | **ท้ายบทที่ 6** (หลังหัวข้อ `<h2>วางเกราะเงินสดและฐานลูกค้าของตัวเองให้ธุรกิจไม่สะดุด</h2>`) | `https://onepersonceo.com/go/b1-ep16` | `05-minimalist-sop-cashflow.md` (ส่วนที่ 3–4) |
| **EP 7.1** | `ms-ch7-real-life-execution` | บทที่ 7: เดินเกมธุรกิจคนเดียวตามจังหวะชีวิตจริง | หลังหัวข้อ `<h2>ระบบจังหวะรายสัปดาห์ที่ทำซ้ำได้ตลอดปี</h2>` (ก่อน `<h2>วงจรทดลองขนาดจิ๋วฯ</h2>`) | `https://onepersonceo.com/go/b1-ep17` | `06-real-life-action-card.md` (ส่วนที่ 1–2) |
| **EP 7.2** | `ms-ch7-real-life-execution` & `ms-ch6-conclusion` | บทที่ 7 & บทสรุป | **ท้ายบทที่ 7** (หลังหัวข้อ `<h2>ร้อยทั้งสามฟันเฟืองเข้าด้วยกันฯ</h2>` / ก่อนหรือคู่กล่องคลังเคส) และอ้างอิงซ้ำใน **บทสรุป** | `https://onepersonceo.com/go/b1-ep18` | `06-real-life-action-card.md` (ส่วนที่ 3) |

---

## ชุด HTML Card พร้อมวางครบทั้ง 18 ตอน (Copy-Paste Ready)

### 1) EP 0.1 — `ms-ch0-intro` (ท้ายคำนำ)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO · MODULE 0 (EP 0.1)</span><h4 class="cta-title">ดูวิดีโอปฐมนิเทศ 5 นาที: วิธีใช้ E-book คู่ Starter Kit &amp; เป้าหมาย “ตัวเบา กระเป๋าตังค์หนัก”</h4><p>สรุปแผนที่ทั้ง 7 โมดูล (18 ตอน) วิธีอ่านหนังสือเล่มนี้ควบคู่วิดีโอให้ได้ผลลัพธ์จริงใน 10 นาทีต่อบท พร้อมดาวน์โหลดชุด Starter Kit ครบ 9 ไฟล์ โดย เสวิญ</p><span class="cta-bonus">ความยาว 5 นาที · เปิดดูคู่กับไฟล์ README.md</span><div><a href="https://onepersonceo.com/go/b1-ep01" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู EP 0.1 + รับ Starter Kit →</a><a href="https://onepersonceo.com/go/b1-ep01" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep01</a></div></div></div></div>
```

### 2) EP 1.1 — `ms-ch1-minimalist-ai` (ท้ายบทที่ 1)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO · MODULE 0 (EP 1.1)</span><h4 class="cta-title">ดูคลิป Motion &amp; 2D Split-Screen: ออกจาก “บริษัทที่คุมขัง” สู่ 3 เสาหลัก Minimalist Selfpreneur</h4><p>ถอดรหัส 5 ตัวการความเครียดยุคดิจิทัลเป็นภาพเปรียบเทียบชัด พร้อมทำแบบประเมิน 1 นาทีเช็กว่างานของคุณกำลัง “ตัวเบา” หรือ “ตัวหนัก”</p><span class="cta-bonus">ความยาว 8 นาที · คู่ไฟล์ 01-business-offer-blueprint.md (ส่วนที่ 1)</span><div><a href="https://onepersonceo.com/go/b1-ep02" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู EP 1.1 + แบบประเมิน 1 นาที →</a><a href="https://onepersonceo.com/go/b1-ep02" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep02</a></div></div></div></div>
```

### 3) EP 2.1 — `ms-ch2-selfpreneur` (หลังหัวข้อ *ข้อดีของธุรกิจจัดการเดี่ยว*)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO · MODULE 1 (EP 2.1)</span><h4 class="cta-title">ดูคลิปสรุปแผนภาพ: 5 ข้อได้เปรียบและพลัง Resilience ของบริษัทคนเดียว</h4><p>ย่อยภาพรวมส่วนต้นของบทที่ 2 ให้เห็นความต่างระหว่างโครงสร้างองค์กรใหญ่กับธุรกิจจัดการเดี่ยว พร้อมเช็กลิสต์สกัดจุดแข็งส่วนตัวที่ทำเงินได้</p><span class="cta-bonus">ความยาว 8 นาที · คู่ไฟล์ 01-business-offer-blueprint.md (ส่วนที่ 1–2)</span><div><a href="https://onepersonceo.com/go/b1-ep03" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู EP 2.1 →</a><a href="https://onepersonceo.com/go/b1-ep03" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep03</a></div></div></div></div>
```

### 4) EP 2.2 — `ms-ch2-selfpreneur` (ท้ายบทที่ 2)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO + LIVE DEMO · MODULE 1 (EP 2.2)</span><h4 class="cta-title">ดู Live Demo หน้าจอ AI: กำหนดแกนธุรกิจ (Core Theme) &amp; สูตรผสมสินค้า 4 มิติ</h4><p>ดูอาจารย์โอ๋สาธิตสดบน Gemini (ใช้ได้กับ AI ทุกค่าย) แตก 1 แกนปัญหาให้เป็นสินค้ากายภาพ ดิจิทัล บริการ และ Integrated Solutions แบบไม่สต็อกจม</p><span class="cta-bonus">ความยาว 10 นาที · คู่ใบงาน 01-business-offer-blueprint.md (ส่วนที่ 3–4)</span><div><a href="https://onepersonceo.com/go/b1-ep04" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู Demo EP 2.2 →</a><a href="https://onepersonceo.com/go/b1-ep04" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep04</a></div></div></div></div>
```

### 5) EP 3.1 — `ms-ch3-minimalist-space` (หลังหัวข้อ *วิธีการนำกฎ 80/20 ไปใช้*)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO · MODULE 2 (EP 3.1)</span><h4 class="cta-title">ดูคลิป Motion 80/20: ตัด 80% ที่กินแรง เหลือ 20% ที่ทำเงิน</h4><p>ถอดบทเรียนเคสสมชายเป็นตาราง Audit เวลาและช่องทางทำเงิน พร้อมวิธีชี้เป้า 1–2 งานที่ควรหยุดทำทันทีโดยไม่กระทบรายได้หลัก</p><span class="cta-bonus">ความยาว 8 นาที · คู่ใบงาน 01-business-offer-blueprint.md (ส่วนที่ 5)</span><div><a href="https://onepersonceo.com/go/b1-ep05" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู EP 3.1 →</a><a href="https://onepersonceo.com/go/b1-ep05" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep05</a></div></div></div></div>
```

### 6) EP 3.2 — `ms-ch3-minimalist-space` (ท้ายบทที่ 3)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO + SPREADSHEET DEMO · MODULE 2 (EP 3.2)</span><h4 class="cta-title">ดู Live Demo ผ่าตัวเลขต่อชิ้น: เน้น “กำไรสุทธิ” ไม่ใช่ “ยอดขาย”</h4><p>เปิดตาราง t03-unit-profit-calculator.csv ผ่าเงินทุกบาทในสินค้า 1 ชิ้น เทียบ Scenario A (390 บ.) vs B (690 บ.) แปลง ROAS/POAS เป็นบาทต่อชิ้น และเป้าต่อวัน</p><span class="cta-bonus">ความยาว 9 นาที · คู่ไฟล์ t03-unit-profit-calculator.csv</span><div><a href="https://onepersonceo.com/go/b1-ep06" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู Demo EP 3.2 + โหลดตาราง CSV →</a><a href="https://onepersonceo.com/go/b1-ep06" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep06</a></div></div></div></div>
```

### 7) EP 4.1 — `ms-ch4-digital-marketing` (ท้ายหัวข้อ *Buyer Personas & Brand Archetype*)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO + LIVE DEMO · MODULE 3 (EP 4.1)</span><h4 class="cta-title">ดู Live Demo Gemini: ปั้น Buyer Persona “ยาแก้ปวด” แล้วแปลงเป็น Brand Archetype 12 แบบ</h4><p>เลิกเดากลุ่มเป้าหมายแบบกว้างๆ — ดูสาธิตวิธีแยกยาแก้ปวดออกจากวิตามิน และให้ AI จับคู่ 1 ใน 12 Brand Archetypes เพื่อล็อกน้ำเสียงแบรนด์ให้คม</p><span class="cta-bonus">ความยาว 10 นาที · คู่ใบงาน 02-buying-message-geo-kit.md (ส่วนที่ 1–2)</span><div><a href="https://onepersonceo.com/go/b1-ep07" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู Demo EP 4.1 →</a><a href="https://onepersonceo.com/go/b1-ep07" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep07</a></div></div></div></div>
```

### 8) EP 4.2 — `ms-ch4-digital-marketing` (ท้ายหัวข้อ *Customer Journey vs Marketing Funnel*)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO · MODULE 3 (EP 4.2)</span><h4 class="cta-title">ดูคลิปแผนภาพเคลื่อนไหว: เชื่อม Customer Journey × Marketing Funnel 6 ขั้น (+ Brandformance)</h4><p>เห็นภาพชัดใน 9 นาทีว่ามุมมองลูกค้า (Journey) เชื่อมกับระบบปิดขายของเจ้าของร้าน (Funnel) และกลยุทธ์ Brandformance ได้อย่างไรตั้งแต่วันแรก</p><span class="cta-bonus">ความยาว 9 นาที · คู่ใบงาน 02-buying-message-geo-kit.md (ส่วนที่ 3)</span><div><a href="https://onepersonceo.com/go/b1-ep08" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู EP 4.2 →</a><a href="https://onepersonceo.com/go/b1-ep08" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep08</a></div></div></div></div>
```

### 9) EP 4.3 — `ms-ch4-digital-marketing` (ท้ายหัวข้อ *พิชิตโลกออนไลน์ด้วย Keyword*)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO + LIVE DEMO · MODULE 3 (EP 4.3)</span><h4 class="cta-title">ดู Live Demo Gemini: พิชิตคำค้นหายุค AI (Information vs Buying Keyword · SEO + GEO)</h4><p>ไม่ต้องเสียเวลาไล่หาคำทีละร้อยคำ — ดู Demo ใช้ AI แกะชุด 3 Info + 3 Buying Keywords และจัดโครงบทความให้ติดทั้ง Google Search และ AI Search</p><span class="cta-bonus">ความยาว 10 นาที · คู่ใบงาน 02-buying-message-geo-kit.md (ส่วนที่ 4)</span><div><a href="https://onepersonceo.com/go/b1-ep09" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู Demo EP 4.3 →</a><a href="https://onepersonceo.com/go/b1-ep09" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep09</a></div></div></div></div>
```

### 10) EP 4.4 — `ms-ch4-digital-marketing` (ท้ายหัวข้อ *เฟรมเวิร์คสำหรับเขียนคำโฆษณาแบบต่างๆ*)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO + LIVE DEMO · MODULE 3 (EP 4.4)</span><h4 class="cta-title">ดู Live Demo Gemini: เขียนคำโฆษณาหยุดนิ้วด้วย 5 เฟรมเวิร์ค (PGC · AIDA · PAS · 4Cs · FAB)</h4><p>หยิบสินค้าจริง 1 ชิ้นมารันเทียบทั้ง 5 สูตรพร้อมกรอบ Buying Message 4 ส่วน แล้วดูวิธีเกลาภาษา AI แบบ Human-in-the-Loop ให้ฟังดูเป็นคนจริง</p><span class="cta-bonus">ความยาว 10 นาที · คู่ใบงาน 02-buying-message-geo-kit.md (ส่วนที่ 5)</span><div><a href="https://onepersonceo.com/go/b1-ep10" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู Demo EP 4.4 →</a><a href="https://onepersonceo.com/go/b1-ep10" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep10</a></div></div></div></div>
```

### 11) EP 4.5 — `ms-ch4-digital-marketing` (ท้ายบทที่ 4)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO + LIVE DEMO · MODULE 3 (EP 4.5)</span><h4 class="cta-title">ดู Live Demo Gemini: Content Marketing &amp; โครงเรื่องเล่าแบรนด์ 8 ขั้นตอน (Storytelling)</h4><p>เปลี่ยนตำแหน่งลูกค้าให้เป็นพระเอกและแบรนด์เป็นผู้ชี้ทาง พร้อมใช้ AI ร่างเรื่องเล่า 8 ขั้น + Storytelling 7P และจัดลง Content-to-Funnel Matrix</p><span class="cta-bonus">ความยาว 10 นาที · คู่ไฟล์ t04-brand-story-8steps-prompt.md</span><div><a href="https://onepersonceo.com/go/b1-ep11" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู Demo EP 4.5 →</a><a href="https://onepersonceo.com/go/b1-ep11" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep11</a></div></div></div></div>
```

### 12) EP 5.1 — `ms-ch5-ai-power` (หลังหัวข้อ *เครื่องมือ AI สำหรับธุรกิจจัดการเดี่ยว*)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO · MODULE 4 (EP 5.1)</span><h4 class="cta-title">ดูคลิปแผนที่ AI: 5 ระดับความฉลาด AI (Level 1–5) &amp; วิธีวางบทบาท AI ในธุรกิจคนเดียว</h4><p>แยกให้ขาดว่าผู้ประกอบการคนเดียวควรใช้ AI ระดับไหนวันนี้ พร้อม 3 กฎสั่ง Prompt แบบ AI-Agnostic ไม่ให้ AI ตอบกลางๆ เหมือนคนอื่น</p><span class="cta-bonus">ความยาว 7 นาที · คู่ไฟล์ 03-brand-context-para.md</span><div><a href="https://onepersonceo.com/go/b1-ep12" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู EP 5.1 →</a><a href="https://onepersonceo.com/go/b1-ep12" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep12</a></div></div></div></div>
```

### 13) EP 5.2 — `ms-ch5-ai-power` (หลังหัวข้อ *เครื่องมือ AI ที่เหมาะสมสำหรับสมองที่สอง*)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO + LIVE DEMO · MODULE 4 (EP 5.2)</span><h4 class="cta-title">ดู Live Demo หน้าจอจริง: สร้าง “สมองที่ 2” ด้วย P.A.R.A. + Brand Context 1 หน้า</h4><p>สาธิตจัดโฟลเดอร์ P.A.R.A. และเทียบคำตอบ Gemini แบบสดๆ ระหว่าง “ก่อนมี Brand Context” กับ “หลังแนบไฟล์ 03-brand-context-para.md”</p><span class="cta-bonus">ความยาว 10 นาที · คู่ไฟล์ 03-brand-context-para.md</span><div><a href="https://onepersonceo.com/go/b1-ep13" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู Demo EP 5.2 →</a><a href="https://onepersonceo.com/go/b1-ep13" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep13</a></div></div></div></div>
```

### 14) EP 5.3 — `ms-ch5-ai-power` (ท้ายบทที่ 5)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO + LIVE CSV DEMO · MODULE 4 (EP 5.3)</span><h4 class="cta-title">ดู Live Demo Gemini + CSV: วิเคราะห์ลูกค้า eRFM 12 กลุ่ม + LTV vs COCA ใน 5 นาที</h4><p>ไม่ต้องมานั่งผูกสูตร Excel ทีละช่อง! ดูวิธีโยนไฟล์ 04-sample-rfm-orders.csv ให้ AI แบ่ง 12 กลุ่มลูกค้า คำนวณ LTV 1,337 บ. vs COCA 360 บ. และร่างข้อความดึงซื้อซ้ำทันที</p><span class="cta-bonus">ความยาว 11 นาที · คู่ไฟล์ 04-sample-rfm-orders.csv</span><div><a href="https://onepersonceo.com/go/b1-ep14" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู Demo EP 5.3 + โหลด CSV →</a><a href="https://onepersonceo.com/go/b1-ep14" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep14</a></div></div></div></div>
```

### 15) EP 6.1 — `ms-ch6-ai-leverage-system` (หลังหัวข้อ *คานงัดสามชั้นที่ทำให้คนคนเดียวทำงานได้เท่าทีมใหญ่*)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO + LIVE DEMO · MODULE 5 (EP 6.1)</span><h4 class="cta-title">ดู Live Demo รัน SOP 1 หน้า: ปลดแอก “AI Overwhelm” ด้วยสูตร 3 ตะกร้า (52→21 ชม.)</h4><p>ผ่าเคสลดเวลาทำงานสัปดาห์ละ 31 ชม. ด้วย Eliminate → Automate → Own และดู Demo รัน Minimalist SOP 1 หน้าเปลี่ยนแชตลูกค้าเป็นคอนเทนต์และคลัง FAQ</p><span class="cta-bonus">ความยาว 10 นาที · คู่ใบงาน 05-minimalist-sop-cashflow.md (ส่วนที่ 1–2)</span><div><a href="https://onepersonceo.com/go/b1-ep15" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู Demo EP 6.1 →</a><a href="https://onepersonceo.com/go/b1-ep15" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep15</a></div></div></div></div>
```

### 16) EP 6.2 — `ms-ch6-ai-leverage-system` (ท้ายบทที่ 6)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO + CASHFLOW DEMO · MODULE 5 (EP 6.2)</span><h4 class="cta-title">ดู Demo เกราะเงินสด 4 กอง (ผ่าบาทต่อชิ้น) &amp; ย้ายลูกค้าเข้า Owned Audience</h4><p>สาธิตแบ่งเงินทุกวันที่ 1 และ 16 แปลงเป็นบาทต่อชิ้น + เป้าต่อวัน และวางสะพาน 3 จังหวะเก็บ First-Party Data ลดความเสี่ยงจากการฝากชีวิตไว้บนพื้นที่เช่า</p><span class="cta-bonus">ความยาว 8 นาที · คู่ใบงาน 05-minimalist-sop-cashflow.md (ส่วนที่ 3–4)</span><div><a href="https://onepersonceo.com/go/b1-ep16" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู Demo EP 6.2 →</a><a href="https://onepersonceo.com/go/b1-ep16" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep16</a></div></div></div></div>
```

### 17) EP 7.1 — `ms-ch7-real-life-execution` (หลังหัวข้อ *ระบบจังหวะรายสัปดาห์ที่ทำซ้ำได้ตลอดปี*)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO · MODULE 6 (EP 7.1)</span><h4 class="cta-title">ดูคลิปแผนภาพ 2 สูตรเวลา: บันได 3 หมุดหมาย + จังหวะรายสัปดาห์ (8 ชม. / 21 ชม.)</h4><p>เหตุผลที่แผน 30 วันแบบตายตัวมักพังตั้งแต่วันที่ 6 และวิธีจัดตารางงานประจำสัปดาห์ 5 บล็อกที่เดินต่อได้ตลอดปีพร้อมวันพักเต็มวัน</p><span class="cta-bonus">ความยาว 9 นาที · คู่ใบงาน 06-real-life-action-card.md (ส่วนที่ 1–2)</span><div><a href="https://onepersonceo.com/go/b1-ep17" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู EP 7.1 →</a><a href="https://onepersonceo.com/go/b1-ep17" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep17</a></div></div></div></div>
```

### 18) EP 7.2 — `ms-ch7-real-life-execution` / `ms-ch6-conclusion` (ท้ายบทที่ 7 และบทสรุป)
```html
<div class="executive-cta-box"><div class="cta-flex"><div class="cta-copy"><span class="cta-eyebrow">COMPANION VIDEO + LIVE DEMO · MODULE 6 (EP 7.2)</span><h4 class="cta-title">ดู Live Demo กรอก Action Card: วงจรทดลองจิ๋วใน 1 สุดสัปดาห์ (Keep · Tweak · Kill) &amp; เส้นทางไตรภาค</h4><p>ออกแบบการทดลองแรก (≤ 4 ชม. · งบ ≤ 1,000 บ.) ลงมือทำได้ในสุดสัปดาห์นี้ทันที พร้อมบทส่งท้ายจาก เสวิญ และแผนที่ต่อยอดสู่เล่ม 2 และเล่ม 3</p><span class="cta-bonus">ความยาว 8 นาที · คู่ใบงาน 06-real-life-action-card.md (ส่วนที่ 3)</span><div><a href="https://onepersonceo.com/go/b1-ep18" target="_blank" rel="noopener noreferrer" class="cta-btn">เปิดดู Demo EP 7.2 + ปิดคอร์ส →</a><a href="https://onepersonceo.com/go/b1-ep18" target="_blank" rel="noopener noreferrer" class="cta-url-hint">onepersonceo.com/go/b1-ep18</a></div></div></div></div>
```
