# Primary Exam Studio 開發規劃與更新紀錄（`PLAN.md`）

> **分支政策：** 所有開發、題庫更新與版面優化均喺 `dev` 分支進行；未經明確確認「合併並上線」，唔會改動 `main` 分支。  
> **架構原則：** 保持純前端靜態檔案架構（`index.html`、`data/curriculum_p3.js`、`data/curriculum_p6.js`），保留原有按鈕排版、互動做卷模式、列印 PDF 預覽及輕量級 JSON 匯入架構。

---

## 一、已完成改動清單（`dev` 分支最新迭代）

### 1. 新增「修辭手法／寫作技巧」多選勾選器與 AI 指令動態同步
- **中文科出題參數面板多選器 (`#chiRhetoricSelectorBox`)：**
  - 支援自由勾選 10 項小學常見修辭與寫作技巧：**明喻／暗喻、擬人、誇張、排比、反問、設問、對偶、反覆、對比／襯托、借喻**。
  - 提供一鍵快速選擇按鈕：**「✅ 全選」**、**「🎯 基礎 6 項」**及**「🧹 清空（只選特定項）」**，並持久化儲存於 `localStorage`（`exam_studio_chi_rhetoric_tags_v1`）。
  - 喺中文專項練習、模擬試加考與深層題庫抽題（`pickChiDeepItems`、`getFilteredWorkbookItems`、`runCePracticeGenerate`、`appendWorkbookQuestionsToCurrentPaper`）中嚴格按已勾選清單過濾，絕不出現未勾選嘅修辭手法。
  - 擴充 P3 (`rhetoric_p3`) 同 P6 (`rhetoric_p6`) 作業母庫及 `CHI_DEEP_POOLS.rhetoric`，確保即使只單選特定一項手法，P3／P6 依然有相符題目可出。
- **「複製 JSON 出題指令模版」動態同步 (`updateAiPromptHelper`)：**
  - 喺 `#jsonImportModal` 頂部同步顯示已勾選修辭手法快速切換列（`#jsonModalRhetoricBar`）。
  - 動態將已勾選手法寫入 `【限定修辭／寫作技巧】`，並將未勾選手法明確寫入 `【嚴格禁止】` 負向清單，嚴格杜絕 AI 生成未勾選手法。
- **選填 JSON Schema (`rhetoricTags`) 與向下兼容：**
  - 新增選填欄位 `rhetoricTags?: string[]`（同時寬容接受 `rhetoricTag` / 逗號分隔字串）。
  - 若舊題庫（`data/approved_questions.json`、`data/pending_review.json` 或 `localStorage` 舊紀錄）唔含 `rhetoricTags`，匯入同渲染均完全正常唔會報錯，系統亦具備自動推斷兼容機制（`inferItemRhetoricTags`）。

### 2. 全面隱藏真實學校名稱與通用標題防護
- 全面檢查 UI、列印抬頭、預設試卷範本、`trapTip` 解析及 JSON 匯出，徹底移除所有真實學校名稱與「原校」字樣（並將難度徽章 `原卷同步卷` 統一為 `鞏固基礎卷`）。
- 統一改用通用模擬標題（如「小學模擬練習卷」、「小學三年級中文科・模擬練習卷」、「小學六年級中文科・模擬練習卷」）。
- 加入執行期防呆淨化函式 `sanitizeSchoolTitle()`，於試卷渲染（`renderPaper`）、自訂標題輸入（`schoolTitleInput`）、純淨列印（`buildCleanPrintHtml`）、JSON 匯出（`exportCurrentDrillSchemaJson`）及 JSON 匯入（`importJsonQuestions`）層攔截任何誤入嘅真實校名。

### 3. 修復漢語拼音題答案洩漏與防呆保護
- 修復 `CHI_DEEP_POOLS.pinyin_mix` 4 處題目括號示範洩漏標準答案嘅問題（`可惜` 洩漏 `e3 / i1`、`距離` 洩漏 `ju4`、`緊張` 洩漏 `in / zhang`、`效率` 洩漏 `lǜ / lv4`），以及修正 `chi_p5_term2_exam` 第七部分題示文字。
- 重構 P3「看拼音寫詞語」同 P6「拼音譯寫句子」嘅普通話朗讀按鈕，改用記憶體註冊表（`window._ttsSpeechRegistry` ＋ `speakMandarinById`），避免答案明文出現喺 HTML `onclick` 屬性。
- 新增執行期防洩漏過濾器 `sanitizePinyinPromptAntiLeak()`，喺題目渲染及 JSON 匯入時自動剔除題面誤寫嘅答案括號。
- 修復 JSON 匯入（`importJsonQuestions`）覆寫新卷時未重設 `appState.showAnswers` 嘅問題，確保未交卷前一律隱藏答案與詳解，只於批改結果或「參考答案」專區顯示。

### 4. 排版、成語供詞干擾項、列印樣式與排序提示確認
- **詞語 vs 成語規矩嚴格分離：**
  - 中文一般詞語（識字加油站、課本課次、各卷「不供詞填充」）保持**絕不設選項框**。
  - 所有成語填充大題（含 P3／P6 期考範本、評估二、高小評估、專項練習與自選範圍卷）統一透過 `buildIdiomWordBankHtml()` 提供**成語選項框（供詞選填・內含 2–3 個同年級隔離干擾項）**，互動模式支援點擊快填，列印模式自動還原乾淨選項樣式。
- **手寫橫線與 `@media print` / PDF 排版確認：**
  - 加大句中手寫橫線寬度（2 字詞 `5.2em`、3 字詞 `6.5em`、4 字成語 `8.5em`），並於 `@media print`、`sanitizePaperCloneForPrint()` 及 `buildCleanPrintHtml()` 統一保留橫線最小寬度、基線對齊（`baseline`）、標點 `nowrap`、預設 `16pt` 字體（`1.95` 行距）與卷末參考答案強制獨立換頁（`page-break-before: always`）。
- **排句成段／排列次序「（全對才給分）」提示：**
  - 喺 `P3_CHI_WORKBOOK`、`P6_CHI_WORKBOOK`、`formatChiDeepQuestion`、`SECTION_META_BY_GRADE` 及 P5／P6 期考卷所有排句成段／重組句子題型補齊「（全對才給分）」提示，並於 `renderQuestionItemHtml()` 設自動補標機制，確保匯入新排序題同樣保留提示。

---

## 二、自動化 QA 與防呆檢查清單

1. `node scripts/qa_check.mjs`：
   - 驗證 `index.html` 內嵌腳本、`sw.js`、`data/curriculum_p3.js`、`data/curriculum_p6.js` 語法零錯誤。
   - 驗證 `data/approved_questions.json` 與 `data/pending_review.json` 向下兼容選填 `rhetoricTags` 欄位且零答案洩漏。
   - 檢查 `index.html` 零 `原校` 字樣。
2. 功能與邊界測試要點：
   - **修辭多選器**：測試「全選」、「基礎 6 項」、「清空後單選 1 項（如只選『設問』或只選『誇張』）」，確認出題結果唔含未勾選手法，且複製出嚟嘅 AI JSON 指令動態反映限定清單與禁止清單。
   - **JSON 向下兼容匯入**：分別匯入「無 `rhetoricTags` 嘅舊 JSON 題目」與「含 `rhetoricTags` 嘅新 JSON 題目」，確認均成功匯入且匯入後未交卷前答案與詳解保持隱藏。
   - **校名隱藏測試**：檢查主頁、各模擬卷抬頭、自訂標題輸入真實校名時嘅自動過濾，以及列印預覽／PDF 標題。
   - **拼音防洩漏測試**：抽查 P3／P5／P6 拼音題頭兩題、全部題目及範例 JSON，確認題面與 HTML 屬性均無洩漏標準答案，批改後或展開「參考答案」方才顯示。
   - **列印 PDF 排版測試**：切換「列印 / PDF」預覽與實際列印（14pt／16pt／18pt），確認一般詞語無選項框、成語題有選項框（含干擾項）、句中橫線寬度足夠手寫、行距清晰不擠迫、排句成段顯示「（全對才給分）」且答案頁獨立換頁。
