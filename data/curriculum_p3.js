// =============================================================================
// 香港小學三年級（P3）五科課程目錄、多維度題庫、躍思100成語8法寶與動態出題引擎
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
  function _pad2(n) {
    return String(n).padStart(2, '0');
  }
  // 確保題幹格式示範絕對不會與標準答案相同
  function _safeFormatHint(ans, candidates) {
    const cleanAns = String(ans || '').trim().toUpperCase();
    for (const c of candidates) {
      if (String(c).trim().toUpperCase() !== cleanAns) return c;
    }
    return candidates[0];
  }

  // ---------------------------------------------------------------------------
  // 0. 躍思《100個小學生必學成語》真實「法寶標題＋頁碼」8大章節（共100詞）
  //    嚴格無選項詞庫、句中直接留白橫線 [[0]] 作答
  // ---------------------------------------------------------------------------
  const YUESI_100_IDIOMS = [
    {
      id: 'fabao1',
      label: '法寶1 環境自拍鏡（第7–14頁）',
      defaultChecked: true,
      items: [
        { q: '站在大草原的山丘上放眼望去，一片 [[0]] 的翠綠草地與藍天連成一線。', a: '一望無際', exp: '一望無際：一眼望不到邊際，形容地方非常遼闊。' },
        { q: '對方球隊不但球員身材高大，而且 [[0]]，我們必須團結合作才能取勝。', a: '人多勢眾', exp: '人多勢眾：人數眾多，聲勢浩大。' },
        { q: '這座深山古村位於偏遠峽谷之中，平日 [[0]]，保留着原始的自然風貌。', a: '人跡罕至', exp: '人跡罕至：很少人到過，形容地方偏僻荒涼。' },
        { q: '桂林一帶 [[0]]，清澈的江水倒映着奇特的青峰，宛如一幅山水畫。', a: '山明水秀', exp: '山明水秀：形容山水風景明麗清秀。' },
        { q: '參觀完太空館的立體天象電影和航天模型展覽，真是令我 [[0]]。', a: '大開眼界', exp: '大開眼界：開闊視野，增長了不少見識。' },
        { q: '農曆新年煙花匯演當晚，維港兩岸 [[0]]，市民紛紛出門欣賞璀璨煙花。', a: '萬人空巷', exp: '萬人空巷：家家戶戶都走上街頭，形容盛會極其熱鬧轟動。' },
        { q: '圖書館翻新後換上柔和燈光與原木書架，整個空間讓人感到 [[0]]。', a: '耳目一新', exp: '耳目一新：聽到的看到的都跟從前不同，令人有新鮮感。' },
        { q: '春天來了，郊野公園草木抽芽、百花盛開，處處呈現 [[0]] 的景象。', a: '欣欣向榮', exp: '欣欣向榮：草木茂盛，亦比喻事業或地方蓬勃發展。' },
        { q: '這座新建成的文化藝術館外觀宏偉、室內裝潢華麗，真是 [[0]]。', a: '美輪美奐', exp: '美輪美奐：形容建築物高大華美、裝飾精巧。' },
        { q: '颱風遠離後，原本巨浪滔天的海面終於恢復 [[0]]，漁船陸續出海。', a: '風平浪靜', exp: '風平浪靜：沒有風浪，水面平靜，亦比喻局勢安穩。' },
        { q: '中環商業區矗立着一幢幢 [[0]] 的摩天大廈，抬頭幾乎看不到樓頂。', a: '高聳入雲', exp: '高聳入雲：高高地直立，彷彿聳入雲端。' },
        { q: '校長走上講台準備宣佈重要消息時，剛才還熱鬧的禮堂頓時 [[0]]。', a: '鴉雀無聲', exp: '鴉雀無聲：連烏鴉和麻雀的叫聲都沒有，形容非常寂靜。' }
      ]
    },
    {
      id: 'fabao2',
      label: '法寶2 環境進階描寫（第17–24頁）',
      defaultChecked: true,
      items: [
        { q: '我們已經讀過的課外書，跟中央圖書館龐大的藏書量相比，簡直是 [[0]]。', a: '九牛一毛', exp: '九牛一毛：比喻極大數量中微不足道的一小部分。' },
        { q: '年宵市場的攤檔售賣着 [[0]] 的賀年精品和手工藝品，令人看得眼花繚亂。', a: '五花八門', exp: '五花八門：形容花樣繁多、種類齊全。' },
        { q: '現代科技發展 [[0]]，智能手機和人工智能幾乎每年都有嶄新突破。', a: '日新月異', exp: '日新月異：每天每月都在更新變化，形容進步非常迅速。' },
        { q: '我明明把新買的橡皮擦放在書桌角落，轉眼間它卻 [[0]]，遍尋不獲。', a: '不翼而飛', exp: '不翼而飛：沒有翅膀卻飛走了，比喻東西突然不見了。' },
        { q: '《龜兔賽跑》和《狼來了》都是小朋友 [[0]] 的經典寓言故事。', a: '耳熟能詳', exp: '耳熟能詳：聽得多了，非常熟悉，能夠詳細說出來。' },
        { q: '為了在學界接力賽奪取獎牌，田徑隊員們在決賽中 [[0]]，奮力衝刺。', a: '全力以赴', exp: '全力以赴：投入全部力量去做一件事。' },
        { q: '畫家筆下的金魚游動姿態 [[0]]，彷彿隨時會從畫紙裏游出來一樣。', a: '活靈活現', exp: '活靈活現：形容描寫、繪畫或表演得非常生動逼真。' },
        { q: '經過電影和小說的廣泛傳播，這位足智多謀的偵探已成為 [[0]] 的人物。', a: '家喻戶曉', exp: '家喻戶曉：每家每戶都知道，形容非常出名。' },
        { q: '這枚手工彩繪書籤是妹妹親手為我設計的，世上絕無第二枚，堪稱 [[0]]。', a: '獨一無二', exp: '獨一無二：只有這一個，沒有第二個可以相比。' },
        { q: '萬里長城氣勢磅礴，是中國古代 [[0]] 的偉大建築奇蹟。', a: '舉世聞名', exp: '舉世聞名：全世界都知道它的名聲。' },
        { q: '這座象牙微雕寶塔連窗花紋路都清晰可見，雕工簡直 [[0]]，令人嘆為觀止。', a: '巧奪天工', exp: '巧奪天工：人工技藝精巧得勝過天然。' },
        { q: '春天的花展上，大片鬱金香開得 [[0]]，吸引無數市民駐足拍照。', a: '鮮豔奪目', exp: '鮮豔奪目：色彩鮮明艷麗，非常耀眼。' },
        { q: '山區的雲霧在微風吹拂下 [[0]]，時而像駿馬奔騰，時而像海浪翻湧。', a: '變化多端', exp: '變化多端：變化極多，難以預測。' }
      ]
    },
    {
      id: 'fabao3',
      label: '法寶3 情景與局勢（第27–34頁）',
      defaultChecked: false,
      items: [
        { q: '每天步行上學既可以鍛鍊體魄，又能節省車費和減少碳排放，真是 [[0]]。', a: '一舉兩得', exp: '一舉兩得：做一件事同時得到兩方面的好處。' },
        { q: '這家古董店的老闆昔日曾因火災 [[0]]，後來憑着勤奮重新白手興家。', a: '一貧如洗', exp: '一貧如洗：窮得像用水洗過一樣，甚麼都沒有。' },
        { q: '這間歷史悠久的學校培育了不少科學家、醫生和藝術家，可謂 [[0]]。', a: '人才濟濟', exp: '人才濟濟：形容有才能的人非常多。' },
        { q: '比賽前評判應避免與參賽隊伍私下聚餐，以免惹來 [[0]] 的嫌疑。', a: '瓜田李下', exp: '瓜田李下：比喻容易引起別人懷疑的場合或行為。' },
        { q: '這座跨海大橋的橋墩深植海床，即使面對強颱風吹襲依然 [[0]]。', a: '安如泰山', exp: '安如泰山：像泰山一樣穩固，形容非常安穩或沉着鎮定。' },
        { q: '為了趕及在颱風來臨前完成防洪工程，工人們 [[0]] 地輪班趕工。', a: '夜以繼日', exp: '夜以繼日：夜晚連着白天，不停地工作或學習。' },
        { q: '原本佔盡優勢的主隊在隊長受傷離場後，形勢 [[0]]，接連失球。', a: '急轉直下', exp: '急轉直下：形容局勢、情況突然向壞的方向迅速轉變。' },
        { q: '老字號餅店不斷 [[0]]，在傳統月餅中加入低糖抹茶與果仁口味，深受歡迎。', a: '推陳出新', exp: '推陳出新：去掉舊的，創造出新的事物。' },
        { q: '這家茶樓的點心即叫即蒸、味道鮮美，每逢星期天早上總是 [[0]]。', a: '高朋滿座', exp: '高朋滿座：形容賓客或顧客非常多，坐滿整個場所。' },
        { q: '我方排球隊找回比賽節奏後，連續發球得分，攻勢 [[0]]，順利直落兩局勝出。', a: '勢如破竹', exp: '勢如破竹：形勢像劈竹子一樣節節順利，毫無阻擋。' },
        { q: '這對雙胞胎兄弟雖然長相酷似，但性格卻 [[0]]，哥哥文靜而弟弟好動。', a: '截然不同', exp: '截然不同：形容兩者完全不同，界線分明。' },
        { q: '蜜蜂負責為農作物傳播花粉，在維護地球生態平衡中扮演着 [[0]] 的角色。', a: '舉足輕重', exp: '舉足輕重：比喻地位或作用極其重要，影響深遠。' },
        { q: '傳說古時這位商人的財富堆積如山，真是 [[0]]，與一貧如洗的窮人形成強烈對比。', a: '富可敵國', extType: '延伸反義詞', exp: '【延伸反義詞・反：一貧如洗】富可敵國：私人擁有的財富足以與國家相比，形容非常富有。' },
        { q: '經歷連日暴雨沖刷後，那座年久失修的古石橋橋墩出現裂縫，情況 [[0]]，必須立即封閉維修。', a: '岌岌可危', extType: '延伸反義詞', exp: '【延伸反義詞・反：安如泰山】岌岌可危：形容處境極其危險，隨時可能傾覆。' },
        { q: '這家餐廳自從服務質素下降後，昔日高朋滿座的景象不再，如今變得 [[0]]，幾乎沒有客人光顧。', a: '門庭冷落', extType: '延伸反義詞', exp: '【延伸反義詞・反：高朋滿座】門庭冷落：形容十分冷清，很少人前來拜訪或光顧。' }
      ]
    },
    {
      id: 'fabao4',
      label: '法寶4 情緒與感受（第37–44頁）',
      defaultChecked: false,
      items: [
        { q: '發現弟弟把哥哥辛苦拼了三天的模型摔成碎片，哥哥氣得 [[0]]。', a: '大發雷霆', exp: '大發雷霆：形容發非常大的脾氣。' },
        { q: '遇到強敵時不顧戰術胡亂衝鋒只是 [[0]]，有謀略才能真正克敵制勝。', a: '匹夫之勇', exp: '匹夫之勇：有勇無謀、魯莽衝動的勇氣。' },
        { q: '小妹妹在商場與媽媽走散了，站在扶手電梯旁急得 [[0]]，幸好保安員上前幫忙。', a: '不知所措', exp: '不知所措：不知道該怎麼辦才好，形容驚慌失措。' },
        { q: '與朋友發生誤會時，雙方應先 [[0]] 地坐下來溝通，切勿互相指責。', a: '平心靜氣', exp: '平心靜氣：心情平靜，態度溫和冷靜。' },
        { q: '由於天文台懸掛八號烈風信號，學校 [[0]] 宣佈把原定的陸運會延期舉行。', a: '迫不得已', exp: '迫不得已：被形勢逼迫，沒有別的辦法只好這樣做。' },
        { q: '剛走進麵包店，陣陣剛出爐的菠蘿包香氣撲鼻而來，令我 [[0]]。', a: '垂涎三尺', exp: '垂涎三尺：口水垂下三尺長，形容極度嘴饞或非常羨慕。' },
        { q: '雖然他在鋼琴考級中失利了，但老師鼓勵他不要 [[0]]，檢討後再接再厲。', a: '心灰意冷', exp: '心灰意冷：形容失望透頂，失去信心和熱情。' },
        { q: '他抄襲同學的習作被當場揭穿，非但沒有認錯，反而 [[0]] 地大聲頂嘴。', a: '老羞成怒', exp: '老羞成怒：因為羞愧難堪而發起脾氣來。' },
        { q: '小豪在預賽拿到第一名後便 [[0]]，不再認真練習，結果在決賽慘遭淘汰。', a: '洋洋自得', exp: '洋洋自得：形容非常得意自滿的樣子。' },
        { q: '忘記溫習默書的他坐在課室裏一直 [[0]]，生怕老師突然宣佈即場默書。', a: '提心吊膽', exp: '提心吊膽：形容非常擔心、害怕不安。' },
        { q: '畢業典禮上，同學們既期待升讀中學又捨不得離開母校，心裏真是 [[0]]。', a: '悲喜交集', exp: '悲喜交集：悲傷和喜悅兩種情緒同時湧上心頭。' },
        { q: '原以為遺失的筆記本再也找不回來，沒想到竟在失物認領處尋回，真令我 [[0]]。', a: '喜出望外', exp: '喜出望外：遇到意料之外的好事而特別高興。' },
        { q: '週末上午，同學們 [[0]] 地帶上畫板和顏料，到公園寫生。', a: '興致勃勃', exp: '興致勃勃：形容興趣濃厚、情緒高昂。' },
        { q: '經驗豐富的司儀面對突發的音響故障毫不慌張，依然 [[0]] 地掌控全場氣氛。', a: '應付自如', extType: '延伸反義詞', exp: '【延伸反義詞・反：不知所措】應付自如：處理事情從容不迫，非常有把握。' },
        { q: '他昨晚熬夜打遊戲睡眠不足，今天上課時顯得 [[0]]，提不起一點精神。', a: '沒精打采', extType: '延伸反義詞', exp: '【延伸反義詞・反：興致勃勃】沒精打采：形容精神萎靡不振、毫無生氣。' },
        { q: '這位將軍不但武藝高強，而且精通兵法謀略，真是一位 [[0]] 的英雄人物。', a: '智勇雙全', extType: '延伸反義詞', exp: '【延伸反義詞・反：匹夫之勇】智勇雙全：既有智慧又有勇氣，才智與膽量兼備。' }
      ]
    },
    {
      id: 'fabao5',
      label: '法寶5 言行識別按鈕（第47–54頁）',
      defaultChecked: false,
      items: [
        { q: '小組討論時，他完全不理會隊友的建議，執意 [[0]]，結果令實驗失敗。', a: '一意孤行', exp: '一意孤行：不聽別人勸告，固執地按自己的意思行事。' },
        { q: '期中測驗成績未如理想並不可怕，只要及時找出弱項勤加練習，[[0]] 還來得及。', a: '亡羊補牢', exp: '亡羊補牢：比喻出了差錯後及時補救，防止繼續受損。' },
        { q: '他明明剛學會游泳，卻逞強要挑戰橫渡海灣，真是 [[0]]，非常危險。', a: '不自量力', exp: '不自量力：不能正確估計自己的能力，去做力不能及的事。' },
        { q: '班上缺少一位負責照顧盆栽的值日生，樂於助人的小明立刻 [[0]] 舉手承擔。', a: '自告奮勇', exp: '自告奮勇：主動要求承擔某項任務或工作。' },
        { q: '在郊野公園違法生火會引發嚴重山火，市民切勿抱僥倖心態 [[0]]。', a: '以身試法', exp: '以身試法：明知觸犯法律仍故意去做，以親身試探法律制裁。' },
        { q: '參加毅行者長途遠足前，我們應先評估體能，選擇適合的路線 [[0]]。', a: '量力而為', exp: '量力而為：估量自己的能力去做力所能及的事。' },
        { q: '他剛才說自己從未去過這間書店，轉頭又說對書店書架瞭如指掌，前後 [[0]]。', a: '自相矛盾', exp: '自相矛盾：自己的說話或行為前後互相抵觸。' },
        { q: '校慶音樂劇的壓軸合唱精彩萬分，演出後多日師生們依然對此 [[0]]。', a: '津津樂道', exp: '津津樂道：很有興趣地談論某人某事。' },
        { q: '班主任 [[0]] 地勸導他不要沉迷打機，希望他能珍惜寶貴的學習光陰。', a: '苦口婆心', exp: '苦口婆心：誠懇耐心地反覆勸導別人。' },
        { q: '踢完兩小時足球後，哥哥餓得肚子咕咕叫，回到家端起飯碗便 [[0]] 地吃起來。', a: '狼吞虎嚥', exp: '狼吞虎嚥：形容吃東西又猛又急的樣子。' },
        { q: '課室裏正進行自修，那幾個同學卻在角落 [[0]]，嚴重影響大家溫習。', a: '高談闊論', exp: '高談闊論：大聲地、滔滔不絕地暢談或議論。' },
        { q: '久別重逢的老同學們圍坐在茶餐廳裏 [[0]]，回味當年的校園趣事。', a: '談笑風生', exp: '談笑風生：形容談話風趣活潑、氣氛輕鬆愉快。' }
      ]
    },
    {
      id: 'fabao6',
      label: '法寶6 事情記憶棒（第57–64頁）',
      defaultChecked: false,
      items: [
        { q: '出發參加宿營前，媽媽 [[0]] 我要小心保管八達通，晚上記得蓋好被子。', a: '千叮萬囑', exp: '千叮萬囑：再三反覆地叮嚀囑咐。' },
        { q: '這場校內友誼賽只是讓剛入隊的新手 [[0]]，真正考驗在下個月的學界大賽。', a: '牛刀小試', exp: '牛刀小試：比喻有大本領的人先在小事上稍微施展一下才能。' },
        { q: '成功要靠主動爭取和努力付出，如果只會 [[0]] 坐等機會降臨，只會一事無成。', a: '守株待兔', exp: '守株待兔：比喻妄想不勞而獲，或死守狹隘經驗不知變通。' },
        { q: '學習要循序漸進，如果為了追求速成而 [[0]]，反而會打擊孩子的學習興趣。', a: '揠苗助長', exp: '揠苗助長：比喻違反事物發展規律，急於求成反而弄壞事情。' },
        { q: '警方在部署拘捕行動時高度保密，以免提前走漏風聲而 [[0]]。', a: '打草驚蛇', exp: '打草驚蛇：比喻行動不謹慎，驚動了對方使其有所防備。' },
        { q: '評論事情前必須了解全局，切忌只看到片面現象就 [[0]]，妄下結論。', a: '盲人摸象', exp: '盲人摸象：比喻看問題以偏概全，只了解局部而不知全貌。' },
        { q: '即使現在處於和平安穩的時期，我們也應 [[0]]，時刻為未來的挑戰做好準備。', a: '居安思危', exp: '居安思危：處在平安環境中仍考慮可能出現的危險，事先防備。' },
        { q: '遇到挫折時應先反省自己的不足，一味 [[0]] 是無法解決任何問題的。', a: '怨天尤人', exp: '怨天尤人：埋怨上天、責怪別人，不從自身找原因。' },
        { q: '寫科普報告必須引用可靠數據，切忌沒有查證便 [[0]]，胡亂編造事實。', a: '信口開河', exp: '信口開河：隨口亂說，不負責任或沒有根據。' },
        { q: '科研團隊在實驗室裏 [[0]] 了整整五年，終於成功研製出可降解環保材料。', a: '埋頭苦幹', exp: '埋頭苦幹：專心致志、刻苦努力地工作。' },
        { q: '為了備戰全港朗誦比賽，她每天清晨六時便 [[0]]，對着鏡子反覆練習發音。', a: '聞雞起舞', exp: '聞雞起舞：比喻有志之士及時奮發、刻苦勤勉。' },
        { q: '濃煙滾滾的火場裏，消防員 [[0]] 地衝進單位，成功救出受困的長者。', a: '奮不顧身', exp: '奮不顧身：奮勇直前，不顧及個人安危。' },
        { q: '面對即將登陸的超強颱風，各區救援隊早已 [[0]]，隨時出動協助市民。', a: '嚴陣以待', exp: '嚴陣以待：擺好嚴整的陣勢，做好充分準備迎接挑戰。' }
      ]
    },
    {
      id: 'fabao7',
      label: '法寶7 情況翻譯機（第67–74頁）',
      defaultChecked: false,
      items: [
        { q: '經過一晚充足睡眠後，同學們在運動會操場上個個 [[0]]，精神抖擻。', a: '生龍活虎', exp: '生龍活虎：形容活潑生動、充滿生氣與活力。' },
        { q: '魔術師雙手一揮便讓整隻白鴿憑空消失，台下的觀眾全都看得 [[0]]。', a: '目瞪口呆', exp: '目瞪口呆：形容因驚訝或嚇呆而瞪着眼睛說不出話。' },
        { q: '做實驗觀察顯微鏡下的細胞時，大家必須 [[0]]，仔細記錄每一個細節。', a: '全神貫注', exp: '全神貫注：全部精神高度集中在一件事上。' },
        { q: '這套偵探小說情節扣人心弦，妹妹捧着書本讀得 [[0]]，連吃飯都差點忘了。', a: '津津有味', exp: '津津有味：形容吃東西很有味道，或看書聽故事極有興趣。' },
        { q: '他才學會幾招棋藝便看不起其他棋友，如此 [[0]]，很快就在比賽中吞下敗仗。', a: '妄自尊大', exp: '妄自尊大：狂妄地自以為很了不起，看輕別人。' },
        { q: '足球隊在補時階段被對手反超落敗，隊員們都 [[0]] 地走下球場。', a: '垂頭喪氣', exp: '垂頭喪氣：低着頭、情緒低落，形容失望沮喪的樣子。' },
        { q: '看見有人公然欺凌弱小的同學，正義感十足的班長頓時 [[0]]，上前制止。', a: '怒髮衝冠', exp: '怒髮衝冠：憤怒得頭髮直豎起來頂起帽子，形容極度憤怒。' },
        { q: '我們應多閱讀、多探索世界，才不會像 [[0]] 一樣見識淺薄、自滿自大。', a: '井底之蛙', exp: '井底之蛙：比喻見識短淺、眼界狹窄的人。' },
        { q: '原本因為跌倒而哭鼻子的小弟弟，接過姐姐遞來的貼紙後立刻 [[0]]。', a: '破涕為笑', exp: '破涕為笑：一下子停止哭泣，露出笑容，轉悲為喜。' },
        { q: '即使演講途中麥克風突然失靈，司儀依然 [[0]] 地改用宏亮聲音繼續主持。', a: '從容不迫', exp: '從容不迫：態度鎮定自若、不慌不忙。' },
        { q: '保安員發現一名男子在單車停泊處 [[0]] 地四處張望，便立刻上前查問。', a: '鬼鬼祟祟', exp: '鬼鬼祟祟：形容舉動偷偷摸摸、躲躲閃閃、不正大光明。' },
        { q: '得知自己創作的水彩畫入選全港兒童畫展，小晴頓時 [[0]]，笑逐顏開。', a: '喜上眉梢', exp: '喜上眉梢：喜悅之情流露在眉眼之間，形容非常高興。' },
        { q: '上課時老師正在嚴肅講解安全守則，他卻在座位上 [[0]]，態度非常不認真。', a: '嬉皮笑臉', exp: '嬉皮笑臉：形容輕浮、不嚴肅、愛開玩笑的神態。' }
      ]
    },
    {
      id: 'fabao8',
      label: '法寶8 個性計分板（第77–84頁）',
      defaultChecked: false,
      items: [
        { q: '好朋友之間應互相包容體諒，如果凡事都 [[0]]，友誼便很難長久。', a: '斤斤計較', exp: '斤斤計較：對微小的得失過分計較。' },
        { q: '新上任的校長為人 [[0]]，每天早上都會在校門微笑着跟每位同學打招呼。', a: '平易近人', exp: '平易近人：態度謙和親切，容易讓人親近。' },
        { q: '做專題研習要多聽取不同意見，千萬不可 [[0]]，總覺得只有自己是對的。', a: '自以為是', exp: '自以為是：總以為自己完全正確，不肯接受別人意見。' },
        { q: '他每次只顧自己利益，從不願意與同學分享公用文具，實在太 [[0]] 了。', a: '自私自利', exp: '自私自利：只顧自己的私利，不顧及他人。' },
        { q: '包拯辦案公正無私、做人 [[0]]，深受百姓敬重。', a: '光明磊落', exp: '光明磊落：心地坦白正直，言行正大光明。' },
        { q: '鄰居陳婆婆總是 [[0]]，經常把自家種的小盆栽送給我們欣賞。', a: '和藹可親', exp: '和藹可親：性情溫和善良，讓人樂於親近。' },
        { q: '在辯論比賽中應大膽表達論點，如果 [[0]]、猶豫不決，便會錯失反駁良機。', a: '畏首畏尾', exp: '畏首畏尾：前怕狼後怕虎，形容膽小怕事、顧慮重重。' },
        { q: '寓言故事裏的國王擁有滿屋黃金卻依然 [[0]]，最後反因貪心失去最珍貴的東西。', a: '貪得無厭', exp: '貪得無厭：貪心沒有止境，永遠不知滿足。' },
        { q: '殘疾運動員憑着 [[0]] 的毅力克服重重障礙，終於在國際賽場奪得金牌。', a: '堅韌不拔', exp: '堅韌不拔：意志堅定頑強，毫不動搖。' },
        { q: '無論做學問還是做人，都應該 [[0]] 一步一腳印，切忌好高騖遠。', a: '腳踏實地', exp: '腳踏實地：做事踏實認真，切實肯幹。' },
        { q: '信任是團隊合作的基石，如果隊員之間總是 [[0]]，便無法齊心完成任務。', a: '疑神疑鬼', exp: '疑神疑鬼：毫無根據地胡亂猜疑。' },
        { q: '古人匡衡家境貧寒卻仍 [[0]] 刻苦讀書，這種好學精神值得我們敬佩。', a: '鑿壁偷光', exp: '鑿壁偷光：形容家貧仍刻苦勤奮讀書的精神。' }
      ]
    }
  ];
  window.YUESI_100_IDIOMS = YUESI_100_IDIOMS;

  // ---------------------------------------------------------------------------
  // 1. P3 中文科：三上課本課次（第1–16課真實習作詞語校準，清理舊錯配詞語）
  //    註：「識字加油站（單元1–5，共58詞）」會作為模式 A 第一個核心區塊直接對接 P3_CHI_VOCAB_BANK
  // ---------------------------------------------------------------------------
  const P3_CHI_TEXTBOOK_LESSONS = [
    {
      id: 'L01', unit: 1, label: '第1課《小敏的手錶》', defaultChecked: false,
      items: [
        { q: '下課鐘聲一響，同學們便 [[0]] 似的湧向小賣部。', a: '一窩蜂', exp: '一窩蜂：形容許多人一齊湧上去。' },
        { q: '找不到心愛的手錶，小敏在座位旁急得非常 [[0]]。', a: '焦急', exp: '焦急：非常着急不安。' },
        { q: '看到小敏難過地流淚，好朋友立刻上前輕聲 [[0]] 她。', a: '安慰', exp: '安慰：開解別人使心情平靜。' },
        { q: '不小心弄丟了爺爺送的手錶，她心裏感到十分 [[0]]。', a: '難過', exp: '難過：傷心、不快樂。' },
        { q: '失物尋回後，小敏頓時 [[0]]，臉上露出燦爛的笑容。', a: '喜上眉梢', exp: '喜上眉梢：形容非常高興。' }
      ]
    },
    {
      id: 'L02', unit: 1, label: '第2課《做好事》', defaultChecked: false,
      items: [
        { q: '幫助有需要的街坊後，我心裏感到一股暖流，無比 [[0]]。', a: '溫暖', exp: '溫暖：和暖、令人感到溫馨。' },
        { q: '做完好事走在回家的路上，我心情感到 [[0]] 極了。', a: '暢快', exp: '暢快：舒暢痛快。' },
        { q: '同學們 [[0]] 地分享自己在週末幫助長輩的趣事。', a: '興高采烈', exp: '興高采烈：形容興致高昂、情緒熱烈。' },
        { q: '比賽落敗後，他整個人變得 [[0]]，提不起勁。', a: '垂頭喪氣', exp: '垂頭喪氣：形容失意沮喪的樣子。' },
        { q: '做錯事後他低下頭站在一旁 [[0]]，不敢抬眼看人。', a: '默不作聲', exp: '默不作聲：沉默不說話。' }
      ]
    },
    {
      id: 'L03', unit: 2, label: '第3課《爸爸和我》', defaultChecked: false,
      items: [
        { q: '週末全家一起到郊野公園野餐，草地上充滿了 [[0]] 的笑聲。', a: '歡樂', exp: '歡樂：開心快樂。' },
        { q: '爸爸雖然平日工作十分 [[0]]，但仍會抽時間陪我溫習。', a: '忙碌', exp: '忙碌：事情多、不得空閒。' },
        { q: '妹妹非常 [[0]]，懂得主動幫媽媽收拾碗筷。', a: '懂事', exp: '懂事：明白事理、聽話體貼。' },
        { q: '考完試後，我和爸爸到球場 [[0]] 地打了一場羽毛球。', a: '痛快', exp: '痛快：盡情、爽快。' },
        { q: '只要有 [[0]] 時間，爸爸就會帶我去圖書館看科普書。', a: '空閒', exp: '空閒：有空的時間、清閒。' }
      ]
    },
    {
      id: 'L04', unit: 2, label: '第4課《媽媽的手》', defaultChecked: false,
      items: [
        { q: '我生病發燒時，媽媽溫柔地 [[0]] 着我的額頭。', a: '撫摩', exp: '撫摩：輕輕按着並來回移動。' },
        { q: '我們應努力學習、孝順父母，以 [[0]] 他們的養育之恩。', a: '報答', exp: '報答：回報恩情。' },
        { q: '這雙天天為家人操勞的手雖然變得 [[0]]，卻依然溫暖。', a: '粗糙', exp: '粗糙：不細滑、不平滑。' },
        { q: '鄰居阿姨總是面帶笑容，待人十分 [[0]]。', a: '親切', exp: '親切：熱情友善、令人感到親近。' },
        { q: '只要平日 [[0]] 讀書，考試自然能考出理想成績。', a: '用功', exp: '用功：勤奮努力學習。' }
      ]
    },
    {
      id: 'L05', unit: 3, label: '第5課《校園的早晨》', defaultChecked: false,
      items: [
        { q: '清晨的陽光灑在操場上，花圃裏的杜鵑花開得格外 [[0]]。', a: '鮮艷', exp: '鮮艷：色彩鮮明美麗。' },
        { q: '同學們排着 [[0]] 的隊伍走進禮堂參加早會。', a: '整齊', exp: '整齊：有秩序、不凌亂。' },
        { q: '早上的校園空氣 [[0]]，令人精神為之一振。', a: '清新', exp: '清新：清爽新鮮。' },
        { q: '朗誦隊員在操場邊精神飽滿地 [[0]] 新學的詩歌。', a: '朗讀', exp: '朗讀：清晰響亮地讀出文章。' }
      ]
    },
    {
      id: 'L06', unit: 3, label: '第6課《圖書館奇遇》', defaultChecked: false,
      items: [
        { q: '在圖書館裏看書要保持安靜，不可高聲 [[0]]。', a: '喧嘩', exp: '喧嘩：聲音大而雜亂。' },
        { q: '兒童圖書閣裏的繪本太有趣了，令我 [[0]] 忘返。', a: '流連', exp: '流連：留戀不捨得離去。' },
        { q: '管理員把歸還的圖書按編號 [[0]] 地放回書架上。', a: '井井有條', exp: '井井有條：形容非常有條理、整齊不亂。' },
        { q: '他正 [[0]] 地翻閱百科全書，尋找恐龍滅絕的資料。', a: '專心', exp: '專心：集中注意力。' }
      ]
    },
    {
      id: 'L07', unit: 4, label: '第7課《大榕樹》', defaultChecked: false,
      items: [
        { q: '大榕樹的葉子一片 [[0]]，在陽光下閃閃發亮。', a: '翠綠', exp: '翠綠：像翡翠一樣鮮明的綠色。' },
        { q: '盛夏正午的陽光非常 [[0]]，我們都在大樹下乘涼。', a: '猛烈', exp: '猛烈：強烈、勢頭大。' },
        { q: '一陣大風吹過，樹上的枝條和氣根隨風輕輕 [[0]]。', a: '搖擺', exp: '搖擺：左右晃動。' },
        { q: '大榕樹像一把巨傘，為樹下休息的途人 [[0]] 烈日。', a: '遮擋', exp: '遮擋：擋住陽光、風雨或視線。' },
        { q: '我們爬上小山坡，向遠方 [[0]] 翠綠的山谷和村莊。', a: '眺望', exp: '眺望：從高處向遠處看。' }
      ]
    },
    {
      id: 'L08', unit: 4, label: '第8課《鳥聲》', defaultChecked: false,
      items: [
        { q: '春天的陽光曬在身上，讓人覺得非常 [[0]] 舒適。', a: '暖和', exp: '暖和：溫暖柔和。' },
        { q: '公園山坡上長滿了 [[0]] 的樹林，成了小鳥築巢的好地方。', a: '濃密', exp: '濃密：稠密、不稀疏。' },
        { q: '清晨推開窗戶，耳邊立刻傳來小鳥 [[0]] 動聽的鳴叫聲。', a: '清脆', exp: '清脆：聲音清晰響亮悅耳。' },
        { q: '果園裏的橘子成熟了，掛滿枝頭，看起來 [[0]] 的十分誘人。', a: '黃澄澄', exp: '黃澄澄：形容金黃鮮明的樣子。' },
        { q: '樹林裏的鳥鳴聲 [[0]]、此起彼落，像一場大自然音樂會。', a: '高高低低', exp: '高高低低：形容聲音有高有低，起伏錯落。' }
      ]
    },
    {
      id: 'L09', unit: 5, label: '第9課《海邊的貝殼》', defaultChecked: false,
      items: [
        { q: '這場海洋生態講座內容十分 [[0]]，同學們聽得津津有味。', a: '精彩', exp: '精彩：出色、美妙動人。' },
        { q: '星期六早上八點，我們在碼頭集合準時 [[0]] 往離島去。', a: '出發', exp: '出發：動身起程。' },
        { q: '聽到救生員吹響哨子，泳客們 [[0]] 游回淺水區。', a: '立即', exp: '立即：馬上、立刻。' },
        { q: '退潮後的沙灘上可以找到 [[0]]、形狀奇特的貝殼。', a: '各式各樣', exp: '各式各樣：種類繁多、式樣不同。' },
        { q: '我撿到一枚像橙紅色扇子的貝殼，興奮地 [[0]] 爸爸。', a: '告訴', exp: '告訴：把消息說給別人知道。' }
      ]
    },
    {
      id: 'L10', unit: 5, label: '第10課《奇妙的海底》', defaultChecked: false,
      items: [
        { q: '海底珊瑚礁區魚群穿梭，到處充滿蓬勃的 [[0]]。', a: '生氣', exp: '生氣：生命力、活力（或指發怒）。' },
        { q: '下星期五，老師會帶我們到海洋館 [[0]] 熱帶魚和珊瑚。', a: '參觀', exp: '參觀：實地觀看、遊覽學習。' },
        { q: '燈光照射下，水族館裏的珊瑚礁和熱帶魚顯得 [[0]]。', a: '七彩繽紛', exp: '七彩繽紛：形容色彩繁多而艷麗。' },
        { q: '雖然隔了兩年再來水族館，那條大海龜 [[0]] 住在同一個大魚池裏。', a: '依舊', exp: '依舊：跟從前一樣、沒有改變。' },
        { q: '水母在清澈的海水中 [[0]] 地漂浮，姿態優雅自在。', a: '悠閒', exp: '悠閒：從容自在、清閒安逸。' }
      ]
    },
    {
      id: 'L11', unit: 6, label: '第11課《香港科學館》', defaultChecked: false,
      items: [
        { q: '能量穿梭機啟動時滾球沿軌道飛馳，設計十分 [[0]]。', a: '巧妙', exp: '巧妙：靈巧高明。' },
        { q: '透過親手操作展品，我們明白了不少日常生活的科學 [[0]]。', a: '原理', exp: '原理：具有普遍意義的基本規律。' },
        { q: '館內設有許多互動 [[0]]，讓小朋友邊玩邊學物理知識。', a: '裝置', exp: '裝置：機器或設備組成的器具。' },
        { q: '看到恐龍化石骨架展品，同學們都發出 [[0]] 的讚嘆聲。', a: '驚奇', exp: '驚奇：感到驚訝奇特。' }
      ]
    },
    {
      id: 'L12', unit: 6, label: '第12課《八達通真方便》', defaultChecked: false,
      items: [
        { q: '乘搭港鐵和巴士只要輕拍八達通，不用找贖零錢，十分 [[0]]。', a: '方便', exp: '方便：便利、不費事。' },
        { q: '用電子支付結帳既快捷又 [[0]]，大大縮短了排隊等候的時間。', a: '省事', exp: '省事：減少手續和麻煩。' },
        { q: '現在很多自動售賣機都 [[0]] 了感應式讀卡器。', a: '安裝', exp: '安裝：把設備固定在指定位置。' },
        { q: '出門前我會先檢查八達通 [[0]]，確保夠錢搭車。', a: '餘額', exp: '餘額：剩餘的金額。' }
      ]
    },
    {
      id: 'L13', unit: 7, label: '第13課《門鈴和梯子》', defaultChecked: false,
      items: [
        { q: '這點小事我自己處理就好，不用 [[0]] 鄰居特地跑一趟。', a: '麻煩', exp: '麻煩：費事、煩瑣或打擾別人。' },
        { q: '雖然外婆住在 [[0]] 的城市，但我們常通電話問候她。', a: '遙遠', exp: '遙遠：距離很遠。' },
        { q: '從我家門口到學校的 [[0]] 很近，走路只要八分鐘。', a: '距離', exp: '距離：兩點之間的長度間隔。' },
        { q: '我走到車站時校車 [[0]] 抵達，一分鐘也沒耽誤。', a: '剛好', exp: '剛好：正好、恰巧。' },
        { q: '被拆穿了前後矛盾的藉口，他羞愧得 [[0]]。', a: '無話可說', exp: '無話可說：理虧或無從反駁，說不出話。' }
      ]
    },
    {
      id: 'L14', unit: 7, label: '第14課《截竿進城》', defaultChecked: false,
      items: [
        { q: '遇到難題時應該冷靜 [[0]]，切勿盲目聽信別人胡亂動手。', a: '考慮', exp: '考慮：仔細思考衡量。' },
        { q: '扛着長竹竿在烈日下走了一整天，他累得 [[0]]。', a: '汗流浹背', exp: '汗流浹背：汗水流得濕透背脊。' },
        { q: '想不到把長竹竿送進城門的辦法，他站在城門外十分 [[0]]。', a: '苦惱', exp: '苦惱：痛苦煩惱。' },
        { q: '這座古城街道熱鬧、商舖林立，景象非常 [[0]]。', a: '繁榮', exp: '繁榮：興旺發達。' },
        { q: '面對不懂的新方法，我們應勇於 [[0]]，才能從實踐中學到經驗。', a: '嘗試', exp: '嘗試：試一試做某件事。' }
      ]
    },
    {
      id: 'L15', unit: 8, label: '第15課《星夜下的帳篷》', defaultChecked: false,
      items: [
        { q: '郊野露營的夜晚，漆黑的天空 [[0]] 了閃閃發光的繁星。', a: '佈滿', exp: '佈滿：到處分佈滿了。' },
        { q: '深夜的山谷四周萬籟俱寂，顯得格外 [[0]]。', a: '寂靜', exp: '寂靜：非常安靜、沒有聲音。' },
        { q: '雖然過了好幾年，我 [[0]] 記得那天晚上和家人數星星的畫面。', a: '仍然', exp: '仍然：依舊、還是。' },
        { q: '帳篷外微風輕拂，遠處營火的光芒 [[0]] 暗了下來。', a: '逐漸', exp: '逐漸：漸漸、一步步地。' }
      ]
    },
    {
      id: 'L16', unit: 8, label: '第16課《大海的幻想》', defaultChecked: false,
      items: [
        { q: '望着一望無際的蔚藍大海，我忍不住 [[0]] 自己變成一條小魚。', a: '幻想', exp: '幻想：富於想像力地構想美好情景。' },
        { q: '海鷗張開雪白的翅膀，在海面上空 [[0]] 地飛翔。', a: '自由自在', exp: '自由自在：不受拘束、安閒舒暢。' },
        { q: '這場夏日海洋嘉年華活動 [[0]]，大人小孩都玩得不亦樂乎。', a: '多姿多采', exp: '多姿多采：豐富多彩、形式多樣。' },
        { q: '我們 [[0]] 海岸線慢慢散步，聆聽海浪拍打礁石的聲音。', a: '沿着', exp: '沿着：順着路線或邊緣走。' }
      ]
    }
  ];

  // ---------------------------------------------------------------------------
  // P3 中文科：作業語文知識（按難度分層：standard / advanced / olympiad）
  // ---------------------------------------------------------------------------
  const P3_CHI_WORKBOOK = [
    {
      id: 'radical', label: '部首辨識與組字', defaultChecked: true, marks: 2,
      items: [
        { diff: 'standard', type: 'mc', prompt: '下列哪一個字的部首與「水」有關？', options: { A: '晴', B: '泳', C: '烘', D: '林' }, ans: 'B', explain: '「泳」為「氵」（三點水）部，與水有關。' },
        { diff: 'standard', type: 'mc', prompt: '「囑咐」兩個字的共同部首是甚麼？', options: { A: '亻部', B: '扌部', C: '口部', D: '言部' }, ans: 'C', explain: '「囑」與「咐」均為「口」部，與說話叮嚀有關。' },
        { diff: 'advanced', type: 'single', clozeHandwrite: true, prompt: '把「青」字加上「氵」部可組成「清」字；加上「日」部則可組成表示好天氣的「[[0]]」字。', ans: '晴', explain: '「日」＋「青」＝「晴」（晴朗）。' },
        { diff: 'advanced', type: 'single', clozeHandwrite: true, prompt: '「海、河、湖、波」四個字的共同部首是「[[0]]」（寫出偏旁即可）。', ans: '氵', acceptAlts: ['水', '水部', '三點水'], explain: '四字均為三點水（氵／水部）。' },
        { diff: 'olympiad', type: 'mc', prompt: '【尖子形聲字辨析】「清、晴、睛、請、情」五字均以「青」為聲旁，以下哪一句的同音形近字<strong>全部</strong>運用正確？', options: { A: '今天天氣晴朗，我請朋友到清澈的湖邊散步，心情十分愉快。', B: '今天天氣清朗，我情朋友到晴澈的湖邊散步，心請十分愉快。', C: '今天天氣睛朗，我請朋友到清澈的湖邊散步，心情十分愉快。', D: '今天天氣晴朗，我睛朋友到清澈的湖邊散步，心情十分愉快。' }, ans: 'A', explain: '晴朗（日部）、請朋友（言部）、清澈（氵部）、心情（忄部），只有 A 完全正確。' }
      ]
    },
    {
      id: 'synonym_adv', label: '高階近義詞與語境辨析', defaultChecked: true, marks: 3,
      items: [
        { diff: 'standard', type: 'mc', prompt: '「清晨的鳥鳴聲十分 ________，令人聽了心曠神怡。」橫線上應填哪個詞語？', options: { A: '清脆', B: '喧嘩', C: '猛烈', D: '粗糙' }, ans: 'A', explain: '「清脆」形容聲音清晰悅耳，最適合描寫鳥鳴聲。' },
        { diff: 'advanced', type: 'mc', prompt: '【近義詞辨析】「參觀」與「觀察」意思相近，以下哪一句應選用「觀察」而非「參觀」？', options: { A: '下星期我們全班會去香港歷史博物館 ________。', B: '科學課上，我們用放大鏡仔細 ________ 葉片的脈絡。', C: '外國遊客專程前來 ________ 著名的太空館展覽。', D: '爸爸帶我到大學校園 ________ 建築物。' }, ans: 'B', explain: '「參觀」指實地遊覽觀看場所設施；「觀察」指細心察看事物特徵與變化，故 B 必須用「觀察」。' },
        { diff: 'olympiad', type: 'mc', prompt: '【尖子近義辨析】比較「依舊」、「仍然」與「居然」的語氣差異，以下哪一句運用<strong>最恰當</strong>？', options: { A: '過了十年，這棵百年大榕樹居然翠綠茂盛，跟從前一模一樣。', B: '他平日從不練習長跑，今天竟然／居然打破了校內紀錄，令全場大吃一驚！', C: '外面下着傾盆大雨，他依舊忘記帶雨傘了。', D: '這道題目很簡單，妹妹仍然第一次就做對了。' }, ans: 'B', explain: '「居然」表示出乎意料之外；「依舊」強調跟從前一樣沒有改變；B 句語氣最精準。' },
        { diff: 'olympiad', type: 'multi', clozeHandwrite: true, prompt: '【尖子雙空語境辨析】請在橫線上填入一組意思相反的四字詞語：知道自己獲得作文比賽冠軍後，哥哥 [[0]]；反觀因為粗心而落敗的對手，卻只能 [[1]] 地離開禮堂。', ans: ['興高采烈', '垂頭喪氣'], explain: '前句寫喜悅（興高采烈／喜上眉梢），後句寫沮喪（垂頭喪氣），形成鮮明情緒對比。' }
      ]
    },
    {
      id: 'rhetoric_p3', label: '修辭手法辨析（明喻／暗喻・擬人・誇張・排比・反問・設問）', defaultChecked: true, marks: 3,
      items: [
        { diff: 'standard', type: 'mc', rhetoricTags: ['明喻／暗喻'], prompt: '「彎彎的月亮像一艘金色的小船，靜靜地浮在夜空中。」這句運用了哪種修辭手法？', options: { A: '明喻／暗喻', B: '擬人', C: '反問', D: '設問' }, ans: 'A', explain: '句中把「彎彎的月亮」比作「金色的小船」，用喻詞「像」連接，屬於明喻（比喻）。' },
        { diff: 'advanced', type: 'mc', rhetoricTags: ['明喻／暗喻'], prompt: '「大樹是小鳥溫暖的家，為牠們遮風擋雨。」這句運用了哪種修辭手法？', options: { A: '誇張', B: '暗喻（比喻）', C: '排比', D: '設問' }, ans: 'B', explain: '句中用「是」直接把「大樹」比作「溫暖的家」，屬於暗喻。' },
        { diff: 'standard', type: 'mc', rhetoricTags: ['擬人'], prompt: '「春風輕輕吹過，河畔的柳條跳起優美的舞蹈，花兒也露出了燦爛的笑臉。」這句運用了哪種修辭手法？', options: { A: '誇張', B: '設問', C: '擬人', D: '反問' }, ans: 'C', explain: '賦予柳條「跳舞」、花兒「露出笑臉」等人的動作和神態，屬於擬人。' },
        { diff: 'advanced', type: 'mc', rhetoricTags: ['誇張'], prompt: '「教室裏安靜極了，連一根針掉在地上的聲音都能聽得一清二楚。」這句運用了哪種修辭手法？', options: { A: '誇張', B: '明喻', C: '設問', D: '排比' }, ans: 'A', explain: '刻意誇大教室安靜的程度（連針掉地也聽得清），屬於誇張。' },
        { diff: 'standard', type: 'mc', rhetoricTags: ['排比'], prompt: '「花園裏的花兒真多，有紅的，有黃的，有紫的，令人目不暇給。」這句運用了哪種修辭手法？', options: { A: '反問', B: '排比', C: '誇張', D: '設問' }, ans: 'B', explain: '三個結構相同的短語「有紅的，有黃的，有紫的」並列，屬於排比。' },
        { diff: 'advanced', type: 'mc', rhetoricTags: ['反問'], prompt: '「同學之間互相幫助，難道不是一件非常快樂的事嗎？」這句運用了哪種修辭手法？', options: { A: '設問', B: '擬人', C: '反問', D: '誇張' }, ans: 'C', explain: '只問不答，用疑問語氣加強「互相幫助很快樂」的肯定意思，屬於反問。' },
        { diff: 'advanced', type: 'mc', rhetoricTags: ['設問'], prompt: '「是誰每天清晨在馬路上辛勤打掃，保持街道清潔？原來是默默付出的清潔工人。」這句運用了哪種修辭手法？', options: { A: '反問', B: '設問', C: '排比', D: '明喻' }, ans: 'B', explain: '先提出問題再緊接着自己回答「原來是……」，屬於設問（自問自答）。' },
        { diff: 'olympiad', type: 'mc', rhetoricTags: ['明喻／暗喻'], prompt: '【尖子比喻辨析】下列哪一句<strong>沒有</strong>運用「明喻／暗喻」修辭？', options: { A: '雪白的雲朵像鬆軟的棉花糖。', B: '書籍是人類進步的階梯。', C: '弟弟的眉眼長得很像媽媽。', D: '平靜的湖面像一面大鏡子。' }, ans: 'C', explain: '比喻必須比較兩種不同類別的事物；「弟弟像媽媽」是同類外貌相似，不屬比喻。' }
      ]
    },
    {
      id: 'rhetorical', label: '反問句改寫', defaultChecked: true, marks: 3,
      items: [
        { diff: 'standard', type: 'single', wideInput: true, rhetoricTags: ['反問'], prompt: '請將以下陳述句改寫成【反問句】（意思不變）：<br>「我們應該愛護公物，保持校園清潔。」', ans: '難道我們不應該愛護公物，保持校園清潔嗎？', explain: '反問句改寫要領：加上「難道……不……嗎？」或「怎能不……呢？」，並把句號改為問號。' },
        { diff: 'advanced', type: 'single', wideInput: true, rhetoricTags: ['反問'], prompt: '請將以下反問句改寫成【陳述句】（意思不變）：<br>「這麼美麗的維多利亞港夜景，怎能不令人讚嘆呢？」', ans: '這麼美麗的維多利亞港夜景，真令人讚嘆。', explain: '去掉反問詞「怎能不……呢？」並改為肯定陳述句與句號。' },
        { diff: 'advanced', type: 'single', wideInput: true, rhetoricTags: ['反問'], prompt: '請將以下陳述句改寫成【反問句】（意思不變）：<br>「浪費食物是非常可惜的行為。」', ans: '難道浪費食物不是非常可惜的行為嗎？', explain: '用否定反問「難道……不是……嗎？」加強肯定語氣。' },
        { diff: 'olympiad', type: 'mc', rhetoricTags: ['反問'], prompt: '【尖子語氣辨析】把「誰說小學生不能為環保出一分力呢？」改寫成意思完全相同的陳述句，以下哪一項最準確？', options: { A: '小學生不能為環保出一分力。', B: '小學生也能為環保出一分力。', C: '沒有人說小學生可以做環保。', D: '小學生一定要做環保工作。' }, ans: 'B', explain: '「誰說……不能……呢？」雙重否定反問，表達肯定意思：「小學生也能為環保出一分力。」' }
      ]
    },
    {
      id: 'conjunction', label: '關聯詞重組與續寫', defaultChecked: true, marks: 3,
      items: [
        { diff: 'standard', type: 'mc', prompt: '選出最適合的關聯詞填在橫線上：「這隻小狗個子很小，________ 跑起來速度非常快。」', options: { A: '卻', B: '或是', C: '不但', D: '因為' }, ans: 'A', explain: '前後句為轉折關係（個子小 vs 跑得快），應用「卻」。' },
        { diff: 'standard', type: 'mc', prompt: '選出最適合的關聯詞：「週末放假時，我們 ________ 去郊野公園遠足，________ 去中央圖書館看書吧。」', options: { A: '雖然……但是……', B: '不但……還……', C: '或是……或是……', D: '因為……所以……' }, ans: 'C', explain: '「或是……或是……」表示二選一的選擇關係。' },
        { diff: 'advanced', type: 'single', wideInput: true, prompt: '運用關聯詞「不但……還……」把兩句合併成一句：<br>「妹妹喜歡畫畫。妹妹喜歡彈鋼琴。」', ans: '妹妹不但喜歡畫畫，還喜歡彈鋼琴。', explain: '「不但……還……」表示遞進關係，連接同一主語的兩項愛好。' },
        { diff: 'olympiad', type: 'mc', prompt: '【尖子複句辨析】以下哪一句的關聯詞運用出現<strong>邏輯錯誤</strong>？', options: { A: '即使明天下起大雨，我們也會按計劃進行室內實驗。', B: '因為他每天堅持閱讀，所以寫作能力大大提升。', C: '雖然這道數學題非常困難，而且我最終還是解開了。', D: '只要我們齊心協力，就能克服眼前的難關。' }, ans: 'C', explain: '「雖然」屬轉折關係，必須配「但是／卻」，不能配表遞進的「而且」。' }
      ]
    },
    {
      id: 'punctuation', label: '標點符號（引號／省略號）', defaultChecked: false, marks: 2,
      items: [
        { diff: 'standard', type: 'single', clozeHandwrite: true, prompt: '填寫正確的標點符號名稱：表示文中列舉未盡或語氣斷續停頓，佔兩格六點的標點符號叫做「[[0]]」。', ans: '省略號', explain: '省略號（……）共六點、佔兩個字格，用於列舉未盡或說話斷續。' },
        { diff: 'advanced', type: 'mc', prompt: '下列哪一句的「引號」與「省略號」運用完全正確？', options: { A: '媽媽說：「超級市場裏有蘋果、橙、香蕉……應有盡有。」', B: '媽媽說：「超級市場裏有蘋果、橙、香蕉……」。', C: '媽媽說，「超級市場裏有蘋果、橙、香蕉……」', D: '媽媽說：「超級市場裏有蘋果、橙、香蕉……」應有盡有。' }, ans: 'A', explain: '說話提示語後用冒號＋開引號，列舉未盡用省略號「……」，句末句號放在關引號內。' },
        { diff: 'olympiad', type: 'mc', prompt: '【尖子標點辨析】「等一等……我……我忘記帶功課了！」這句中的省略號主要表示甚麼作用？', options: { A: '列舉未盡', B: '說話斷斷續續、緊張急促', C: '引文省略', D: '表示聲音拉長' }, ans: 'B', explain: '角色因為緊張忘帶功課而說話結巴斷續，故此處省略號表示語氣斷續停頓。' }
      ]
    },
    {
      id: 'sentence_order', label: '排句成段（全對才給分）', defaultChecked: true, marks: 3,
      items: [
        { diff: 'standard', type: 'single', catKey: 'sentence_order', prompt: '請排列以下句子成一段通順的文字（填寫英文字母順序，全對才給分）：<br>A. 最後，我們依依不捨地乘校車回校。<br>B. 今天早上，全級同學興高采烈地出發前往濕地公園。<br>C. 午餐後，我們還到觀鳥屋用望遠鏡觀察候鳥。<br>D. 到達後，導賞員先帶我們認識紅樹林裏的招潮蟹。', ans: 'BDCA', explain: '按時間順序：早上出發(B) → 到達後先看招潮蟹(D) → 午餐後觀鳥(C) → 最後回校(A)。' },
        { diff: 'advanced', type: 'single', catKey: 'sentence_order', prompt: '請排列以下句子成一段通順的文字（填寫英文字母順序，全對才給分）：<br>A. 過了幾天，花盆裏終於冒出了一株嫩綠的小芽。<br>B. 我小心翼翼地把綠豆放進濕潤的泥土裏。<br>C. 每天放學後，我都會定時給它澆水和曬太陽。<br>D. 看到它健康成長，我心裏充滿了成功感。', ans: 'BCAD', explain: '播種(B) → 每天照料(C) → 冒出小芽(A) → 感受成功感(D)。' },
        { diff: 'olympiad', type: 'single', catKey: 'sentence_order', prompt: '【尖子五句排序】請排列以下句子成一段通順的文字（填寫英文字母順序，全對才給分）：<br>A. 可是，當他把竹竿橫着拿時，城門還是太窄進不去。<br>B. 最後他聽信旁人愚蠢的建議，把好端端的竹竿鋸成兩段。<br>C. 古時候有一個人扛着一根長竹竿準備進城。<br>D. 他先豎着拿竹竿，卻發現城門不夠高。<br>E. 其實只要把竹竿放平直着拿，便能輕鬆進城了。', ans: 'CDABE', explain: '起因扛竹竿(C) → 先豎拿失敗(D) → 轉折橫拿也失敗(A) → 鋸斷竹竿(B) → 總結正確方法(E)。' }
      ]
    },
    {
      id: 'paragraph_meaning', label: '段義理解', defaultChecked: false, marks: 3,
      items: [
        {
          diff: 'standard', type: 'mc',
          prompt: '閱讀短段並選出最恰當的段義：<br>「仙人掌生長在乾旱炎熱的沙漠裏。為了減少水分蒸發，它的葉子退化成尖銳的刺，粗壯的莖則用來儲存大量水分，因此即使數月不下雨也能頑強生存。」',
          options: { A: '介紹沙漠的天氣十分炎熱。', B: '說明仙人掌如何適應乾旱的沙漠環境。', C: '提醒大家不要觸摸仙人掌的尖刺。', D: '比較仙人掌與其他植物的外形。' },
          ans: 'B',
          explain: '全段圍繞仙人掌的刺與粗莖如何幫助它在沙漠儲存水分、適應乾旱環境。'
        },
        {
          diff: 'advanced', type: 'mc',
          prompt: '閱讀短段並選出最恰當的段義：<br>「每次測驗前，樂樂都會先把錯題本翻看一遍，把容易混淆的字詞再默寫兩次，因此他很少在同樣的地方再犯錯。」',
          options: { A: '說明樂樂透過複習錯題提升學習成效。', B: '說明樂樂每次測驗都考第一名。', C: '指出默寫字詞是一件很辛苦的事。', D: '介紹錯題本的製作步驟。' },
          ans: 'A',
          explain: '重點在於樂樂善用錯題本溫習，避免重犯相同錯誤。'
        },
        {
          diff: 'olympiad', type: 'mc',
          prompt: '【尖子深層寓意】閱讀短段並選出最深層的寓意：<br>「兩顆種子並排埋在泥土裏。第一顆說：『我要扎根、破土，看看陽光和藍天！』第二顆卻害怕蟲咬與風雨，緊緊縮在殼裏。春天過後，第一顆長成了茁壯的幼苗，第二顆卻早已被經過的母雞啄食。」',
          options: { A: '說明母雞喜歡在春天吃掉地裏的種子。', B: '比較兩顆種子的外殼哪一顆比較堅硬。', C: '啟發我們面對成長應勇於嘗試突破，逃避挑戰反而會錯失生機。', D: '介紹春天播種的正確步驟。' },
          ans: 'C',
          explain: '藉兩顆種子的對比，說明勇敢面對挑戰才能成長，畏首畏尾只會錯失機會。'
        }
      ]
    }
  ];

  // ---------------------------------------------------------------------------
  // 2. P3 英文科（Lighthouse Book 5: Unit 1 – Unit 5 + 5 大題型 + 難度分級）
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
        { diff: 'standard', prompt: 'The farmer feeds the hungry ________ (s_ _ _p) on the grass every morning.', ans: 'sheep', explain: 'Unit 1 On the farm: sheep (綿羊，單複數同形).' },
        { diff: 'advanced', prompt: 'We can pick fresh ________ (s_ _ _ _ _ _ _ _ _ _s) at the organic farm.', ans: 'strawberries', explain: 'Unit 1 On the farm: strawberries (士多啤梨).' },
        { diff: 'olympiad', prompt: 'The farmer collects fresh ________ (v_ _ _ _ _ _ _ _s) from the field every sunrise.', ans: 'vegetables', explain: 'Unit 1 On the farm: vegetables (蔬菜).' }
      ],
      u2: [
        { diff: 'standard', prompt: 'Remember to bring a ________ (s_ _ _ _ _ _h) and a bottle of water for the school picnic.', ans: 'sandwich', explain: 'Unit 2 School picnic!: sandwich (三文治).' },
        { diff: 'standard', prompt: 'Let us sit on the ________ (m_t) under the big tree and share our snacks.', ans: 'mat', explain: 'Unit 2 School picnic!: mat (野餐墊).' },
        { diff: 'olympiad', prompt: 'My classmates packed delicious ________ (s_ _ _ _s) and fruit juice in their backpacks.', ans: 'snacks', explain: 'Unit 2 School picnic!: snacks (小食).' }
      ],
      u3: [
        { diff: 'standard', prompt: 'My pet ________ (t_ _ _ _e) walks very slowly and likes eating lettuce.', ans: 'turtle', explain: 'Unit 3 Happy pets!: turtle (烏龜).' },
        { diff: 'advanced', prompt: 'Remember to clean the ________ (c_ _e) for your hamster every week.', ans: 'cage', explain: 'Unit 3 Happy pets!: cage (籠子).' },
        { diff: 'olympiad', prompt: 'If your puppy is sick, you should take it to the ________ (v_t) immediately.', ans: 'vet', explain: 'Unit 3 Happy pets!: vet (獸醫).' }
      ],
      u4: [
        { diff: 'standard', prompt: 'Please put plastic bottles into the ________ (r_ _ _ _ _ _ _g) bin.', ans: 'recycling', explain: 'Unit 4 Earth Day: recycling bin (回收箱).' },
        { diff: 'advanced', prompt: 'Turn off the ________ (l_ _ _ _s) when you leave the classroom to save energy.', ans: 'lights', explain: 'Unit 4 Earth Day: turn off the lights (關燈).' },
        { diff: 'olympiad', prompt: 'We should ________ (r_ _ _ _e) single-use plastic bags to protect marine animals.', ans: 'reduce', explain: 'Unit 4 Earth Day: reduce (減少使用).' }
      ],
      u5: [
        { diff: 'standard', prompt: 'At Mid-Autumn Festival, children carry colourful ________ (l_ _ _ _ _ _s) in the park.', ans: 'lanterns', explain: 'Unit 5 Let\'s celebrate!: lanterns (燈籠).' },
        { diff: 'advanced', prompt: 'We eat delicious ________ (m_ _ _ _ _ _ _s) and watch the bright full moon.', ans: 'mooncakes', explain: 'Unit 5 Let\'s celebrate!: mooncakes (月餅).' },
        { diff: 'olympiad', prompt: 'Families gather together to ________ (c_ _ _ _ _ _ _e) Chinese New Year happily.', ans: 'celebrate', explain: 'Unit 5 Let\'s celebrate!: celebrate (慶祝).' }
      ]
    },
    freq_timetable: [
      { diff: 'standard', prompt: 'Tim feeds his dog on Mon, Tue, Wed, Thu, Fri, Sat and Sun (7/7 days).<br>Tim ________ feeds his dog.', ans: 'always', explain: '7 out of 7 days = always (總是).' },
      { diff: 'standard', prompt: 'Mia does not give chocolate to her dog on any day (0/7 days).<br>Mia ________ gives chocolate to her dog.', ans: 'never', explain: '0 out of 7 days = never (從不).' },
      { diff: 'advanced', prompt: 'Amy walks her puppy on Mon, Tue, Wed, Thu and Sat (5/7 days).<br>Amy ________ walks her puppy.', ans: 'often', explain: '5 out of 7 days = often (經常).' },
      { diff: 'advanced', prompt: 'Leo brushes his cat only on Sunday (1/7 days).<br>Leo ________ brushes his cat.', ans: 'seldom', explain: '1 out of 7 days = seldom (很少).' },
      { diff: 'olympiad', prompt: '[Challenge] Zoe cleans the rabbit cage on Tue, Thu and Sat (3/7 days), while she forgets to lock the door on 0 days.<br>Zoe ________ cleans the rabbit cage.', ans: 'sometimes', explain: '3 out of 7 days = sometimes (有時). Ignore the distractor about locking the door.' }
    ],
    generateFreqDynamic: (count = 5, diff = 'advanced') => {
      const names = ['Tim', 'Amy', 'Leo', 'Mia', 'Zoe', 'Ben', 'Chloe', 'Lucas', 'Emma', 'Ryan'];
      const tasks = [
        { verb: 'feeds', obj: 'the goldfish' },
        { verb: 'walks', obj: 'the puppy' },
        { verb: 'cleans', obj: 'the hamster cage' },
        { verb: 'waters', obj: 'the plants' },
        { verb: 'brushes', obj: 'the cat' },
        { verb: 'packs', obj: 'a reusable bottle' }
      ];
      const freqs = [
        { days: 'Mon, Tue, Wed, Thu, Fri, Sat and Sun (7/7 days)', ans: 'always', exp: '7/7 days = always' },
        { days: 'Mon, Tue, Wed, Thu and Sat (5/7 days)', ans: 'often', exp: '5/7 days = often' },
        { days: 'Tue, Thu and Sat (3/7 days)', ans: 'sometimes', exp: '3/7 days = sometimes' },
        { days: 'only on Sunday (1/7 days)', ans: 'seldom', exp: '1/7 days = seldom' },
        { days: 'on no days at all (0/7 days)', ans: 'never', exp: '0/7 days = never' }
      ];
      return _generateUnique(count, (idx) => {
        const name = names[idx % names.length];
        const task = tasks[(idx + _rand(0, tasks.length - 1)) % tasks.length];
        const f = freqs[idx % freqs.length];
        const distractor = diff === 'olympiad' ? ' (even when it is rainy on 2 days)' : '';
        return {
          prompt: `${name} ${task.verb} ${task.obj} on ${f.days}${distractor}.<br>${name} ________ ${task.verb} ${task.obj}.`,
          ans: f.ans,
          explain: `${f.exp}.`
        };
      });
    },
    num_unit_spell: [
      { diff: 'standard', prompt: 'Spell the number in English: <strong>12 公斤</strong> = ________ kilograms', ans: 'twelve', explain: '12 = twelve.' },
      { diff: 'standard', prompt: 'Spell the number in English: <strong>19 隻兔子</strong> = ________ rabbits', ans: 'nineteen', explain: '19 = nineteen.' },
      { diff: 'advanced', prompt: 'Spell the number in English: <strong>45 厘米</strong> = ________ centimetres', ans: 'forty-five', explain: '45 = forty-five (note: forty without u).' },
      { diff: 'advanced', prompt: 'Spell the number in English: <strong>80 克</strong> = ________ grams', ans: 'eighty', explain: '80 = eighty.' },
      { diff: 'olympiad', prompt: '[Challenge] Spell the number in English: <strong>94 毫米</strong> = ________ millimetres', ans: 'ninety-four', explain: '94 = ninety-four (keep the "e" in ninety!).' }
    ],
    generateNumSpellDynamic: (count = 5) => {
      const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
      const teens = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
      const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
      const toWords = (n) => n < 10 ? ones[n] : (n < 20 ? teens[n - 10] : (n % 10 === 0 ? tens[Math.floor(n / 10)] : `${tens[Math.floor(n / 10)]}-${ones[n % 10]}`));
      const units = [
        { zh: '厘米', en: 'centimetres' },
        { zh: '公斤', en: 'kilograms' },
        { zh: '克', en: 'grams' },
        { zh: '毫米', en: 'millimetres' },
        { zh: '米', en: 'metres' }
      ];
      return _generateUnique(count, (idx) => {
        const n = _rand(11, 98);
        const u = units[idx % units.length];
        const w = toWords(n);
        return {
          prompt: `Spell the number in English: <strong>${n} ${u.zh}</strong> = ________ ${u.en}`,
          ans: w,
          explain: `${n} = ${w}.`
        };
      });
    },
    mixed_tenses: [
      { diff: 'standard', prompt: 'Look! The little rabbits ________ (jump) happily on the grass now.', ans: 'are jumping', explain: 'Key word "Look! / now" -> Present Continuous: are jumping.' },
      { diff: 'standard', prompt: 'Ben usually ________ (visit) his grandpa\'s farm on Sundays.', ans: 'visits', explain: 'Key word "usually / on Sundays" -> Simple Present (3rd person singular): visits.' },
      { diff: 'advanced', prompt: 'Yesterday, our class ________ (have) a wonderful picnic in Tai Po Waterfront Park.', ans: 'had', explain: 'Key word "Yesterday" -> Simple Past: have -> had.' },
      { diff: 'advanced', prompt: 'We ________ (not / throw) rubbish on the ground. We keep Hong Kong clean.', ans: 'do not throw', acceptAlts: ["don't throw"], explain: 'General habit / rule -> Simple Present negative: do not throw / don\'t throw.' },
      { diff: 'olympiad', prompt: '[Challenge] Last Saturday, Sam ________ (go) to the pet shop, but he did not ________ (buy) a hamster because he already has two.', type: 'multi', ans: ['went', 'buy'], promptMulti: 'Last Saturday, Sam [[0]] (go) to the pet shop, but he did not [[1]] (buy) a hamster because he already has two.', explain: 'Simple Past: go -> went; after "did not", use the base form "buy"!' }
    ],
    generateTensesDynamic: (count = 5, diff = 'advanced') => {
      const bank = [
        { prompt: 'Look! The little rabbits ________ (jump) happily on the grass now.', ans: 'are jumping', explain: '"Look! / now" -> Present Continuous: are jumping.' },
        { prompt: 'Ben usually ________ (visit) his grandpa\'s farm on Sundays.', ans: 'visits', explain: '"usually / on Sundays" -> Simple Present: visits.' },
        { prompt: 'Yesterday, our class ________ (have) a wonderful picnic in the park.', ans: 'had', explain: '"Yesterday" -> Simple Past: had.' },
        { prompt: 'Listen! The birds ________ (sing) sweetly in the banyan tree.', ans: 'are singing', explain: '"Listen!" -> Present Continuous: are singing.' },
        { prompt: 'Last Sunday, Lily ________ (go) to the organic farm with her family.', ans: 'went', explain: '"Last Sunday" -> Simple Past: go -> went.' },
        { prompt: 'My sister ________ (brush) her teeth twice every day.', ans: 'brushes', explain: '"every day" -> Simple Present (3rd person singular): brushes.' },
        { prompt: 'We ________ (not / throw) rubbish on the ground.', ans: 'do not throw', acceptAlts: ["don't throw"], explain: 'General rule -> Simple Present negative: do not throw.' },
        { prompt: 'Two days ago, Tom ________ (buy) a cute hamster from the pet shop.', ans: 'bought', explain: '"Two days ago" -> Simple Past: buy -> bought.' },
        { prompt: 'Right now, Dad ________ (wash) the apples in the kitchen.', ans: 'is washing', explain: '"Right now" -> Present Continuous: is washing.' },
        { prompt: 'Did you ________ (see) the colourful lanterns last night?', ans: 'see', explain: 'After "Did", use the base form of the verb: see.' }
      ];
      return _shuffle(bank).slice(0, Math.min(count, bank.length));
    },
    olympiad_tense_passage: {
      type: 'multi', marks: 10, perBlankMarks: 2,
      prompt: '<strong>[Star Challenge — Mixed Tenses Passage]</strong> Fill in each blank with the correct form of the verb:<br>Every Sunday morning, Lucy [[0]] (walk) her dog Lucky in the park. Last Sunday, it suddenly [[1]] (rain) heavily, so they [[2]] (not / stay) outside for long. Right now, Lucy [[3]] (brush) Lucky\'s fur at home while Lucky [[4]] (sleep) peacefully on the mat.',
      ans: ['walks', 'rained', 'did not stay', 'is brushing', 'is sleeping'],
      explain: '1) Every Sunday -> Simple Present (walks); 2) Last Sunday -> Simple Past (rained); 3) Past negative -> did not stay; 4-5) Right now -> Present Continuous (is brushing / is sleeping).'
    },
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
  // 3. P3 數學科（三上 8 大單元：參數化動態出題＋3層難度分級引擎＋足額不重複）
  // ---------------------------------------------------------------------------
  function _generateUnique(count, generatorFn) {
    const out = [];
    const seen = new Set();
    let tries = 0;
    const maxTries = Math.max(count * 30, 120);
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

  const P3_MATH_UNITS = [
    {
      id: 'u1_5digit', label: '單元1 五位數', defaultChecked: true,
      generate: (count = 3, diff = 'advanced') => _generateUnique(count, (idx) => {
        if (diff === 'olympiad') {
          const mode = idx % 4;
          if (mode === 0) {
            // 算珠奇偶限制
            const beads = _rand(6, 9);
            const isEven = Math.random() < 0.5;
            if (isEven) {
              // 最大五位偶數：萬位放全部算珠，其餘為 0
              const ans = beads * 10000;
              return {
                type: 'single', marks: 4, catTag: '尖子・算珠限制',
                prompt: `【尖子算珠推理】用 <strong>${beads} 粒算珠</strong>在五位算柱上排數，能組成的<strong>最大五位偶數</strong>是多少？`,
                ans: String(ans),
                workSteps: `要使五位數最大，把所有 ${beads} 粒算珠全放在萬位得 ${ans}，個位為 0 剛好是偶數`,
                trapTip: '0 是偶數！不要誤以為個位必須放 2 粒算珠。',
                explain: `把 ${beads} 粒算珠全放在萬位得 ${ans}，末位是 0 屬於偶數，故為最大五位偶數。`
              };
            } else {
              // 最小五位奇數：萬位放 1 粒，個位放 1 粒，其餘 (beads-2) 粒全放個位（或十位）
              const rem = beads - 1; // 萬位 1 粒，剩下 rem 粒；要最小且奇數：盡量放個位，若 rem 為偶數則十位 1 粒、個位 rem-1 粒
              const ones = rem % 2 === 1 ? rem : rem - 1;
              const tens = rem - ones;
              const ans = 10000 + tens * 10 + ones;
              return {
                type: 'single', marks: 4, catTag: '尖子・算珠奇偶',
                prompt: `【尖子算珠推理】用 <strong>${beads} 粒算珠</strong>在五位算柱上排數，能組成的<strong>最小五位奇數</strong>是多少？`,
                ans: String(ans),
                workSteps: `萬位最少放 1 粒，餘下 ${rem} 粒盡量放最低位；因須為奇數，個位放 ${ones} 粒${tens ? '，十位放 1 粒' : ''} → ${ans}`,
                trapTip: '五位數萬位不能是 0（至少放 1 粒），且奇數的個位算珠數必須是奇數！',
                explain: `萬位=1，千位=0，百位=0，十位=${tens}，個位=${ones}，答案為 ${ans}。`
              };
            }
          } else if (mode === 1) {
            // 逆向推算原數（位值錯寫差值）
            const a = _rand(2, 6), b = _rand(a + 2, 9);
            const wrongAns = _rand(21000, 68000);
            const diffVal = (b - a) * 1000;
            const realAns = wrongAns - diffVal;
            return {
              type: 'single', marks: 4, catTag: '尖子・逆推原數',
              prompt: `【逆向推算】小晴抄寫一個五位數時，把千位上的「${a}」誤看成「${b}」，結果寫出來的數是 <strong>${wrongAns.toLocaleString('en-US')}</strong>。原本正確的五位數是多少？`,
              ans: String(realAns),
              workSteps: `千位多算了 (${b} − ${a}) × 1000 = ${diffVal}；原數 = ${wrongAns} − ${diffVal} = ${realAns}`,
              trapTip: '誤把小數看成大數，結果變大了，逆推原數要用減法！',
              explain: `千位多寫了 ${b - a} 個千即 ${diffVal}，所以原數＝${wrongAns} − ${diffVal} ＝ ${realAns}。`
            };
          } else if (mode === 2) {
            // 數字卡組成最小五位奇數（含0陷阱）
            const dSet = _pick([[0, 1, 3, 6, 8], [0, 2, 4, 5, 9], [0, 2, 3, 7, 8], [0, 1, 4, 6, 9]]);
            const odds = dSet.filter(x => x % 2 === 1).sort((a, b) => b - a);
            const lastDigit = odds[0]; // 把最大的奇數留作個位，其餘最小排前面（非0放萬位）
            const rest = dSet.filter(x => x !== lastDigit).sort((a, b) => a - b);
            const firstNonZeroIdx = rest.findIndex(x => x > 0);
            const lead = rest.splice(firstNonZeroIdx, 1)[0];
            const ans = `${lead}${rest.join('')}${lastDigit}`;
            return {
              type: 'single', marks: 4, catTag: '尖子・數卡限制',
              prompt: `用數字卡「${dSet.join('、')}」組成一個<strong>最小的五位奇數</strong>（每個數字只用一次）：`,
              ans,
              workSteps: `先把最大奇數 ${lastDigit} 留給個位，餘下數字中最小非零數 ${lead} 放萬位，其餘由小至大排 → ${ans}`,
              trapTip: '萬位不能放 0，且要把「較大的奇數」留到個位，才能把小數字留給高位！',
              explain: `個位放 ${lastDigit}，萬位放 ${lead}，中間依序放 ${rest.join('、')}，得 ${ans}。`
            };
          } else {
            // 五位數加減逆推
            const target = _rand(42000, 78000);
            const addV = _rand(2500, 6800);
            const subV = _rand(1200, 4500);
            const orig = target - addV + subV;
            return {
              type: 'single', marks: 4, catTag: '尖子・逆向推理',
              prompt: `一個五位數先減去 ${subV}，再加上 ${addV}，最後結果是 <strong>${target}</strong>。這個原來的五位數是多少？`,
              ans: String(orig),
              workSteps: `${target} − ${addV} + ${subV} = ${orig}`,
              explain: `倒推計算：先減去 ${addV} 得 ${target - addV}，再加回 ${subV} 得 ${orig}。`
            };
          }
        }

        if (diff === 'standard') {
          const mode = idx % 3;
          const a = _rand(2, 9), b = _rand(1, 9), c = _rand(0, 9), d = _rand(1, 9);
          if (mode === 0) {
            const num = a * 10000 + b * 1000 + c * 100 + d;
            return {
              type: 'single', marks: 2, catTag: '基礎・位值',
              prompt: `在五位數 <strong>${num.toLocaleString('en-US')}</strong> 中，數字「${a}」在萬位，它表示的數值是多少？`,
              ans: String(a * 10000),
              explain: `萬位上的 ${a} 表示 ${a} × 10,000 = ${a * 10000}。`
            };
          } else if (mode === 1) {
            const val = a * 10000 + b * 1000 + d * 10;
            return {
              type: 'single', marks: 2, catTag: '基礎・讀寫數',
              prompt: `寫出由 ${a} 個萬、${b} 個千和 ${d} 個十組成的五位數：`,
              ans: String(val),
              explain: `${a * 10000} + ${b * 1000} + ${d * 10} = ${val}（百位和個位補 0）。`
            };
          } else {
            const cards = _shuffle([0, _rand(1, 3), _rand(4, 5), _rand(6, 7), _rand(8, 9)]);
            const maxN = [...cards].sort((x, y) => y - x).join('');
            return {
              type: 'single', marks: 2, catTag: '基礎・排數',
              prompt: `用數字卡「${cards.join('、')}」組成一個<strong>最大的五位數</strong>（每個數字只用一次）：`,
              ans: maxN,
              explain: `把數字由大至小排列得 ${maxN}。`
            };
          }
        }

        // advanced
        const mode = idx % 3;
        if (mode === 0) {
          const cards = _pick([[0, 2, 4, 7, 9], [0, 1, 5, 6, 8], [0, 3, 4, 8, 9], [0, 2, 5, 7, 8]]);
          const sorted = [...cards].sort((x, y) => x - y);
          const lead = sorted.splice(1, 1)[0]; // skip 0
          const minN = `${lead}${sorted.join('')}`;
          return {
            type: 'single', marks: 3, catTag: '進階・零位陷阱',
            prompt: `用數字卡「${cards.join('、')}」組成一個<strong>最小的五位數</strong>（每個數字只用一次）：`,
            ans: minN,
            trapTip: '最高位（萬位）不能放 0，須把最小非零數字放萬位，再把 0 放千位！',
            explain: `萬位放 ${lead}，千位放 0，其餘由小至大排列得 ${minN}。`
          };
        } else if (mode === 1) {
          const a = _rand(2, 8), b = _rand(1, 9), d = _rand(1, 9);
          const val = a * 10000 + b * 100 + d;
          return {
            type: 'single', marks: 3, catTag: '進階・補零寫數',
            prompt: `一個五位數由 ${a} 個萬、${b} 個百和 ${d} 個一組成，這個數加上 1000 後是多少？`,
            ans: String(val + 1000),
            explain: `原數為 ${val}（千位和十位補 0），加上 1000 得 ${val + 1000}。`
          };
        } else {
          const n = _rand(3, 8) * 10000 + _rand(1, 9) * 1000 + _rand(1, 9) * 10 + _rand(1, 9);
          const kDigit = Math.floor((n % 10000) / 1000);
          return {
            type: 'single', marks: 3, catTag: '進階・位值差',
            prompt: `在五位數 <strong>${n.toLocaleString('en-US')}</strong> 中，萬位數字與千位數字所表示的數值相差多少？`,
            ans: String(Math.floor(n / 10000) * 10000 - kDigit * 1000),
            explain: `萬位數值 ${Math.floor(n / 10000) * 10000} − 千位數值 ${kDigit * 1000} = ${Math.floor(n / 10000) * 10000 - kDigit * 1000}。`
          };
        }
      })
    },
    {
      id: 'u2_km_mm', label: '單元2 公里和毫米', defaultChecked: true,
      generate: (count = 3, diff = 'advanced') => _generateUnique(count, (idx) => {
        if (diff === 'olympiad') {
          const mode = idx % 3;
          if (mode === 0) {
            // 多段往返路程 + 干擾條件
            const homeToLib = _rand(1, 3) * 1000 + _rand(2, 8) * 100;
            const libToPark = _rand(4, 9) * 100;
            const distractMin = _rand(15, 25);
            const totalM = (homeToLib + libToPark) * 2;
            return {
              type: 'word', marks: 5, catTag: '尖子・多段往返',
              prompt: `【多段路程＋干擾條件】小文從家出發，先步行 ${homeToLib} 米到圖書館借書（逗留了 ${distractMin} 分鐘），再走 ${libToPark} 米到公園，然後沿原路直接返回家中。小文這趟來回共走了多少米？`,
              ans: String(totalM), unit: '米',
              workSteps: `(${homeToLib} + ${libToPark}) × 2 = ${homeToLib + libToPark} × 2 = ${totalM}`,
              trapTip: `逗留 ${distractMin} 分鐘屬於時間干擾條件，且「沿原路返回」代表總路程要乘以 2！`,
              explain: `單程＝${homeToLib} + ${libToPark} = ${homeToLib + libToPark} 米，來回＝${totalM} 米。`
            };
          } else if (mode === 1) {
            // 非零量尺＋單位換算（mm）
            const startCm = _rand(2, 5);
            const endCm = startCm + _rand(4, 8);
            const extraMm = _rand(2, 8);
            const lenMm = (endCm - startCm) * 10 + extraMm;
            return {
              type: 'single', marks: 4, catTag: '尖子・非零量尺',
              prompt: `一把斷尺的左端從刻度 <strong>${startCm} cm</strong> 開始。把一支鉛筆對齊 ${startCm} cm 量度，筆尖指向 <strong>${endCm} cm ${extraMm} mm</strong>，這支鉛筆實際長多少毫米？`,
              ans: String(lenMm), unit: '毫米',
              workSteps: `(${endCm} − ${startCm}) × 10 + ${extraMm} = ${lenMm}`,
              trapTip: '起點不是 0 cm！必須先減去起點刻度再轉成毫米。',
              explain: `實際長度 = ${endCm - startCm} cm ${extraMm} mm = ${lenMm} 毫米。`
            };
          } else {
            // 跨單位逆推差值
            const totalKm = _rand(3, 6);
            const walkedM = _rand(1250, 2650);
            const remM = totalKm * 1000 - walkedM;
            return {
              type: 'word', marks: 5, catTag: '尖子・跨單位應用',
              prompt: `一條遠足徑全長 <strong>${totalKm} 公里</strong>。行山隊早上走了 ${walkedM} 米後在涼亭休息，餘下路程比已走的路程相差多少米？`,
              ans: String(Math.abs(remM - walkedM)), unit: '米',
              workSteps: `餘下 = ${totalKm * 1000} − ${walkedM} = ${remM} 米；相差 = |${remM} − ${walkedM}| = ${Math.abs(remM - walkedM)}`,
              explain: `總長 ${totalKm * 1000} 米，餘下 ${remM} 米，與已走 ${walkedM} 米相差 ${Math.abs(remM - walkedM)} 米。`
            };
          }
        }

        if (diff === 'standard') {
          const mode = idx % 3;
          if (mode === 0) {
            const km = _rand(2, 8), m = _rand(10, 90) * 10;
            return {
              type: 'single', marks: 2, catTag: '基礎・單位換算',
              prompt: `單位換算：${km} 公里 ${m} 米 ＝ [[0]] 米`,
              ans: String(km * 1000 + m),
              explain: `1 公里 = 1000 米，${km} × 1000 + ${m} = ${km * 1000 + m} 米。`
            };
          } else if (mode === 1) {
            const cm = _rand(3, 15), mm = _rand(1, 9);
            return {
              type: 'single', marks: 2, catTag: '基礎・單位換算',
              prompt: `單位換算：${cm} 厘米 ${mm} 毫米 ＝ [[0]] 毫米`,
              ans: String(cm * 10 + mm),
              explain: `1 厘米 = 10 毫米，${cm} × 10 + ${mm} = ${cm * 10 + mm} 毫米。`
            };
          } else {
            const obj = _pick([
              { name: '香港「青馬大橋」的全長', ans: 'D', exp: '大型橋樑長度適合用公里 (km)。' },
              { name: '一枚五元硬幣的厚度', ans: 'A', exp: '硬幣厚度非常薄，適合用毫米 (mm)。' },
              { name: '標準課室黑板的長度', ans: 'C', exp: '課室黑板約 3–4 米，適合用米 (m)。' }
            ]);
            return {
              type: 'mc', marks: 2, catTag: '基礎・單位選用',
              prompt: `量度「${obj.name}」大約應使用哪一個長度單位？`,
              options: { A: '毫米 (mm)', B: '厘米 (cm)', C: '米 (m)', D: '公里 (km)' },
              ans: obj.ans, explain: obj.exp
            };
          }
        }

        // advanced
        const mode = idx % 3;
        if (mode === 0) {
          const km = _rand(2, 7), m = _rand(5, 85); // 兩位數米補零陷阱！
          return {
            type: 'single', marks: 3, catTag: '進階・補零換算',
            prompt: `單位換算：${km} 公里 ${m} 米 ＝ [[0]] 米`,
            ans: String(km * 1000 + m),
            trapTip: '1 公里 = 1000 米，遇到兩位數的米數時百位必須補 0！',
            explain: `${km} × 1000 + ${m} = ${km * 1000 + m} 米。`
          };
        } else if (mode === 1) {
          const totalM = _rand(2, 5) * 1000 + _rand(150, 850);
          const subM = _rand(450, 950);
          return {
            type: 'word', marks: 4, catTag: '進階・路程差',
            prompt: `緩跑徑長 ${Math.floor(totalM / 1000)} 公里 ${totalM % 1000} 米，哥哥已經跑了 ${subM} 米，還欠多少米才到達終點？`,
            ans: String(totalM - subM), unit: '米',
            workSteps: `${totalM} − ${subM} = ${totalM - subM}`,
            explain: `先把全長換成 ${totalM} 米，再減去 ${subM} 米，得 ${totalM - subM} 米。`
          };
        } else {
          const cm = _rand(6, 14), cutMm = _rand(25, 48);
          return {
            type: 'single', marks: 3, catTag: '進階・厘米毫米運算',
            prompt: `一條絲帶長 ${cm} 厘米，剪去 ${cutMm} 毫米後，還餘下 [[0]] 毫米。`,
            ans: String(cm * 10 - cutMm),
            explain: `${cm} 厘米 = ${cm * 10} 毫米，${cm * 10} − ${cutMm} = ${cm * 10 - cutMm} 毫米。`
          };
        }
      })
    },
    {
      id: 'u3_mul', label: '單元3 乘法', defaultChecked: true,
      generate: (count = 3, diff = 'advanced') => _generateUnique(count, (idx) => {
        const items = ['故事書', '模型套裝', '水彩筆', '科學雜誌', '羽毛球拍', '拼圖'];
        if (diff === 'olympiad') {
          const mode = idx % 3;
          if (mode === 0) {
            // 代數符號乘法推理：C × D = 35，求 D × 4 × C
            const prod = _pick([24, 35, 42, 48, 56, 63, 72]);
            const mult = _rand(3, 8);
            const ans = prod * mult;
            return {
              type: 'single', marks: 4, catTag: '尖子・代數推理',
              prompt: `【尖子符號推理】已知 <strong>C × D ＝ ${prod}</strong>，運用乘法交換律與結合律，求 <strong>D × ${mult} × C</strong> 的值：`,
              ans: String(ans),
              workSteps: `D × ${mult} × C = (C × D) × ${mult} = ${prod} × ${mult} = ${ans}`,
              trapTip: '不用分別猜出 C 和 D 是多少，直接把 C × D 整體代入即可！',
              explain: `利用乘法交換律：D × ${mult} × C = (C × D) × ${mult} = ${prod} × ${mult} = ${ans}。`
            };
          } else if (mode === 1) {
            // 乘加干擾條件應用題
            const price = _rand(36, 78), buy = _rand(4, 8), free = _rand(1, 2), stock = _rand(40, 60);
            const paid = price * buy;
            const totalQty = buy + free;
            return {
              type: 'word', marks: 5, catTag: '尖子・干擾條件',
              prompt: `書店貨架上有 ${stock} 本${_pick(items)}，每本售 ${price} 元，現推出「買 ${buy} 送 ${free}」優惠。老師想帶走 ${totalQty} 本，最少須付多少元？`,
              ans: String(paid), unit: '元',
              workSteps: `只需付 ${buy} 本的價錢（送 ${free} 本）：${price} × ${buy} = ${paid}`,
              trapTip: `貨架上的 ${stock} 本屬於多餘干擾條件，且獲贈的 ${free} 本不須付款！`,
              explain: `買 ${buy} 送 ${free} 即付 ${buy} 本的錢可得 ${totalQty} 本：${price} × ${buy} = ${paid} 元。`
            };
          } else {
            // 雙倍關係逆推
            const unitA = _rand(24, 48), multB = _rand(3, 5);
            const total = unitA + unitA * multB;
            return {
              type: 'word', marks: 5, catTag: '尖子・倍數綜合',
              prompt: `甲盒有積木 ${unitA} 塊，乙盒的積木數量是甲盒的 ${multB} 倍。甲、乙兩盒<strong>合共</strong>有多少塊積木？`,
              ans: String(total), unit: '塊',
              workSteps: `${unitA} × (${multB} + 1) = ${unitA} × ${multB + 1} = ${total}`,
              trapTip: '題目問「合共」，記得加上甲盒原本的數量（共 1 + ' + multB + ' 倍）！',
              explain: `乙盒有 ${unitA * multB} 塊，兩盒合共 ${unitA} + ${unitA * multB} = ${total} 塊。`
            };
          }
        }

        if (diff === 'standard') {
          const mode = idx % 2;
          if (mode === 0) {
            const x = _rand(112, 345), y = _rand(3, 7);
            return {
              type: 'single', marks: 2, catTag: '基礎・三位數乘法',
              prompt: `計算：${x} × ${y} ＝`,
              ans: String(x * y),
              explain: `${x} × ${y} = ${x * y}。`
            };
          } else {
            const price = _rand(25, 68), qty = _rand(4, 8);
            const item = _pick(items);
            return {
              type: 'word', marks: 4, catTag: '基礎・乘法應用',
              prompt: `每份${item}售 ${price} 元，圖書館買了 ${qty} 份，共須付多少元？`,
              ans: String(price * qty), unit: '元',
              workSteps: `${price} × ${qty} = ${price * qty}`,
              explain: `${price} × ${qty} = ${price * qty} 元。`
            };
          }
        }

        // advanced
        const mode = idx % 3;
        if (mode === 0) {
          const x = _rand(204, 809);
          const y = _rand(6, 9);
          return {
            type: 'single', marks: 3, catTag: '進階・中間補零乘法',
            prompt: `計算：${x} × ${y} ＝`,
            ans: String(x * y),
            explain: `${x} × ${y} = ${x * y}（注意進位處理）。`
          };
        } else if (mode === 1) {
          const a = _rand(18, 45), b = _rand(4, 7), c = _rand(2, 4);
          return {
            type: 'single', marks: 3, catTag: '進階・連乘巧算',
            prompt: `計算：${a} × ${b} × ${c} ＝`,
            ans: String(a * b * c),
            explain: `${a} × ${b} × ${c} = ${a * b} × ${c} = ${a * b * c}。`
          };
        } else {
          const price = _rand(48, 86), qty = _rand(5, 8), paid = 1000;
          return {
            type: 'word', marks: 4, catTag: '進階・付錢找續',
            prompt: `每套${_pick(items)}售 ${price} 元，爸爸買了 ${qty} 套，付一張 1000 元紙幣，應找回多少元？`,
            ans: String(paid - price * qty), unit: '元',
            workSteps: `1000 − ${price} × ${qty} = 1000 − ${price * qty} = ${paid - price * qty}`,
            explain: `總價 ${price * qty} 元，1000 − ${price * qty} = ${paid - price * qty} 元。`
          };
        }
      })
    },
    {
      id: 'u4_time', label: '單元4 時間', defaultChecked: true,
      generate: (count = 3, diff = 'advanced') => _generateUnique(count, (idx) => {
        if (diff === 'olympiad') {
          const mode = idx % 3;
          if (mode === 0) {
            // 逆推開始時間（含兩段活動＋中場休息）
            const endH = _rand(4, 6), endM = _rand(10, 45);
            const seg1 = _rand(35, 50), rest = _rand(10, 20), seg2 = _rand(30, 45);
            const totalDur = seg1 + rest + seg2;
            const startTotal = endH * 60 + endM - totalDur;
            const sh = Math.floor(startTotal / 60), sm = startTotal % 60;
            const ans = `${sh}:${_pad2(sm)}`;
            const hint = _safeFormatHint(ans, ['2:15', '3:40', '1:25']);
            return {
              type: 'single', marks: 4, catTag: '尖子・逆推開始時間',
              prompt: `【逆向推算】一場音樂會上半場長 ${seg1} 分鐘，中場休息 ${rest} 分鐘，下半場長 ${seg2} 分鐘，最後在下午 <strong>${endH} 時 ${_pad2(endM)} 分</strong>散場。音樂會是在下午幾時幾分開始？（格式如 ${hint}）`,
              ans,
              workSteps: `總時長 = ${seg1} + ${rest} + ${seg2} = ${totalDur} 分鐘；${endH}:${_pad2(endM)} 倒推 ${totalDur} 分鐘 = ${ans}`,
              trapTip: '不要漏計中場休息時間，並且由結束時間往回減！',
              explain: `總共經過 ${totalDur} 分鐘（${Math.floor(totalDur / 60)} 小時 ${totalDur % 60} 分鐘），倒推得開始時間為下午 ${ans}。`
            };
          } else if (mode === 1) {
            // 時鐘間隔問題（敲鐘 / 站點時間）
            const intervals = _rand(4, 6);
            const secPerInt = _rand(3, 6);
            const targetInt = _rand(7, 10);
            const givenSec = (intervals - 1) * secPerInt;
            const ansSec = (targetInt - 1) * secPerInt;
            return {
              type: 'single', marks: 4, catTag: '尖子・間隔時間',
              prompt: `大鐘敲響 ${intervals} 下共用了 <strong>${givenSec} 秒</strong>（每次敲鐘之間停頓相同時間）。照這樣計算，大鐘敲響 ${targetInt} 下需要多少秒？`,
              ans: String(ansSec), unit: '秒',
              workSteps: `${intervals} 下有 ${intervals - 1} 個間隔，每間隔 = ${givenSec} ÷ ${intervals - 1} = ${secPerInt} 秒；${targetInt} 下有 ${targetInt - 1} 個間隔 → ${secPerInt} × ${targetInt - 1} = ${ansSec}`,
              trapTip: '敲 N 下只有 (N − 1) 個時間間隔，切勿直接除以 N！',
              explain: `每次間隔 ${secPerInt} 秒，敲 ${targetInt} 下共有 ${targetInt - 1} 個間隔，需 ${ansSec} 秒。`
            };
          } else {
            // 單位複合比較
            const h = _rand(2, 4), m = _rand(15, 45), extraSec = _rand(120, 240);
            const totalMin = h * 60 + m + Math.floor(extraSec / 60);
            return {
              type: 'single', marks: 4, catTag: '尖子・時分秒換算',
              prompt: `計算：${h} 小時 ${m} 分鐘 ＋ ${extraSec} 秒 ＝ [[0]] 分鐘`,
              ans: String(totalMin),
              workSteps: `${extraSec} 秒 = ${extraSec / 60} 分鐘；${h} × 60 + ${m} + ${extraSec / 60} = ${totalMin}`,
              explain: `${extraSec} 秒 ＝ ${extraSec / 60} 分鐘，合計 ${h * 60} + ${m} + ${extraSec / 60} = ${totalMin} 分鐘。`
            };
          }
        }

        if (diff === 'standard') {
          const mode = idx % 2;
          if (mode === 0) {
            const h = _rand(2, 5), m = _rand(10, 30), add = _rand(15, 25);
            const totalMin = h * 60 + m + add;
            const eh = Math.floor(totalMin / 60), em = totalMin % 60;
            const ans = `${eh}:${_pad2(em)}`;
            const hint = _safeFormatHint(ans, ['3:45', '4:20', '2:50']);
            return {
              type: 'single', marks: 2, catTag: '基礎・時間推移',
              prompt: `一節音樂課在下午 ${h} 時 ${_pad2(m)} 分開始，經過 ${add} 分鐘後下課，下課時間是下午幾時幾分？（格式如 ${hint}）`,
              ans,
              explain: `${h}時${_pad2(m)}分 + ${add}分鐘 = ${eh}時${_pad2(em)}分（${ans}）。`
            };
          } else {
            const h = _rand(2, 5), m = _rand(10, 50);
            return {
              type: 'single', marks: 2, catTag: '基礎・單位換算',
              prompt: `單位換算：${h} 小時 ${m} 分鐘 ＝ [[0]] 分鐘`,
              ans: String(h * 60 + m),
              explain: `${h} × 60 + ${m} = ${h * 60 + m} 分鐘。`
            };
          }
        }

        // advanced (跨小時進位)
        const mode = idx % 2;
        if (mode === 0) {
          const h = _rand(2, 5), m = _rand(35, 55), add = _rand(35, 55);
          const totalMin = h * 60 + m + add;
          const eh = Math.floor(totalMin / 60), em = totalMin % 60;
          const ans = `${eh}:${_pad2(em)}`;
          const hint = _safeFormatHint(ans, ['4:10', '5:25', '3:05']);
          return {
            type: 'single', marks: 3, catTag: '進階・跨小時推算',
            prompt: `電影在下午 ${h} 時 ${_pad2(m)} 分開場，片長 ${add} 分鐘，電影在下午幾時幾分散場？（格式如 ${hint}）`,
            ans,
            trapTip: '滿 60 分鐘要向「時」進 1，切勿寫成 60 多分！',
            explain: `${h}時${_pad2(m)}分 + ${add}分鐘 = ${eh}時${_pad2(em)}分（${ans}）。`
          };
        } else {
          const m = _rand(135, 295);
          const hh = Math.floor(m / 60), mm = m % 60;
          return {
            type: 'multi', marks: 3, catTag: '進階・分鐘轉時分',
            prompt: `單位換算：${m} 分鐘 ＝ [[0]] 小時 [[1]] 分鐘`,
            ans: [String(hh), String(mm)],
            explain: `${m} ÷ 60 = ${hh} 餘 ${mm}，即 ${hh} 小時 ${mm} 分鐘。`
          };
        }
      })
    },
    {
      id: 'u5_div', label: '單元5 除法（含進一法應用題）', defaultChecked: true,
      generate: (count = 3, diff = 'advanced') => _generateUnique(count, (idx) => {
        if (diff === 'olympiad') {
          const mode = idx % 3;
          if (mode === 0) {
            // 逆推最大被除數（餘數必小於除數）
            const d = _rand(5, 9), q = _rand(14, 32);
            const maxRem = d - 1;
            const maxDividend = d * q + maxRem;
            return {
              type: 'single', marks: 4, catTag: '尖子・逆推被除數',
              prompt: `【尖子逆向推理】在算式 <strong>□ ÷ ${d} ＝ ${q} … △</strong> 中，餘數 △ 不可大於或等於除數。被除數 □ <strong>最大</strong>可能是多少？`,
              ans: String(maxDividend),
              workSteps: `最大餘數 △ = ${d} − 1 = ${maxRem}；□ = ${d} × ${q} + ${maxRem} = ${maxDividend}`,
              trapTip: '餘數必須嚴格小於除數，所以最大餘數是 (除數 − 1)！',
              explain: `餘數最大為 ${maxRem}，故被除數最大＝${d} × ${q} + ${maxRem} = ${maxDividend}。`
            };
          } else if (mode === 1) {
            // 去尾法 vs 進一法辨析＋干擾條件
            const price = _rand(6, 9), q = _rand(12, 24), rem = _rand(2, price - 1);
            const money = price * q + rem;
            const totalStock = _rand(50, 80);
            return {
              type: 'word', marks: 5, catTag: '尖子・去尾法辨析',
              prompt: `【去尾法辨析】文具店有 ${totalStock} 支原子筆，每支售 ${price} 元。小文帶了 ${money} 元，他<strong>最多</strong>可以買多少支原子筆？`,
              ans: String(q), unit: '支',
              workSteps: `${money} ÷ ${price} = ${q}（支）… ${rem}（元），餘下 ${rem} 元不夠再買 1 支，最多買 ${q} 支`,
              trapTip: '買東西錢不夠時不能用進一法，必須用「去尾法」捨去餘數！',
              explain: `${money} ÷ ${price} = ${q} 餘 ${rem}，餘下 ${rem} 元不足買多 1 支，故最多買 ${q} 支。`
            };
          } else {
            // 含多餘干擾條件嘅進一法（加上老師人數！）
            const cap = _rand(6, 9), stu = _rand(70, 125), teachers = _rand(3, 5);
            const totalPpl = stu + teachers;
            const need = Math.ceil(totalPpl / cap);
            return {
              type: 'word', marks: 5, catTag: '尖子・進一法陷阱',
              prompt: `【進一法陷阱】三年級有 ${stu} 位學生和 <strong>${teachers} 位帶隊老師</strong>一同參加濕地公園考察，每艘觀光船最多可載 ${cap} 人，最少需要租用多少艘觀光船？`,
              ans: String(need), unit: '艘',
              workSteps: `總人數 = ${stu} + ${teachers} = ${totalPpl} 人；${totalPpl} ÷ ${cap} = ${Math.floor(totalPpl / cap)} … ${totalPpl % cap} → 最少 ${need} 艘`,
              trapTip: `切勿忘記把 ${teachers} 位帶隊老師計入總人數！`,
              explain: `合共 ${totalPpl} 人，${totalPpl} ÷ ${cap} 向上進一得 ${need} 艘。`
            };
          }
        }

        if (diff === 'standard') {
          const mode = idx % 2;
          if (mode === 0) {
            const d = _rand(3, 8), q = _rand(18, 65);
            return {
              type: 'single', marks: 2, catTag: '基礎・整除計算',
              prompt: `計算：${d * q} ÷ ${d} ＝`,
              ans: String(q),
              explain: `${d * q} ÷ ${d} = ${q}。`
            };
          } else {
            const d = _rand(4, 7), q = _rand(12, 22), rem = _rand(1, d - 1);
            const total = d * q + rem;
            return {
              type: 'word', marks: 4, catTag: '基礎・進一法',
              prompt: `【進一法】三年級共有 ${total} 位同學參加郊遊，每輛小巴最多可載 ${d} 人，最少需要租用多少輛小巴才能接載全部同學？`,
              ans: String(q + 1), unit: '輛',
              workSteps: `${total} ÷ ${d} = ${q} … ${rem}，${q} + 1 = ${q + 1}`,
              trapTip: `餘下的 ${rem} 位同學亦需多租 1 輛小巴（進一法）！`,
              explain: `${total} ÷ ${d} = ${q} 餘 ${rem}，故最少需 ${q + 1} 輛。`
            };
          }
        }

        // advanced
        const mode = idx % 2;
        if (mode === 0) {
          const d = _rand(4, 8), q = _rand(102, 209); // 商中間有0陷阱
          const qZero = Math.floor(q / 100) * 100 + (q % 10 || 3);
          return {
            type: 'single', marks: 3, catTag: '進階・商中間補零',
            prompt: `計算：${d * qZero} ÷ ${d} ＝`,
            ans: String(qZero),
            trapTip: '十位不夠除時必須在商的十位補 0，不可漏寫！',
            explain: `${d * qZero} ÷ ${d} = ${qZero}。`
          };
        } else {
          const d = _rand(5, 9), q = _rand(14, 28), rem = _rand(1, d - 1);
          const total = d * q + rem;
          const packItem = _pick(['月餅', '曲奇', '蛋撻', '蘋果']);
          return {
            type: 'word', marks: 4, catTag: '進階・進一法裝盒',
            prompt: `餅店做了 ${total} 個${packItem}，每盒最多可裝 ${d} 個，最少需要多少個盒子才能裝完所有${packItem}？`,
            ans: String(q + 1), unit: '個',
            workSteps: `${total} ÷ ${d} = ${q} … ${rem}，${q} + 1 = ${q + 1}`,
            explain: `餘下 ${rem} 個亦需多用 1 個盒子，共 ${q + 1} 個。`
          };
        }
      })
    },
    {
      id: 'u6_weight', label: '單元6 重量（克和公斤）', defaultChecked: true,
      generate: (count = 3, diff = 'advanced') => _generateUnique(count, (idx) => {
        if (diff === 'olympiad') {
          const mode = idx % 2;
          if (mode === 0) {
            // 連瓶倒去一半水逆推空瓶重
            const emptyBottle = _rand(18, 35) * 10;
            const halfWater = _rand(35, 65) * 10;
            const fullWeight = emptyBottle + halfWater * 2;
            const halfWeight = emptyBottle + halfWater;
            return {
              type: 'word', marks: 5, catTag: '尖子・倒水逆推空瓶',
              prompt: `【逆向推理】一個裝滿水的玻璃樽連水共重 <strong>${fullWeight} 克</strong>，倒去<strong>一半</strong>的水後，連樽共重 <strong>${halfWeight} 克</strong>。這個空玻璃樽重多少克？`,
              ans: String(emptyBottle), unit: '克',
              workSteps: `一半水重 = ${fullWeight} − ${halfWeight} = ${halfWater} 克；空樽重 = ${halfWeight} − ${halfWater} = ${emptyBottle} 克`,
              trapTip: '兩次重量之差正好等於「一半水的重量」，再從倒去一半後的總重減去一半水重，即得空樽重！',
              explain: `一半水重 ${halfWater} 克，全部水重 ${halfWater * 2} 克，空樽重 ${fullWeight} − ${halfWater * 2} = ${emptyBottle} 克。`
            };
          } else {
            // 等量代換天平重
            const pearG = _rand(140, 220);
            const appleG = pearG + _rand(40, 90);
            const total = appleG * 2 + pearG * 3;
            return {
              type: 'word', marks: 5, catTag: '尖子・重量推理',
              prompt: `1 個雪梨重 ${pearG} 克，1 個蘋果比 1 個雪梨重 ${appleG - pearG} 克。媽媽買了 2 個蘋果和 3 個雪梨，合共重多少克？`,
              ans: String(total), unit: '克',
              workSteps: `蘋果重 = ${pearG} + ${appleG - pearG} = ${appleG} 克；總重 = ${appleG} × 2 + ${pearG} × 3 = ${total}`,
              explain: `蘋果 ${appleG} 克，2 個蘋果 ${appleG * 2} 克 ＋ 3 個雪梨 ${pearG * 3} 克 ＝ ${total} 克。`
            };
          }
        }

        if (diff === 'standard') {
          const mode = idx % 2;
          if (mode === 0) {
            const kg = _rand(2, 8), g = _rand(10, 90) * 10;
            return {
              type: 'single', marks: 2, catTag: '基礎・單位換算',
              prompt: `單位換算：${kg} 公斤 ${g} 克 ＝ [[0]] 克`,
              ans: String(kg * 1000 + g),
              explain: `1 公斤 = 1000 克，${kg} × 1000 + ${g} = ${kg * 1000 + g} 克。`
            };
          } else {
            const appleG = _rand(160, 260), cnt = _rand(3, 6);
            return {
              type: 'word', marks: 4, catTag: '基礎・重量乘法',
              prompt: `一個蘋果重 ${appleG} 克，媽媽買了 ${cnt} 個相同重量的蘋果，共重多少克？`,
              ans: String(appleG * cnt), unit: '克',
              workSteps: `${appleG} × ${cnt} = ${appleG * cnt}`,
              explain: `${appleG} × ${cnt} = ${appleG * cnt} 克。`
            };
          }
        }

        // advanced
        const mode = idx % 2;
        if (mode === 0) {
          const kg = _rand(2, 7), g = _rand(15, 85); // 兩位數克補零陷阱
          return {
            type: 'single', marks: 3, catTag: '進階・補零換算',
            prompt: `單位換算：${kg} 公斤 ${g} 克 ＝ [[0]] 克`,
            ans: String(kg * 1000 + g),
            trapTip: '1 公斤 = 1000 克，兩位數的克數百位必須補 0！',
            explain: `${kg} × 1000 + ${g} = ${kg * 1000 + g} 克。`
          };
        } else {
          const bagKg = _rand(2, 4), usedG = _rand(450, 950);
          return {
            type: 'word', marks: 4, catTag: '進階・跨單位減法',
            prompt: `一袋麵粉重 ${bagKg} 公斤，媽媽做蛋糕用去 ${usedG} 克，還餘下麵粉多少克？`,
            ans: String(bagKg * 1000 - usedG), unit: '克',
            workSteps: `${bagKg * 1000} − ${usedG} = ${bagKg * 1000 - usedG}`,
            explain: `${bagKg} 公斤 = ${bagKg * 1000} 克，減去 ${usedG} 克餘 ${bagKg * 1000 - usedG} 克。`
          };
        }
      })
    },
    {
      id: 'u7_quad', label: '單元7 平行線和四邊形', defaultChecked: true,
      generate: (count = 5, diff = 'advanced') => _generateUnique(count, (idx) => {
        const stdStatic = [
          { type: 'mc', marks: 2, catTag: '基礎・梯形', prompt: '以下哪一種四邊形「只有一組對邊平行」？', options: { A: '長方形', B: '平行四邊形', C: '梯形', D: '菱形' }, ans: 'C', explain: '梯形的定義是「只有一組對邊平行」的四邊形。' },
          { type: 'mc', marks: 2, catTag: '基礎・菱形', prompt: '關於「菱形」和「正方形」的共同特徵，下列哪一項正確？', options: { A: '四個角都是直角', B: '四條邊長度相等', C: '只有一組對邊平行', D: '鄰邊一定互相垂直' }, ans: 'B', explain: '菱形與正方形均具備「四條邊長度相等」及「兩組對邊平行」。' },
          { type: 'mc', marks: 2, catTag: '基礎・平行線', prompt: '兩條在同一平面上永不相交、距離處處相等的直線叫做甚麼？', options: { A: '垂直線', B: '平行線', C: '曲線', D: '斜線' }, ans: 'B', explain: '距離處處相等且永不相交的直線稱為平行線。' },
          { type: 'mc', marks: 2, catTag: '基礎・長方形', prompt: '長方形共有多少組互相平行的對邊？', options: { A: '0 組', B: '1 組', C: '2 組', D: '4 組' }, ans: 'C', explain: '長方形上下對邊平行、左右對邊平行，共有 2 組平行對邊。' },
          { type: 'mc', marks: 2, catTag: '基礎・直角數', prompt: '以下哪一種四邊形的四個角「必定」都是直角？', options: { A: '菱形', B: '平行四邊形', C: '梯形', D: '長方形' }, ans: 'D', explain: '長方形與正方形的四個角必定都是直角。' }
        ];
        const advStatic = [
          { type: 'mc', marks: 3, catTag: '進階・包含關係', prompt: '下列關於四邊形包含關係的說法，哪一項是<strong>錯誤</strong>的？', options: { A: '所有正方形都是長方形', B: '所有正方形都是菱形', C: '所有平行四邊形都是長方形', D: '所有長方形都是平行四邊形' }, ans: 'C', explain: '平行四邊形的四個角不一定是直角，所以不是所有平行四邊形都是長方形。' },
          { type: 'mc', marks: 3, catTag: '進階・梯形剪拼', prompt: '把一個平行四邊形沿一條直線剪成兩部分，<strong>不可能</strong>同時剪出以下哪一組圖形？', options: { A: '兩個三角形', B: '兩個平行四邊形', C: '兩個梯形', D: '兩個正方形（任意平行四邊形都必定可以）' }, ans: 'D', explain: '一般斜角平行四邊形不含直角，無法直接一刀剪出兩個正方形。' },
          { type: 'mc', marks: 3, catTag: '進階・特徵對比', prompt: '以下哪一種四邊形「兩組對邊分別平行且相等，但鄰邊長度不一定相等」？', options: { A: '正方形', B: '菱形', C: '長方形', D: '梯形' }, ans: 'C', explain: '長方形兩組對邊平行且相等，長與闊（鄰邊）不一定相等。' }
        ];
        const olyStatic = [
          { type: 'mc', marks: 4, catTag: '尖子・幾何推理', prompt: '【尖子特徵辨析】一個四邊形有兩組對邊分別平行，且四條邊長度相等，但<strong>沒有</strong>任何直角。這個四邊形必然是：', options: { A: '正方形', B: '非正方形的菱形', C: '直角梯形', D: '長方形' }, ans: 'B', explain: '四邊相等且對邊平行是菱形；因沒有直角，故必為非正方形的菱形。' },
          { type: 'mc', marks: 4, catTag: '尖子・拼圖推理', prompt: '【尖子拼圖】用兩個完全相同的「直角梯形」拼成一個大圖形，<strong>不可能</strong>拼出以下哪一種四邊形？', options: { A: '長方形', B: '平行四邊形', C: '等腰梯形', D: '只有一組對邊長度相等的菱形' }, ans: 'D', explain: '菱形必須四條邊完全相等，兩直角梯形可拼成長方形、平行四邊形或等腰梯形。' }
        ];

        if (diff === 'standard') {
          if (idx < stdStatic.length) return stdStatic[idx];
          const side = _rand(4, 18);
          return {
            type: 'single', marks: 2, catTag: '基礎・四邊形邊長',
            prompt: `一個正方形的其中一條邊長 <strong>${side} 厘米</strong>，它的四條邊合共長多少厘米？`,
            ans: String(side * 4), unit: '厘米',
            explain: `正方形四邊相等：${side} × 4 = ${side * 4} 厘米。`
          };
        }
        if (diff === 'advanced') {
          if (idx < advStatic.length) return advStatic[idx];
          if (idx % 2 === 0) {
            const side = _rand(6, 22);
            const shape = _pick(['菱形', '正方形']);
            return {
              type: 'single', marks: 3, catTag: '進階・周界計算',
              prompt: `一個${shape}的每條邊長都是 <strong>${side} 厘米</strong>，它的周界是多少厘米？`,
              ans: String(side * 4), unit: '厘米',
              explain: `${shape}四條邊長度相等，周界 = ${side} × 4 = ${side * 4} 厘米。`
            };
          } else {
            const L = _rand(10, 24), W = _rand(4, L - 2);
            return {
              type: 'single', marks: 3, catTag: '進階・平行四邊形周界',
              prompt: `一個平行四邊形的兩條鄰邊分別長 <strong>${L} 厘米</strong>和 <strong>${W} 厘米</strong>，它的周界是多少厘米？`,
              ans: String((L + W) * 2), unit: '厘米',
              explain: `平行四邊形兩組對邊分別相等，周界 = (${L} + ${W}) × 2 = ${(L + W) * 2} 厘米。`
            };
          }
        }
        // olympiad
        if (idx < olyStatic.length) return olyStatic[idx];
        if (idx % 2 === 0) {
          const side = _rand(9, 28);
          const peri = side * 4;
          return {
            type: 'single', marks: 4, catTag: '尖子・菱形逆推邊長',
            prompt: `【逆向推理】一個菱形的周界是 <strong>${peri} 厘米</strong>，它其中一條邊長多少厘米？`,
            ans: String(side), unit: '厘米',
            workSteps: `${peri} ÷ 4 = ${side}`,
            explain: `菱形四條邊長度相等，每條邊長 ${peri} ÷ 4 = ${side} 厘米。`
          };
        } else {
          const w = _rand(6, 15), l = w + _rand(4, 12);
          const peri = (l + w) * 2;
          return {
            type: 'single', marks: 4, catTag: '尖子・平行四邊形逆推',
            prompt: `【逆向推理】一個平行四邊形的周界是 <strong>${peri} 厘米</strong>，已知它的一條長邊為 ${l} 厘米，那麼它的一條短邊長多少厘米？`,
            ans: String(w), unit: '厘米',
            workSteps: `${peri} ÷ 2 − ${l} = ${l + w} − ${l} = ${w}`,
            trapTip: '先將周界除以 2 得到「一條長邊＋一條短邊」，再減去長邊！',
            explain: `相鄰兩邊之和 = ${peri} ÷ 2 = ${l + w} 厘米，短邊 = ${l + w} − ${l} = ${w} 厘米。`
          };
        }
      })
    },
    {
      id: 'u8_24h', label: '單元8 24小時報時制', defaultChecked: true,
      generate: (count = 5, diff = 'advanced') => _generateUnique(count, (idx) => {
        if (diff === 'olympiad') {
          const mode = idx % 3;
          if (mode === 0) {
            const startH = _rand(20, 23), startM = _rand(15, 55);
            const durH = _rand(2, 5), durM = _rand(15, 50);
            const totalMin = (startH * 60 + startM + durH * 60 + durM) % (24 * 60);
            const eh = Math.floor(totalMin / 60), em = totalMin % 60;
            const ans = `${_pad2(eh)}:${_pad2(em)}`;
            const hint = _safeFormatHint(ans, ['01:20', '02:45', '03:10']);
            return {
              type: 'single', marks: 4, catTag: '尖子・跨日時間',
              prompt: `【跨日計算】一班紅眼航班於 24 小時報時制的 <strong>${_pad2(startH)}:${_pad2(startM)}</strong> 起飛，飛行時間為 ${durH} 小時 ${durM} 分鐘。航班於<strong>翌日</strong>幾時幾分抵達？（請用 24 小時報時制回答，格式如 ${hint}）`,
              ans,
              workSteps: `${_pad2(startH)}:${_pad2(startM)} + ${durH}時${durM}分 − 24:00 = ${ans}`,
              trapTip: '超過 24:00 後要減去 24 小時進入翌日 00:xx 至 05:xx！',
              explain: `總分鐘數跨過午夜 24:00，換算為翌日 ${ans}。`
            };
          } else if (mode === 1) {
            const sh = _rand(20, 23), sm = _rand(1, 11) * 5;
            const eh = _rand(1, 4), em = _rand(1, 11) * 5;
            const mins = (24 * 60 - (sh * 60 + sm)) + (eh * 60 + em);
            return {
              type: 'single', marks: 4, catTag: '尖子・跨日總時長',
              prompt: `夜間維修工程由晚上 <strong>${_pad2(sh)}:${_pad2(sm)}</strong> 開始，直至翌日清晨 <strong>${_pad2(eh)}:${_pad2(em)}</strong> 完成，工程共進行了多少分鐘？`,
              ans: String(mins), unit: '分鐘',
              workSteps: `先算至 24:00：${24 * 60 - (sh * 60 + sm)} 分鐘，再加翌日 ${eh * 60 + em} 分鐘 = ${mins} 分鐘`,
              explain: `分段計時：${_pad2(sh)}:${_pad2(sm)} 至 24:00 為 ${24 * 60 - (sh * 60 + sm)} 分鐘，加上翌日 ${eh * 60 + em} 分鐘，共 ${mins} 分鐘。`
            };
          } else {
            const mm = _rand(1, 58);
            const ans = `12:${_pad2(mm)}`;
            const hint = _safeFormatHint(ans, ['09:30', '11:40', '08:20']);
            return {
              type: 'single', marks: 4, catTag: '尖子・午夜零時陷阱',
              prompt: `一班通宵巴士於 24 小時報時制的 <strong>00:${_pad2(mm)}</strong> 開出，即 12 小時報時制的「上午」幾時幾分？（格式如 ${hint}）`,
              ans,
              trapTip: '午夜 00:00 至 00:59 在 12 小時制寫作「上午 12 時多」，不是 0 時！',
              explain: `00:${_pad2(mm)} 對應 12 小時報時制的上午 ${ans}。`
            };
          }
        }

        if (diff === 'standard') {
          const pmH = _rand(1, 11), pmM = _rand(5, 58);
          const h24 = pmH + 12;
          const ans = `${h24}:${_pad2(pmM)}`;
          const hint = _safeFormatHint(ans, ['14:20', '18:05', '16:40']);
          return {
            type: 'single', marks: 2, catTag: '基礎・12轉24小時制',
            prompt: `把「下午 ${pmH} 時 ${_pad2(pmM)} 分」改寫成 <strong>24 小時報時制</strong>（格式如 ${hint}）：`,
            ans,
            explain: `下午時間加 12 小時：${pmH} + 12 = ${h24}，寫作 ${ans}。`
          };
        }

        // advanced
        const mode = idx % 2;
        if (mode === 0) {
          const mm = _rand(5, 58);
          const ans = `12:${_pad2(mm)}`;
          const hint = _safeFormatHint(ans, ['09:30', '11:20', '08:45']);
          return {
            type: 'single', marks: 3, catTag: '進階・零時轉換',
            prompt: `一班高鐵在 24 小時報時制的 <strong>00:${_pad2(mm)}</strong> 開出，即 12 小時報時制的「上午」幾時幾分？（格式如 ${hint}）`,
            ans,
            trapTip: '午夜 00:00 至 00:59 在 12 小時制寫作「上午 12 時多」，切勿寫成 0 時！',
            explain: `00:${_pad2(mm)} 對應 12 小時報時制的上午 ${ans}。`
          };
        } else {
          const h24 = _rand(13, 23), mm = _rand(5, 58);
          const ans = `${h24 - 12}:${_pad2(mm)}`;
          const hint = _safeFormatHint(ans, ['3:20', '7:45', '5:10']);
          return {
            type: 'single', marks: 3, catTag: '進階・24轉12小時制',
            prompt: `音樂劇在 24 小時報時制的 <strong>${h24}:${_pad2(mm)}</strong> 開始，即 12 小時報時制的「下午／晚上」幾時幾分？（格式如 ${hint}）`,
            ans,
            explain: `${h24} − 12 = ${h24 - 12}，寫作下午／晚上 ${ans}。`
          };
        }
      })
    }
  ];

  // ---------------------------------------------------------------------------
  // 4. P3 綜合人文科（直接還原《3上人文（大考）》5大課題無答案練習庫・全中文・不顯示校名）
  // ---------------------------------------------------------------------------
  const P3_HUM_BREAD_TABLE_HTML = `
    <div class="my-3 overflow-x-auto">
      <table class="w-full text-xs sm:text-sm border-collapse border border-slate-400 bg-white text-slate-800">
        <thead>
          <tr class="bg-slate-100 font-bold text-center">
            <th class="border border-slate-400 px-2 py-1.5">營養資料（每 100 克）</th>
            <th class="border border-slate-400 px-2 py-1.5">珍味牌麵包<br><span class="text-blue-700">售價：15 元</span></th>
            <th class="border border-slate-400 px-2 py-1.5">香思牌麵包<br><span class="text-blue-700">售價：30 元</span></th>
            <th class="border border-slate-400 px-2 py-1.5">盈營牌麵包<br><span class="text-blue-700">售價：22 元</span></th>
          </tr>
        </thead>
        <tbody class="text-center">
          <tr><td class="border border-slate-400 px-2 py-1 font-semibold bg-slate-50">能量</td><td class="border border-slate-400 px-2 py-1">340 千卡</td><td class="border border-slate-400 px-2 py-1">268 千卡</td><td class="border border-slate-400 px-2 py-1">198 千卡</td></tr>
          <tr><td class="border border-slate-400 px-2 py-1 font-semibold bg-slate-50">總脂肪</td><td class="border border-slate-400 px-2 py-1">6.9 克</td><td class="border border-slate-400 px-2 py-1">4.3 克</td><td class="border border-slate-400 px-2 py-1">3.9 克</td></tr>
          <tr><td class="border border-slate-400 px-2 py-1 font-semibold bg-slate-50">總碳水化合物</td><td class="border border-slate-400 px-2 py-1">51 克</td><td class="border border-slate-400 px-2 py-1">40 克</td><td class="border border-slate-400 px-2 py-1">35.5 克</td></tr>
          <tr><td class="border border-slate-400 px-2 py-1 font-semibold bg-slate-50">糖</td><td class="border border-slate-400 px-2 py-1">23.5 克</td><td class="border border-slate-400 px-2 py-1">12 克</td><td class="border border-slate-400 px-2 py-1">6.5 克</td></tr>
          <tr><td class="border border-slate-400 px-2 py-1 font-semibold bg-slate-50">蛋白質</td><td class="border border-slate-400 px-2 py-1">6.9 克</td><td class="border border-slate-400 px-2 py-1">7.4 克</td><td class="border border-slate-400 px-2 py-1">8.9 克</td></tr>
          <tr><td class="border border-slate-400 px-2 py-1 font-semibold bg-slate-50">鈉</td><td class="border border-slate-400 px-2 py-1">450 毫克</td><td class="border border-slate-400 px-2 py-1">393 毫克</td><td class="border border-slate-400 px-2 py-1">279 毫克</td></tr>
          <tr><td class="border border-slate-400 px-2 py-1 font-semibold bg-slate-50">保存期限</td><td class="border border-slate-400 px-2 py-1">2 天</td><td class="border border-slate-400 px-2 py-1">5 天</td><td class="border border-slate-400 px-2 py-1">7 天</td></tr>
        </tbody>
      </table>
    </div>`;

  const P3_HUM_NEWS_HTML = `
    <div class="my-3 p-4 rounded-xl bg-slate-50 border border-slate-400 text-slate-800 space-y-2 leading-relaxed">
      <div class="font-black text-center text-base text-slate-900">月月放煙火惹隱憂　空氣加劇污染撲民居</div>
      <p>《財政預算案》提到，會向旅遊事務署及旅發局增撥 10.95 億元，加強本地特色旅遊活動「月月放煙火」，多個環保團體憂慮會污染環境。去年 7 月銅鑼灣上演「樂聚維港嘉年華」煙火表演，以及 10 月 1 日的國慶煙花匯演後，中環和銅鑼灣的懸浮粒子及二氧化硫並未明顯上升，環團解釋與當日風速較強，得以吹散污染物有關，然而若風向吹向內陸，或吹微風，污染物及異味恐會吹入民居。</p>
      <p>環保團體綠惜地球總幹事指，理解當局振興旅遊業的原意，但「1 年內放 12 次煙火實在太誇張」，擔心空氣受污染。他相信煙花與煙火均含火藥及硫磺，燃放時會產生二氧化硫、二氧化碳及一氧化碳的污染物，亦因加入鎂或鋁等重金屬致產生不同顏色火焰。</p>
      <p>地球之友行政總裁坦言反對「月月放煙火」大計，因為燃放煙花時釋出的微細懸浮粒子 PM2.5 及可吸入懸浮粒子 PM10，均會刺激呼吸系統，誘發哮喘，有礙長者及長期病患者健康。他促當局三思，建議日後改用無人機表演，更符合綠色及減碳趨勢。</p>
      <div class="text-right text-xs text-slate-500">資料撮要自 2024 年 3 月 14 日報章</div>
    </div>`;

  const P3_HUM_TOPICS = [
    {
      id: 'hum_t1_housing_clothes',
      label: '課題 1：香港房屋類型與場合衣著',
      defaultChecked: true,
      items: [
        {
          type: 'mc', marks: 2, catTag: '房屋類型配對',
          prompt: '「香港窩居」問答：是香港最常見的房屋類別，由政府或志願團體興建，出租予低收入市民。這是哪一種房屋類型？',
          options: { A: '村屋', B: '公共屋邨', C: '私人屋苑', D: '唐樓' },
          ans: 'B',
          explain: '公共屋邨由政府或志願團體興建，以較低租金出租予低收入家庭。'
        },
        {
          type: 'mc', marks: 2, catTag: '房屋類型配對',
          prompt: '「香港窩居」問答：通常位於新界原居民的村落中，普遍樓高不過三層。這是哪一種房屋類型？',
          options: { A: '村屋', B: '公共屋邨', C: '私人屋苑', D: '唐樓' },
          ans: 'A',
          explain: '新界村屋普遍樓高不超過三層（俗稱三層村屋／丁屋）。'
        },
        {
          type: 'mc', marks: 2, catTag: '房屋類型配對',
          prompt: '「香港窩居」問答：住宅大約有五至八層高，不設升降機。隨着城市的發展，這種房屋無可避免地需要逐一拆卸。這是哪一種房屋類型？',
          options: { A: '村屋', B: '公共屋邨', C: '私人屋苑', D: '唐樓' },
          ans: 'D',
          explain: '舊式唐樓一般五至八層高、沒有升降機。'
        },
        {
          type: 'single', marks: 1, catTag: '場合衣著配對',
          sectionHeaderHtml: `<div class="my-2 p-3 rounded-lg bg-slate-50 border border-slate-300 text-xs sm:text-sm font-bold text-slate-800">衣著選項（請填寫英文字母）：<br>A. 泳衣或泳褲　B. 團隊制服　C. 便服　D. 校服　E. 端莊衣飾　F. 禦寒衣物　G. 體育服　H. 家居睡衣</div>`,
          prompt: '為以下活動配對最適合的衣著（填寫英文字母 A–H）：<strong>升旗隊進行升旗活動</strong> （[[0]]）',
          ans: 'B', acceptAlts: ['團隊制服'],
          explain: '升旗隊進行升旗儀式應穿着整齊的「B. 團隊制服」。'
        },
        {
          type: 'single', marks: 1, catTag: '場合衣著配對',
          prompt: '為以下活動配對最適合的衣著（填寫英文字母 A–H）：<strong>參加水運會游泳比賽</strong> （[[0]]）',
          ans: 'A', acceptAlts: ['泳衣或泳褲'],
          explain: '游泳比賽應穿着「A. 泳衣或泳褲」。'
        },
        {
          type: 'single', marks: 1, catTag: '場合衣著配對',
          prompt: '為以下活動配對最適合的衣著（填寫英文字母 A–H）：<strong>學校結業禮</strong> （[[0]]）',
          ans: 'D', acceptAlts: ['校服'],
          explain: '學校結業禮屬莊重校內典禮，應穿着「D. 校服」。'
        },
        {
          type: 'single', marks: 1, catTag: '場合衣著配對',
          prompt: '為以下活動配對最適合的衣著（填寫英文字母 A–H）：<strong>出席表姐的婚禮</strong> （[[0]]）',
          ans: 'E', acceptAlts: ['端莊衣飾'],
          explain: '出席婚禮應穿着得體的「E. 端莊衣飾」。'
        },
        {
          type: 'single', marks: 1, catTag: '場合衣著配對',
          prompt: '為以下活動配對最適合的衣著（填寫英文字母 A–H）：<strong>參加學校陸運會</strong> （[[0]]）',
          ans: 'G', acceptAlts: ['體育服'],
          explain: '參加陸運會運動比賽應穿着「G. 體育服」。'
        },
        {
          type: 'single', marks: 1, catTag: '場合衣著配對',
          prompt: '為以下活動配對最適合的衣著（填寫英文字母 A–H）：<strong>到北海道體驗冰雪節</strong> （[[0]]）',
          ans: 'F', acceptAlts: ['禦寒衣物'],
          explain: '冰雪節天氣寒冷，應穿着「F. 禦寒衣物」。'
        }
      ]
    },
    {
      id: 'hum_t2_ecology_water',
      label: '課題 2：香港生態安全與食水供應',
      defaultChecked: true,
      items: [
        {
          type: 'single', marks: 2, catTag: '找錯處改正',
          prompt: '【找錯處改正】閱讀句子並填上正確字詞：<br>「香港有兩個主要食水來源，分別是從<u>浙江省</u>購買的東江水及收集天然的雨水。」→ 正確應改為：[[0]]',
          ans: '廣東省', acceptAlts: ['廣東'],
          explain: '香港的東江水是從「廣東省」購買，並非浙江省。'
        },
        {
          type: 'single', marks: 2, catTag: '找錯處改正',
          prompt: '【找錯處改正】閱讀句子並填上正確字詞：<br>「香港最大的兩個水塘分別是船灣淡水湖和<u>城門水塘</u>，水資源非常珍貴，我們應珍惜用水。」→ 正確應改為：[[0]]',
          ans: '萬宜水庫', acceptAlts: ['萬宜水塘'],
          explain: '香港容量最大的兩個水塘是「萬宜水庫」和「船灣淡水湖」。'
        },
        {
          type: 'single', marks: 2, catTag: '找錯處改正',
          prompt: '【找錯處改正】閱讀句子並填上正確字詞：<br>「生態安全包括<u>火</u>、大氣、生物物種安全等方面，是人類生存發展的基本條件。」→ 正確應改為：[[0]]',
          ans: '水', acceptAlts: ['土地', '水資源', '土壤'],
          explain: '生態安全涵蓋水、土地、大氣及生物物種安全，而非「火」。'
        },
        {
          type: 'single', marks: 2, catTag: '找錯處改正',
          prompt: '【找錯處改正】閱讀句子並填上正確字詞：<br>「香港特區政府實行環保工作，如污水處理基建、轉廢為材、擴展<u>十八區堆填計劃</u>等等。」→ 正確應改為：[[0]]',
          ans: '綠在區區', acceptAlts: ['回收計劃', '十八區回收計劃', '社區回收網絡'],
          explain: '政府推動的是減廢與回收（如「綠在區區」／十八區社區回收網絡），而非擴展堆填計劃。'
        }
      ]
    },
    {
      id: 'hum_t3_transport',
      label: '課題 3：香港各區交通工具分佈',
      defaultChecked: true,
      items: [
        {
          type: 'single', marks: 3, catTag: '交通區域分類',
          sectionHeaderHtml: `<div class="my-2 p-3 rounded-lg bg-slate-50 border border-slate-300 text-xs sm:text-sm font-bold text-slate-800">交通工具選項（英文字母可重複使用，請以逗號或空格分隔）：<br>A. 輕便鐵路　B. 電車　D. 山頂纜車　E. 渡海小輪　F. 藍色的士　G. 東涌纜車</div>`,
          prompt: '選出服務【香港島】的 3 種交通工具（填寫 3 個英文字母）：[[0]]',
          ans: 'BDE', acceptAlts: ['B,D,E', 'B D E', 'BED', 'DBE', 'DEB', 'EBD', 'EDB'],
          explain: '服務香港島：B. 電車（港島北岸）、D. 山頂纜車（中環至太平山頂）、E. 渡海小輪（維港兩岸）。'
        },
        {
          type: 'single', marks: 1, catTag: '交通區域分類',
          prompt: '選出服務【九龍】的 1 種交通工具（填寫 1 個英文字母）：[[0]]',
          ans: 'E', acceptAlts: ['渡海小輪'],
          explain: '服務九龍：E. 渡海小輪（往返尖沙咀／紅磡與港島）。'
        },
        {
          type: 'single', marks: 3, catTag: '交通區域分類',
          prompt: '選出服務【新界（含離島）】的 3 種交通工具（填寫 3 個英文字母）：[[0]]',
          ans: 'AFG', acceptAlts: ['A,F,G', 'A F G', 'AGF', 'FAG', 'FGA', 'GAF', 'GFA'],
          explain: '服務新界：A. 輕便鐵路（屯門、元朗、天水圍）、F. 藍色的士（大嶼山）、G. 東涌纜車（昂坪360）。'
        }
      ]
    },
    {
      id: 'hum_t4_shopping_label',
      label: '課題 4：精明消費、特色街道與食物標籤',
      defaultChecked: true,
      items: [
        {
          type: 'mc', marks: 2, catTag: '香港特色街道',
          prompt: '以下哪一條香港特色街道以售賣電子硬件、電訊產品為主？',
          options: { A: '金魚街', B: '女人街', C: '赤柱大街', D: '鴨寮街' },
          ans: 'D',
          explain: '深水埗鴨寮街以售賣電子零件、電訊產品及二手電器聞名。'
        },
        {
          type: 'mc', marks: 2, catTag: '購物地點特色',
          prompt: '一般情況下，以下哪一個購物地點會提供 24 小時的購物服務？',
          options: { A: '百貨公司', B: '商場', C: '便利店', D: '街市' },
          ans: 'C',
          explain: '香港大部分連鎖便利店均提供 24 小時全天候營業服務。'
        },
        {
          type: 'mc', marks: 2, catTag: '消費者機構',
          prompt: '如要投訴香港店舖的服務，可以向哪一個機構尋求協助？',
          options: { A: '消費者委員會', B: '海關', C: '平等機會委員會', D: '衞生署' },
          ans: 'A',
          explain: '消費者委員會負責處理消費投訴、保障消費者權益及提供調解協助。'
        },
        {
          type: 'mc', marks: 2, catTag: '超級市場特色',
          prompt: '以下哪一個<strong>不是</strong>超級市場的特色？',
          options: { A: '以自助形式為主', B: '提供手推車', C: '只接受以現金付款', D: '貨品多元化' },
          ans: 'C',
          explain: '超級市場接受八達通、信用卡、電子錢包及現金等多種付款方式，並非只接受現金。'
        },
        {
          type: 'mc', marks: 2, catTag: '營養標籤比較',
          sectionHeaderHtml: P3_HUM_BREAD_TABLE_HTML,
          prompt: '家寶的表哥不喜歡吃太甜的麵包，根據上方食物標籤，她應選購哪個牌子的麵包？',
          options: { A: '珍味牌麵包', B: '香思牌麵包', C: '盈營牌麵包', D: '以上皆是' },
          ans: 'C',
          explain: '每 100 克含糖量：珍味牌 23.5 克、香思牌 12 克、盈營牌僅 6.5 克（最低），故應選 C。'
        },
        {
          type: 'mc', marks: 2, catTag: '消費者權益',
          prompt: '有推銷員正在宣傳珍味牌麵包，為顧客提供試食，說：「口感好！味道佳！價錢最公道，不買便走寶了！」，並直接把一包珍味牌麵包塞給家寶。店員有機會損害了消費者哪一項權益？',
          options: { A: '知情權', B: '選擇權', C: '投訴權', D: '以上皆是' },
          ans: 'B',
          explain: '強行推銷、施壓逼顧客購買侵犯了消費者的自主「選擇權」。'
        },
        {
          type: 'mc', marks: 2, catTag: '零用錢預算',
          prompt: '家寶的零用錢包裏有 <strong>1 張 $20 紙幣、1 個 $5 硬幣和 1 個 $1 硬幣</strong>（合共 26 元）。她打算用自己的零用錢買其中一個品牌的麵包作明天早餐，可惜發現不夠錢，你認為她選了哪一個品牌的麵包？',
          options: { A: '珍味牌麵包（15元）', B: '香思牌麵包（30元）', C: '盈營牌麵包（22元）' },
          ans: 'B',
          explain: '零用錢共有 20 + 5 + 1 = 26 元，只有香思牌麵包（30 元）超出預算不夠錢。'
        },
        {
          type: 'mc', marks: 2, catTag: '精明消費注意事項',
          prompt: '購買麵包付款時，媽媽提醒家寶作為精明消費者的注意事項。以下哪一項是<strong>不正確</strong>的？',
          options: { A: '核對及保留收據。', B: '向店員投訴產品價錢太貴。', C: '查看產品包裝有沒有破掉。', D: '看清楚列明的營養成分。' },
          ans: 'B',
          explain: '商品明碼實價，消費者可自行比較選擇，並非無故向店員投訴價錢太貴。'
        }
      ]
    },
    {
      id: 'hum_t5_waste_airnews',
      label: '課題 5：廢物分類、減廢原則與空氣污染新聞',
      defaultChecked: true,
      items: [
        {
          type: 'multi', marks: 4, perBlankMarks: 1, catTag: '廢物回收分類',
          sectionHeaderHtml: `<div class="my-2 p-3 rounded-lg bg-slate-50 border border-slate-300 text-xs sm:text-sm font-bold text-slate-800">回收類別（每個答案只用一次，填寫英文字母）：A. 廢紙　B. 金屬　C. 塑膠　D. 玻璃</div>`,
          prompt: '請分辨以下家居廢物的回收類別：<br>1. 汽水罐：[[0]]　2. 牛奶玻璃瓶：[[1]]　3. 咖啡紙杯：[[2]]　4. 塑料瓶：[[3]]',
          ans: ['B', 'D', 'A', 'C'],
          explain: '1. 汽水罐→B(金屬)；2. 牛奶玻璃瓶→D(玻璃)；3. 咖啡紙杯→A(廢紙)；4. 塑料瓶→C(塑膠)。'
        },
        {
          type: 'multi', marks: 5, perBlankMarks: 1, catTag: '垃圾減少的原則',
          sectionHeaderHtml: `<div class="my-2 p-3 rounded-lg bg-slate-50 border border-slate-300 text-xs sm:text-sm font-bold text-slate-800">垃圾減少的原則（每個答案只用一次，填寫英文字母）：<br>A. 減少使用　B. 增加使用　C. 維修使用　D. 廢物利用　E. 拒絕使用　F. 循環再造</div>`,
          prompt: '判別以下行為符合哪一項減廢原則（填寫英文字母）：<br>1. 用金屬餐具代替即棄紙餐具：[[0]]<br>2. 將廢紙及舊燈泡製作成聖誕裝飾物：[[1]]<br>3. 把舊書本拿到廢紙回收廠：[[2]]<br>4. 平板電腦屏幕跌破了，拿到維修保養中心更換屏幕：[[3]]<br>5. 洗手後關掉水龍頭：[[4]]',
          ans: ['E', 'D', 'F', 'C', 'A'],
          explain: '1. 拒絕即棄餐具→E(拒絕使用)；2. 舊物改作裝飾→D(廢物利用)；3. 交廢紙回收廠→F(循環再造)；4. 更換屏幕繼續用→C(維修使用)；5. 節約用水→A(減少使用)。'
        },
        {
          type: 'mc', marks: 2, catTag: '空氣污染新聞',
          sectionHeaderHtml: P3_HUM_NEWS_HTML,
          prompt: '根據上方新聞報道，放煙火主要帶來哪一種的污染問題？',
          options: { A: '空氣污染', B: '水質污染', C: '土地污染', D: '噪音污染' },
          ans: 'A',
          explain: '標題與內文均指出燃放煙火會產生懸浮粒子、二氧化硫等污染物，加劇空氣污染。'
        },
        {
          type: 'mc', marks: 2, catTag: '空氣污染新聞',
          prompt: '為甚麼在去年 7 月煙火表演後，所錄得的污染物<strong>未有明顯</strong>上升？',
          options: { A: '因為使用環保煙火', B: '因為當日風速較強', C: '因為當日人數較多', D: '因為當日風速較弱' },
          ans: 'B',
          explain: '第一段指出「環團解釋與當日風速較強，得以吹散污染物有關」。'
        },
        {
          type: 'mc', marks: 2, catTag: '空氣污染新聞',
          prompt: '根據以上報道，哪類人士較容易受放煙火帶來的污染影響健康？',
          options: { A: '兒童及成人', B: '青少年', C: '長者及長期病患者', D: '兒童及長者' },
          ans: 'C',
          explain: '第三段指出 PM2.5 及 PM10 會刺激呼吸系統，誘發哮喘，有礙「長者及長期病患者」健康。'
        },
        {
          type: 'mc', marks: 2, catTag: '空氣污染新聞',
          prompt: '以下哪一項建議<strong>不符合</strong>綠色及減碳的趨勢？',
          options: { A: '減少放煙火的次數', B: '改用環保煙花', C: '改用無人機表演', D: '在風速弱的日子放煙火' },
          ans: 'D',
          explain: '在風速弱的日子放煙火會令污染物及異味吹入民居難以吹散，且並無減碳效果。'
        }
      ]
    }
  ];

  // ---------------------------------------------------------------------------
  // 5. P3 科學科（全英文介面與題目・完整還原《三上科學大考》4大課題・嚴禁顯示校名）
  // ---------------------------------------------------------------------------
  const P3_SCI_PART_C_TABLE = `
    <div class="my-3 space-y-2">
      <p class="text-slate-800">Andy is testing the sugar content of different samples. He adds 5 drops of <strong>solution Z</strong> into 4 samples respectively. Then he puts all test tubes into a <strong>hot water bath for 10 minutes</strong>. Here is the result:</p>
      <table class="w-full max-w-md mx-auto text-sm border-collapse border border-slate-500 bg-white text-slate-900">
        <thead>
          <tr class="bg-slate-100 font-bold">
            <th class="border border-slate-500 px-3 py-1.5 text-left">Sample</th>
            <th class="border border-slate-500 px-3 py-1.5 text-left">Colour of solution Z after test</th>
          </tr>
        </thead>
        <tbody>
          <tr><td class="border border-slate-500 px-3 py-1">Sample A</td><td class="border border-slate-500 px-3 py-1">Blue</td></tr>
          <tr><td class="border border-slate-500 px-3 py-1">Sample B</td><td class="border border-slate-500 px-3 py-1 font-bold">Orange</td></tr>
          <tr><td class="border border-slate-500 px-3 py-1">Sample C</td><td class="border border-slate-500 px-3 py-1">Blue</td></tr>
          <tr><td class="border border-slate-500 px-3 py-1">Sample D</td><td class="border border-slate-500 px-3 py-1">Blue</td></tr>
        </tbody>
      </table>
    </div>`;

  const P3_SCI_PART_D_TABLE = `
    <div class="my-3 space-y-2">
      <p class="text-slate-800">Simon is doing an experiment with <strong>iodine solution</strong>.</p>
      <div class="p-3 rounded-lg bg-slate-50 border border-slate-300 text-xs sm:text-sm text-slate-800">
        <strong>Procedure of the test:</strong><br>
        Step 1: Put some food on the white tile.<br>
        Step 2: Add 3 drops of iodine solution on the sample respectively.<br>
        Step 3: Record the colour change of the iodine solution.
      </div>
      <table class="w-full max-w-lg mx-auto text-sm border-collapse border border-slate-500 bg-white text-slate-900 text-center">
        <thead>
          <tr class="bg-slate-100 font-bold">
            <th class="border border-slate-500 px-3 py-1.5">Sample</th>
            <th class="border border-slate-500 px-3 py-1.5">Before test</th>
            <th class="border border-slate-500 px-3 py-1.5">After test</th>
          </tr>
        </thead>
        <tbody>
          <tr><td class="border border-slate-500 px-3 py-1">A</td><td class="border border-slate-500 px-3 py-1">Brown</td><td class="border border-slate-500 px-3 py-1">Brown</td></tr>
          <tr><td class="border border-slate-500 px-3 py-1 font-bold">B (Bread)</td><td class="border border-slate-500 px-3 py-1">3a. ( ? )</td><td class="border border-slate-500 px-3 py-1">3b. ( ? )</td></tr>
        </tbody>
      </table>
    </div>`;

  const P3_SCI_TOPICS = [
    {
      id: 'sci_t1_plants',
      label: 'Topic 1: Plants & Photosynthesis',
      defaultChecked: true,
      items: [
        {
          type: 'single', marks: 3, catTag: 'Part A・Plant Needs',
          sectionHeaderHtml: `<div class="my-2 p-3 rounded-lg bg-slate-50 border border-slate-400 text-xs sm:text-sm font-bold text-slate-800">Andy wants to plant herbs at home. What does the plant need and make? Fill in the blanks with the correct <u>Letters</u>:<br><span class="inline-block mt-1">A) Oxygen　B) Photosynthesis　C) Sunlight　D) Carbon dioxide　E) Sugar　F) Water</span></div>`,
          prompt: '<strong>The plant needs</strong> (fill in the 3 correct letters, e.g. A, B, E): [[0]]',
          ans: 'CDF', acceptAlts: ['C,D,F', 'C D F', 'CFD', 'DCF', 'DFC', 'FCD', 'FDC', 'Sunlight, Carbon dioxide, Water'],
          explain: 'Plants need Sunlight (C), Carbon dioxide (D) and Water (F) to make food.'
        },
        {
          type: 'single', marks: 2, catTag: 'Part A・Plant Makes',
          prompt: '<strong>The plant makes</strong> (fill in the 2 correct letters, e.g. C, F): [[0]]',
          ans: 'AE', acceptAlts: ['A,E', 'A E', 'EA', 'E,A', 'E A', 'Oxygen, Sugar'],
          explain: 'During photosynthesis, plants make Oxygen (A) and Sugar (E).'
        },
        {
          type: 'single', marks: 1, catTag: 'Part A・Process Name',
          prompt: 'The above process is called ( [[0]] ). (Write the correct letter or word)',
          ans: 'B', acceptAlts: ['Photosynthesis'],
          explain: 'B) Photosynthesis is the process by which green plants make food using sunlight, water and carbon dioxide.'
        }
      ]
    },
    {
      id: 'sci_t2_nutrients',
      label: 'Topic 2: Food & Main Nutrients',
      defaultChecked: true,
      items: [
        {
          type: 'single', marks: 2, catTag: 'Part B・Matching',
          sectionHeaderHtml: `<div class="my-2 p-3 rounded-lg bg-slate-50 border border-slate-400 text-xs sm:text-sm font-bold text-slate-800">Andy wants to cook. Match each ingredient with its main nutrient(s). <em>(Some food can contain more than one nutrient.)</em><br><span class="inline-block mt-1">1. Vitamin C　　2. Protein　　3. Carbohydrates　　4. Fat</span></div>`,
          prompt: 'Main nutrient of <strong>Noodle</strong> (write the number 1–4 or nutrient name): [[0]]',
          ans: '3', acceptAlts: ['Carbohydrates'],
          explain: 'Noodle is rich in Carbohydrates (3), which provide energy.'
        },
        {
          type: 'single', marks: 4, catTag: 'Part B・Matching',
          prompt: 'Main nutrients of <strong>Cheese</strong> (contains <u>two</u> main nutrients — write both numbers, e.g. 1, 3): [[0]]',
          ans: '24', acceptAlts: ['2,4', '2 4', '4,2', '4 2', '42', 'Protein, Fat', 'Fat, Protein'],
          explain: 'Cheese contains both Protein (2) and Fat (4).'
        },
        {
          type: 'single', marks: 2, catTag: 'Part B・Matching',
          prompt: 'Main nutrient of <strong>Lemon</strong> (write the number 1–4 or nutrient name): [[0]]',
          ans: '1', acceptAlts: ['Vitamin C'],
          explain: 'Lemon is rich in Vitamin C (1), which helps keep us healthy.'
        }
      ]
    },
    {
      id: 'sci_t3_benedict',
      label: "Topic 3: Food Test — Benedict's Solution (Sugar)",
      defaultChecked: true,
      items: [
        {
          type: 'mc', marks: 2, catTag: 'Part C・Sugar Test',
          sectionHeaderHtml: P3_SCI_PART_C_TABLE,
          prompt: 'Solution Z is used to test the presence of sugar. It is:',
          options: { A: 'sugar solution', B: 'iodine solution', C: "Benedict's solution", D: 'detergent' },
          ans: 'C',
          explain: "Benedict's solution (blue) turns orange / brick-red when heated in a hot water bath with sugar."
        },
        {
          type: 'mc', marks: 2, catTag: 'Part C・Sugar Test',
          prompt: 'According to the test result table, which sample has sugar?',
          options: { A: 'Sample A', B: 'Sample B', C: 'Sample C', D: 'Sample D' },
          ans: 'B',
          explain: 'Only Sample B turned solution Z from blue to orange, showing the presence of sugar.'
        },
        {
          type: 'mc', marks: 2, catTag: 'Part C・Sugar Test',
          prompt: 'Sample C does not contain sugar. But it tastes sweet because it contains:',
          options: { A: 'vinegar', B: 'salt', C: 'vitamin C', D: 'sweetener' },
          ans: 'D',
          explain: 'Artificial sweetener tastes sweet without containing sugar.'
        },
        {
          type: 'mc', marks: 2, catTag: 'Part C・Sugar Test',
          prompt: 'Sample A remained blue (no sugar). Sample A should be:',
          options: { A: 'water', B: 'coke', C: 'apple juice', D: 'sweetened milk tea' },
          ans: 'A',
          explain: 'Pure water contains no sugar, so Benedict\'s solution stays blue.'
        },
        {
          type: 'mc', marks: 2, catTag: 'Part C・Sugar Test',
          prompt: 'Sugar is a type of:',
          options: { A: 'minerals', B: 'vitamins', C: 'carbohydrate', D: 'protein' },
          ans: 'C',
          explain: 'Both sugar and starch are types of carbohydrates.'
        }
      ]
    },
    {
      id: 'sci_t4_iodine',
      label: 'Topic 4: Food Test — Iodine Solution (Starch)',
      defaultChecked: true,
      items: [
        {
          type: 'mc', marks: 2, catTag: 'Part D・Starch Test',
          sectionHeaderHtml: P3_SCI_PART_D_TABLE,
          prompt: 'Iodine solution can be used to test the presence of:',
          options: { A: 'minerals', B: 'sugar', C: 'starch', D: 'vitamins' },
          ans: 'C',
          explain: 'Iodine solution is used to test for starch.'
        },
        {
          type: 'mc', marks: 2, catTag: 'Part D・Starch Test',
          prompt: 'Sample A remained brown (no starch). Sample A should be:',
          options: { A: 'lemon', B: 'rice', C: 'noodle', D: 'corn' },
          ans: 'A',
          explain: 'Rice, noodle and corn all contain starch; lemon does not contain starch.'
        },
        {
          type: 'mc', marks: 1, catTag: 'Part D・Result Table 3a',
          prompt: 'Sample B is bread. What is the colour of iodine solution <strong>before</strong> the test (3a)?',
          options: { A: 'Brown', B: 'Green', C: 'Orange', D: 'Dark blue' },
          ans: 'A',
          explain: 'Iodine solution is brown before testing.'
        },
        {
          type: 'mc', marks: 1, catTag: 'Part D・Result Table 3b',
          prompt: 'Sample B is bread. What is the colour of iodine solution <strong>after</strong> the test (3b)?',
          options: { A: 'Brown', B: 'Green', C: 'Orange', D: 'Dark blue' },
          ans: 'D',
          explain: 'Bread contains starch, so iodine solution turns dark blue (blue-black) after the test.'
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
        desc: '按原卷配分比例：甲部計算(20%)、乙部五位數/長度/重量(24%)、丙部四邊形與時間24小時制(24%)、丁部進一法與乘除應用題(32%)',
        generate: (diff = 'advanced') => {
          const qs = [];
          const meta = {
            1: { title: '（一）計算題。（20% @4%）', gridCols: 'grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3' },
            2: { title: '（二）五位數、長度與重量。（24% @3%）', gridCols: 'grid-cols-1 gap-y-3' },
            3: { title: '（三）平行線、四邊形與時間（含24小時報時制）。（24% @4%）', gridCols: 'grid-cols-1 gap-y-3' },
            4: { title: '（四）列式應用題（含除法進一法）。（32% @8%）', gridCols: 'grid-cols-1 gap-y-5' }
          };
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

          const p2Pool = [
            ...P3_MATH_UNITS.find(u => u.id === 'u1_5digit').generate(3, diff),
            ...P3_MATH_UNITS.find(u => u.id === 'u2_km_mm').generate(3, diff),
            ...P3_MATH_UNITS.find(u => u.id === 'u6_weight').generate(2, diff)
          ].slice(0, 8);
          p2Pool.forEach((q, i) => qs.push({ ...q, no: `二-${i + 1}`, part: 2, marks: 3 }));

          const p3Pool = [
            ...P3_MATH_UNITS.find(u => u.id === 'u7_quad').generate(2, diff),
            ...P3_MATH_UNITS.find(u => u.id === 'u4_time').generate(2, diff),
            ...P3_MATH_UNITS.find(u => u.id === 'u8_24h').generate(2, diff)
          ].slice(0, 6);
          p3Pool.forEach((q, i) => qs.push({ ...q, no: `三-${i + 1}`, part: 3, marks: 4 }));

          const divWord = P3_MATH_UNITS.find(u => u.id === 'u5_div').generate(3, diff).find(q => q.type === 'word') || P3_MATH_UNITS.find(u => u.id === 'u5_div').generate(2, 'standard')[1];
          const mulWord = P3_MATH_UNITS.find(u => u.id === 'u3_mul').generate(3, diff).find(q => q.type === 'word') || P3_MATH_UNITS.find(u => u.id === 'u3_mul').generate(2, 'standard')[1];
          const wtWord = P3_MATH_UNITS.find(u => u.id === 'u6_weight').generate(3, diff).find(q => q.type === 'word') || P3_MATH_UNITS.find(u => u.id === 'u6_weight').generate(2, 'standard')[1];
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
        label: '🌏 P3 綜合人文上學期期考模擬卷（60分・5大課題完整還原）',
        desc: '完整還原上學期期考 5 大課題：房屋類型與衣著、生態安全與食水、各區交通分類、特色街道與食物標籤、廢物減廢與空氣污染新聞（滿分 60 分・40 分鐘）',
        durationMinutes: 40,
        generate: () => {
          const qs = [];
          const meta = {};
          const cnNums = ['一', '二', '三', '四', '五'];
          P3_HUM_TOPICS.forEach((topic, idx) => {
            const p = idx + 1;
            const cn = cnNums[idx] || String(p);
            const secMarks = topic.items.reduce((acc, q) => acc + (Number(q.marks) || 2), 0);
            meta[p] = { title: `（${cn}）${topic.label}（${secMarks} 分）`, gridCols: 'grid-cols-1 gap-y-4' };
            topic.items.forEach((it, qi) => qs.push({ ...it, no: `${cn}-${qi + 1}`, part: p }));
          });
          return {
            grade: 'hum_p3_eval2',
            customTitle: '小學三年級綜合人文科・期考模擬練習卷',
            customSubtitle: '三年級綜合人文科（上學期期考 5 大課題・滿分 60 分・40 分鐘）',
            maxMarks: 60,
            durationMinutes: 40,
            customSectionMeta: meta,
            questions: qs
          };
        }
      }
    ],
    sci: [
      {
        id: 'p3_sci_term1_exam',
        label: '🔬 Primary 3 Science — Term Assessment Practice (30 marks・25 mins)',
        desc: "Full English P.3 Science practice: Part A Plants & Photosynthesis (6m), Part B Food & Main Nutrients (8m), Part C Benedict's Solution Sugar Test (10m), Part D Iodine Starch Test (6m)",
        durationMinutes: 25,
        generate: () => {
          const qs = [];
          const meta = {};
          const letters = ['A', 'B', 'C', 'D'];
          P3_SCI_TOPICS.forEach((topic, idx) => {
            const p = idx + 1;
            const pt = letters[idx] || String(p);
            const secMarks = topic.items.reduce((acc, q) => acc + (Number(q.marks) || 2), 0);
            meta[p] = { title: `Part ${pt}. ${topic.label} (${secMarks} marks)`, gridCols: 'grid-cols-1 gap-y-4' };
            topic.items.forEach((it, qi) => qs.push({ ...it, no: `${pt}-${qi + 1}`, part: p }));
          });
          return {
            grade: 'sci_p5_term2_exam',
            isEnglishPaper: true,
            customTitle: 'Primary 3 Science — Term Assessment Practice',
            customSubtitle: "P.3 Science (Photosynthesis・Nutrients・Benedict's & Iodine Food Tests・30 marks・25 mins)",
            maxMarks: 30,
            durationMinutes: 25,
            customSectionMeta: meta,
            questions: qs
          };
        }
      }
    ]
  };

  // ---------------------------------------------------------------------------
  // 7. P3 漢語拼音專項題庫（20詞・針對平翹舌/前後鼻音/輕聲設計高仿真干擾項）
  //    防洩漏紅線：看詞選／填拼音題面嚴禁顯示標準拼音，統一收在答案及解析中
  // ---------------------------------------------------------------------------
  const P3_CHI_PINYIN_BANK = [
    { word: '猛烈', pinyin: 'měng liè', numAlts: ['meng3 lie4', 'meng3lie4'], mc: ['měng liè', 'měn liè', 'mēng liè', 'měng lèi'], ansIdx: 0, tip: '「猛」為後鼻音 meng（非 men），「烈」為 liè（非 lèi）。' },
    { word: '遮擋', pinyin: 'zhē dǎng', numAlts: ['zhe1 dang3', 'zhe1dang3'], mc: ['zē dǎng', 'zhē dǎng', 'zhē dǎn', 'zhě dǎng'], ansIdx: 1, tip: '「遮」為翹舌音 zhē（非平舌 zē），「擋」為後鼻音 dǎng（非 dǎn）。' },
    { word: '逐漸', pinyin: 'zhú jiàn', numAlts: ['zhu2 jian4', 'zhu2jian4'], mc: ['zú jiàn', 'zhū jiàn', 'zhú jiàn', 'zhú jàn'], ansIdx: 2, tip: '「逐」為翹舌二聲 zhú（非平舌 zú）。' },
    { word: '可惜', pinyin: 'kě xī', numAlts: ['ke3 xi1', 'ke3xi1'], mc: ['kě xī', 'kě xí', 'kē xī', 'kě shī'], ansIdx: 0, tip: '「惜」讀第一聲 xī（非二聲 xí）。' },
    { word: '注意', pinyin: 'zhù yì', numAlts: ['zhu4 yi4', 'zhu4yi4'], mc: ['zù yì', 'zhù yì', 'zhǔ yì', 'zhù yī'], ansIdx: 1, tip: '「注」為翹舌四聲 zhù（非平舌 zù 或三聲 zhǔ）。' },
    { word: '海灘', pinyin: 'hǎi tān', numAlts: ['hai3 tan1', 'hai3tan1'], mc: ['hǎi tāng', 'hāi tān', 'hǎi tān', 'hǎi tán'], ansIdx: 2, tip: '「灘」為前鼻音一聲 tān（非後鼻音 tāng）。' },
    { word: '寶物', pinyin: 'bǎo wù', numAlts: ['bao3 wu4', 'bao3wu4'], mc: ['bǎo wù', 'bào wù', 'bǎo wú', 'pǎo wù'], ansIdx: 0, tip: '「寶」為三聲 bǎo，「物」為四聲 wù。' },
    { word: '神祕', pinyin: 'shén mì', numAlts: ['shen2 mi4', 'shen2mi4'], mc: ['sén mì', 'shéng mì', 'shén mì', 'shén bì'], ansIdx: 2, tip: '「神」為翹舌前鼻音 shén（非平舌 sén 或後鼻音 shéng）。' },
    { word: '告訴', pinyin: 'gào su', numAlts: ['gao4 su', 'gao4 su5', 'gao4su', 'gao4su5', 'gao4 su4', 'gào sù'], mc: ['gào sù', 'gào shù', 'gào su', 'kào su'], ansIdx: 2, tip: '「訴」在「告訴」中讀輕聲 su（不標聲調或數字標 5）。' },
    { word: '佈滿', pinyin: 'bù mǎn', numAlts: ['bu4 man3', 'bu4man3'], mc: ['bù mǎng', 'bù mǎn', 'pù mǎn', 'bú mǎn'], ansIdx: 1, tip: '「滿」為前鼻音三聲 mǎn（非後鼻音 mǎng）。' },
    { word: '立即', pinyin: 'lì jí', numAlts: ['li4 ji2', 'li4ji2'], mc: ['lì jí', 'lì jì', 'nì jí', 'lì jī'], ansIdx: 0, tip: '「即」讀第二聲 jí（切勿誤讀為四聲 jì）。' },
    { word: '等待', pinyin: 'děng dài', numAlts: ['deng3 dai4', 'deng3dai4'], mc: ['děn dài', 'děng dāi', 'děng dài', 'dēng dài'], ansIdx: 2, tip: '「等」為後鼻音三聲 děng（非前鼻音 děn）。' },
    { word: '精彩', pinyin: 'jīng cǎi', numAlts: ['jing1 cai3', 'jing1cai3'], mc: ['jīn cǎi', 'jīng chǎi', 'jīng cǎi', 'jǐng cǎi'], ansIdx: 2, tip: '「精」為後鼻音 jīng，「彩」為平舌音 cǎi（非翹舌 chǎi）。' },
    { word: '剛好', pinyin: 'gāng hǎo', numAlts: ['gang1 hao3', 'gang1hao3'], mc: ['gāng hǎo', 'gān hǎo', 'gǎng hǎo', 'kāng hǎo'], ansIdx: 0, tip: '「剛」為後鼻音一聲 gāng（非前鼻音 gān）。' },
    { word: '苦惱', pinyin: 'kǔ nǎo', numAlts: ['ku3 nao3', 'ku3nao3'], mc: ['kǔ lǎo', 'kǔ nǎo', 'gǔ nǎo', 'kū nǎo'], ansIdx: 1, tip: '「惱」聲母為鼻音 n（nǎo，非邊音 lǎo）。' },
    { word: '嘗試', pinyin: 'cháng shì', numAlts: ['chang2 shi4', 'chang2shi4'], mc: ['cáng shì', 'chán shì', 'cháng sì', 'cháng shì'], ansIdx: 3, tip: '「嘗」為翹舌後鼻音 cháng，「試」為翹舌音 shì。' },
    { word: '距離', pinyin: 'jù lí', numAlts: ['ju4 li2', 'ju4li2'], mc: ['jù lí', 'jǔ lí', 'jù ní', 'jù lì'], ansIdx: 0, tip: '「距」為四聲 jù，「離」為邊音二聲 lí。' },
    { word: '考慮', pinyin: 'kǎo lǜ', numAlts: ['kao3 lv4', 'kao3lv4', 'kao3 lu:4'], mc: ['kǎo lù', 'kǎo lǜ', 'kǎo nǜ', 'kào lǜ'], ansIdx: 1, tip: '「慮」韻母為 ü（lǜ，可用 lv4 或 lu:4 輸入，不可省去兩點寫成 lù）。' },
    { word: '買賣', pinyin: 'mǎi mai', numAlts: ['mai3 mai', 'mai3 mai5', 'mai3mai', 'mai3mai5', 'mai3 mai4', 'mǎi mài'], mc: ['mǎi mài', 'mài mǎi', 'mǎi mai', 'mái mai'], ansIdx: 2, tip: '「買賣」作名詞（生意）時第二字讀輕聲 mǎi mai。' },
    { word: '安裝', pinyin: 'ān zhuāng', numAlts: ['an1 zhuang1', 'an1zhuang1'], mc: ['āng zhuāng', 'ān zuāng', 'ān zhuān', 'ān zhuāng'], ansIdx: 3, tip: '「安」為前鼻音 ān，「裝」為翹舌後鼻音 zhuāng。' }
  ];

  // ---------------------------------------------------------------------------
  // 8. P3 期考全真範圍一鍵預設組合（甲20詞＋乙30成語＋丙20拼音）
  // ---------------------------------------------------------------------------
  const P3_TERM_EXAM_PRESET = {
    label: '三上中文期考全真範圍（甲20詞＋乙30成語＋丙20拼音）',
    vocab20: [
      { unit: 3, lesson: '第8課《鳥聲》', word: '清脆', q: '清晨走進郊野公園，耳邊不時傳來小鳥 [[0]] 動聽的鳴叫聲。', exp: '清脆：聲音清晰悅耳。' },
      { unit: 3, lesson: '第8課《鳥聲》', word: '逐漸', q: '太陽升起後，籠罩在山谷間的晨霧 [[0]] 散去。', exp: '逐漸：漸漸、一步一步地。' },
      { unit: 3, lesson: '第8課《鳥聲》', word: '寂靜', q: '深夜的鄉村萬籟俱寂，顯得格外 [[0]]。', exp: '寂靜：非常安靜、沒有一點聲音。' },
      { unit: 3, lesson: '第8課《鳥聲》', word: '注意', q: '做數學應用題時，必須 [[0]] 題目中的單位有沒有改變。', exp: '注意：留心、把心思放在某事物上。' },
      { unit: 4, lesson: '第9課《海邊的貝殼》', word: '立即', q: '看見老伯伯手上的橙掉在地上，路過的小明 [[0]] 上前幫忙拾起。', exp: '立即：馬上、立刻。' },
      { unit: 4, lesson: '第10課《奇妙的海底》', word: '參觀', q: '下星期五，學校將安排三年級同學到香港歷史博物館 [[0]]。', exp: '參觀：實地觀看、遊覽學習。' },
      { unit: 4, lesson: '第10課《奇妙的海底》', word: '生氣', q: '春天來了，花園裏百花齊放，處處充滿蓬勃的 [[0]]。', exp: '生氣：生命力、活力（或指發怒）。' },
      { unit: 4, lesson: '第10課《奇妙的海底》', word: '依舊', q: '雖然隔了兩年再來水族館，那條大海龜 [[0]] 住在同一個大魚池裏。', exp: '依舊：跟從前一樣、沒有改變。' },
      { unit: 4, lesson: '第9課《海邊的貝殼》', word: '各式各樣', q: '年宵市場的攤位上擺放着 [[0]] 的賀年飾品，令人目不暇給。', exp: '各式各樣：種類繁多不同。' },
      { unit: 4, lesson: '第9–10課', word: '吸引', q: '水族館裏發光的水母姿態優美，[[0]] 了許多小朋友駐足觀賞。', exp: '吸引：把別人的注意力或興趣引到自己這方面來。' },
      { unit: 4, lesson: '第10課《奇妙的海底》', word: '悠閒', q: '星期天下午，爺爺總是 [[0]] 地坐在陽台上聽鳥鳴、看報紙。', exp: '悠閒：從容自在、清閒安逸。' },
      { unit: 4, lesson: '第9–10課', word: '搜集', q: '為了完成海洋生物專題報告，我們到圖書館 [[0]] 了大量圖片和資料。', exp: '搜集：到處尋找並聚集在一起。' },
      { unit: 4, lesson: '第9–10課', word: '從容不迫', q: '面對突如其來的提問，小晴依然 [[0]]，有條不紊地回答評判的問題。', exp: '從容不迫：態度鎮定自若、不慌不忙。' },
      { unit: 5, lesson: '第13課《門鈴和梯子》', word: '遙遠', q: '雖然外婆住在 [[0]] 的外國，但我們每星期都會透過視像通話見面。', exp: '遙遠：距離很遠。' },
      { unit: 5, lesson: '第13課《門鈴和梯子》', word: '安裝', q: '爸爸請師傅在家裏的客廳 [[0]] 了一部全新的環保冷氣機。', exp: '安裝：把設備固定在指定位置。' },
      { unit: 5, lesson: '第14課《截竿進城》', word: '考慮', q: '做重要決定之前，應該先冷靜 [[0]] 清楚，切忌衝動行事。', exp: '考慮：仔細思考衡量。' },
      { unit: 5, lesson: '第14課《截竿進城》', word: '繁榮', q: '這座海港城市交通便利、商業興旺，發展得非常 [[0]]。', exp: '繁榮：經濟發達、興旺熱鬧。' },
      { unit: 5, lesson: '第14課《截竿進城》', word: '仍然', q: '雖然外面下着滂沱大雨，清潔工叔叔 [[0]] 堅守崗位清理街道。', exp: '仍然：依舊、還是。' },
      { unit: 5, lesson: '第14課《截竿進城》', word: '嘗試', q: '面對不懂的新技能，我們不應輕言放棄，要勇敢去 [[0]]。', exp: '嘗試：試一試做某件事。' },
      { unit: 5, lesson: '第14課《截竿進城》', word: '愁眉苦臉', q: '看見哥哥整天 [[0]] 的樣子，媽媽便走過去問他是不是遇到難題。', exp: '愁眉苦臉：皺着眉頭滿臉愁容。' }
    ],
    idioms30: [
      '一舉兩得', '一貧如洗', '人才濟濟', '瓜田李下', '安如泰山',
      '夜以繼日', '急轉直下', '推陳出新', '高朋滿座', '勢如破竹',
      '截然不同', '舉足輕重', '富可敵國', '岌岌可危', '門庭冷落',
      '大發雷霆', '心灰意冷', '匹夫之勇', '不知所措', '平心靜氣',
      '迫不得已', '老羞成怒', '津津有味', '提心吊膽', '悲喜交集',
      '喜出望外', '興致勃勃', '應付自如', '沒精打采', '智勇雙全'
    ],
    pinyin20: P3_CHI_PINYIN_BANK.map(x => x.word)
  };

  // 【作文廿四味】結構化中文作文題庫 (P3_CHI_WRITING_BANK)
  // 僅提取寫作題目、結構重點、審題避雷、詳略大綱與佳詞諺語（嚴禁抄襲整篇範文）
  const P3_CHI_WRITING_BANK = {
  "practical": [
    {
      "id": "p3_prac_01",
      "genre": "practical",
      "subType": "書信",
      "targetRole": "長輩",
      "recipient": "舅舅",
      "selfRole": "外甥／外甥女",
      "title": "給在外國工作的舅舅的信",
      "requirement": "舅舅剛到外國工作，媽媽請你寫一封信給他，問候他的身體與生活情況，分享你升上三年級後的校園生活（例如參加的興趣班或認識的新朋友），最後邀請舅舅回信。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：寫給長輩必須用敬稱「您」，不可誤用「你」；記得檢查書信五大格式（上款頂格加冒號、問候語空兩格、「祝」字入兩格、祝願語另起一行頂格、階梯式下款及日期）。",
      "outline": [
        {
          "stage": "上款＋問候",
          "guide": "頂格稱呼舅舅加冒號；另起一行空兩格問候他身體健康與適應情況。",
          "vocab": "掛念、適應、問候",
          "detail": "略寫"
        },
        {
          "stage": "正文一：校園近況",
          "guide": "介紹三年級的學習情況、加入的小組或認識的新朋友。",
          "vocab": "多姿多彩、用功、互相幫助",
          "detail": "詳寫"
        },
        {
          "stage": "正文二：邀請回信",
          "guide": "表達對舅舅的思念，邀請對方回信分享外國見聞。",
          "vocab": "期待、分享、趣事",
          "detail": "略寫"
        },
        {
          "stage": "祝頌語＋下款日期",
          "guide": "「祝」入兩格，祝願語頂格；靠右階梯式寫自稱、姓名敬上與日期。",
          "vocab": "身體健康、生活愉快",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "掛念",
        "適應",
        "多姿多彩",
        "用功",
        "互相幫助",
        "期待",
        "身體健康",
        "生活愉快"
      ],
      "proverbs": [
        "有朋自遠方來，不亦樂乎。",
        "用功讀書，天天向上。"
      ],
      "checklist": [
        "上款頂格加冒號",
        "對長輩恰當使用「您」",
        "「祝」字入兩格、祝願語頂格",
        "階梯式下款與日期完整",
        "交代了三年級校園生活"
      ],
      "openingTip": "萬能開首：您好嗎？您在外國的新生活適應嗎？我們一家人都十分掛念您。",
      "endingTip": "結尾公式：希望您早日回信，跟我分享外國的見聞！最後補上祝頌語與階梯式下款。"
    },
    {
      "id": "p3_prac_02",
      "genre": "practical",
      "subType": "書信",
      "targetRole": "平輩",
      "recipient": "好朋友",
      "selfRole": "好友",
      "title": "給轉校好朋友的信",
      "requirement": "你的好朋友上學期搬家轉校了。請寫一封信給他，問候他在新學校是否認識了新朋友，分享一件最近在課室或操場發生的趣事，並約他在假期一起到公園玩。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：寫給平輩朋友要用「你」，語氣要親切自然；必須同時做到「問候近況」、「分享趣事」和「發出具體邀約」三個重點，少寫一樣會扣內容分。",
      "outline": [
        {
          "stage": "上款＋問候",
          "guide": "頂格稱呼朋友；空兩格問候他是否適應新學校生活。",
          "vocab": "親切、適應、掛念",
          "detail": "略寫"
        },
        {
          "stage": "正文一：分享趣事",
          "guide": "詳寫一件最近在學校發生、令人捧腹大笑的趣事。",
          "vocab": "興高采烈、哈哈大笑、意想不到",
          "detail": "詳寫"
        },
        {
          "stage": "正文二：假期邀約",
          "guide": "清楚寫出邀約的地點、時間與活動內容，並請對方回覆。",
          "vocab": "約定、重聚、期待",
          "detail": "略寫"
        },
        {
          "stage": "祝頌語＋下款日期",
          "guide": "「祝」字入兩格，祝願語用平輩常用的「學業進步！」或「生活愉快！」。",
          "vocab": "學業進步、開心快樂",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "適應",
        "興高采烈",
        "哈哈大笑",
        "意想不到",
        "重聚",
        "期待",
        "學業進步",
        "生活愉快"
      ],
      "proverbs": [
        "獨樂樂不如眾樂樂。",
        "友誼永固，快樂常伴。"
      ],
      "checklist": [
        "語氣親切自然（用「你」）",
        "分享了一件具體的校園趣事",
        "寫清楚邀約的活動與時間",
        "祝頌語與下款格式正確"
      ],
      "openingTip": "萬能開首：你好嗎？你在新學校認識了不少新朋友吧？我常常想起我們一起小息玩耍的日子。",
      "endingTip": "結尾公式：期待你的回信！祝 學業進步！"
    },
    {
      "id": "p3_prac_03",
      "genre": "practical",
      "subType": "日記",
      "title": "開心難忘的學校旅行",
      "requirement": "今天是學校旅行日，全班同學一起到郊野公園遊玩。試寫一篇日記，記錄今天最開心的活動、午餐分享和你的感受。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：日記第一行必須「置中寫日期、星期和天氣」（例如：十月十二日　星期五　晴）；切勿寫上款、下款或書信祝頌語！",
      "outline": [
        {
          "stage": "日記格式行",
          "guide": "第一行置中寫明日期、星期與天氣（三項缺一不可）。",
          "vocab": "晴朗、和風、秋高氣爽",
          "detail": "略寫"
        },
        {
          "stage": "開首（點題）",
          "guide": "直接點出今天是期待已久的學校旅行日和地點。",
          "vocab": "期待已久、興高采烈",
          "detail": "略寫"
        },
        {
          "stage": "經過（詳寫活動）",
          "guide": "挑一項最有趣的集體遊戲或野餐經歷，寫出動作、笑聲和對話。",
          "vocab": "齊心協力、笑聲不斷、津津有味",
          "detail": "詳寫"
        },
        {
          "stage": "結尾（感受）",
          "guide": "總結今天的收穫和快樂心情，寫出小小心願。",
          "vocab": "依依不捨、心滿意足、難忘",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "秋高氣爽",
        "期待已久",
        "興高采烈",
        "齊心協力",
        "笑聲不斷",
        "津津有味",
        "依依不捨",
        "心滿意足"
      ],
      "proverbs": [
        "讀萬卷書，不如行萬里路。",
        "獨樂樂不如眾樂樂。"
      ],
      "checklist": [
        "第一行置中寫日期＋星期＋天氣",
        "沒有誤寫書信格式",
        "集中詳寫一至兩項活動",
        "結尾寫出真實感受"
      ],
      "openingTip": "萬能開首：今天是期待已久的學校旅行日，我們全班一起到郊野公園遊玩，真令我開心！",
      "endingTip": "結尾公式：回家時，大家都依依不捨，我真希望明年可以再來一次！"
    },
    {
      "id": "p3_prac_04",
      "genre": "practical",
      "subType": "日記",
      "title": "媽媽生病的一天",
      "requirement": "今天媽媽生病發燒，需要臥床休息。你主動幫忙做家務或照顧弟妹。試寫一篇日記，記錄你的經過、遇到的困難和體會。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：日記必須使用第一人稱「我」並以當天回顧語氣寫作；重點要寫出自己「怎樣關心媽媽」及「做家務的具體動作」，切勿只寫媽媽睡了多久。",
      "outline": [
        {
          "stage": "日記格式行",
          "guide": "第一行置中寫日期、星期和天氣。",
          "vocab": "陰天、微雨、涼爽",
          "detail": "略寫"
        },
        {
          "stage": "開首（起因）",
          "guide": "交代媽媽生病了，我決定成為家裏的小幫手。",
          "vocab": "擔心、主動、小幫手",
          "detail": "略寫"
        },
        {
          "stage": "經過（照顧與家務）",
          "guide": "詳寫倒溫水、抹桌或準備簡單早餐的動作與小插曲。",
          "vocab": "小心翼翼、手忙腳亂、輕手輕腳",
          "detail": "詳寫"
        },
        {
          "stage": "結尾（感受與道理）",
          "guide": "看見媽媽微笑讚賞，體會到媽媽平日照顧自己的辛勞。",
          "vocab": "辛勞、溫暖、報答",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "擔心",
        "小幫手",
        "小心翼翼",
        "手忙腳亂",
        "輕手輕腳",
        "體貼",
        "辛勞",
        "溫暖"
      ],
      "proverbs": [
        "百善孝為先。",
        "誰言寸草心，報得三春暉。"
      ],
      "checklist": [
        "第一行置中寫日期＋星期＋天氣",
        "寫出至少兩項照顧或家務動作",
        "有描寫媽媽的反應或對話",
        "結尾表達體諒與孝心"
      ],
      "openingTip": "萬能開首：今天媽媽生病了，我覺得她平日太辛苦，於是決定當她的小幫手。",
      "endingTip": "結尾公式：透過這件事，我明白了媽媽平日照顧我們是多麼辛勞，我以後一定會更乖巧！"
    },
    {
      "id": "p3_prac_05",
      "genre": "practical",
      "subType": "便條",
      "title": "提醒家人代辦事情的留言便條",
      "requirement": "你放學後要留校參加合唱團練習，回家會比平日遲一小時。你忘記帶體育服和水壺回家了，需要請爸爸或媽媽幫你先把明天要穿的校服準備好，並告訴他們你大約何時回家。試寫一張便條。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：便條格式要簡潔清楚（上款頂格加冒號、正文直接寫事、下款靠右寫姓名與日期／時間），不可像寫長信一樣加入太多冗長問候語，亦要交代清楚「為何遲歸」、「幾點回家」和「需要幫忙的事」。",
      "outline": [
        {
          "stage": "上款",
          "guide": "第一行頂格寫「爸爸：」或「媽媽：」。",
          "vocab": "爸爸、媽媽",
          "detail": "略寫"
        },
        {
          "stage": "正文：交代遲歸與原因",
          "guide": "直接說明自己放學後要留校練習合唱團，以及預計回家的時間。",
          "vocab": "參加、練習、預計",
          "detail": "略寫"
        },
        {
          "stage": "正文：請求協助事項",
          "guide": "清楚列出需要家人幫忙準備的物品（例如體育服、水壺放在書桌旁），表達禮貌和感謝。",
          "vocab": "麻煩、忘記、放好、謝謝",
          "detail": "詳寫"
        },
        {
          "stage": "下款＋日期",
          "guide": "靠右寫「兒／女　姓名」及日期時間。",
          "vocab": "兒、女、下午",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "參加",
        "練習",
        "預計",
        "麻煩",
        "準備",
        "提醒",
        "放心",
        "謝謝"
      ],
      "proverbs": [
        "凡事預則立。",
        "有禮貌的人最受歡迎。"
      ],
      "checklist": [
        "上款頂格加冒號",
        "清楚寫明遲歸原因與回家時間",
        "列出需要協助的具體事項",
        "語氣有禮貌（請、麻煩、謝謝）",
        "下款及日期時間位置正確"
      ],
      "openingTip": "萬能開首：我今天放學後要留校參加合唱團練習，大約下午五時才能回家，請您放心。",
      "endingTip": "結尾公式：真麻煩您了，謝謝！回家後我會立即完成功課。"
    },
    {
      "id": "p3_prac_06",
      "genre": "practical",
      "subType": "通告",
      "title": "學校「親子閱讀分享日」通告",
      "requirement": "學校圖書館將於下星期六舉辦「親子閱讀分享日」，歡迎三年級學生和家長參加。活動包括故事分享、書籤手作坊和好書交換。試以學校名義寫一則簡明通告。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：通告必須有「標題（置中）」、「稱呼（各位家長／同學：）」、「目的＋日期時間地點＋活動內容」、「報名方式／備註」、「發通告單位與日期」；切勿使用真實學校名稱！",
      "outline": [
        {
          "stage": "標題與稱呼",
          "guide": "第一行置中寫「通告」或活動名稱；另起一行頂格寫「各位同學及家長：」。",
          "vocab": "通告、誠邀、參與",
          "detail": "略寫"
        },
        {
          "stage": "目的與活動詳情",
          "guide": "條列寫明日期、時間、地點及三大精彩活動內容。",
          "vocab": "培養興趣、舉行、禮堂、手工",
          "detail": "詳寫"
        },
        {
          "stage": "備註與報名",
          "guide": "提醒參加者帶備一本舊書作交換，以及交回條的截止日期。",
          "vocab": "攜帶、交回、截止",
          "detail": "略寫"
        },
        {
          "stage": "署名與日期",
          "guide": "靠右寫「校務處／圖書館謹啟」（不可寫真實校名）及日期。",
          "vocab": "謹啟",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "誠邀",
        "培養",
        "舉行",
        "交換",
        "攜帶",
        "截止",
        "踴躍",
        "謹啟"
      ],
      "proverbs": [
        "書中自有黃金屋。",
        "開卷有益。"
      ],
      "checklist": [
        "標題置中清晰",
        "清楚列出日期、時間、地點",
        "完整寫出活動項目與備註",
        "沒有寫上任何真實學校名稱",
        "末尾有「謹啟」與日期"
      ],
      "openingTip": "萬能開首：為了培養同學的閱讀興趣，本校將於下星期六舉行「親子閱讀分享日」，詳情如下：",
      "endingTip": "結尾公式：請於星期三前把回條交回班主任。敬希各位踴躍參與！"
    }
  ],
  "narrative": [
    {
      "id": "p3_nar_01",
      "genre": "narrative",
      "subType": "記敘文（經歷）",
      "title": "一次和同學合作的經歷",
      "requirement": "寫一件你和同學分工合作完成任務的經歷（例如壁報設計、小組勞作或接力賽），重點寫出大家如何配合，以及合作成功後的快樂。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：必須寫出「至少兩個人的合作與分工」，如果全文只寫自己一個人做所有事就離題了！",
      "outline": [
        {
          "stage": "開首（點題）",
          "guide": "交代時間、人物、地點和要一起完成的任務。",
          "vocab": "清楚記得、難忘、任務",
          "detail": "略寫"
        },
        {
          "stage": "1. 起因「起」",
          "guide": "說明你們怎樣商量分工，各有負責的部分。",
          "vocab": "商量、分工合作、躍躍欲試",
          "detail": "略寫"
        },
        {
          "stage": "2. 經過「承、轉」",
          "guide": "詳寫途中遇到的小困難，以及你們怎樣互相幫助解決。",
          "vocab": "手忙腳亂、齊心協力、互相鼓勵",
          "detail": "詳寫"
        },
        {
          "stage": "3. 結果與感想「合」",
          "guide": "寫出任務成功的喜悅，並點出合作的重要性。",
          "vocab": "大功告成、喜上眉梢、團結",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "商量",
        "分工合作",
        "躍躍欲試",
        "手忙腳亂",
        "齊心協力",
        "互相鼓勵",
        "大功告成",
        "喜上眉梢"
      ],
      "proverbs": [
        "團結就是力量。",
        "三個臭皮匠，勝過一個諸葛亮。"
      ],
      "checklist": [
        "有寫出時間、地點、人物與事情",
        "清楚寫出自己和同學怎樣分工",
        "詳寫合作過程中的動作和對話",
        "結尾點明團結合作的道理"
      ],
      "openingTip": "萬能開首：上星期的視覺藝術課，老師請我們小組一起製作一張環保海報，這是我最難忘的合作經歷。",
      "endingTip": "結尾公式：正所謂「團結就是力量」，只要大家齊心協力，再難的工作也能做好！"
    },
    {
      "id": "p3_nar_02",
      "genre": "narrative",
      "subType": "記敘文（經歷）",
      "title": "一次幫助人的經歷",
      "requirement": "寫一件你主動幫助別人（例如同學、低年級妹妹或老人家）的事情。要寫清楚對方遇到甚麼困難、你怎樣伸出援手，以及事後的感受。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：切勿只寫「我幫他執好東西」便結束！要把「伸出援手的動作」和「兩人的簡單對話」寫得具體生動。",
      "outline": [
        {
          "stage": "開首（點題）",
          "guide": "點明一件令自己心裏感到溫暖的助人經歷。",
          "vocab": "印象深刻、溫暖",
          "detail": "略寫"
        },
        {
          "stage": "1. 起因「起」",
          "guide": "寫出誰遇到了困難，以及他當時著急的表情。",
          "vocab": "焦急、不知所措、眼眶泛紅",
          "detail": "略寫"
        },
        {
          "stage": "2. 經過「承、轉」",
          "guide": "詳寫你走上前安慰和幫忙的動作與說話。",
          "vocab": "連忙上前、輕聲安慰、細心",
          "detail": "詳寫"
        },
        {
          "stage": "3. 結果與感想「合」",
          "guide": "寫出對方的感謝和自己快樂的心情，引用諺語。",
          "vocab": "破涕為笑、連聲道謝、樂於助人",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "印象深刻",
        "焦急",
        "不知所措",
        "連忙上前",
        "輕聲安慰",
        "破涕為笑",
        "連聲道謝",
        "樂於助人"
      ],
      "proverbs": [
        "助人為快樂之本。",
        "贈人玫瑰，手留餘香。"
      ],
      "checklist": [
        "清楚交代誰遇到困難",
        "有寫出幫忙時的動作和對話",
        "寫出對方轉悲為喜的表情",
        "結尾引用助人相關諺語"
      ],
      "openingTip": "萬能開首：在我的成長中，有一件幫助別人的小事，一直深深印在我的腦海裏。",
      "endingTip": "結尾公式：看見他破涕為笑，我心裏暖洋洋的，真正體會到「助人為快樂之本」的道理。"
    },
    {
      "id": "p3_nar_03",
      "genre": "narrative",
      "subType": "記敘文（經歷）",
      "title": "一次先苦後甜的經歷",
      "requirement": "寫一件剛開始覺得辛苦或困難，後來堅持下去並獲得成功的經歷（例如學踏單車、學游泳或練習朗誦）。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：題目要求「先苦後甜」，文章一定要同時寫出前段的「苦／失敗／疲累」和後段的「甜／成功／喜悅」，缺一不可！",
      "outline": [
        {
          "stage": "開首（點題）",
          "guide": "用一兩句點出這件事剛開始很辛苦，但最後甜美難忘。",
          "vocab": "難以忘懷、先苦後甜",
          "detail": "略寫"
        },
        {
          "stage": "1. 起因「起」",
          "guide": "說明為甚麼決定開始學習或練習這件事。",
          "vocab": "決定、躍躍欲試、充滿期待",
          "detail": "略寫"
        },
        {
          "stage": "2. 經過「承、轉」",
          "guide": "詳寫最初遇到的挫折（苦），再寫怎樣鼓起勇氣練習並成功（甜）。",
          "vocab": "滿頭大汗、氣喘吁吁、咬緊牙關、漸漸",
          "detail": "詳寫"
        },
        {
          "stage": "3. 結果與感想「合」",
          "guide": "寫出成功後的興奮心情及明白的道理。",
          "vocab": "喜出望外、堅持到底、獲益良多",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "先苦後甜",
        "躍躍欲試",
        "滿頭大汗",
        "氣喘吁吁",
        "咬緊牙關",
        "漸漸",
        "喜出望外",
        "堅持到底"
      ],
      "proverbs": [
        "世上無難事，只怕有心人。",
        "一分耕耘，一分收穫。"
      ],
      "checklist": [
        "清楚寫出「苦」的困難與挫折",
        "清楚寫出「甜」的成功喜悅",
        "經過段有動作與心理描寫",
        "結尾點出堅持的道理"
      ],
      "openingTip": "萬能開首：學游泳的過程雖然很辛苦，但當我成功游到池邊那一刻，卻令我體會到什麼叫先苦後甜。",
      "endingTip": "結尾公式：正所謂「世上無難事，只怕有心人」，只要不放棄，辛苦後一定會有甘甜的收穫！"
    },
    {
      "id": "p3_nar_04",
      "genre": "narrative",
      "subType": "記敘文（經歷）",
      "title": "一次被稱讚的經歷",
      "requirement": "寫一件你因為做好一件事（例如誠實認錯、主動收拾課室或字體進步）而受到老師、家長或同學稱讚的經歷。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：要寫清楚「誰稱讚你」和「稱讚的話語」，切勿只寫「老師讚我好乖」就跳去結尾。",
      "outline": [
        {
          "stage": "開首（點題）",
          "guide": "說明那次受到稱讚後，自己心裏像吃了蜜糖一樣甜。",
          "vocab": "甜絲絲、自豪、難忘",
          "detail": "略寫"
        },
        {
          "stage": "1. 起因「起」",
          "guide": "交代時間、地點和你決定去做的那件好事。",
          "vocab": "主動、認真、準備",
          "detail": "略寫"
        },
        {
          "stage": "2. 經過「承、轉」",
          "guide": "詳寫你努力完成事情的過程，以及被發現並獲稱讚的一刻（寫出稱讚對話）。",
          "vocab": "一絲不苟、微笑、拍拍肩膀、稱讚",
          "detail": "詳寫"
        },
        {
          "stage": "3. 結果與感想「合」",
          "guide": "寫出自己的心情轉變和今後的期盼。",
          "vocab": "心花怒放、信心滿滿、繼續努力",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "自豪",
        "主動",
        "一絲不苟",
        "拍拍肩膀",
        "稱讚",
        "心花怒放",
        "信心滿滿",
        "繼續努力"
      ],
      "proverbs": [
        "有志者事竟成。",
        "好行為會得到大家的肯定。"
      ],
      "checklist": [
        "交代清楚是誰稱讚自己",
        "寫出具體的稱讚說話（引號對話）",
        "寫出做事時的認真動作",
        "結尾表達以後繼續努力的決心"
      ],
      "openingTip": "萬能開首：每當想起老師微笑着稱讚我的那一刻，我的心裏仍然感到甜絲絲的。",
      "endingTip": "結尾公式：這次稱讚讓我信心大增，我以後一定會繼續做一個有責任感的好孩子！"
    },
    {
      "id": "p3_nar_05",
      "genre": "narrative",
      "subType": "記敘文（校園／描寫）",
      "title": "一件難忘的校園趣事",
      "requirement": "寫一件發生在學校裏（如課室、操場或圖書館）令人忍俊不禁的趣事，把最惹笑的動作和大家的反應寫清楚。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：地點必須在「學校」，氣氛必須「有趣、惹笑或充滿驚喜」，切勿寫成吵架或令同學傷心的事。",
      "outline": [
        {
          "stage": "開首（點題）",
          "guide": "回憶一件發生在校園的趣事，引起讀者好奇。",
          "vocab": "回想起來、忍不住微笑",
          "detail": "略寫"
        },
        {
          "stage": "1. 起因「起」",
          "guide": "寫出哪一節課或小息發生這件事，大家當時的心情。",
          "vocab": "小息時、興高采烈、期待",
          "detail": "略寫"
        },
        {
          "stage": "2. 經過「承、轉」",
          "guide": "詳寫出現意想不到笑點的一瞬間，寫出動作、聲音與全班笑聲。",
          "vocab": "目不轉睛、意想不到、哈哈大笑、手舞足蹈",
          "detail": "詳寫"
        },
        {
          "stage": "3. 結果與感想「合」",
          "guide": "交代下課後的餘韻，總結校園生活多姿多彩。",
          "vocab": "依依不捨、多姿多彩、快樂時光",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "忍不住微笑",
        "興高采烈",
        "目不轉睛",
        "意想不到",
        "哈哈大笑",
        "手舞足蹈",
        "依依不捨",
        "多姿多彩"
      ],
      "proverbs": [
        "笑一笑，十年少。",
        "獨樂樂不如眾樂樂。"
      ],
      "checklist": [
        "地點明確在學校",
        "有寫出令全班發笑的關鍵畫面",
        "運用了至少一個生動的動作詞語",
        "結尾流露對校園生活的喜愛"
      ],
      "openingTip": "萬能開首：每當回想起上星期那件校園趣事，我還是會忍不住哈哈大笑。",
      "endingTip": "結尾公式：下課鐘聲響起了，笑聲仍在課室裏迴盪。我的校園生活真是多姿多彩啊！"
    },
    {
      "id": "p3_nar_06",
      "genre": "narrative",
      "subType": "記敘文（遊記）",
      "title": "一次愉快的郊野公園遊記",
      "requirement": "寫一次假日和家人到香港郊野公園遊玩的經歷，按「出發 → 遊玩見聞 → 感受」的順序寫下看見的景色和最開心的活動。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：遊記要按「時間和遊覽順序」寫，重點描寫公園的景色（綠樹、花草、小鳥）和活動，切勿只寫坐了多久巴士。",
      "outline": [
        {
          "stage": "開首（原因＋地點）",
          "guide": "交代時間、天氣、人物及前往的郊野公園名稱。",
          "vocab": "風和日麗、一家人、郊遊",
          "detail": "略寫"
        },
        {
          "stage": "1. 到達見聞",
          "guide": "簡寫到達後看見的風景、聽見的聲音或聞到的花香。",
          "vocab": "鳥語花香、綠草如茵、清新",
          "detail": "略寫"
        },
        {
          "stage": "2. 詳寫活動",
          "guide": "集中寫最愉快的一項活動（如野餐、放風箏或觀察昆蟲）。",
          "vocab": "自由自在、追逐、興高采烈、津津有味",
          "detail": "詳寫"
        },
        {
          "stage": "3. 結尾與感受",
          "guide": "寫出黃昏回家時依依不捨的心情與收穫。",
          "vocab": "樂而忘返、親近大自然、依依不捨",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "風和日麗",
        "鳥語花香",
        "綠草如茵",
        "清新",
        "自由自在",
        "興高采烈",
        "樂而忘返",
        "親近大自然"
      ],
      "proverbs": [
        "讀萬卷書，不如行萬里路。",
        "大自然是最好的老師。"
      ],
      "checklist": [
        "按時間與遊覽順序寫作",
        "加入視覺、聽覺或嗅覺景物描寫",
        "有寫出與家人一起的快樂活動",
        "結尾寫出感受與期盼"
      ],
      "openingTip": "萬能開首：上星期日風和日麗，爸爸媽媽帶我到郊野公園遊玩，讓我們度過了愉快的一天。",
      "endingTip": "結尾公式：黃昏到了，我們依依不捨地踏上歸途。這次郊遊讓我樂而忘返！"
    }
  ],
  "expository": [
    {
      "id": "p3_exp_01",
      "genre": "expository",
      "subType": "說明文（事物）",
      "title": "我最喜愛的動物",
      "methods": "舉例子、列數字、打比方",
      "requirement": "選擇一種你最喜愛的動物（例如小貓、小狗、兔子或熊貓），介紹牠的外形特徵、生活習性和飲食習慣。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：說明文重點是「客觀介紹動物的特點」，切勿寫成整篇都是自己去公園玩的故事！記得用上至少兩種說明方法。",
      "outline": [
        {
          "stage": "第一段：總起點題",
          "guide": "點明你最喜愛的動物是什麼，用設問或比喻引入。",
          "vocab": "可愛、機靈、受人喜愛",
          "detail": "略寫"
        },
        {
          "stage": "第二段：外形特徵",
          "guide": "介紹身體大小、毛色、眼睛、耳朵或尾巴（可用打比方與列數字）。",
          "vocab": "毛茸茸、烏黑明亮、像……一樣",
          "detail": "詳寫"
        },
        {
          "stage": "第三段：習性與飲食",
          "guide": "說明牠平常喜歡吃什麼、做什麼（可用舉例子）。",
          "vocab": "愛吃、活潑、敏捷、例如",
          "detail": "詳寫"
        },
        {
          "stage": "第四段：總結呼應",
          "guide": "總結牠給人們帶來什麼快樂，表達你喜愛和愛護動物的心。",
          "vocab": "忠實、愛護、好朋友",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "毛茸茸",
        "烏黑明亮",
        "機靈",
        "活潑",
        "敏捷",
        "例如",
        "忠實",
        "愛護"
      ],
      "proverbs": [
        "動物是人類的好朋友。",
        "愛護動物，人人有責。"
      ],
      "checklist": [
        "有介紹動物的外形特徵",
        "有介紹生活習性或飲食習慣",
        "運用了至少兩種說明方法（如打比方、列數字、舉例子）",
        "語氣客觀清晰，沒有變成純故事"
      ],
      "openingTip": "萬能開首：圓圓的臉、長長的耳朵，牠是誰呢？沒錯，我最喜愛的動物就是可愛的小兔子！",
      "endingTip": "結尾公式：總括而言，小兔子既溫馴又可愛，是我們人類的好朋友，我們應該好好愛護牠。"
    },
    {
      "id": "p3_exp_02",
      "genre": "expository",
      "subType": "說明文（事物）",
      "title": "一種有趣的水果",
      "methods": "打比方、作比較、舉例子",
      "requirement": "選擇一種你熟悉的水果（例如士多啤梨、西瓜、火龍果或橙），說明它的外觀顏色、氣味口感、吃法與營養好處。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：不要只寫「好好吃」！要運用感官（眼看、鼻聞、口嚐）和說明方法（例如把它比作燈籠或皮球）讓讀者好像親眼看見一樣。",
      "outline": [
        {
          "stage": "第一段：總起點題",
          "guide": "用謎語式設問或直接點出水果名稱。",
          "vocab": "鮮豔、清香、消暑",
          "detail": "略寫"
        },
        {
          "stage": "第二段：外觀與切開樣子",
          "guide": "寫果皮顏色、形狀及果肉特點（可用打比方）。",
          "vocab": "圓滾滾、晶瑩剔透、彷彿",
          "detail": "詳寫"
        },
        {
          "stage": "第三段：味道與營養",
          "guide": "寫吃起來的口感、多樣吃法（如做果汁）和營養好處（可用舉例子）。",
          "vocab": "香甜多汁、清爽、維生素",
          "detail": "詳寫"
        },
        {
          "stage": "第四段：總結呼應",
          "guide": "總結這種水果的受歡迎程度，呼籲大家多吃健康水果。",
          "vocab": "益處、健康、喜愛",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "鮮豔",
        "圓滾滾",
        "晶瑩剔透",
        "香甜多汁",
        "清爽",
        "維生素",
        "消暑",
        "健康"
      ],
      "proverbs": [
        "一日一蘋果，醫生遠離我。",
        "均衡飲食，身體健康。"
      ],
      "checklist": [
        "寫清楚水果的外觀和顏色",
        "描寫了氣味、味道或口感",
        "提及它的吃法或營養價值",
        "運用了打比方或舉例子等說明方法"
      ],
      "openingTip": "萬能開首：在眾多水果之中，我最喜愛的是夏天常見的西瓜，它既好看又解渴。",
      "endingTip": "結尾公式：總括而言，西瓜營養豐富又香甜多汁，希望大家平日也多吃新鮮水果！"
    },
    {
      "id": "p3_exp_03",
      "genre": "expository",
      "subType": "說明文（方法）",
      "title": "如何照顧我的小寵物",
      "methods": "分類別、舉例子、列數字",
      "requirement": "小動物需要主人細心照顧才能健康成長。試寫一篇說明文，介紹照顧小寵物（例如小狗、倉鼠或金魚）的幾個主要方法。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：題目是「如何照顧」（方法類說明文），必須分點說明具體做法（如餵食、清潔、陪伴），切勿變成純粹介紹寵物可愛！",
      "outline": [
        {
          "stage": "第一段：總起點題",
          "guide": "指出養寵物需要愛心與責任，引出以下照顧方法。",
          "vocab": "責任、細心、健康成長",
          "detail": "略寫"
        },
        {
          "stage": "第二段：飲食與清潔",
          "guide": "說明怎樣定時餵食、換清水及保持居住環境乾淨（可用列數字）。",
          "vocab": "定時、新鮮、每天、清潔",
          "detail": "詳寫"
        },
        {
          "stage": "第三段：運動與陪伴",
          "guide": "說明怎樣陪牠玩耍或觀察牠的身體狀況（可用舉例子）。",
          "vocab": "陪伴、運動、關心、例如",
          "detail": "詳寫"
        },
        {
          "stage": "第四段：總結呼應",
          "guide": "總結照顧寵物的重點，呼籲大家做個負責任的主人。",
          "vocab": "總括而言、負責任、珍惜",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "責任",
        "細心",
        "定時",
        "新鮮",
        "清潔",
        "陪伴",
        "例如",
        "負責任"
      ],
      "proverbs": [
        "愛護生命，從小做起。",
        "照顧寵物，需要愛心與耐性。"
      ],
      "checklist": [
        "有分條或分段說明具體照顧方法",
        "使用「首先、其次、最後」等連接詞",
        "運用了列數字或舉例子說明方法",
        "結尾有呼籲大家做負責任的主人"
      ],
      "openingTip": "萬能開首：養寵物不但很有趣，也是一份責任。那麼，我們應該如何好好照顧小寵物呢？",
      "endingTip": "結尾公式：總括而言，只要我們定時餵食、保持清潔並多陪伴牠，小寵物一定能健康快樂地成長！"
    },
    {
      "id": "p3_exp_04",
      "genre": "expository",
      "subType": "說明文（方法）",
      "title": "如何在生活中愛護環境",
      "methods": "舉例子、列數字、分類別",
      "requirement": "地球是我們共同的家園。試寫一篇說明文，從「家居生活」和「學校日常」方面，說明小學生可以如何從小事做起實踐環保。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：要寫「小學生做得到的具體環保行動」，例如關燈、帶水壺、廢物分類，切勿寫太抽象的大口號。",
      "outline": [
        {
          "stage": "第一段：總起點題",
          "guide": "由保護地球的現況引入，提出「我們可從小事做起實踐環保」。",
          "vocab": "家園、珍貴、實際行動",
          "detail": "略寫"
        },
        {
          "stage": "第二段：在家居生活",
          "guide": "說明節約用電、用水的方法（可用舉例子）。",
          "vocab": "首先、節約、關掉、水龍頭",
          "detail": "詳寫"
        },
        {
          "stage": "第三段：在學校與外出",
          "guide": "說明自備水壺、減少使用即棄塑膠及做好廢物分類。",
          "vocab": "其次、自備、分類回收、減少",
          "detail": "詳寫"
        },
        {
          "stage": "第四段：總結呼應",
          "guide": "總結環保的重要性，發出簡單呼籲。",
          "vocab": "總括而言、保護地球、貢獻力量",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "家園",
        "實際行動",
        "節約",
        "關掉",
        "自備",
        "分類回收",
        "減少",
        "保護地球"
      ],
      "proverbs": [
        "愛護環境，人人有責。",
        "千里之行，始於足下。"
      ],
      "checklist": [
        "清楚分出家居及學校／外出兩個層面",
        "每個做法都很具體可行",
        "使用連接詞令段落清晰",
        "結尾包含環保呼籲"
      ],
      "openingTip": "萬能開首：地球是我們唯一的家園，但垃圾愈來愈多。那麼，我們小學生可以怎樣在生活中愛護環境呢？",
      "endingTip": "結尾公式：總括而言，環保並不困難。你願意由今天開始，一起保護地球嗎？"
    },
    {
      "id": "p3_exp_05",
      "genre": "expository",
      "subType": "說明文（好處）",
      "title": "做運動的好處",
      "methods": "舉例子、作比較、列數字",
      "requirement": "你喜歡做運動嗎？試寫一篇說明文，從「身體健康」和「心情愉快」兩方面，說明小學生每天做運動有什麼好處。（200–250 字，包括標點符號）",
      "wordRange": "200–250 字",
      "gridRows": 15,
      "gridTotal": 300,
      "gridLabel": "250–300 格",
      "trapNote": "審題避雷：題目問「好處」，不要只介紹某一種運動的規則；每段要先寫一句中心句，再舉例子支持。",
      "outline": [
        {
          "stage": "第一段：總起點題",
          "guide": "指出運動對成長非常重要，帶出下文兩大好處。",
          "vocab": "強壯、益處、重要",
          "detail": "略寫"
        },
        {
          "stage": "第二段：強身健體",
          "guide": "說明運動能增強體力、少生病（可用作比較或舉例子）。",
          "vocab": "增強、免疫力、精力充沛、例如",
          "detail": "詳寫"
        },
        {
          "stage": "第三段：心情開朗與交友",
          "guide": "說明做運動可放鬆心情，也能認識志同道合的朋友。",
          "vocab": "放鬆、愉快、團隊精神、合作",
          "detail": "詳寫"
        },
        {
          "stage": "第四段：總結呼應",
          "guide": "總結運動的好處，鼓勵同學每天抽時間運動。",
          "vocab": "總括而言、習慣、鼓勵",
          "detail": "略寫"
        }
      ],
      "vocab": [
        "強壯",
        "增強",
        "精力充沛",
        "放鬆",
        "團隊精神",
        "益處",
        "習慣",
        "鼓勵"
      ],
      "proverbs": [
        "生命在於運動。",
        "每天運動一小時，健康快樂一輩子。"
      ],
      "checklist": [
        "有清楚的中心句帶出每段好處",
        "運用了舉例子或作比較等說明方法",
        "能兼顧身體和心理兩方面",
        "結尾鼓勵大家多做運動"
      ],
      "openingTip": "萬能開首：近年大家都愈來愈重視健康，而每天做運動就是保持身心健康的好方法。",
      "endingTip": "結尾公式：總括而言，做運動既能強健身體，又能令我們心情開朗。大家一起養成運動的好習慣吧！"
    }
  ]
};
  // END P3_CHI_WRITING_BANK

  window.CURRICULUM_P3 = {
    grade: 'p3',
    gradeLabel: '三年級',
    chi: {
      dimensions: [
        { key: 'textbook', title: '識字加油站（單元1–5・共58詞・不供詞）', icon: '🀄' },
        { key: 'workbook', title: '作業語文知識與漢語拼音專項', icon: '📝' },
        { key: 'idiom', title: '躍思《100個小學生必學成語》（8大法寶＋延伸反義詞・供詞選填）', icon: '🏮' },
        { key: 'lessons', title: '課本課次補充（三上第1–16課・單課自由跳選）', icon: '📖' }
      ],
      vocabUnits: [
        { id: 'u1', unit: 1, label: '單元一（10詞・第1–2課）', defaultChecked: true },
        { id: 'u2', unit: 2, label: '單元二（12詞・第3–4課）', defaultChecked: true },
        { id: 'u3', unit: 3, label: '單元三（12詞・第7–8課）', defaultChecked: false },
        { id: 'u4', unit: 4, label: '單元四（10詞・第9–10課）', defaultChecked: false },
        { id: 'u5', unit: 5, label: '單元五（14詞・第13–14課）', defaultChecked: false }
      ],
      pinyinModes: [
        { id: 'pinyin_write', label: '🔊 漢語拼音：看拼音寫白話文（原模式・附朗讀）', defaultChecked: false },
        { id: 'pinyin_fill', label: '✍️ 漢語拼音：看白話文寫拼音（逆向・兼容數字標調）', defaultChecked: false },
        { id: 'pinyin_mc', label: '🗣️ 漢語拼音：看白話文選拼音（逆向・4選1防洩漏）', defaultChecked: false }
      ],
      pinyinBank: P3_CHI_PINYIN_BANK,
      termExamPreset: P3_TERM_EXAM_PRESET,
      writingBank: P3_CHI_WRITING_BANK,
      textbook: P3_CHI_TEXTBOOK_LESSONS,
      workbook: P3_CHI_WORKBOOK,
      idiom: YUESI_100_IDIOMS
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
      pools: P3_ENG_POOLS,
      vocabBankPool: {"schemaVersion":"1.0","id":"BANK-P3_ENG-VOCAB-POOL","grade":"P3","subject":"English","title":"小學模擬練習卷","description":"P.3 English Exam Vocabulary List (不供詞填充・18詞×5句=90題)","hide_school_name":true,"strict_scoring":true,"no_word_bank":true,"replenish_threshold":0.8,"prompts_per_word_target":5,"total_words":18,"total_items":90,"target_words":["bottles","soft drink cans","Christmas","Mid-Autumn","turn off","goldfish","pick up","February","hamster","parrot","turtle","cage","sandwich","recycling","lanterns","mooncakes","sheep","strawberries"],"items":[{"question_id":"P3-V-01-bottles-R1","target_word":"bottles","prompt":"Please rinse the empty water __________________ before putting them into the recycling bin.","answer":"bottles","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-01-bottles-R2","target_word":"bottles","prompt":"After the sports day, our class collected thirty plastic __________________ in the playground.","answer":"bottles","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-01-bottles-R3","target_word":"bottles","prompt":"My grandmother reuses clean glass __________________ to store homemade lemon honey.","answer":"bottles","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-01-bottles-R4","target_word":"bottles","prompt":"Do not throw juice __________________ into the sea because they hurt turtles and fish.","answer":"bottles","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-01-bottles-R5","target_word":"bottles","prompt":"Dad tied the old milk __________________ into a bag and took them to the collection point.","answer":"bottles","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-02-soft_drink_cans-R1","target_word":"soft drink cans","prompt":"Remember to flatten empty __________________ so they take up less space in the blue bin.","answer":"soft drink cans","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-02-soft_drink_cans-R2","target_word":"soft drink cans","prompt":"At the recycling station, metal __________________ are sorted separately from paper and glass.","answer":"soft drink cans","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-02-soft_drink_cans-R3","target_word":"soft drink cans","prompt":"The students used recycled __________________ to make shiny pencil holders for Art class.","answer":"soft drink cans","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-02-soft_drink_cans-R4","target_word":"soft drink cans","prompt":"Ben drank two colas at the party and put both __________________ into the metal bin.","answer":"soft drink cans","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-02-soft_drink_cans-R5","target_word":"soft drink cans","prompt":"Never leave aluminium __________________ on the hiking trail after a picnic.","answer":"soft drink cans","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-03-christmas-R1","target_word":"Christmas","prompt":"Every December, families decorate tall pine trees with lights to celebrate __________________.","answer":"Christmas","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-03-christmas-R2","target_word":"Christmas","prompt":"Children hang colourful stockings by their beds on __________________ Eve hoping for presents.","answer":"Christmas","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-03-christmas-R3","target_word":"Christmas","prompt":"Our choir sings joyful carols in the shopping mall during the __________________ holidays.","answer":"Christmas","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-03-christmas-R4","target_word":"Christmas","prompt":"Grandma bakes a rich fruit cake and sends greeting cards to relatives before __________________.","answer":"Christmas","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-03-christmas-R5","target_word":"Christmas","prompt":"Santa Claus wears a red coat and delivers gifts at __________________ in winter.","answer":"Christmas","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-04-mid_autumn-R1","target_word":"Mid-Autumn","prompt":"During the __________________ Festival, people admire the bright round moon in the park.","answer":"Mid-Autumn","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-04-mid_autumn-R2","target_word":"Mid-Autumn","prompt":"Every autumn, my family eats sweet lotus seed cakes to celebrate the __________________ Festival.","answer":"Mid-Autumn","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-04-mid_autumn-R3","target_word":"Mid-Autumn","prompt":"Children love playing with glowing rabbit lanterns at the __________________ gathering.","answer":"Mid-Autumn","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-04-mid_autumn-R4","target_word":"Mid-Autumn","prompt":"On __________________ night, we sit on the balcony eating pomelos and telling folk stories.","answer":"Mid-Autumn","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-04-mid_autumn-R5","target_word":"Mid-Autumn","prompt":"Schools hold lantern-making competitions every September before the __________________ holiday.","answer":"Mid-Autumn","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-05-turn_off-R1","target_word":"turn off","prompt":"Please __________________ the air conditioner when nobody is inside the study room.","answer":"turn off","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-05-turn_off-R2","target_word":"turn off","prompt":"To save electricity at home, we should __________________ the television before going to sleep.","answer":"turn off","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-05-turn_off-R3","target_word":"turn off","prompt":"Always __________________ the tap tightly while brushing your teeth so water is not wasted.","answer":"turn off","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-05-turn_off-R4","target_word":"turn off","prompt":"Before leaving the library, the monitor reminded us to __________________ every fan.","answer":"turn off","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-05-turn_off-R5","target_word":"turn off","prompt":"My sister helps protect the Earth because she remembers to __________________ the lamp in the morning.","answer":"turn off","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-06-goldfish-R1","target_word":"goldfish","prompt":"Tim feeds his shiny orange __________________ a tiny pinch of flakes every morning.","answer":"goldfish","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-06-goldfish-R2","target_word":"goldfish","prompt":"The pet shop keeps a dozen small __________________ swimming inside a clean glass tank.","answer":"goldfish","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-06-goldfish-R3","target_word":"goldfish","prompt":"Remember to change part of the water weekly so your __________________ stays healthy.","answer":"goldfish","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-06-goldfish-R4","target_word":"goldfish","prompt":"Lucy smiled as her favourite __________________ blew bubbles near the green water plant.","answer":"goldfish","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-06-goldfish-R5","target_word":"goldfish","prompt":"Unlike a puppy, a quiet __________________ does not need to go for a walk in the park.","answer":"goldfish","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-07-pick_up-R1","target_word":"pick up","prompt":"After recess, two monitors stayed behind to __________________ the wrappers on the floor.","answer":"pick up","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-07-pick_up-R2","target_word":"pick up","prompt":"Please __________________ your scattered crayons before Mum sweeps the living room.","answer":"pick up","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-07-pick_up-R3","target_word":"pick up","prompt":"Kind volunteers visit the beach every Sunday to __________________ plastic litter from the sand.","answer":"pick up","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-07-pick_up-R4","target_word":"pick up","prompt":"If you drop a book in the corridor, you should __________________ it straight away.","answer":"pick up","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-07-pick_up-R5","target_word":"pick up","prompt":"Our teacher praised Leo for helping to __________________ the fallen leaves in the garden.","answer":"pick up","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-08-february-R1","target_word":"February","prompt":"The shortest month of the year is __________________, which has 28 or 29 days.","answer":"February","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-08-february-R2","target_word":"February","prompt":"Chinese New Year often falls in late January or early __________________.","answer":"February","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-08-february-R3","target_word":"February","prompt":"My cousin was born on the fourteenth of __________________, right after January.","answer":"February","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-08-february-R4","target_word":"February","prompt":"In leap years, calendars show an extra twenty-ninth day in __________________.","answer":"February","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-08-february-R5","target_word":"February","prompt":"After winter break ends in January, our second school term continues through __________________.","answer":"February","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-09-hamster-R1","target_word":"hamster","prompt":"My tiny brown __________________ loves running on its plastic wheel late at night.","answer":"hamster","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-09-hamster-R2","target_word":"hamster","prompt":"Don’t forget to put fresh sunflower seeds inside the bowl for your furry __________________.","answer":"hamster","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-09-hamster-R3","target_word":"hamster","prompt":"A pet __________________ stores extra food inside its soft, round cheeks.","answer":"hamster","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-09-hamster-R4","target_word":"hamster","prompt":"We line the bottom of our __________________’s home with clean wood shavings every week.","answer":"hamster","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-09-hamster-R5","target_word":"hamster","prompt":"The small __________________ curled up inside a tissue nest to take an afternoon nap.","answer":"hamster","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-10-parrot-R1","target_word":"parrot","prompt":"The bright green __________________ at the park can copy greetings like “Hello!”","answer":"parrot","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-10-parrot-R2","target_word":"parrot","prompt":"Mr. Chan teaches his clever __________________ to whistle short tunes after breakfast.","answer":"parrot","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-10-parrot-R3","target_word":"parrot","prompt":"A colourful __________________ uses its strong curved beak to crack open hard nuts.","answer":"parrot","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-10-parrot-R4","target_word":"parrot","prompt":"Look at the feathers on that tropical __________________ — they are red, yellow and blue!","answer":"parrot","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-10-parrot-R5","target_word":"parrot","prompt":"At the zoo show, a trained __________________ flew down and perched on the keeper’s shoulder.","answer":"parrot","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-11-turtle-R1","target_word":"turtle","prompt":"The green __________________ pulled its head safely inside its hard shell when startled.","answer":"turtle","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-11-turtle-R2","target_word":"turtle","prompt":"Our class watched a pet __________________ crawl slowly toward a fresh piece of lettuce.","answer":"turtle","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-11-turtle-R3","target_word":"turtle","prompt":"Give your water __________________ a sunny dry rock where it can rest after swimming.","answer":"turtle","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-11-turtle-R4","target_word":"turtle","prompt":"On the beach video, a baby sea __________________ hurried across the sand to the waves.","answer":"turtle","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-11-turtle-R5","target_word":"turtle","prompt":"A healthy __________________ moves gently in shallow water and enjoys leafy vegetables.","answer":"turtle","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-12-cage-R1","target_word":"cage","prompt":"Every Saturday morning, Amy washes the bars of her bird’s __________________ with warm water.","answer":"cage","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-12-cage-R2","target_word":"cage","prompt":"Please close the little wire door of the __________________ so the bunny cannot hop out.","answer":"cage","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-12-cage-R3","target_word":"cage","prompt":"Put a clean water bottle and a wooden chew toy inside the pet’s __________________.","answer":"cage","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-12-cage-R4","target_word":"cage","prompt":"When cleaning the hamster’s __________________, place the pet safely inside a carrier box.","answer":"cage","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-12-cage-R5","target_word":"cage","prompt":"The vet checked that the metal __________________ had plenty of fresh air and space.","answer":"cage","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-13-sandwich-R1","target_word":"sandwich","prompt":"Mum packed a fresh egg-and-tomato __________________ inside my blue lunch box.","answer":"sandwich","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-13-sandwich-R2","target_word":"sandwich","prompt":"For breakfast today, I spread peanut butter between two slices of bread to make a __________________.","answer":"sandwich","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-13-sandwich-R3","target_word":"sandwich","prompt":"At the picnic mat, Zoe happily shared half of her tuna __________________ with her best friend.","answer":"sandwich","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-13-sandwich-R4","target_word":"sandwich","prompt":"The café toasted a crispy cheese __________________ and served it with apple juice.","answer":"sandwich","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-13-sandwich-R5","target_word":"sandwich","prompt":"Cut the ham __________________ into four neat triangles before putting it on the plate.","answer":"sandwich","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-14-recycling-R1","target_word":"recycling","prompt":"Our school places three coloured bins near the gate to encourage __________________.","answer":"recycling","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-14-recycling-R2","target_word":"recycling","prompt":"Sorting paper, metal and plastic at home makes community __________________ much easier.","answer":"recycling","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-14-recycling-R3","target_word":"recycling","prompt":"The green club painted posters about __________________ to teach younger pupils how to save Earth.","answer":"recycling","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-14-recycling-R4","target_word":"recycling","prompt":"Old newspapers should be tied together and sent to the __________________ centre on Friday.","answer":"recycling","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-14-recycling-R5","target_word":"recycling","prompt":"Teaching children the habit of __________________ helps reduce the waste sent to landfills.","answer":"recycling","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-15-lanterns-R1","target_word":"lanterns","prompt":"On the festival evening, the park glowed brightly with hundreds of paper __________________.","answer":"lanterns","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-15-lanterns-R2","target_word":"lanterns","prompt":"Grandpa showed us how to fold colourful cellophane into star-shaped __________________.","answer":"lanterns","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-15-lanterns-R3","target_word":"lanterns","prompt":"Happy children carried shining __________________ while strolling slowly along the harbourfront.","answer":"lanterns","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-15-lanterns-R4","target_word":"lanterns","prompt":"Red silk __________________ hang outside every shop door during Lunar New Year celebrations.","answer":"lanterns","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-15-lanterns-R5","target_word":"lanterns","prompt":"We switched on the tiny LED lights inside our handmade __________________ before going out.","answer":"lanterns","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-16-mooncakes-R1","target_word":"mooncakes","prompt":"During Mid-Autumn gatherings, families slice round sweet __________________ into small wedges.","answer":"mooncakes","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-16-mooncakes-R2","target_word":"mooncakes","prompt":"My uncle brought a tin box of snowy-skin __________________ from the bakery as a gift.","answer":"mooncakes","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-16-mooncakes-R3","target_word":"mooncakes","prompt":"Children drink hot Chinese tea so rich yolk __________________ do not taste too heavy.","answer":"mooncakes","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-16-mooncakes-R4","target_word":"mooncakes","prompt":"Traditional bakeries start selling lotus-paste __________________ weeks before the harvest moon.","answer":"mooncakes","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-16-mooncakes-R5","target_word":"mooncakes","prompt":"We shared four mini chocolate __________________ with our neighbours on the rooftop.","answer":"mooncakes","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-17-sheep-R1","target_word":"sheep","prompt":"A thick white flock of __________________ grazed quietly on the grassy hillside.","answer":"sheep","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-17-sheep-R2","target_word":"sheep","prompt":"The farmer shears the soft wool from each __________________ once every warm spring.","answer":"sheep","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-17-sheep-R3","target_word":"sheep","prompt":"In the storybook, the little shepherd counted twelve __________________ returning to the barn.","answer":"sheep","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-17-sheep-R4","target_word":"sheep","prompt":"Our winter jumpers are knitted from warm fleece taken from healthy __________________.","answer":"sheep","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-17-sheep-R5","target_word":"sheep","prompt":"At the farm visit, children fed green grass to a friendly mother __________________ and her lamb.","answer":"sheep","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-18-strawberries-R1","target_word":"strawberries","prompt":"Last weekend, we picked baskets of sweet red __________________ at the organic farm.","answer":"strawberries","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-18-strawberries-R2","target_word":"strawberries","prompt":"Mum sliced fresh __________________ and placed them on top of the birthday cream cake.","answer":"strawberries","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-18-strawberries-R3","target_word":"strawberries","prompt":"Blending cold milk, honey and ripe __________________ makes a tasty pink smoothie.","answer":"strawberries","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-18-strawberries-R4","target_word":"strawberries","prompt":"Wash the juicy __________________ carefully under running water before eating them.","answer":"strawberries","marks":2,"strict_scoring":true,"used":false},{"question_id":"P3-V-18-strawberries-R5","target_word":"strawberries","prompt":"The baker added tiny pieces of dried __________________ to the morning yoghurt bowl.","answer":"strawberries","marks":2,"strict_scoring":true,"used":false}]},
      finalExamMock: {"id":"MOCK-P3_ENG-FINAL-2027","title":"小學模擬練習卷 (P.3 English First Term Final Mock Exam)","subject":"English","grade":"P3","term":"First Term Final","time_allowed_minutes":45,"full_marks":100,"hide_school_name":true,"sections":[{"section_id":"A","title":"Part A: Vocabulary (No word bank)","instructions":"Fill in the blanks with the correct words from the Exam Vocabulary List. Spell numbers in full where needed.","marks":16,"questions":[{"number":1,"type":"fill_in_the_blank","prompt":"We should put used __________________ and __________________ into the recycling bins to protect the Earth.","answer":["bottles","soft drink cans"],"marks":4,"strict_scoring":true},{"number":2,"type":"fill_in_the_blank","prompt":"At __________________ in December, children hang streamers and exchange presents with their friends.","answer":"Christmas","marks":2,"strict_scoring":true},{"number":3,"type":"fill_in_the_blank","prompt":"My favourite festival is the __________________ Festival. I like to play with lanterns and eat mooncakes.","answer":"Mid-Autumn","marks":2,"strict_scoring":true},{"number":4,"type":"fill_in_the_blank","prompt":"Remember to __________________ the lights before you leave the classroom.","answer":"turn off","marks":2,"strict_scoring":true},{"number":5,"type":"fill_in_the_blank","prompt":"Alice has a cute pet __________________ that swims in a glass bowl.","answer":"goldfish","marks":2,"strict_scoring":true},{"number":6,"type":"fill_in_the_blank","prompt":"Please __________________ the rubbish on the floor and put it in the bin.","answer":"pick up","marks":2,"strict_scoring":true},{"number":7,"type":"fill_in_the_blank","prompt":"The month after January is __________________.","answer":"February","marks":2,"strict_scoring":true}]},{"section_id":"B","title":"Part B: Numbers, Height & Weight","instructions":"Complete the answers in full words (spell out all numbers and units).","marks":12,"questions":[{"number":1,"type":"short_answer","prompt":"How tall is Andy? (102 cm)","answer":"He is one hundred and two centimetres tall.","marks":4,"strict_scoring":true},{"number":2,"type":"short_answer","prompt":"How heavy is the dog? (18 kg)","answer":"It weighs eighteen kilograms.","marks":4,"strict_scoring":true},{"number":3,"type":"short_answer","prompt":"How heavy is the hamster? (95 g)","answer":"It weighs ninety-five grams.","marks":4,"strict_scoring":true}]},{"section_id":"C","title":"Part C: Grammar — Units 1–5","instructions":"Fill in the blanks with the correct words (do/does, and/but, many/much, a few/a little, in/on/at, partitives).","marks":20,"questions":[{"number":1,"type":"fill_in_the_blank","prompt":"Where __________________ these mangoes come from? They come from Thailand.","answer":"do","marks":2},{"number":2,"type":"fill_in_the_blank","prompt":"Where __________________ this tea come from? It comes from Japan.","answer":"does","marks":2},{"number":3,"type":"fill_in_the_blank","prompt":"I like apples __________________ I do not like oranges.","answer":"but","marks":2},{"number":4,"type":"fill_in_the_blank","prompt":"How __________________ milk is there? There is __________________ milk in the fridge.","answer":["much","a little"],"marks":4},{"number":5,"type":"fill_in_the_blank","prompt":"How __________________ biscuits are there? There are __________________ biscuits in the packet.","answer":["many","a few"],"marks":4},{"number":6,"type":"fill_in_the_blank","prompt":"Mum bought a __________________ of milk and a __________________ of chips at the supermarket.","answer":["carton","packet"],"marks":2},{"number":7,"type":"fill_in_the_blank","prompt":"Easter is usually __________________ April.","answer":"in","marks":2},{"number":8,"type":"fill_in_the_blank","prompt":"Our English exam starts __________________ nine o'clock __________________ Monday morning.","answer":["at","on"],"marks":2}]},{"section_id":"D","title":"Part D: Mixed Tenses & Verb Forms","instructions":"Fill in the blanks with the correct form of the verbs in brackets.","marks":20,"questions":[{"number":1,"type":"fill_in_the_blank","prompt":"Listen! Mary __________________ (sing) in the music room.","answer":"is singing","marks":2},{"number":2,"type":"fill_in_the_blank","prompt":"Tom always __________________ (catch) the bus at seven o'clock.","answer":"catches","marks":2},{"number":3,"type":"fill_in_the_blank","prompt":"Look! Mr. Chan __________________ (run) in the playground.","answer":"is running","marks":2},{"number":4,"type":"fill_in_the_blank","prompt":"My sister __________________ (study) every evening, but she __________________ (not / play) computer games.","answer":["studies","does not play"],"marks":4},{"number":5,"type":"fill_in_the_blank","prompt":"Joe enjoys __________________ (draw) animals in his free time.","answer":"drawing","marks":2},{"number":6,"type":"fill_in_the_blank","prompt":"Alice wants to __________________ (eat) pizza for dinner.","answer":"eat","marks":2},{"number":7,"type":"fill_in_the_blank","prompt":"You must __________________ (keep) quiet in the library.","answer":"keep","marks":2},{"number":8,"type":"fill_in_the_blank","prompt":"Joe and his mother __________________ (dance) now.","answer":"are dancing","marks":2},{"number":9,"type":"fill_in_the_blank","prompt":"They __________________ (not / eat) meat on Fridays.","answer":"do not eat","marks":2}]},{"section_id":"E","title":"Part E: Frequency Adverbs","instructions":"Read the weekly table and answer with always, usually, often, sometimes, seldom, or never. (Alice: Brush the dog 7/7 days; Feed the dog 7/7; Walk the dog 5/7; Give the dog a bath 1/7; Play with the dog 0/7)","marks":12,"questions":[{"number":1,"type":"short_answer","prompt":"How often does Alice brush the dog?","answer":"She always brushes the dog.","marks":3},{"number":2,"type":"short_answer","prompt":"How often does Alice walk the dog?","answer":"She often walks the dog.","marks":3},{"number":3,"type":"short_answer","prompt":"How often does Alice give the dog a bath?","answer":"She seldom gives the dog a bath.","marks":3},{"number":4,"type":"short_answer","prompt":"How often does Alice play with the dog?","answer":"She never plays with the dog.","marks":3}]},{"section_id":"F","title":"Part F: Reading Comprehension & Reader (The Lost Key)","instructions":"Read the passage and answer the questions in complete sentences.","marks":10,"questions":[{"number":1,"type":"reading_mc","prompt":"In the story 'The Lost Key', what did the children lose?","answer":"A key.","marks":2},{"number":2,"type":"short_answer","prompt":"Would you like to buy cheese or ham? (Answer with 'cheese')","answer":"I would like to buy cheese.","marks":4},{"number":3,"type":"short_answer","prompt":"Remember to clean up your desk. What phrasal verb means 'make something tidy'?","answer":"clean up","marks":4}]},{"section_id":"G","title":"Part G: Writing (Picture Description)","instructions":"Write a short story about looking after a pet or celebrating a festival in at least 40 words and 2 paragraphs. Use Present Tense.","marks":10,"questions":[{"number":1,"type":"essay","prompt":"Write about looking after a pet or celebrating a festival (min. 40 words, 2 paragraphs, use Present Tense).","answer":"Open-ended (Content: 4, Language: 4, Organisation: 2)","marks":10}]}]}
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
        { key: 'textbook', title: '三上綜合人文期考課題（勾選重溫・全中文）', icon: '🌏' },
        { key: 'workbook', title: '', icon: '' },
        { key: 'idiom', title: '', icon: '' }
      ],
      topics: P3_HUM_TOPICS
    },
    sci: {
      dimensions: [
        { key: 'textbook', title: 'P.3 Science Assessment Topics (English Only)', icon: '🔬' },
        { key: 'workbook', title: '', icon: '' },
        { key: 'idiom', title: '', icon: '' }
      ],
      topics: P3_SCI_TOPICS
    },
    templates: P3_TEMPLATES
  };
})();
