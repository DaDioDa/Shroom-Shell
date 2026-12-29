# Spec：Feature module（每個功能收成一個 module）

**Status:** needs-triage

術語依 `GLOSSARY.md`（本次新增 Point Result）。架構用語依 codebase-design：module、interface、implementation、depth、seam、adapter、leverage、locality。

這是純重構：畫面、操作、HTTP 網址、DB 內容都不變。

## Problem Statement

一個功能的知識散在三個 workspace 的十幾個 module 裡，沒有一個地方能完整看懂一個功能：

- 了解 Postcard Check 要讀 server 的 `postcardCheck.ts`、`parseCheck.ts`、`routes.ts`、`history.ts`，shared 的 `postcardCheck.ts`、`types.ts`、`batchView.ts`、`parseWaypoints.ts`，以及 web 的 `PostcardCheckPanel`、`CheckResultCard`、`App.tsx`、`Map.tsx`、`HistoryPanel`、`ListManager`、`WaypointForm`。加入 Postcard Check 的 commit 動了 22 個檔。
- 功能清單有好幾份：`LIST_FEATURES`（shared/src/types.ts）、`FEATURE_KEYS`（shared/src/featureNames.ts）、`BATCH_FEATURES`（web/src/useBatchView.ts）、`TabLayers` 的 literal union、HistoryPanel 篩選器寫死的陣列。`App.tsx` 的 `Tab` 也重複了 shared 的 `MapTab`。
- 同一個「依功能分支」寫了很多遍：`history.ts` 的 `isQuiet`、`summarize`、`regionName`、`getHistory`；`BatchDrawer`（Discovery 叫「格子」）；`HistoryPanel` 的 `Detail`；`App.tsx` 裡十幾個 `tab ===`。
- Postcard Check 的「找到／沒找到／沒讀完」在 `App.tsx`、`HistoryPanel.tsx`、`PostcardCheckPanel.tsx`、`history.ts` 各推導一次。
- 只屬於某個功能的欄位直接寫在通用型別裡：`BatchEvent` 有 `quiet-result`、`check-result`，`BatchView` 有 `quietResults`、`checkResults`，`HistoryWaypoint` 有 `quiet`、`check`。每加一個功能，所有呼叫端看到的型別就再寬一點。
- 四個「開始 Batch」的 route 各自驗證 params，也各自複製一份讀 waypoint 的 SQL（routes.ts 的三份已經不一致）。
- 每個功能各自編碼結果寫進 `result_json`，即時事件和歷史頁又各自解碼一次。例如 Quiet Giant Search 把 `radius` 混進 `result_json`，`history.ts` 再拆出來。
- `BatchFeature` 的 interface 太寬：功能拿到整份 `BatchDeps`，自己呼叫 `saveSighting`、`hub.emit`，還得懂 `report: false` 的意思。bot 結束碼的對照表 `{0:true,1:false,2:null}` 在 `quietSearch.ts` 和 `postcardCheck.ts` 各一份。

## Solution

每個功能在 shared、server、web 各有一個資料夾，那個功能專屬的知識都收進去。通用的部分（佇列、`runBatch`、SSE、歷史頁、App 的分頁切換、地圖）只透過 feature module 的 interface 和功能溝通，不再出現 `feature === "..."` 的分支。

同時：

- 把 `BatchFeature` 縮窄成「回傳資料」：存 Sighting、emit、決定要不要發 `waypoint-failed`，都改由 `runBatch` 處理（即架構審查的候選 #3）。
- 只屬於單一功能的欄位，收斂成通用的 Point Result。

## 決定

1. **範圍**：這次一併縮窄 `BatchFeature`（審查候選 #3）。即時事件和存檔紀錄的合併（候選 #2：hub 從 SQLite 重播、重開不空白、hub 清除）不在這次範圍。
2. **Discovery** 是獨立的 feature module，內部重用 Quiet Giant Search 的 Point Result、codec 和結果卡。不另外拆出「點從哪裡來」（Waypoint List 或 Region）這個維度，因為目前只有 Quiet Giant Search 會用 Region，拆出來的 seam 只會有一個 adapter。
3. **放的位置**：每個功能拆成三層。shared 是核心（純邏輯），server 和 web 各接一層。
4. **功能清單只留一份**：shared 一份 registry，其他清單都刪掉，`ListFeature` 從 registry 推導。
5. **Point Result 是通用形狀；Sighting 維持獨立管道。** Target Search 沒有 Point Result。
6. **DB 格式不動，不寫 migration。** 各功能的 codec 負責讀現有的 `result_json`，舊的歷史紀錄照樣能讀。
7. **web 的 feature module 也提供自己的地圖圖層。** 「依分頁組合圖層」這段通用邏輯先留在 App（審查候選 #5 的其餘部分不在這次範圍）。
8. **只重構、不改行為。** 順便發現的 bug 只記在下面的「已知問題」，不在這次修。
9. **一次搬一個功能**，每一步都能單獨 commit，測試和 typecheck 都要通過。
10. tickets 在 `issues/`：01–07 是重構本身，08–10 是下面的已知問題。
11. GLOSSARY 新增 Point Result（已加）。

## 設計

以下描述各 module 負責什麼，型別細節由實作決定。

### Feature registry（shared）

只有一份，列出四個功能：`postcard-check`、`quiet-search`、`target-search`、`discovery`。feature key 是 DB 和 URL 用的識別字，不能改。每一筆記錄：

- 顯示名稱（取代 `FEATURE_NAME`）
- 有沒有 Waypoint List（Discovery 沒有）
- Waypoint 可以帶哪些欄位：半徑、Spot Name。取代 `ListManager`、`WaypointForm`、`parseWaypoints` 裡依功能的判斷。
- 點在 UI 上叫什麼：Waypoint 或「格子」

`LIST_FEATURES`、`FEATURE_KEYS`、`BATCH_FEATURES`、`TabLayers` 的 union、HistoryPanel 的陣列、App 的 `Tab`，都改從 registry 推導或直接刪掉。

### Point Result

- `BatchEvent`：`quiet-result` 和 `check-result` 合成一個 `point-result`，帶 `index` 和該功能的 Point Result。
- `BatchView`：`quietResults` 和 `checkResults` 合成 `results`。
- `HistoryWaypoint`：`quiet` 和 `check` 合成 `result`。
- Point Result 依 feature key 分型別：Quiet Giant Search 和 Discovery 沿用現在的 `QuietOutcome`，Postcard Check 沿用 `CheckOutcome`，Target Search 沒有。
- 即時事件和歷史頁用**同一個函式**把存下的結果組成 Point Result，例如 Postcard Check 的 `toOutcome`、Quiet 的 radius 還原。現在兩邊各組一次，改完只剩一處。
- Sighting 照舊走 `sighting`、`sighting-removed` 事件和 `sightings` 欄位。

### 每個功能的三層

**shared（核心，純邏輯，有測試）**

- params 型別與驗證：取代 routes.ts 裡各自手寫的檢查。
- Point Result 型別。
- 結果的分類：Postcard Check 是找到／沒找到／沒讀完，Quiet 是是／不是／無法判斷。這個分類只推導一次。
- tally 與歷史列表的摘要文字：取代 `history.ts` 的 `summarize`。

**server**

- 取得點：清單是否屬於這個功能、Postcard Check 的 Spot Name 檢查、Discovery 的 `planDiscovery`。讀 waypoint 的 SQL 只寫一份，給所有功能共用。
- `plan`：要跑哪個 bot 指令。
- `interpret`：把 bot 輸出解讀成資料並回傳（見下一節），不存檔、不 emit。
- codec：結果怎麼寫進 `result_json`，以及怎麼從 `result_json` 和 run 資料夾組回 Point Result。需要碰檔案系統的部分（圖片網址）放在這一層。

**web**

- 面板（現在的 `*Panel.tsx`）
- 結果卡（現在的 `*ResultCard.tsx`）
- 歷史詳情：取代 `HistoryPanel` 的 `Detail` 裡的三元鏈。
- 地圖圖層：給定這個功能的即時 view 或歷史詳情，回傳要畫的東西，取代 `App.tsx` 裡的 `sweepSource`、`checkSource` 等。

### 縮窄 BatchFeature，Sighting 對帳交給 runBatch

功能不再拿到 `BatchDeps`，只回傳資料：

- `onStderrLine` 回傳 Sweep 中途解析出來的暫存 Sighting（或沒有）。
- `interpret` 回傳三樣東西：
  - 這一點最終的 Sighting：一份清單，或「stdout 不能用」。
  - Point Result：沒有就是空。
  - 錯誤。

`runBatch` 負責：

- 存 Sighting 並 emit `sighting`。
- 對帳：bot 結束後，用最終清單依 Target 加 Spot Name 對上暫存的那筆並更新；對不上的，在 stdout 可用時刪除並 emit `sighting-removed`，在 stdout 不能用時保留並補上 run 資料夾。這段搬自 `targetSearch.ts` 的 `interpret`，行為不變。
- 有 Point Result 就 emit `point-result`。
- 有錯誤、但沒有 Point Result 時，才 emit `waypoint-failed`。這取代 `report: false`：Quiet 和 Postcard 的單點失敗本來就是用 Point Result 呈現。

bot 結束碼的對照表和 `failureReason` 的呼叫方式維持現狀，只把重複的那份表合成一份。完整的 bot command adapter 是審查候選 #4，不在這次範圍。

`server/src/batch/discovery.ts` 只是轉呼叫，刪掉。`targetSearch.ts` 和 `history.ts` 裡單純轉 re-export 的程式碼一併刪掉。

### Route

HTTP 網址不變：`POST /api/batches/{target-search,quiet-search,postcard-check,discovery}`。四個 handler 改成依 registry 產生，流程都是：驗證 params → 取得點 → `createBatch` → `start`。Discovery 的「點太多要再確認一次」（409 `needsConfirm`）留在 Discovery 的 server module 裡。

### 歷史頁

`history.ts` 不再判斷是哪個功能：

- 摘要文字交給 shared 的功能核心。
- Point Result 交給 server 的 codec。
- 列表的名稱交給功能決定（Discovery 用 Region 名稱）。

## 不在範圍內

- 審查候選 #2：hub 從 SQLite 重播、即時和歷史合成一種 view、hub 清除。
- 審查候選 #4：完整的 bot command adapter 與 run folder module。
- 審查候選 #5 的其餘部分：把「依分頁組合圖層」做成可測的純函式。
- 審查候選 #6、#7。
- 任何 UI、HTTP、DB 的行為變更。

## 已知問題（issues 08–10，這次不修）

1. 即時面板和歷史頁用不同的 key 對 Sighting。`QuietSearchPanel` 用 `waypointId`，歷史頁用 `run_idx`。同一個 Waypoint 在清單裡出現兩次時，即時面板會對錯。
2. server 重開後 hub 是空的。網頁跟隨最新的 Batch 會拿到 404，功能面板變空白，但歷史頁還有資料。
3. `runBatch` 只要 teleport 拋出任何錯誤就中止整個 Batch，包括單點的座標驗證錯誤。`Device` interface 的文件寫的是只有 `DeviceLostError` 才會停。

## 測試

- shared 的功能核心寫新測試：params 驗證、結果分類、tally、摘要文字。
- `batchView.test.ts` 改成測 `point-result` 和 `results`。
- 現有的 server HTTP 測試（`app.inject` 搭配 `FakeBotRunner`、`FakeDevice`）是這次的安全網，每一步都要全部通過。斷言 `quiet-result`、`check-result` 事件和 `quiet`、`check` 欄位的地方，跟著改成新的形狀。
- `targetSearch.test.ts` 裡測 Sweep 中途存 Sighting 和對帳的案例必須保留，而且不用改斷言就能通過（只有事件名稱、欄位形狀改變的地方例外）。
- 已經被新測試涵蓋的舊測試直接刪掉，不要兩邊都留。

## 實作順序

每一步都要通過 `npm test` 和 typecheck，並單獨 commit。

1. **Registry 與 Point Result 形狀。** 建 registry，刪掉其他功能清單；`BatchEvent`、`BatchView`、`HistoryWaypoint` 改成通用形狀；縮窄 `BatchFeature`，Sighting 對帳搬進 `runBatch`。這一步讓既有的四個功能先改用新形狀，還不搬資料夾。
2. **Postcard Check** 搬成三層 feature module，用它把整套做法定下來。
3. **Quiet Giant Search 和 Discovery** 一起搬。Discovery 重用 Quiet 的 Point Result、codec 和結果卡。
4. **Target Search** 搬成 feature module，`App.tsx`、`history.ts`、`HistoryPanel` 裡剩下的功能分支全部清掉。

## 完成條件

- 在 `server/src/batch/`（feature module 以外）、`shared/src/`（feature module 和 registry 以外）、`web/src/App.tsx`、`HistoryPanel.tsx`、`BatchDrawer.tsx` 裡，找不到 `"postcard-check"`、`"quiet-search"`、`"target-search"`、`"discovery"` 這些字面值，也沒有依這些值分支的程式碼。
- 新增一個功能時，只需要在 registry 加一筆，再新增三個 feature 資料夾。
- 網頁的所有分頁、歷史頁、地圖，和重構前看起來一樣，操作也一樣。
