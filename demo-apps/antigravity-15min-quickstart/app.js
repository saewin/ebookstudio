(function (root) {
  'use strict';

  var DEFAULT_UNIT_FIRST_INPUT = {
    price: 399,
    cogsShipping: 140,
    fixedCost: 40,
    adCap: 120,
    dailyBudget: 3600,
    paidUnits: 30,
    repeatUnits: 10,
  };

  var UNIT_FIRST_PRESETS = {
    standard: {
      id: 'standard',
      label: 'มาตรฐาน (Standard)',
      price: 399,
      cogsShipping: 140,
      fixedCost: 40,
      adCap: 120,
      dailyBudget: 3600,
      paidUnits: 30,
      repeatUnits: 10,
    },
    'red-alert': {
      id: 'red-alert',
      label: 'วันแอดแพง · Red Alert',
      price: 399,
      cogsShipping: 140,
      fixedCost: 40,
      adCap: 120,
      dailyBudget: 3600,
      paidUnits: 14,
      repeatUnits: 4,
    },
    'repeat-boom': {
      id: 'repeat-boom',
      label: 'ลูกค้าเก่าซื้อซ้ำปัง',
      price: 399,
      cogsShipping: 140,
      fixedCost: 40,
      adCap: 120,
      dailyBudget: 3600,
      paidUnits: 30,
      repeatUnits: 20,
    },
  };

  function round2(value) {
    if (!Number.isFinite(value)) return 0;
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  function sanitizeNonNegative(value, fallback) {
    if (value === undefined || value === null || value === '') {
      return fallback;
    }
    var num = Number(value);
    if (!Number.isFinite(num) || num < 0) {
      return 0;
    }
    return num;
  }

  function calculateUnitFirstMetrics(rawInput) {
    var input = rawInput || {};
    var price = sanitizeNonNegative(input.price, DEFAULT_UNIT_FIRST_INPUT.price);
    var cogsShipping = sanitizeNonNegative(input.cogsShipping, DEFAULT_UNIT_FIRST_INPUT.cogsShipping);
    var fixedCost = sanitizeNonNegative(input.fixedCost, DEFAULT_UNIT_FIRST_INPUT.fixedCost);
    var adCap = sanitizeNonNegative(input.adCap, DEFAULT_UNIT_FIRST_INPUT.adCap);
    var dailyBudget = sanitizeNonNegative(input.dailyBudget, DEFAULT_UNIT_FIRST_INPUT.dailyBudget);
    var paidUnits = sanitizeNonNegative(input.paidUnits, DEFAULT_UNIT_FIRST_INPUT.paidUnits);
    var repeatUnits = sanitizeNonNegative(input.repeatUnits, DEFAULT_UNIT_FIRST_INPUT.repeatUnits);

    var grossProfitPerUnit = round2(price - cogsShipping - fixedCost);
    var targetNetProfitPerUnit = round2(grossProfitPerUnit - adCap);

    var rawBreakEvenRoas = grossProfitPerUnit > 0 ? price / grossProfitPerUnit : 0;
    var rawTargetRoas = adCap > 0 ? price / adCap : 0;

    var breakEvenRoas = round2(rawBreakEvenRoas);
    var targetRoas = round2(rawTargetRoas);

    var totalUnits = round2(paidUnits + repeatUnits);
    var paidRevenue = round2(paidUnits * price);
    var repeatRevenue = round2(repeatUnits * price);
    var totalRevenue = round2(totalUnits * price);

    var paidGrossProfit = round2(paidUnits * grossProfitPerUnit);
    var repeatGrossProfit = round2(repeatUnits * grossProfitPerUnit);
    var totalGrossProfit = round2(totalUnits * grossProfitPerUnit);

    var rawPaidPoas = dailyBudget > 0 ? paidGrossProfit / dailyBudget : 0;
    var rawBlendedPoas = dailyBudget > 0 ? totalGrossProfit / dailyBudget : 0;
    var rawActualPaidRoas = dailyBudget > 0 ? paidRevenue / dailyBudget : 0;

    var paidPoas = round2(rawPaidPoas);
    var blendedPoas = round2(rawBlendedPoas);
    var actualPaidRoas = round2(rawActualPaidRoas);

    var actualCpa = paidUnits > 0 ? round2(dailyBudget / paidUnits) : 0;
    var actualBlendedCpa = totalUnits > 0 ? round2(dailyBudget / totalUnits) : 0;

    var paidNetProfit = round2(paidGrossProfit - dailyBudget);
    var dailyNetProfit = round2(totalGrossProfit - dailyBudget);
    var monthlyNetProfit = round2(dailyNetProfit * 30);

    var isRedAlert =
      dailyBudget > 0 &&
      (grossProfitPerUnit <= 0 || rawActualPaidRoas < rawBreakEvenRoas || rawPaidPoas < 1);

    var isMaskedAdLoss = dailyBudget > 0 && paidGrossProfit < dailyBudget && dailyNetProfit > 0;

    return {
      price: price,
      cogsShipping: cogsShipping,
      fixedCost: fixedCost,
      adCap: adCap,
      dailyBudget: dailyBudget,
      paidUnits: paidUnits,
      repeatUnits: repeatUnits,
      totalUnits: totalUnits,
      grossProfitPerUnit: grossProfitPerUnit,
      targetNetProfitPerUnit: targetNetProfitPerUnit,
      breakEvenRoas: breakEvenRoas,
      targetRoas: targetRoas,
      paidRevenue: paidRevenue,
      repeatRevenue: repeatRevenue,
      totalRevenue: totalRevenue,
      paidGrossProfit: paidGrossProfit,
      repeatGrossProfit: repeatGrossProfit,
      totalGrossProfit: totalGrossProfit,
      paidPoas: paidPoas,
      blendedPoas: blendedPoas,
      actualPaidRoas: actualPaidRoas,
      actualCpa: actualCpa,
      actualBlendedCpa: actualBlendedCpa,
      paidNetProfit: paidNetProfit,
      dailyNetProfit: dailyNetProfit,
      monthlyNetProfit: monthlyNetProfit,
      isRedAlert: Boolean(isRedAlert),
      isMaskedAdLoss: Boolean(isMaskedAdLoss),
    };
  }

  function fmtBaht(num) {
    var rounded = Math.round(num * 100) / 100;
    var isInt = Math.abs(rounded - Math.round(rounded)) < 0.001;
    return rounded.toLocaleString('en-US', {
      minimumFractionDigits: isInt ? 0 : 2,
      maximumFractionDigits: isInt ? 0 : 2,
    });
  }

  function fmtRatio(num) {
    return (Number.isFinite(num) ? num : 0).toFixed(2) + 'x';
  }

  function buildLineSummaryText(metrics, options) {
    var opts = options || {};
    var productName = (opts.productName || 'สินค้าหลัก OnePersonCEO').trim();
    var m = metrics || calculateUnitFirstMetrics(DEFAULT_UNIT_FIRST_INPUT);

    var statusLine = m.isRedAlert
      ? '🚨 RED ALERT: แอดลูกค้าใหม่ต่ำกว่าจุดคุ้มทุน!'
      : '✅ สถานะแอดแข็งแรง: กำไรเหนือจุดคุ้มทุน';

    var lines = [
      '📊 สรุป Unit-First & เป้าต่อวัน — ' + productName,
      statusLine,
      '',
      '1) ผ่าเงินในสินค้า 1 ชิ้น:',
      '• ราคาขาย ' + fmtBaht(m.price) + ' บ. = สินค้า+ส่ง ' + fmtBaht(m.cogsShipping) + ' + Fixed ' + fmtBaht(m.fixedCost) + ' + เพดานแอด ' + fmtBaht(m.adCap) + ' + กำไรเป้า ' + fmtBaht(m.targetNetProfitPerUnit) + ' บ.',
      '• กำไรขั้นต้น/ชิ้น: ' + fmtBaht(m.grossProfitPerUnit) + ' บ.',
      '• Break-even ROAS: ' + fmtRatio(m.breakEvenRoas) + ' (ค่าแอดคุ้มทุน ' + fmtBaht(m.grossProfitPerUnit) + ' บ./ชิ้น)',
      '• Target ROAS: ' + fmtRatio(m.targetRoas) + ' (ค่าแอด ' + fmtBaht(m.adCap) + ' บ./ชิ้น เหลือกำไร ' + fmtBaht(m.targetNetProfitPerUnit) + ' บ.)',
      '',
      '2) แผนหน้างานต่อวัน (Daily Action):',
      '• งบยิงแอด: ' + fmtBaht(m.dailyBudget) + ' บ./วัน',
      '• ขายลูกค้าใหม่จากแอด: ' + fmtBaht(m.paidUnits) + ' ชิ้น/วัน (CPA จริง ' + fmtBaht(m.actualCpa) + ' บ. vs เพดาน ' + fmtBaht(m.adCap) + ' บ.)',
      '• ลูกค้าเก่าซื้อซ้ำฟรี: ' + fmtBaht(m.repeatUnits) + ' ชิ้น/วัน (กำไรเพิ่มฟรี ' + fmtBaht(m.repeatGrossProfit) + ' บ.)',
      '• Paid ROAS จริง: ' + fmtRatio(m.actualPaidRoas) + ' | Paid POAS: ' + fmtRatio(m.paidPoas) + ' | Blended POAS: ' + fmtRatio(m.blendedPoas),
      '• กำไรสุทธิจริง: ' + fmtBaht(m.dailyNetProfit) + ' บ./วัน (' + fmtBaht(m.monthlyNetProfit) + ' บ./เดือน)',
    ];

    if (m.isMaskedAdLoss) {
      lines.push('');
      lines.push(
        '⚠️ ระวังกำไรลวงตา (Masked Ad Loss): ฝั่งแอดขาดทุน ' +
          fmtBaht(m.paidNetProfit) +
          ' บ./วัน แต่ลูกค้าเก่าซื้อซ้ำฟรีช่วยพยุงให้ยอดรวมเป็น +' +
          fmtBaht(m.dailyNetProfit) +
          ' บ./วัน — ให้ทีม Digital Marketing รีบคุมงบหรือเปลี่ยนครีเอทีฟทันที'
      );
    } else if (m.isRedAlert) {
      lines.push('');
      lines.push('⚠️ สั่งทีม Digital Marketing ตรวจครีเอทีฟและคุม CPA ไม่ให้เกิน ' + fmtBaht(m.adCap) + ' บ./ชิ้น ทันที');
    }

    lines.push('');
    lines.push('— สรุปจาก OnePersonCEO Mini Profit & Idea Desk (เสวิญ · อาจารย์โอ๋)');
    return lines.join('\n');
  }

  function buildDailyBriefMarkdown(metrics, options) {
    var opts = options || {};
    var productName = (opts.productName || 'สินค้าหลัก OnePersonCEO').trim();
    var ideas = Array.isArray(opts.ideas) ? opts.ideas : [];
    var dateStr = opts.dateStr || new Date().toISOString().slice(0, 10);
    var m = metrics || calculateUnitFirstMetrics(DEFAULT_UNIT_FIRST_INPUT);

    var lines = [
      '# Daily CEO Brief — ' + productName + ' (' + dateStr + ')',
      '',
      '> สร้างจาก **OnePersonCEO Mini Profit & Idea Desk** · แบรนด์ **เสวิญ (Saewin · OnePersonCEO)** · เวิร์กช็อป **อาจารย์โอ๋**',
      '',
      '## 1. สถานะสุขภาพแอดวันนี้',
      m.isRedAlert
        ? '- **🚨 RED ALERT:** Paid ROAS จริง (`' +
          fmtRatio(m.actualPaidRoas) +
          '`) ต่ำกว่า Break-even ROAS (`' +
          fmtRatio(m.breakEvenRoas) +
          '`) หรือ Paid POAS (`' +
          fmtRatio(m.paidPoas) +
          '`) ต่ำกว่า `1.00x`'
        : '- **✅ แข็งแรง (Healthy):** Paid ROAS จริง (`' +
          fmtRatio(m.actualPaidRoas) +
          '`) เหนือจุดคุ้มทุน (`' +
          fmtRatio(m.breakEvenRoas) +
          '`) และ Paid POAS (`' +
          fmtRatio(m.paidPoas) +
          '`) ทำกำไรจริง',
    ];

    if (m.isMaskedAdLoss) {
      lines.push(
        '- **⚠️ กำไรลวงตา (Masked Ad Loss):** เฉพาะฝั่งลูกค้าใหม่จากแอดขาดทุน `' +
          fmtBaht(m.paidNetProfit) +
          ' บ./วัน` (CPA จริง `' +
          fmtBaht(m.actualCpa) +
          ' บ.` เกินเพดาน `' +
          fmtBaht(m.adCap) +
          ' บ.`) แต่ได้ลูกค้าเก่าซื้อซ้ำฟรี `' +
          fmtBaht(m.repeatUnits) +
          ' ชิ้น` มาช่วยพยุงยอดรวม'
      );
    }

    lines.push(
      '',
      '## 2. ผ่าเงินในสินค้า 1 ชิ้น (Per-Unit Baht Breakdown)',
      '| รายการต่อ 1 ชิ้น | จำนวน (บาท) | หมายเหตุ |',
      '| :--- | ---: | :--- |',
      '| ราคาขาย | ' + fmtBaht(m.price) + ' | รายรับต่อ 1 ชิ้น |',
      '| ต้นทุนสินค้า + ค่าส่ง | -' + fmtBaht(m.cogsShipping) + ' | ต้นทุนผันแปรหลัก |',
      '| Fixed Cost เฉลี่ย/ชิ้น | -' + fmtBaht(m.fixedCost) + ' | ค่าบริหาร/ระบบ/แพ็ก |',
      '| **กำไรขั้นต้น/ชิ้น (ก่อนหักแอด)** | **' + fmtBaht(m.grossProfitPerUnit) + '** | เพดานค่าแอดคุ้มทุน (Break-even ROAS `' + fmtRatio(m.breakEvenRoas) + '`) |',
      '| เพดานค่าแอดตามแผน | -' + fmtBaht(m.adCap) + ' | Target ROAS `' + fmtRatio(m.targetRoas) + '` |',
      '| **กำไรสุทธิเป้าหมาย/ชิ้น** | **' + fmtBaht(m.targetNetProfitPerUnit) + '** | เงินเหลือต่อชิ้นเมื่อคุม CPA ตามเพดาน |',
      '',
      '## 3. เป้าหน้างานต่อวัน (Daily Action Numbers)',
      '- **งบยิงแอดต่อวัน:** `' + fmtBaht(m.dailyBudget) + ' บ./วัน`',
      '- **ลูกค้าใหม่จากแอด:** `' + fmtBaht(m.paidUnits) + ' ชิ้น/วัน` (ยอดขาย `' + fmtBaht(m.paidRevenue) + ' บ.` | กำไรขั้นต้น `' + fmtBaht(m.paidGrossProfit) + ' บ.` | CPA จริง `' + fmtBaht(m.actualCpa) + ' บ./ชิ้น`)',
      '- **ลูกค้าเก่าซื้อซ้ำฟรี:** `' + fmtBaht(m.repeatUnits) + ' ชิ้น/วัน` (กำไรขั้นต้นเพิ่มฟรี `' + fmtBaht(m.repeatGrossProfit) + ' บ.` ไม่ต้องจ่ายค่าแอดและไม่เสียค่าธรรมเนียมเพิ่มให้แพลตฟอร์มตลาดกลาง (Marketplace))',
      '- **Paid POAS:** `' + fmtRatio(m.paidPoas) + '` *(ยิงแอด 1 บ. ได้กำไรขั้นต้นจากลูกค้าใหม่คืน ' + fmtRatio(m.paidPoas).replace('x', '') + ' บ.)*',
      '- **Blended POAS:** `' + fmtRatio(m.blendedPoas) + '` *(ภาพรวมทั้งร้านเมื่อรวมลูกค้าซื้อซ้ำฟรี)*',
      '- **กำไรสุทธิจริง:** **`' + fmtBaht(m.dailyNetProfit) + ' บ./วัน`** (**`' + fmtBaht(m.monthlyNetProfit) + ' บ./เดือน`** บนฐาน 30 วัน)',
      '',
      '## 4. รายการสมองที่ 2 (P.A.R.A. Quick Idea Pad)'
    );

    if (ideas.length === 0) {
      lines.push('- *(ยังไม่มีรายการใน P.A.R.A. Idea Pad)*');
    } else {
      var cats = ['Projects', 'Areas', 'Resources', 'Archives'];
      cats.forEach(function (cat) {
        var group = ideas.filter(function (item) {
          return item.category === cat;
        });
        if (group.length > 0) {
          lines.push('### ' + cat + ' (' + group.length + ')');
          group.forEach(function (item) {
            lines.push('- ' + item.text);
          });
          lines.push('');
        }
      });
    }

    return lines.join('\n');
  }

  // Export for Node.js & Browser
  root.calculateUnitFirstMetrics = calculateUnitFirstMetrics;
  root.UNIT_FIRST_PRESETS = UNIT_FIRST_PRESETS;
  root.DEFAULT_UNIT_FIRST_INPUT = DEFAULT_UNIT_FIRST_INPUT;
  root.buildDailyBriefMarkdown = buildDailyBriefMarkdown;
  root.buildLineSummaryText = buildLineSummaryText;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      calculateUnitFirstMetrics: calculateUnitFirstMetrics,
      UNIT_FIRST_PRESETS: UNIT_FIRST_PRESETS,
      DEFAULT_UNIT_FIRST_INPUT: DEFAULT_UNIT_FIRST_INPUT,
      buildDailyBriefMarkdown: buildDailyBriefMarkdown,
      buildLineSummaryText: buildLineSummaryText,
    };
  }

  // Browser UI Bootstrap (skipped automatically in Node.js)
  if (typeof document === 'undefined') {
    return;
  }

  var STORAGE_IDEAS_KEY = 'onepersonceo_mini_desk_para_ideas_v1';
  var STORAGE_SEEDED_KEY = 'onepersonceo_mini_desk_para_seeded_v1';
  var PARA_CATEGORIES = ['Projects', 'Areas', 'Resources', 'Archives'];

  var SAMPLE_IDEAS = [
    {
      id: 'seed-1',
      category: 'Projects',
      text: 'ถ่ายคลิป Hook ใหม่ 3 มุม ให้ทีม Digital Marketing ลด CPA จาก 160 บ. ลงมาที่เพดาน 120 บ./ชิ้น',
      createdAt: 'ตัวอย่างเริ่มต้น',
    },
    {
      id: 'seed-2',
      category: 'Areas',
      text: 'เช็ก Paid POAS กับ Blended POAS ทุก 10:00 น. กันภาวะกำไรลวงตา (Masked Ad Loss)',
      createdAt: 'ตัวอย่างเริ่มต้น',
    },
    {
      id: 'seed-3',
      category: 'Resources',
      text: 'ทำแคมเปญทักลูกค้าเก่าทาง LINE OA กระตุ้นซื้อซ้ำฟรี ลดค่าธรรมเนียมแพลตฟอร์มตลาดกลาง (Marketplace)',
      createdAt: 'ตัวอย่างเริ่มต้น',
    },
  ];

  function safeReadStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeWriteStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  function initApp() {
    // Elements: P.A.R.A.
    var ideaForm = document.getElementById('ideaForm');
    var ideaCatButtons = Array.from(document.querySelectorAll('.para-cat-btn'));
    var ideaTextInput = document.getElementById('ideaTextInput');
    var ideaErrorMsg = document.getElementById('ideaErrorMsg');
    var filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    var ideaListEl = document.getElementById('ideaList');
    var ideaCountBadge = document.getElementById('ideaCountBadge');
    var seedIdeasBtn = document.getElementById('seedIdeasBtn');
    var requestClearIdeasBtn = document.getElementById('requestClearIdeasBtn');
    var confirmClearIdeasBtn = document.getElementById('confirmClearIdeasBtn');

    // Elements: Calculator & Presets
    var presetButtons = Array.from(document.querySelectorAll('.preset-btn'));
    var resetPresetBtn = document.getElementById('resetPresetBtn');
    var productNameInput = document.getElementById('productNameInput');
    var priceInput = document.getElementById('priceInput');
    var cogsInput = document.getElementById('cogsInput');
    var fixedCostInput = document.getElementById('fixedCostInput');
    var adCapInput = document.getElementById('adCapInput');
    var dailyBudgetInput = document.getElementById('dailyBudgetInput');
    var paidUnitsInput = document.getElementById('paidUnitsInput');
    var repeatUnitsInput = document.getElementById('repeatUnitsInput');

    // Elements: Health Banner
    var healthBanner = document.getElementById('healthBanner');
    var healthBadge = document.getElementById('healthBadge');
    var healthTitle = document.getElementById('healthTitle');
    var healthDetail = document.getElementById('healthDetail');

    // Elements: Unit Breakdown
    var unitEquationText = document.getElementById('unitEquationText');
    var barCogs = document.getElementById('barCogs');
    var barFixed = document.getElementById('barFixed');
    var barAd = document.getElementById('barAd');
    var barNet = document.getElementById('barNet');
    var legendCogs = document.getElementById('legendCogs');
    var legendFixed = document.getElementById('legendFixed');
    var legendAd = document.getElementById('legendAd');
    var legendNet = document.getElementById('legendNet');
    var grossProfitUnitVal = document.getElementById('grossProfitUnitVal');
    var targetNetUnitVal = document.getElementById('targetNetUnitVal');
    var breakEvenRoasVal = document.getElementById('breakEvenRoasVal');
    var breakEvenRoasSub = document.getElementById('breakEvenRoasSub');
    var targetRoasVal = document.getElementById('targetRoasVal');
    var targetRoasSub = document.getElementById('targetRoasSub');

    // Elements: Daily Action Numbers
    var dailyUnitsSummary = document.getElementById('dailyUnitsSummary');
    var dailyProfitCard = document.getElementById('dailyProfitCard');
    var dailyNetProfitVal = document.getElementById('dailyNetProfitVal');
    var dailyProfitFormula = document.getElementById('dailyProfitFormula');
    var monthlyNetProfitVal = document.getElementById('monthlyNetProfitVal');
    var monthlyRevenueSub = document.getElementById('monthlyRevenueSub');
    var paidPoasVal = document.getElementById('paidPoasVal');
    var paidPoasSub = document.getElementById('paidPoasSub');
    var blendedPoasVal = document.getElementById('blendedPoasVal');
    var blendedPoasSub = document.getElementById('blendedPoasSub');
    var actualRoasCpaVal = document.getElementById('actualRoasCpaVal');
    var actualRoasCpaSub = document.getElementById('actualRoasCpaSub');

    // Elements: Export, Toast & Dialogs
    var exportMdBtn = document.getElementById('exportMdBtn');
    var copyLineBtn = document.getElementById('copyLineBtn');
    var previewBriefBtn = document.getElementById('previewBriefBtn');
    var openGuideBtn = document.getElementById('openGuideBtn');
    var briefPreviewTextarea = document.getElementById('briefPreviewTextarea');
    var copyFromDialogBtn = document.getElementById('copyFromDialogBtn');
    var downloadFromDialogBtn = document.getElementById('downloadFromDialogBtn');
    var toastEl = document.getElementById('toast');
    var toastTextEl = document.getElementById('toastText');

    var selectedCategory = 'Projects';
    var activeFilter = 'ALL';
    var activePresetId = 'standard';
    var ideas = loadInitialIdeas();
    var lastMetrics = calculateUnitFirstMetrics(DEFAULT_UNIT_FIRST_INPUT);

    function showToast(message) {
      toastTextEl.textContent = message;
      toastEl.classList.remove('hidden');
      window.clearTimeout(showToast._timer);
      showToast._timer = window.setTimeout(function () {
        toastEl.classList.add('hidden');
      }, 3000);
    }

    function loadInitialIdeas() {
      var raw = safeReadStorage(STORAGE_IDEAS_KEY);
      if (raw !== null) {
        try {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            return parsed.filter(function (it) {
              return it && typeof it.text === 'string' && PARA_CATEGORIES.indexOf(it.category) !== -1;
            });
          }
        } catch {
          // ignore malformed storage
        }
      }

      var wasSeeded = safeReadStorage(STORAGE_SEEDED_KEY);
      if (!wasSeeded) {
        safeWriteStorage(STORAGE_SEEDED_KEY, '1');
        safeWriteStorage(STORAGE_IDEAS_KEY, JSON.stringify(SAMPLE_IDEAS));
        return SAMPLE_IDEAS.slice();
      }
      return [];
    }

    function saveIdeas() {
      safeWriteStorage(STORAGE_IDEAS_KEY, JSON.stringify(ideas));
    }

    function updateIdeaCounts() {
      ideaCountBadge.textContent = ideas.length + ' รายการ';
      var countAllEl = document.querySelector('[data-count="ALL"]');
      if (countAllEl) countAllEl.textContent = String(ideas.length);

      PARA_CATEGORIES.forEach(function (cat) {
        var el = document.querySelector('[data-count="' + cat + '"]');
        if (el) {
          var n = ideas.filter(function (it) {
            return it.category === cat;
          }).length;
          el.textContent = String(n);
        }
      });
    }

    function renderIdeas() {
      updateIdeaCounts();
      ideaListEl.textContent = '';

      var visible =
        activeFilter === 'ALL'
          ? ideas
          : ideas.filter(function (it) {
              return it.category === activeFilter;
            });

      if (visible.length === 0) {
        var emptyEl = document.createElement('div');
        emptyEl.className = 'empty-state';
        emptyEl.textContent =
          activeFilter === 'ALL'
            ? 'ยังไม่มีไอเดียใน P.A.R.A. — พิมพ์ด้านบนหรือกด “ใส่ตัวอย่าง” เพื่อเริ่มต้น'
            : 'ยังไม่มีรายการในหมวด ' + activeFilter;
        ideaListEl.appendChild(emptyEl);
        return;
      }

      visible.forEach(function (item) {
        var card = document.createElement('article');
        card.className = 'idea-card';

        var topRow = document.createElement('div');
        topRow.className = 'idea-card-top';

        var pill = document.createElement('span');
        pill.className = 'para-pill para-pill-' + item.category;
        pill.textContent = item.category;

        var timeSpan = document.createElement('span');
        timeSpan.className = 'idea-time';
        timeSpan.textContent = item.createdAt || 'บันทึกแล้ว';

        topRow.appendChild(pill);
        topRow.appendChild(timeSpan);

        var bodyP = document.createElement('p');
        bodyP.className = 'idea-text';
        bodyP.textContent = item.text;

        var actionRow = document.createElement('div');
        actionRow.className = 'idea-card-actions';

        var moveSelect = document.createElement('select');
        moveSelect.className = 'idea-move-select';
        moveSelect.setAttribute('aria-label', 'ย้ายหมวด P.A.R.A.');
        PARA_CATEGORIES.forEach(function (cat) {
          var opt = document.createElement('option');
          opt.value = cat;
          opt.textContent = 'ย้ายไป: ' + cat;
          if (cat === item.category) opt.selected = true;
          moveSelect.appendChild(opt);
        });
        moveSelect.addEventListener('change', function () {
          item.category = moveSelect.value;
          saveIdeas();
          renderIdeas();
          showToast('ย้ายไอเดียไปที่ ' + item.category + ' แล้ว');
        });

        var deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'btn-ghost-danger-sm';
        deleteBtn.textContent = 'ลบ';
        deleteBtn.addEventListener('click', function () {
          ideas = ideas.filter(function (it) {
            return it.id !== item.id;
          });
          saveIdeas();
          renderIdeas();
          showToast('ลบรายการออกจาก P.A.R.A. แล้ว');
        });

        actionRow.appendChild(moveSelect);
        actionRow.appendChild(deleteBtn);

        card.appendChild(topRow);
        card.appendChild(bodyP);
        card.appendChild(actionRow);
        ideaListEl.appendChild(card);
      });
    }

    // Category buttons
    ideaCatButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedCategory = btn.dataset.category || 'Projects';
        ideaCatButtons.forEach(function (b) {
          var isMatch = b === btn;
          b.classList.toggle('active', isMatch);
          b.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        });
      });
    });

    // Filter buttons
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeFilter = btn.dataset.filter || 'ALL';
        filterButtons.forEach(function (b) {
          var isMatch = b === btn;
          b.classList.toggle('active', isMatch);
          b.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        });
        renderIdeas();
      });
    });

    // Add idea
    ideaForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var text = ideaTextInput.value.trim();
      if (!text) {
        ideaErrorMsg.textContent = 'กรุณาพิมพ์ไอเดียหรือสิ่งที่ต้องทำก่อนกดบันทึก';
        ideaErrorMsg.classList.remove('hidden');
        ideaTextInput.focus();
        return;
      }

      ideaErrorMsg.classList.add('hidden');
      var nowLabel = new Date().toLocaleTimeString('th-TH', {
        hour: '2-digit',
        minute: '2-digit',
      });

      ideas.unshift({
        id: 'idea-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        category: selectedCategory,
        text: text,
        createdAt: 'วันนี้ ' + nowLabel + ' น.',
      });

      ideaTextInput.value = '';
      saveIdeas();
      renderIdeas();
      showToast('บันทึกเข้าหมวด ' + selectedCategory + ' แล้ว');
    });

    ideaTextInput.addEventListener('keydown', function (event) {
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault();
        ideaForm.requestSubmit();
      }
    });

    seedIdeasBtn.addEventListener('click', function () {
      var existingTexts = {};
      ideas.forEach(function (it) {
        existingTexts[it.text] = true;
      });
      var added = 0;
      SAMPLE_IDEAS.forEach(function (sample) {
        if (!existingTexts[sample.text]) {
          ideas.push({
            id: 'seed-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
            category: sample.category,
            text: sample.text,
            createdAt: sample.createdAt,
          });
          added += 1;
        }
      });
      saveIdeas();
      renderIdeas();
      showToast(added > 0 ? 'เพิ่มตัวอย่าง P.A.R.A. แล้ว ' + added + ' รายการ' : 'มีรายการตัวอย่างครบแล้ว');
    });

    // Native Dialog helpers
    function openNativeDialog(dialogId) {
      var dlg = document.getElementById(dialogId);
      if (dlg && typeof dlg.showModal === 'function') {
        dlg.showModal();
      }
    }

    function closeNativeDialog(dialogId) {
      var dlg = document.getElementById(dialogId);
      if (dlg && typeof dlg.close === 'function' && dlg.open) {
        dlg.close();
      }
    }

    document.querySelectorAll('[data-close-dialog]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeNativeDialog(btn.getAttribute('data-close-dialog'));
      });
    });

    document.querySelectorAll('dialog.native-dialog').forEach(function (dlg) {
      dlg.addEventListener('click', function (event) {
        if (event.target === dlg) {
          dlg.close();
        }
      });
    });

    openGuideBtn.addEventListener('click', function () {
      openNativeDialog('guideDialog');
    });

    requestClearIdeasBtn.addEventListener('click', function () {
      if (ideas.length === 0) {
        showToast('ไม่มีรายการให้ล้าง');
        return;
      }
      openNativeDialog('clearIdeasDialog');
    });

    confirmClearIdeasBtn.addEventListener('click', function () {
      ideas = [];
      saveIdeas();
      renderIdeas();
      closeNativeDialog('clearIdeasDialog');
      showToast('ล้างรายการ P.A.R.A. ทั้งหมดแล้ว');
    });

    // Calculator Input Reading & Rendering
    function readInputObject() {
      function numOrZero(el) {
        if (!el || el.value === '') return 0;
        var v = Number(el.value);
        return Number.isFinite(v) && v >= 0 ? v : 0;
      }
      return {
        price: numOrZero(priceInput),
        cogsShipping: numOrZero(cogsInput),
        fixedCost: numOrZero(fixedCostInput),
        adCap: numOrZero(adCapInput),
        dailyBudget: numOrZero(dailyBudgetInput),
        paidUnits: numOrZero(paidUnitsInput),
        repeatUnits: numOrZero(repeatUnitsInput),
      };
    }

    function updatePresetButtonsUI(presetKey) {
      activePresetId = presetKey || '';
      presetButtons.forEach(function (btn) {
        var isMatch = btn.dataset.preset === activePresetId;
        btn.classList.toggle('active', isMatch);
        btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
      });
    }

    function applyPreset(presetKey, silent) {
      var preset = UNIT_FIRST_PRESETS[presetKey] || UNIT_FIRST_PRESETS.standard;
      priceInput.value = String(preset.price);
      cogsInput.value = String(preset.cogsShipping);
      fixedCostInput.value = String(preset.fixedCost);
      adCapInput.value = String(preset.adCap);
      dailyBudgetInput.value = String(preset.dailyBudget);
      paidUnitsInput.value = String(preset.paidUnits);
      repeatUnitsInput.value = String(preset.repeatUnits);

      updatePresetButtonsUI(preset.id);
      recalculateAndRender();
      if (!silent) {
        showToast('โหลดสถานการณ์: ' + preset.label);
      }
    }

    function recalculateAndRender() {
      var m = calculateUnitFirstMetrics(readInputObject());
      lastMetrics = m;

      // Per-Unit Equation & Bar
      unitEquationText.textContent =
        fmtBaht(m.price) +
        ' = ' +
        fmtBaht(m.cogsShipping) +
        ' + ' +
        fmtBaht(m.fixedCost) +
        ' + ' +
        fmtBaht(m.adCap) +
        ' + ' +
        fmtBaht(m.targetNetProfitPerUnit) +
        ' บ.';

      var base = m.price > 0 ? m.price : 1;
      var pctCogs = Math.max(0, Math.min(100, (m.cogsShipping / base) * 100));
      var pctFixed = Math.max(0, Math.min(100 - pctCogs, (m.fixedCost / base) * 100));
      var pctAd = Math.max(0, Math.min(100 - pctCogs - pctFixed, (m.adCap / base) * 100));
      var pctNet = Math.max(0, 100 - pctCogs - pctFixed - pctAd);

      barCogs.style.width = pctCogs.toFixed(1) + '%';
      barFixed.style.width = pctFixed.toFixed(1) + '%';
      barAd.style.width = pctAd.toFixed(1) + '%';
      barNet.style.width = pctNet.toFixed(1) + '%';

      legendCogs.textContent = fmtBaht(m.cogsShipping) + ' บ.';
      legendFixed.textContent = fmtBaht(m.fixedCost) + ' บ.';
      legendAd.textContent = fmtBaht(m.adCap) + ' บ.';
      legendNet.textContent = fmtBaht(m.targetNetProfitPerUnit) + ' บ.';

      grossProfitUnitVal.textContent = fmtBaht(m.grossProfitPerUnit) + ' บ.';
      grossProfitUnitVal.className = 'kpi-value ' + (m.grossProfitPerUnit <= 0 ? 'kpi-red' : '');

      targetNetUnitVal.textContent = fmtBaht(m.targetNetProfitPerUnit) + ' บ.';
      targetNetUnitVal.className =
        'kpi-value ' + (m.targetNetProfitPerUnit < 0 ? 'kpi-red' : 'kpi-emerald');

      breakEvenRoasVal.textContent = fmtRatio(m.breakEvenRoas);
      breakEvenRoasSub.textContent =
        m.grossProfitPerUnit > 0
          ? 'ค่าแอดคุ้มทุน ' + fmtBaht(m.grossProfitPerUnit) + ' บ./ชิ้น (เหลือ 0 บ.)'
          : 'กำไรขั้นต้นติดลบ/เป็น 0 — ขาดทุนตั้งแต่ยังไม่ยิงแอด';

      targetRoasVal.textContent = fmtRatio(m.targetRoas);
      targetRoasSub.textContent =
        'ค่าแอด ' + fmtBaht(m.adCap) + ' บ./ชิ้น (เหลือ ' + fmtBaht(m.targetNetProfitPerUnit) + ' บ.)';

      // Daily Action Numbers
      dailyUnitsSummary.textContent =
        'รวม ' + fmtBaht(m.totalUnits) + ' ชิ้น/วัน (ใหม่ ' + fmtBaht(m.paidUnits) + ' + ซ้ำฟรี ' + fmtBaht(m.repeatUnits) + ')';

      dailyNetProfitVal.textContent = fmtBaht(m.dailyNetProfit) + ' บ./วัน';
      dailyProfitFormula.textContent =
        'กำไรขั้นต้นรวม ' + fmtBaht(m.totalGrossProfit) + ' บ. − งบแอด ' + fmtBaht(m.dailyBudget) + ' บ.';

      dailyProfitCard.classList.remove('is-warning', 'is-loss');
      if (m.dailyNetProfit < 0) {
        dailyProfitCard.classList.add('is-loss');
      } else if (m.isMaskedAdLoss || m.isRedAlert) {
        dailyProfitCard.classList.add('is-warning');
      }

      monthlyNetProfitVal.textContent = fmtBaht(m.monthlyNetProfit) + ' บ./เดือน';
      monthlyRevenueSub.textContent =
        'ยอดขายรวม ' + fmtBaht(m.totalRevenue) + ' บ./วัน · ' + fmtBaht(m.totalRevenue * 30) + ' บ./เดือน';

      paidPoasVal.textContent = fmtRatio(m.paidPoas);
      paidPoasVal.className = 'kpi-value ' + (m.dailyBudget > 0 && m.paidPoas < 1 ? 'kpi-red' : 'kpi-emerald');
      paidPoasSub.textContent =
        'กำไรขั้นต้นแอด ' + fmtBaht(m.paidGrossProfit) + ' บ. ÷ งบ ' + fmtBaht(m.dailyBudget) + ' บ.';

      blendedPoasVal.textContent = fmtRatio(m.blendedPoas);
      blendedPoasVal.className = 'kpi-value ' + (m.dailyBudget > 0 && m.blendedPoas < 1 ? 'kpi-red' : 'kpi-blue');
      blendedPoasSub.textContent =
        'กำไรขั้นต้นรวม ' + fmtBaht(m.totalGrossProfit) + ' บ. ÷ งบ ' + fmtBaht(m.dailyBudget) + ' บ.';

      actualRoasCpaVal.textContent = fmtRatio(m.actualPaidRoas) + ' · ' + fmtBaht(m.actualCpa) + ' บ.';
      actualRoasCpaVal.className =
        'kpi-value ' + (m.isRedAlert ? 'kpi-red' : 'kpi-blue');
      actualRoasCpaSub.textContent =
        'ยอดขายแอด ' + fmtBaht(m.paidRevenue) + ' บ. · เพดาน CPA ' + fmtBaht(m.adCap) + ' บ.';

      // Health / Red Alert Banner
      if (m.isRedAlert) {
        healthBanner.classList.remove('health-ok');
        healthBanner.classList.add('health-red');
        healthBadge.textContent = 'RED ALERT';

        if (m.isMaskedAdLoss) {
          healthTitle.textContent =
            'แอดลูกค้าใหม่ขาดทุนจริง (Paid ROAS ' +
            fmtRatio(m.actualPaidRoas) +
            ' < จุดคุ้มทุน ' +
            fmtRatio(m.breakEvenRoas) +
            ' | Paid POAS ' +
            fmtRatio(m.paidPoas) +
            ') — ระวังกำไรลวงตา!';
          healthDetail.textContent =
            'ยอดรวมทั้งวันยังดูมีกำไรสุทธิ +' +
            fmtBaht(m.dailyNetProfit) +
            ' บ. เพราะลูกค้าเก่าซื้อซ้ำฟรี ' +
            fmtBaht(m.repeatUnits) +
            ' ชิ้นช่วยพยุงอยู่ แต่เฉพาะฝั่งแอดขาดทุน ' +
            fmtBaht(m.paidNetProfit) +
            ' บ./วัน (CPA จริง ' +
            fmtBaht(m.actualCpa) +
            ' บ. เกินเพดาน ' +
            fmtBaht(m.adCap) +
            ' บ.) ให้สั่งทีม Digital Marketing ปรับแอดทันที';
        } else {
          healthTitle.textContent =
            'แอดต่ำกว่าจุดคุ้มทุน (Paid ROAS ' +
            fmtRatio(m.actualPaidRoas) +
            ' vs คุ้มทุน ' +
            fmtRatio(m.breakEvenRoas) +
            ' | Paid POAS ' +
            fmtRatio(m.paidPoas) +
            ')';
          healthDetail.textContent =
            'เฉพาะฝั่งแอดได้กำไรขั้นต้น ' +
            fmtBaht(m.paidGrossProfit) +
            ' บ. เทียบงบ ' +
            fmtBaht(m.dailyBudget) +
            ' บ. (CPA จริง ' +
            fmtBaht(m.actualCpa) +
            ' บ./ชิ้น) — หยุดเติมงบและเช็กต้นทุน/ครีเอทีฟก่อนขยายต่อ';
        }
      } else {
        healthBanner.classList.remove('health-red');
        healthBanner.classList.add('health-ok');
        healthBadge.textContent = 'สถานะแข็งแรง';
        healthTitle.textContent =
          'แอดทำกำไรเหนือจุดคุ้มทุน — Paid ROAS ' +
          fmtRatio(m.actualPaidRoas) +
          ' (ผ่าน ' +
          fmtRatio(m.breakEvenRoas) +
          ') · Paid POAS ' +
          fmtRatio(m.paidPoas);
        healthDetail.textContent =
          'CPA จริง ' +
          fmtBaht(m.actualCpa) +
          ' บ./ชิ้น (เพดาน ' +
          fmtBaht(m.adCap) +
          ' บ.) เหลือกำไรสุทธิรวม ' +
          fmtBaht(m.dailyNetProfit) +
          ' บ./วัน (' +
          fmtBaht(m.monthlyNetProfit) +
          ' บ./เดือน)';
      }
    }

    // Wire preset buttons & numeric inputs
    presetButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyPreset(btn.dataset.preset, false);
      });
    });

    resetPresetBtn.addEventListener('click', function () {
      applyPreset('standard', false);
    });

    [
      priceInput,
      cogsInput,
      fixedCostInput,
      adCapInput,
      dailyBudgetInput,
      paidUnitsInput,
      repeatUnitsInput,
    ].forEach(function (inputEl) {
      inputEl.addEventListener('input', function () {
        updatePresetButtonsUI('');
        recalculateAndRender();
      });
    });

    // Export .md & LINE Copy
    function downloadMarkdownReport() {
      var md = buildDailyBriefMarkdown(lastMetrics, {
        productName: productNameInput.value,
        ideas: ideas,
      });
      var dateStr = new Date().toISOString().slice(0, 10);
      var blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'onepersonceo-daily-brief-' + dateStr + '.md';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
      showToast('ดาวน์โหลดไฟล์ Daily Brief (.md) เรียบร้อย');
    }

    function copyTextToClipboard(text, successMsg) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard
          .writeText(text)
          .then(function () {
            showToast(successMsg);
          })
          .catch(function () {
            fallbackCopy(text, successMsg);
          });
      } else {
        fallbackCopy(text, successMsg);
      }
    }

    function fallbackCopy(text, successMsg) {
      var temp = document.createElement('textarea');
      temp.value = text;
      temp.style.position = 'fixed';
      temp.style.left = '-9999px';
      document.body.appendChild(temp);
      temp.select();
      try {
        document.execCommand('copy');
        showToast(successMsg);
      } catch {
        showToast('คัดลอกอัตโนมัติไม่สำเร็จ — กดปุ่ม “พรีวิวรายงาน” เพื่อคัดลอกด้วยตนเอง');
      }
      document.body.removeChild(temp);
    }

    exportMdBtn.addEventListener('click', downloadMarkdownReport);
    downloadFromDialogBtn.addEventListener('click', downloadMarkdownReport);

    copyLineBtn.addEventListener('click', function () {
      var summary = buildLineSummaryText(lastMetrics, {
        productName: productNameInput.value,
      });
      copyTextToClipboard(summary, 'คัดลอกสรุปส่ง LINE / Chat เรียบร้อย!');
    });

    copyFromDialogBtn.addEventListener('click', function () {
      var summary = buildLineSummaryText(lastMetrics, {
        productName: productNameInput.value,
      });
      copyTextToClipboard(summary, 'คัดลอกสรุปส่ง LINE / Chat เรียบร้อย!');
    });

    previewBriefBtn.addEventListener('click', function () {
      briefPreviewTextarea.value = buildDailyBriefMarkdown(lastMetrics, {
        productName: productNameInput.value,
        ideas: ideas,
      });
      openNativeDialog('briefDialog');
    });

    // Initial render + ?preset=... query param support
    renderIdeas();
    var initialPreset = 'standard';
    try {
      var params = new URLSearchParams(window.location.search || '');
      var requestedPreset = params.get('preset');
      if (requestedPreset && UNIT_FIRST_PRESETS[requestedPreset]) {
        initialPreset = requestedPreset;
      }
    } catch {
      initialPreset = 'standard';
    }
    applyPreset(initialPreset, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
