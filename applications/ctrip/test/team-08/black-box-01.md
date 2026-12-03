# Black-Box 01：机场指南目录链接错链，国内重庆/长春跳转至北京首都机场，国际东京成田/新加坡樟宜跳转至香港国际机场

## 1. 测试方法与设计依据

- **测试方法**：黑盒测试（等价类划分与目录导航一致性检查）。
- **输入设计**：将 `Airport guide` 中的机场目录按区域分组选取非默认入口：
  - 国内目录（`Domestic airports`）首字母 `C` 组中除成都外的城市：`Chongqing`（重庆）、`Changchun`（长春）；
  - 国际及港澳台目录（`International and Hong Kong, Macau, Taiwan airports`）中除香港外的机场：`Tokyo Narita Airport`（东京成田机场）、`Singapore Changi Airport`（新加坡樟宜机场）。
  分别点击 `Chongqing` 与 `Tokyo Narita Airport`，核对详情页 URL、主标题、位置与交通/电话信息是否与点击目标一致。
- **白盒根因辅助定位**：
  - `applications/ctrip/frontend/pages-services.js` 第 312–317 行：`DOMESTIC_CITIES.C` 硬编码为 `[['Chengdu', 'chengdu'], ['Chongqing', 'beijing'], ['Changchun', 'beijing']]`，将重庆与长春映射到 `'beijing'`；
  - `applications/ctrip/frontend/pages-services.js` 第 319–323 行：`INTL_AIRPORTS` 将 `'Tokyo Narita Airport'` 与 `'Singapore Changi Airport'` 映射到 `'hongkong'`；
  - `applications/ctrip/frontend/pages-services.js` 第 401 行：`const airport = AIRPORTS[id] || AIRPORTS.beijing;` 对未定义的机场 ID 回退展示北京首都机场。

## 2. 需求依据

- **`REQ-9.2`（Browse airport indexes and weather）**：
  > `Choosing C within "Domestic airports"(role=region) exposes Chengdu, Chongqing, and Changchun links.`
- **`REQ-9.3`（Read an identified airport overview and services）**：打开指定机场后应展示该机场的 Overview（名称、位置、跑道与简介）、Transportation 与 Phone numbers。
- **`REQ-9.4`（Enter the selected regional airport directory）**：提供 `Domestic airports` 与 `International and Hong Kong, Macau, Taiwan airports` 两个区域目录。
- **参考截图**：`applications/ctrip/requirements/reference/airport1.png`（`IMG-AIRPORT1`），参考系统中将“重庆 江北国际机场”“长春 龙嘉国际机场”“东京 成田机场”“新加坡 樟宜机场”分别列为独立机场条目，与北京首都机场、香港赤腊角机场区分。

## 3. 与已有测试的区别

- 基线测试 `test/baseline/REQ-9.2.spec.ts` 仅断言国内字母 `C` 下存在 `Chengdu`、`Chongqing`、`Changchun` 三个链接，未点击 `Chongqing` 或 `Changchun`；`test/baseline/REQ-9.3.spec.ts` 仅打开了 `Beijing Capital Airport`；`test/baseline/REQ-9.4.spec.ts` 仅验证切换到国际目录区域可见，未点击其中任何机场链接。
- 本用例点击国内与国际目录中的非默认机场链接，检查目标详情页是否与所选机场匹配。

## 4. 前置条件与复现步骤

### 前置条件

- 启动 Ctrip 应用（在 `applications/ctrip` 目录执行 `.\start.bat` 或 `sh start.sh`，打开终端打印的 URL；无需登录）。

### 手动复现步骤

1. 在首页顶部导航依次点击 `Flights` → `More services` → `Airport guide`。
2. 在 `Domestic airports` 区域点击字母 `C`，再点击 `Chongqing`（或 `Changchun`）。
3. 观察浏览器 URL、页面主标题、Location 及 Overview 内容。
4. 点击面包屑 `Airport guide` 返回，切换到 `International and Hong Kong, Macau, Taiwan airports` 标签页，点击 `Tokyo Narita Airport`（或 `Singapore Changi Airport`）。
5. 观察浏览器 URL、页面主标题及 Overview 内容。

### 自动化复现命令

在仓库根目录执行（需已安装 `tools/whitebox-demo` 依赖及 Playwright Chromium）：

```powershell
node tools/whitebox-demo/cli.mjs run --app ctrip --source frontend/pages-services.js --new-test test/team-08/black-box-01-airport-directory-misrouting.spec.ts
```

## 5. 预期行为与实际行为

- **预期行为**：按 `REQ-9.2`、`REQ-9.3`、`REQ-9.4` 与参考截图 `airport1.png`，点击 `Chongqing` 应进入重庆对应机场详情页，点击 `Tokyo Narita Airport` 应进入东京成田机场详情页，不应跳转至北京首都机场或香港国际机场。
- **实际行为**：
  1. 点击国内 `C` 组中的 `Chongqing` 后，路由跳转至 `#/airports/beijing`，主标题显示 `Beijing Capital Airport`，Location 为 `Beijing`，交通与电话均为北京首都机场信息（`Changchun` 现象相同）；
  2. 点击国际目录中的 `Tokyo Narita Airport` 后，路由跳转至 `#/airports/hongkong`，主标题显示 `Hong Kong International Airport`，Location 为 `Hong Kong`（`Singapore Changi Airport` 现象相同）。

## 6. 证据

- **自动化测试脚本**：[black-box-01-airport-directory-misrouting.spec.ts](black-box-01-airport-directory-misrouting.spec.ts)
- **关键断言失败输出**：
  ```text
  Error: Clicking "Chongqing" opened "Beijing Capital Airport" at http://127.0.0.1:<port>/#/airports/beijing instead of a Chongqing airport
  ```
- **实际运行截图**：
  - 点击 `Chongqing` 后打开北京首都机场详情页：

    ![Clicking Chongqing opens Beijing Capital Airport](assets/bb01-chongqing-misrouted.png)

  - 点击 `Tokyo Narita Airport` 后打开香港国际机场详情页：

    ![Clicking Tokyo Narita Airport opens Hong Kong International Airport](assets/bb01-tokyo-misrouted.png)
