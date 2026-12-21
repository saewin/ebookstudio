# เริ่มต้นใช้งานใน 5 นาที — Chat-to-Cash Local Starter Kit

ยินดีต้อนรับสู่ชุดเครื่องมือประกอบหนังสือ **“เปลี่ยนแชทให้เป็นเงินสดและลูกค้าตลอดชีพ แบบอัตโนมัติ”** โดย **เสวิญ (OnePersonCEO)** และ **อาจารย์โอ๋**  
ชุดนี้ทำงานบนเครื่องของคุณแบบ **Local-First · ไม่ใช้ n8n · ไม่ต้องเขียนโค้ดเอง**

---

## ขั้นที่ 1: เปิดหน้าจอ Workbench (ไม่ต้องติดตั้งโปรแกรมเสริม)
- **ดับเบิลคลิกไฟล์ `index.html`** เปิดด้วย Chrome / Edge / Safari ได้ทันที
- กดปุ่ม **“โหลดข้อมูลจำลอง (25 ราย)”** เพื่อดูการทำงานของ **RFM (1–5) · Hot/Warm/Cold · RSV**

## ขั้นที่ 2: เปิดโฟลเดอร์นี้ใน Google Antigravity (หรือ AI Coding Tool ที่คุณใช้)
1. เปิดโปรแกรม → **Open Folder** → เลือกโฟลเดอร์ `chat-to-cash-starter`
2. ตั้งค่าสิทธิ์เริ่มต้นเป็น **`Request Review`** เพื่อความปลอดภัย
3. เปิดไฟล์ `PROMPTS.md` แล้วคัดลอก **Prompt 1** ไปวางให้ AI อ่าน `AGENTS.md` และ `.agents/skills/`

## ขั้นที่ 3: ทดลอง 3 โหมดและเกลา AI ก่อนต่อแชทจริง
เปิดแท็บ **Sandbox & Correction Log** ใน `index.html`:
- ทดลองเปลี่ยนโหมดระหว่าง **`Study / Shadow`**, **`Hybrid 2-Min SLA`**, และ **`Full AI`**
- ลองใส่เวลาทักล่าสุดเกิน `24 ชม.` หรือใส่ลิงก์ `bit.ly` เพื่อดูระบบ **BLOCK** อัตโนมัติ
- ลองกดจำลอง **Error 368 Circuit Breaker** เพื่อดูระบบ Hard-Stop
- ลองแก้คำตอบ AI ที่ยังไม่ถูกใจ → กดบันทึกเข้า **Correction Log** → กด **Export `.md`** ไปใช้กับ `Prompt 13` รายสัปดาห์

## ขั้นที่ 4 (เมื่อพร้อมต่อ API จริงเท่านั้น)
1. คัดลอก `.env.example` เป็น `.env.local`
2. ใส่ `GEMINI_API_KEY` (จาก `aistudio.google.com/apikey`) และคงค่า `META_DRY_RUN=true` ไว้ก่อน
3. เปิด Terminal แล้วรัน:
   ```bash
   node scripts/test-api-once.mjs
   ```
4. เห็นข้อความ `✅ HTTP 200 OK` แปลว่าคีย์พร้อมใช้งานแล้ว!

---
**กฎเหล็กความปลอดภัย:** ห้ามนำ API Key จริงไปวางใน `index.html` / `app.js` และห้ามอัปโหลด `.env.local` หรือไฟล์ลูกค้าจริงขึ้น GitHub เด็ดขาด
