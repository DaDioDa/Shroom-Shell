# 04: Postcard Check 搬成 feature module

**What to build:** Postcard Check 的知識全部收進 shared、server、web 各一個 feature 資料夾，通用程式碼只透過 feature module 的 interface 使用它。這張也要定下 05、06 照著做的整套做法：資料夾結構、每一層的 interface、route 怎麼依 registry 產生。

- **shared（核心）**：
  - params 驗證
  - Point Result 型別
  - 找到／沒找到／沒讀完的分類，只推導這一次
  - 統計與歷史列表摘要文字
- **server**：
  - 取得點：清單是否屬於 Postcard Check、每個 Waypoint 都要有 Spot Name
  - `check` 指令
  - 解讀 bot 輸出
  - 結果怎麼存、怎麼讀回 Point Result
- **web**：
  - 面板
  - 結果卡
  - 歷史詳情
  - 地圖上的檢查標記

「開始 Batch」的 route 改成依 registry 產生，流程是：驗證 params → 取得點 → 建 Batch → 排進佇列。HTTP 網址不變。還沒搬的功能暫時沿用舊寫法。讀 Waypoint 的 SQL 只寫一份，給所有功能共用。

使用者看到的 Postcard Check 分頁、歷史頁、地圖完全不變。

詳見 `.scratch/feature-modules/spec.md` 的「每個功能的三層」「Route」「歷史頁」。

**Blocked by:** 01, 03

**Status:** ready-for-agent

- [ ] 在 Postcard Check 的 feature module 以外，找不到 `"postcard-check"` 的分支
- [ ] App、歷史頁、Batch 抽屜不再自己推導找到／沒找到／沒讀完
- [ ] shared 核心有測試：params 驗證、分類、統計、摘要文字
- [ ] 用沒有 Spot Name 的清單開始 Postcard Check，照樣回 400 並列出缺的 Waypoint
- [ ] route 依 registry 產生，HTTP 網址和錯誤訊息都不變
- [ ] 讀 Waypoint 的 SQL 只剩一份
- [ ] `npm test` 和 typecheck 都通過
