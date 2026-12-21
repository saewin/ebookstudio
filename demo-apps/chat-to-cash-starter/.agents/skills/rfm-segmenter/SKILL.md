---
name: rfm-segmenter
description: Use when importing order CSVs, scoring RFM (1-5), mapping Hot/Warm/Cold temperatures, or assigning RSV repurchase cycle buckets for ethical follow-up planning.
---

# SKILL: RFM, Hot/Warm/Cold & RSV Segmenter

## Objective
แปลงไฟล์ CSV รายการสั่งซื้อให้เป็นกลุ่มลูกค้าที่นำไปลงมือทัก/ดูแลต่อได้จริง โดย **ห้ามใช้ข้อมูลส่วนตัวจริง (PII)** ในเอกสารเผยแพร่ และต้องสรุปมูลค่ากำไรเป็น **บาทจริง**

## Input Schema (3 คอลัมน์บังคับ + 1 คอลัมน์ทางเลือก)
- `customer_id`: รหัสลูกค้า (เช่น `C001`) — ใช้แทนชื่อจริง/เบอร์โทร
- `order_date`: วันที่สั่งซื้อ (`YYYY-MM-DD`)
- `order_amount`: ยอดเงินสุทธิต่อออเดอร์ (บาท)
- `last_chat_hours`: ชั่วโมงนับจากข้อความล่าสุดของลูกค้า (ทางเลือก สำหรับจัด Hot/Warm/Cold และตรวจหน้าต่าง 24 ชม.)
- `repurchase_cycle_days`: รอบซื้อซ้ำเฉลี่ย (ค่าเริ่มต้น `30` วัน)

## Canonical RFM Formula (อ้างอิงมาตรฐานโปรเจกต์ OnePersonCEO)
1. กำหนด `reference_date = max(order_date) + 1 วัน`
2. รวมข้อมูลต่อ `customer_id`:
   - `Recency (R)` = จำนวนวันจากออเดอร์ล่าสุดถึง `reference_date` (ยิ่งน้อยยิ่งดี)
   - `Frequency (F)` = จำนวนออเดอร์ทั้งหมด (ยิ่งมากยิ่งดี)
   - `Monetary (M)` = ยอดซื้อสะสมรวม (ยิ่งมากยิ่งดี)
3. จัด Percentile Rank (`0.0–1.0`):
   - `R`: เรียงจากน้อยไปมาก (วันที่ล่าสุดได้คะแนนสูง)
   - `F` และ `M`: เรียงจากน้อยไปมาก
   - แปลงเป็นคะแนน `1–5`: `>= 0.80 -> 5`, `>= 0.60 -> 4`, `>= 0.40 -> 3`, `>= 0.20 -> 2`, ต่ำกว่า -> `1`
4. จัดกลุ่มด้วย `avgFM = (F_Score + M_Score) / 2`:
   - `Champions`: `R >= 5` และ `avgFM >= 4.5`
   - `Loyal`: `R >= 3` และ `avgFM >= 4.0`
   - `New`: `R >= 4` และ `avgFM <= 2.0`
   - `At Risk`: `R <= 2` และ `avgFM >= 4.0`
   - `Lost/Hibernating`: `R <= 2` และ `avgFM <= 2.0`
   - กรณีอื่นๆ: `Potential Loyalist`

## Practical Heuristics (เกณฑ์หน้างาน — ปรับตามสินค้าจริงได้)
- **Hot / Warm / Cold (อุณหภูมิแชท):**
  - `Hot`: ทักมาใน `0–24 ชม.` (อยู่ในหน้าต่างส่งตรงได้)
  - `Warm`: ทักมา `25–168 ชม.` (`1–7 วัน`) — ใช้คนจริง `HUMAN_AGENT` เฉพาะเคสซัพพอร์ต หรือรอเปิดหน้าต่างใหม่
  - `Cold`: เกิน `168 ชม.` (`> 7 วัน`) — ห้ามยิงลิงก์ขาย ใช้แคมเปญ Link-Free Value Drop หรือ Marketing Messages API ที่ลูกค้า opt-in แล้วเท่านั้น
- **RSV (Repurchase Cycle Bucket):**
  - `Due Now`: ใกล้หรือถึงรอบซื้อซ้ำ (`recency >= cycle - 3` และ `recency <= cycle + 7`)
  - `Upcoming`: อีก `4–10 วัน` จะถึงรอบซื้อซ้ำ (`recency >= cycle - 10` และ `recency < cycle - 3`)
  - `Overdue`: เลยรอบซื้อซ้ำเกิน `7 วัน` (`recency > cycle + 7`)
  - `Too Early`: เพิ่งซื้อไป ยังไม่ถึงรอบดูแลซ้ำ

## Guardrails
- สรุปทุกกลุ่มด้วย **จำนวนคน + ยอดสะสม (บาท) + แนวทางทักที่ปลอดภัยต่อนโยบาย Meta**
- ห้ามแนะนำให้ลดราคาหนักจนกำไรสุทธิต่อชิ้นติดลบ ให้เสนอของขวัญ/โบนัสต้นทุนต่ำหรือการทักให้คุณค่าแทน
