# 07: 清掉剩下的功能分支，驗收完成條件

**What to build:** 四個功能都搬完後，把搬遷期間留下的過渡寫法清掉，然後照 spec 的「完成條件」逐條驗收：

- 刪掉為了還沒搬的功能而暫時保留的舊 route 寫法。
- 以下這些地方只透過 feature module 的 interface 使用功能，不再出現依功能名稱的分支：
  - App 的分頁切換
  - 地圖圖層的選擇
  - 歷史頁的列表與詳情
  - Batch 抽屜
- 刪掉已經被新測試涵蓋的舊測試。

使用者看到的所有分頁、歷史頁、地圖都和重構前一樣。

詳見 `.scratch/feature-modules/spec.md` 的「完成條件」。

**Blocked by:** 05, 06

**Status:** ready-for-agent

- [ ] 在 feature module 和 registry 以外，搜尋不到四個 feature key 的字面值，也沒有依功能分支的程式碼
- [ ] 想像新增第五個功能：只需要在 registry 加一筆，再新增三個 feature 資料夾。在 ticket 底下寫一段說明，列出會碰到哪些地方
- [ ] 手動把四個分頁和歷史頁各跑一次，結果和重構前一樣
- [ ] `npm test` 和 typecheck 都通過
