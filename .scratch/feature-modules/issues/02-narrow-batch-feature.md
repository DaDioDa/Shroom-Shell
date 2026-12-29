# 02: 縮窄 BatchFeature，Sighting 的存檔和對帳交給 runBatch

**What to build:** 功能不再拿到整份 Batch 依賴，也不再自己存檔或發事件，只回傳資料：

- Sweep 中途從 stderr 解析出來的暫存 Sighting
- bot 結束後這一點最終的 Sighting，或者「stdout 不能用」
- 這一點的結果
- 錯誤

`runBatch` 統一處理以下事：

- 存 Sighting，並推出 `sighting` 事件。
- 對帳：bot 結束後，用最終的 Sighting 依「Target 加 Spot Name」對上暫存的那筆並更新。對不上的暫存 Sighting：
  - stdout 可用時，刪掉並推出 `sighting-removed`。
  - stdout 不能用時，保留下來並補上 run 資料夾。
- 決定要不要發 `waypoint-failed`。取代現在的 `report: false` 旗標，判斷規則和現在一樣。

另外，Quiet Giant Search 和 Postcard Check 各有一份相同的 bot 結束碼對照表，合成一份。

使用者看到的畫面、SSE 事件、DB 內容完全不變。

詳見 `.scratch/feature-modules/spec.md` 的「縮窄 BatchFeature，Sighting 對帳交給 runBatch」。

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] 功能的 interface 裡沒有 DB、hub、bot、device 這些依賴
- [ ] 沒有任何功能自己存 Sighting 或推事件
- [ ] `report` 旗標已經拿掉
- [ ] Target Search 在 Sweep 中途就看得到 Sighting，結束後對帳的結果和現在一致；現有測試除了機械性的改名外，不改斷言就能通過
- [ ] Quiet Giant Search 找到的巨菇照樣存成 Sighting
- [ ] bot 被強制停止時，行為和現在一樣
- [ ] 結束碼對照表只剩一份
- [ ] `npm test` 和 typecheck 都通過
