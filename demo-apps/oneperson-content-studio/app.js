(function () {
  const STORAGE_KEY = 'oneperson_content_studio_gemini_key';

  const topicInput = document.getElementById('topicInput');
  const audienceInput = document.getElementById('audienceInput');
  const toneButtons = Array.from(document.querySelectorAll('.tone-btn'));
  const fillSampleBtn = document.getElementById('fillSampleBtn');
  const generateBtn = document.getElementById('generateBtn');

  const hooksListEl = document.getElementById('hooksList');
  const captionOutput = document.getElementById('captionOutput');
  const copyCaptionBtn = document.getElementById('copyCaptionBtn');
  const quoteTextInput = document.getElementById('quoteTextInput');
  const downloadCardBtn = document.getElementById('downloadCardBtn');
  const quoteCanvas = document.getElementById('quoteCanvas');
  const ctx = quoteCanvas.getContext('2d');

  const modePill = document.getElementById('modePill');
  const toastEl = document.getElementById('toast');
  const toastTextEl = document.getElementById('toastText');

  const apiModalBackdrop = document.getElementById('apiModalBackdrop');
  const openApiModalBtn = document.getElementById('openApiModalBtn');
  const closeApiModalBtn = document.getElementById('closeApiModalBtn');
  const apiKeyInput = document.getElementById('apiKeyInput');
  const saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
  const clearApiKeyBtn = document.getElementById('clearApiKeyBtn');

  let currentTone = 'saewin';
  let currentHooks = [];
  let activeHookIndex = 0;
  let currentStoryBody = '';

  const SAMPLE_TOPIC = 'วิธีใช้ AI ช่วยเจ้าของธุรกิจคนเดียวผลิตคอนเทนต์วันละโพสต์โดยไม่ต้องจ้างทีม';
  const SAMPLE_AUDIENCE = 'เจ้าของธุรกิจออนไลน์ที่ลงมือทำเองทุกอย่างและอยากได้เวลาคืน';

  function showToast(message) {
    toastTextEl.textContent = message;
    toastEl.classList.remove('hidden');
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => {
      toastEl.classList.add('hidden');
    }, 3200);
  }

  function refreshApiStatusPill() {
    const key = localStorage.getItem(STORAGE_KEY) || '';
    if (key.trim()) {
      modePill.textContent = 'เชื่อม Gemini API แล้ว';
      modePill.classList.remove('mode-offline');
      modePill.classList.add('mode-live');
    } else {
      modePill.textContent = 'โหมดทดลองฟรีบนเครื่อง';
      modePill.classList.add('mode-offline');
      modePill.classList.remove('mode-live');
    }
  }

  function setTone(tone) {
    currentTone = tone;
    toneButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tone === tone);
    });
  }

  toneButtons.forEach((btn) => {
    btn.addEventListener('click', () => setTone(btn.dataset.tone));
  });

  function buildOfflinePackage(topic, audience, tone) {
    const cleanTopic = topic.trim() || SAMPLE_TOPIC;
    const cleanAudience = audience.trim() || SAMPLE_AUDIENCE;

    if (tone === 'warm') {
      const hooks = [
        `สำหรับ${cleanAudience} ลองเริ่มจากจุดเล็กๆ ที่ทำตามได้จริงวันนี้ครับ`,
        `ไม่ต้องเก่งเทคนิค ก็หยิบเรื่อง “${cleanTopic}” มาเปลี่ยนเป็นระบบช่วยงานได้`,
        `ทำคนเดียวให้เบาขึ้น: 3 ขั้นตอนเปลี่ยนเรื่องยากให้กลายเป็นโพสต์แรกใน 5 นาที`,
      ];
      const story = [
        ``,
        `หลายคนทักมาคุยกับผมว่า อยากทำให้สม่ำเสมอ แต่พอเปิดหน้าจอทีไรก็ตัน ไม่รู้จะเริ่มตรงไหนดี`,
        ``,
        `ความลับไม่ได้อยู่ที่ต้องขยันขึ้น 2 เท่า แต่อยู่ที่การสร้าง “เครื่องมือเล็กๆ ของตัวเอง” ให้ช่วยจัดโครงเรื่องและวาดภาพจบในที่เดียว`,
        ``,
        `แค่ป้อนโจทย์ให้ชัดว่าใครกำลังอ่าน แล้วปล่อยให้ระบบช่วยประกอบร่าง เท่านี้คุณก็เหลือเวลาไปดูแลลูกค้าตัวจริงได้อีกเยอะเลยครับ`,
        ``,
        `ลองพิมพ์คำว่า “พร้อมเริ่ม” ไว้ใต้โพสต์นี้ แล้วค่อยๆ ลงมือสร้างชิ้นแรกไปด้วยกันนะครับ`,
      ].join('\n');
      const quote = `อย่าให้ความซับซ้อนขโมยเวลา\nเริ่มสร้างระบบเล็กๆ ของคุณเอง\nตั้งแต่วันนี้`;
      return { hooks, story, quote };
    }

    if (tone === 'engaging') {
      const hooks = [
        `คุณเสียเวลากับการนั่งคิดแคปชันวันละกี่ชั่วโมง? มาคุยกันตรงๆ ใต้โพสต์นี้`,
        `ทำไมเจ้าของร้านส่วนใหญ่ยังต้องนั่งทำรูปเองทีละใบ ทั้งที่ย่นเวลาได้ 10 เท่า`,
        `แบบไหนที่เวิร์กกว่าสำหรับ${cleanAudience}: กดทำมือทุกวัน vs สร้างตัวช่วย 1 คลิก?`,
      ];
      const story = [
        ``,
        `ช่วงนี้ผมได้คุยกับผู้ประกอบการหลายคนเกี่ยวกับเรื่อง “${cleanTopic}” และพบคำตอบที่น่าสนใจมาก`,
        ``,
        `1. คนที่ทำเร็ว ไม่ได้พิมพ์เก่งกว่า — แต่เขามีหน้าจอสั่งงานที่รู้โทนแบรนด์ของตัวเองอยู่แล้ว`,
        `2. เวลา 90 นาทีที่เคยเสียไปกับการสลับแอป ถูกย่นเหลือ 3 นาทีในหน้าต่างเดียว`,
        `3. เงินที่ไม่ต้องจ่ายจ้างเหมาทำภาพแยกชิ้น เริ่มกลับมาอยู่ในกระเป๋าเจ้าของร้านทุกวัน`,
        ``,
        `ถ้าคุณลดเวลาทำคอนเทนต์ลงได้วันละ 1 ชั่วโมง คุณอยากเอาเวลานั้นไปลุยงานส่วนไหนมากที่สุดครับ? คอมเมนต์บอกกันหน่อย`,
      ].join('\n');
      const quote = `เวลา 90 นาทีที่เคยสลับแอป\nย่นเหลือ 3 นาทีได้\nเมื่อคุณมีเครื่องมือของตัวเอง`;
      return { hooks, story, quote };
    }

    // Default: saewin
    const hooks = [
      `หยุดนั่งคิดโพสต์ทีละบรรทัด: เปลี่ยน “${cleanTopic}” เป็นระบบทำซ้ำได้ใน 3 นาที`,
      `เจ้าของธุรกิจคนเดียวไม่ได้แพ้เพราะขี้เกียจ แต่แพ้เพราะไม่มีเครื่องมือช่วยผลิตซ้ำ`,
      `3 ช่องกรอก 1 ปุ่มกด: วิธีที่${cleanAudience}สร้างโพสต์+ภาพ 4:5 จบด้วยตัวคนเดียว`,
    ];
    const story = [
      ``,
      `ตลอด 25 ปีในสนามธุรกิจ ผมเห็นคนเก่งหลายคนหมดแรงกลางทาง เพราะต้องรับบททั้งเจ้าของร้าน แอดมิน และคนทำภาพในร่างเดียว`,
      ``,
      `ทางออกไม่ใช่การฝืนทำงานดึกขึ้น หรือเสียเงินจ้างทีม Digital Marketing เต็มรูปแบบตั้งแต่วันแรก แต่คือการวางเครื่องมือเล็กๆ ที่ถอดสมองและน้ำเสียงของคุณออกมาทำงานแทน:`,
      ``,
      `• กดป้อนโจทย์และกลุ่มเป้าหมายให้ชัดในครั้งเดียว`,
      `• ดึง 3 พาดหัวหยุดนิ้ว + แคปชันโครงสร้างพร้อมขายออกมาทันที`,
      `• วาดภาพคำคม 4:5 ติดโลโก้แบรนด์พร้อมดาวน์โหลดไปโพสต์ได้ภายในไม่กี่วินาที`,
      ``,
      `เมื่อหน้างานเบาลง 1 ชิ้นต่อวัน เดือนหนึ่งคุณได้เวลาคืนอย่างน้อย 30 ชั่วโมงไปโฟกัสยอดขายและกำไรต่อชิ้นจริง`,
      ``,
      `อยากลองสร้างเครื่องมือผลิต Content แรกแบบจับมือทำตั้งแต่ศูนย์ กดบันทึกโพสต์นี้ไว้แล้วเริ่มลงมือได้เลย`,
    ].join('\n');
    const quote = `เจ้าของธุรกิจคนเดียว\nไม่ได้แพ้เพราะไม่เก่ง\nแต่แพ้เพราะยังทำมือซ้ำๆ\nโดยไม่มีเครื่องมือของตัวเอง`;
    return { hooks, story, quote };
  }

  async function generateWithGemini(topic, audience, tone, apiKey) {
    const toneMap = {
      saewin: 'ตรงไปตรงมาสไตล์เสวิญ ชัดเจน จริงจังแบบมืออาชีพ อ้างตัวเลขเวลา/หน้างาน',
      warm: 'อบอุ่นเป็นกันเองเหมือนรุ่นพี่แนะนำรุ่นน้อง',
      engaging: 'ชวนคุยตั้งคำถามให้คนอยากคอมเมนต์แลกเปลี่ยน',
    };

    const prompt = [
      `ช่วยสร้างชุดคอนเทนต์ภาษาไทยเป็น JSON เท่านั้น ในรูปแบบ:`,
      `{"hooks":["พาดหัว1","พาดหัว2","พาดหัว3"],"story":"เนื้อหาแคปชันต่อจากพาดหัว 3-4 ย่อหน้าสั้น พร้อม CTA","quote":"คำคมสั้น 3-4 บรรทัดสำหรับวางบนภาพ 4:5"}`,
      `หัวข้อ: ${topic}`,
      `กลุ่มเป้าหมาย: ${audience}`,
      `โทนเสียง: ${toneMap[tone] || toneMap.saewin}`,
      `ข้อกำหนด: ใช้คำว่า ทีม Digital Marketing เสมอหากต้องอ้างถึงทีมการตลาด และไม่โอเวอร์เคลมเกินจริง`,
    ].join('\n');

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(rawText);
    if (!Array.isArray(parsed.hooks) || !parsed.story || !parsed.quote) {
      throw new Error('Invalid JSON structure');
    }
    return parsed;
  }

  function renderHooks() {
    if (!currentHooks.length) return;
    hooksListEl.innerHTML = '';
    currentHooks.forEach((hookText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hook-item' + (idx === activeHookIndex ? ' active' : '');
      const numSpan = document.createElement('span');
      numSpan.className = 'hook-num';
      numSpan.textContent = String(idx + 1);
      const textSpan = document.createElement('span');
      textSpan.textContent = hookText;
      btn.appendChild(numSpan);
      btn.appendChild(textSpan);
      btn.addEventListener('click', () => {
        activeHookIndex = idx;
        renderHooks();
        syncCaptionFromActiveHook();
      });
      hooksListEl.appendChild(btn);
    });
  }

  function syncCaptionFromActiveHook() {
    const selectedHook = currentHooks[activeHookIndex] || '';
    captionOutput.value = `${selectedHook}${currentStoryBody}`;
  }

  function wrapThaiText(context, text, maxWidth) {
    const paragraphs = String(text || '').split('\n');
    const lines = [];
    paragraphs.forEach((para) => {
      const trimmed = para.trim();
      if (!trimmed) return;
      // Split by space first, then fallback by character chunk if Thai phrase is wide
      const words = trimmed.split(' ');
      let currentLine = '';
      words.forEach((word) => {
        const candidate = currentLine ? `${currentLine} ${word}` : word;
        if (context.measureText(candidate).width <= maxWidth) {
          currentLine = candidate;
        } else if (currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          // Single long Thai word without spaces: slice cleanly
          let chunk = '';
          for (const ch of Array.from(word)) {
            if (context.measureText(chunk + ch).width > maxWidth && chunk) {
              lines.push(chunk);
              chunk = ch;
            } else {
              chunk += ch;
            }
          }
          currentLine = chunk;
        }
      });
      if (currentLine) lines.push(currentLine);
    });
    return lines;
  }

  function renderQuoteCard(rawQuote) {
    const w = quoteCanvas.width;
    const h = quoteCanvas.height;

    // 1. Background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#0f172a');
    bgGrad.addColorStop(0.55, '#111827');
    bgGrad.addColorStop(1, '#090d16');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle radial spotlight
    const glow = ctx.createRadialGradient(w * 0.78, h * 0.18, 20, w * 0.78, h * 0.18, 420);
    glow.addColorStop(0, 'rgba(245, 158, 11, 0.18)');
    glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Frame border
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, w - 72, h - 72);

    // 2. Top Brand Pill (1P ONEPERSONCEO)
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(80, 92, 54, 54);
    ctx.fillStyle = '#0b1120';
    ctx.font = '800 28px "Sukhumvit Set", "Sarabun", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('1P', 107, 120);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 22px "Sukhumvit Set", "Sarabun", sans-serif';
    ctx.fillText('ONEPERSONCEO', 152, 110);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 17px "Sukhumvit Set", "Sarabun", sans-serif';
    ctx.fillText('VIBE CODING PLAYBOOK · FIRST APP', 152, 136);

    // Accent bar
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(80, 210, 96, 7);

    // 3. Quote Body
    const displayQuote = (rawQuote || '').trim() || 'เริ่มสร้างเครื่องมือผลิต Content\nด้วยตัวคุณเองตั้งแต่วันนี้';
    ctx.font = '700 48px "Sukhumvit Set", "Sarabun", sans-serif';
    ctx.fillStyle = '#f8fafc';
    ctx.textBaseline = 'top';
    const lines = wrapThaiText(ctx, displayQuote, w - 160);
    const lineHeight = 76;
    const totalHeight = lines.length * lineHeight;
    let startY = Math.max(260, Math.round((h - totalHeight) / 2) - 10);

    lines.forEach((line, idx) => {
      // Highlight last line in warm gold for punch
      ctx.fillStyle = idx === lines.length - 1 ? '#fcd34d' : '#f8fafc';
      ctx.fillText(line, 80, startY + idx * lineHeight);
    });

    // 4. Footer signature
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(80, h - 135);
    ctx.lineTo(w - 80, h - 135);
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 22px "Sukhumvit Set", "Sarabun", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('— เสวิญ · ONEPERSONCEO.COM —', 80, h - 92);
  }

  async function handleGenerate() {
    const topic = topicInput.value.trim() || SAMPLE_TOPIC;
    const audience = audienceInput.value.trim() || SAMPLE_AUDIENCE;
    if (!topicInput.value.trim()) topicInput.value = topic;
    if (!audienceInput.value.trim()) audienceInput.value = audience;

    const apiKey = (localStorage.getItem(STORAGE_KEY) || '').trim();
    generateBtn.disabled = true;
    generateBtn.textContent = 'กำลังสร้างชุด Content...';

    try {
      let pkg;
      if (apiKey) {
        try {
          pkg = await generateWithGemini(topic, audience, currentTone, apiKey);
        } catch (err) {
          console.warn('Gemini API fallback to offline template:', err);
          pkg = buildOfflinePackage(topic, audience, currentTone);
          showToast('เรียก API ไม่สำเร็จ จึงสลับใช้โหมดสร้างอัตโนมัติบนเครื่องแทน');
        }
      } else {
        pkg = buildOfflinePackage(topic, audience, currentTone);
      }

      currentHooks = pkg.hooks;
      activeHookIndex = 0;
      currentStoryBody = pkg.story.startsWith('\n') ? pkg.story : `\n\n${pkg.story}`;
      renderHooks();
      syncCaptionFromActiveHook();

      const singleLineQuote = pkg.quote.replace(/\n+/g, ' / ');
      quoteTextInput.value = singleLineQuote;
      renderQuoteCard(pkg.quote);
    } finally {
      generateBtn.disabled = false;
      generateBtn.textContent = 'สร้างชุด Content ทั้งหมด (1 คลิก)';
    }
  }

  fillSampleBtn.addEventListener('click', () => {
    topicInput.value = SAMPLE_TOPIC;
    audienceInput.value = SAMPLE_AUDIENCE;
    setTone('saewin');
    showToast('ใส่ตัวอย่างโจทย์เรียบร้อย กดปุ่มสร้าง Content ได้เลย!');
  });

  generateBtn.addEventListener('click', handleGenerate);

  quoteTextInput.addEventListener('input', () => {
    const formatted = quoteTextInput.value.replace(/\s*\/\s*/g, '\n');
    renderQuoteCard(formatted);
  });

  copyCaptionBtn.addEventListener('click', async () => {
    const text = captionOutput.value.trim();
    if (!text) {
      showToast('กรุณากดสร้าง Content ก่อนคัดลอก');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      captionOutput.select();
      document.execCommand('copy');
    }
    showToast('คัดลอกแคปชันและเตรียมไฟล์ PNG 4:5 เรียบร้อย!');
  });

  downloadCardBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'oneperson-quote-card-4x5.png';
    link.href = quoteCanvas.toDataURL('image/png');
    link.click();
    showToast('ดาวน์โหลดภาพ Quote Card 4:5 (PNG) เรียบร้อย!');
  });

  // Modal controls
  function openModal() {
    apiKeyInput.value = localStorage.getItem(STORAGE_KEY) || '';
    apiModalBackdrop.classList.remove('hidden');
  }

  function closeModal() {
    apiModalBackdrop.classList.add('hidden');
  }

  openApiModalBtn.addEventListener('click', openModal);
  closeApiModalBtn.addEventListener('click', closeModal);
  apiModalBackdrop.addEventListener('click', (e) => {
    if (e.target === apiModalBackdrop) closeModal();
  });

  saveApiKeyBtn.addEventListener('click', () => {
    const val = apiKeyInput.value.trim();
    if (val) {
      localStorage.setItem(STORAGE_KEY, val);
      showToast('บันทึก API Key ใน Local Storage เรียบร้อย');
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    refreshApiStatusPill();
    closeModal();
  });

  clearApiKeyBtn.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    apiKeyInput.value = '';
    refreshApiStatusPill();
    closeModal();
    showToast('สลับกลับสู่โหมดทดลองฟรีบนเครื่องแล้ว');
  });

  // Initial Canvas Draw + Deterministic Demo States for Screenshots
  refreshApiStatusPill();
  renderQuoteCard('เปลี่ยนไอเดีย 1 บรรทัด\nเป็นชุดโพสต์พร้อมขาย\nด้วยโปรแกรมแรกของคุณ');

  const params = new URLSearchParams(window.location.search);
  const demoMode = params.get('demo');

  if (demoMode === 'filled') {
    topicInput.value = SAMPLE_TOPIC;
    audienceInput.value = SAMPLE_AUDIENCE;
    setTone('saewin');
  } else if (demoMode === 'generated' || demoMode === 'export') {
    topicInput.value = SAMPLE_TOPIC;
    audienceInput.value = SAMPLE_AUDIENCE;
    setTone('saewin');
    const pkg = buildOfflinePackage(SAMPLE_TOPIC, SAMPLE_AUDIENCE, 'saewin');
    currentHooks = pkg.hooks;
    activeHookIndex = 0;
    currentStoryBody = pkg.story;
    renderHooks();
    syncCaptionFromActiveHook();
    quoteTextInput.value = pkg.quote.replace(/\n+/g, ' / ');
    renderQuoteCard(pkg.quote);
    if (demoMode === 'export') {
      toastTextEl.textContent = 'คัดลอกแคปชันและเตรียมไฟล์ PNG 4:5 เรียบร้อย!';
      toastEl.classList.remove('hidden');
    }
  } else if (demoMode === 'api-modal') {
    topicInput.value = SAMPLE_TOPIC;
    audienceInput.value = SAMPLE_AUDIENCE;
    const pkg = buildOfflinePackage(SAMPLE_TOPIC, SAMPLE_AUDIENCE, 'saewin');
    currentHooks = pkg.hooks;
    currentStoryBody = pkg.story;
    renderHooks();
    syncCaptionFromActiveHook();
    renderQuoteCard(pkg.quote);
    apiKeyInput.value = 'AIzaSyDemoKeyPlaceholderOnlyDoNotCommit';
    openModal();
  }
})();
