// =============================================================================
// 香港小學三年級（P3）五科課程目錄、多維度題庫與歷屆期考／小測藍本資料檔
// =============================================================================
(function () {
  function _rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function _pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function _shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // ---------------------------------------------------------------------------
  // 1. P3 中文科（三上單元一至八第1–16課 + 作業語文知識 + 躍思100成語）
  //    嚴格規則：不供詞填充與成語題絕對不顯示詞語選項框
  // ---------------------------------------------------------------------------
  const P3_CHI_TEXTBOOK_LESSONS = [
    {
      id: 'L01', unit: 1, label: '單一・第1課《小敏的手錶》', defaultChecked: true,
      items: [
        { q: '發現自己錯怪了好朋友後，我心裏感到非常 [[0]]，立刻向她道歉。', a: '羞愧', exp: '羞愧：感到羞恥和慚愧。' },
        { q: '這隻手錶是爺爺送給小敏的生日禮物，對她來說十分 [[0]]。', a: '珍貴', exp: '珍貴：價值高、值得珍惜。' }
      ]
    },
    {
      id: 'L02', unit: 1, label: '單一・第2課《做好事》', defaultChecked: true,
      items: [
        { q: '看到老伯伯提着沉重的菜籃，哥哥立刻 [[0]] 地走上前幫忙。', a: '主動', exp: '主動：不用別人推動，自己積極去做。' },
        { q: '老師在早會上 [[0]] 了拾金不昧的同學，大家報以熱烈掌聲。', a: '稱讚', exp: '稱讚：誇獎、讚美。' }
      ]
    },
    {
      id: 'L03', unit: 2, label: '單二・第3課《爸爸和我》', defaultChecked: true,
      items: [
        { q: '不論晴天還是雨天，爸爸每天都 [[0]] 我準時上學，從未遲到。', a: '陪伴', exp: '陪伴：隨同作伴。' },
        { q: '我生病發燒時，父母整晚守在床邊 [[0]] 地照顧我。', a: '細心', exp: '細心：用心仔細、周到。' }
      ]
    },
    {
      id: 'L04', unit: 2, label: '單二・第4課《媽媽的手》', defaultChecked: true,
      items: [
        { q: '媽媽每天操持家務，雙手雖然變得 [[0]]，但依然溫暖有力。', a: '粗糙', exp: '粗糙：不細滑、不平滑。' },
        { q: '寒冷的冬夜裏，媽媽親手織的頸巾讓我感到無比 [[0]]。', a: '溫暖', exp: '溫暖：暖和、讓人心裏舒暢。' }
      ]
    },
    {
      id: 'L05', unit: 3, label: '單三・第5課《校園的早晨》', defaultChecked: false,
      items: [
        { q: '清晨的陽光照進課室，操場上傳來同學們 [[0]] 的朗讀聲。', a: '清脆', exp: '清脆：聲音清晰悅耳。' },
        { q: '微風輕輕吹過，花圃裏的花朵在晨露中顯得格外 [[0]]。', a: '鮮艷', exp: '鮮艷：色彩鮮明美麗。' }
      ]
    },
    {
      id: 'L06', unit: 3, label: '單三・第6課《圖書館奇遇》', defaultChecked: false,
      items: [
        { q: '在圖書館閱讀時，我們應該保持安靜，切勿高聲 [[0]]。', a: '喧嘩', exp: '喧嘩：聲音大而雜亂、吵鬧。' },
        { q: '書架上擺滿了各式各樣的科普圖書，讓我看得 [[0]] 忘返。', a: '流連', exp: '流連：留戀不捨得離去。' }
      ]
    },
    {
      id: 'L07', unit: 4, label: '單四・第7課《大榕樹》', defaultChecked: true,
      items: [
        { q: '公園中央的大榕樹枝葉十分 [[0]]，像一把綠色的大傘。', a: '茂密', exp: '茂密：草木長得茂盛而繁密。' },
        { q: '炎夏的午後，街坊們喜歡坐在大樹的 [[0]] 下乘涼聊天。', a: '樹蔭', exp: '樹蔭：樹木枝葉遮擋陽光而成的陰涼處。' }
      ]
    },
    {
      id: 'L08', unit: 4, label: '單四・第8課《鳥聲》', defaultChecked: true,
      items: [
        { q: '出門參加校外旅行前，媽媽再三 [[0]] 我要小心保管隨身物品。', a: '囑咐', exp: '囑咐：叮嚀、交代別人留意。' },
        { q: '星期天下午，爺爺總是 [[0]] 地坐在陽台上聽鳥鳴、看報紙。', a: '悠閒', exp: '悠閒：從容清閒、自在。' }
      ]
    },
    {
      id: 'L09', unit: 5, label: '單五・第9課《海邊的貝殼》', defaultChecked: false,
      items: [
        { q: '陽光灑在沙灘上，五彩繽紛的貝殼顯得光彩 [[0]]。', a: '奪目', exp: '奪目：光彩耀眼，吸引人的視線。' },
        { q: '退潮後，我們在岸邊撿到了許多形狀 [[0]] 的海螺和貝殼。', a: '奇特', exp: '奇特：特別、與眾不同。' }
      ]
    },
    {
      id: 'L10', unit: 5, label: '單五・第10課《奇妙的海底》', defaultChecked: false,
      items: [
        { q: '海底世界 [[0]]，有發光的水母、七彩珊瑚和成群結隊的小魚。', a: '多姿多彩', exp: '多姿多彩：豐富多樣、色彩繁多。' },
        { q: '潛水員穿好裝備，準備深入 [[0]] 的海洋探索未知的生物。', a: '神秘', exp: '神秘：奧妙難測、令人好奇。' }
      ]
    },
    {
      id: 'L11', unit: 6, label: '單六・第11課《香港科學館》', defaultChecked: false,
      items: [
        { q: '下星期五，學校將安排三年級同學到科學館 [[0]] 學習。', a: '參觀', exp: '參觀：實地觀看、遊覽學習。' },
        { q: '場內的能量穿梭機表演十分 [[0]]，引得同學們目不轉睛。', a: '精彩', exp: '精彩：出色、美妙動人。' }
      ]
    },
    {
      id: 'L12', unit: 6, label: '單六・第12課《八達通真方便》', defaultChecked: false,
      items: [
        { q: '用八達通乘車不用每次找零錢，實在 [[0]] 得多了。', a: '省事', exp: '省事：節省手續、減少麻煩。' },
        { q: '爸爸請師傅在客廳 [[0]] 了一部全新的環保冷氣機。', a: '安裝', exp: '安裝：把設備固定在指定位置。' }
      ]
    },
    {
      id: 'L13', unit: 7, label: '單七・第13課《門鈴和梯子》', defaultChecked: false,
      items: [
        { q: '這點小事我自己能辦妥，不用 [[0]] 姐姐特地跑一趟了。', a: '麻煩', exp: '麻煩：煩瑣、費事或打擾別人。' },
        { q: '過馬路時一定要 [[0]] 交通燈的指示，切勿邊走邊玩。', a: '注意', exp: '注意：留心、把心思放在某事物上。' }
      ]
    },
    {
      id: 'L14', unit: 7, label: '單七・第14課《截竿進城》', defaultChecked: false,
      items: [
        { q: '在確鑿的事實面前，做錯事的他羞愧得 [[0]]，只好低頭認錯。', a: '無話可說', exp: '無話可說：理虧或無從反駁，說不出話來。' },
        { q: '遇到困難時，我們應冷靜思考解決方法，不可盲目 [[0]] 別人。', a: '聽從', exp: '聽從：依從別人的意見或指示。' }
      ]
    },
    {
      id: 'L15', unit: 8, label: '單八・第15課《星夜下的帳篷》', defaultChecked: false,
      items: [
        { q: '雖然外婆住在 [[0]] 的外國，但我們每星期都會視像通話見面。', a: '遙遠', exp: '遙遠：距離很遠。' },
        { q: '雖然過了這麼多年，這家老書店門前的木招牌 [[0]] 掛在那裏。', a: '依舊', exp: '依舊：跟從前一樣、沒有改變。' }
      ]
    },
    {
      id: 'L16', unit: 8, label: '單八・第16課《大海的幻想》', defaultChecked: false,
      items: [
        { q: '週末來到寬闊的大海邊，海鷗在天空中 [[0]] 地翱翔。', a: '自由自在', exp: '自由自在：不受拘束、安閒舒暢的樣子。' },
        { q: '望着波光粼粼的海面，我忍不住 [[0]] 自己化成一條小魚暢泳。', a: '幻想', exp: '幻想：富於想像力地構想美好情景。' }
      ]
    }
  ];

  const P3_CHI_WORKBOOK = [
    {
      id: 'radical', label: '部首辨識與組字', defaultChecked: true, marks: 2,
      items: [
        { type: 'mc', prompt: '下列哪一個字的部首與「水」有關？', options: { A: '晴', B: '泳', C: '烘', D: '林' }, ans: 'B', explain: '「泳」為「氵」（三點水）部，與水有關。' },
        { type: 'mc', prompt: '「囑咐」兩個字的共同部首是甚麼？', options: { A: '亻部', B: '扌部', C: '口部', D: '言部' }, ans: 'C', explain: '「囑」與「咐」均為「口」部，與說話叮嚀有關。' },
        { type: 'single', clozeHandwrite: true, prompt: '把「青」字加上「氵」部可組成「清」字；加上「日」部則可組成表示好天氣的「[[0]]」字。', ans: '晴', explain: '「日」＋「青」＝「晴」（晴朗）。' },
        { type: 'single', clozeHandwrite: true, prompt: '「海、河、湖、波」四個字的共同部首是「[[0]]」（寫出部首名稱或偏旁）。', ans: '氵', explain: '四字均為三點水（氵／水部）。' }
      ]
    },
    {
      id: 'rhetorical', label: '反問句改寫', defaultChecked: true, marks: 3,
      items: [
        { type: 'single', wideInput: true, prompt: '請將以下陳述句改寫成【反問句】（意思不變）：<br>「我們應該愛護公物，保持校園清潔。」', ans: '難道我們不應該愛護公物，保持校園清潔嗎？', explain: '反問句改寫要領：加上「難道……不……嗎？」或「怎能不……呢？」，並把句號改為問號。' },
        { type: 'single', wideInput: true, prompt: '請將以下反問句改寫成【陳述句】（意思不變）：<br>「這麼美麗的維多利亞港夜景，怎能不令人讚嘆呢？」', ans: '這麼美麗的維多利亞港夜景，真令人讚嘆。', explain: '去掉反問詞「怎能不……呢？」並改為肯定陳述句與句號。' },
        { type: 'single', wideInput: true, prompt: '請將以下陳述句改寫成【反問句】（意思不變）：<br>「浪費食物是非常可惜的行為。」', ans: '難道浪費食物不是非常可惜的行為嗎？', explain: '用否定反問「難道……不是……嗎？」加強肯定語氣。' }
      ]
    },
    {
      id: 'conjunction', label: '關聯詞重組與續寫', defaultChecked: true, marks: 3,
      items: [
        { type: 'mc', prompt: '選出最適合的關聯詞填在橫線上：「這隻小狗個子很小，________ 跑起來速度非常快。」', options: { A: '卻', B: '或是', C: '不但', D: '因為' }, ans: 'A', explain: '前後句為轉折關係（個子小 vs 跑得快），應用「卻」。' },
        { type: 'single', wideInput: true, prompt: '運用關聯詞「不但……還……」把兩句合併成一句：<br>「妹妹喜歡畫畫。妹妹喜歡彈鋼琴。」', ans: '妹妹不但喜歡畫畫，還喜歡彈鋼琴。', explain: '「不但……還……」表示遞進關係，連接同一主語的兩項愛好。' },
        { type: 'single', wideInput: true, prompt: '用「雖然……但是……」續寫句子：<br>「雖然今天下着傾盆大雨，________________________。」', ans: '但是同學們依然準時回到學校上課', explain: '後半句須與「下大雨」構成合理轉折，並以「但是」引出。' },
        { type: 'mc', prompt: '選出最適合的關聯詞：「週末放假時，我們 ________ 去郊野公園遠足，________ 去中央圖書館看書吧。」', options: { A: '雖然……但是……', B: '不但……還……', C: '或是……或是……', D: '因為……所以……' }, ans: 'C', explain: '「或是……或是……」表示二選一的選擇關係。' }
      ]
    },
    {
      id: 'punctuation', label: '標點符號（引號／省略號）', defaultChecked: false, marks: 2,
      items: [
        { type: 'mc', prompt: '下列哪一句的「引號」與「省略號」運用完全正確？', options: { A: '媽媽說：「超級市場裏有蘋果、橙、香蕉……應有盡有。」', B: '媽媽說：「超級市場裏有蘋果、橙、香蕉……」。', C: '媽媽說，「超級市場裏有蘋果、橙、香蕉……」', D: '媽媽說：「超級市場裏有蘋果、橙、香蕉……」應有盡有。' }, ans: 'A', explain: '說話提示語後用冒號＋開引號，列舉未盡用省略號「……」，句末句號放在關引號內。' },
        { type: 'single', clozeHandwrite: true, prompt: '填寫正確的標點符號名稱：表示文中列舉未盡或語氣斷續停頓，佔兩格六點的標點符號叫做「[[0]]」。', ans: '省略號', explain: '省略號（……）共六點、佔兩個字格，用於列舉未盡或說話斷續。' }
      ]
    },
    {
      id: 'sentence_order', label: '排句成段', defaultChecked: true, marks: 3,
      items: [
        { type: 'single', catKey: 'sentence_order', prompt: '請排列以下句子成一段通順的文字（填寫英文字母順序）：<br>A. 最後，我們依依不捨地乘校車回校。<br>B. 今天早上，全級同學興高采烈地出發前往濕地公園。<br>C. 午餐後，我們還到觀鳥屋用望遠鏡觀察候鳥。<br>D. 到達後，導賞員先帶我們認識紅樹林裏的招潮蟹。', ans: 'BDCA', explain: '按時間順序：早上出發(B) → 到達後先看招潮蟹(D) → 午餐後觀鳥(C) → 最後回校(A)。' },
        { type: 'single', catKey: 'sentence_order', prompt: '請排列以下句子成一段通順的文字（填寫英文字母順序）：<br>A. 過了幾天，花盆裏終於冒出了一株嫩綠的小芽。<br>B. 我小心翼翼地把綠豆放進濕潤的泥土裏。<br>C. 每天放學後，我都會定時給它澆水和曬太陽。<br>D. 看到它健康成長，我心裏充滿了成功感。', ans: 'BCAD', explain: '播種(B) → 每天照料(C) → 冒出小芽(A) → 感受成功感(D)。' }
      ]
    },
    {
      id: 'paragraph_meaning', label: '段義理解', defaultChecked: false, marks: 3,
      items: [
        {
          type: 'mc',
          prompt: '閱讀短段並選出最恰當的段義：<br>「仙人掌生長在乾旱炎熱的沙漠裏。為了減少水分蒸發，它的葉子退化成尖銳的刺，粗壯的莖則用來儲存大量水分，因此即使數月不下雨也能頑強生存。」',
          options: { A: '介紹沙漠的天氣十分炎熱。', B: '說明仙人掌如何適應乾旱的沙漠環境。', C: '提醒大家不要觸摸仙人掌的尖刺。', D: '比較仙人掌與其他植物的外形。' },
          ans: 'B',
          explain: '全段圍繞仙人掌的刺與粗莖如何幫助它在沙漠儲存水分、適應乾旱環境。'
        },
        {
          type: 'mc',
          prompt: '閱讀短段並選出最恰當的段義：<br>「每次測驗前，樂樂都會先把錯題本翻看一遍，把容易混淆的字詞再默寫兩次，因此他很少在同樣的地方再犯錯。」',
          options: { A: '說明樂樂透過複習錯題提升學習成效。', B: '說明樂樂每次測驗都考第一名。', C: '指出默寫字詞是一件很辛苦的事。', D: '介紹錯題本的製作步驟。' },
          ans: 'A',
          explain: '重點在於樂樂善用錯題本溫習，避免重犯相同錯誤。'
        }
      ]
    }
  ];

  const P3_CHI_IDIOMS = [
    {
      id: 'scenery', label: '寫景狀物（P.1–32）', defaultChecked: true,
      items: [
        { q: '春天來了，郊野公園裏百花齊放、[[0]]，吸引了許多市民前來賞花。', a: '鳥語花香', exp: '鳥語花香：鳥兒鳴叫、花朵散發香氣，形容春天美好景色。' },
        { q: '花市開幕當晚，維多利亞公園內 [[0]]，到處都是逛年宵的市民。', a: '人山人海', exp: '人山人海：形容聚集的人非常多。' },
        { q: '雨後放晴，天邊掛起一道七色彩虹，四周的景色令人 [[0]]。', a: '心曠神怡', exp: '心曠神怡：形容心情開朗、精神舒暢。' },
        { q: '這家新開的點心店味道出色，每天早上都 [[0]]，坐滿了食客。', a: '高朋滿座', exp: '高朋滿座：形容賓客非常多。' }
      ]
    },
    {
      id: 'fable', label: '寓言故事與言行（P.33–66）', defaultChecked: true,
      items: [
        { q: '每天走路回校既能省下交通費，又可以鍛鍊身體，真是 [[0]]！', a: '一舉兩得', exp: '一舉兩得：做一件事同時得到兩方面的好處。' },
        { q: '為了趕及在展覽前完成模型，科學學會的同學 [[0]] 地加緊製作。', a: '夜以繼日', exp: '夜以繼日：白天連着夜晚不停地工作或學習。' },
        { q: '他平日整天 [[0]]，不肯好好讀書或幫忙做家務，結果成績一落千丈。', a: '遊手好閒', exp: '遊手好閒：指人遊蕩懶散，不願參加勞動或學習。' },
        { q: '犯了錯只要及時改正就不算太遲，正所謂 [[0]]，為時未晚。', a: '亡羊補牢', exp: '亡羊補牢：比喻出了問題後及時補救，防止繼續受損。' }
      ]
    },
    {
      id: 'mood', label: '神態與心情（P.67–100）', defaultChecked: true,
      items: [
        { q: '聽了小敏的話，我羞愧得 [[0]]，馬上幫忙一起找回手錶。', a: '面紅耳赤', exp: '面紅耳赤：形容因害羞、慚愧或激動而臉色通紅。' },
        { q: '面對突如其來的停電，班長依然 [[0]]，冷靜地安撫大家留在座位上。', a: '安如泰山', exp: '安如泰山：像泰山一樣穩固，形容沉着鎮定。' },
        { q: '聽到我們班奪得接力賽冠軍的消息，同學們都 [[0]] 地歡呼起來。', a: '興高采烈', exp: '興高采烈：形容興致高昂、情緒熱烈。' },
        { q: '魔術師的表演精彩絕倫，台下的小朋友個個看得 [[0]]，生怕錯過任何細節。', a: '目不轉睛', exp: '目不轉睛：眼珠一動不動地注視着，形容注意力高度集中。' }
      ]
    }
  ];

  // ---------------------------------------------------------------------------
  // 2. P3 英文科（Lighthouse Book 5: Unit 1 – Unit 5 + 5 大題型）
  // ---------------------------------------------------------------------------
  const P3_ENG_UNITS = [
    { id: 'u1', label: 'Unit 1: On the farm', defaultChecked: true },
    { id: 'u2', label: 'Unit 2: School picnic!', defaultChecked: true },
    { id: 'u3', label: 'Unit 3: Happy pets!', defaultChecked: true },
    { id: 'u4', label: 'Unit 4: Earth Day', defaultChecked: false },
    { id: 'u5', label: "Unit 5: Let's celebrate!", defaultChecked: false }
  ];

  const P3_ENG_TYPES = [
    { id: 'freq_timetable', label: '頻率副詞時間表 (Adverbs of Frequency)', defaultChecked: true },
    { id: 'unit_vocab', label: 'Unit 詞彙填充 (Vocabulary)', defaultChecked: true },
    { id: 'num_unit_spell', label: '數字與單位串寫 (Numbers & Units)', defaultChecked: true },
    { id: 'mixed_tenses', label: '混合時態 (Mixed Tenses)', defaultChecked: true },
    { id: 'reading_comp', label: '閱讀理解 (Reading Comprehension)', defaultChecked: true }
  ];

  const P3_ENG_POOLS = {
    unit_vocab: {
      u1: [
        { prompt: 'The farmer feeds the hungry ________ (s_ _ _p) on the grass every morning.', ans: 'sheep', explain: 'Unit 1 On the farm: sheep (綿羊，單複數同形).' },
        { prompt: 'We can pick fresh ________ (s_ _ _ _ _ _ _ _ _s) at the organic farm.', ans: 'strawberries', explain: 'Unit 1 On the farm: strawberries (士多啤梨).' }
      ],
      u2: [
        { prompt: 'Remember to bring a ________ (s_ _ _ _ _ _h) and a bottle of water for the school picnic.', ans: 'sandwich', explain: 'Unit 2 School picnic!: sandwich (三文治).' },
        { prompt: 'Let us sit on the ________ (m_t) under the big tree and share our snacks.', ans: 'mat', explain: 'Unit 2 School picnic!: mat (野餐墊).' }
      ],
      u3: [
        { prompt: 'My pet ________ (t_ _ _ _e) walks very slowly and likes eating lettuce.', ans: 'turtle', explain: 'Unit 3 Happy pets!: turtle (烏龜).' },
        { prompt: 'Remember to clean the ________ (c_ _e) for your hamster every week.', ans: 'cage', explain: 'Unit 3 Happy pets!: cage (籠子).' }
      ],
      u4: [
        { prompt: 'Please put plastic bottles into the ________ (r_ _ _ _ _ _ _g) bin.', ans: 'recycling', explain: 'Unit 4 Earth Day: recycling bin (回收箱).' },
        { prompt: 'Turn off the ________ (l_ _ _ _s) when you leave the classroom to save energy.', ans: 'lights', explain: 'Unit 4 Earth Day: turn off the lights (關燈).' }
      ],
      u5: [
        { prompt: 'At Mid-Autumn Festival, children carry colourful ________ (l_ _ _ _ _ _s) in the park.', ans: 'lanterns', explain: 'Unit 5 Let\'s celebrate!: lanterns (燈籠).' },
        { prompt: 'We eat delicious ________ (m_ _ _ _ _ _ _s) and watch the bright full moon.', ans: 'mooncakes', explain: 'Unit 5 Let\'s celebrate!: mooncakes (月餅).' }
      ]
    },
    freq_timetable: [
      { prompt: 'Tim feeds his dog on Mon, Tue, Wed, Thu, Fri, Sat and Sun (7/7 days).<br>Tim ____________ feeds his dog.', ans: 'always', explain: '7 out of 7 days = always (總是).' },
      { prompt: 'Amy walks her puppy on Mon, Tue, Wed, Thu and Sat (5/7 days).<br>Amy ____________ walks her puppy.', ans: 'often', explain: '5 out of 7 days = often (經常).' },
      { prompt: 'Leo brushes his cat only on Sunday (1/7 days).<br>Leo ____________ brushes his cat.', ans: 'seldom', explain: '1 out of 7 days = seldom (很少).' },
      { prompt: 'Mia does not give chocolate to her dog on any day (0/7 days).<br>Mia ____________ gives chocolate to her dog.', ans: 'never', explain: '0 out of 7 days = never (從不).' }
    ],
    num_unit_spell: [
      { prompt: 'Spell the number and unit in English: <strong>45 厘米</strong> = ____________ centimetres', ans: 'forty-five', explain: '45 = forty-five (note: forty without u).' },
      { prompt: 'Spell the number and unit in English: <strong>12 公斤</strong> = ____________ kilograms', ans: 'twelve', explain: '12 = twelve.' },
      { prompt: 'Spell the number and unit in English: <strong>80 克</strong> = ____________ grams', ans: 'eighty', explain: '80 = eighty.' },
      { prompt: 'Spell the number in English: <strong>19 隻兔子</strong> = ____________ rabbits', ans: 'nineteen', explain: '19 = nineteen.' }
    ],
    mixed_tenses: [
      { prompt: 'Look! The little rabbits ____________ (jump) happily on the grass now.', ans: 'are jumping', explain: 'Key word "Look! / now" -> Present Continuous: are jumping.' },
      { prompt: 'Ben usually ____________ (visit) his grandpa\'s farm on Sundays.', ans: 'visits', explain: 'Key word "usually / on Sundays" -> Simple Present (3rd person singular): visits.' },
      { prompt: 'Yesterday, our class ____________ (have) a wonderful picnic in Tai Po Waterfront Park.', ans: 'had', explain: 'Key word "Yesterday" -> Simple Past: have -> had.' },
      { prompt: 'We ____________ (not / throw) rubbish on the ground. We keep Hong Kong clean.', ans: 'do not throw', explain: 'General habit / rule -> Simple Present negative: do not throw / don\'t throw.' }
    ],
    reading_comp: {
      title: 'A Fun Day at the Organic Farm',
      passage: 'Last Saturday, Class 3A went on a school trip to Sunshine Organic Farm in the New Territories. The weather was cool and sunny. First, Farmer Chan showed us how to feed the goats with fresh grass. My classmate Ken was a little scared at first, but soon he laughed loudly when a baby goat licked his hand.<br><br>At noon, we sat on picnic mats under a big banyan tree and ate sandwiches and apples. After lunch, we picked sweet cherry tomatoes and learned how to turn fruit peels into compost to help plants grow. Everyone promised to protect the Earth and reduce food waste!',
      qs: [
        { type: 'mc', prompt: 'Where did Class 3A go last Saturday?', options: { A: 'Hong Kong Park', B: 'Sunshine Organic Farm', C: 'A pet shop', D: 'The Science Museum' }, ans: 'B', explain: 'Paragraph 1: "went on a school trip to Sunshine Organic Farm".' },
        { type: 'mc', prompt: 'How did Ken feel at first when feeding the goats?', options: { A: 'Angry', B: 'Bored', C: 'A little scared', D: 'Sleepy' }, ans: 'C', explain: 'Paragraph 1: "Ken was a little scared at first".' },
        { type: 'single', wideInput: true, prompt: 'What did the students do after lunch? (Answer in a complete sentence or phrase)', ans: 'They picked sweet cherry tomatoes and learned how to turn fruit peels into compost.', acceptKeywords: ['tomatoes', 'compost', 'fruit peels'], explain: 'Paragraph 2: "After lunch, we picked sweet cherry tomatoes and learned how to turn fruit peels into compost".' }
      ]
    }
  };

  // ---------------------------------------------------------------------------
  // 3. P3 數學科（三上 8 大單元動態生成器）
  // ---------------------------------------------------------------------------
  const P3_MATH_UNITS = [
    {
      id: 'u1_5digit', label: '單元1 五位數', defaultChecked: true,
      generate: () => {
        const a = _rand(2, 8), b = _rand(1, 9), c = _rand(1, 9), d = _rand(1, 9);
        const num = a * 10000 + b * 100 + c * 10 + d;
        const nStr = num.toLocaleString('en-US');
        const digits = _shuffle([0, 2, 5, 7, 9]);
        const maxOdd = Number([...digits].sort((x, y) => y - x).join(''));
        return [
          { type: 'single', marks: 2, prompt: `在五位數 <strong>${nStr}</strong> 中，數字「${a}」在萬位，它表示的數值是多少？`, ans: String(a * 10000), explain: `萬位上的 ${a} 表示 ${a} × 10,000 = ${a * 10000}。` },
          { type: 'single', marks: 2, prompt: `寫出由 4 個萬、${b} 個千和 ${d} 個一組成的五位數：`, ans: String(40000 + b * 1000 + d), explain: `40,000 + ${b * 1000} + ${d} = ${40000 + b * 1000 + d}（百位和十位補 0）。` },
          { type: 'single', marks: 2, prompt: `用數字卡「0、2、5、7、9」組成一個<strong>最大的五位數</strong>（每個數字只用一次）：`, ans: '97520', explain: '把數字由大至小排列：97520。' }
        ];
      }
    },
    {
      id: 'u2_km_mm', label: '單元2 公里和毫米', defaultChecked: true,
      generate: () => {
        const km = _rand(2, 6), m = _rand(15, 85) * 10;
        const cm = _rand(4, 12), mm = _rand(2, 9);
        return [
          { type: 'single', marks: 2, prompt: `單位換算：${km} 公里 ${m} 米 ＝ [[0]] 米`, ans: String(km * 1000 + m), unit: '米', explain: `1 公里 = 1000 米，所以 ${km} × 1000 + ${m} = ${km * 1000 + m} 米。` },
          { type: 'single', marks: 2, prompt: `單位換算：${cm} 厘米 ${mm} 毫米 ＝ [[0]] 毫米`, ans: String(cm * 10 + mm), unit: '毫米', explain: `1 厘米 = 10 毫米，所以 ${cm} × 10 + ${mm} = ${cm * 10 + mm} 毫米。` },
          { type: 'mc', marks: 2, prompt: '香港「青馬大橋」的全長大約應使用哪一個長度單位來量度？', options: { A: '毫米 (mm)', B: '厘米 (cm)', C: '米 (m)', D: '公里 (km)' }, ans: 'D', explain: '量度大型橋樑或公路距離適合使用「公里 (km)」。' }
        ];
      }
    },
    {
      id: 'u3_mul', label: '單元3 乘法', defaultChecked: true,
      generate: () => {
        const x1 = _rand(124, 389), y1 = _rand(4, 8);
        const x2 = _rand(45, 85), y2 = _rand(6, 9);
        return [
          { type: 'single', marks: 2, prompt: `計算：${x1} × ${y1} ＝`, ans: String(x1 * y1), explain: `${x1} × ${y1} = ${x1 * y1}。` },
          { type: 'word', marks: 4, prompt: `書展每本故事書售 ${x2} 元，圖書館買了 ${y2} 本，共須付多少元？`, ans: String(x2 * y2), unit: '元', workSteps: `${x2} × ${y2} = ${x2 * y2}`, explain: `單價 × 數量 = 總價：${x2} × ${y2} = ${x2 * y2} 元。` }
        ];
      }
    },
    {
      id: 'u4_time', label: '單元4 時間', defaultChecked: true,
      generate: () => {
        const h = _rand(2, 5), m = _rand(10, 35), add = _rand(20, 40);
        const totalMin = h * 60 + m + add;
        const eh = Math.floor(totalMin / 60), em = totalMin % 60;
        const pad = n => String(n).padStart(2, '0');
        return [
          { type: 'single', marks: 2, prompt: `一節音樂課在下午 ${h} 時 ${pad(m)} 分開始，經過 ${add} 分鐘後下課，下課時間是下午幾時幾分？（例：3:45）`, ans: `${eh}:${pad(em)}`, explain: `${h}時${pad(m)}分 + ${add}分鐘 = ${eh}時${pad(em)}分（${eh}:${pad(em)}）。` },
          { type: 'single', marks: 2, prompt: `單位換算：2 小時 25 分鐘 ＝ [[0]] 分鐘`, ans: '145', unit: '分鐘', explain: '2 × 60 + 25 = 120 + 25 = 145 分鐘。' }
        ];
      }
    },
    {
      id: 'u5_div', label: '單元5 除法（含進一法應用題）', defaultChecked: true,
      generate: () => {
        const d = _rand(4, 8);
        const q = _rand(12, 24);
        const rem = _rand(1, d - 1);
        const total = d * q + rem;
        const exactD = _rand(3, 7), exactQ = _rand(25, 68);
        return [
          { type: 'single', marks: 2, prompt: `計算：${exactD * exactQ} ÷ ${exactD} ＝`, ans: String(exactQ), explain: `${exactD * exactQ} ÷ ${exactD} = ${exactQ}。` },
          {
            type: 'word', marks: 4,
            prompt: `【進一法應用題】三年級共有 ${total} 位同學參加郊遊，每輛小巴最多可載 ${d} 人，最少需要租用多少輛小巴才能接載全部同學？`,
            ans: String(q + 1), unit: '輛',
            workSteps: `${total} ÷ ${d} = ${q} … ${rem}，${q} + 1 = ${q + 1}`,
            trapTip: `餘下的 ${rem} 位同學亦需要多租 1 輛小巴，不可直接捨去餘數（進一法）！`,
            explain: `${total} ÷ ${d} = ${q}（輛）餘 ${rem}（人），餘下的人需再加 1 輛，故最少需 ${q + 1} 輛。`
          }
        ];
      }
    },
    {
      id: 'u6_weight', label: '單元6 重量（克和公斤）', defaultChecked: true,
      generate: () => {
        const kg = _rand(2, 7), g = _rand(5, 95) * 10;
        const appleG = _rand(180, 260), cnt = _rand(4, 6);
        return [
          { type: 'single', marks: 2, prompt: `單位換算：${kg} 公斤 ${g} 克 ＝ [[0]] 克`, ans: String(kg * 1000 + g), unit: '克', explain: `1 公斤 = 1000 克，${kg} × 1000 + ${g} = ${kg * 1000 + g} 克。` },
          { type: 'word', marks: 4, prompt: `一個蘋果重 ${appleG} 克，媽媽買了 ${cnt} 個相同重量的蘋果，共重多少克？`, ans: String(appleG * cnt), unit: '克', workSteps: `${appleG} × ${cnt} = ${appleG * cnt}`, explain: `${appleG} × ${cnt} = ${appleG * cnt} 克。` }
        ];
      }
    },
    {
      id: 'u7_quad', label: '單元7 平行線和四邊形', defaultChecked: true,
      generate: () => [
        { type: 'mc', marks: 2, prompt: '以下哪一種四邊形「只有一組對邊平行」？', options: { A: '長方形', B: '平行四邊形', C: '梯形', D: '菱形' }, ans: 'C', explain: '梯形的定義是「只有一組對邊平行」的四邊形。' },
        { type: 'mc', marks: 2, prompt: '關於「菱形」和「正方形」的共同特徵，下列哪一項正確？', options: { A: '四個角都是直角', B: '四條邊長度相等', C: '只有一組對邊平行', D: '鄰邊一定互相垂直' }, ans: 'B', explain: '菱形與正方形均具備「四條邊長度相等」及「兩組對邊平行」；但菱形四個角不一定是直角。' }
      ]
    },
    {
      id: 'u8_24h', label: '單元8 24小時報時制', defaultChecked: true,
      generate: () => {
        const pmH = _rand(1, 10), pmM = _rand(10, 55);
        const h24 = pmH + 12;
        const pad = n => String(n).padStart(2, '0');
        return [
          { type: 'single', marks: 2, prompt: `把「下午 ${pmH} 時 ${pad(pmM)} 分」改寫成 <strong>24 小時報時制</strong>（格式如 15:30）：`, ans: `${h24}:${pad(pmM)}`, explain: `下午時間加 12 小時：${pmH} + 12 = ${h24}，寫作 ${h24}:${pad(pmM)}。` },
          { type: 'single', marks: 2, prompt: `一班高鐵在 24 小時報時制的 <strong>00:15</strong> 開出，即 12 小時報時制的「上午」幾時幾分？（格式如 12:15）`, ans: '12:15', trapTip: '午夜 00:00 至 00:59 在 12 小時制寫作「上午 12 時多」，不是 0 時！', explain: '00:15 對應 12 小時報時制的上午 12:15。' }
        ];
      }
    }
  ];

  // ---------------------------------------------------------------------------
  // 4. P3 綜合人文科（營養標籤計算、減廢原則、交通分區）
  // ---------------------------------------------------------------------------
  const P3_HUM_TOPICS = [
    {
      id: 'nutrition', label: '營養標籤計算與健康飲食', defaultChecked: true,
      items: [
        {
          type: 'single', marks: 3,
          prompt: '一盒紙包飲品淨容量為 <strong>250 毫升</strong>。營養標籤顯示每 100 毫升含糖 <strong>6 克</strong>。喝完整盒飲品，共攝取了多少克糖？',
          ans: '15', unit: '克',
          workSteps: '6 × (250 ÷ 100) = 6 × 2.5 = 15',
          explain: '250 毫升是 100 毫升的 2.5 倍，6 × 2.5 = 15 克糖。'
        },
        {
          type: 'mc', marks: 2,
          prompt: '根據香港食物安全中心「低糖」標準，每 100 毫升飲品含糖量不可超過 5 克。以下哪一款飲品屬於「低糖」？',
          options: { A: '甲牌檸檬茶（每100毫升含糖 12 克）', B: '乙牌無糖綠茶（每100毫升含糖 0 克）', C: '丙牌橙汁（每100毫升含糖 9.5 克）', D: '丁牌朱古力奶（每100毫升含糖 8 克）' },
          ans: 'B',
          explain: '每 100 毫升含糖量 ≤ 5 克才屬低糖，乙牌無糖綠茶含糖 0 克，符合標準。'
        },
        {
          type: 'single', marks: 3,
          prompt: '一包餅乾共有 <strong>2 個食用分量</strong>，營養標籤列出「每食用分量」含鈉 <strong>180 毫克</strong>。如果吃完整包餅乾，會攝取多少毫克鈉？',
          ans: '360', unit: '毫克',
          workSteps: '180 × 2 = 360',
          explain: '2 個食用分量＝180 × 2＝360 毫克鈉。'
        }
      ]
    },
    {
      id: 'waste_4r', label: '減廢原則（4R 環保生活）', defaultChecked: true,
      items: [
        {
          type: 'mc', marks: 2,
          prompt: '逛街購物時自備環保袋，拒絕拿取即棄膠袋，實踐了哪一項環保 4R 原則？',
          options: { A: '減少使用 (Reduce)', B: '循環再造 (Recycle)', C: '物盡其用 (Reuse)', D: '替代使用 (Replace)' },
          ans: 'A',
          explain: '從源頭減少消耗即棄膠袋屬於「減少使用 (Reduce)」。'
        },
        {
          type: 'mc', marks: 2,
          prompt: '把乾淨的廢紙放進藍色回收箱、鋁罐放進黃色回收箱、膠樽放進啡色回收箱，屬於哪一項原則？',
          options: { A: 'Reduce 減少使用', B: 'Reuse 物盡其用', C: 'Recycle 循環再造', D: 'Refuse 拒絕使用' },
          ans: 'C',
          explain: '藍廢紙、黃鋁罐、啡膠樽屬於分類回收與「循環再造 (Recycle)」。'
        },
        {
          type: 'single', wideInput: true, marks: 4,
          prompt: '請舉出一個你在日常生活中實踐「物盡其用 (Reuse)」的具體例子：',
          ans: '把單面影印過的廢紙背面當作草稿紙使用（或把舊玻璃樽洗淨作筆筒）。',
          acceptKeywords: ['廢紙', '背面', '草稿', '重用', '舊', '筆筒', '環保袋', '水樽'],
          explain: '把物品清洗或改裝後再次使用即為物盡其用 (Reuse)。'
        }
      ]
    },
    {
      id: 'transport', label: '交通分區與社區設施', defaultChecked: true,
      items: [
        {
          type: 'mc', marks: 2,
          prompt: '以下哪一種公共交通工具只在「香港島」北岸行駛，被親切地稱為「叮叮」？',
          options: { A: '輕鐵', B: '電車', C: '港鐵東鐵綫', D: '纜車' },
          ans: 'B',
          explain: '香港電車（叮叮）行走於港島北岸（堅尼地城至筲箕灣及跑馬地）；輕鐵則行駛於新界西北（屯門、元朗、天水圍）。'
        },
        {
          type: 'mc', marks: 2,
          prompt: '如果想由九龍尖沙咀過海到香港島中環，最環保又不會遇上塞車的公共交通選擇是：',
          options: { A: '乘私家車經紅隧', B: '乘天星小輪或港鐵荃灣綫', C: '乘的士經西隧', D: '乘輕鐵' },
          ans: 'B',
          explain: '天星小輪與港鐵載客量高、碳排放低，且不受路面擠塞影響。'
        }
      ]
    }
  ];

  // ---------------------------------------------------------------------------
  // 5. P3 科學科（光合作用、食物測試實驗、物質與生物）
  // ---------------------------------------------------------------------------
  const P3_SCI_TOPICS = [
    {
      id: 'photosynthesis', label: '光合作用與植物生長', defaultChecked: true,
      items: [
        {
          type: 'mc', marks: 2,
          prompt: '綠色植物進行「光合作用」製造養分時，需要吸收哪三樣基本條件？',
          options: { A: '陽光、水、二氧化碳', B: '陽光、氧氣、泥土', C: '水、氧氣、肥料', D: '二氧化碳、油、熱力' },
          ans: 'A',
          explain: '光合作用原料為：陽光（光能）＋水＋二氧化碳，在葉綠素協助下製造養分（澱粉）並釋出氧氣。'
        },
        {
          type: 'single', clozeHandwrite: true, marks: 2,
          prompt: '植物進行光合作用時，會釋出供人類和動物呼吸的重要氣體，這種氣體叫做 [[0]]。',
          ans: '氧氣',
          explain: '光合作用吸收二氧化碳，並釋出氧氣。'
        },
        {
          type: 'mc', marks: 3,
          prompt: '實驗題：小明把兩盆相同的綠豆苗分別放在「陽光充足的窗台（甲盆）」和「完全漆黑的紙箱內（乙盆）」，同樣每天澆水。一星期後，哪一盆葉片較翠綠健壯？',
          options: { A: '甲盆，因為有陽光進行光合作用製造養分', B: '乙盆，因為黑暗中水分不會蒸發', C: '兩盆完全一樣', D: '乙盆會開出更多花朵' },
          ans: 'A',
          explain: '植物必須有陽光才能進行光合作用及合成葉綠素，乙盆因缺乏陽光會變黃瘦弱。'
        }
      ]
    },
    {
      id: 'food_test', label: '食物測試實驗（澱粉／脂肪）', defaultChecked: true,
      items: [
        {
          type: 'mc', marks: 2,
          prompt: '在科學實驗中，把棕色「碘液 (Iodine solution)」滴在白飯或馬鈴薯片上，碘液會變成甚麼顏色？',
          options: { A: '保持無色透明', B: '變成藍黑色（深藍色）', C: '變成鮮紅色', D: '變成綠色' },
          ans: 'B',
          explain: '碘液遇上「澱粉」會由棕色變成藍黑色。'
        },
        {
          type: 'mc', marks: 2,
          prompt: '把花生碎放在白紙（濾紙）上用力按壓，待乾後白紙上留下不會消失的「半透明油漬」，這證明花生含有豐富的：',
          options: { A: '澱粉', B: '維生素 C', C: '脂肪（油分）', D: '水分' },
          ans: 'C',
          explain: '油紙測試（濾紙按壓留半透明油漬）是用於檢測食物中的脂肪。'
        },
        {
          type: 'single', wideInput: true, marks: 3,
          prompt: '實驗應用：如果把碘液滴在「白麵包」與「清水」上，觀察結果有甚麼不同？為甚麼？',
          ans: '白麵包上的碘液會變成藍黑色，因為白麵包含有澱粉；清水上的碘液保持棕色，因為清水不含澱粉。',
          acceptKeywords: ['藍黑', '澱粉', '棕色', '不含'],
          explain: '白麵包富含澱粉故變藍黑色；清水不含澱粉故不變色（保持棕色）。'
        }
      ]
    },
    {
      id: 'matter_life', label: '物質特性與水的三態', defaultChecked: false,
      items: [
        {
          type: 'mc', marks: 2,
          prompt: '把一杯熱水放在桌面上，不久杯口上方出現白色霧氣，並在玻璃杯蓋內側凝結成小水珠。小水珠的形成屬於哪一種物態變化？',
          options: { A: '凝固', B: '蒸發', C: '凝結', D: '熔化' },
          ans: 'C',
          explain: '水蒸氣遇冷變成小水珠的過程稱為「凝結」。'
        }
      ]
    }
  ];

  // ---------------------------------------------------------------------------
  // 6. P3 模式 B：歷屆期考／小測藍本生成器（嚴格不顯示任何學校名稱）
  // ---------------------------------------------------------------------------
  const P3_TEMPLATES = {
    math: [
      {
        id: 'p3_math_term1_exam',
        label: '📘 P3 數學上學期期考模擬藍本（100分・8大單元全覆蓋）',
        desc: '按原卷配分比例：甲部計算(20%)、乙部五位數/長度/重量/四邊形(32%)、丙部時間與24小時制(16%)、丁部進一法與乘除應用題(32%)',
        generate: () => {
          const qs = [];
          const meta = {
            1: { title: '（一）計算題。（20% @4%）', gridCols: 'grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3' },
            2: { title: '（二）五位數、長度與重量。（24% @3%）', gridCols: 'grid-cols-1 gap-y-3' },
            3: { title: '（三）平行線、四邊形與時間（含24小時報時制）。（24% @4%）', gridCols: 'grid-cols-1 gap-y-3' },
            4: { title: '（四）列式應用題（含除法進一法）。（32% @8%）', gridCols: 'grid-cols-1 gap-y-5' }
          };
          // Part 1: 5 calculation questions
          const c1 = _rand(2300, 4800), c2 = _rand(1400, 3900);
          const c3 = _rand(5200, 8900), c4 = _rand(1800, 3600);
          const m1 = _rand(135, 398), m2 = _rand(4, 8);
          const d1 = _rand(4, 8), dq = _rand(32, 79);
          const mixA = _rand(18, 45), mixB = _rand(3, 6), mixC = _rand(25, 80);
          [
            { prompt: `${c1} + ${c2} ＝`, ans: String(c1 + c2), explain: `${c1} + ${c2} = ${c1 + c2}。` },
            { prompt: `${c3} − ${c4} ＝`, ans: String(c3 - c4), explain: `${c3} − ${c4} = ${c3 - c4}。` },
            { prompt: `${m1} × ${m2} ＝`, ans: String(m1 * m2), explain: `${m1} × ${m2} = ${m1 * m2}。` },
            { prompt: `${d1 * dq} ÷ ${d1} ＝`, ans: String(dq), explain: `${d1 * dq} ÷ ${d1} = ${dq}。` },
            { prompt: `${mixA} × ${mixB} + ${mixC} ＝`, ans: String(mixA * mixB + mixC), explain: `先乘後加：${mixA * mixB} + ${mixC} = ${mixA * mixB + mixC}。` }
          ].forEach((it, i) => qs.push({ no: `一-${i + 1}`, part: 1, marks: 4, type: 'single', ...it }));

          // Part 2: units 1, 2, 6
          const p2Pool = [
            ...P3_MATH_UNITS.find(u => u.id === 'u1_5digit').generate(),
            ...P3_MATH_UNITS.find(u => u.id === 'u2_km_mm').generate(),
            ...P3_MATH_UNITS.find(u => u.id === 'u6_weight').generate().filter(q => q.type !== 'word')
          ].slice(0, 8);
          p2Pool.forEach((q, i) => qs.push({ ...q, no: `二-${i + 1}`, part: 2, marks: 3 }));

          // Part 3: units 4, 7, 8
          const p3Pool = [
            ...P3_MATH_UNITS.find(u => u.id === 'u7_quad').generate(),
            ...P3_MATH_UNITS.find(u => u.id === 'u4_time').generate(),
            ...P3_MATH_UNITS.find(u => u.id === 'u8_24h').generate()
          ].slice(0, 6);
          p3Pool.forEach((q, i) => qs.push({ ...q, no: `三-${i + 1}`, part: 3, marks: 4 }));

          // Part 4: 4 word problems (mul, div round-up, weight, mixed)
          const divWord = P3_MATH_UNITS.find(u => u.id === 'u5_div').generate().find(q => q.type === 'word');
          const mulWord = P3_MATH_UNITS.find(u => u.id === 'u3_mul').generate().find(q => q.type === 'word');
          const wtWord = P3_MATH_UNITS.find(u => u.id === 'u6_weight').generate().find(q => q.type === 'word');
          const boxPrice = _rand(28, 48), boxCnt = _rand(4, 7), paid = 500;
          const changeWord = {
            type: 'word', marks: 8,
            prompt: `文具店每盒顏色筆售 ${boxPrice} 元，媽媽買了 ${boxCnt} 盒，付一張 500 元紙幣，應找回多少元？`,
            ans: String(paid - boxPrice * boxCnt), unit: '元',
            workSteps: `500 − ${boxPrice} × ${boxCnt} = 500 − ${boxPrice * boxCnt} = ${paid - boxPrice * boxCnt}`,
            explain: `先求總價 ${boxPrice} × ${boxCnt} = ${boxPrice * boxCnt} 元，再從 500 元減去，找回 ${paid - boxPrice * boxCnt} 元。`
          };
          [divWord, mulWord, wtWord, changeWord].forEach((q, i) => qs.push({ ...q, no: `四-${i + 1}`, part: 4, marks: 8 }));

          return {
            grade: 'p3',
            customTitle: '小學三年級數學科・上學期期考模擬試卷',
            customSubtitle: 'P3 數學上學期期考模擬藍本（涵蓋單元 1–8・滿分 100 分・時間 50 分鐘）',
            maxMarks: 100,
            customSectionMeta: meta,
            questions: qs
          };
        }
      }
    ],
    eng: [
      {
        id: 'p3_eng_u3_quiz',
        label: '🔤 P3 英文 Unit 3 Quiz 藍本（50分・Lighthouse Book 5）',
        desc: '按原卷配分：頻率副詞時間表、寵物與單位詞彙、數字串寫、混合時態及閱讀理解（共 50 分）',
        useExistingGrade: 'eng_p3u3'
      }
    ],
    hum: [
      {
        id: 'p3_hum_term1_exam',
        label: '🌏 P3 綜合人文期考藍本（60分・營養標籤・減廢・交通分區）',
        desc: '按原卷結構：選擇題、營養標籤計算、環保 4R 減廢原則、香港交通分區及生活情景題',
        generate: () => {
          const qs = [];
          const meta = {
            1: { title: '（一）營養標籤計算與健康飲食。（20%）', gridCols: 'grid-cols-1 gap-y-4' },
            2: { title: '（二）環保減廢原則（4R 生活實踐）。（20%）', gridCols: 'grid-cols-1 gap-y-4' },
            3: { title: '（三）香港交通分區與社區生活。（20%）', gridCols: 'grid-cols-1 gap-y-4' }
          };
          const nItems = P3_HUM_TOPICS.find(t => t.id === 'nutrition').items;
          const wItems = P3_HUM_TOPICS.find(t => t.id === 'waste_4r').items;
          const tItems = P3_HUM_TOPICS.find(t => t.id === 'transport').items;
          nItems.forEach((it, i) => qs.push({ ...it, no: `一-${i + 1}`, part: 1, marks: i === 1 ? 6 : 7 }));
          wItems.forEach((it, i) => qs.push({ ...it, no: `二-${i + 1}`, part: 2, marks: i === 2 ? 8 : 6 }));
          tItems.forEach((it, i) => qs.push({ ...it, no: `三-${i + 1}`, part: 3, marks: 10 }));
          return {
            grade: 'hum_p3_eval2',
            customTitle: '小學三年級綜合人文科・期考模擬試卷',
            customSubtitle: 'P3 綜合人文期考藍本（營養標籤・減廢原則・交通分區・滿分 60 分）',
            maxMarks: 60,
            customSectionMeta: meta,
            questions: qs
          };
        }
      }
    ],
    sci: [
      {
        id: 'p3_sci_term1_exam',
        label: '🔬 P3 科學期考藍本（50分・光合作用・食物測試實驗）',
        desc: '按原卷結構：光合作用概念與對照實驗、碘液澱粉／油紙脂肪食物測試實驗及物態變化',
        generate: () => {
          const qs = [];
          const meta = {
            1: { title: '（一）植物的光合作用與對照實驗。（22%）', gridCols: 'grid-cols-1 gap-y-4' },
            2: { title: '（二）食物測試實驗（澱粉與脂肪檢測）。（20%）', gridCols: 'grid-cols-1 gap-y-4' },
            3: { title: '（三）物質與水的變化。（8%）', gridCols: 'grid-cols-1 gap-y-4' }
          };
          const pItems = P3_SCI_TOPICS.find(t => t.id === 'photosynthesis').items;
          const fItems = P3_SCI_TOPICS.find(t => t.id === 'food_test').items;
          const mItems = P3_SCI_TOPICS.find(t => t.id === 'matter_life').items;
          pItems.forEach((it, i) => qs.push({ ...it, no: `一-${i + 1}`, part: 1, marks: i === 2 ? 8 : 7 }));
          fItems.forEach((it, i) => qs.push({ ...it, no: `二-${i + 1}`, part: 2, marks: i === 2 ? 8 : 6 }));
          mItems.forEach((it, i) => qs.push({ ...it, no: `三-${i + 1}`, part: 3, marks: 8 }));
          return {
            grade: 'sci_p5_term2_exam',
            customTitle: '小學三年級科學科・期考模擬試卷',
            customSubtitle: 'P3 科學期考藍本（光合作用・食物測試實驗・滿分 50 分）',
            maxMarks: 50,
            customSectionMeta: meta,
            questions: qs
          };
        }
      }
    ]
  };

  window.CURRICULUM_P3 = {
    grade: 'p3',
    gradeLabel: '三年級',
    chi: {
      dimensions: [
        { key: 'textbook', title: '課本課次（三上單元一至八・不供詞）', icon: '📖' },
        { key: 'workbook', title: '作業語文知識單元', icon: '📝' },
        { key: 'idiom', title: '成語範圍（躍思100成語・不供詞）', icon: '🏮' }
      ],
      textbook: P3_CHI_TEXTBOOK_LESSONS,
      workbook: P3_CHI_WORKBOOK,
      idiom: P3_CHI_IDIOMS
    },
    eng: {
      dimensions: [
        { key: 'textbook', title: 'Lighthouse Book 5 單元', icon: '📖' },
        { key: 'workbook', title: '練習題型勾選', icon: '📝' },
        { key: 'idiom', title: '閱讀與補充範圍', icon: '✨' }
      ],
      textbook: P3_ENG_UNITS,
      workbook: P3_ENG_TYPES.filter(t => t.id !== 'reading_comp'),
      idiom: P3_ENG_TYPES.filter(t => t.id === 'reading_comp'),
      pools: P3_ENG_POOLS
    },
    math: {
      dimensions: [
        { key: 'textbook', title: '三上課本單元（單元 1–4）', icon: '📖' },
        { key: 'workbook', title: '三上課本單元（單元 5–8）', icon: '📝' },
        { key: 'idiom', title: '思維陷阱與應用補充', icon: '⚡' }
      ],
      units: P3_MATH_UNITS
    },
    hum: {
      dimensions: [
        { key: 'textbook', title: '綜合人文期考主題', icon: '🌏' },
        { key: 'workbook', title: '題型範圍', icon: '📝' },
        { key: 'idiom', title: '生活應用補充', icon: '💡' }
      ],
      topics: P3_HUM_TOPICS
    },
    sci: {
      dimensions: [
        { key: 'textbook', title: '科學期考主題', icon: '🔬' },
        { key: 'workbook', title: '實驗題型', icon: '🧪' },
        { key: 'idiom', title: '探究應用補充', icon: '💡' }
      ],
      topics: P3_SCI_TOPICS
    },
    templates: P3_TEMPLATES
  };
})();
