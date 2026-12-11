# 學校考綱與出題模式藍圖庫（Syllabus Blueprint Library）

這個資料夾將日常學校試卷、工作紙、範圍紙及重點練習**去識別化並提煉成結構化考點藍圖**，供每日自動產題腳本（`scripts/daily_generate.mjs`）直接讀取，確保每次自動生成的模擬題 100% 貼合小朋友的實際學習進度與常見失分陷阱。

## 資料夾結構

```text
syllabus/
├── focus.json          # 控制每日自動產題的「🔥 近期考試重點」與年級權重
├── p3/                 # 小三考綱（chi.md / math.md / eng.md）
├── p4/                 # 小四考綱（chi.md / math.md / eng.md）
├── p5/                 # 小五考綱（chi.md / math.md / eng.md）
└── p6/                 # 小六考綱（chi.md / math.md / eng.md）
```

## 維護守則（安全・貼題・長遠易擴展）

1. **只記考點、詞表、題型結構與失分陷阱**：不直接貼出版社教科書全文、不出現真實校名、班別或學生姓名。
2. **隨時更新新工作紙／新試卷**：把新卷上傳到私人 Google Drive「舊試題」資料夾或直接發給助手，提煉後補充進對應的 `syllabus/pX/科目.md` 即可。
3. **考前集中火力操練**：編輯 `syllabus/focus.json` 調整 `weight` 或 `focusTopics`，每晚凌晨 02:00（香港時間）就會集中針對即將考試的單元出變式新題，再送入「🛡️ 家長待審區」把關。
