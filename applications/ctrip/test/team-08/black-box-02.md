# Black-Box 02：选择 Business 舱位搜索后点击 Book，预订页舱位被硬编码覆写为 Economy

## 1. 测试方法与设计依据

- **测试方法**：黑盒测试（等价类划分与跨页面数据保持验证）。
- **输入设计**：在 `Cabin class` 下拉框中选取非默认等价类 `Business`（区别于默认 `Economy`），使用已发布的航班路由 `Chengdu → Guangzhou`（`2026-07-21`，航班 `JD5162`）执行“首页搜索 → 结果页展开票价 → 点击 Book 进入预订页”流程，检查所选舱位在进入预订页后是否保留。
- **白盒根因辅助定位**：
  - `applications/ctrip/frontend/pages-flights.js` 第 237–241 行：展开票价面板硬编码渲染 `Economy fare` 分组，未使用 `view.cabin`；
  - `applications/ctrip/frontend/pages-flights.js` 第 256–260 行：点击 `Book` 构造 `/book` 查询参数时硬编码写入 `cabin: 'Economy'`；
  - `applications/ctrip/frontend/pages-flights.js` 第 306–308 行：`renderBooking` 未读取 `query.get('cabin')`，面包屑链接与副标题均硬编码为 `Economy`。

## 2. 需求依据

- **主要依据 — `REQ-2.12`（Select the identified flight and fare）**：
  > `Clicking its "Book"(role=button) opens Book flight for JD5162 with the selected route, date, and fare preserved.`
  （注：`REQ-2.12` 的示例场景仅以 `Economy fare` 为例，未单独定义 `Business` 运价金额，但明确要求进入 `Book flight` 后保留已选行程与票价条件。）
- **前置参考 — `REQ-2.5` 与 `REQ-2.7`**：
  - `REQ-2.5`：`"Cabin class"(role=combobox) includes Economy and retains the chosen option during search.`（搜索与结果页阶段已满足该要求，结果页正确保留了 `Business`。）
  - `REQ-2.7`：`Flight results permits changing route criteria, "Departure date"(role=textbox), and "Cabin class"(role=combobox).`
- **参考截图**：`applications/ctrip/requirements/reference/search_results.png`（`IMG-SEARCH-RESULTS`）、`applications/ctrip/requirements/reference/book2.png`（`IMG-BOOK2`）。

## 3. 与已有测试的区别

- 基线测试 `test/baseline/REQ-2.5.spec.ts`、`test/baseline/REQ-2.7.spec.ts` 与 `test/baseline/REQ-2.12.spec.ts` 均只选择了默认的 `Economy` 舱位，未测试选择 `Business` 或 `First` 后展开票价并进入 `Book flight` 的流程。
- 本用例覆盖 `Business` 舱位从结果页跳转至 `Book flight` 的衔接环节。

## 4. 前置条件与复现步骤

### 前置条件

- 启动 Ctrip 应用（在 `applications/ctrip` 目录执行 `.\start.bat` 或 `sh start.sh`，打开终端打印的 URL；无需登录）。

### 手动复现步骤

1. 打开首页，在 `Cabin class` 下拉框中选择 `Business`。
2. 保持或填写 `Origin = Chengdu`、`Destination = Guangzhou`、`Departure date = 2026-07-21`，点击 `Search flights`。
3. 在 `Flight results` 页面确认副标题显示 `Chengdu to Guangzhou · 2026-07-21 · Business`，`Cabin class` 下拉框保持为 `Business`（搜索阶段正常保留）。
4. 在 `Flight JD5162` 卡片中点击 `Show fares`，观察展开的票价分组仅提供 `Economy fare`；点击 `Book`。
5. 观察浏览器地址栏 URL 与 `Book flight` 副标题中的舱位信息。

### 自动化复现命令

在仓库根目录执行（需已安装 `tools/whitebox-demo` 依赖及 Playwright Chromium）：

```powershell
node tools/whitebox-demo/cli.mjs run --app ctrip --source frontend/pages-flights.js --new-test test/team-08/black-box-02-cabin-class-overwritten-on-booking.spec.ts
```

## 5. 预期行为与实际行为

- **预期行为**：在搜索阶段已正确保留 `Business` 舱位的前提下，按 `REQ-2.12` 保留已选条件的原则，进入票价选择与 `Book flight` 页面时应保留 `Business` 舱位偏好（或在无对应商务舱运价时向用户提示），不应在跳转时静默将 `cabin` 改写为 `Economy`。
- **实际行为**：
  1. 在已选择 `Business` 的结果页展开 `JD5162` 票价时，仅显示 `Economy fare`；
  2. 点击 `Book` 后，URL 查询参数被硬编码写入 `cabin=Economy`（`#/book?flight=JD5162&date=2026-07-21&origin=Chengdu&destination=Guangzhou&cabin=Economy`）；
  3. `Book flight` 副标题固定显示 `JD5162 · Chengdu → Guangzhou · 2026-07-21 · Economy`，此前选择的 `Business` 舱位未被保留。

## 6. 证据

- **自动化测试脚本**：[black-box-02-cabin-class-overwritten-on-booking.spec.ts](black-box-02-cabin-class-overwritten-on-booking.spec.ts)
- **关键断言失败输出**：
  ```text
  Error: Expected booking route to keep cabin=Business, got http://127.0.0.1:<port>/#/book?flight=JD5162&date=2026-07-21&origin=Chengdu&destination=Guangzhou&cabin=Economy
  ```
- **实际运行截图**：
  - 结果页选定 `Business` 后展开 `JD5162` 仅显示 `Economy fare`：

    ![Flight results with Business selected showing Economy fare](assets/bb02-results-business-shows-only-economy.png)

  - 点击 `Book` 后预订页舱位被覆写为 `Economy`：

    ![Book flight page overwritten to Economy](assets/bb02-booking-cabin-overwritten-economy.png)
