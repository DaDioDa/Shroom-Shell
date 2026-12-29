# 05: Quiet Giant Search 和 Discovery 搬成 feature module

**What to build:** 照 04 定下的做法，把 Quiet Giant Search 和 Discovery 各收成一個 feature module。

- **Quiet Giant Search**
  - shared：
    - params 驗證
    - 是／不是／無法判斷的分類
    - 統計與摘要文字
  - server：
    - 取得點
    - `quiet` 指令與半徑
    - 解讀 bot 輸出
    - 結果怎麼存、怎麼讀回 Point Result（含這一點實際用的半徑）
  - web：
    - 面板
    - 結果卡
    - 歷史詳情
    - 地圖上的 Sweep 方格
- **Discovery** 是獨立的 feature module，但重用 Quiet Giant Search 的 Point Result、存讀方式和結果卡。它自己負責：
  - Region 參數驗證
  - 把 Region 鋪成 Grid Cell
  - 點太多時要再確認一次
  - 歷史列表顯示 Region 名稱
  - 地圖上的 Region 與紅、綠、灰格
- 刪掉原本只是轉呼叫 Quiet 的 Discovery 檔案。

使用者看到的「無人巨菇」「探索區域」分頁、歷史頁、地圖完全不變。

詳見 `.scratch/feature-modules/spec.md` 的「決定」第 2 點和「每個功能的三層」。

**Blocked by:** 04

**Status:** ready-for-agent

- [ ] 在這兩個 feature module 以外，找不到 `"quiet-search"`、`"discovery"` 的分支
- [ ] 改版前存下的 Quiet 和 Discovery Batch，在歷史頁照樣顯示正確的半徑和答案
- [ ] Discovery 點太多時照樣回 409 並要求再確認一次
- [ ] shared 核心有測試：params 驗證、分類、統計、摘要文字，Discovery 的摘要要用「格子」
- [ ] `npm test` 和 typecheck 都通過
