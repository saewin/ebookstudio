/**
 * scripts/test-api-once.mjs
 * สคริปต์ทดสอบยิง Gemini API เพียง 1 ครั้ง เพื่อยืนยันว่า GEMINI_API_KEY ใน .env.local ทำงานจริง
 * วิธีรัน: node scripts/test-api-once.mjs
 * (ใช้ Node.js 18+ ที่มี fetch ในตัว ไม่ต้อง npm install)
 */
import fs from 'node:fs';
import path from 'node:path';

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) {
    console.error('❌ ยังไม่พบไฟล์ .env.local กรุณาคัดลอก .env.example เป็น .env.local แล้วกรอก GEMINI_API_KEY ก่อนครับ');
    process.exit(1);
  }
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

async function main() {
  loadEnvLocal();
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    console.error('❌ กรุณากรอก GEMINI_API_KEY จริงในไฟล์ .env.local ก่อนรันทดสอบครับ');
    process.exit(1);
  }

  console.log('ℹ️ META_DRY_RUN =', process.env.META_DRY_RUN || 'true (safe default)');
  console.log('🔄 กำลังทดสอบเรียก Gemini API 1 ครั้ง...');

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: 'ตอบเป็นภาษาไทยสั้นๆ 1 ประโยคว่า: ระบบ Chat-to-Cash เชื่อมต่อ API สำเร็จพร้อมทดสอบโหมด Dry-Run แล้ว',
            },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error(`❌ เชื่อมต่อไม่สำเร็จ (HTTP ${res.status})`);
    console.error(errText.slice(0, 300));
    console.error('💡 หากได้ 401/403 ให้ตรวจสอบว่าคัดลอกคีย์ครบหรือยัง และถ้าคีย์หลุดให้ Revoke แล้วสร้างใหม่ทันที');
    process.exit(1);
  }

  const data = await res.json();
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || '(ได้รับคำตอบว่าง)';
  console.log('✅ HTTP 200 OK — ทดสอบสำเร็จ!');
  console.log('🤖 คำตอบจาก AI:', reply);
}

main().catch((err) => {
  console.error('❌ เกิดข้อผิดพลาด:', err?.message || err);
  process.exit(1);
});
