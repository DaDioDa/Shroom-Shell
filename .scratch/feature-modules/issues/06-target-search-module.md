# 06: Target Search 搬成 feature module

**What to build:** 照 04 定下的做法，把 Target Search 收成一個 feature module。Target Search 沒有 Point Result，它的結果就是 Sighting。

- **shared（核心）**：
  - params 驗證：目標清單、半徑、略過人多的蘑菇
  - 統計與歷史列表摘要文字（找到幾筆 Sighting）
- **server**：
  - 取得點
  - `hunt` 指令參數
  - 解讀 bot 的 stderr、stdout，回傳暫存 Sighting 和最終 Sighting（對帳由 runBatch 處理，見 02）
  - 記住使用過的目標
- **web**：
  - 面板
  - 歷史詳情
  - 地圖上的 Sighting

使用者看到的「指定菇菇」分頁、歷史頁、地圖完全不變。Sweep 中途就看得到 Sighting 的行為也不變。

詳見 `.scratch/feature-modules/spec.md` 的「每個功能的三層」。

**Blocked by:** 04

**Status:** ready-for-agent

- [ ] 在 Target Search 的 feature module 以外，找不到 `"target-search"` 的分支
- [ ] shared 核心有測試：params 驗證、摘要文字
- [ ] Sweep 中途就存 Sighting、結束後對帳的現有測試照樣通過
- [ ] `npm test` 和 typecheck 都通過
