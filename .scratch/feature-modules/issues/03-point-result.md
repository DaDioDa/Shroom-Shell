# 03: 結果改成通用的 Point Result

**What to build:** 把只屬於單一功能的結果欄位，收斂成通用的 Point Result（定義見 `GLOSSARY.md`）：

- SSE：`quiet-result` 和 `check-result` 合成一個 `point-result` 事件，帶點的 index 和該功能的 Point Result。
- 即時 view：`quietResults` 和 `checkResults` 合成 `results`。
- 歷史詳情：每個點的 `quiet` 和 `check` 合成 `result`。
- Point Result 依功能分型別：
  - Quiet Giant Search 和 Discovery 沿用現在的 Quiet 結果形狀。
  - Postcard Check 沿用現在的 Check 結果形狀。
  - Target Search 沒有 Point Result。
- 同一個點的 Point Result，不論是即時推送還是歷史頁讀出，都由同一個函式組出來。例如 Quiet 的半徑還原、Postcard Check 的圖片網址，現在兩邊各算一次，改完只剩一處。
- Sighting 照舊走自己的事件和欄位，不放進 Point Result。

DB 格式不動，舊的歷史紀錄要照樣能讀。

使用者看到的畫面完全不變：各功能分頁的結果卡、地圖、歷史頁詳情都一樣。

詳見 `.scratch/feature-modules/spec.md` 的「Point Result」。

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] 共用型別裡沒有只屬於單一功能的事件或欄位
- [ ] 即時和歷史的 Point Result 由同一個函式產生，有測試確認兩者相同
- [ ] 改版前存下的舊 Batch，在歷史頁照樣看得到 Quiet 和 Postcard Check 的結果
- [ ] 即時 view 的 reducer 測試改測 `point-result` 和 `results`
- [ ] 斷言舊事件和舊欄位的 server 測試已改成新形狀，而且全部通過
- [ ] `npm test` 和 typecheck 都通過
