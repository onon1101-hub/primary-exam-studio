// =============================================================================
// 香港小學六年級（P6）課程目錄、首批重點單元題庫與藍本資料檔
// （預留清晰單元擴充接口，方便日後無痛追加各科新單元與舊卷藍本）
// =============================================================================
(function () {
  function _rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function _pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function _round2(n) {
    return Math.round(n * 100) / 100;
  }

  // ---------------------------------------------------------------------------
  // 1. P6 數學科首批重點實裝單元 + 擴充接口
  // ---------------------------------------------------------------------------
  function generatePctAppQuestions() {
    // (1) 基準量辨識（甲比乙多 25%，則乙比甲少百分之幾？）
    const basePairs = [
      { morePct: 25, lessPct: 20, frac: '25 ÷ 125 × 100% = 20%' },
      { morePct: 60, lessPct: 37.5, frac: '60 ÷ 160 × 100% = 37.5%' },
      { morePct: 100, lessPct: 50, frac: '100 ÷ 200 × 100% = 50%' }
    ];
    const bp = _pick(basePairs);

    // (2) 大於 100% 百分數應用
    const lastYr = _pick([200, 240, 320, 400]);
    const pctOver = _pick([125, 135, 140, 150]);
    const thisYr = _round2(lastYr * pctOver / 100);

    // (3) 連續增減變化（先加後減 / 雙重折扣）
    const origPrice = _pick([200, 250, 400, 500]);
    const upPct = _pick([20, 25]);
    const discPct = _pick([20, 10]); // 打八折 / 打九折
    const afterUp = _round2(origPrice * (1 + upPct / 100));
    const finalPrice = _round2(afterUp * (1 - discPct / 100));
    const netChangePct = _round2(((finalPrice - origPrice) / origPrice) * 100);

    // (4) 逆推原價（已知減價後價錢求原價）
    const origShoe = _pick([300, 400, 500, 600]);
    const offPct = _pick([15, 20, 25]);
    const saleShoe = _round2(origShoe * (1 - offPct / 100));

    return [
      {
        type: 'single', marks: 3, catTag: '基準量辨識',
        prompt: `【基準量辨識】哥哥的儲蓄比妹妹多 ${bp.morePct}%，那麼妹妹的儲蓄比哥哥少百分之幾？（填百分數，如 20%）`,
        ans: `${bp.lessPct}%`,
        workSteps: `設妹妹為 100，則哥哥為 ${100 + bp.morePct}；(${bp.morePct} ÷ ${100 + bp.morePct}) × 100% = ${bp.lessPct}%`,
        trapTip: '「比誰」誰就是基準量（分母）！後半句問「比哥哥少」，分母必須是哥哥的數值，切勿直接寫相同百分數！',
        explain: `基準量由妹妹切換為哥哥：${bp.frac}。`
      },
      {
        type: 'mc', marks: 3, catTag: '基準量概念',
        prompt: '【基準量判斷】「六年級女生人數佔全級人數的 45%，男生比女生多 12 人。」計算全級人數時，以下哪一條算式正確？',
        options: {
          A: '12 ÷ (55% − 45%)',
          B: '12 ÷ 45%',
          C: '12 × (55% − 45%)',
          D: '12 ÷ (1 − 45%)'
        },
        ans: 'A',
        trapTip: '男生佔全級 1 − 45% = 55%，男生比女生多全級的 (55% − 45%) = 10%，對應 12 人，故全級＝12 ÷ 10%。',
        explain: '量率對應：相差人數 12 ÷ 相差百分率 (55% − 45%) ＝ 120 人。'
      },
      {
        type: 'single', marks: 4, catTag: '大於100%',
        prompt: `【大於 100%】圖書館去年添置了 ${lastYr} 本新書，今年添置的新書數量是去年的 <strong>${pctOver}%</strong>，今年共添置了多少本新書？`,
        ans: String(thisYr), unit: '本',
        workSteps: `${lastYr} × ${pctOver}% = ${thisYr}`,
        explain: `大於 100% 表示比基準量更多：${lastYr} × (${pctOver} ÷ 100) = ${thisYr} 本。`
      },
      {
        type: 'single', marks: 4, catTag: '逆推基準量',
        prompt: `【已知部分求整體】一對運動鞋在清貨大減價中減價 ${offPct}% 後，現售 <strong>${saleShoe} 元</strong>，這對運動鞋的原價是多少元？`,
        ans: String(origShoe), unit: '元',
        workSteps: `${saleShoe} ÷ (1 − ${offPct}%) = ${saleShoe} ÷ ${100 - offPct}% = ${origShoe}`,
        trapTip: '求原價（基準量）應用除法，切勿把現價直接乘 (1 + 減價百分率)！',
        explain: `現價佔原價的 ${100 - offPct}%，故原價＝${saleShoe} ÷ ${100 - offPct}% ＝ ${origShoe} 元。`
      },
      {
        type: 'word', marks: 6, catTag: '連續增減變化',
        prompt: `【連續增減變化】一部航拍機原價 ${origPrice} 元，商店先將售價提高 ${upPct}%，節日期間再按新價減價 ${discPct}% 發售。這部航拍機的最終售價是多少元？`,
        ans: String(finalPrice), unit: '元',
        workSteps: `${origPrice} × (1 + ${upPct}%) × (1 − ${discPct}%) = ${afterUp} × ${100 - discPct}% = ${finalPrice}`,
        trapTip: '第二次減價的基準量是「加價後的新價」，不能把兩次百分數直接相抵！',
        explain: `先加價 ${upPct}% 得 ${afterUp} 元，再減 ${discPct}% 得 ${finalPrice} 元（淨變化為 ${netChangePct >= 0 ? '+' : ''}${netChangePct}%）。`
      },
      {
        type: 'word', marks: 6, catTag: '連續增減辨析',
        prompt: `【呈分試必考】某款智能手錶先減價 10%，一個月後又把售價提高 10%。現時的售價是原價的百分之幾？（填百分數，如 99%）`,
        ans: '99%',
        workSteps: '設原價為 100；100 × (1 − 10%) × (1 + 10%) = 90 × 1.1 = 99，即 99%',
        trapTip: '先減 10% 再加 10% 並不等於原價！因為第二次加 10% 是以較低的 90% 為基準量。',
        explain: '100% × 90% × 110% = 99%，比原價便宜了 1%。'
      }
    ];
  }

  function generateCapacityVolumeQuestions() {
    const L1 = _rand(2, 6), mL1 = _pick([45, 80, 125, 250, 60]);
    const m3Val = _pick([1.2, 1.5, 2.4, 3.5]);
    const tankL = _pick([20, 25, 30]), tankW = _pick([10, 15, 20]), tankH = _pick([12, 16, 18]);
    const waterL = _round2((tankL * tankW * tankH) / 1000);
    const pourL = _pick([2.4, 3.6, 4.5]);
    const baseL = 30, baseW = 20;
    const depthCm = _round2((pourL * 1000) / (baseL * baseW));

    return [
      {
        type: 'single', marks: 2, catTag: '容量體積換算',
        prompt: `單位換算：${L1} L ${mL1} mL ＝ [[0]] cm³`,
        ans: String(L1 * 1000 + mL1), unit: 'cm³',
        trapTip: '1 L = 1000 mL = 1000 cm³，注意兩位數毫升中間要補 0！',
        explain: `${L1} × 1000 + ${mL1} = ${L1 * 1000 + mL1} mL = ${L1 * 1000 + mL1} cm³。`
      },
      {
        type: 'single', marks: 2, catTag: 'm³ 與 L 換算',
        prompt: `單位換算：${m3Val} m³ ＝ [[0]] L`,
        ans: String(_round2(m3Val * 1000)), unit: 'L',
        trapTip: '1 m³ = 1,000,000 cm³ = 1,000 L（1 立方米等於 1000 升）。',
        explain: `${m3Val} × 1000 = ${_round2(m3Val * 1000)} L。`
      },
      {
        type: 'single', marks: 2, catTag: 'cm³ 與 L 換算',
        prompt: '單位換算：450 cm³ ＝ [[0]] L（用小數表示）',
        ans: '0.45', unit: 'L',
        explain: '450 cm³ = 450 mL = 450 ÷ 1000 L = 0.45 L。'
      },
      {
        type: 'mc', marks: 2, catTag: '單位概念辨析',
        prompt: '以下哪一組容量與體積的等式是<strong>正確</strong>的？',
        options: {
          A: '1 m³ = 100 L',
          B: '1 L = 100 cm³',
          C: '1 m³ = 1,000,000 cm³',
          D: '50 mL = 0.5 L'
        },
        ans: 'C',
        explain: '1 m = 100 cm，故 1 m³ = 100 × 100 × 100 = 1,000,000 cm³ = 1000 L。'
      },
      {
        type: 'word', marks: 4, catTag: '容器容量計算',
        prompt: `一個長方體魚缸內部量度長 ${tankL} cm、闊 ${tankW} cm、高 ${tankH} cm，這個魚缸最多可以盛水多少<strong>升 (L)</strong>？`,
        ans: String(waterL), unit: 'L',
        workSteps: `(${tankL} × ${tankW} × ${tankH}) ÷ 1000 = ${tankL * tankW * tankH} ÷ 1000 = ${waterL}`,
        explain: `先算容積 ${tankL * tankW * tankH} cm³，再除以 1000 轉為升：${waterL} L。`
      },
      {
        type: 'word', marks: 4, catTag: '注水水深應用',
        prompt: `把 <strong>${pourL} L</strong> 的清水倒入一個長 ${baseL} cm、闊 ${baseW} cm、高 20 cm 的空長方體水箱中，水面的高度是多少 cm？`,
        ans: String(depthCm), unit: 'cm',
        workSteps: `(${pourL} × 1000) ÷ (${baseL} × ${baseW}) = ${pourL * 1000} ÷ ${baseL * baseW} = ${depthCm}`,
        trapTip: '先將升 (L) 轉成 cm³（× 1000），再除以底面積（長 × 闊），切勿用錯水箱總高 20 cm！',
        explain: `${pourL} L = ${pourL * 1000} cm³，底面積 = ${baseL * baseW} cm²，水深 = ${pourL * 1000} ÷ ${baseL * baseW} = ${depthCm} cm。`
      }
    ];
  }

  const P6_MATH_UNITS = [
    {
      id: 'u5_pct_app',
      label: '6上B 單元5：百分數的應用（基準量・>100%・連續增減）',
      group: 'textbook',
      defaultChecked: true,
      generate: generatePctAppQuestions
    },
    {
      id: 'u_cap_vol',
      label: '容量與體積單位轉換（mL / L / cm³ / m³）',
      group: 'textbook',
      defaultChecked: true,
      generate: generateCapacityVolumeQuestions
    },
    // 預留其餘 P6 單元擴充接口（自動對接現有 P6 數學題庫，日後可直接替換為獨立單元生成器）
    { id: 'u_dec_avg', label: '小數運算與平均數（既有題庫）', group: 'workbook', defaultChecked: false, legacyParts: [1, 2, 3] },
    { id: 'u_circle', label: '圓周與圓面積（既有題庫）', group: 'workbook', defaultChecked: false, legacyParts: [4] },
    { id: 'u_speed', label: '角和度・圓形圖・速率（既有題庫）', group: 'idiom', defaultChecked: false, legacyModule: 'p6b' }
  ];

  // ---------------------------------------------------------------------------
  // 2. P6 模式 B：歷屆期考／小測藍本生成器（嚴格不顯示任何學校名稱）
  // ---------------------------------------------------------------------------
  const P6_TEMPLATES = {
    math: [
      {
        id: 'p6_math_pct_quiz15',
        label: '⏱️ P6 數學：百分數的應用（15分鐘小測藍本・30分）',
        desc: '按 15 分鐘小測原卷配分：甲部基準量辨識(6分)、乙部大於100%與逆推原價(12分)、丙部連續增減應用題(12分)',
        durationMinutes: 15,
        generate: () => {
          const pool = generatePctAppQuestions();
          const qs = [];
          const meta = {
            1: { title: '（一）基準量辨識與概念判斷。（6% @3%）', gridCols: 'grid-cols-1 gap-y-4' },
            2: { title: '（二）大於 100% 與逆推原價計算。（12% @4%）', gridCols: 'grid-cols-1 gap-y-4' },
            3: { title: '（三）連續增減變化列式應用題。（12% @6%）', gridCols: 'grid-cols-1 gap-y-5' }
          };
          // Part 1: 2 questions (6 marks)
          qs.push({ ...pool[0], no: '一-1', part: 1, marks: 3 });
          qs.push({ ...pool[1], no: '一-2', part: 1, marks: 3 });

          // Part 2: 3 questions (12 marks)
          const extraOverBase = _pick([150, 250, 300]);
          const extraOverPct = _pick([120, 140, 160]);
          const extraOverQ = {
            type: 'single', marks: 4, catTag: '百分增加',
            prompt: `【大於 100% 應用】去年參加校運會的學生有 ${extraOverBase} 人，今年人數比去年增加了 ${extraOverPct - 100}%，今年共有多少人參加？`,
            ans: String(_round2(extraOverBase * extraOverPct / 100)), unit: '人',
            workSteps: `${extraOverBase} × (1 + ${extraOverPct - 100}%) = ${extraOverBase} × ${extraOverPct}% = ${_round2(extraOverBase * extraOverPct / 100)}`,
            explain: `增加 ${extraOverPct - 100}% 即原來的 ${extraOverPct}%，共 ${_round2(extraOverBase * extraOverPct / 100)} 人。`
          };
          qs.push({ ...pool[2], no: '二-1', part: 2, marks: 4 });
          qs.push({ ...pool[3], no: '二-2', part: 2, marks: 4 });
          qs.push({ ...extraOverQ, no: '二-3', part: 2, marks: 4 });

          // Part 3: 2 word problems (12 marks)
          qs.push({ ...pool[4], no: '三-1', part: 3, marks: 6 });
          qs.push({ ...pool[5], no: '三-2', part: 3, marks: 6 });

          return {
            grade: 'p6',
            customTitle: '小學六年級數學科・百分數的應用（15分鐘小測）',
            customSubtitle: '6上B 單元5 百分數的應用小測藍本（滿分 30 分・建議時間 15 分鐘）',
            maxMarks: 30,
            durationMinutes: 15,
            customSectionMeta: meta,
            questions: qs
          };
        }
      }
    ]
  };

  // ---------------------------------------------------------------------------
  // 3. 匯出 window.CURRICULUM_P6（預留中／英／人文／科學日後無痛擴充接口）
  // ---------------------------------------------------------------------------
  window.CURRICULUM_P6 = {
    grade: 'p6',
    gradeLabel: '六年級',
    math: {
      dimensions: [
        { key: 'textbook', title: 'P6 首批重點實裝單元', icon: '🎯' },
        { key: 'workbook', title: '進階延伸單元（可選）', icon: '📝' },
        { key: 'idiom', title: '下期與補充單元（擴充接口）', icon: '⚡' }
      ],
      units: P6_MATH_UNITS
    },
    // 日後補上更多六年級資料時，直接於下方填寫對應科目單元陣列即可自動接入模式 A 與模式 B
    chi: { units: [], templates: [] },
    eng: { units: [], templates: [] },
    hum: { units: [], templates: [] },
    sci: { units: [], templates: [] },
    templates: P6_TEMPLATES
  };
})();
