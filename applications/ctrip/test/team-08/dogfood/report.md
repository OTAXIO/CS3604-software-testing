# Dogfood Report: Ctrip

| Field | Value |
|-------|-------|
| **Date** | 2026-12-03（Asia/Shanghai） |
| **App URL** | http://127.0.0.1:4317/ |
| **Session** | ctrip-dogfood-704108f1eb6b |
| **Scope** | ARC-Bench Ctrip 全站黑盒探索 |

## Summary

| Severity | Count |
|----------|-------|
| Critical | 0 |
| High | 0 |
| Medium | 5 |
| Low | 0 |
| **Total** | **5** |

## 执行与结论

Ctrip 全站黑盒探索于 2026-12-03 执行，覆盖账户、机票、预订与支付、订单、常用信息、账号设置、航班动态、报销及机场服务。

| 指标 | 实际结果 |
|---|---:|
| 页面路由类型 | 20 |
| 不同页面实例 | 24 |
| 独立业务流程 | 25 |
| 探索 Charter | 10 |
| 需求模块覆盖 | 9/9（100%） |
| 需求叶子项探索覆盖 | 97/97（100%） |
| 观察通过的需求叶子项 | 93 |
| 扩展失败关联的需求叶子项 | 4 |
| 原始需求关联的独立缺陷 | 3 |
| 需求外可用性缺陷 | 2 |

需求覆盖表示至少执行过一条相应的公开 UI 行为，包含等价数据和探索性组合。需求原文有 152 个场景。此次属于探索式测试，未作 152 场景逐项独立验收。页面实例数按路由和实际内容实体计数，5 个真实机场详情纳入其中。登录模式、注册步骤、编辑表单、标签、弹窗、空列表和误跳转目标均不重复计入页面次数。

### 测试依据与环境

- 原始 `requirements/requirements.yaml`，包括 REQ-1 至 REQ-9、公开种子前置条件、指定业务时钟 2026-07-19T08:00:00+08:00 及 46 张参考图。以需求约定的字段、角色、价格、订单状态与数据关系为业务判据。
- 仓库提交 `cfacdb1`，macOS arm64，项目内安装的 agent-browser 0.45.0，Google Chrome for Testing 158.0.8127.107。桌面测试主视口 1280×577，补充试验 1440×1000 和 390×844。
- 原应用目录的启动器与前后端文件复制到 `/private/tmp/ctrip-dogfood-app.XXHooa`；`sh start.sh --host 127.0.0.1 --port 4317` 启动独立副本，Python 3.15.0 / SQLite，运行时数据由应用初始化。
- 在首次安装 agent-browser 之前，为核实原始数据及隔离启动，查看了启动器、服务端数据库路径与内置 seed 段。此为测试准备阶段对源码的有限读取，偏离 dogfood 的完全不读源码要求。后续探索、缺陷判断和复现完全使用公开需求与浏览器交互。
- 注册、修改、删除、支付均在独立本机模拟应用内完成。通过公开界面产生数据；验证码使用需求给定的模拟码。运行中的数据库与原始数据库隔离。仓库状态未见改动，其原数据库 SHA-256 在测试前后相同。
- 每个交互缺陷先复跑，再录制 WebM 并分步截图。页面快照与周期性浏览器日志、操作时间序列随证据交付。浏览器与临时应用已关闭。

### 主要发现与影响

| ID | 缺陷 | 严重度 | 分类 |
|---|---|---|---|
| ISSUE-001 | 双击保存旅客生成持久化重复记录 | Medium | 需求关联 |
| ISSUE-002 | 结果月历可选择过去日期 | Medium | 需求关联 |
| ISSUE-003 | 四个机场目录链接进入错误机场 | Medium | 需求外可用性 |
| ISSUE-004 | 改去程后回程早于去程并显示负数 | Medium | 需求关联 |
| ISSUE-005 | 全局搜索框接受输入但提交无反馈 | Medium | 需求外可用性 |

三条业务需求关联缺陷集中于可重复提交和跨状态日期校验。主订票与支付链路可完成，订单生命周期、已测复用数据 CRUD、账号信息管理、航班动态及报销流程在本次条件下可执行。机场目录错误和全局搜索无反馈存在其他导航入口可用于已支持的业务，故定为 Medium。

### 补充观察

- 常用联系人可同时存在两条带 Default 标识的记录。需求未定义单一默认选择，保留观察。
- 由预订返回结果页再用浏览器返回时，未提交旅客姓名、证件和联系手机修改被清空。需求未规定临时草稿跨页面持久化，保留观察。
- Multi-city 可选，但表单没有新增航段控件；原文将多城市细节列作能力背景，本次仅记录入口及选中状态。
- 机场目录 B/C/G/S 有可访问数据，其余字母可切换。独立长列表分页控件未出现，日期条翻周已实际测试。
- 服务启动日志出现 favicon.ico 的 404（图标请求），核心交互未因此中断。各页面的 agent-browser errors/console 采集无返回项，没有形成额外已确认缺陷。

### 交付索引

- [探索式测试 Charter](charters.md)
- [实际探索路径与操作记录](exploration-log.md)
- [页面、业务流程和 97 条需求覆盖表](coverage.md)
- [确认缺陷清单](bugs.md)
- [证据目录](evidence/)，包括逐步截图、复现视频、DOM 快照与浏览器日志。

## Issues

### ISSUE-001 — 双击保存旅客生成两条重复记录

| Field | Value |
|---|---|
| Severity | Medium |
| Category | functional（需求相关，重复提交） |
| Module / URL | 常用信息 / `/#/travelers` |
| Requirement | REQ-5.3、REQ-5.16（一次添加恰好一条、查询新记录唯一且掩码一致） |
| Repro Video | [ISSUE-001-repro.webm](evidence/videos/ISSUE-001-repro.webm) |

**前置条件**　以公开测试账号 `ctrip_personal_read@example.com` / `Travel1234` 登录，经 My account → Personal center → Common information → Travelers。待添加姓名尚不存在。

1. 进入旅客列表。[步骤 1](evidence/screenshots/ISSUE-001-step-1.png)
2. 点击 Add traveler。[步骤 2](evidence/screenshots/ISSUE-001-step-2.png)
3. 输入 Full name 为 Dogfood Double Video、ID number 为 110101199001011237。[步骤 3](evidence/screenshots/ISSUE-001-step-3.png)
4. 对 Save traveler 执行一次正常鼠标双击。[步骤 4](evidence/screenshots/ISSUE-001-step-4.png)
5. 刷新页面，查看同名旅客数量。[结果（精确搜索，完整显示两条重复）](evidence/screenshots/ISSUE-001-visible-result.png)

**预期**　一次新增操作创建恰好一条记录，刷新后仍为一条。

**实际**　同时出现两个 Dogfood Double Video 记录，两个证件掩码均为 110101********1237。刷新后仍保留两条。首次发现使用 Wang O’Neil 张，再以 Dogfood Double Retry 重试，录制使用第三个姓名，随后用 Dogfood Double Visible 在 1440×1000 视口再次录制。四次均产生重复数据。

**影响**　常用旅客数据重复，选择和维护旅客时产生歧义，需要手动删除额外记录。普通单击仍可使用。

[补充清晰录屏（含刷新与精确搜索）](evidence/videos/ISSUE-001-visible-repro.webm) · [第二次录制结果](evidence/screenshots/ISSUE-001-visible-repro-result.png) · [完整 DOM](evidence/logs/ISSUE-001-snapshot.txt) · [浏览器日志](evidence/logs/ISSUE-001-browser.txt)

### ISSUE-002 — 航班结果月历可选择已经过去的日期

| Field | Value |
|---|---|
| Severity | Medium |
| Category | functional（跨入口日期约束不一致） |
| Module / URL | 航班搜索结果 / `/#/flights` |
| Requirement | REQ-2.3（过去日期禁用）、REQ-2.7、REQ-2.8（结果日期与航班搜索） |
| Repro Video | [ISSUE-002-repro.webm](evidence/videos/ISSUE-002-repro.webm) |

**前置条件**　访客；业务时钟为 2026-07-19；首页默认 Chengdu、Guangzhou。

1. 初始首页。[步骤 1](evidence/screenshots/ISSUE-002-step-1.png)
2. 点击 Departure date，确认 07-18 禁用。[步骤 2（大视口补拍）](evidence/screenshots/ISSUE-002-home-disabled.png)
3. 选 07-21，点击 Search flights，看见三个航班。[步骤 3](evidence/screenshots/ISSUE-002-step-3.png)
4. 点击 More dates。[步骤 4](evidence/screenshots/ISSUE-002-step-4.png)
5. 点击月历中的 2026-07-18。[结果](evidence/screenshots/ISSUE-002-result.png)

**预期**　订票日期限制在各日期选择入口一致，业务时钟之前的 07-18 不可选择。

**实际**　首页同一天是 disabled，结果月历中却可点击；随后 Departure date 被设置成 2026-07-18，显示 No flights found。三次重试均复现。

**影响**　用户从已存在航班的搜索误入无效日期的空结果，需要重新选择有效日期才能订票。

[完整 DOM](evidence/logs/ISSUE-002-snapshot.txt) · [浏览器日志](evidence/logs/ISSUE-002-browser.txt)

### ISSUE-003 — 四个机场目录链接指向错误机场详情

| Field | Value |
|---|---|
| Severity | Medium |
| Category | functional（目录扩展可用性问题） |
| Module / URL | 机场指南 / `/#/airports` |
| Requirement | REQ-9.2、REQ-9.4 提供目录；具体东京、新加坡、重庆、长春的详情内容没有独立需求判定 |
| Repro Video | [ISSUE-003-repro.webm](evidence/videos/ISSUE-003-repro.webm) |

**前置条件**　访客，从 Flights → More services → Airport guide 进入目录。

1. 打开机场指南。[步骤 1](evidence/screenshots/ISSUE-003-step-1.png)
2. 切换 International and Hong Kong, Macau, Taiwan airports 标签。[步骤 2](evidence/screenshots/ISSUE-003-step-2.png)
3. 点击 Tokyo Narita Airport，页面显示 Hong Kong International Airport。[步骤 3](evidence/screenshots/ISSUE-003-step-3.png)
4. 返回机场指南，切换 Domestic airports 并点 C。[步骤 4](evidence/screenshots/ISSUE-003-step-4.png)
5. 点击 Chongqing，页面显示 Beijing Capital Airport。[结果](evidence/screenshots/ISSUE-003-result.png)

**预期**　机场名称链接打开同名机场的介绍；如果详情未提供，明确提示不可用。

**实际**　Tokyo Narita Airport、Singapore Changi Airport 均打开 Hong Kong International Airport；Chongqing、Changchun 均打开 Beijing Capital Airport。东京和重庆在录制中再次复现。

**影响**　无法从这些入口获得对应机场信息，误导行前交通和服务查询。四个入口按同一类目录导航缺陷计一次。此发现归入需求之外的可用性问题，避免将未明确提供的详情内容计为需求失败。

[完整 DOM](evidence/logs/ISSUE-003-snapshot.txt) · [浏览器日志](evidence/logs/ISSUE-003-browser.txt)

### ISSUE-004 — 修改往返出发日后保留更早的回程，显示负数天数

| Field | Value |
|---|---|
| Severity | Medium |
| Category | functional（日期状态组合约束） |
| Module / URL | 首页机票搜索 / `/#/` |
| Requirement | REQ-2.3（有效去程与回程；回程不得早于去程） |
| Repro Video | [ISSUE-004-visible-repro.webm](evidence/videos/ISSUE-004-visible-repro.webm) |

**前置条件**　访客，首页机票表单；选择 Round trip。

1. 设出发日 2026-07-21。[步骤 1](evidence/screenshots/ISSUE-004-visible-step-1.png)
2. 设回程 2026-07-25，观察 4 days。[步骤 2](evidence/screenshots/ISSUE-004-visible-step-2.png)
3. 再打开 Departure date。[步骤 3](evidence/screenshots/ISSUE-004-visible-step-3.png)
4. 选择 2026-07-28。[结果](evidence/screenshots/ISSUE-004-visible-result.png)

**预期**　回程必须在去程当天或之后；修改去程使原回程不合法时，应清除或调整回程、或限制去程选择。

**实际**　Departure date 显示 2026-07-28，Return date 仍为 2026-07-25，行程长度显示 -3 days。两次重复并录像验证。

**影响**　往返行程形成逻辑无效的日期组合，用户必须手动更正回程。该问题由修改既有往返日期顺序触发，与 ISSUE-002 的不同日期选择器跨当前日限制无关。

[完整 DOM](evidence/logs/ISSUE-004-snapshot.txt) · [浏览器日志](evidence/logs/ISSUE-004-browser.txt)

### ISSUE-005 — 全局站内搜索框接受输入但按 Enter 没有反馈

| Field | Value |
|---|---|
| Severity | Medium |
| Category | ux / functional（需求外可用性） |
| Module / URL | 全局导航 / 首页 `/#/` |
| Requirement | REQ-1.1 要求 searchbox 可见；文档未定义全局检索结果 |
| Repro Video | [ISSUE-005-repro.webm](evidence/videos/ISSUE-005-repro.webm) |

**前置条件**　访问首页；JD5162 是公开票务库存中的航班，Airport guide 是应用内已有服务。

1. 找到导航搜索框，清空现有内容。[步骤 1](evidence/screenshots/ISSUE-005-step-1.png)
2. 输入 JD5162。[步骤 2](evidence/screenshots/ISSUE-005-step-2.png)
3. 按 Enter，等待页面响应。[结果](evidence/screenshots/ISSUE-005-result.png)

**预期**　根据界面占位提示 Search destinations, flights and services，提交后显示匹配结果或明确的空结果、错误提示。

**实际**　输入文本保留原处，URL、页面与结果均无变化。换 Airport guide 并按 Enter 后相同；再次录制 JD5162。

**影响**　用户无法通过导航搜索快速寻找航班和服务，必须改用不同的独立导航入口。作为需求外可用性问题计数。

[完整 DOM](evidence/logs/ISSUE-005-snapshot.txt) · [浏览器日志](evidence/logs/ISSUE-005-browser.txt)
