# Windows 桌面版（.exe）封裝說明

這個資料夾提供一鍵將「小學全科模擬溫習工作室」打包成免安裝 Windows `.exe`（Portable）的 Electron 藍圖：

- **有上網時**：自動載入雲端最新版本的 GitHub Pages 應用程式，每日自動新增並通過家長審批的新題目會即時同步，**不用重新安裝 `.exe`**。
- **無上網時**：自動切換至內置離線版 `index.html`，照樣可以做卷、批改及列印 A4。
- **原生列印**：支援 `Ctrl + P` 直接列印 A4 試卷或另存 PDF。

## 方法一：直接在 GitHub Actions 雲端一鍵打包（最簡單，不需在本機裝 Node.js）

1. 打開倉庫的 **Actions** 分頁 → 左側點選 **Build Windows Portable EXE**。
2. 按右上角 **Run workflow**，等待約 2–3 分鐘完成。
3. 在執行結果最底部的 **Artifacts** 下載 `PrimaryExamStudio-Windows-Portable-EXE`，解壓後雙擊 `.exe` 即可使用！

## 方法二：於 Windows 本機手動打包

```powershell
mkdir desktop\app -Force
Copy-Item index.html, manifest.webmanifest, sw.js desktop\app\
Copy-Item -Recurse -Force icons, data desktop\app\
cd desktop
npm install
npm run build:win
```

打包完成的 `.exe` 會輸出在 `desktop\dist\` 資料夾內。
