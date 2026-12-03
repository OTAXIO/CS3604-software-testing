# Black-Box 07：航班结果页 `Monthly fares` 中业务日期之前的 `2026-07-18` 仍可点击

## 1. 测试方法与设计依据

- **测试方法**：黑盒测试，对出发日期做边界值分析，并在不同日期入口之间比较。`2026-07-18` 是业务日期 `2026-07-19` 的前一天，属于无效边界。baseline 只在首页 `Departure date` 日历检查该日期；本用例检查航班结果页 `More dates` 打开的 `Monthly fares`。该问题最早在本组的探索式测试中发现（见 [exploratory-testing.md](exploratory-testing.md)）。
- **输入设计**：访客搜索成都 → 广州、`2026-07-21`，在结果页 `Date bar` 中点击 `More dates`，检查 `2026-07-18` 按钮的状态。
- **源码印证**（白盒对照，非设计主依据）：
  - `applications/ctrip/frontend/pages-flights.js` 第 124–131 行：`Monthly fares` 从 `2026-07-18` 起生成 11 个日期按钮，没有最小日期判断，也没有 `disabled` 属性。
  - 同文件第 135–141 行：点击任一按钮都会把它设为出发日期并跳转结果页。
  - 对照 `applications/ctrip/frontend/ui.js` 第 181 行：首页使用的 `calendarPopover` 按 `minDate` 禁用早于业务日期的日期。

## 2. 需求依据

- **`REQ-2.3`（Choose valid journey dates）**：
  > `"2026-07-18"(role=button) is disabled because it precedes July 19.`
- **`REQ-2.8`（Explore nearby and monthly fares）**：
  > `"More dates"(role=button) opens "Monthly fares"(role=dialog) with July 22 and ¥320; Next week exposes July 28.`
- `REQ-2.3` 给出的禁用理由是"早于 7 月 19 日"，这条理由与入口无关；`Monthly fares` 是同一次搜索的另一个出发日期入口。

## 3. 与已有测试的区别

- `test/baseline/REQ-2.3.spec.ts` 的 `Disable past departure dates` 只检查首页日历中的 `2026-07-18`；`test/baseline/REQ-2.8.spec.ts` 的 `Open monthly fares` 只检查 `2026-07-22` 显示 `¥320`，没有检查过去日期。
- 上游仓库已有其他小组的 PR 报告过 `Monthly fares` 中 `2026-07-18` 可选。本用例独立复现，并给出自动化脚本与源码对照。
- 本组 BB-06 是首页往返日期的先后顺序问题，与本用例的结果页月历入口无关。

## 4. 前置条件与复现步骤

### 前置条件

- 启动 Ctrip 应用（在 `applications/ctrip` 目录执行 `.\start.bat` 或 `sh start.sh`），访客状态即可。

### 手动复现步骤

1. 打开首页，`Origin` 填 `Chengdu`、`Destination` 填 `Guangzhou`，`Departure date` 选 `2026-07-21`，点击 `Search flights`。
2. 在结果页 `Date bar` 中点击 `More dates`，弹出 `Monthly fares`。
3. 观察 `2026-07-18` 按钮是否可点击；点击后观察出发日期。

### 自动化复现命令

在仓库根目录执行（需已安装 `tools/whitebox-demo` 依赖及 Playwright Chromium）：

```powershell
node tools/whitebox-demo/cli.mjs run --app ctrip --source frontend/pages-flights.js --new-test test/team-08/black-box-07-monthly-fares-past-date-selectable.spec.ts
```

## 5. 预期行为与实际行为

- **预期行为**：`2026-07-18` 早于业务日期 `2026-07-19`，在 `Monthly fares` 中应与首页日历一样处于禁用状态。
- **实际行为**：`2026-07-18` 按钮可点击；探索式测试中点击后，出发日期被设为 `2026-07-18`，结果页显示 `No flights found`。

## 6. 证据

- **自动化测试脚本**：[black-box-07-monthly-fares-past-date-selectable.spec.ts](black-box-07-monthly-fares-past-date-selectable.spec.ts)
- **关键断言失败输出**（第一行为业务断言）：
  ```text
  Error: Monthly fares offers 2026-07-18 as an enabled departure date before July 19
  ```
- **实际运行截图**：`Monthly fares` 中 `2026-07-18` 与其他日期一样显示为可点击：

  ![Monthly fares with 2026-07-18 enabled](assets/bb07-monthly-fares-july-18-enabled.png)
