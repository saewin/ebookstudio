# ชุดคำสั่งภาษาไทยจริง (3 Prompts) — สร้าง OnePersonCEO Mini Profit & Idea Desk ใน 15 นาที

> คัดลอกคำสั่งด้านล่างไปวางใน Google Antigravity ตามลำดับโหมด (`Planning Mode` → `Agent Mode` → `Inline Command ⌘+I / Ctrl+I`) โดยไม่ต้องเขียนโค้ดเอง

---

## Prompt 1 — Planning Mode (วางแผนและสร้าง `AGENTS.md`)

**โหมดที่ใช้:** `Planning Mode` · **จังหวะในคลิป:** `05:30–07:00`

```text
ช่วยวางแผนและสร้างไฟล์ AGENTS.md สำหรับเว็บแอปภาษาไทยแบบ Zero-Dependency ชื่อ “OnePersonCEO Mini Profit & Idea Desk” (มีเพียง 3 ไฟล์หลักคือ index.html, styles.css, app.js ที่ดับเบิลคลิกเปิดจาก file:// ได้ทันทีโดยไม่ต้องลง Node.js)

กำหนดกติกาใน AGENTS.md ให้ชัดเจน:
1. แบรนด์: ใช้ชื่อ “เสวิญ (Saewin · OnePersonCEO)” และบริบทผู้สอน “อาจารย์โอ๋” ห้ามใส่ชื่อจริงผู้ก่อตั้ง และห้ามระบุว่าจบสายไอทีหรือเขียนโค้ดเอง
2. คำกลาง: หากพูดถึงค่าธรรมเนียมแพลตฟอร์ม ให้ใช้คำว่า “แพลตฟอร์มตลาดกลาง (Marketplace)” และใช้คำว่า “ทีม Digital Marketing” สำหรับทีมยิงแอด
3. สูตรธุรกิจ Unit-First & Daily-Ops (ค่ามาตรฐาน):
   - ราคาขาย 399 บ. = ต้นทุนสินค้า+ส่ง 140 บ. + Fixed Cost 40 บ. + เพดานค่าแอด 120 บ. + กำไรสุทธิเป้าหมาย 99 บ.
   - กำไรขั้นต้น/ชิ้น = 219 บ. | Break-even ROAS = 1.82x | Target ROAS = 3.33x
   - เป้าต่อวัน: งบยิงแอด 3,600 บ./วัน | ขายลูกค้าใหม่จากแอด 30 ชิ้น + ลูกค้าเก่าซื้อซ้ำฟรี 10 ชิ้น
   - Paid POAS = 1.83x (6,570 / 3,600) | Blended POAS = 2.43x (8,760 / 3,600)
   - กำไรสุทธิจริง = 5,160 บ./วัน (154,800 บ./เดือน)
4. กฎ Red Alert: เตือนสีแดงทันทีเมื่อ Paid ROAS < Break-even ROAS หรือ Paid POAS < 1.00x พร้อมชี้ “กำไรลวงตา (Masked Ad Loss)” ถ้ายอดรวมยังเป็นบวกเพราะลูกค้าเก่าซื้อซ้ำฟรีช่วยพยุง

วางแผนเสร็จแล้วขอให้ผมตรวจแผนก่อนสร้างไฟล์ AGENTS.md
```

---

## Prompt 2 — Agent Mode (สร้างแอป 3 ไฟล์พร้อมใช้งานจริง)

**โหมดที่ใช้:** `Agent Mode` · **จังหวะในคลิป:** `07:00–09:00`

```text
อ้างอิงกติกาทั้งหมดจาก @AGENTS.md ให้ลงมือสร้าง 3 ไฟล์คือ index.html, styles.css และ app.js ด้วย Relative Path (./styles.css และ ./app.js) สไตล์ Light-First Studio สะอาดตา อ่านง่าย

แบ่งหน้าจอเป็น 2 แผงหลัก:
- ฝั่งซ้าย: “P.A.R.A. Quick Idea Pad” ให้จดไอเดีย คัดแยกเข้า 4 หมวด (Projects, Areas, Resources, Archives) ย้ายหมวด ลบ หรือล้างรายการได้ และบันทึกลง localStorage อัตโนมัติ
- ฝั่งขวา: “Unit-First Profit Calculator” คำนวณแบบเรียลไทม์ครบทั้งผ่าบาทต่อชิ้น (399 = 140 + 40 + 120 + 99) และเป้าต่อวัน (งบยิงแอด/วัน, ลูกค้าใหม่จากแอด, ลูกค้าเก่าซื้อซ้ำฟรี, Paid POAS, Blended POAS, กำไรสุทธิ/วัน และ/เดือน)
- เพิ่มแถบแจ้งเตือน Red Alert สีแดงสดแบบ aria-live="polite" เมื่อ Paid ROAS < Break-even ROAS หรือ Paid POAS < 1.00x และปุ่ม “Export Daily Brief (.md)” สำหรับดาวน์โหลดรายงานสรุปประจำวัน
- Export ฟังก์ชัน calculateUnitFirstMetrics ทั้งบน window และ module.exports อย่างปลอดภัย

สร้างเสร็จแล้วแสดง Visual Diff ให้ผมตรวจสอบก่อนกด Accept all
```

---

## Prompt 3 — Inline Command `⌘+I` / `Ctrl+I` (อัปเกรด 3 Presets + คัดลอกเข้า LINE)

**โหมดที่ใช้:** `Inline Command (⌘+I / Ctrl+I)` หรือ Agent Chat · **จังหวะในคลิป:** `10:15–11:30`

```text
อ้างอิง @index.html @app.js ช่วยอัปเกรดความสามารถหน้างานเพิ่ม 2 จุดโดยไม่พังสูตรเดิม:
1. เพิ่ม 3 ปุ่มจำลองสถานการณ์ (Presets) และรองรับ Query Parameter (?preset=standard|red-alert|repeat-boom):
   - มาตรฐาน (standard): งบ 3,600 บ./วัน, ใหม่ 30, ซ้ำฟรี 10 → กำไร 5,160 บ./วัน
   - วันแอดแพง · Red Alert (red-alert): งบ 3,600 บ./วัน, ใหม่ 14, ซ้ำฟรี 4 → Paid ROAS 1.55x < 1.82x, Paid POAS 0.85x < 1.00x และเตือนกำไรลวงตา (Masked Ad Loss)
   - ลูกค้าเก่าซื้อซ้ำปัง (repeat-boom): งบ 3,600 บ./วัน, ใหม่ 30, ซ้ำฟรี 20 → กำไร 7,350 บ./วัน (220,500 บ./เดือน)
2. เพิ่มปุ่ม “คัดลอกสรุปส่ง LINE / Chat” ที่จัดรูปข้อความภาษาไทยแบบผ่าบาทต่อชิ้น + เป้าต่อวันครบคู่ พร้อมแจ้งสถานะหลังคัดลอกสำเร็จ
```
