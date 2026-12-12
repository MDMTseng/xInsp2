# Step map + HMI mockups

Screens from the NodeUXLab design canvas, for [`../step-map-and-hmi.md`](../step-map-and-hmi.md).
They are pictures of mockups: nothing here runs, and every value is sample data
(the top-inspection example: 3 slots, slot 1 NG on 瑕疵2).

- `*.png` — screenshots at 2×; GitHub shows them inline.
- `*.html` — static snapshots of the rendered mockup (scripts removed). Open in a browser;
  fonts come from Google Fonts when online, otherwise a fallback font is used.
- `index.html` — all of them on one page with captions (Chinese).

For the code map there is now a working template (open it, click around, replay a
run with nested loops) and a detailed spec: [`../step-map-ui/`](../step-map-ui/spec.md).

## G · 程式地圖（本文件採用的方向）

### G1-code-map

預設畫面：左邊 inspect.cpp，每個 XI_STEP 上方有執行摘要；中間每個 step 一個節點，不連線；XI_EACH("slot") 是虛線範圍框；下方影像與細節。

![G1-code-map](G1-code-map.png)

### G2-slot1-judge

切到 slot 1（NG）並選「判定」：節點、影像疊圖、細節面板都換成 slot 1 的值；瑕疵2 0.31 > 0.22；參數標出來源（料號 / 機台覆寫）。

![G2-slot1-judge](G2-slot1-judge.png)

### G3-order-numbers

打開「執行順序」：每個節點標上執行序號。路徑線與重播時間條已做進可操作的範本 ../step-map-ui/template.html。

![G3-order-numbers](G3-order-numbers.png)

### G4-segment-step

選「分割 ONNX」：程式碼跳到 31–33 行，細節顯示這一步的 show 與耗時。

![G4-segment-step](G4-segment-step.png)

## H · 產線 HMI（卡片綁步驟路徑）

### H1-overview-operator

操作員總覽：影像卡（每層疊圖標出來自哪個步驟）、本次判定、本班良率、NG 原因 Pareto、各 slot NG、數值卡。

![H1-overview-operator](H1-overview-operator.png)

### H2-compose-picker

工程師的編排模式：每張卡標出綁定路徑；數值卡的綁定清單列出所有步驟的值與目前數值，影像類反灰。

![H2-compose-picker](H2-compose-picker.png)

### H3-flow

流程頁：直接用程式地圖的版面，唯讀；點節點看目前 slot 的值。

![H3-flow](H3-flow.png)

### H4-ng-log

NG 紀錄：依原因篩選；點一筆看當次各步驟數值；重播與「在程式地圖開啟」依角色開放。

![H4-ng-log](H4-ng-log.png)

### H5-params

參數頁（技術員）：參數依讀取它的步驟分組，依角色開放調整；改完待套用，套用後寫入機台層並留紀錄。

![H5-params](H5-params.png)

## 先前比較過的方案（附錄 B）

### A-auto-lift

A · 陣列自動逐一（Aurora 式 T[] 埠）

![A-auto-lift](A-auto-lift.png)

### B-scope-frames

B · 範圍框（for each 區域與出口設定）

![B-scope-frames](B-scope-frames.png)

### C-drill-in

C · 子程式進入

![C-drill-in](C-drill-in.png)

### D-object-tree

D · 物件樹

![D-object-tree](D-object-tree.png)

### E-scope-groups

E · 範圍連線＋下拉綁定＋可進入的 Group（VisionMaster 式）

![E-scope-groups](E-scope-groups.png)

### F-input-adaptor

F · 輸入轉接器（選欄位 / 組合欄位 / fx）

![F-input-adaptor](F-input-adaptor.png)
