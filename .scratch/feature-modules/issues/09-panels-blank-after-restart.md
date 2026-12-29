# 09: server 重開後功能面板變空白

**What to build:** server 重開後，打開功能分頁時，照樣看得到最近一個 Batch 的結果，和歷史頁一致。

**目前的問題：**

- Batch 的即時事件只存在 server 的記憶體裡。server 重開後就沒了。
- 網頁會跟隨最近的 Batch，但向 server 要它的事件時拿到 404，功能面板因此變空白。歷史頁的資料還在。
- 這些事件從來不會被清掉，server 跑越久用的記憶體越多。

這是 feature-modules 重構時發現的，重構本身不修。對應架構審查候選 #2。

**Blocked by:** None (can start immediately)

**Status:** needs-triage

- [ ] 重開 server 後，各功能分頁顯示最近一個 Batch 的結果
- [ ] 已結束的 Batch 不會讓記憶體無限增加
- [ ] 有測試重現「重開後拿不到事件」
