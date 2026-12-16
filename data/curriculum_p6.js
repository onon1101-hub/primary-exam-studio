// =============================================================================
// 香港小學六年級（P6）課程目錄、參數化動態數學題庫（3層難度）與藍本資料檔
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
  function _safeFormatHint(ans, candidates) {
    const cleanAns = String(ans || '').trim().toUpperCase();
    for (const c of candidates) {
      if (String(c).trim().toUpperCase() !== cleanAns) return c;
    }
    return candidates[0];
  }
  function _generateUnique(count, generatorFn) {
    const out = [];
    const seen = new Set();
    let tries = 0;
    const maxTries = Math.max(count * 35, 160);
    while (out.length < count && tries < maxTries) {
      tries++;
      const q = generatorFn(out.length, tries);
      if (!q) continue;
      const key = `${q.prompt}|${Array.isArray(q.ans) ? q.ans.join(',') : q.ans}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push(q);
      }
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // 1. P6 數學科：參數化動態出題＋3層難度分級引擎
  // ---------------------------------------------------------------------------
  function generatePctAppQuestions(count = 5, diff = 'advanced') {
    const items = ['運動鞋', '航拍機', '智能手錶', '平板電腦', '單車', '書包', '耳機', '數碼相機', '藍牙喇叭', '球拍'];
    return _generateUnique(count, (idx) => {
      if (diff === 'olympiad') {
        const mode = idx % 4;
        if (mode === 0) {
          const orig = _pick([200, 250, 300, 400, 500, 600, 750, 800, 900, 1000, 1200]);
          const upPct = _pick([10, 20, 25, 40, 50]);
          const discPct = _pick([10, 20, 25]);
          const finalP = _round2(orig * (1 + upPct / 100) * (1 - discPct / 100));
          const item = _pick(items);
          return {
            type: 'word', marks: 6, catTag: '尖子・逆推原價',
            prompt: `【多步逆向推理】一款${item}先按原價提高 ${upPct}%，節日大減價時再按新價減價 ${discPct}% 發售，結果現售 <strong>${finalP} 元</strong>。這款${item}的原價是多少元？`,
            ans: String(orig), unit: '元',
            workSteps: `${finalP} ÷ (1 − ${discPct}%) ÷ (1 + ${upPct}%) = ${_round2(finalP / (1 - discPct / 100))} ÷ ${100 + upPct}% = ${orig}`,
            trapTip: '逆推原價必須「由後往前」連續除以兩次的百分率倍數，切勿把兩個百分數直接相減！',
            explain: `先還原減價前：${finalP} ÷ ${100 - discPct}% = ${_round2(finalP / (1 - discPct / 100))} 元，再還原加價前：÷ ${100 + upPct}% = ${orig} 元。`
          };
        } else if (mode === 1) {
          const total = _pick([100, 120, 150, 160, 180, 200, 240, 250, 300, 360]);
          const girlPct = _pick([30, 35, 40, 45]);
          const boyPct = 100 - girlPct;
          const diffPpl = Math.round(total * (boyPct - girlPct) / 100);
          const absentDistract = _rand(3, 12);
          return {
            type: 'word', marks: 6, catTag: '尖子・量率對應',
            prompt: `【干擾條件辨析】六年級女生佔全級人數的 ${girlPct}%（今天有 ${absentDistract} 位同學請假），已知男生比女生多 <strong>${diffPpl} 人</strong>。六年級全級共有多少位學生？`,
            ans: String(total), unit: '人',
            workSteps: `男生佔 1 − ${girlPct}% = ${boyPct}%；相差 ${boyPct}% − ${girlPct}% = ${boyPct - girlPct}%；全級 = ${diffPpl} ÷ ${boyPct - girlPct}% = ${total}`,
            trapTip: `今天請假的 ${absentDistract} 人不影響全級註冊總人數，屬干擾條件！`,
            explain: `男生比女生多全級的 ${boyPct - girlPct}%，對應 ${diffPpl} 人，故全級＝${diffPpl} ÷ ${boyPct - girlPct}% = ${total} 人。`
          };
        } else if (mode === 2) {
          const p = _pick([10, 15, 20, 25, 30, 40]);
          const finalPct = _round2(100 * (1 - p / 100) * (1 + p / 100));
          const ans = `${finalPct}%`;
          const hint = _safeFormatHint(ans, ['85%', '92%', '78%']);
          const item = _pick(items);
          return {
            type: 'word', marks: 6, catTag: '尖子・連續增減',
            prompt: `【呈分試壓軸】某款${item}先減價 ${p}%，一個月後又把售價提高 ${p}%。現時的售價是原價的百分之幾？（填百分數，如 ${hint}）`,
            ans,
            workSteps: `設原價為 100；100 × (1 − ${p}%) × (1 + ${p}%) = ${100 - p} × ${1 + p / 100} = ${finalPct}，即 ${ans}`,
            trapTip: `先減 ${p}% 再加 ${p}% 絕不會回到 100%！因為第二次加價的基準量變小了。`,
            explain: `100% × ${100 - p}% × ${100 + p}% = ${ans}。`
          };
        } else {
          const cost = _pick([120, 150, 160, 200, 240, 250, 300, 400, 500]);
          const profitPct = _pick([15, 20, 25, 30, 40]);
          const sellPrice = _round2(cost * (1 + profitPct / 100));
          const item = _pick(items);
          return {
            type: 'single', marks: 5, catTag: '尖子・盈虧逆推',
            prompt: `商店以 <strong>${sellPrice} 元</strong>售出一部${item}，賺了成本的 ${profitPct}%。這部${item}的原本成本是多少元？`,
            ans: String(cost), unit: '元',
            workSteps: `${sellPrice} ÷ (1 + ${profitPct}%) = ${sellPrice} ÷ ${100 + profitPct}% = ${cost}`,
            trapTip: '求成本（基準量）應用售價除以 (1 + 盈利百分率)，切勿乘 (1 − 盈利百分率)！',
            explain: `售價是成本的 ${100 + profitPct}%，故成本＝${sellPrice} ÷ ${100 + profitPct}% = ${cost} 元。`
          };
        }
      }

      if (diff === 'standard') {
        const mode = idx % 3;
        if (mode === 0) {
          const lastYr = _pick([120, 150, 160, 200, 240, 300, 350, 400, 500]);
          const pctOver = _pick([110, 115, 120, 125, 130, 140, 150, 160]);
          const thisYr = _round2(lastYr * pctOver / 100);
          return {
            type: 'single', marks: 3, catTag: '基礎・大於100%',
            prompt: `圖書館去年添置了 ${lastYr} 本新書，今年添置的新書數量是去年的 <strong>${pctOver}%</strong>，今年共添置了多少本新書？`,
            ans: String(thisYr), unit: '本',
            workSteps: `${lastYr} × ${pctOver}% = ${thisYr}`,
            explain: `${lastYr} × (${pctOver} ÷ 100) = ${thisYr} 本。`
          };
        } else if (mode === 1) {
          const orig = _pick([120, 150, 200, 250, 300, 400, 500, 600]);
          const off = _pick([10, 15, 20, 25, 30, 35]);
          const sale = _round2(orig * (1 - off / 100));
          const item = _pick(items);
          return {
            type: 'single', marks: 3, catTag: '基礎・折扣計算',
            prompt: `一件${item}原價 ${orig} 元，現減價 ${off}% 發售，現售多少元？`,
            ans: String(sale), unit: '元',
            workSteps: `${orig} × (1 − ${off}%) = ${orig} × ${100 - off}% = ${sale}`,
            explain: `減價 ${off}% 即付原價的 ${100 - off}%：${orig} × ${100 - off}% = ${sale} 元。`
          };
        } else {
          const base = _pick([100, 120, 150, 200, 250, 300, 400, 500]);
          const inc = _pick([10, 15, 20, 25, 30, 40]);
          const now = _round2(base * (1 + inc / 100));
          return {
            type: 'single', marks: 3, catTag: '基礎・百分增加',
            prompt: `去年參加校運會的學生有 ${base} 人，今年人數比去年增加了 ${inc}%，今年共有多少人參加？`,
            ans: String(now), unit: '人',
            workSteps: `${base} × (1 + ${inc}%) = ${now}`,
            explain: `增加 ${inc}% 即原來的 ${100 + inc}%，共 ${now} 人。`
          };
        }
      }

      // advanced
      const mode = idx % 4;
      if (mode === 0) {
        const basePairs = [
          { morePct: 25, lessPct: 20, frac: '25 ÷ 125 × 100% = 20%' },
          { morePct: 60, lessPct: 37.5, frac: '60 ÷ 160 × 100% = 37.5%' },
          { morePct: 100, lessPct: 50, frac: '100 ÷ 200 × 100% = 50%' },
          { morePct: 150, lessPct: 60, frac: '150 ÷ 250 × 100% = 60%' },
          { morePct: 300, lessPct: 75, frac: '300 ÷ 400 × 100% = 75%' }
        ];
        const subjects = [['哥哥', '妹妹'], ['甲班', '乙班'], ['紅隊', '藍隊'], ['小明', '小華']];
        const [s1, s2] = _pick(subjects);
        const bp = _pick(basePairs);
        const ans = `${bp.lessPct}%`;
        const hint = _safeFormatHint(ans, ['15%', '25%', '30%']);
        return {
          type: 'single', marks: 4, catTag: '進階・基準量切換',
          prompt: `【基準量辨識】${s1}的儲蓄比${s2}多 ${bp.morePct}%，那麼${s2}的儲蓄比${s1}少百分之幾？（填百分數，如 ${hint}）`,
          ans,
          workSteps: `設${s2}為 100，則${s1}為 ${100 + bp.morePct}；(${bp.morePct} ÷ ${100 + bp.morePct}) × 100% = ${ans}`,
          trapTip: `「比誰」誰就是基準量（分母）！後半句問「比${s1}少」，分母必須是${s1}的數值。`,
          explain: `基準量切換為${s1}：${bp.frac}。`
        };
      } else if (mode === 1) {
        const origShoe = _pick([200, 240, 300, 360, 400, 500, 600, 800]);
        const offPct = _pick([10, 15, 20, 25, 30]);
        const saleShoe = _round2(origShoe * (1 - offPct / 100));
        const item = _pick(items);
        return {
          type: 'single', marks: 4, catTag: '進階・逆推基準量',
          prompt: `【已知部分求整體】一件${item}在清貨減價中減價 ${offPct}% 後，現售 <strong>${saleShoe} 元</strong>，這件${item}的原價是多少元？`,
          ans: String(origShoe), unit: '元',
          workSteps: `${saleShoe} ÷ (1 − ${offPct}%) = ${saleShoe} ÷ ${100 - offPct}% = ${origShoe}`,
          trapTip: '求原價（基準量）應用除法，切勿把現價直接乘 (1 + 減價百分率)！',
          explain: `現價佔原價的 ${100 - offPct}%，故原價＝${saleShoe} ÷ ${100 - offPct}% = ${origShoe} 元。`
        };
      } else if (mode === 2) {
        const origPrice = _pick([200, 250, 300, 400, 500, 600, 800]);
        const upPct = _pick([10, 20, 25, 30]);
        const discPct = _pick([10, 20, 25]);
        const afterUp = _round2(origPrice * (1 + upPct / 100));
        const finalPrice = _round2(afterUp * (1 - discPct / 100));
        const item = _pick(items);
        return {
          type: 'word', marks: 6, catTag: '進階・連續增減變化',
          prompt: `【連續增減變化】一部${item}原價 ${origPrice} 元，商店先將售價提高 ${upPct}%，節日期間再按新價減價 ${discPct}% 發售。這部${item}的最終售價是多少元？`,
          ans: String(finalPrice), unit: '元',
          workSteps: `${origPrice} × (1 + ${upPct}%) × (1 − ${discPct}%) = ${afterUp} × ${100 - discPct}% = ${finalPrice}`,
          trapTip: '第二次減價的基準量是「加價後的新價」，不能把兩次百分數直接相抵！',
          explain: `先加價得 ${afterUp} 元，再減 ${discPct}% 得 ${finalPrice} 元。`
        };
      } else {
        const girlPct = _pick([45, 40, 35, 30]);
        const boyPct = 100 - girlPct;
        const diffNum = _pick([12, 18, 24, 30, 36, 42]);
        return {
          type: 'mc', marks: 3, catTag: '進階・基準量判斷',
          prompt: `【基準量判斷】「六年級女生人數佔全級人數的 ${girlPct}%，男生比女生多 ${diffNum} 人。」計算全級人數時，以下哪一條算式正確？`,
          options: {
            A: `${diffNum} ÷ (${boyPct}% − ${girlPct}%)`,
            B: `${diffNum} ÷ ${girlPct}%`,
            C: `${diffNum} × (${boyPct}% − ${girlPct}%)`,
            D: `${diffNum} ÷ (1 − ${girlPct}%)`
          },
          ans: 'A',
          trapTip: `男生佔全級 1 − ${girlPct}% = ${boyPct}%，男生比女生多全級的 (${boyPct}% − ${girlPct}%)。`,
          explain: `量率對應：相差人數 ${diffNum} ÷ 相差百分率 (${boyPct}% − ${girlPct}%)。`
        };
      }
    });
  }

  function generateCapacityVolumeQuestions(count = 5, diff = 'advanced') {
    return _generateUnique(count, (idx) => {
      if (diff === 'olympiad') {
        const mode = idx % 3;
        if (mode === 0) {
          const L = _pick([15, 20, 25, 30]), W = _pick([10, 12, 15, 20]);
          const h1 = _rand(6, 13), rise = _pick([1.5, 2, 2.5, 3, 3.5, 4, 4.5]);
          const tankH = _pick([22, 25, 28, 30]);
          const stoneVol = _round2(L * W * rise);
          return {
            type: 'word', marks: 5, catTag: '尖子・排水法體積',
            prompt: `【排水法推理】一個長 ${L} cm、闊 ${W} cm、高 ${tankH} cm 的長方體玻璃缸內原本裝有水深 ${h1} cm 的清水。放入一塊完全浸沒的石頭後，水面上升至 <strong>${_round2(h1 + rise)} cm</strong>（沒有水溢出）。這塊石頭的體積是多少 cm³？`,
            ans: String(stoneVol), unit: 'cm³',
            workSteps: `水面上升高度 = ${_round2(h1 + rise)} − ${h1} = ${rise} cm；石頭體積 = ${L} × ${W} × ${rise} = ${stoneVol}`,
            trapTip: `玻璃缸總高 ${tankH} cm 是干擾條件！石頭體積等於「底面積 × 水面上升高度」。`,
            explain: `底面積 ${L * W} cm² × 上升高度 ${rise} cm = ${stoneVol} cm³。`
          };
        } else if (mode === 1) {
          const L1 = _pick([15, 20, 25]), W1 = _pick([12, 15, 16]), H1 = _pick([10, 12, 15, 16, 18, 20]);
          const L2 = _pick([25, 30, 40]), W2 = _pick([15, 20]);
          const vol = L1 * W1 * H1;
          const newH = _round2(vol / (L2 * W2));
          return {
            type: 'word', marks: 5, catTag: '尖子・轉容器水深',
            prompt: `把甲容器（長 ${L1} cm、闊 ${W1} cm）內深 ${H1} cm 的水，全部倒入一個長 ${L2} cm、闊 ${W2} cm、高 30 cm 的空長方體乙容器中，乙容器內的水深是多少 cm？`,
            ans: String(newH), unit: 'cm',
            workSteps: `水體積 = ${L1} × ${W1} × ${H1} = ${vol} cm³；新水深 = ${vol} ÷ (${L2} × ${W2}) = ${newH}`,
            explain: `水的體積不變（${vol} cm³），除以乙容器底面積 ${L2 * W2} cm² 得新水深 ${newH} cm。`
          };
        } else {
          const L = _pick([15, 20, 25]), W = _pick([10, 12, 15]), H = _pick([15, 18, 20]), waterH = H - _rand(2, 4);
          const overflowMl = _pick([200, 250, 350, 400, 500, 650, 750]);
          const emptyVol = L * W * (H - waterH);
          const totalObjVol = emptyVol + overflowMl;
          return {
            type: 'word', marks: 6, catTag: '尖子・滿水溢出排水法',
            prompt: `【溢出排水法】一個長 ${L} cm、闊 ${W} cm、高 ${H} cm 的水缸盛有深 ${waterH} cm 的水。放入一塊大金屬塊完全浸沒後，水缸盛滿且有 <strong>${overflowMl} mL</strong> 的水溢出。這塊金屬塊的體積是多少 cm³？`,
            ans: String(totalObjVol), unit: 'cm³',
            workSteps: `未滿空間 = ${L} × ${W} × (${H} − ${waterH}) = ${emptyVol} cm³；金屬塊體積 = ${emptyVol} + ${overflowMl} = ${totalObjVol}`,
            trapTip: '金屬塊體積＝填滿水缸剩餘空間的體積＋溢出水的體積（1 mL = 1 cm³）！',
            explain: `剩餘空間 ${emptyVol} cm³ 加上溢出水 ${overflowMl} cm³，總體積為 ${totalObjVol} cm³。`
          };
        }
      }

      if (diff === 'standard') {
        const mode = idx % 3;
        if (mode === 0) {
          const L1 = _rand(1, 9), mL1 = _rand(10, 95) * 10;
          return {
            type: 'single', marks: 2, catTag: '基礎・容量體積換算',
            prompt: `單位換算：${L1} L ${mL1} mL ＝ [[0]] cm³`,
            ans: String(L1 * 1000 + mL1),
            explain: `1 L = 1000 mL = 1000 cm³，${L1} × 1000 + ${mL1} = ${L1 * 1000 + mL1} cm³。`
          };
        } else if (mode === 1) {
          const m3Val = _round2(_rand(5, 48) / 10);
          return {
            type: 'single', marks: 2, catTag: '基礎・m³ 與 L 換算',
            prompt: `單位換算：${m3Val} m³ ＝ [[0]] L`,
            ans: String(_round2(m3Val * 1000)),
            explain: `1 m³ = 1000 L，${m3Val} × 1000 = ${_round2(m3Val * 1000)} L。`
          };
        } else {
          const cm3 = _rand(15, 95) * 10;
          return {
            type: 'single', marks: 2, catTag: '基礎・cm³ 轉 L',
            prompt: `單位換算：${cm3} cm³ ＝ [[0]] L（用小數表示）`,
            ans: String(_round2(cm3 / 1000)),
            explain: `${cm3} cm³ = ${cm3} ÷ 1000 L = ${_round2(cm3 / 1000)} L。`
          };
        }
      }

      // advanced
      const mode = idx % 3;
      if (mode === 0) {
        const L1 = _rand(2, 9), mL1 = _rand(12, 98);
        return {
          type: 'single', marks: 3, catTag: '進階・補零換算',
          prompt: `單位換算：${L1} L ${mL1} mL ＝ [[0]] cm³`,
          ans: String(L1 * 1000 + mL1),
          trapTip: '1 L = 1000 mL = 1000 cm³，兩位數毫升中間必須補 0！',
          explain: `${L1} × 1000 + ${mL1} = ${L1 * 1000 + mL1} cm³。`
        };
      } else if (mode === 1) {
        const tankL = _pick([15, 20, 25, 30, 35]), tankW = _pick([10, 12, 15, 20]), tankH = _pick([10, 12, 14, 16, 18, 20]);
        const waterL = _round2((tankL * tankW * tankH) / 1000);
        return {
          type: 'word', marks: 4, catTag: '進階・容器容量計算',
          prompt: `一個長方體魚缸內部量度長 ${tankL} cm、闊 ${tankW} cm、高 ${tankH} cm，這個魚缸最多可以盛水多少<strong>升 (L)</strong>？`,
          ans: String(waterL), unit: 'L',
          workSteps: `(${tankL} × ${tankW} × ${tankH}) ÷ 1000 = ${tankL * tankW * tankH} ÷ 1000 = ${waterL}`,
          explain: `先算容積 ${tankL * tankW * tankH} cm³，再除以 1000 轉為升：${waterL} L。`
        };
      } else {
        const baseL = _pick([20, 25, 30, 40]), baseW = _pick([15, 20]);
        const depthCm = _rand(4, 14);
        const pourL = _round2((baseL * baseW * depthCm) / 1000);
        return {
          type: 'word', marks: 4, catTag: '進階・注水水深應用',
          prompt: `把 <strong>${pourL} L</strong> 的清水倒入一個長 ${baseL} cm、闊 ${baseW} cm、高 20 cm 的空長方體水箱中，水面的高度是多少 cm？`,
          ans: String(depthCm), unit: 'cm',
          workSteps: `(${pourL} × 1000) ÷ (${baseL} × ${baseW}) = ${pourL * 1000} ÷ ${baseL * baseW} = ${depthCm}`,
          trapTip: '先將升 (L) 轉成 cm³（× 1000），再除以底面積（長 × 闊），切勿用錯水箱總高 20 cm！',
          explain: `${pourL} L = ${pourL * 1000} cm³，底面積 = ${baseL * baseW} cm²，水深 = ${depthCm} cm。`
        };
      }
    });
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
      label: '容量與體積單位轉換（mL / L / cm³ / m³・排水法）',
      group: 'textbook',
      defaultChecked: true,
      generate: generateCapacityVolumeQuestions
    },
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
        generate: (diff = 'advanced') => {
          const qs = [];
          const meta = {
            1: { title: '（一）基準量辨識與概念判斷。（6% @3%）', gridCols: 'grid-cols-1 gap-y-4' },
            2: { title: '（二）大於 100% 與逆推原價計算。（12% @4%）', gridCols: 'grid-cols-1 gap-y-4' },
            3: { title: '（三）連續增減變化列式應用題。（12% @6%）', gridCols: 'grid-cols-1 gap-y-5' }
          };
          const advPool = generatePctAppQuestions(4, 'advanced');
          const stdPool = generatePctAppQuestions(3, 'standard');
          const olyPool = generatePctAppQuestions(3, diff === 'olympiad' ? 'olympiad' : 'advanced');

          qs.push({ ...advPool[0], no: '一-1', part: 1, marks: 3 });
          qs.push({ ...advPool[3], no: '一-2', part: 1, marks: 3 });

          qs.push({ ...stdPool[0], no: '二-1', part: 2, marks: 4 });
          qs.push({ ...advPool[1], no: '二-2', part: 2, marks: 4 });
          qs.push({ ...stdPool[2], no: '二-3', part: 2, marks: 4 });

          qs.push({ ...olyPool[0], no: '三-1', part: 3, marks: 6 });
          qs.push({ ...olyPool[2], no: '三-2', part: 3, marks: 6 });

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
  // 2B. P6 中文科完整母庫（六上第一、二冊 單元1–8 第1–16課 + 語文知識 + 躍思成語單元3–4 + 拼音譯寫）
  //     嚴格規則：不供詞填充與成語題絕對不顯示詞語選項框
  // ---------------------------------------------------------------------------
  const P6_CHI_TEXTBOOK_LESSONS = [
    {
      id: 'P6L01', unit: 1, label: '一冊・第1課《你今晨幾點睡》', defaultChecked: false,
      items: [
        { q: '他昨晚熬夜溫習到凌晨，今早踏進課室時依然 [[0]]，不停打呵欠。', a: '睡眼惺忪', exp: '睡眼惺忪：剛睡醒眼睛模糊未清醒的樣子。' },
        { q: '消防員為了拯救受困市民，不惜 [[0]] 自己的休息時間日夜值守。', a: '犧牲', exp: '犧牲：為了他人或目標而放棄自身利益。' },
        { q: '父母含辛茹苦養育我們，長大後孝順他們是 [[0]] 的事。', a: '天經地義', exp: '天經地義：理所當然、不容置疑。' }
      ]
    },
    {
      id: 'P6L02', unit: 1, label: '一冊・第2課《時間的管理》', defaultChecked: false,
      items: [
        { q: '升中呈分試臨近，我們必須懂得妥善 [[0]] 溫習與休息的時間。', a: '分配', exp: '分配：按比例或計劃分派。' },
        { q: '做事總是一拖再拖只會令功課越積越多，切忌養成 [[0]] 的壞習慣。', a: '拖延', exp: '拖延：把時間拉長、不按時辦理。' }
      ]
    },
    {
      id: 'P6L03', unit: 1, label: '一冊・第3課《週末狂歡》', defaultChecked: false,
      items: [
        { q: '溫習時要把手機放到另一個房間，才不會受到網上遊戲的 [[0]]。', a: '誘惑', exp: '誘惑：吸引人去做某事的吸引力。' },
        { q: '我和媽媽達成了 [[0]]：只要週末先完成功課，下午就能去踏單車。', a: '協議', exp: '協議：雙方商討後共同達成的約定。' },
        { q: '哥哥升上中學後功課繁忙，現在只會在長假期 [[0]] 陪我下棋。', a: '偶爾', exp: '偶爾：間中、有時候。' }
      ]
    },
    {
      id: 'P6L04', unit: 2, label: '一冊・第4課《建築之美》', defaultChecked: false,
      items: [
        { q: '這座融合中西風格的歷史建築設計非常 [[0]]，吸引了不少攝影愛好者。', a: '獨特', exp: '獨特：獨有而特別。' },
        { q: '設計師在結構上反覆改良，務求令大樓既美觀又 [[0]] 耐用。', a: '堅固', exp: '堅固：結實牢固、不易摧毀。' }
      ]
    },
    {
      id: 'P6L05', unit: 2, label: '一冊・第5課《神奇溫馨的鳥巢》', defaultChecked: false,
      items: [
        { q: '這座新建成的體育館宏偉壯觀，最多可以同時 [[0]] 五萬名觀眾。', a: '容納', exp: '容納：空間可以裝下、承載。' },
        { q: '大廳中央那幾根粗壯的鋼柱，穩穩地 [[0]] 着整個巨大的屋頂。', a: '支撐', exp: '支撐：頂住使不倒塌。' },
        { q: '中秋夜一家人圍坐在一起吃月餅賞月，氣氛十分 [[0]]。', a: '溫馨', exp: '溫馨：溫暖柔和、充滿親情暖意。' }
      ]
    },
    {
      id: 'P6L06', unit: 2, label: '一冊・第6課《香港中央圖書館》', defaultChecked: false,
      items: [
        { q: '香港中央圖書館是全港 [[0]] 最大的公共圖書館，樓高十二層。', a: '規模', exp: '規模：格局大小與範圍。' },
        { q: '同學們可以利用圖書館的電腦，快速 [[0]] 各大報章的歷史資料庫。', a: '瀏覽', exp: '瀏覽：大略地翻閱或上網查看。' },
        { q: '藝術館內 [[0]] 了許多珍貴的古代陶瓷和名家書法作品。', a: '收藏', exp: '收藏：珍藏、收集保存。' }
      ]
    },
    {
      id: 'P6L07', unit: 3, label: '一冊・第7課《孫悟空三借芭蕉扇》', defaultChecked: false,
      items: [
        { q: '正值七月盛夏，天文台發出了 [[0]] 天氣警告，提醒市民多喝水。', a: '酷熱', exp: '酷熱：非常炎熱。' },
        { q: '拔河比賽進入最後關頭，兩隊隊員都 [[0]] 拉緊麻繩，誰也不肯放鬆。', a: '使勁', exp: '使勁：用力氣。' },
        { q: '他真心向同學道歉並賠償損失，希望大家能 [[0]] 他一時的魯莽。', a: '饒恕', exp: '饒恕：寬恕、免除責罰。' }
      ]
    },
    {
      id: 'P6L08', unit: 3, label: '一冊・第8課《草船借箭》', defaultChecked: false,
      items: [
        { q: '隊長 [[0]] 校內田徑隊出征學界比賽，最終奪得全場總冠軍。', a: '率領', exp: '率領：帶領軍隊或團隊。' },
        { q: '出發去交流團前，老師仔細檢查所有證件和行程，確認一切安排 [[0]]。', a: '妥當', exp: '妥當：穩妥恰當、準備周全。' },
        { q: '清晨的維港海面上 [[0]] 着一層厚厚的白霧，對岸的高樓若隱若現。', a: '瀰漫', exp: '瀰漫：煙塵、霧氣、水等充滿佈滿空間。' },
        { q: '將軍早已在峽谷兩側設下 [[0]]，等待敵軍進入包圍圈便一舉擒獲。', a: '埋伏', exp: '埋伏：在暗處秘密隱藏兵力，伺機出擊。' }
      ]
    },
    {
      id: 'P6L09', unit: 5, label: '二冊・第9課《雨中紅蓮》', defaultChecked: false,
      items: [
        { q: '連續幾天陰雨綿綿不能外出活動，令他的心情感到有些 [[0]]。', a: '煩悶', exp: '煩悶：心煩鬱悶。' },
        { q: '他在考場門外焦急地左右 [[0]]，等待老師公佈口試的順序。', a: '徘徊', exp: '徘徊：在一個地方來回走動。' },
        { q: '厚厚的烏雲很快 [[0]] 了半邊天空，四周的光線頓時暗了下來。', a: '遮蔽', exp: '遮蔽：遮蓋擋住。' },
        { q: '一場大雪過後，整座山頭都被厚厚的白雪 [[0]]，像童話世界一樣。', a: '覆蓋', exp: '覆蓋：蓋在表面之上。' }
      ]
    },
    {
      id: 'P6L10', unit: 5, label: '二冊・第10課《繁星》', defaultChecked: false,
      items: [
        { q: '夏夜微風習習，街坊們喜歡拿着蒲扇坐在大榕樹下聊天 [[0]]。', a: '納涼', exp: '納涼：在陰涼處乘涼消暑。' },
        { q: '站在甲板上仰望滿天星斗，我 [[0]] 置身於浩瀚無邊的宇宙之中。', a: '彷彿', exp: '彷彿：好像、似乎。' },
        { q: '午夜的郊外格外 [[0]]，連遠處微風吹過草叢的聲音也能聽見。', a: '靜寂', exp: '靜寂：沉靜無聲。' },
        { q: '這間荒廢多年的木屋在強風中顯得 [[0]]，隨時可能倒塌，十分危險。', a: '搖搖欲墜', exp: '搖搖欲墜：晃動得好像快要掉下來。' }
      ]
    },
    {
      id: 'P6L11', unit: 6, label: '二冊・第11課《古詩二首》', defaultChecked: false,
      items: [
        { q: '讀到詩人抒發思鄉之情的句子，字裏行間流露的深情令人十分 [[0]]。', a: '動容', exp: '動容：臉色改變，形容深受感動。' },
        { q: '這首七言絕句對仗工整、意境深遠，至今仍廣為後人 [[0]]。', a: '傳誦', exp: '傳誦：輾轉流傳誦讀。' }
      ]
    },
    {
      id: 'P6L12', unit: 6, label: '二冊・第12課《中華傳統文化》', defaultChecked: false,
      items: [
        { q: '書法和剪紙都是中華民族源遠流長的文化 [[0]]，值得我們細心保護。', a: '瑰寶', exp: '瑰寶：稀世珍寶、極其珍貴的事物。' },
        { q: '年輕一代積極學習舞獅技藝，把這項傳統非物質文化遺產 [[0]] 下去。', a: '傳承', exp: '傳承：傳授並繼承。' }
      ]
    },
    {
      id: 'P6L13', unit: 4, label: '二冊・第13課《「沙士」雜感》', defaultChecked: false,
      items: [
        { q: '深夜看懸疑小說時，窗外突然傳來一聲巨響，令我 [[0]]。', a: '悚然一驚', exp: '悚然一驚：因恐懼或突發事件而震驚。' },
        { q: '颱風吹襲期間，住在低窪地區的居民整晚都 [[0]]，生怕發生嚴重水浸。', a: '擔驚受怕', exp: '擔驚受怕：內心充滿恐懼與擔憂。' },
        { q: '長期沉迷玩手機缺乏睡眠，最終 [[0]] 他的視力和專注力大幅下降。', a: '導致', exp: '導致：引起、造成某種後果。' },
        { q: '科學家們為了盡快研發出有效疫苗，連續數月 [[0]] 地留在實驗室研究。', a: '廢寢忘食', exp: '廢寢忘食：專心工作或學習到忘了吃飯睡覺。' }
      ]
    },
    {
      id: 'P6L14', unit: 4, label: '二冊・第14課《水的污染》', defaultChecked: false,
      items: [
        { q: '工廠排出的污水迅速向河道下游 [[0]]，嚴重威脅水生生物的生存。', a: '擴散', exp: '擴散：向四周散開、蔓延。' },
        { q: '校方迅速發出通告 [[0]] 網上的不實謠言，以免引起家長不必要的恐慌。', a: '澄清', exp: '澄清：弄清楚事實真相（或使混濁液體變清澈）。' },
        { q: '這場暴雨已經 [[0]] 下了五個小時，天文台提醒市民留意山泥傾瀉風險。', a: '持續', exp: '持續：延續不斷。' },
        { q: '政府制定了 [[0]] 的環保法例，嚴懲非法傾倒化學廢料的工廠。', a: '嚴格', exp: '嚴格：認真不放鬆、要求高。' }
      ]
    },
    {
      id: 'P6L15', unit: 7, label: '二冊・第15課《環保新生活》', defaultChecked: false,
      items: [
        { q: '市民積極響應減塑運動，自備餐盒和水樽已成為社區的新 [[0]]。', a: '風尚', exp: '風尚：一定時期內社會上流行的風氣和習慣。' },
        { q: '只要每個人都願意在日常生活中實踐節能減排，便能為保護地球 [[0]] 一分力。', a: '貢獻', exp: '貢獻：奉獻、出力。' }
      ]
    },
    {
      id: 'P6L16', unit: 8, label: '二冊・第16課《珍貴的友誼》', defaultChecked: false,
      items: [
        { q: '畢業前夕，同學們在紀念冊上寫下真摯的祝福，彼此 [[0]] 這份純真的友誼。', a: '珍惜', exp: '珍惜：珍重愛惜。' },
        { q: '無論將來升讀哪一間中學，我們在操場並肩奮鬥的回憶都會永遠 [[0]] 在心底。', a: '銘記', exp: '銘記：深深記在心裏，永不忘記。' }
      ]
    }
  ];

  const P6_CHI_WORKBOOK = [
    {
      id: 'adverb', label: '副詞辨識與運用', defaultChecked: true, marks: 3,
      items: [
        { diff: 'standard', type: 'mc', prompt: '下列句子中，哪一個加粗詞語屬於「副詞」？<br>「他<strong>竟然</strong>在短短三個月內學會了流利的普通話。」', options: { A: '竟然', B: '短短', C: '學會', D: '流利' }, ans: 'A', explain: '「竟然」修飾動詞「學會」，表示出乎意料的語氣，屬於語氣副詞。' },
        { diff: 'advanced', type: 'mc', prompt: '選出最適合的副詞填在橫線上：「這座古廟歷經百年風雨，至今 ________ 保存得完好無缺。」', options: { A: '忽然', B: '依然', C: '難免', D: '幾乎' }, ans: 'B', explain: '「依然」表示跟從前一樣沒有改變，屬時間／狀態副詞，最切合語境。' },
        { diff: 'olympiad', type: 'mc', prompt: '【尖子副詞辨析】比較「難免」與「未免」，以下哪一句運用<strong>最恰當</strong>？', options: { A: '初次嘗試做實驗，出錯是未免的事。', B: '你為了這件微不足道的小事大發雷霆，未免太小題大做了。', C: '他每天勤奮溫習，成績未免會進步。', D: '這道題目這麼簡單，他難免太過分了。' }, ans: 'B', explain: '「未免」表示對某種做法覺得有點過分或不合適；「難免」表示不容易避免。故 B 最恰當。' }
      ]
    },
    {
      id: 'punct_dash_quote', label: '破折號與引號標點', defaultChecked: true, marks: 3,
      items: [
        { diff: 'standard', type: 'mc', prompt: '「我終於見到了心心念念的建築奇蹟——萬里長城。」句中的破折號（——）有甚麼作用？', options: { A: '表示聲音延長', B: '表示語意突然轉折', C: '表示解釋說明', D: '表示說話中斷' }, ans: 'C', explain: '「萬里長城」用來具體解釋前面所指的「建築奇蹟」，屬解釋說明作用。' },
        { diff: 'advanced', type: 'mc', prompt: '「老師微笑着對我們說：『讀書要做到「三到」：心到、眼到、口到。』」這句引號的用法為甚麼同時出現單引號和雙引號？', options: { A: '強調老師說話聲音很大', B: '引號內再引用別人的話或特定詞語，須用雙引號「『』」與單引號區分層次', C: '用來代替破折號', D: '表示反語諷刺' }, ans: 'B', explain: '香港繁體直／橫排慣用引號規則：引號中再套用引號時，內外須使用單雙引號區分層次。' },
        { diff: 'olympiad', type: 'mc', prompt: '【尖子標點辨析】「『嗚——』火車鳴響汽笛，緩緩駛出月台。」這句中的破折號表示甚麼作用？', options: { A: '解釋說明', B: '話題轉換', C: '聲音延長', D: '列舉省略' }, ans: 'C', explain: '「嗚——」模擬火車汽笛長鳴，破折號表示聲音的延長。' }
      ]
    },
    {
      id: 'rhetoric_p6', label: '七大修辭辨析（排比/暗喻/擬人/誇張/設問/反問/對偶）', defaultChecked: true, marks: 3,
      items: [
        { diff: 'standard', type: 'mc', prompt: '「母親啊！你是荷葉，我是紅蓮。」這句運用了哪一種修辭手法？', options: { A: '明喻', B: '暗喻', C: '誇張', D: '對偶' }, ans: 'B', explain: '用「是」直接把母親比作荷葉、自己比作紅蓮，屬於暗喻。' },
        { diff: 'standard', type: 'mc', prompt: '「春風輕輕撫摸着大地，喚醒了沉睡了一整個冬天的小草。」這句運用了哪種修辭？', options: { A: '擬人', B: '設問', C: '對偶', D: '排比' }, ans: 'A', explain: '賦予春風「撫摸、喚醒」和小草「沉睡」等人類動作，屬於擬人。' },
        { diff: 'advanced', type: 'mc', prompt: '「學海無涯苦作舟，書山有路勤為徑。」這句字數相等、詞性相對、意義相關，運用了哪種修辭？', options: { A: '排比', B: '反問', C: '對偶', D: '誇張' }, ans: 'C', explain: '上下兩句結構相同、字數相等、詞性相對，屬於對偶。' },
        { diff: 'advanced', type: 'mc', prompt: '「為甚麼我們要珍惜食水呢？因為地球上可供人類直接飲用的淡水資源極為有限。」這句運用了哪種修辭？', options: { A: '反問', B: '設問', C: '誇張', D: '暗喻' }, ans: 'B', explain: '自問自答以引起讀者注意和思考，屬於設問。' },
        { diff: 'olympiad', type: 'mc', prompt: '【尖子綜合修辭】「這座摩天大廈高聳入雲，站在頂樓彷彿一伸手就能摘下天上的星星。」這句主要運用了哪種修辭手法？', options: { A: '誇張', B: '對偶', C: '排比', D: '設問' }, ans: 'A', explain: '「一伸手就能摘下星星」故意言過其實以突出大廈極高，屬於誇張。' },
        { diff: 'olympiad', type: 'mc', prompt: '【尖子排比與反問】「沒有辛勤的耕耘，哪有豐碩的收穫？沒有日夜的苦練，哪有賽場的輝煌？沒有不懈的堅持，哪有夢想的實現？」這段同時運用了哪兩種修辭？', options: { A: '設問與暗喻', B: '排比與反問', C: '對偶與擬人', D: '誇張與借代' }, ans: 'B', explain: '三個結構相同的問句並列成「排比」，且問而不答、答案顯而易見，屬「反問」。' }
      ]
    },
    {
      id: 'double_neg_rewrite', label: '雙重否定句與關聯句式改寫', defaultChecked: true, marks: 4,
      items: [
        { diff: 'standard', type: 'single', wideInput: true, prompt: '請將以下肯定句改寫成【雙重否定句】（意思不變，可用「不得不／沒有……不……」）：<br>「每個人都必須遵守交通規則。」', ans: '沒有一個人可以不遵守交通規則。', acceptAlts: ['每個人都不得不遵守交通規則。', '每個人都不能不遵守交通規則。'], explain: '雙重否定表示加強肯定語氣（沒有……不……／不能不／不得不）。' },
        { diff: 'advanced', type: 'single', wideInput: true, prompt: '運用關聯詞「與其……不如……」把兩句合併成一句：<br>「我們坐在這裏怨天尤人。我們冷靜下來尋找解決方法。」', ans: '我們與其坐在這裏怨天尤人，不如冷靜下來尋找解決方法。', explain: '「與其……不如……」表示在兩者之間權衡取捨。' },
        { diff: 'olympiad', type: 'mc', prompt: '【尖子雙重否定辨析】將「大家無不為香港運動員堅韌不拔的精神所感動。」改寫成意思完全相同的肯定句，下列哪項最準確？', options: { A: '大家沒有被香港運動員的精神感動。', B: '大家都為香港運動員堅韌不拔的精神所感動。', C: '只有少數人被香港運動員的精神感動。', D: '大家不應該為運動員的精神感動。' }, ans: 'B', explain: '「無不」即「沒有一個不」，雙重否定等於全部肯定：「大家都……」。' }
      ]
    },
    {
      id: 'order_reorder', label: '排句成段與重組句子', defaultChecked: true, marks: 4,
      items: [
        { diff: 'standard', type: 'single', catKey: 'sentence_order', prompt: '請排列以下句子成一段通順的文字（填寫英文字母順序）：<br>A. 果然，沒過多久江面上大霧瀰漫，連對面都看不清。<br>B. 諸葛亮下令把二十條草船用繩索連起來，向曹營進發。<br>C. 曹操怕有埋伏，不敢輕易出兵，只命弓箭手向江面亂射。<br>D. 天亮霧散後，草船兩側已插滿了十萬多支箭，諸葛亮滿載而歸。', ans: 'BACD', explain: '出發(B) → 大霧瀰漫(A) → 曹軍射箭(C) → 霧散滿載而歸(D)。' },
        { diff: 'advanced', type: 'single', wideInput: true, prompt: '重組句子（請把以下詞語重組成通順完整的句子，並加上標點）：<br>「環保工作 / 市民 / 每位 / 實踐 / 都應該 / 在日常生活中 / 積極」', ans: '每位市民都應該在日常生活中積極實踐環保工作。', explain: '主語「每位市民」＋狀語「都應該在日常生活中積極」＋謂語「實踐環保工作」。' },
        { diff: 'olympiad', type: 'single', catKey: 'sentence_order', prompt: '【尖子五句排序】請排列以下句子成一段通順的文字：<br>A. 原來，荷葉默默為紅蓮遮蔽了狂風驟雨。<br>B. 窗外忽然雷聲大作，傾盆大雨傾瀉而下。<br>C. 我焦急地走到廊前，擔心池塘裏那朵盛開的紅蓮會被雨打殘。<br>D. 這動人的一幕，令我不禁想起了時刻守護我的母親。<br>E. 定睛一看，只見一大片翠綠的荷葉正傾側着覆蓋在紅蓮上方。', ans: 'BCEAD', explain: '下雨(B) → 擔心紅蓮(C) → 見荷葉傾側覆蓋(E) → 明白荷葉遮雨(A) → 聯想母親昇華(D)。' }
      ]
    }
  ];

  // 躍思成語單元三（15個）與單元四（15個）—— 共 30 個，大題上方提供成語選項框（供詞選填）
  const P6_CHI_IDIOMS = [
    {
      id: 'p6_idiom_u3',
      label: '六上成語・單元三（15詞・供詞選填）',
      defaultChecked: true,
      items: [
        { q: '面對別人在背後無稽的流言蜚語，陳先生並不放在心上，只是 [[0]]，繼續專心工作。', a: '一笑置之', exp: '一笑置之：笑一笑就算了，表示不當作一回事。' },
        { q: '弟弟不小心把哥哥熬夜拼好的艦船模型摔得粉碎，氣得哥哥頓時 [[0]]。', a: '七竅生煙', exp: '七竅生煙：形容氣憤到了極點。' },
        { q: '讀到小說中那座荒廢古堡傳來詭異聲響的描寫，膽小的她不禁 [[0]]，背脊發涼。', a: '不寒而慄', exp: '不寒而慄：不冷而發抖，形容非常恐懼。' },
        { q: '忘記帶功課回校的他上課時一直擔心被老師點名檢查，急得 [[0]]，坐立不安。', a: '如坐針氈', exp: '如坐針氈：像坐在插滿針的毛氈上，形容心神不定、極度不安。' },
        { q: '一次測驗失利並不可怕，我們應檢討錯處再接再厲，切忌因此 [[0]]、放棄努力。', a: '自暴自棄', exp: '自暴自棄：自己甘於落後，不求上進。' },
        { q: '話劇社在壓軸一幕的精彩演出扣人心弦，令全場觀眾無不 [[0]]，掌聲經久不息。', a: '拍案叫絕', exp: '拍案叫絕：拍着桌子叫好，形容非常讚賞。' },
        { q: '我只是盡了班長的本分幫忙整理書架，竟獲校長在早會上點名表揚，真令我 [[0]]。', a: '受寵若驚', exp: '受寵若驚：受到過分的寵愛或禮遇而感到意外和驚喜。' },
        { q: '雖然那次比賽失誤已經過去半年，但他心裏仍然 [[0]]，始終放不下這件事。', a: '耿耿於懷', exp: '耿耿於懷：把不愉快或牽掛的事一直放在心上，難以忘懷。' },
        { q: '聽完老師用圖表拆解這道複雜的百分數應用題後，我頓時 [[0]]，原來解法這麼清晰！', a: '恍然大悟', exp: '恍然大悟：突然完全明白過來。' },
        { q: '包拯為官公正廉明、[[0]]，對任何欺壓百姓的惡霸都絕不姑息。', a: '疾惡如仇', exp: '疾惡如仇：痛恨壞人壞事就像對待仇敵一樣。' },
        { q: '天氣預報明明說週末天晴，他卻整天擔心會刮颱風取消旅行，真是 [[0]]。', a: '庸人自擾', exp: '庸人自擾：本來沒事卻自己找麻煩、自尋煩惱。' },
        { q: '退休後的爺爺每天早上到公園打太極、品茗看報，生活過得十分 [[0]]。', a: '悠然自得', exp: '悠然自得：形容神態悠閒、心情舒適滿足。' },
        { q: '接連遭遇生意失敗與意外打擊後，他一度感到 [[0]]，幸得家人鼓勵才重新振作。', a: '萬念俱灰', exp: '萬念俱灰：所有念頭都像死灰一樣熄滅，形容極度絕望。' },
        { q: '弟弟一踏進主題樂園便玩得不亦樂乎，傍晚時分竟 [[0]]，連家也不想回了。', a: '樂不思蜀', exp: '樂不思蜀：快樂得不想念家鄉，形容沉迷玩樂忘了返回。' },
        { q: '商場內突然停電陷入漆黑，部分顧客一時 [[0]]，幸好保安員迅速疏導大家。', a: '驚惶失措', exp: '驚惶失措：驚慌害怕得不知如何是好。' }
      ]
    },
    {
      id: 'p6_idiom_u4',
      label: '六上成語・單元四（15詞・供詞選填）',
      defaultChecked: true,
      items: [
        { q: '為了協助社區長者渡過寒冬，義工團隊 [[0]] 地籌募禦寒衣物並逐戶派發。', a: '不遺餘力', exp: '不遺餘力：用出全部力量，一點也不保留。' },
        { q: '殘疾運動員憑着 [[0]] 的堅強意志克服無數困難，最終在國際賽場奪金。', a: '百折不撓', exp: '百折不撓：受盡多次挫折仍毫不動搖屈服。' },
        { q: '學習應由基礎打起、循序漸進，切忌基礎未穩便 [[0]]，妄想一步登天。', a: '好高騖遠', exp: '好高騖遠：不切實際地追求過高過遠的目標。' },
        { q: '他平日 [[0]]，既不願分擔家務又懶於溫習，整天只想着玩樂享福。', a: '好逸惡勞', exp: '好逸惡勞：貪圖安逸，厭惡勞動。' },
        { q: '閱讀課外書時應細細思考箇中道理，如果只是 [[0]] 地草草翻過，便很難有收穫。', a: '囫圇吞棗', exp: '囫圇吞棗：比喻學習或讀書不求甚解、籠統接受。' },
        { q: '做專題研習要有始有終，切不可一開始興致勃勃，到最後卻 [[0]]、草草了事。', a: '虎頭蛇尾', exp: '虎頭蛇尾：比喻做事開始時聲勢浩大，後來卻勁頭全無、草率收場。' },
        { q: '在確鑿的鐵證面前，他竟然還想顛倒黑白、[[0]]，實在令人氣憤。', a: '指鹿為馬', exp: '指鹿為馬：比喻故意顛倒是非、混淆黑白。' },
        { q: '制定活動方案前應深思熟慮，不要今天改這個明天改那個，總是 [[0]] 令隊員無所適從。', a: '朝三暮四', exp: '朝三暮四：比喻反覆無常、經常改變主意。' },
        { q: '挑選學習工具應注重實用內容而非華麗包裝，否則便像 [[0]] 一樣本末倒置。', a: '買櫝還珠', exp: '買櫝還珠：比喻沒有眼光、取捨不當，只重外表而忽視內在價值。' },
        { q: '在郊野公園隨意亂拋垃圾甚至違法生火，這種 [[0]] 破壞環境的行為必須嚴懲。', a: '肆無忌憚', exp: '肆無忌憚：任意胡為，毫無顧忌。' },
        { q: '科技日新月異，企業必須勇於創新突破，如果只會 [[0]]，終將被時代淘汰。', a: '墨守成規', exp: '墨守成規：固守舊規矩、不肯變通革新。' },
        { q: '為了趕及在展覽開幕前完成機械人編程，隊員們連續數天 [[0]] 地埋頭測試。', a: '廢寢忘餐', exp: '廢寢忘餐：專心致志到連睡覺吃飯都忘了。' },
        { q: '古代戰場上，這位英勇的先鋒將軍總是身先士卒、[[0]]，令敵軍聞風喪膽。', a: '衝鋒陷陣', exp: '衝鋒陷陣：不顧危險衝入敵人陣地，形容作戰英勇無畏。' },
        { q: '班上本來氣氛和諧，全因那幾個愛搬弄是非的人在背後 [[0]]，才引發無謂爭執。', a: '興風作浪', exp: '興風作浪：比喻挑起事端、煽動製造混亂。' },
        { q: '只要我們保持 [[0]] 的鑽研精神，每天堅持練習，再難的奧數題也終能迎刃而解。', a: '鍥而不捨', exp: '鍥而不捨：比喻有恆心、有毅力，堅持不懈。' }
      ]
    }
  ];

  // P6 漢語拼音譯寫句子（5題，支援普通話語音朗讀與拼音翻譯成漢字）
  const P6_CHI_PINYIN_SENTENCES = [
    {
      id: 'p6_py_1',
      pinyin: 'yáng guāng sǎ zài wǒ de liǎn páng, xīn zhōng bù jīn fàn qǐ yī zhèn nuǎn yì.',
      ans: '陽光灑在我的臉龐，心中不禁泛起一陣暖意。',
      acceptAlts: ['陽光灑在我的臉龐,心中不禁泛起一陣暖意。', '陽光灑在我的臉龐，心中不禁泛起一陣暖意'],
      exp: 'yáng guāng（陽光）sǎ zài（灑在）wǒ de liǎn páng（我的臉龐），xīn zhōng（心中）bù jīn（不禁）fàn qǐ（泛起）yī zhèn nuǎn yì（一陣暖意）。'
    },
    {
      id: 'p6_py_2',
      pinyin: 'fán mì de yǔ diǎn sǎ luò zài hú miàn.',
      ans: '繁密的雨點灑落在湖面。',
      acceptAlts: ['繁密的雨點灑落在湖面'],
      exp: 'fán mì（繁密）de yǔ diǎn（的雨點）sǎ luò（灑落）zài hú miàn（在湖面）。'
    },
    {
      id: 'p6_py_3',
      pinyin: 'wēi ruò de dēng guāng zhào shè zhe lěng qīng de jiē dào.',
      ans: '微弱的燈光照射着冷清的街道。',
      acceptAlts: ['微弱的燈光照射著冷清的街道。', '微弱的燈光照射着冷清的街道', '微弱的燈光照射著冷清的街道'],
      exp: 'wēi ruò（微弱）de dēng guāng（的燈光）zhào shè zhe（照射着）lěng qīng（冷清）de jiē dào（的街道）。'
    },
    {
      id: 'p6_py_4',
      pinyin: 'dān jīng shòu pà de rì zi zǒng suàn guò qù le.',
      ans: '擔驚受怕的日子總算過去了。',
      acceptAlts: ['擔驚受怕的日子總算過去了'],
      exp: 'dān jīng shòu pà（擔驚受怕）de rì zi（的日子）zǒng suàn（總算）guò qù le（過去了）。'
    },
    {
      id: 'p6_py_5',
      pinyin: 'jū mín de tīng jué gōng néng hé xīn lǐ jiàn kāng.',
      ans: '居民的聽覺功能和心理健康。',
      acceptAlts: ['居民的聽覺功能和心理健康'],
      exp: 'jū mín（居民）de tīng jué gōng néng（的聽覺功能）hé xīn lǐ jiàn kāng（和心理健康）。'
    }
  ];

  // P6 一鍵預設組合：【六上中文期考全真範圍（20詞＋30成語＋5句拼音）】
  const P6_TERM_EXAM_PRESET = {
    label: '六上中文期考全真範圍（20詞＋30成語＋5句拼音）',
    vocab20: [
      '率領', '妥當', '瀰漫', '埋伏', '悚然一驚',
      '擔驚受怕', '導致', '廢寢忘食', '擴散', '澄清',
      '持續', '嚴格', '煩悶', '徘徊', '遮蔽',
      '覆蓋', '納涼', '彷彿', '靜寂', '搖搖欲墜'
    ],
    idioms30: [
      ...P6_CHI_IDIOMS[0].items.map(x => x.a),
      ...P6_CHI_IDIOMS[1].items.map(x => x.a)
    ],
    pinyin5: P6_CHI_PINYIN_SENTENCES
  };

  // ---------------------------------------------------------------------------
  // 3. 匯出 window.CURRICULUM_P6
  // ---------------------------------------------------------------------------
  window.CURRICULUM_P6 = {
    grade: 'p6',
    gradeLabel: '六年級',
    math: {
      dimensions: [
        { key: 'textbook', title: 'P6 重點實裝單元（動態出題）', icon: '🎯' },
        { key: 'workbook', title: '進階延伸單元（可選）', icon: '📝' },
        { key: 'idiom', title: '下期與補充單元', icon: '⚡' }
      ],
      units: P6_MATH_UNITS
    },
    chi: {
      dimensions: [
        { key: 'textbook', title: '識字加油站（單元1–5・共50詞＋背默金句・不供詞）', icon: '🏮' },
        { key: 'workbook', title: '六上語文知識與漢語拼音譯寫', icon: '📝' },
        { key: 'idiom', title: '成語庫（六上單元3–4必考30詞＋躍思8法寶・供詞選填）', icon: '✨' },
        { key: 'lessons', title: '課本課次母庫（六上第1–16課・單課自由跳選）', icon: '📖' }
      ],
      vocabUnits: [
        { id: 'u1', unit: 1, label: '單元一（10詞・第1、3課）', defaultChecked: true },
        { id: 'u2', unit: 2, label: '單元二（10詞・第5、6課）', defaultChecked: true },
        { id: 'u3', unit: 3, label: '單元三（10詞・第7、8課）', defaultChecked: true },
        { id: 'u4', unit: 4, label: '單元四（10詞・第13、14課）', defaultChecked: false },
        { id: 'u5', unit: 5, label: '單元五（10詞・第9、10課）', defaultChecked: false },
        { id: 'p6_sentences', unit: 0, label: '✨ 附：背默金句填充', defaultChecked: true }
      ],
      textbook: P6_CHI_TEXTBOOK_LESSONS,
      workbook: P6_CHI_WORKBOOK,
      idiomsP6: P6_CHI_IDIOMS,
      pinyinSentences: P6_CHI_PINYIN_SENTENCES,
      termExamPreset: P6_TERM_EXAM_PRESET
    },
    eng: { units: [], templates: [] },
    hum: { units: [], templates: [] },
    sci: { units: [], templates: [] },
    templates: P6_TEMPLATES
  };
})();
