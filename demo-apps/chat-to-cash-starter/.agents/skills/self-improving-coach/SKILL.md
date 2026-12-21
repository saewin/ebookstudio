---
name: self-improving-coach
description: Use weekly when reviewing exported Correction Log Markdown files to identify recurring AI reply mistakes, refine chat-closer-script rules, and decide when to graduate from Study to Hybrid 2-Min SLA or Full AI.
---

# SKILL: Weekly AI Self-Improving Coach

## Objective
เปลี่ยนความผิดพลาดของ AI ที่เจ้าของ/แอดมินแก้หน้างานจริงในแต่ละสัปดาห์ให้กลายเป็น **กฎถาวรที่คมขึ้นเรื่อยๆ** โดยไม่เขียนโค้ดใหม่และไม่เก็บข้อมูลส่วนตัวของลูกค้า

## Input
ไฟล์ `correction-log-YYYY-MM-DD.md` ที่ Export จากแท็บ **Sandbox / Mode Simulator** ใน Workbench

## Weekly Review Workflow (4 ขั้นตอน)
1. **Sanitize First:** ยืนยันและลบข้อมูลระบุตัวตนลูกค้าจริงทั้งหมด (ชื่อจริง, เบอร์โทร, ที่อยู่, เลขบัญชี) หากเผลอติดมา
2. **Cluster Failure Reasons:** จัดกลุ่มสาเหตุที่พบบ่อยที่สุด (`โทนแข็ง`, `ยาวเกินไป`, `ผิดนโยบาย`, `พลาดข้อมูลสินค้า`, `ยังไม่คลายข้อโต้แย้ง`, `ควรส่งให้คนจริง`) และนับจำนวนครั้ง
3. **Draft Concrete Rule Patches:** แปลงแต่ละปัญหาที่เกิดซ้ำ `>= 2 ครั้ง` ให้เป็นกฎสั้นๆ 1 ประโยคที่ทดสอบได้ เช่น:
   - *เดิม:* “อธิบายราคาอย่างละเอียด” → *ใหม่:* “เมื่อลูกค้าถามราคา ให้แจ้งยอดสุทธิ + บาทต่อวันไม่เกิน 2 บรรทัด แล้วปิดด้วยคำถามเลือกโอนหรือปลายทาง”
4. **Before vs After Validation:** นำเคสที่พลาดมาลองร่างคำตอบใหม่ตามกฎ และวางเทียบกับของเดิมเพื่อให้เจ้าของอนุมัติก่อนบันทึกเข้า `chat-closer-script/SKILL.md`

## Mode Graduation Criteria (เกณฑ์เลื่อนระดับโหมดการทำงาน)
- **Study / Shadow → Hybrid 2-Min SLA:**
  - มี Correction Log อย่างน้อย `20 เคส` จากแชทจริง
  - ไม่มีเคส `ผิดนโยบาย` (24 ชม. / ลิงก์ / Tag เก่า) ติดต่อกัน 7 วัน
  - เตรียมรายชื่อคำอ่อนไหวสำหรับ Escalate ครบแล้ว
- **Hybrid 2-Min SLA → Full AI (เฉพาะในหน้าต่าง 24 ชม.):**
  - อัตราที่แอดมินต้องแก้ข้อความลดลงเหลือต่ำและสม่ำเสมอ
  - เปิดระบบ Circuit Breaker (Error 368) และ Kill Switch ยืนยันยอดโอน (HITL) ทดสอบผ่านแล้ว
  - ยังคงตรวจ Correction Log สัปดาห์ละ 1 ครั้งอย่างต่อเนื่อง
