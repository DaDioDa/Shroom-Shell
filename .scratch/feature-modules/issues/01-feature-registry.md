# 01: 功能清單只留一份 registry

**What to build:** shared 只保留一份功能清單（registry），列出 Postcard Check、Quiet Giant Search、Target Search、Discovery 四個功能。每一筆記錄：

- 顯示名稱
- 有沒有 Waypoint List（Discovery 沒有）
- Waypoint 可以帶哪些欄位：半徑、Spot Name
- 點在 UI 上叫 Waypoint 還是「格子」

其他地方的功能清單和型別，都改成從這份 registry 推導，原本各自維護的版本刪掉。以下這些依功能的判斷也改成看 registry：清單管理、Waypoint 表單、匯入 Waypoint、歷史頁的功能篩選、Batch 抽屜裡的「格子／Waypoint」用語。

使用者看到的畫面和操作完全不變。

詳見 `.scratch/feature-modules/spec.md` 的「Feature registry」。

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] 整個 repo 只有 registry 一處列出四個 feature key，其他功能清單都是推導出來的
- [ ] web 不再自己定義分頁型別，改用 shared 的
- [ ] 清單管理、Waypoint 表單、匯入時的欄位規則（Postcard Check 必須有 Spot Name、不能帶半徑；其他功能可以帶半徑、不能帶 Spot Name）都來自 registry，行為和現在相同
- [ ] 歷史頁的功能篩選器、Batch 抽屜的用語都來自 registry
- [ ] registry 有測試
- [ ] `npm test` 和 typecheck 都通過
