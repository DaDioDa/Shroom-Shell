# 10: teleport 時任何錯誤都會中止整個 Batch

**What to build:** 只有手機失聯這類讓整個 Batch 無法繼續的錯誤，才中止 Batch。單一個點 teleport 失敗時（例如座標不合法），只把那一點標成失敗，繼續跑下一點。

**目前的問題：**

- 文件寫的是只有「裝置失聯」會停止 Batch。
- 實際上 teleport 拋出任何錯誤都會讓整個 Batch 失敗。
- teleport 失敗時重啟模擬定位的流程沒有測試，因為等待和計時寫死在程式裡，要測就得真的等好幾秒。

這是 feature-modules 重構時發現的，重構本身不修。對應架構審查候選 #7。

**Blocked by:** None (can start immediately)

**Status:** needs-triage

- [ ] 單一點 teleport 失敗時，那一點標成失敗，Batch 繼續跑
- [ ] 裝置失聯時，Batch 照樣中止並恢復真實 GPS
- [ ] teleport 失敗後重啟的流程有測試，而且測試不需要真的等待
