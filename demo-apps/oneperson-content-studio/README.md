# OnePerson Content Studio (Beginner Demo App)

โปรแกรมตัวอย่างประกอบหนังสือ **"คู่มือ Vibe Coding สร้างเครื่องมือผลิต Content ด้วย Antigravity"**

## วิธีเปิดใช้งานบนเครื่องภายใน 3 วินาที (รองรับทั้ง Mac และ Windows)

### วิธีที่ 1: ดับเบิลคลิกเปิดตรงทันที (ไม่ต้องเปิด Terminal)
1. เปิดโฟลเดอร์ `demo-apps/oneperson-content-studio` บนเครื่องของคุณ
2. คลิกขวาที่ไฟล์ `index.html` แล้วเลือก **Open with → Google Chrome** (หรือดับเบิลคลิกเปิดได้เลย)
3. ใช้งานสร้าง 3 พาดหัว แคปชัน Facebook และดาวน์โหลดภาพคำคม 4:5 (PNG) ได้ทันที 100%

### วิธีที่ 2: เปิดผ่าน Localhost ด้วย Terminal หรือสั่ง Antigravity เปิดให้
- **บนเครื่อง Mac:**
```bash
cd demo-apps/oneperson-content-studio && python3 -m http.server 8765
```
- **บนเครื่อง Windows:**
```powershell
cd demo-apps\oneperson-content-studio
py -m http.server 8765
```
จากนั้นเปิดเบราว์เซอร์ไปที่ `http://localhost:8765` (หรือพิมพ์สั่งในช่องแชท Antigravity ว่า *"ช่วยเปิดเว็บในโฟลเดอร์นี้ผ่าน Localhost ด้วยเครื่องมือที่มีในเครื่องให้หน่อย"*)
