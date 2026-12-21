---
name: messenger-safety-guard
description: Use when checking outbound Messenger replies, re-engagement drafts, Message Tags, links, 24-hour windows, and Error 368 Circuit Breaker rules before sending anything live.
---

# SKILL: Messenger Safety & Anti-Block Guard (2026 Policy)

## Objective
เป็น **ด่านตรวจความปลอดภัยก่อนส่งข้อความทุกครั้ง** เพื่อลดความเสี่ยงเพจโดนจำกัด การส่งผิดนโยบาย Meta และ Error 368

## Mandatory Checks (เรียงลำดับก่อนส่ง)
1. **Error 368 Circuit Breaker:**
   - ถ้าสถานะระบบมี `error.code === 368` (*Temporarily blocked for policies violations*) → **BLOCK ทั้งระบบทันที (HARD-STOP)**
   - **ห้าม**ตั้ง auto-retry loop เพราะจะขยายเวลาถูกบล็อก
   - แนวทางแก้: ตรวจ Meta Business Suite → Page Quality, รอหมดเวลาแบน, ทดสอบส่งแบบ Manual 1 ข้อความก่อนเปิดระบบอีกครั้ง
2. **24-Hour Standard Messaging Window:**
   - `hoursSinceLastUserMsg <= 24`: **PASS** (ส่งข้อความขาย/ติดตามภายในหน้าต่างปกติได้)
   - `24 < hoursSinceLastUserMsg <= 168`: **RESTRICTED** — อนุญาตเฉพาะ **`HUMAN_AGENT`** โดย **คนจริงตอบเคสซัพพอร์ตเท่านั้น** (ห้ามบอท ห้ามบรอดแคสต์ ห้ามโปรโมชัน)
   - `hoursSinceLastUserMsg > 168`: **BLOCK** สำหรับข้อความขายอัตโนมัติ (ต้องใช้ Utility Template ที่อนุมัติสำหรับธุรกรรม หรือ Marketing Messages API ที่ลูกค้า opt-in แล้ว)
3. **Deprecated Message Tags Check (บังคับใช้ตั้งแต่ 27 เม.ย. 2026):**
   - ห้ามใช้ Tag ต่อไปนี้เด็ดขาด (Meta ส่งกลับ **Error 100**):
     - `POST_PURCHASE_UPDATE`
     - `CONFIRMED_EVENT_UPDATE`
     - `ACCOUNT_UPDATE`
4. **Link & Spam Pattern Check:**
   - ในข้อความปลุกลูกค้าเก่า (Re-engagement) **ห้ามแนบลิงก์ขายหรือลิงก์ย่อ** (`http://`, `https://`, `bit.ly`, `tinyurl`, `goo.gl`, `t.co`)
   - ห้ามส่งข้อความเหมือนกัน 100% รัวๆ หาฐานลูกค้าจำนวนมาก — ต้องสลับสำนวนและจำกัดความถี่ (cooldown firewall)
5. **Operating Mode Check:**
   - `Study / Shadow`: แสดงผลเป็น `DRAFT ONLY` (ไม่ส่งออก)
   - `Hybrid 2-Min SLA`: ถ้าพบคำอ่อนไหว (ร้องเรียน, แพ้, คืนเงิน, โกง, ใบกำกับภาษี, คุยกับเจ้าของ, สลิปผิดปกติ) → `ESCALATE` เรียกคนจริงภายใน **2 นาที**
   - `Full AI`: ส่งอัตโนมัติได้เฉพาะเคสที่ผ่านด่าน 1–4 ครบและ `META_DRY_RUN=false`

## Output Format
ทุกครั้งที่ตรวจข้อความ ให้ตอบกลับ 3 ส่วนสั้นๆ:
- **สถานะ:** `PASS` / `ESCALATE (Hybrid 2-Min SLA)` / `DRAFT ONLY` / `BLOCK`
- **เหตุผล:** ระบุกฎที่ผ่านหรือไม่ผ่านอย่างตรงไปตรงมา
- **คำแนะนำแก้ไข:** ถ้าไม่ผ่าน ให้เสนอประโยคทดแทนที่ปลอดภัยและอ่านเป็นธรรมชาติทันที
