# Black-Box 03：新增第二个默认联系人时不清除原有默认标记，导致同账号同时存在多个 Default 联系人

## 1. 测试方法与设计依据

- **测试方法**：黑盒测试（状态转换测试与默认标记唯一性检查）。
- **输入设计**：在已有 1 名默认联系人（`Zhang San`，带 `Default` 标识）的预置账号 `contact_search` 下，通过 UI 新增第二名联系人并勾选 `Default contact`，保存并刷新页面后检查联系人列表中带有 `Default` 标识的记录数。
- **白盒根因辅助定位**：
  - `applications/ctrip/backend/app.py` 第 431–439 行（`personal.add_contact`）：收到 `is_default: true` 时直接执行 `INSERT INTO contacts(owner_id,name,mobile,email,is_default) VALUES(?,?,?,?,?)` 写入 `1`，未先对该 `owner_id` 已有记录执行 `UPDATE contacts SET is_default=0 WHERE owner_id=?`。

## 2. 需求依据

- **`REQ-5.7`（Save a default notification contact）**：
  > `"Add contact"(role=region) collects "Contact name"(role=textbox), "Mobile number"(role=textbox), and "Email"(role=textbox), with "Default contact"(role=checkbox). "Save contact"(role=button) creates an account-owned entry in "Contact list"(role=region) showing the submitted values and Default state, persisting after reload.`
- **参考截图与预期依据说明**：
  - `REQ-5.7` 原文未逐字写明“同一账号只能有一个默认联系人”；本用例的预期依据来自 `Default contact`（默认联系人）的业务语义，以及参考截图 `applications/ctrip/requirements/reference/add_contact.png`（`IMG-ADD-CONTACT`）中的表单说明（“设置的默认联系人信息会在预订过程中优先展示”与“设置为默认联系人”复选框）。
  - 注：`applications/ctrip/requirements/reference/contact.png`（`IMG-CONTACT`）为隐私脱敏后的列表截图，未直接展示默认徽章，因此列表中的多默认冲突以 `Default contact` 语义与目标实现自身展示的 `Default` 标识为判断依据。

## 3. 与已有测试的区别

- 基线测试 `test/baseline/REQ-5.7.spec.ts` 使用初始联系人为空的账号 `contact_create`，仅添加了该账号的第 1 条默认联系人，未测试“账号已存在默认联系人 → 再将新联系人设为默认”的状态转换。
- 本用例在已有默认联系人（`contact_search` 名下的 `Zhang San`）的基础上新增第二条默认联系人，并在页面刷新后检查默认状态的持久化结果。

## 4. 前置条件与复现步骤

### 前置条件

- 启动 Ctrip 应用（在 `applications/ctrip` 目录执行 `.\start.bat` 或 `sh start.sh`）。
- 使用预置账号 `ctrip_contact_search@example.com`（密码 `Travel1234`），该账号初始包含 1 位默认联系人 `Zhang San`。

### 手动复现步骤

1. 使用 `ctrip_contact_search@example.com` / `Travel1234` 登录，依次进入 `My account` → `Personal center` → `Common information` → `Contacts`。
2. 确认列表中 `Zhang San` 已带有 `Default` 标签。
3. 点击 `Add contact`，填写新联系人信息（如 `Contact name = Wang Wu`、`Mobile number = 13800000088`、`Email = wang.wu.default@example.com`），勾选 `Default contact`，点击 `Save contact`。
4. 刷新浏览器页面，观察 `Contact list` 中带有 `Default` 标签的联系人数量。

### 自动化复现命令

在仓库根目录执行（需已安装 `tools/whitebox-demo` 依赖及 Playwright Chromium）：

```powershell
node tools/whitebox-demo/cli.mjs run --app ctrip --source backend/app.py --source frontend/pages-account.js --new-test test/team-08/black-box-03-multiple-default-contacts.spec.ts
```

## 5. 预期行为与实际行为

- **预期行为**：依据 `Default contact` 的语义及 `add_contact.png` 中预订优先展示默认联系人的设计，将新联系人设为默认后，同一账号应仅保留最新设定的 1 名默认联系人，原有 `Zhang San` 的 `Default` 标签应被取消，刷新后仍保持唯一。
- **实际行为**：保存并刷新页面后，`Zhang San` 与新增联系人同时显示 `Default` 标签，数据库 `contacts` 表中同一 `owner_id` 并存多条 `is_default = 1` 的记录。

## 6. 证据

- **自动化测试脚本**：[black-box-03-multiple-default-contacts.spec.ts](black-box-03-multiple-default-contacts.spec.ts)
- **关键断言失败输出**：
  ```text
  Error: Expected exactly 1 default contact after designating "Wang Wu ..." as default, but found 2 simultaneous Default contacts
  ```
- **实际运行截图**（刷新页面后两条记录同时带有 `Default` 标签）：

  ![Multiple simultaneous default contacts](assets/bb03-multiple-default-contacts.png)
