/* OnePersonCEO Chat-to-Cash Local Workbench (Zero-Dependency, file:// compatible) */
(function () {
  'use strict';

  var STORAGE_KEY_LOGS = 'opc_c2c_correction_log_v1';

  var BUILTIN_SAMPLE_CSV = [
    'customer_id,segment_hint,order_date,order_count,total_spent,last_chat_hours,repurchase_cycle_days,notes',
    'C001,Champions,2026-12-19,8,14200,4,30,ลูกค้าประจำทักซ้ำบ่อย',
    'C002,Champions,2026-12-18,7,11850,9,30,ชอบซื้อเซต 3 กล่อง',
    'C003,Champions,2026-12-17,6,9600,12,30,ตอบแชทเร็วมาก',
    'C004,Champions,2026-12-16,5,8900,18,30,เพิ่งแนะนำเพื่อนมาซื้อ',
    'C005,Loyal,2026-12-08,5,7450,22,30,ซื้อสม่ำเสมอทุกเดือน',
    'C006,Loyal,2026-11-28,4,6300,36,30,ใกล้ถึงรอบซื้อซ้ำ',
    'C007,Loyal,2026-11-24,4,5980,48,30,RSV Due Now',
    'C008,Loyal,2026-11-22,4,5400,72,30,RSV Due Now',
    'C009,Potential,2026-12-12,2,2180,14,30,เคยถามเซตใหญ่แต่ยังไม่ปิด',
    'C010,Potential,2026-12-05,3,3120,40,30,สนใจโปรส่งฟรี',
    'C011,Potential,2026-11-29,2,1980,85,30,กำลังเข้าใกล้รอบซื้อซ้ำ',
    'C012,Potential,2026-11-25,2,2380,110,30,ตอบดีเมื่อได้ข้อมูลสั้น',
    'C013,New,2026-12-20,1,890,3,30,เพิ่งสั่งครั้งแรกเมื่อวาน',
    'C014,New,2026-12-19,1,890,11,30,ถามวิธีทาน/วิธีใช้',
    'C015,New,2026-12-15,1,1190,20,30,ลองชุดเริ่มต้น',
    'C016,New,2026-12-10,1,690,64,30,รอดูผลการใช้งาน 10 วัน',
    'C017,At Risk,2026-10-20,5,7900,240,30,เคยซื้อประจำแต่เงียบไป 2 เดือน',
    'C018,At Risk,2026-10-14,4,6450,310,30,ควรปลุกแบบไร้ลิงก์',
    'C019,At Risk,2026-10-08,4,5800,420,30,เคยมีคำถามเรื่องราคาส่ง',
    'C020,At Risk,2026-10-02,5,8200,500,30,ลูกค้าเก่ามูลค่าสูงมาก',
    'C021,Hibernating,2026-09-12,2,1780,720,30,เงียบเกิน 3 เดือน',
    'C022,Hibernating,2026-08-25,1,890,960,30,เคยซื้อครั้งเดียวแล้วหาย',
    'C023,Lost,2026-07-18,1,690,1440,30,เงียบเกิน 5 เดือน',
    'C024,Lost,2026-06-30,2,1580,1800,30,หยุดตอบตั้งแต่กลางปี',
    'C025,Lost,2026-05-15,1,590,2200,30,ข้อมูลฝึกปลุกลูกค้ากลุ่มเย็น'
  ].join('\n');

  var DEPRECATED_TAGS = [
    'POST_PURCHASE_UPDATE',
    'CONFIRMED_EVENT_UPDATE',
    'ACCOUNT_UPDATE'
  ];

  var SENSITIVE_KEYWORDS = [
    'แพ้',
    'คืนเงิน',
    'คืนของ',
    'โกง',
    'ร้องเรียน',
    'ใบกำกับภาษี',
    'คุยกับเจ้าของ',
    'แอดมินคนจริง',
    'สลิปผิด'
  ];

  var OPTOUT_KEYWORDS = ['หยุดส่ง', 'ไม่รับข้อความ', 'ยกเลิกการติดต่อ', 'ไม่ต้องทัก'];

  var state = {
    rawRows: [],
    scoredRows: [],
    operatingMode: 'study',
    circuitBreaker368: false,
    activePreset: 'seven-beat',
    slaTimerId: null,
    slaRemainingSec: 120,
    logs: []
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function formatBaht(num) {
    var rounded = Math.round(Number(num) || 0);
    return '฿' + rounded.toLocaleString('th-TH');
  }

  function parseCsv(text) {
    var lines = String(text || '')
      .replace(/^\uFEFF/, '')
      .split(/\r?\n/)
      .map(function (l) { return l.trim(); })
      .filter(Boolean);
    if (lines.length < 2) return [];

    var headers = lines[0].split(',').map(function (h) { return h.trim().toLowerCase(); });
    var rows = [];

    for (var i = 1; i < lines.length; i += 1) {
      var cols = lines[i].split(',');
      var obj = {};
      for (var j = 0; j < headers.length; j += 1) {
        obj[headers[j]] = (cols[j] || '').trim();
      }
      var id = obj.customer_id || ('C' + String(i).padStart(3, '0'));
      rows.push({
        customer_id: id,
        order_date: obj.order_date || '2026-12-01',
        order_count: Math.max(1, Number(obj.order_count || obj.frequency || 1)),
        total_spent: Math.max(0, Number(obj.total_spent || obj.order_amount || obj.monetary || 0)),
        last_chat_hours: obj.last_chat_hours !== '' && obj.last_chat_hours !== undefined ? Number(obj.last_chat_hours) : null,
        repurchase_cycle_days: obj.repurchase_cycle_days ? Number(obj.repurchase_cycle_days) : null,
        notes: obj.notes || ''
      });
    }
    return rows;
  }

  function percentileScores(values, invert) {
    var indexed = values.map(function (v, idx) { return { v: v, idx: idx }; });
    indexed.sort(function (a, b) {
      return invert ? b.v - a.v : a.v - b.v;
    });
    var n = indexed.length || 1;
    var scores = new Array(n);
    for (var i = 0; i < n; i += 1) {
      var pct = (i + 1) / n;
      var score = 1;
      if (pct >= 0.8) score = 5;
      else if (pct >= 0.6) score = 4;
      else if (pct >= 0.4) score = 3;
      else if (pct >= 0.2) score = 2;
      scores[indexed[i].idx] = score;
    }
    return scores;
  }

  function computeRfm(rows, defaultCycleDays) {
    if (!rows.length) return [];
    var dates = rows.map(function (r) { return new Date(r.order_date + 'T00:00:00Z').getTime(); });
    var maxDate = Math.max.apply(null, dates);
    var refDate = maxDate + 24 * 60 * 60 * 1000;

    var recencies = rows.map(function (r) {
      var t = new Date(r.order_date + 'T00:00:00Z').getTime();
      return Math.max(0, Math.round((refDate - t) / (24 * 60 * 60 * 1000)));
    });
    var freqs = rows.map(function (r) { return r.order_count; });
    var mons = rows.map(function (r) { return r.total_spent; });

    var rScores = percentileScores(recencies, true);
    var fScores = percentileScores(freqs, false);
    var mScores = percentileScores(mons, false);

    return rows.map(function (r, idx) {
      var R = rScores[idx];
      var F = fScores[idx];
      var M = mScores[idx];
      var avgFM = (F + M) / 2;

      var segment = 'Potential Loyalist';
      if (R >= 5 && avgFM >= 4.5) segment = 'Champions';
      else if (R >= 3 && avgFM >= 4.0) segment = 'Loyal';
      else if (R >= 4 && avgFM <= 2.0) segment = 'New';
      else if (R <= 2 && avgFM >= 4.0) segment = 'At Risk';
      else if (R <= 2 && avgFM <= 2.0) segment = 'Lost/Hibernating';

      var recencyDays = recencies[idx];
      var chatHours = r.last_chat_hours !== null ? r.last_chat_hours : recencyDays * 24;
      var temp = 'Cold';
      if (chatHours <= 24) temp = 'Hot';
      else if (chatHours <= 168) temp = 'Warm';

      var cycle = r.repurchase_cycle_days || defaultCycleDays || 30;
      var rsv = 'Too Early';
      if (recencyDays >= cycle - 3 && recencyDays <= cycle + 7) rsv = 'Due Now';
      else if (recencyDays >= cycle - 10 && recencyDays < cycle - 3) rsv = 'Upcoming';
      else if (recencyDays > cycle + 7) rsv = 'Overdue';

      var safeAction = 'ส่งคู่มือใช้งานสั้นๆ';
      if (temp === 'Hot' && (segment === 'Champions' || segment === 'Loyal')) {
        safeAction = 'เสนอเซตซื้อซ้ำ + ของขวัญต้นทุนต่ำ (ใน 24 ชม.)';
      } else if (temp === 'Hot') {
        safeAction = 'ปิดการขาย 7-Beat ใน 24 ชม.';
      } else if (rsv === 'Due Now') {
        safeAction = 'ปลุกแบบ Link-Free Value Drop ชวนตอบคำเดียว';
      } else if (segment === 'At Risk') {
        safeAction = 'ทักเช็กประสบการณ์แบบไร้ลิงก์ (ห้ามหั่นราคาขาดทุน)';
      } else if (temp === 'Warm') {
        safeAction = 'ใช้คนจริง HUMAN_AGENT เฉพาะเคสซัพพอร์ต';
      } else {
        safeAction = 'พักคิว / รอ Marketing Messages API ที่ opt-in';
      }

      return {
        customer_id: r.customer_id,
        segment: segment,
        R: R,
        F: F,
        M: M,
        recencyDays: recencyDays,
        order_count: r.order_count,
        total_spent: r.total_spent,
        chatHours: chatHours,
        temp: temp,
        rsv: rsv,
        safeAction: safeAction,
        notes: r.notes
      };
    });
  }

  function segmentBadgeClass(segment) {
    if (segment === 'Champions') return 'badge-champions';
    if (segment === 'Loyal') return 'badge-loyal';
    if (segment === 'New') return 'badge-new';
    if (segment === 'At Risk') return 'badge-risk';
    if (segment === 'Lost/Hibernating') return 'badge-lost';
    return 'badge-potential';
  }

  function renderRfm() {
    var cycleDays = Number(byId('cycle-days-input').value) || 30;
    var repeatProfit = Number(byId('repeat-profit-input').value) || 600;
    var segFilter = byId('rfm-segment-filter').value;
    var tempFilter = byId('rfm-temp-filter').value;
    var search = byId('rfm-search-input').value.trim().toLowerCase();

    state.scoredRows = computeRfm(state.rawRows, cycleDays);

    var hotCount = 0;
    var dueNowCount = 0;
    var atRiskCount = 0;
    var targetPool = 0;

    state.scoredRows.forEach(function (row) {
      if (row.temp === 'Hot') hotCount += 1;
      if (row.rsv === 'Due Now') dueNowCount += 1;
      if (row.segment === 'At Risk' || row.segment === 'Lost/Hibernating') atRiskCount += 1;
      if (row.rsv === 'Due Now' || row.segment === 'At Risk') targetPool += 1;
    });

    var estReactivated = Math.max(targetPool > 0 ? 1 : 0, Math.round(targetPool * 0.1));
    var estProfit = estReactivated * repeatProfit;

    byId('kpi-total').textContent = String(state.scoredRows.length);
    byId('kpi-hot').textContent = String(hotCount);
    byId('kpi-rsv-due').textContent = String(dueNowCount);
    byId('kpi-at-risk').textContent = String(atRiskCount);
    byId('kpi-est-profit').textContent = formatBaht(estProfit);
    byId('kpi-est-detail').textContent = 'สมมติปลุกได้ ' + estReactivated + ' ราย × ' + formatBaht(repeatProfit) + '/ออเดอร์';

    var filtered = state.scoredRows.filter(function (row) {
      if (segFilter !== 'ALL' && row.segment !== segFilter) return false;
      if (tempFilter !== 'ALL' && row.temp !== tempFilter) return false;
      if (search) {
        var hay = (row.customer_id + ' ' + row.segment + ' ' + row.rsv + ' ' + row.notes).toLowerCase();
        if (hay.indexOf(search) === -1) return false;
      }
      return true;
    });

    byId('rfm-row-count').textContent = 'แสดง ' + filtered.length + ' รายการ';
    var tbody = byId('rfm-table-body');
    while (tbody.firstChild) tbody.removeChild(tbody.firstChild);

    if (!filtered.length) {
      var trEmpty = document.createElement('tr');
      var tdEmpty = document.createElement('td');
      tdEmpty.colSpan = 8;
      tdEmpty.className = 'empty-cell';
      tdEmpty.textContent = 'ไม่พบข้อมูลที่ตรงกับเงื่อนไขกรอง';
      trEmpty.appendChild(tdEmpty);
      tbody.appendChild(trEmpty);
      return;
    }

    filtered.forEach(function (row) {
      var tr = document.createElement('tr');

      var tdId = document.createElement('td');
      tdId.textContent = row.customer_id;
      tr.appendChild(tdId);

      var tdSeg = document.createElement('td');
      var segBadge = document.createElement('span');
      segBadge.className = 'badge ' + segmentBadgeClass(row.segment);
      segBadge.textContent = row.segment;
      tdSeg.appendChild(segBadge);
      tr.appendChild(tdSeg);

      var tdScore = document.createElement('td');
      tdScore.textContent = row.R + ' / ' + row.F + ' / ' + row.M;
      tr.appendChild(tdScore);

      var tdRec = document.createElement('td');
      tdRec.textContent = row.recencyDays + ' วัน';
      tr.appendChild(tdRec);

      var tdMon = document.createElement('td');
      tdMon.textContent = formatBaht(row.total_spent);
      tr.appendChild(tdMon);

      var tdTemp = document.createElement('td');
      var tBadge = document.createElement('span');
      tBadge.className = 'badge ' + (row.temp === 'Hot' ? 'badge-hot' : row.temp === 'Warm' ? 'badge-warm' : 'badge-cold');
      tBadge.textContent = row.temp + ' (' + row.chatHours + ' ชม.)';
      tdTemp.appendChild(tBadge);
      tr.appendChild(tdTemp);

      var tdRsv = document.createElement('td');
      tdRsv.textContent = row.rsv;
      tr.appendChild(tdRsv);

      var tdAct = document.createElement('td');
      tdAct.textContent = row.safeAction;
      tr.appendChild(tdAct);

      tbody.appendChild(tr);
    });
  }

  function downloadFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 500);
  }

  function exportRfmCsv() {
    if (!state.scoredRows.length) return;
    var header = 'customer_id,segment,R,F,M,recency_days,total_spent,temp,chat_hours,rsv,safe_action';
    var lines = state.scoredRows.map(function (r) {
      return [
        r.customer_id,
        r.segment,
        r.R,
        r.F,
        r.M,
        r.recencyDays,
        r.total_spent,
        r.temp,
        r.chatHours,
        r.rsv,
        '"' + String(r.safeAction).replace(/"/g, '""') + '"'
      ].join(',');
    });
    downloadFile('rfm-segments-safe.csv', header + '\n' + lines.join('\n'), 'text/csv;charset=utf-8');
  }

  function exportRfmMd() {
    if (!state.scoredRows.length) return;
    var repeatProfit = Number(byId('repeat-profit-input').value) || 600;
    var counts = {};
    state.scoredRows.forEach(function (r) {
      counts[r.segment] = (counts[r.segment] || 0) + 1;
    });
    var lines = [
      '# สรุปกลุ่มลูกค้า RFM & RSV (Safe Export — Zero PII)',
      '',
      '- จำนวนลูกค้าทั้งหมด: ' + state.scoredRows.length + ' ราย',
      '- กำไรต่อออเดอร์ซื้อซ้ำที่ใช้คำนวณ: ' + formatBaht(repeatProfit),
      '',
      '## จำนวนตามกลุ่ม RFM'
    ];
    Object.keys(counts).forEach(function (k) {
      lines.push('- **' + k + '**: ' + counts[k] + ' ราย');
    });
    lines.push('', '## รายการสำหรับเริ่มลงมือ (สูงสุด 15 รายแรก)');
    state.scoredRows.slice(0, 15).forEach(function (r) {
      lines.push('- `' + r.customer_id + '` | ' + r.segment + ' (' + r.R + '/' + r.F + '/' + r.M + ') | ' + r.temp + ' | ' + r.rsv + ' → ' + r.safeAction);
    });
    downloadFile('rfm-daily-plan.md', lines.join('\n'), 'text/markdown;charset=utf-8');
  }

  function buildScriptTemplate(preset) {
    var brand = byId('script-brand').value.trim() || 'ร้านของเรา';
    var product = byId('script-product').value.trim() || 'สินค้าแนะนำ';
    var price = Math.max(1, Number(byId('script-price').value) || 890);
    var days = Math.max(1, Number(byId('script-days').value) || 30);
    var perDay = Math.max(1, Math.round(price / days));
    var kw = byId('script-keyword').value.trim() || 'อ่าน';
    var p = byId('script-particle').value || 'ครับ';

    if (preset === 'link-free') {
      return [
        'สวัสดี' + p + ' ทีมงานจาก' + brand + 'แวะเอาเช็กลิสต์สั้นๆ มาฝากก่อนหมดรอบเดือนนี้' + p,
        'หลายคนใช้' + product + 'ไปสักพักแล้วอยากเช็กจังหวะใช้ให้คุ้มขึ้น โดยไม่ต้องซื้อเพิ่มเกินจำเป็น' + p,
        'ถ้าอยากรับสรุปสั้นๆ 3 ข้อสำหรับรอบถัดไป พิมพ์คำว่า "' + kw + '" กลับมาในแชทนี้ได้เลย' + p
      ].join('\n\n');
    }

    if (preset === 'objection-price') {
      return [
        'เข้าใจเลย' + p + 'ว่าตอนแรกยอด ' + price.toLocaleString('th-TH') + ' บาทอาจดูสูงนิดหนึ่ง' + p,
        'ถ้าหารใช้จริง ' + days + ' วัน จะตกวันละประมาณ ' + perDay + ' บาทเอง' + p + ' แถมส่งฟรีถึงบ้าน',
        'คุณลูกค้าอยากเริ่มลองชุด ' + days + ' วันก่อน หรือให้ผมช่วยเทียบกับชุดเริ่มต้นดี' + p + '?'
      ].join('\n\n');
    }

    if (preset === 'objection-think') {
      return [
        'ได้เลย' + p + ' ไม่ต้องรีบตัดสินใจตอนนี้' + p,
        'ขอถามไว้นิดเดียว เพื่อจะได้ส่งข้อมูลที่ตรงที่สุด ตอนนี้ติดตรงเรื่องงบหรืออยากเช็กวิธีใช้ก่อน' + p + '?',
        'ถ้าสะดวกเมื่อไหร่ พิมพ์คำว่า "' + kw + '" ทิ้งไว้ได้เลย' + p + ' ทีมงานช่วยดูให้ต่อ'
      ].join('\n\n');
    }

    return [
      'สวัสดี' + p + ' ยินดีที่ได้ดูแลจาก' + brand + 'นะ' + p + ' ตอนนี้อยากให้ช่วยเรื่องไหนเป็นพิเศษ' + p + '?',
      'ถามเพิ่มสั้นๆ นิดเดียว ปัญหาที่กังวลที่สุดตอนนี้เป็นเรื่องความต่อเนื่องหรือความคุ้มค่า' + p + '?',
      'สำหรับ' + product + ' เซตแนะนำอยู่ที่ ' + price.toLocaleString('th-TH') + ' บาท (ใช้ได้ ' + days + ' วัน ≈ วันละ ' + perDay + ' บาท)' + p,
      'จากโจทย์ของคุณลูกค้า เซตนี้เหมาะกว่าชุดทดลองเล็กเพราะดูแลครบทั้งรอบ' + p + ' ตรงใจไหม' + p + '?',
      'ถ้ามีจุดที่ยังลังเล เช่น วิธีใช้หรือวันจัดส่ง บอกผมได้เลย' + p + ' เดี๋ยวตอบตรงๆ ให้ก่อนตัดสินใจ',
      'ถ้าพร้อมรับรอบส่งวันนี้ สะดวกเป็นโอนหรือเก็บเงินปลายทางดี' + p + '?',
      'หากยังไม่สะดวกตอนนี้ เดี๋ยวผมสรุปยอด ' + price.toLocaleString('th-TH') + ' บาทไว้ให้ก่อนครบ 24 ชม. นะ' + p
    ].join('\n\n');
  }

  function hasSuspiciousLink(text) {
    return /(https?:\/\/|bit\.ly|tinyurl\.com|goo\.gl|t\.co|line\.me\/ti)/i.test(String(text || ''));
  }

  function renderScriptPreview() {
    var brand = byId('script-brand').value.trim() || 'ร้านของเรา';
    byId('preview-brand-name').textContent = brand;
    var raw = byId('script-editor').value || '';
    var bubbles = raw.split(/\n\s*\n/).map(function (b) { return b.trim(); }).filter(Boolean);
    var stream = byId('chat-preview-stream');
    while (stream.firstChild) stream.removeChild(stream.firstChild);

    var overLimitCount = 0;
    bubbles.forEach(function (text, idx) {
      var div = document.createElement('div');
      var isLong = text.length > 160;
      if (isLong) overLimitCount += 1;
      div.className = 'bubble' + (isLong ? ' bubble-warn' : '');
      div.textContent = text;

      var meta = document.createElement('div');
      meta.className = 'bubble-meta';
      meta.textContent = 'บับเบิล ' + (idx + 1) + ' · ' + text.length + ' ตัวอักษร' + (isLong ? ' (ยาวไปนิด แนะนำหั่นสั้น)' : '');
      div.appendChild(meta);
      stream.appendChild(div);
    });

    var hasLink = hasSuspiciousLink(raw);
    var linkPill = byId('script-link-pill');
    if (hasLink) {
      linkPill.className = 'pill pill-danger';
      linkPill.textContent = 'พบลิงก์ในข้อความ';
    } else {
      linkPill.className = 'pill pill-safe';
      linkPill.textContent = 'Link-Free ✓';
    }

    byId('script-safety-summary').textContent =
      'ทั้งหมด ' + bubbles.length + ' บับเบิล · ยาวเกิน 160 ตัวอักษร: ' + overLimitCount + ' บับเบิล';
  }

  function stopSlaTimer() {
    if (state.slaTimerId) {
      clearInterval(state.slaTimerId);
      state.slaTimerId = null;
    }
    byId('sla-timer').classList.add('hidden');
  }

  function startSlaTimer() {
    stopSlaTimer();
    state.slaRemainingSec = 120;
    var el = byId('sla-timer');
    el.classList.remove('hidden');

    function tick() {
      var mins = String(Math.floor(state.slaRemainingSec / 60)).padStart(2, '0');
      var secs = String(state.slaRemainingSec % 60).padStart(2, '0');
      el.textContent = 'SLA คนจริง: ' + mins + ':' + secs;
      if (state.slaRemainingSec <= 0) {
        clearInterval(state.slaTimerId);
        state.slaTimerId = null;
        el.textContent = 'ครบ SLA 2 นาที → ส่งข้อความรับเรื่องสุภาพ';
      }
      state.slaRemainingSec -= 1;
    }

    tick();
    state.slaTimerId = setInterval(tick, 1000);
  }

  function evaluateSafety() {
    var msg = byId('sim-customer-msg').value.trim();
    var hours = Number(byId('sim-hours').value);
    var tag = byId('sim-tag').value;
    var draft = byId('sim-ai-draft').value.trim();
    var mode = state.operatingMode;

    var checks = [];
    var blocked = false;
    var escalated = false;

    if (state.circuitBreaker368) {
      blocked = true;
      checks.push('BLOCK — Error 368 Circuit Breaker ทำงานอยู่! หยุดคิวส่งทั้งระบบและห้าม auto-retry');
    } else {
      checks.push('PASS — Circuit Breaker Error 368 ปกติ');
    }

    if (DEPRECATED_TAGS.indexOf(tag) !== -1) {
      blocked = true;
      checks.push('BLOCK — Tag "' + tag + '" ถูก Meta ยกเลิกตั้งแต่ 27 เม.ย. 2026 (เสี่ยง Error 100)');
    } else if (tag === 'HUMAN_AGENT' && hours > 168) {
      blocked = true;
      checks.push('BLOCK — HUMAN_AGENT ใช้ได้เฉพาะภายใน 7 วัน (168 ชม.) เท่านั้น');
    } else if (tag === 'HUMAN_AGENT') {
      checks.push('PASS (เงื่อนไขเคร่งครัด) — HUMAN_AGENT ใช้ได้เฉพาะคนจริงตอบซัพพอร์ต ห้ามใช้บอท/โปรโมชัน');
    } else {
      checks.push('PASS — ไม่มีการใช้ Message Tag ที่ถูกยกเลิก');
    }

    if (hours <= 24) {
      checks.push('PASS — อยู่ในหน้าต่าง 24 ชม. (' + hours + ' ชม.)');
    } else if (hours <= 168) {
      if (tag === 'HUMAN_AGENT' && mode === 'hybrid') {
        checks.push('RESTRICTED — อยู่นอก 24 ชม. แต่ไม่เกิน 7 วัน (ต้องให้คนจริงตอบเท่านั้น)');
      } else {
        blocked = true;
        checks.push('BLOCK — นอกหน้าต่าง 24 ชม. (' + hours + ' ชม.) ห้ามบอทส่งโปรโมชัน');
      }
    } else {
      blocked = true;
      checks.push('BLOCK — เกิน 7 วัน (' + hours + ' ชม.) ต้องใช้ Utility Template หรือ Opt-in Marketing API');
    }

    if (hasSuspiciousLink(draft) && hours > 24) {
      blocked = true;
      checks.push('BLOCK — พบลิงก์/ลิงก์ย่อในข้อความนอกหน้าต่าง 24 ชม. (เสี่ยงโดน Error 368)');
    } else if (hasSuspiciousLink(draft)) {
      checks.push('WARN — พบลิงก์ในร่างคำตอบ (แนะนำใช้ Link-Free ถ้าเป็นข้อความปลุกลูกค้าเก่า)');
    } else {
      checks.push('PASS — ข้อความแบบ Link-Free ปลอดภัย');
    }

    var hitOptOut = OPTOUT_KEYWORDS.some(function (k) { return msg.indexOf(k) !== -1; });
    if (hitOptOut) {
      escalated = true;
      checks.push('OPT-OUT — ลูกค้าขอหยุดรับข้อความ ต้องระงับคิวติดตามทันที');
    }

    var hitSensitive = SENSITIVE_KEYWORDS.some(function (k) { return msg.indexOf(k) !== -1; });
    if (hitSensitive) {
      escalated = true;
      checks.push('ESCALATE — พบคำอ่อนไหวในข้อความลูกค้า (ต้องให้คนจริงดูแล)');
    } else {
      checks.push('PASS — ไม่พบคำอ่อนไหวระดับวิกฤต');
    }

    var badge = byId('verdict-badge');
    var summary = byId('verdict-summary');
    stopSlaTimer();

    if (blocked) {
      badge.className = 'verdict-badge is-block';
      badge.textContent = 'BLOCK — ห้ามส่งออก';
      summary.textContent = 'ระบบหยุดข้อความนี้ไว้ตามกฎความปลอดภัย Messenger ปี 2026';
    } else if (escalated) {
      badge.className = 'verdict-badge is-escalate';
      badge.textContent = 'ESCALATE — Hybrid 2-Min SLA';
      summary.textContent = hitOptOut
        ? 'ลูกค้าขอหยุดรับข้อความ → ปิดการติดตามและให้คนจริงตรวจสอบสถานะ'
        : 'เคสอ่อนไหว → เรียกคนจริงรับช่วงภายใน 2 นาที ห้าม AI เดาคำตอบเอง';
      startSlaTimer();
    } else if (mode === 'study') {
      badge.className = 'verdict-badge';
      badge.textContent = 'DRAFT ONLY (Study Mode)';
      summary.textContent = 'ผ่านทุกด่านความปลอดภัยแล้ว แต่เพราะอยู่ในโหมด Study/Shadow จึงยังเป็นร่างให้แอดมินตรวจก่อนส่ง';
    } else {
      badge.className = 'verdict-badge is-pass';
      badge.textContent = mode === 'hybrid' ? 'PASS (Hybrid Auto)' : 'PASS (Full AI · Dry-Run)';
      summary.textContent = 'ผ่านด่านความปลอดภัยครบทั้ง 5 ข้อ พร้อมจำลองการตอบกลับ (ยังคง META_DRY_RUN=true จนกว่าจะเปิดจริง)';
    }

    var list = byId('verdict-checks');
    while (list.firstChild) list.removeChild(list.firstChild);
    checks.forEach(function (c) {
      var li = document.createElement('li');
      li.textContent = c;
      list.appendChild(li);
    });
  }

  function loadLogs() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY_LOGS);
      state.logs = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(state.logs)) state.logs = [];
    } catch (e) {
      state.logs = [];
    }
  }

  function saveLogs() {
    try {
      localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(state.logs));
    } catch (e) {
      // ignore quota errors
    }
  }

  function renderLogs() {
    byId('log-count-label').textContent = 'บันทึกแล้ว ' + state.logs.length + ' เคส';
    var list = byId('log-list');
    while (list.firstChild) list.removeChild(list.firstChild);

    if (!state.logs.length) {
      var empty = document.createElement('div');
      empty.className = 'empty-log';
      empty.textContent = 'ยังไม่มีรายการ Correction Log — ลองแก้คำตอบด้านบนแล้วกดบันทึกครับ';
      list.appendChild(empty);
      return;
    }

    state.logs.slice().reverse().forEach(function (item) {
      var div = document.createElement('div');
      div.className = 'log-item';

      var head = document.createElement('div');
      head.className = 'log-item-head';
      var meta = document.createElement('strong');
      meta.textContent = item.reasonTag + ' · ' + item.mode.toUpperCase();
      var time = document.createElement('span');
      time.className = 'muted';
      time.textContent = item.timestamp;
      head.appendChild(meta);
      head.appendChild(time);
      div.appendChild(head);

      var p1 = document.createElement('p');
      p1.textContent = 'ลูกค้า: ' + item.customerMessage;
      var p2 = document.createElement('p');
      p2.className = 'muted';
      p2.textContent = 'AI ร่างเดิม: ' + item.aiDraft;
      var p3 = document.createElement('p');
      p3.className = 'text-green';
      p3.textContent = 'คำตอบที่แก้แล้ว: ' + item.humanApprovedReply;

      div.appendChild(p1);
      div.appendChild(p2);
      div.appendChild(p3);
      list.appendChild(div);
    });
  }

  function exportLogsMd() {
    if (!state.logs.length) {
      byId('log-feedback').textContent = 'ยังไม่มีรายการใน Correction Log ให้ส่งออกครับ';
      return;
    }
    var today = new Date().toISOString().slice(0, 10);
    var lines = [
      '# Correction Log (' + today + ')',
      '',
      '> นำไฟล์นี้ไปวางคู่กับ Prompt 13 และ `.agents/skills/self-improving-coach/SKILL.md` เพื่ออัปเดตกฎสัปดาห์ละครั้ง (ห้ามมีชื่อ/เบอร์โทรลูกค้าจริง)',
      ''
    ];
    state.logs.forEach(function (item, idx) {
      lines.push('## เคส #' + (idx + 1) + ' — ' + item.reasonTag + ' (' + item.mode + ')');
      lines.push('- เวลา: ' + item.timestamp);
      lines.push('- ข้อความลูกค้า: ' + item.customerMessage);
      lines.push('- AI ร่างเดิม: ' + item.aiDraft);
      lines.push('- คำตอบที่อนุมัติ: ' + item.humanApprovedReply);
      lines.push('');
    });
    downloadFile('correction-log-' + today + '.md', lines.join('\n'), 'text/markdown;charset=utf-8');
  }

  function initTabs() {
    var btns = document.querySelectorAll('.tab-btn');
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-tab');
        btns.forEach(function (b) {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        document.querySelectorAll('.tab-panel').forEach(function (p) {
          p.classList.remove('active');
        });
        byId('panel-' + target).classList.add('active');
      });
    });
  }

  function initEvents() {
    byId('btn-load-sample').addEventListener('click', function () {
      state.rawRows = parseCsv(BUILTIN_SAMPLE_CSV);
      renderRfm();
    });

    byId('csv-file-input').addEventListener('change', function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        state.rawRows = parseCsv(String(reader.result || ''));
        renderRfm();
      };
      reader.readAsText(file, 'utf-8');
    });

    ['cycle-days-input', 'repeat-profit-input', 'rfm-segment-filter', 'rfm-temp-filter', 'rfm-search-input'].forEach(function (id) {
      byId(id).addEventListener('input', renderRfm);
      byId(id).addEventListener('change', renderRfm);
    });

    byId('btn-export-rfm-csv').addEventListener('click', exportRfmCsv);
    byId('btn-export-rfm-md').addEventListener('click', exportRfmMd);

    document.querySelectorAll('#script-presets .chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        document.querySelectorAll('#script-presets .chip').forEach(function (c) { c.classList.remove('active'); });
        chip.classList.add('active');
        state.activePreset = chip.getAttribute('data-preset');
        byId('script-editor').value = buildScriptTemplate(state.activePreset);
        renderScriptPreview();
      });
    });

    byId('btn-apply-script-vars').addEventListener('click', function () {
      byId('script-editor').value = buildScriptTemplate(state.activePreset);
      renderScriptPreview();
    });

    ['script-brand', 'script-editor'].forEach(function (id) {
      byId(id).addEventListener('input', renderScriptPreview);
    });

    byId('btn-copy-script').addEventListener('click', function () {
      var text = byId('script-editor').value;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          byId('script-feedback').textContent = 'คัดลอกสคริปต์ทั้งหมดแล้ว ✓';
        });
      } else {
        byId('script-feedback').textContent = 'กรุณาคัดลอกข้อความจากกล่องแก้ไขด้วย Ctrl+C / Cmd+C';
      }
    });

    byId('btn-export-script-md').addEventListener('click', function () {
      var brand = byId('script-brand').value.trim() || 'ร้านของเรา';
      var content = '# สคริปต์แชทมือถือ (' + brand + ')\n\n' + byId('script-editor').value;
      downloadFile('chat-script-' + state.activePreset + '.md', content, 'text/markdown;charset=utf-8');
    });

    document.querySelectorAll('#mode-selector .mode-card').forEach(function (card) {
      card.addEventListener('click', function () {
        document.querySelectorAll('#mode-selector .mode-card').forEach(function (c) { c.classList.remove('active'); });
        card.classList.add('active');
        state.operatingMode = card.getAttribute('data-mode');
        var labelMap = {
          study: 'โหมด: Study / Shadow',
          hybrid: 'โหมด: Hybrid 2-Min SLA',
          full: 'โหมด: Full AI'
        };
        byId('active-mode-badge').textContent = labelMap[state.operatingMode];
        evaluateSafety();
      });
    });

    byId('btn-toggle-368').addEventListener('click', function () {
      state.circuitBreaker368 = !state.circuitBreaker368;
      var btn = byId('btn-toggle-368');
      var badge = byId('circuit-badge');
      if (state.circuitBreaker368) {
        btn.classList.add('active');
        btn.textContent = 'จำลอง Error 368 Circuit Breaker: เปิดอยู่ (HARD-STOP)';
        badge.className = 'pill pill-danger';
        badge.textContent = 'ERROR 368 STOPPED';
      } else {
        btn.classList.remove('active');
        btn.textContent = 'จำลอง Error 368 Circuit Breaker: ปิดอยู่';
        badge.className = 'pill pill-safe';
        badge.textContent = 'DRY-RUN SAFE';
      }
      evaluateSafety();
    });

    document.querySelectorAll('#sandbox-quick-cases .chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        byId('sim-customer-msg').value = chip.getAttribute('data-msg');
        byId('sim-hours').value = chip.getAttribute('data-hours');
        byId('sim-tag').value = chip.getAttribute('data-tag');
        byId('sim-ai-draft').value = chip.getAttribute('data-draft');
        evaluateSafety();
      });
    });

    byId('btn-run-sim').addEventListener('click', evaluateSafety);

    byId('btn-save-log').addEventListener('click', function () {
      var reply = byId('log-human-reply').value.trim();
      if (!reply) {
        byId('log-feedback').textContent = 'กรุณาพิมพ์คำตอบที่แก้ไขแล้วก่อนกดบันทึกครับ';
        return;
      }
      state.logs.push({
        timestamp: new Date().toLocaleString('th-TH'),
        mode: state.operatingMode,
        customerMessage: byId('sim-customer-msg').value.trim(),
        aiDraft: byId('sim-ai-draft').value.trim(),
        humanApprovedReply: reply,
        reasonTag: byId('log-reason').value
      });
      saveLogs();
      renderLogs();
      byId('log-human-reply').value = '';
      byId('log-feedback').textContent = 'บันทึกเข้า Correction Log ในเครื่องแล้ว ✓';
    });

    byId('btn-clear-log').addEventListener('click', function () {
      state.logs = [];
      saveLogs();
      renderLogs();
      byId('log-feedback').textContent = 'ล้าง Correction Log เรียบร้อยแล้ว';
    });

    byId('btn-export-log-md').addEventListener('click', exportLogsMd);
  }

  function init() {
    initTabs();
    initEvents();
    loadLogs();
    renderLogs();
    state.rawRows = parseCsv(BUILTIN_SAMPLE_CSV);
    renderRfm();
    byId('script-editor').value = buildScriptTemplate(state.activePreset);
    renderScriptPreview();
    evaluateSafety();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})();
