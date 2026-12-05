# 小學全科模擬溫習工作室（Primary Exam Studio v2.0）

專為香港小學生（重點支援 **小三 P3 / 小五 P5 / 小六 P6**）打造的 **自動更新桌面＋手機應用程式（PWA）**，集合 **5 科 25 個溫習模組**、**雙學生獨立檔案（小三／小六）**、**自動錯題重溫本**、**每日凌晨雲端自動增題** 及 **家長待審區**，從此告別手動上下載與重新拖放上傳！

🌐 **固定網址（永遠自動載入最新版本）**：
👉 `https://onon1101-hub.github.io/primary-exam-studio/`

---

## 核心功能一覽

1. **一鍵安裝為獨立桌面／手機程式（無需再手動更新）**
   - **Windows（Edge / Chrome）**：打開網址後點擊右上角 **「📲 安裝程式」**（或網址列安裝圖示），即建立獨立桌面捷徑與專屬視窗，支援離線使用及 A4 列印。
   - **iPhone / iPad（Safari）**：打開網址 → 按下方 **分享** → **加入主畫面**，即可像原生 App 一樣開啟。
   - **Windows 免安裝 `.exe`（選用）**：隨時可於本倉庫 `Actions` → `Build Windows Portable EXE` 一鍵雲端打包下載。

2. **雙學生獨立檔案（🎒 小三 / 🎓 小六）**
   - 頂部工具列一鍵切換 **小三檔案** 與 **小六檔案**。
   - 兩位學生的 **上次溫習模組、自選題型勾選、不重複抽題輪播紀錄、錯題本、做卷成績紀錄、題目質素回饋（👍 好題 / 🚩 待修）** 100% 獨立分開儲存。

3. **自動錯題本 & 一鍵生成「錯題重溫卷」**
   - 每次按 **「立即自動批改」** 時，所有答錯題目自動收錄進該學生的 **📕 錯題本**（記錄答錯次數與失分陷阱提示）。
   - 點擊 **「🎯 生成本生錯題重溫卷」**，即把該學生的錯題編成一份可互動批改、可列印 A4 的專屬試卷；重做答對後自動標記為「已掌握」並移出錯題清單！

4. **題目質素實戰回饋（👍 好題 / 🚩 待修）**
   - 每題詳解欄都附有 `👍 好題` / `🚩 待修` 按鈕，實際溫習期間如發現某題太淺、太難或語意不自然，按一下標記即可於「錯題本 → 質素回饋」一鍵複製整理清單，方便持續精進題庫。

5. **每日自動增題 ＋ 🛡️ 家長待審區（先審後入庫）**
   - 每日凌晨 **02:00（香港時間）** 由 GitHub Actions 自動執行 `scripts/daily_generate.mjs` 生成全新中文／數學題目，並先經過 `scripts/qa_check.mjs` 自動檢查（格式、防劇透、去重複）。
   - 通過 QA 的新題會送入 `data/pending_review.json`（**絕不未經審批直接混入學生題庫**）。
   - 家長打開程式點擊頂部 **「🛡️ 待審」** 檢視題目、答案與失分陷阱，按 **「✅ 通過入庫」** 即時生效（亦支援輸入個人 GitHub Fine-Grained Token 一鍵同步至雲端，讓 Windows、iPhone 與 iPad 全部同步更新）。

---

## 啟用「每日自動增題」只需 1 步（設定 Gemini API Key）

1. 前往 [Google AI Studio](https://aistudio.google.com/apikey) 免費取得一組 `Gemini API Key`。
2. 打開本 GitHub 倉庫 → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**。
3. Name 填 `GEMINI_API_KEY`，Secret 貼上剛才的 Key 並按 **Add secret**。
4. 想立即測試？到 **Actions** → **Daily Auto-Generate Questions (02:00 HKT)** → 按 **Run workflow** 即可馬上產出一批全新待審題！

---

## 專案結構

```text
primary-exam-studio/
├── index.html                        # 核心互動溫習應用程式（單檔相容＋雲端增強）
├── manifest.webmanifest              # PWA 應用程式設定檔
├── sw.js                             # Service Worker（線上即時更新＋離線快取）
├── icons/                            # App 圖示（PNG 192/512/Apple + Windows .ico）
├── data/
│   ├── version.json                  # 雲端題庫版本與待審計數
│   ├── approved_questions.json       # 家長已審批入庫的雲端新題
│   └── pending_review.json           # 每日自動生成、待家長審閱的新題佇列
├── scripts/
│   ├── qa_check.mjs                  # 自動化 QA 品質檢查門檻
│   ├── daily_generate.mjs            # 每日自動產題腳本（Node 22 零依賴）
│   └── approve_pending.mjs           # 命令列批次審批工具
├── desktop/                          # Electron Windows Portable .exe 打包藍圖
└── .github/workflows/
    ├── deploy-pages.yml              # 推送自動 QA 並部署 GitHub Pages
    ├── daily-generate.yml            # 每日 02:00 HKT 自動產題＋自動重新部署
    └── build-windows-exe.yml         # 一鍵雲端打包 Windows .exe
```
