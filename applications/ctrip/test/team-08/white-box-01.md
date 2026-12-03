# White-Box 01：通过下单并支付产生的新机票订单因 `voucher_status` 保持 `NULL`，未出现在报销凭证 `Pending` 中

## 1. 测试方法与设计依据

- **测试方法**：白盒测试（跨模块数据流分析——追踪 `orders.voucher_status` 字段在 `seed()`、`orders.create`、`orders.pay` 与 `vouchers.list` 四个读写点的状态变化）。
- **源码定位与缺陷路径**：
  1. `applications/ctrip/backend/app.py` 第 222–225 行（`seed()`）：预置待开凭证订单 `CTRIP20260721005`（`payment_status="Paid"`、`display_status="Not traveled"`、`payment_date="2026-07-19"`）显式写入了 `voucher_status="None"`；
  2. `applications/ctrip/backend/app.py` 第 519–532 行（`orders.create`）：经 UI 下单插入新订单时，`INSERT` 列中未包含 `voucher_status` 与 `travel_status`，这两列保持 SQLite 默认值 `NULL`；
  3. `applications/ctrip/backend/app.py` 第 543–545 行（`orders.pay`）：
     ```python
     db.execute("""UPDATE orders SET payment_status='Paid', display_status='Not traveled',
                paid_at=?, payment_date=? WHERE number=?""",
                (BUSINESS_DATE, BUSINESS_DATE, number))
     ```
     支付成功后仅更新了 `payment_status`、`display_status`、`paid_at` 与 `payment_date`，未写入 `voucher_status='None'`；
  4. `applications/ctrip/backend/app.py` 第 639–641 行（`vouchers.list`）：
     ```python
     for r in rows:
         if r["voucher_status"] is None:
             continue
     ```
     当 `r["voucher_status"] is None` 时跳过该订单，导致经由正常下单和支付流程产生的新订单不会被归入报销凭证的任何标签页。
- **输入设计**：登录初始无历史订单的 `profile_read` 账号，完成 `Book flight → Submit order → Alipay Pay now` 流程（产生于基准日 `2026-07-19` 支付成功的 `Paid / Not traveled` 订单），再导航至 `More services → Reimbursement vouchers → Pending`，检查该新付订单是否出现在待开凭证列表中。

## 2. 需求依据

- **`REQ-8.2`（View issued vouchers by lifecycle）**：
  > `"Issuance rules"(role=region) communicates availability within 365 days of payment.`
- **`REQ-8.3`（Find voucher-eligible paid orders）**：
  > `At benchmark July 19, choosing "Pending"(role=tab) displays "Pending vouchers"(role=region) for paid eligible orders without applications. Voucher_pending includes CTRIP20260721005 paid July 19...`
- **`REQ-3.8` / `REQ-3.9`（Submit & Pay flight order）**：通过前端提交订单并经 Alipay 模拟支付产生已支付的机票订单。
- **参考截图**：`applications/ctrip/requirements/reference/reimbursement2.png`（`IMG-REIMBURSEMENT2`）。

## 3. 与已有测试的区别

- 基线测试 `test/baseline/REQ-8.3.spec.ts` 仅登录预置账号 `voucher_pending` 与 `voucher_history`，依赖 `seed()` 手工写入 `voucher_status="None"` 的静态数据，未测试“通过 UI 下单并支付 → 查看待开报销凭证”的跨模块链路。
- 本用例覆盖 `orders.create → orders.pay → vouchers.list` 数据流，触发 `backend/app.py` 第 640 行 `if r["voucher_status"] is None: continue` 分支。

## 4. 前置条件与复现步骤

### 前置条件

- 启动 Ctrip 应用（在 `applications/ctrip` 目录执行 `.\start.bat` 或 `sh start.sh`）。
- 使用预置账号 `ctrip_profile_read@example.com`（密码 `Travel1234`，初始无预置订单；也可使用其他已登录账号）。

### 手动复现步骤

1. 使用 `ctrip_profile_read@example.com` / `Travel1234` 登录。
2. 搜索 `Chengdu → Guangzhou`（`2026-07-21`），展开 `JD5162` 并点击 `Book`。
3. 填写 `Full name = Wang Wu`、`ID number = 110101199001011237`、`Contact mobile = 13800000014`，勾选 `Agree to booking terms` 并点击 `Submit order`。
4. 在收银台选择 `Alipay` 并点击 `Pay now`，确认出现 `Payment successful`，记下新生成的订单号（如 `CTRIP20260719741`，支付日期 `2026-07-19`，状态 `Not traveled`）。
5. 点击顶部导航 `More services` → `Reimbursement vouchers`，查看 `Pending` 标签页（以及点击 `View more orders from the past year`）。

### 自动化复现命令

在仓库根目录执行（需已安装 `tools/whitebox-demo` 依赖及 Playwright Chromium）：

```powershell
node tools/whitebox-demo/cli.mjs run --app ctrip --source backend/app.py --source frontend/pages-flights.js --source frontend/pages-services.js --new-test test/team-08/white-box-01-newly-paid-order-missing-from-vouchers.spec.ts
```

## 5. 预期行为与实际行为

- **预期行为**：按 `REQ-8.2`、`REQ-8.3` 以及预置订单 `CTRIP20260721005`（同为 `2026-07-19` 支付、`Not traveled` 状态）所体现的口径，刚刚在基准日 `2026-07-19` 支付完成、未申请过凭证的机票订单应出现在 `Reimbursement vouchers` → `Pending`（`Pending vouchers` 区域）中。
- **实际行为**：订单已支付成功并在订单列表中显示为 `Not traveled`，但进入 `Reimbursement vouchers` → `Pending` 后页面显示 `No vouchers available`（点击 `View more orders from the past year` 仍为空），新支付订单因 `voucher_status` 为 `NULL` 被 `vouchers.list` 跳过。

## 6. 证据

- **自动化测试脚本**：[white-box-01-newly-paid-order-missing-from-vouchers.spec.ts](white-box-01-newly-paid-order-missing-from-vouchers.spec.ts)
- **关键断言失败输出**：
  ```text
  Error: Newly paid order CTRIP20260719741 (paid on 2026-07-19, within 365 days) is missing from Pending vouchers
  ```
- **实际运行截图**：
  - 下单并经 Alipay 支付成功，生成订单 `CTRIP20260719741`（`Total paid ¥530 · Not traveled`）：

    ![Newly paid order confirmation](assets/wb01-paid-order-confirmation.png)

  - 进入 `Reimbursement vouchers` → `Pending` 后该已付订单未显示，页面提示 `No vouchers available`：

    ![Pending vouchers empty after paying new order](assets/wb01-vouchers-pending-empty.png)
