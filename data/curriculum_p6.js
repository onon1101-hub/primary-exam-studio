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
        { key: 'workbook', title: '語文知識與高階辨析', icon: '📝' },
        { key: 'idiom', title: '躍思《100個小學生必學成語》（8大法寶・不供詞）', icon: '✨' }
      ],
      vocabUnits: [
        { id: 'u1', unit: 1, label: '單元一（10詞・第1、3課）', defaultChecked: true },
        { id: 'u2', unit: 2, label: '單元二（10詞・第5、6課）', defaultChecked: true },
        { id: 'u3', unit: 3, label: '單元三（10詞・第7、8課）', defaultChecked: true },
        { id: 'u4', unit: 4, label: '單元四（10詞・第13、14課）', defaultChecked: false },
        { id: 'u5', unit: 5, label: '單元五（10詞・第9、10課）', defaultChecked: false },
        { id: 'p6_sentences', unit: 0, label: '✨ 附：背默金句填充', defaultChecked: true }
      ]
    },
    eng: { units: [], templates: [] },
    hum: { units: [], templates: [] },
    sci: { units: [], templates: [] },
    templates: P6_TEMPLATES
  };
})();
