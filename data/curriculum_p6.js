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
      id: 'rhetoric_p6', label: '修辭與寫作技巧辨析（明喻／暗喻・擬人・誇張・排比・反問・設問・對偶・反覆・借喻・對比）', defaultChecked: true, marks: 3,
      items: [
        { diff: 'standard', type: 'mc', rhetoricTags: ['明喻／暗喻'], prompt: '「母親啊！你是荷葉，我是紅蓮。」這句運用了哪一種修辭手法？', options: { A: '明喻', B: '暗喻', C: '誇張', D: '對偶' }, ans: 'B', explain: '用「是」直接把母親比作荷葉、自己比作紅蓮，屬於暗喻。' },
        { diff: 'standard', type: 'mc', rhetoricTags: ['擬人'], prompt: '「春風輕輕撫摸着大地，喚醒了沉睡了一整個冬天的小草。」這句運用了哪種修辭？', options: { A: '擬人', B: '設問', C: '對偶', D: '排比' }, ans: 'A', explain: '賦予春風「撫摸、喚醒」和小草「沉睡」等人類動作，屬於擬人。' },
        { diff: 'standard', type: 'mc', rhetoricTags: ['排比'], prompt: '「青春是一首激昂的樂曲，奏響拼搏的強音；青春是一幅絢麗的畫卷，描繪夢想的藍圖；青春是一段閃亮的航程，承載無畏的希望。」這段主要運用了哪種修辭手法增強語勢？', options: { A: '設問', B: '排比', C: '反問', D: '借喻' }, ans: 'B', explain: '三個結構整齊、語氣貫通的「青春是……」分句並列，屬於排比。' },
        { diff: 'advanced', type: 'mc', rhetoricTags: ['對偶'], prompt: '「學海無涯苦作舟，書山有路勤為徑。」這句字數相等、詞性相對、意義相關，運用了哪種修辭？', options: { A: '排比', B: '反問', C: '對偶', D: '誇張' }, ans: 'C', explain: '上下兩句結構相同、字數相等、詞性相對，屬於對偶。' },
        { diff: 'advanced', type: 'mc', rhetoricTags: ['設問'], prompt: '「為甚麼我們要珍惜食水呢？因為地球上可供人類直接飲用的淡水資源極為有限。」這句運用了哪種修辭？', options: { A: '反問', B: '設問', C: '誇張', D: '暗喻' }, ans: 'B', explain: '自問自答以引起讀者注意和思考，屬於設問。' },
        { diff: 'advanced', type: 'mc', rhetoricTags: ['反問'], prompt: '「面對如此嚴峻的氣候變化挑戰，我們難道可以袖手旁觀嗎？」這句運用了哪種修辭？', options: { A: '設問', B: '反問', C: '對偶', D: '反覆' }, ans: 'B', explain: '問而不答、以反詰語氣強烈表達「絕不可以袖手旁觀」，屬於反問。' },
        { diff: 'advanced', type: 'mc', rhetoricTags: ['反覆'], prompt: '「盼望着，盼望着，春風吹過山野，新芽悄悄探出了頭。」句首重疊兩次「盼望着」，運用了哪種修辭？', options: { A: '反覆', B: '排比', C: '對偶', D: '誇張' }, ans: 'A', explain: '刻意重複「盼望着」以強化殷切期盼的情感，屬於反覆。' },
        { diff: 'advanced', type: 'mc', rhetoricTags: ['借喻'], prompt: '「窗外落下了無數銀針，打在屋瓦上沙沙作響。」句中不提「雨絲」和「像」，直接稱雨為「銀針」，屬於哪種修辭？', options: { A: '明喻', B: '暗喻', C: '借喻', D: '擬人' }, ans: 'C', explain: '本體與喻詞全省略，直接以喻體「銀針」代替細雨，屬於借喻。' },
        { diff: 'advanced', type: 'mc', rhetoricTags: ['對比／襯托'], prompt: '「屋內炭火溫暖、歡聲笑語不斷；屋外卻北風呼嘯、大雪紛飛。」這句主要運用了哪種寫作技巧？', options: { A: '對比／襯托', B: '設問', C: '反問', D: '誇張' }, ans: 'A', explain: '以屋外嚴寒襯托屋內溫馨，形成鮮明對比。' },
        { diff: 'olympiad', type: 'mc', rhetoricTags: ['誇張'], prompt: '【尖子綜合修辭】「這座摩天大廈高聳入雲，站在頂樓彷彿一伸手就能摘下天上的星星。」這句主要運用了哪種修辭手法？', options: { A: '誇張', B: '對偶', C: '排比', D: '設問' }, ans: 'A', explain: '「一伸手就能摘下星星」故意言過其實以突出大廈極高，屬於誇張。' },
        { diff: 'olympiad', type: 'mc', rhetoricTags: ['排比', '反問'], prompt: '【尖子排比與反問】「沒有辛勤的耕耘，哪有豐碩的收穫？沒有日夜的苦練，哪有賽場的輝煌？沒有不懈的堅持，哪有夢想的實現？」這段同時運用了哪兩種修辭？', options: { A: '設問與暗喻', B: '排比與反問', C: '對偶與擬人', D: '誇張與借代' }, ans: 'B', explain: '三個結構相同的問句並列成「排比」，且問而不答、答案顯而易見，屬「反問」。' }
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
      id: 'order_reorder', label: '排句成段與重組句子（全對才給分）', defaultChecked: true, marks: 4,
      items: [
        { diff: 'standard', type: 'single', catKey: 'sentence_order', prompt: '請排列以下句子成一段通順的文字（填寫英文字母順序，全對才給分）：<br>A. 果然，沒過多久江面上大霧瀰漫，連對面都看不清。<br>B. 諸葛亮下令把二十條草船用繩索連起來，向曹營進發。<br>C. 曹操怕有埋伏，不敢輕易出兵，只命弓箭手向江面亂射。<br>D. 天亮霧散後，草船兩側已插滿了十萬多支箭，諸葛亮滿載而歸。', ans: 'BACD', explain: '出發(B) → 大霧瀰漫(A) → 曹軍射箭(C) → 霧散滿載而歸(D)。' },
        { diff: 'advanced', type: 'single', wideInput: true, prompt: '重組句子（請把以下詞語重組成通順完整的句子，並加上標點，全對才給分）：<br>「環保工作 / 市民 / 每位 / 實踐 / 都應該 / 在日常生活中 / 積極」', ans: '每位市民都應該在日常生活中積極實踐環保工作。', explain: '主語「每位市民」＋狀語「都應該在日常生活中積極」＋謂語「實踐環保工作」。' },
        { diff: 'olympiad', type: 'single', catKey: 'sentence_order', prompt: '【尖子五句排序】請排列以下句子成一段通順的文字（填寫英文字母順序，全對才給分）：<br>A. 原來，荷葉默默為紅蓮遮蔽了狂風驟雨。<br>B. 窗外忽然雷聲大作，傾盆大雨傾瀉而下。<br>C. 我焦急地走到廊前，擔心池塘裏那朵盛開的紅蓮會被雨打殘。<br>D. 這動人的一幕，令我不禁想起了時刻守護我的母親。<br>E. 定睛一看，只見一大片翠綠的荷葉正傾側着覆蓋在紅蓮上方。', ans: 'BCEAD', explain: '下雨(B) → 擔心紅蓮(C) → 見荷葉傾側覆蓋(E) → 明白荷葉遮雨(A) → 聯想母親昇華(D)。' }
      ]
    }
  ];

  // 六年級專用躍思成語書原裝「法寶 1–8」（共 118 個，與 P3 成語庫嚴格隔離；大題上方提供成語選項框）
  const P6_CHI_IDIOMS = [
    {
      id: 'p6_fabao1',
      label: '法寶1 環境自拍鏡（第7–14頁・15詞）',
      defaultChecked: false,
      items: [
        { q: '正當大家在湖畔陶醉於夕陽美景時，旁邊突然傳來刺耳的爭吵聲，真是 [[0]]。', a: '大煞風景', exp: '大煞風景：破壞美好的氣氛或景致，令人掃興。' },
        { q: '這座大型綜合博物館的展品 [[0]]，從遠古化石到現代航天科技應有盡有。', a: '包羅萬象', exp: '包羅萬象：容納一切，形容內容極其豐富廣泛。' },
        { q: '那支球隊因內部意見嚴重不合、互相推卸責任，結果團隊 [[0]]，無緣決賽。', a: '分崩離析', exp: '分崩離析：形容集團、國家或組織四分五裂、瓦解分散。' },
        { q: '這家老字號餐廳自從搬到偏僻巷弄且疏於宣傳後，生意一落千丈，如今變得 [[0]]。', a: '門可羅雀', exp: '門可羅雀：門前冷清得可以張網捕雀，形容來客稀少、非常冷落。' },
        { q: '距離校際運動會只剩一星期，操場上各項田徑預賽與啦啦隊排練正進行得 [[0]]。', a: '如火如荼', exp: '如火如荼：形容氣勢旺盛、場面熱烈興旺。' },
        { q: '近年環保意識高漲，社區裏的裸買店和再生能源項目如 [[0]] 般不斷湧現。', a: '雨後春筍', exp: '雨後春筍：比喻新事物大量而迅速地湧現出來。' },
        { q: '地質公園裏的六角柱狀火山岩結構奇特、壯麗非凡，令人不禁讚歎大自然的 [[0]]。', a: '鬼斧神工', exp: '鬼斧神工：形容建築、雕塑或自然景觀技藝精巧得彷彿非人力所能及。' },
        { q: '八號烈風訊號懸掛期間，海面捲起 [[0]] 般的巨浪，不斷拍打防波堤。', a: '排山倒海', exp: '排山倒海：形容力量強大、聲勢浩大，不可阻擋。' },
        { q: '每逢農曆新年，維多利亞公園和各大商場都會 [[0]]，處處洋溢着喜慶氣氛。', a: '張燈結綵', exp: '張燈結綵：掛起花燈、結上彩帶，形容節日或喜慶熱鬧的景象。' },
        { q: '書展開幕當天，前來選購新書的市民 [[0]]，會場入口排起了長長的人龍。', a: '絡繹不絕', exp: '絡繹不絕：形容行人、車馬來往頻繁，連續不斷。' },
        { q: '短短五十年間，這片昔日的漁村已蛻變成高樓林立的金融中心，真有 [[0]] 之感。', a: '滄海桑田', exp: '滄海桑田：大海變成農田，農田變成大海，比喻世事變遷極大。' },
        { q: '連日暴雨引發山泥傾瀉，災區上空籠罩着一片 [[0]]，令人倍感沉重。', a: '愁雲慘霧', exp: '愁雲慘霧：原指陰沉淒涼的雲霧，形容令人憂愁悲慘的景象或氣氛。' },
        { q: '週末的銅鑼灣行人專用區總是 [[0]]，逛街購物的市民和遊客川流不息。', a: '熙來攘往', exp: '熙來攘往：形容人來人往，非常熱鬧擁擠。' },
        { q: '國慶煙花匯演在維港上空綻放時，五彩光影伴隨着 [[0]] 的巨響，震撼全場。', a: '震耳欲聾', exp: '震耳欲聾：聲音極大，幾乎把耳朵震聾。' },
        { q: '年三十晚的花市熱鬧非凡，通道上遊人 [[0]]，連轉身都十分困難。', a: '摩肩接踵', exp: '摩肩接踵：肩碰肩、腳碰腳，形容人多得非常擁擠。' }
      ]
    },
    {
      id: 'p6_fabao2',
      label: '法寶2 言行識別按鈕（第17–24頁・15詞）',
      defaultChecked: false,
      items: [
        { q: '音樂廳燈光漸暗，全場觀眾隨即 [[0]]，屏息靜候交響樂團奏響第一樂章。', a: '正襟危坐', exp: '正襟危坐：整理好衣襟端正坐着，形容態度莊重嚴肅。' },
        { q: '「早睡早起身體好」雖然是 [[0]]，卻是維持健康的金科玉律。', a: '老生常談', exp: '老生常談：聽慣了的、沒有新意的老話。' },
        { q: '有意見應該光明正大地提出來討論，不應在背後 [[0]]，暗中中傷同學。', a: '含沙射影', exp: '含沙射影：比喻暗中用惡毒的言語攻擊或陷害別人。' },
        { q: '看到話劇中丑角誇張滑稽的表情與動作，台下觀眾全都 [[0]]，笑出聲來。', a: '忍俊不禁', exp: '忍俊不禁：忍不住要發笑。' },
        { q: '寫作應培養個人風格，如果一味盲目模仿名家而丟失本色，就會落得 [[0]] 的下場。', a: '邯鄲學步', exp: '邯鄲學步：比喻盲目模仿別人，不但沒學好，反而把自己原有的本領也忘了。' },
        { q: '她不顧自身條件胡亂模仿明星的浮誇打扮，結果適得其反，成了 [[0]] 的笑柄。', a: '東施效顰', exp: '東施效顰：比喻不顧自身條件盲目模仿別人，結果顯得更加難看可笑。' },
        { q: '做專題研習貴在獨立思考，切不可只懂抄襲網上論點、[[0]]。', a: '拾人牙慧', exp: '拾人牙慧：比喻拾取別人的隻言片語或見解當作自己的話。' },
        { q: '經歷那次嚴重教訓後，他痛下決心 [[0]]，徹底改掉偷懶撒謊的壞習慣。', a: '洗心革面', exp: '洗心革面：徹底悔改，重新做人。' },
        { q: '即使在辯論比賽中遇到對方的尖銳質詢，主辯依然 [[0]]，從容有條理地逐點反駁。', a: '神色自若', exp: '神色自若：神情臉色自然鎮定，毫不慌張。' },
        { q: '去年校隊在決賽惜敗後毫不氣餒，苦練一年後今年以更強陣容 [[0]]，終於奪冠。', a: '捲土重來', exp: '捲土重來：比喻失敗後重整力量，再次發起攻勢或東山再起。' },
        { q: '贏了一場熱身賽就 [[0]]、目中無人，這種驕傲心態很容易在正式比賽中落敗。', a: '趾高氣揚', exp: '趾高氣揚：走路時腳步抬得高、神氣十足，形容驕傲自滿、得意忘形。' },
        { q: '面對老師拿出來的確鑿證據，原本強詞奪理的他頓時 [[0]]，羞愧地低下頭。', a: '無言以對', exp: '無言以對：沒有話可以回答，形容理屈詞窮。' },
        { q: '陳老師總是 [[0]]，用生動例子耐心地引導我們一步步思考解題方法。', a: '循循善誘', exp: '循循善誘：有步驟地善於引導和啟發別人學習。' },
        { q: '畢業典禮上，校長 [[0]] 地勉勵畢業生要保持好奇心、懂得感恩與承擔責任。', a: '語重心長', exp: '語重心長：話語誠懇深重，充滿關懷與期許。' },
        { q: '面對欺凌弱小同學的行為，班長 [[0]] 地站出來制止，贏得全班掌聲。', a: '義正辭嚴', exp: '義正辭嚴：道理正當、措辭嚴正有力。' }
      ]
    },
    {
      id: 'p6_fabao3',
      label: '法寶3 感受蠟筆（第27–34頁・15詞）',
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
      id: 'p6_fabao4',
      label: '法寶4 態度凝固劑（第37–44頁・15詞）',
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
    },
    {
      id: 'p6_fabao5',
      label: '法寶5 人際交往螺絲批（第47–54頁・13詞）',
      defaultChecked: false,
      items: [
        { q: '那兩個欺詐集團的頭目串通一氣、狼狽為奸，根本就是 [[0]]。', a: '一丘之貉', exp: '一丘之貉：比喻同類的壞人，彼此沒有差別。' },
        { q: '昔日恩人落難時，他不但沒有伸出援手，反而落井下石，真是 [[0]]！', a: '忘恩負義', exp: '忘恩負義：忘記別人對自己的恩惠，做出背棄道義的事。' },
        { q: '他們相識十多年，每逢遇上難題總會 [[0]] 地傾訴心事，互相扶持。', a: '推心置腹', exp: '推心置腹：比喻以真心待人，坦誠相交。' },
        { q: '經過一個暑假的刻苦訓練，志強的英語演講進步神速，令全班同學都對他 [[0]]。', a: '刮目相看', exp: '刮目相看：用新的眼光看待，形容別人進步顯著。' },
        { q: '這場校際籃球決賽兩隊實力 [[0]]，直到最後十秒才分出勝負。', a: '旗鼓相當', exp: '旗鼓相當：比喻雙方力量、水平不相上下。' },
        { q: '面對對方的無禮挑釁，他念及多年情誼先 [[0]]，希望和平化解分歧。', a: '退避三舍', exp: '退避三舍：比喻主動退讓，不與人相爭。' },
        { q: '在環保政策的辯論會上，正反雙方就塑膠徵費展開了 [[0]] 的激烈交鋒。', a: '針鋒相對', exp: '針鋒相對：比喻雙方在意見、言論或行動上尖銳對立。' },
        { q: '天下父母無不 [[0]]，但更重要的是尊重孩子的興趣，陪伴他們健康成長。', a: '望子成龍', exp: '望子成龍：盼望子女成才、有出息。' },
        { q: '生態系統中各個物種彼此依存、[[0]]，任何一環受破壞都會波及整體。', a: '脣亡齒寒', exp: '脣亡齒寒：比喻雙方關係極為密切，利害相連、休戚與共。' },
        { q: '寫讀書報告時要核對清楚作者資料，切勿把李白的詩說成杜甫寫的，鬧出 [[0]] 的笑話。', a: '張冠李戴', exp: '張冠李戴：比喻弄錯對象或事實，把甲的事安到乙頭上。' },
        { q: '想說服以壟斷牟利的不法商人主動讓利給消費者，無異於 [[0]]，根本不可能成功。', a: '與虎謀皮', exp: '與虎謀皮：比喻跟惡人商量要損害他自身利益的事，絕不會成功。' },
        { q: '衝動之下說出的傷人話語就如 [[0]]，事後再怎樣後悔也難以完全挽回。', a: '覆水難收', exp: '覆水難收：倒在地上的水難以收回，比喻事情已成定局無法挽回。' },
        { q: '兩家公司為了爭奪市場惡性減價，結果 [[0]]，反而讓第三家競爭對手漁翁得利。', a: '鷸蚌相持', exp: '鷸蚌相持：比喻雙方爭執不下、兩敗俱傷，讓第三者從中得利。' }
      ]
    },
    {
      id: 'p6_fabao6',
      label: '法寶6 妙計收納箱（第57–64頁・15詞）',
      defaultChecked: false,
      items: [
        { q: '接力賽最後一棒起跑後，小朗 [[0]] 衝刺到底，成功為班級奪得冠軍。', a: '一鼓作氣', exp: '一鼓作氣：趁着士氣最旺盛時一口氣把事情完成。' },
        { q: '球隊落後兩球之際，隊長臨危受命登場 [[0]]，連入三球反敗為勝。', a: '力挽狂瀾', exp: '力挽狂瀾：比喻盡力挽回極其危急的局勢。' },
        { q: '學校實施新的電子排隊分流系統後，小息小食部的擠迫情況 [[0]] 地得到改善。', a: '立竿見影', exp: '立竿見影：比喻採取措施後很快就能看到明顯成效。' },
        { q: '掌握了「設未知數列方程」的竅門後，這些原本棘手的應用題全都 [[0]]。', a: '迎刃而解', exp: '迎刃而解：比喻主要問題解決了，其他問題就很容易順利解決。' },
        { q: '謝謝你借我這本珍藏版百科全書，我一定會小心愛護，下星期定當 [[0]]。', a: '完璧歸趙', exp: '完璧歸趙：比喻把借來的物品完好無損地歸還原主。' },
        { q: '他不顧風險把全部積蓄投入高危投機項目，這種 [[0]] 的做法實在太冒險了。', a: '孤注一擲', exp: '孤注一擲：在危急時把全部力量拿出來作最後一搏。' },
        { q: '越王勾踐戰敗後 [[0]]、發憤圖強，最終成功復國，這段歷史令人敬佩。', a: '卧薪嘗膽', exp: '卧薪嘗膽：形容刻苦自勵、忍辱負重以求雪恥成功。' },
        { q: '開學第一天，班主任與同學們 [[0]]：準時交功課、專心聽講、互相尊重。', a: '約法三章', exp: '約法三章：事先共同約定好幾條簡明規則，大家一同遵守。' },
        { q: '每次測驗後都應把錯題記進錯題簿反覆檢討，以免下次考試 [[0]]。', a: '重蹈覆轍', exp: '重蹈覆轍：比喻不吸取教訓，再犯從前犯過的錯誤。' },
        { q: '籌辦開放日攤位必須 [[0]] 地完成策劃、採購和綵排，切忌臨急抱佛腳。', a: '按部就班', exp: '按部就班：按照一定的條理和步驟循序進行。' },
        { q: '這名詐騙犯在多地設立空殼公司企圖逃避追查，真是 [[0]]，但最終仍難逃法網。', a: '狡兔三窟', exp: '狡兔三窟：比喻藏身之處甚多，或設法多方留後路以避禍。' },
        { q: '學習樂器沒有捷徑，必須從音階指法練起、[[0]]，才能演奏高難度樂曲。', a: '循序漸進', exp: '循序漸進：按照次序一步一步地深入提高。' },
        { q: '每天堅持背誦兩個成語，一年下來便能 [[0]]，大幅豐富自己的寫作詞庫。', a: '集腋成裘', exp: '集腋成裘：比喻積少成多，把微小的力量聚集起來成就大事。' },
        { q: '在瞬息萬變的商業環境中，企業領導者必須懂得 [[0]]，適時調整發展策略。', a: '審時度勢', exp: '審時度勢：仔細觀察分析時機與形勢，作出正確判斷。' },
        { q: '解決社區噪音問題需要加強立法執法與公眾教育 [[0]]，方能見效。', a: '雙管齊下', exp: '雙管齊下：比喻同時採取兩種辦法或從兩方面一起進行。' }
      ]
    },
    {
      id: 'p6_fabao7',
      label: '法寶7 處境透視鏡（第67–74頁・15詞）',
      defaultChecked: false,
      items: [
        { q: '雖然他精通音樂和繪畫，但對電腦編程卻 [[0]]，連基本指令也不明白。', a: '一竅不通', exp: '一竅不通：比喻對某事物完全不懂、毫無認識。' },
        { q: '不腳踏實地溫習卻幻想靠幸運猜中所有考題，簡直是 [[0]]，白費心機。', a: '水中撈月', exp: '水中撈月：比喻去做根本做不到的事，徒勞無功。' },
        { q: '那些為人類醫學進步作出無私奉獻的科學家，他們的功績將 [[0]]。', a: '永垂不朽', exp: '永垂不朽：光輝事蹟和精神永遠流傳，永不磨滅。' },
        { q: '這支球隊連輸三場加上主力受傷，如今積分墊底，陷入了 [[0]] 的困境。', a: '四面楚歌', exp: '四面楚歌：比喻四面受敵、孤立無援的危急處境。' },
        { q: '拼裝這座三千塊積木城堡就差最後一塊尖頂時不慎碰倒，真是 [[0]]，令人惋惜！', a: '功虧一簣', exp: '功虧一簣：比喻做事情只差最後一點努力而未能成功，前功盡棄。' },
        { q: '烈日當空下，建築工人們依然在工地上揮汗搬運鋼筋，個個忙得 [[0]]。', a: '汗流浹背', exp: '汗流浹背：汗水濕透了整個背部，形容極度勞累或驚恐緊張。' },
        { q: '他原以為買彩票就能一夜致富，開獎後才發現一切不過是 [[0]]。', a: '南柯一夢', exp: '南柯一夢：形容一場空歡喜、虛幻不實的夢境。' },
        { q: '廉頗明白自己誤會了藺相如的苦心後，立刻親自登門 [[0]]，成為千古美談。', a: '負荊請罪', exp: '負荊請罪：主動向對方認錯賠罪，請求原諒。' },
        { q: '這家公司管理混亂、虧損嚴重多年卻拒絕改革，如今已 [[0]]，難以挽救。', a: '病入膏肓', exp: '病入膏肓：形容病情極為嚴重無藥可救，也比喻事態嚴重到無法挽救。' },
        { q: '在國際書法大師面前即席揮毫，我這點微末功力實在是 [[0]]，獻醜了。', a: '班門弄斧', exp: '班門弄斧：比喻在行家面前賣弄本領，不自量力。' },
        { q: '校隊在主場觀眾的吶喊助威下 [[0]]，開場十分鐘便連取兩分。', a: '氣勢如虹', exp: '氣勢如虹：形容精神昂揚、氣勢盛大如長虹貫日。' },
        { q: '由於經費大幅削減，社團籌辦展覽時處處 [[0]]，連場地佈置材料也十分緊張。', a: '捉襟見肘', exp: '捉襟見肘：形容衣服破爛，比喻資金、人力嚴重短缺，應付不過來。' },
        { q: '那位奧運短跑冠軍的速度快如閃電，把身後對手遠遠拋離，令大家 [[0]]。', a: '望塵莫及', exp: '望塵莫及：比喻遠遠落後於別人，無法趕上。' },
        { q: '面對未知的新挑戰，我們應勇敢邁出第一步，切勿因為害怕失敗而 [[0]]。', a: '裹足不前', exp: '裹足不前：像綁住了腳一樣不敢前進，形容有所顧慮而停步不前。' },
        { q: '騙徒的幾招伎倆被警方一一拆穿後，他已是 [[0]]，只好束手就擒。', a: '黔驢技窮', exp: '黔驢技窮：比喻有限的一點本領已經用完，再也想不出辦法。' }
      ]
    },
    {
      id: 'p6_fabao8',
      label: '法寶8 事物狀態探射燈（第77–84頁・15詞）',
      defaultChecked: false,
      items: [
        { q: '這篇評論文章對當代青少年閱讀習慣的剖析非常深刻，可謂 [[0]]。', a: '入木三分', exp: '入木三分：原形容書法筆力遒勁，後多比喻分析、見解或描寫非常深刻透徹。' },
        { q: '這部推理小說的情節設計環環相扣、[[0]]，直到最後一頁才揭曉真相。', a: '天衣無縫', exp: '天衣無縫：形容詩文、計劃或事物非常周密完美，找不出一點破綻。' },
        { q: '她在數百名參賽者中憑着獨特創意與紮實功底 [[0]]，奪得全場總冠軍。', a: '出類拔萃', exp: '出類拔萃：形容才華、品德或表現遠遠超出同類。' },
        { q: '這兩起網絡釣魚騙案的作案手法 [[0]]，警方懷疑是同一個犯罪集團所為。', a: '如出一轍', exp: '如出一轍：比喻兩件事的做法、情況或言論完全一樣。' },
        { q: '由於缺乏維修保養，這座歷史建築的結構安全近年 [[0]]，亟需展開保育工程。', a: '每況愈下', exp: '每況愈下：形容情況越來越壞、不斷退步。' },
        { q: '畫家筆下的翠鳥羽毛纖毫畢現、眼神靈動，畫得 [[0]]，彷彿隨時會振翅飛去。', a: '栩栩如生', exp: '栩栩如生：形容藝術形象逼真生動，像活的一樣。' },
        { q: '這批未經篩選的手工陶杯大小厚薄 [[0]]，必須重新分類才能上架。', a: '參差不齊', exp: '參差不齊：形容長短、高低、大小或水平不一致、不整齊。' },
        { q: '上週鄰校剛舉辦完環保市集，[[0]]，我們學校本週也推出「舊書漂流」活動。', a: '無獨有偶', exp: '無獨有偶：不只一個，恰好還有類似或成對的現象。' },
        { q: '在浩瀚無垠的宇宙面前，人類的個人煩惱顯得十分 [[0]]。', a: '微不足道', exp: '微不足道：非常渺小，不值得一提。' },
        { q: '這家堅持以傳統木炭烘焙麵包的舊式餅店，是全區 [[0]] 的老字號之一。', a: '碩果僅存', exp: '碩果僅存：比喻經過淘汰或時間推移後唯一留下來的珍貴人或物。' },
        { q: '警方展開全城嚴密布控，務求把涉案歹徒一網打盡，絕不放過任何 [[0]]。', a: '漏網之魚', exp: '漏網之魚：比喻僥倖逃脫法網或懲罰的壞人。' },
        { q: '經過連月備戰，本校奧數隊在全港邀請賽中力壓群雄，成功 [[0]]。', a: '獨佔鰲頭', exp: '獨佔鰲頭：比喻在考試或競賽中奪得第一名。' },
        { q: '某些網絡潮流往往只是 [[0]]，熱度過後很快便被人遺忘，唯有真材實料能長存。', a: '曇花一現', exp: '曇花一現：比喻美好的事物或現象出現一下便迅速消失。' },
        { q: '古代那位暴君橫徵暴斂、殘害忠良，所犯下的罪行簡直 [[0]]。', a: '罄竹難書', exp: '罄竹難書：形容罪行多得寫都寫不完。' },
        { q: '這首旋律優美、歌詞真摯的經典金曲數十年來一直 [[0]]，深受各年齡層喜愛。', a: '膾炙人口', exp: '膾炙人口：比喻優秀的詩文或事物廣受人們稱讚和傳誦。' }
      ]
    }
  ];

  // P6 漢語拼音譯寫句子（5題，支援正向看拼音寫白話文、逆向看白話文寫／選拼音及雙向混合）
  const P6_CHI_PINYIN_SENTENCES = [
    {
      id: 'p6_py_1',
      pinyin: 'yáng guāng sǎ zài wǒ de liǎn páng, xīn zhōng bù jīn fàn qǐ yī zhèn nuǎn yì.',
      revAcceptAlts: [
        'yáng guāng sǎ zài wǒ de liǎn páng, xīn zhōng bù jīn fàn qǐ yí zhèn nuǎn yì.',
        'yáng guāng sǎ zài wǒ de liǎn páng, xīn zhōng bú jīn fàn qǐ yí zhèn nuǎn yì.'
      ],
      ans: '陽光灑在我的臉龐，心中不禁泛起一陣暖意。',
      acceptAlts: ['陽光灑在我的臉龐,心中不禁泛起一陣暖意。', '陽光灑在我的臉龐，心中不禁泛起一陣暖意'],
      tip: '留意平舌音「灑 sǎ／在 zài」、輕聲「的 de」、後鼻音「光 guāng／龐 páng／中 zhōng」及前鼻音「禁 jīn／泛 fàn／陣 zhèn／暖 nuǎn」。',
      exp: 'yáng guāng（陽光）sǎ zài（灑在）wǒ de liǎn páng（我的臉龐），xīn zhōng（心中）bù jīn（不禁）fàn qǐ（泛起）yī zhèn nuǎn yì（一陣暖意）。'
    },
    {
      id: 'p6_py_2',
      pinyin: 'fán mì de yǔ diǎn sǎ luò zài hú miàn.',
      ans: '繁密的雨點灑落在湖面。',
      acceptAlts: ['繁密的雨點灑落在湖面'],
      tip: '留意前鼻音「繁 fán／點 diǎn／面 miàn」、輕聲「的 de」、平舌音「灑 sǎ／在 zài」及複韻母標調位置（diǎn、luò、miàn）。',
      exp: 'fán mì（繁密）de yǔ diǎn（的雨點）sǎ luò（灑落）zài hú miàn（在湖面）。'
    },
    {
      id: 'p6_py_3',
      pinyin: 'wēi ruò de dēng guāng zhào shè zhe lěng qīng de jiē dào.',
      ans: '微弱的燈光照射着冷清的街道。',
      acceptAlts: ['微弱的燈光照射著冷清的街道。', '微弱的燈光照射着冷清的街道', '微弱的燈光照射著冷清的街道'],
      tip: '留意翹舌音「弱 ruò／照 zhào／射 shè」、輕聲「的 de／着 zhe」及後鼻音「燈 dēng／光 guāng／冷 lěng／清 qīng」。',
      exp: 'wēi ruò（微弱）de dēng guāng（的燈光）zhào shè zhe（照射着）lěng qīng（冷清）de jiē dào（的街道）。'
    },
    {
      id: 'p6_py_4',
      pinyin: 'dān jīng shòu pà de rì zi zǒng suàn guò qù le.',
      revAcceptAlts: ['dān jīng shòu pà de rì zi zǒng suàn guò qu le.'],
      ans: '擔驚受怕的日子總算過去了。',
      acceptAlts: ['擔驚受怕的日子總算過去了'],
      tip: '留意前後鼻音對比「擔 dān／驚 jīng」、翹舌音「受 shòu／日 rì」、平舌音「總 zǒng／算 suàn」及輕聲「的 de／子 zi／了 le」。',
      exp: 'dān jīng shòu pà（擔驚受怕）de rì zi（的日子）zǒng suàn（總算）guò qù le（過去了）。'
    },
    {
      id: 'p6_py_5',
      pinyin: 'jū mín de tīng jué gōng néng hé xīn lǐ jiàn kāng.',
      ans: '居民的聽覺功能和心理健康。',
      acceptAlts: ['居民的聽覺功能和心理健康'],
      tip: '留意 j 拼 ü 省去兩點「居 jū／覺 jué」、輕聲「的 de」、後鼻音「聽 tīng／功 gōng／能 néng／康 kāng」及前鼻音「民 mín／心 xīn／健 jiàn」。',
      exp: 'jū mín（居民）de tīng jué gōng néng（的聽覺功能）hé xīn lǐ jiàn kāng（和心理健康）。'
    }
  ];

  // P6 漢語拼音詞庫（20詞，重用既有 P6 課文必考詞與期考拼音重點詞，嚴格與 P3 隔離）
  const P6_CHI_PINYIN_BANK = [
    { word: '繁密', pinyin: 'fán mì', numAlts: ['fan2 mi4', 'fan2mi4'], tip: '「繁」為前鼻音第二聲 fán（非後鼻音 fáng），「密」為第四聲 mì。' },
    { word: '湖面', pinyin: 'hú miàn', numAlts: ['hu2 mian4', 'hu2mian4'], tip: '「面」為前鼻音 miàn，聲調須標在主要元音 a 上（非 i 上）。' },
    { word: '灑落', pinyin: 'sǎ luò', numAlts: ['sa3 luo4', 'sa3luo4'], tip: '「灑」為平舌音第三聲 sǎ（非翹舌 shǎ），「落」luò 聲調標在 o 上。' },
    { word: '陽光', pinyin: 'yáng guāng', numAlts: ['yang2 guang1', 'yang2guang1'], tip: '兩字皆為後鼻音 ang / uang，「光」guāng 聲調標在 a 上。' },
    { word: '臉龐', pinyin: 'liǎn páng', numAlts: ['lian3 pang2', 'lian3pang2'], tip: '「臉」為前鼻音 liǎn，「龐」為後鼻音 páng。' },
    { word: '暖意', pinyin: 'nuǎn yì', numAlts: ['nuan3 yi4', 'nuan3yi4'], tip: '「暖」聲母為鼻音 n（nuǎn，非邊音 luǎn），聲調標在 a 上。' },
    { word: '微弱', pinyin: 'wēi ruò', numAlts: ['wei1 ruo4', 'wei1ruo4'], tip: '「微」wēi 聲調標在 e 上，「弱」為翹舌音 ruò。' },
    { word: '照射', pinyin: 'zhào shè', numAlts: ['zhao4 she4', 'zhao4she4'], tip: '「照」與「射」皆為翹舌音第四聲 zhào shè（非平舌 zào sè）。' },
    { word: '冷清', pinyin: 'lěng qīng', numAlts: ['leng3 qing1', 'leng3qing1'], tip: '「冷」為邊音後鼻音 lěng，「清」為後鼻音 qīng（非前鼻音 qīn）。' },
    { word: '日子', pinyin: 'rì zi', numAlts: ['ri4 zi', 'ri4 zi5', 'ri4zi', 'ri4zi5'], tip: '「日」為翹舌整體認讀音節 rì，「子」在「日子」中讀輕聲 zi（不標調或標 5）。' },
    { word: '總算', pinyin: 'zǒng suàn', numAlts: ['zong3 suan4', 'zong3suan4'], tip: '兩字皆為平舌音 z / s（非翹舌 zh / sh），「算」suàn 聲調標在 a 上。' },
    { word: '居民', pinyin: 'jū mín', numAlts: ['ju1 min2', 'ju1min2'], tip: '「居」j 拼 ü 須省去兩點寫作 jū，「民」為前鼻音 mín。' },
    { word: '聽覺', pinyin: 'tīng jué', numAlts: ['ting1 jue2', 'ting1jue2'], tip: '「聽」為後鼻音 tīng，「覺」j 拼 üe 省去兩點寫作 jué，聲調標在 e 上。' },
    { word: '健康', pinyin: 'jiàn kāng', numAlts: ['jian4 kang1', 'jian4kang1'], tip: '「健」為前鼻音 jiàn，「康」為後鼻音 kāng。' },
    { word: '徘徊', pinyin: 'pái huái', numAlts: ['pai2 huai2', 'pai2huai2'], tip: '兩字皆讀第二聲，「徊」huái 聲調標在 a 上。' },
    { word: '澄清', pinyin: 'chéng qīng', numAlts: ['cheng2 qing1', 'cheng2qing1'], tip: '「澄」在此讀翹舌後鼻音 chéng，「清」為後鼻音 qīng。' },
    { word: '持續', pinyin: 'chí xù', numAlts: ['chi2 xu4', 'chi2xu4'], tip: '「持」為翹舌音 chí，「續」x 拼 ü 須省去兩點寫作 xù。' },
    { word: '嚴格', pinyin: 'yán gé', numAlts: ['yan2 ge2', 'yan2ge2'], tip: '「嚴」為前鼻音第二聲 yán，「格」讀第二聲 gé。' },
    { word: '遮蔽', pinyin: 'zhē bì', numAlts: ['zhe1 bi4', 'zhe1bi4'], tip: '「遮」為翹舌音第一聲 zhē（非平舌 zē），「蔽」讀第四聲 bì。' },
    { word: '率領', pinyin: 'shuài lǐng', numAlts: ['shuai4 ling3', 'shuai4ling3'], tip: '多音字重點：「率領」讀翹舌音 shuài（在「效率」中才讀 lǜ），「領」為後鼻音 lǐng。' }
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
      ...P6_CHI_IDIOMS.find(x => x.id === 'p6_fabao3').items.map(x => x.a),
      ...P6_CHI_IDIOMS.find(x => x.id === 'p6_fabao4').items.map(x => x.a)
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
        { key: 'idiom', title: '六年級躍思成語《法寶 1–8》（共118詞・供詞選填）', icon: '✨' },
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
      pinyinBank: P6_CHI_PINYIN_BANK,
      pinyinSentences: P6_CHI_PINYIN_SENTENCES,
      termExamPreset: P6_TERM_EXAM_PRESET
    },
    eng: { units: [], templates: [], vocabBankPool: {"schemaVersion":"1.0","id":"BANK-P6_ENG-VOCAB-POOL","grade":"P6","subject":"English","title":"小學模擬練習卷","description":"P.6 English Units 1–5 Vocabulary (不供詞填充・20詞×5句=100題)","hide_school_name":true,"strict_scoring":true,"no_word_bank":true,"replenish_threshold":0.8,"prompts_per_word_target":5,"total_words":20,"total_items":100,"target_words":["part-time job","impolite","archaeologist","treasures","cotton","silk","junk food","diet","author","mystery","athlete","stuntman","architect","harness","gym","successful","safari","endangered","responsibility","adventure"],"items":[{"question_id":"P6-V-01-part_time_job-R1","target_word":"part-time job","prompt":"During the summer holiday, my elder brother took a __________________ at a bakery to save money.","answer":"part-time job","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-01-part_time_job-R2","target_word":"part-time job","prompt":"Working a weekend __________________ taught Karen how to serve customers politely and manage time.","answer":"part-time job","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-01-part_time_job-R3","target_word":"part-time job","prompt":"Students who apply for a __________________ at a bookshop must get permission from their parents.","answer":"part-time job","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-01-part_time_job-R4","target_word":"part-time job","prompt":"Tom earns extra pocket money by doing a __________________ walking dogs in his neighbourhood.","answer":"part-time job","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-01-part_time_job-R5","target_word":"part-time job","prompt":"Before starting her first __________________ as a library helper, Mina attended a short briefing.","answer":"part-time job","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-02-impolite-R1","target_word":"impolite","prompt":"Interrupting someone while they are speaking is considered very __________________ behaviour.","answer":"impolite","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-02-impolite-R2","target_word":"impolite","prompt":"It is __________________ to keep staring at your phone while your grandparents talk to you.","answer":"impolite","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-02-impolite-R3","target_word":"impolite","prompt":"The guide reminded visitors that pointing fingers at strangers can look __________________.","answer":"impolite","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-02-impolite-R4","target_word":"impolite","prompt":"Leaving the dinner table without thanking the host is thought to be __________________.","answer":"impolite","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-02-impolite-R5","target_word":"impolite","prompt":"Our teacher gently explained why shouting back at a classmate sounds __________________.","answer":"impolite","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-03-archaeologist-R1","target_word":"archaeologist","prompt":"The patient __________________ brushed dry sand off a broken pottery vase in the desert.","answer":"archaeologist","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-03-archaeologist-R2","target_word":"archaeologist","prompt":"After years of studying ancient ruins, the __________________ discovered a royal stone gate.","answer":"archaeologist","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-03-archaeologist-R3","target_word":"archaeologist","prompt":"An __________________ examines old coins and tools to learn how people lived centuries ago.","answer":"archaeologist","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-03-archaeologist-R4","target_word":"archaeologist","prompt":"In the museum video, a young __________________ carefully mapped every tunnel beneath the temple.","answer":"archaeologist","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-03-archaeologist-R5","target_word":"archaeologist","prompt":"Our History guest speaker is a famous __________________ who worked on digs in Egypt.","answer":"archaeologist","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-04-treasures-R1","target_word":"treasures","prompt":"Pirates in the adventure novel hid golden __________________ inside a secret seaside cave.","answer":"treasures","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-04-treasures-R2","target_word":"treasures","prompt":"The museum gallery displays priceless royal __________________ recovered from an ancient tomb.","answer":"treasures","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-04-treasures-R3","target_word":"treasures","prompt":"Divers searched the sunken wooden ship looking for lost silver __________________.","answer":"treasures","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-04-treasures-R4","target_word":"treasures","prompt":"During the exhibition, children gasped at the sparkling crowns and other historic __________________.","answer":"treasures","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-04-treasures-R5","target_word":"treasures","prompt":"Protecting cultural __________________ helps future generations understand their country’s heritage.","answer":"treasures","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-05-cotton-R1","target_word":"cotton","prompt":"This lightweight summer T-shirt is woven from soft white __________________ that breathes easily.","answer":"cotton","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-05-cotton-R2","target_word":"cotton","prompt":"Farmers harvest fluffy bolls of __________________ from tall green fields every autumn.","answer":"cotton","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-05-cotton-R3","target_word":"cotton","prompt":"Babies wear pyjamas made of pure __________________ because it feels gentle against the skin.","answer":"cotton","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-05-cotton-R4","target_word":"cotton","prompt":"My bedsheets are stitched from smooth __________________ so I stay cool on humid nights.","answer":"cotton","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-05-cotton-R5","target_word":"cotton","prompt":"Before sewing the school uniforms, the factory dyed large rolls of organic __________________.","answer":"cotton","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-06-silk-R1","target_word":"silk","prompt":"The empress wore a shimmering robe tailored from fine golden __________________.","answer":"silk","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-06-silk-R2","target_word":"silk","prompt":"Ancient merchants travelled thousands of miles along a trade route to sell Chinese __________________.","answer":"silk","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-06-silk-R3","target_word":"silk","prompt":"Smooth purple __________________ scarves make thoughtful souvenirs for overseas visitors.","answer":"silk","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-06-silk-R4","target_word":"silk","prompt":"A delicate thread produced by silkworms is spun together to weave glossy __________________.","answer":"silk","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-06-silk-R5","target_word":"silk","prompt":"Mum gently hand-washes her favourite __________________ blouse in cool soapy water.","answer":"silk","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-07-junk_food-R1","target_word":"junk food","prompt":"Eating too much salty __________________ like crisps and instant noodles harms your health.","answer":"junk food","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-07-junk_food-R2","target_word":"junk food","prompt":"The school nurse advised pupils to swap sugary __________________ for fresh apples and nuts.","answer":"junk food","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-07-junk_food-R3","target_word":"junk food","prompt":"Doctors warn that advertising __________________ encourages teenagers to skip proper meals.","answer":"junk food","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-07-junk_food-R4","target_word":"junk food","prompt":"Having fast-food snacks every evening fills your stomach with greasy __________________.","answer":"junk food","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-07-junk_food-R5","target_word":"junk food","prompt":"Our PE teacher encouraged the basketball team to cut down on fizzy drinks and __________________.","answer":"junk food","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-08-diet-R1","target_word":"diet","prompt":"Athletes follow a balanced __________________ rich in vegetables, whole grains and protein.","answer":"diet","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-08-diet-R2","target_word":"diet","prompt":"Drinking enough water is an essential part of a healthy daily __________________.","answer":"diet","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-08-diet-R3","target_word":"diet","prompt":"Too much sugar in a child’s __________________ can lead to tooth decay and low energy.","answer":"diet","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-08-diet-R4","target_word":"diet","prompt":"The nutritionist helped my uncle design a low-salt __________________ after his check-up.","answer":"diet","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-08-diet-R5","target_word":"diet","prompt":"Eating colourful fruits every day adds important vitamins to your __________________.","answer":"diet","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-09-author-R1","target_word":"author","prompt":"The bestselling __________________ signed fifty copies of her new fantasy novel at the fair.","answer":"author","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-09-author-R2","target_word":"author","prompt":"Before becoming a full-time __________________ of children’s books, Mr. Lee taught English.","answer":"author","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-09-author-R3","target_word":"author","prompt":"Students wrote fan letters thanking the __________________ for creating such brave characters.","answer":"author","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-09-author-R4","target_word":"author","prompt":"In the back of the paperback, the __________________ explains what inspired the story.","answer":"author","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-09-author-R5","target_word":"author","prompt":"An imaginative __________________ spent two years researching marine life for her latest book.","answer":"author","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-10-mystery-R1","target_word":"mystery","prompt":"Detective fans love solving every clue in a clever __________________ story before the final page.","answer":"mystery","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-10-mystery-R2","target_word":"mystery","prompt":"Why the old lighthouse flashed at midnight remained a puzzling __________________ for decades.","answer":"mystery","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-10-mystery-R3","target_word":"mystery","prompt":"Our book club chose a thrilling __________________ novel about a missing museum painting.","answer":"mystery","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-10-mystery-R4","target_word":"mystery","prompt":"Scientists worked hard to uncover the __________________ behind the strange deep-sea sounds.","answer":"mystery","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-10-mystery-R5","target_word":"mystery","prompt":"No one could explain the locked-room __________________ until the clever inspector arrived.","answer":"mystery","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-11-athlete-R1","target_word":"athlete","prompt":"The dedicated __________________ wakes up at five o’clock daily to train on the running track.","answer":"athlete","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-11-athlete-R2","target_word":"athlete","prompt":"Every Olympic __________________ hopes to break a personal record in front of the crowd.","answer":"athlete","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-11-athlete-R3","target_word":"athlete","prompt":"After winning the silver medal, the young __________________ thanked her coach and family.","answer":"athlete","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-11-athlete-R4","target_word":"athlete","prompt":"A top track __________________ stretches carefully before sprinting to prevent muscle injury.","answer":"athlete","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-11-athlete-R5","target_word":"athlete","prompt":"The sports magazine interviewed a Paralympic __________________ who inspires millions.","answer":"athlete","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-12-stuntman-R1","target_word":"stuntman","prompt":"In the action film, a brave __________________ leaped across two moving rooftops safely.","answer":"stuntman","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-12-stuntman-R2","target_word":"stuntman","prompt":"The experienced __________________ checked his cables carefully before filming the car scene.","answer":"stuntman","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-12-stuntman-R3","target_word":"stuntman","prompt":"A trained __________________ replaces the lead actor whenever a scene involves dangerous falls.","answer":"stuntman","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-12-stuntman-R4","target_word":"stuntman","prompt":"Movie crews applauded after the __________________ completed the high-wire jump in one take.","answer":"stuntman","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-12-stuntman-R5","target_word":"stuntman","prompt":"Every professional __________________ wears hidden padding under his costume during filming.","answer":"stuntman","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-13-architect-R1","target_word":"architect","prompt":"The creative __________________ sketched a curved glass library that lets natural sunlight in.","answer":"architect","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-13-architect-R2","target_word":"architect","prompt":"Before builders pour concrete, the __________________ must approve every floor plan drawing.","answer":"architect","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-13-architect-R3","target_word":"architect","prompt":"An eco-friendly __________________ designed our city’s new park bridge using recycled steel.","answer":"architect","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-13-architect-R4","target_word":"architect","prompt":"My aunt works as an __________________ who turns tiny empty lots into cosy community homes.","answer":"architect","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-13-architect-R5","target_word":"architect","prompt":"The prize-winning __________________ built a scale model of the stadium out of white card.","answer":"architect","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-14-harness-R1","target_word":"harness","prompt":"Before climbing the tall rock wall, every camper fastened a safety __________________ tightly.","answer":"harness","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-14-harness-R2","target_word":"harness","prompt":"The window cleaner clipped his heavy rope directly onto his strong chest __________________.","answer":"harness","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-14-harness-R3","target_word":"harness","prompt":"Instructors double-checked each child’s waist __________________ before starting the zip-line.","answer":"harness","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-14-harness-R4","target_word":"harness","prompt":"A reliable climbing __________________ keeps a mountaineer secure if a foot slips on ice.","answer":"harness","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-14-harness-R5","target_word":"harness","prompt":"During stage rehearsal, the performer floated above the crowd wearing a hidden flying __________________.","answer":"harness","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-15-gym-R1","target_word":"gym","prompt":"When it pours outside, our PE lessons move indoors to the spacious school __________________.","answer":"gym","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-15-gym-R2","target_word":"gym","prompt":"My father lifts light weights at the neighbourhood __________________ every Tuesday evening.","answer":"gym","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-15-gym-R3","target_word":"gym","prompt":"After stretching on the mats, the gymnastics team practised vaults inside the __________________.","answer":"gym","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-15-gym-R4","target_word":"gym","prompt":"Remember to wear clean rubber-soled trainers before entering the wooden-floor __________________.","answer":"gym","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-15-gym-R5","target_word":"gym","prompt":"New rowing machines and exercise bikes were installed inside the community __________________.","answer":"gym","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-16-successful-R1","target_word":"successful","prompt":"Thanks to careful teamwork and practice, the charity funfair was extremely __________________.","answer":"successful","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-16-successful-R2","target_word":"successful","prompt":"Even after failing twice, the determined inventor became very __________________ on her third try.","answer":"successful","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-16-successful-R3","target_word":"successful","prompt":"Planning ahead is the key to a __________________ group presentation in front of the whole class.","answer":"successful","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-16-successful-R4","target_word":"successful","prompt":"The young pianist felt proud after giving a __________________ concert at the town hall.","answer":"successful","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-16-successful-R5","target_word":"successful","prompt":"Hard work and curiosity help turn big dreams into a __________________ career.","answer":"successful","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-17-safari-R1","target_word":"safari","prompt":"During our family holiday in Kenya, we took a guided __________________ to spot wild elephants.","answer":"safari","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-17-safari-R2","target_word":"safari","prompt":"Visitors on a jeep __________________ must stay seated quietly while lions walk nearby.","answer":"safari","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-17-safari-R3","target_word":"safari","prompt":"Dad packed binoculars and a telephoto camera for our thrilling morning __________________.","answer":"safari","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-17-safari-R4","target_word":"safari","prompt":"Going on a wildlife __________________ teaches travellers why grasslands must be protected.","answer":"safari","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-17-safari-R5","target_word":"safari","prompt":"From the open roof of the truck, our __________________ guide pointed out three sleeping cheetahs.","answer":"safari","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-18-endangered-R1","target_word":"endangered","prompt":"Giant pandas and sea turtles are __________________ species that urgently need protection.","answer":"endangered","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-18-endangered-R2","target_word":"endangered","prompt":"Strict laws help save __________________ wildlife from illegal hunters and habitat loss.","answer":"endangered","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-18-endangered-R3","target_word":"endangered","prompt":"Our class raised funds for a charity that rescues __________________ rainforest birds.","answer":"endangered","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-18-endangered-R4","target_word":"endangered","prompt":"Pollution in the ocean puts many __________________ dolphins at serious risk.","answer":"endangered","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-18-endangered-R5","target_word":"endangered","prompt":"Zoos join breeding programmes so rare __________________ animals do not disappear forever.","answer":"endangered","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-19-responsibility-R1","target_word":"responsibility","prompt":"Protecting public parks and beaches is a shared __________________ for every citizen.","answer":"responsibility","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-19-responsibility-R2","target_word":"responsibility","prompt":"Owning a pet brings the daily __________________ of feeding, cleaning and walking it.","answer":"responsibility","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-19-responsibility-R3","target_word":"responsibility","prompt":"As class monitor, Alice takes her __________________ for collecting homework very seriously.","answer":"responsibility","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-19-responsibility-R4","target_word":"responsibility","prompt":"Reducing single-use plastic is an important environmental __________________ we all share.","answer":"responsibility","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-19-responsibility-R5","target_word":"responsibility","prompt":"Parents teach children that honesty and punctuality show personal __________________.","answer":"responsibility","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-20-adventure-R1","target_word":"adventure","prompt":"Camping overnight beneath the desert stars felt like an unforgettable __________________.","answer":"adventure","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-20-adventure-R2","target_word":"adventure","prompt":"In the storybook, two cousins set off on a sailing __________________ across the Pacific.","answer":"adventure","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-20-adventure-R3","target_word":"adventure","prompt":"Hiking along the misty mountain ridge turned our weekend trip into a real __________________.","answer":"adventure","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-20-adventure-R4","target_word":"adventure","prompt":"Leo loves reading thrilling __________________ books filled with maps and hidden islands.","answer":"adventure","marks":2,"strict_scoring":true,"used":false},{"question_id":"P6-V-20-adventure-R5","target_word":"adventure","prompt":"Moving to a new city was a challenging but exciting __________________ for the whole family.","answer":"adventure","marks":2,"strict_scoring":true,"used":false}]}, finalExamMock: {"id":"MOCK-P6_ENG-FINAL-2027","title":"小學模擬練習卷 (P.6 English First Term Final Mock Exam)","subject":"English","grade":"P6","term":"First Term Final","time_allowed_minutes":50,"full_marks":100,"hide_school_name":true,"sections":[{"section_id":"A","title":"Part A: Vocabulary","instructions":"Fill in the blanks with the most suitable words from Units 1–5. No word bank is provided. Change the form of the word if necessary.","marks":12,"questions":[{"number":1,"type":"fill_in_the_blank","prompt":"My elder brother took a __________________ at a café during the summer holiday to earn some pocket money.","answer":"part-time job","marks":2,"strict_scoring":true},{"number":2,"type":"fill_in_the_blank","prompt":"When you visit a foreign country, it is __________________ to point at people with your fingers.","answer":"impolite","marks":2,"strict_scoring":true},{"number":3,"type":"fill_in_the_blank","prompt":"The famous __________________ spent three years in the desert looking for ancient gold and __________________ buried under the sand.","answer":["archaeologist","treasures"],"marks":2,"strict_scoring":true},{"number":4,"type":"fill_in_the_blank","prompt":"This winter coat is made of warm __________________ and soft __________________ inside, so it feels very comfortable.","answer":["cotton","silk"],"marks":2,"strict_scoring":true},{"number":5,"type":"fill_in_the_blank","prompt":"Eating too much __________________ like hamburgers and French fries is bad for our health. We should have a balanced __________________.","answer":["junk food","diet"],"marks":2,"strict_scoring":true},{"number":6,"type":"fill_in_the_blank","prompt":"J.K. Rowling is a well-known __________________ who writes exciting fantasy and __________________ novels.","answer":["author","mystery"],"marks":2,"strict_scoring":true}]},{"section_id":"B","title":"Part B: Prepositions","instructions":"Fill in the blanks with the correct prepositions (made of, made from, made in, made into, cut into, used for, tried on, mixed with, decorated with, taken out).","marks":10,"questions":[{"number":1,"type":"fill_in_the_blank","prompt":"Look at this wooden chair. It is __________________ oak wood.","answer":"made of","marks":2},{"number":2,"type":"fill_in_the_blank","prompt":"Paper is __________________ trees through a special chemical process.","answer":"made from","marks":2},{"number":3,"type":"fill_in_the_blank","prompt":"Before baking, the flour must be __________________ eggs, sugar and milk in a large bowl.","answer":"mixed with","marks":2},{"number":4,"type":"fill_in_the_blank","prompt":"The birthday cake was __________________ fresh strawberries and chocolate chips.","answer":"decorated with","marks":2},{"number":5,"type":"fill_in_the_blank","prompt":"Alice __________________ the silk dress at the boutique, but it was too tight for her.","answer":"tried on","marks":2}]},{"section_id":"C","title":"Part C: Verb Forms & Tenses","instructions":"Fill in the blanks with the correct forms of the verbs in brackets.","marks":16,"questions":[{"number":1,"type":"fill_in_the_blank","prompt":"Andy loves travelling. He __________________ (already / visit) four countries since he was ten years old.","answer":"has already visited","marks":2},{"number":2,"type":"fill_in_the_blank","prompt":"Last summer, his family __________________ (fly) to Italy.","answer":"flew","marks":2},{"number":3,"type":"fill_in_the_blank","prompt":"While they __________________ (walk) near the Colosseum,","answer":"were walking","marks":2},{"number":4,"type":"fill_in_the_blank","prompt":"they __________________ (meet) a friendly street photographer.","answer":"met","marks":2},{"number":5,"type":"fill_in_the_blank","prompt":"Right now, Andy __________________ (prepare) a presentation about Italian culture for his classmates.","answer":"is preparing","marks":2},{"number":6,"type":"fill_in_the_blank","prompt":"He enjoys __________________ (learn) about different countries.","answer":"learning","marks":2},{"number":7,"type":"fill_in_the_blank","prompt":"He must __________________ (finish) his slides before Friday.","answer":"finish","marks":2},{"number":8,"type":"fill_in_the_blank","prompt":"Next week, he __________________ (share) his travel photos with the whole class.","answer":"will share","marks":2}]},{"section_id":"D","title":"Part D: Parts of Speech","instructions":"Fill in the blanks with the correct form of the words in brackets.","marks":10,"questions":[{"number":1,"type":"fill_in_the_blank","prompt":"It is __________________ (usual) for Hong Kong to have snow in winter.","answer":"unusual","marks":2},{"number":2,"type":"fill_in_the_blank","prompt":"Please tie your seatbelt __________________ (tight) before the plane takes off.","answer":"tightly","marks":2},{"number":3,"type":"fill_in_the_blank","prompt":"Hong Kong is a very __________________ (populate) city with more than seven million people.","answer":"populous","marks":2},{"number":4,"type":"fill_in_the_blank","prompt":"The five-star hotel provides a __________________ (luxury) swimming pool and gym for its guests.","answer":"luxurious","marks":2},{"number":5,"type":"fill_in_the_blank","prompt":"Andy has just __________________ (complete) finished his Science project on time.","answer":"completely","marks":2}]},{"section_id":"E","title":"Part E: Used to / Didn't use to","instructions":"Complete the sentences using used to or didn't use to and the verbs in brackets.","marks":6,"questions":[{"number":1,"type":"fill_in_the_blank","prompt":"There __________________ (be) any motorways in this village fifty years ago, but now there are three.","answer":"didn't use to be","marks":2},{"number":2,"type":"fill_in_the_blank","prompt":"My grandfather __________________ (ride) a bicycle to work every day when he was young.","answer":"used to ride","marks":2},{"number":3,"type":"fill_in_the_blank","prompt":"Alice __________________ (like) spicy food, but now she loves eating curry.","answer":"didn't use to like","marks":2}]},{"section_id":"F","title":"Part F: Passive Voice","instructions":"(a) Fill in the blanks with the correct passive form. (b) Rewrite from Active to Passive Voice.","marks":16,"questions":[{"number":1,"type":"fill_in_the_blank","prompt":"Millions of plastic bottles __________________ (throw) away around the world every day.","answer":"are thrown","marks":2},{"number":2,"type":"fill_in_the_blank","prompt":"The ancient treasure box __________________ (find) by an archaeologist in Egypt last year.","answer":"was found","marks":2},{"number":3,"type":"fill_in_the_blank","prompt":"A new sports gym __________________ (build) in our district next year.","answer":"will be built","marks":2},{"number":4,"type":"fill_in_the_blank","prompt":"In Korea, kimchi __________________ (serve) with almost every meal.","answer":"is served","marks":2},{"number":5,"type":"sentence_rewrite","prompt":"Active: The stuntman wears a tight harness during the show.","answer":"A tight harness is worn by the stuntman during the show.","marks":4},{"number":6,"type":"sentence_rewrite","prompt":"Active: Native people of Central America invented chocolate about 2,000 years ago.","answer":"Chocolate was invented by native people of Central America about 2,000 years ago.","marks":4}]},{"section_id":"G","title":"Part G: Present Perfect Tense — Sentence Writing","instructions":"Write complete sentences using the prompts and the Present Perfect Tense.","marks":8,"questions":[{"number":1,"type":"sentence_writing","prompt":"Andy / not / finish / his Maths homework / yet","answer":"Andy has not finished his Maths homework yet.","marks":4},{"number":2,"type":"sentence_writing","prompt":"you / ever / drink / Indian lassi / ?","answer":"Have you ever drunk Indian lassi?","marks":4}]},{"section_id":"H","title":"Part H: Reader — Food Around the World (Chapters 1–5)","instructions":"Fill in the blanks with the correct information from the Reader.","marks":10,"questions":[{"number":1,"type":"fill_in_the_blank","prompt":"In Morocco, people cook a delicious dish called __________________ in a special pot.","answer":"tajine","marks":2},{"number":2,"type":"fill_in_the_blank","prompt":"__________________ is a sweet dessert drink from Korea, while __________________ is a sour juice from Egypt.","answer":["Sikhye","tamarind juice"],"marks":2},{"number":3,"type":"fill_in_the_blank","prompt":"Farmers who grow crops are called __________________ farmers, and farmers who raise animals are called __________________ farmers.","answer":["arable","livestock"],"marks":2},{"number":4,"type":"fill_in_the_blank","prompt":"Proteins from dairy products help us ____________________________________.","answer":"build muscles","marks":2},{"number":5,"type":"fill_in_the_blank","prompt":"Our bodies need carbohydrates from rice and bread to ____________________________________.","answer":"give our bodies energy","marks":2}]},{"section_id":"I","title":"Part I: Writing","instructions":"Write a short story or diary entry about an unforgettable cultural food experience or a trip to a foreign country. Write at least 3 paragraphs and at least 80 words.","marks":12,"questions":[{"number":1,"type":"essay","prompt":"Write about an unforgettable cultural food experience or a trip to a foreign country (min. 3 paragraphs, 80 words). Suggested words: traditional, spices, culture, luxurious, modern, offer, award.","answer":"Open-ended (Content: 5, Language: 5, Organisation: 2)","marks":12}]}]} },
    hum: { units: [], templates: [] },
    sci: { units: [], templates: [] },
    templates: P6_TEMPLATES
  };
})();
