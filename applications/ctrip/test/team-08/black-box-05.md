# Black-Box 05：双击 `Save traveler` 一次保存生成两条相同的常用旅客记录

## 1. 测试方法与设计依据

- **测试方法**：黑盒测试，对 `Save traveler` 的触发方式做等价类划分。baseline 采用单击保存；本用例取"对同一次表单提交双击"这一类。该问题最早在本组的探索式测试中发现，这里将其整理为可自动复现的用例。
- **输入设计**：使用账号 `traveler_create`，旅客姓名使用带运行标识的隔离名称（`Wang Wu <run> <worker> <hash>`），证件号为 baseline fixture 中的合法身份证 `110101199001011237`。保存时对按钮执行一次双击，随后刷新页面，并按精确姓名搜索。
- **源码印证**（白盒对照，非设计主依据）：
  - `applications/ctrip/frontend/pages-account.js` 第 188–199 行：`#save-traveler` 的点击处理在 `await api('personal.add_traveler', ...)` 返回前，既不禁用按钮，也没有"提交中"标志，第二次点击会再发一次请求。
  - `applications/ctrip/backend/app.py` 第 414–420 行：`personal.add_traveler` 只检查姓名非空，随后直接 `INSERT INTO travelers`，没有按同一账号、姓名和证件号去重。

## 2. 需求依据

- **`REQ-5.3`（Save a reusable traveler）**：
  > `Saving the isolated Wang Wu name and a valid ID adds that owner-specific traveler to "Traveler list"(role=region), displaying masked 110101********1237 and persisting after reload.`
  > `Exactly one record per business identity appears in the named list region.`
- **`REQ-5.16`（Find a traveler created in the current session）**：
  > `entering its exact isolated name in "Traveler name"(role=textbox) and clicking "Search travelers"(role=button) finds that same record and masked identity`
  > `Exactly one record per business identity appears in the named list region.`
- 一次保存操作对应一个旅客身份（同一姓名、同一证件号），列表中应只有一条记录。

## 3. 与已有测试的区别

- `test/baseline/REQ-5.3.spec.ts` 用 `createTraveler` 单击保存，只断言列表中记录可见、刷新后保留；`REQ-5.16.spec.ts` 同样是单击保存后搜索。baseline 没有覆盖双击或重复触发保存。
- 本组 BB-03 关注的是默认联系人标志未互斥，属于联系人模块的状态字段问题；本用例针对旅客新增的重复提交，根因不同。
- 上游 Ctrip PR 与 `REQ-5` 的豁免项（旅客国籍、性别、生日、手机号等扩展字段）均不涉及重复保存。

## 4. 前置条件与复现步骤

### 前置条件

- 启动 Ctrip 应用（在 `applications/ctrip` 目录执行 `.\start.bat` 或 `sh start.sh`）。
- 使用预置账号 `traveler_create`（`ctrip_traveler_create@example.com` / `Travel1234`，来自 baseline fixture）。

### 手动复现步骤

1. 登录后依次进入 `My account` → `Personal center` → `Common information` → `Travelers`。
2. 点击 `Add traveler`，填写一个列表中尚不存在的 `Full name`，`ID number` 填 `110101199001011237`。
3. 对 `Save traveler` 按钮做一次正常的鼠标双击。
4. 刷新页面，在 `Traveler name` 中输入该姓名并点击 `Search travelers`。
5. 统计 `Traveler list` 中的记录数。

### 自动化复现命令

在仓库根目录执行（需已安装 `tools/whitebox-demo` 依赖及 Playwright Chromium）：

```powershell
node tools/whitebox-demo/cli.mjs run --app ctrip --source frontend/pages-account.js --source backend/app.py --new-test test/team-08/black-box-05-double-click-save-traveler-duplicates.spec.ts
```

## 5. 预期行为与实际行为

- **预期行为**：一次保存只新增一条旅客记录，刷新并按精确姓名搜索后，`Traveler list` 中该旅客恰好一条，证件显示为 `110101********1237`。
- **实际行为**：刷新后按精确姓名搜索，`Traveler list` 中出现两条姓名、证件掩码都相同的记录，各自带有独立的 `Edit` 和 `Delete` 按钮。

## 6. 证据

- **自动化测试脚本**：[black-box-05-double-click-save-traveler-duplicates.spec.ts](black-box-05-double-click-save-traveler-duplicates.spec.ts)
- **关键断言失败输出**（第一行为业务断言）：
  ```text
  Error: Expected exactly 1 record for "Wang Wu <run> 0 <hash>" after one save, found 2
  expect(received).toBe(expected) // Object.is equality
  ```
- **实际运行截图**：刷新并精确搜索后，列表中有两条相同的旅客记录：

  ![Two identical traveler records after one double-click save](assets/bb05-duplicate-travelers-after-double-click.png)
