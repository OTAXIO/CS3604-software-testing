# Black-Box 06：往返行程先选好回程，再把去程改到回程之后，回程保持更早日期并显示负天数

## 1. 测试方法与设计依据

- **测试方法**：黑盒测试，对日期编辑顺序做状态组合。baseline 按"先去程、后回程"的顺序选择日期；本用例在已经选好合法回程后，再修改去程，使原回程落在新去程之前。该问题最早在本组的探索式测试中发现（见 [exploratory-testing.md](exploratory-testing.md)）。
- **输入设计**：去程 `2026-07-21`，回程 `2026-07-25`（需求给出的四天行程），再把去程改为 `2026-07-28`。
- **源码印证**（白盒对照，非设计主依据）：
  - `applications/ctrip/frontend/pages-core.js` 第 236–241 行：去程日历的 `onSelect` 只执行 `quickState.depart = iso`，没有检查或清除已有的 `quickState.ret`。
  - 同文件第 161–162 行：只要是往返且两个日期都有值，就直接显示 `dateDiffDays(depart, ret)`，结果为负也照样显示。
  - 同文件第 275 行：回程日历用 `minDate: quickState.depart` 禁用早于去程的日期，说明实现本身也把"回程不早于去程"当作规则，只是修改去程时没有再次检查。

## 2. 需求依据

- **`REQ-2.3`（Choose valid journey dates）**：
  > `Selecting "2026-07-25"(role=button) after July 21 displays a four-day trip, while "2026-07-20"(role=button) is disabled as a return before departure.`
- 需求把"早于去程的回程"列为不可选的无效日期。修改去程后让回程早于去程，得到的就是需求禁止的日期组合。

## 3. 与已有测试的区别

- `test/baseline/REQ-2.3.spec.ts` 中的 `Add a four-day return trip` 和 `Disable return before departure` 都是先定去程、再打开回程日历，没有在回程确定后再修改去程。
- 上游仓库已有其他小组的 PR 报告过回程早于去程、显示负天数的现象。本用例从"先定回程、再改去程"的路径独立复现，并提供可自动运行的脚本和源码定位。
- 本组其他用例均不涉及首页日期选择。

## 4. 前置条件与复现步骤

### 前置条件

- 启动 Ctrip 应用（在 `applications/ctrip` 目录执行 `.\start.bat` 或 `sh start.sh`），访客状态即可。

### 手动复现步骤

1. 打开首页，点击 `Departure date`，选择 `2026-07-21`。
2. 点击 `Add return`，确认 `Round trip` 被选中，在回程日历中选择 `2026-07-25`，页面显示 `4 days`。
3. 再次点击 `Departure date`，选择 `2026-07-28`。
4. 观察 `Return date` 和行程天数。

### 自动化复现命令

在仓库根目录执行（需已安装 `tools/whitebox-demo` 依赖及 Playwright Chromium）：

```powershell
node tools/whitebox-demo/cli.mjs run --app ctrip --source frontend/pages-core.js --new-test test/team-08/black-box-06-departure-moved-after-return.spec.ts
```

## 5. 预期行为与实际行为

- **预期行为**：回程不能早于去程。去程改到 `2026-07-28` 后，原回程 `2026-07-25` 应被清除或调整，或者去程日历不允许选到回程之后。
- **实际行为**：`Departure date` 显示 `2026-07-28`，`Return date` 仍为 `2026-07-25`，行程天数显示 `-3 days`。

## 6. 证据

- **自动化测试脚本**：[black-box-06-departure-moved-after-return.spec.ts](black-box-06-departure-moved-after-return.spec.ts)
- **关键断言失败输出**（第一行为业务断言）：
  ```text
  Error: Return date 2026-07-25 stays before departure 2026-07-28 after departure was moved
  ```
- **实际运行截图**：去程 `2026-07-28`、回程 `2026-07-25`，下方显示 `-3 days`：

  ![Return date earlier than departure with -3 days](assets/bb06-return-before-departure.png)
