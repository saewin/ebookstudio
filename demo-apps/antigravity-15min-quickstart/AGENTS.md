# AGENTS.md — OnePersonCEO Mini Profit & Idea Desk

> รัฐธรรมนูญประจำโปรเจกต์ตามมาตรฐานเปิด (AAIF) สำหรับเว็บแอปตัวอย่าง **“OnePersonCEO Mini Profit & Idea Desk”** — ออกแบบเพื่อให้เจ้าของธุรกิจและผู้เริ่มต้นสร้างระบบช่วยตัดสินใจทางธุรกิจที่เปิดใช้งานได้จริงใน 15 นาทีด้วย Google Antigravity

---

## 1. Identity & Brand Context (ตัวตนและขอบเขตแบรนด์)

- **ชื่อแอป:** OnePersonCEO Mini Profit & Idea Desk
- **แบรนด์และผู้สอน:**
  - นามปากกาและแบรนด์หลัก: **เสวิญ (`Saewin · OnePersonCEO`)**
  - บริบทการสอนและเวิร์กช็อป: **อาจารย์โอ๋**
  - ประวัติจริง: ผู้ประกอบการและผู้บริหารธุรกิจมากว่า 25 ปี (ตั้งแต่ปี 2544) — **ห้าม**ระบุชื่อจริง-นามสกุลจริงของผู้ก่อตั้ง และ**ห้าม**เขียนว่าผู้เขียนจบสายไอที เคยเป็นโปรแกรมเมอร์ หรือเคยนั่งพิมพ์โค้ดเองทีละตัวอักษร
- **จุดมุ่งหมายของแอป:** รวม 2 เครื่องมือหน้างานประจำวันสำหรับเจ้าของธุรกิจคนเดียวไว้ในหน้าจอเดียว:
  1. **P.A.R.A. Quick Idea Pad** — จดและคัดแยกไอเดียลง 4 หมวด (`Projects · Areas · Resources · Archives`) เก็บไว้ใน `localStorage` บนเครื่อง
  2. **Unit-First Profit Calculator** — ผ่ากำไรต่อชิ้น + คำนวณเป้าต่อวัน (`Daily Action Numbers`) พร้อมสัญญาณเตือน **Red Alert** เมื่อค่าแอดเกินจุดคุ้มทุน

---

## 2. Workspace Map & Architecture (Zero-Dependency Standalone)

- **โครงสร้างไฟล์หลักของแอป (มีเพียง 3 ไฟล์ทำงาน):**
  - `index.html` — โครงสร้างหน้าเว็บภาษาไทย 2 แผง + Native `<dialog>` สำหรับคู่มือและพรีวิวรายงาน
  - `styles.css` — สไตล์ Light-First Studio (สีหลัก `#2563eb`, ตัวอักษร `#0f172a`, รองรับ `prefers-reduced-motion` และหน้าจอขนาดเล็ก/ฝัง `<iframe>`)
  - `app.js` — ตรรกะ P.A.R.A. (`localStorage`), สูตร `calculateUnitFirstMetrics`, 3 Presets (`standard`, `red-alert`, `repeat-boom`), การ Export `.md` และคัดลอกสรุปเข้า LINE/Chat
- **กติกา Zero-Dependency (บังคับ):**
  - **ห้าม**ใช้ Node.js bundler, React, Tailwind CDN, ES Modules (`import`/`export` ที่ติด CORS บน `file://`) หรือ Build Step ใดๆ
  - ลิงก์ `./styles.css` และ `./app.js` ด้วย Relative Path เท่านั้น เพื่อให้ดับเบิลคลิก `index.html` ผ่าน `file://` และเปิดผ่าน `<iframe>` ได้ทันที

---

## 3. Unit-First & Daily-Ops Business Formula Standard

ทุกการคำนวณใน `app.js` ต้องยึดหลัก **“ผ่าเป็นบาทต่อชิ้น + เป้าต่อวัน ให้เห็นภาพหน้างานทันที”**:

1. **ผ่าเงินในสินค้า 1 ชิ้น (Per-Unit Baht Breakdown):**
   - `grossProfitPerUnit = price - cogsShipping - fixedCost`
   - `targetNetProfitPerUnit = grossProfitPerUnit - adCap`
   - `breakEvenRoas = grossProfitPerUnit > 0 ? price / grossProfitPerUnit : 0`
   - `targetRoas = adCap > 0 ? price / adCap : 0`
2. **ตัวเลขหน้างานต่อวัน (Daily Action Numbers):**
   - `paidGrossProfit = paidUnits * grossProfitPerUnit`
   - `totalGrossProfit = (paidUnits + repeatUnits) * grossProfitPerUnit`
   - `paidPoas = dailyBudget > 0 ? paidGrossProfit / dailyBudget : 0` (วัดเฉพาะลูกค้าใหม่จากแอด: ต้อง `>= 1.00x`)
   - `blendedPoas = dailyBudget > 0 ? totalGrossProfit / dailyBudget : 0` (วัดภาพรวมเมื่อรวมลูกค้าเก่าซื้อซ้ำฟรี)
   - `actualPaidRoas = dailyBudget > 0 ? (paidUnits * price) / dailyBudget : 0`
   - `actualCpa = paidUnits > 0 ? dailyBudget / paidUnits : 0`
   - `dailyNetProfit = totalGrossProfit - dailyBudget`
   - `monthlyNetProfit = dailyNetProfit * 30`
3. **Benchmark มาตรฐานเริ่มต้น (`standard`):**
   - `price = 399`, `cogsShipping = 140`, `fixedCost = 40`, `adCap = 120`, `dailyBudget = 3600`, `paidUnits = 30`, `repeatUnits = 10`
   - ผลลัพธ์มาตรฐาน: `grossProfitPerUnit = 219`, `targetNetProfitPerUnit = 99`, `breakEvenRoas = 1.82`, `targetRoas = 3.33`, `paidGrossProfit = 6570`, `totalGrossProfit = 8760`, `paidPoas = 1.83`, `blendedPoas = 2.43`, `actualPaidRoas = 3.33`, `actualCpa = 120`, `dailyNetProfit = 5160`, `monthlyNetProfit = 154800`, `isRedAlert = false`
4. **กฎเตือนภัย Red Alert & กำไรลวงตา (`Masked Ad Loss`):**
   - `isRedAlert = dailyBudget > 0 && (grossProfitPerUnit <= 0 || actualPaidRoas < breakEvenRoas || paidPoas < 1)`
   - `isMaskedAdLoss = dailyBudget > 0 && paidGrossProfit < dailyBudget && dailyNetProfit > 0` (ยอดรวมดูเหมือนมีกำไรเพราะลูกค้าเก่าซื้อซ้ำฟรีช่วยพยุง แต่เฉพาะฝั่งแอดลูกค้าใหม่ขาดทุนจริง)

---

## 4. Workflow & Verification Gates

- ต้อง Export `calculateUnitFirstMetrics` ทั้งบน Browser (`window.calculateUnitFirstMetrics`) และ Node.js (`module.exports`) เพื่อทดสอบคำนวณอัตโนมัติได้
- ก่อนส่งมอบงานทุกครั้งต้องทดสอบ:
  1. รัน `node -e` เรียก `./app.js` ตรวจค่า Preset ทั้ง 3 ชุด (`standard`, `red-alert`, `repeat-boom`)
  2. เปิด `index.html` โดยตรงผ่าน `file://` ทดสอบจด/ย้ายหมวด/ลบไอเดียใน `P.A.R.A.` และรีเฟรชเพื่อยืนยัน `localStorage`
  3. ทดสอบ `?preset=red-alert` และกดปุ่ม `Export Daily Brief (.md)` + ปุ่มคัดลอกสรุปส่ง LINE/Chat

---

## 5. Guardrails (Do's & Don'ts)

- **Do:** แปลอัตราส่วน `ROAS` และ `POAS` เป็นจำนวนเงินบาทจริงต่อชิ้นและต่อวันกำกับไว้ข้างๆ เสมอ เพื่อให้เจ้าของธุรกิจสั่ง **ทีม Digital Marketing** ได้ทันที
- **Do:** ใช้คำกลาง **“แพลตฟอร์มตลาดกลาง (Marketplace)”** เสมอเมื่อกล่าวถึงร้านค้าตลาดกลางรวมๆ หรือบริบทค่าธรรมเนียม/ข้อเสีย
- **Don't:** ห้ามเก็บ API Key, Secret หรือข้อมูลส่วนตัวลงในโค้ดฝั่งหน้าบ้านเด็ดขาด
- **Don't:** ห้ามใช้ `innerHTML` แทรกข้อความที่ผู้ใช้พิมพ์ในช่องไอเดีย เพื่อป้องกัน XSS
