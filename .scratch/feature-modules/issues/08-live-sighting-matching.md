# 08: 即時面板和歷史頁用不同的方式對應 Sighting

**What to build:** 讓 Quiet Giant Search 跑完一個點後，那個點的結果卡在即時面板和歷史頁列出同一組巨菇。

**目前的問題：**

- 即時面板依 Waypoint 對應 Sighting，歷史頁依「第幾個點」對應。
- 同一個 Waypoint 在清單裡出現兩次時，即時面板會把兩次找到的巨菇都列在兩張卡上，歷史頁則各列各的。
- Discovery 的 Grid Cell 沒有 Waypoint，即時面板上可能完全對不到。

這是 feature-modules 重構時發現的，重構本身不修。可能適合和架構審查候選 #2（即時事件和存檔紀錄合併）一起處理。

**Blocked by:** None (can start immediately)

**Status:** needs-triage

- [ ] 同一個 Waypoint 在清單中出現兩次時，即時面板每張卡只列出它那一次找到的巨菇
- [ ] Discovery 的格子結果卡，在即時面板上也列出那一格的巨菇
- [ ] 有測試重現原本的錯誤
