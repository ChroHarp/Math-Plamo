# 數學普拉模 · Math & Plastic Models

中山大學青年科學人才培育計畫數學講座的 HTML 互動簡報。

從鋼彈特效零件出發，探索參數曲線、曲面、錯視、擺線與包絡線，最後連到學生的獨立研究。

## 現況（2027-01-02）

120 分鐘講座，01–52 共 102 幕，含逐步揭曉共 227 個狀態。模型內的滑桿和步驟另計。尚待實機彩排。

保留開場試映，延伸至參數曲面、錯視、滾圓、傅立葉、杯緣反射與包絡線研究。互動以本機繪圖為主，有原檔的頁面可另切 GeoGebra。用 N 看時間和口白，講稿會出現在投影畫面。

- [交接手冊](HANDOFF.md) — 目前進度、原始素材映射、程式架構、GGB 注意事項、後續實作清單。
- [最新頁碼索引](PAGE-INDEX.md) — 依播放順序整理的 102 幕及新舊編號對照。
- [設計規範](design.md) — 已選定的模型說明書風格與互動頁面策略。
- [試映入口](index.html) — 下載或 clone 整個 repo 後，以瀏覽器開啟此檔案。
- [G1 單位圓原檔](models/G1-circle.ggb) — 可用 GeoGebra 開啟。

## 啟動

15E、23B、23E 使用本機 MP4，進頁時從頭靜音播放，離頁時暫停。23B 與 23E 的直向影片為 `assets/star-web.mp4`、`assets/window-web.mp4`，可直接替換為相容的 H.264／AAC MP4。這三部影片可離線播放。

沒有 npm、編譯或安裝流程。以現代瀏覽器打開 `index.html`，或在 repo 根目錄執行：

```sh
python -m http.server 8000
```

開啟 [http://localhost:8000/](http://localhost:8000/) 即可。建議用這種方式播放 23A 的 YouTube 影片，直接開啟本機檔案可能缺少嵌入播放器所需的來源資訊。影片需要網路，左下角另有原片連結。

進入封面時可選擇預載 04A 和 18B，可按 M 查看狀態及重試。04A 預設顯示本機互動。04B、14A、18B 優先開啟 GeoGebra，需連網，失敗時可使用本機畫板、模型或圖片。23F 進頁時直接載入原始梯子 GeoGebra 模型，若連線失敗可重試或下載 .ggb。其他模型按需載入。QR 連往相關的既有 GeoGebra 教材，簡報尚未公開部署。

| 操作 | 功能 |
| --- | --- |
| 點擊一般畫面 | 下一步（左側 8% 為上一步） |
| P5A 文字逐字顯示時 | 下一步先跳至完整文字；再按進下一幕 |
| 方向鍵、Space、Page Up/Down | 依分幕前後切換 |
| M | 跳頁目錄 |
| N | 顯示或收起本頁時間與口白 |
| 點擊 QR | 放大，再點 QR 開啟連結，點空白返回 |
| F | 全螢幕 |
| 1–6 | 跳至對應主頁 |
| Home / End | 第一幕 / 最後一幕 |
| `index.html#p03c` / `index.html#p06a` | 梗圖 / 單位圓直達 |

新版直達網址統一加 `p`，例如 `#p18b`、`#p25b-2`（含分幕）。舊版沒有 `p` 的網址會依舊編號找到原本的畫面，並自動轉成新版網址；可參照[新舊編號對照](PAGE-INDEX.md)。

播放時可以直接改變參數。按下暫停後，調整參數會保持暫停。「尖點」「瓣點」「下一個」和指定圈數等定位按鈕會停在選定的位置。31A 每次播完一圈停下來供討論。

滑桿、繪圖區及按鈕獨立處理滑鼠事件。操作 GGB 時，部分鍵盤焦點會留在 iframe，可用簡報底部導覽或點擊簡報外圍返回導覽。

## 素材說明

素材來自講者原有教學簡報、作品照片與新提供的產品照片，部分包含廠商產品圖、電影動畫及網路梗圖，供此教學簡報使用。原作者與商標權利仍由各權利人保有。未對第三方素材宣告再授權。原始 PPTX、研究報告與無關私人檔案未納入本 repo。

- P19 [Pringles Chip.jpg](https://commons.wikimedia.org/wiki/File:Pringles_Chip.jpg)，Quant，[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。
- P20–21 參考中山大學應用數學系主任陳志偉於《科學月刊》第 627 期的[雙曲拋物面專文](https://www.scimonth.com.tw/archives/5620)。
- P23A [杉原厚吉錯視影片](https://www.youtube.com/watch?v=oWfFco7K9v8)。
- P29–33 與 P42–48 取材自平興國中第 64 屆科展《奧秘包絡線》決賽說明書，沿用尖圓、瓣圓、分點與繞線的討論。P29 的 Cusp、Vertex 術語參考 [Encyclopedia of Mathematics：Epicycloid](https://encyclopediaofmath.org/wiki/Epicycloid)。P38–41 取材自講者的〈杯中的秘密〉。
- P35A [Batman Curve](https://mathworld.wolfram.com/BatmanCurve.html)（Wolfram MathWorld）。P35B [Iron Man](https://www.desmos.com/calculator/wj7ckxwoan)（Desmos）。兩頁由原始方程式離線繪製，生成程式為 tools/build_curve_quiz.py。
- 網頁方程式使用本機 KaTeX Main 和 KaTeX Math 字型，詳見 [SIL Open Font License](assets/fonts/OFL.txt)。
- P36–37 依傅立葉歷史肖像重繪閉合線稿，參考 [El País 肖像](https://elpais.com/ciencia/2020-10-01/la-serie-que-cambio-el-mundo.html)。程式按等弧長取樣，依振幅排序。
- P49–50 弦族與成品圖取自講者提供的《奧秘包絡線》簡報第 20–23 頁。
