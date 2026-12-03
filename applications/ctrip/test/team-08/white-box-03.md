# White-Box 03：预订页勾选常用旅客同时填写非法临时旅客身份证号时，条件分支跳过校验并忽略该旅客直接下单

## 1. 测试方法与设计依据

- **测试方法**：白盒测试（条件与分支覆盖分析）。
- **源码定位与缺陷路径**：
  1. `applications/ctrip/frontend/pages-flights.js` 第 463–474 行：`#passenger-id-number` 的 `blur` 监听器独立调用 `isValidId(booking.idNumber)`，输入非法身份证 `123` 时会显示告警 `Enter a valid ID number` 并设置 `aria-invalid="true"`；
  2. `applications/ctrip/frontend/pages-flights.js` 第 518–526 行（`submitBooking`）：
     ```javascript
     if (!booking.frequent.size) {
       if (!booking.fullName.trim()) { ... return; }
       if (!isValidId(booking.idNumber)) { ... return; }
     }
     ```
     只要用户勾选了至少 1 位常用旅客（`booking.frequent.size > 0`），`if (!booking.frequent.size)` 条件为假，临时旅客的姓名与身份证校验分支被跳过，即使界面正在显示 `Enter a valid ID number` 错误也不会阻止提交；
  3. `applications/ctrip/frontend/pages-flights.js` 第 297 行与第 535 行：
     `const count = () => Math.max(1, booking.frequent.size);`
     `const passengers = selectedNames.length ? selectedNames : [booking.fullName.trim()];`
     提交订单时只保留常用旅客，未将 `Passenger details` 中填写的临时旅客计入人数与订单。
- **输入设计**：登录预置账号 `user` → 在 `JD5162` 预订页勾选 1 位常用旅客 `Zhang San`（使 `booking.frequent.size === 1`）→ 在下方 `Passenger details` 填写 `Full name = Wang Wu`、`ID number = 123` 并失焦触发错误提示 → 勾选预订条款后点击 `Submit order`，覆盖 `booking.frequent.size > 0 && !isValidId(booking.idNumber)` 组合分支。

## 2. 需求依据

- **`REQ-3.2`（Select frequent passengers and recalculate totals）**：选择常用旅客并更新已选旅客与费用明细。
- **`REQ-3.3`（Validate ad hoc passenger identity）**：
  > `"Passenger details"(role=region) provides Full name and ID number for an ad hoc passenger... Leaving ID number validates its checksum: the source valid ID is accepted, while 123 shows Enter a valid ID number.`
- **`REQ-3.11`（Reject order submission with an invalid passenger ID）**：
  > `ID 123 in "Passenger details"(role=region) prevents "Submit order"(role=button) from creating a payable order even with valid "Contact mobile"(role=textbox) and selected "Agree to booking terms"(role=checkbox). Enter a valid ID number remains visible; Book flight stays open and Payment does not appear.`
- **参考截图**：`applications/ctrip/requirements/reference/book2.png`（`IMG-BOOK2`）。

## 3. 与已有测试的区别

- 基线测试 `test/baseline/REQ-3.2.spec.ts` 仅勾选常用旅客，不在 `Passenger details` 中输入内容；`test/baseline/REQ-3.11.spec.ts` 仅在未登录状态（`booking.frequent.size === 0`）下验证 `ID = 123` 阻止提交。
- 本用例组合“勾选常用旅客（`booking.frequent.size > 0`）”与“填写非法临时旅客身份证号（`123`）”，覆盖基线未涉及的条件组合分支。

## 4. 前置条件与复现步骤

### 前置条件

- 启动 Ctrip 应用（在 `applications/ctrip` 目录执行 `.\start.bat` 或 `sh start.sh`）。
- 使用预置账号 `ctrip_user@example.com`（密码 `Travel1234`，名下已有常用旅客 `Zhang San` 与 `Li Si`）。

### 手动复现步骤

1. 登录 `ctrip_user@example.com` / `Travel1234`，搜索 `Chengdu → Guangzhou`（`2026-07-21`），展开 `JD5162` 并点击 `Book` 进入 `Book flight`。
2. 在 `Frequent passengers` 区域勾选 `Zhang San`。
3. 在下方 `Passenger details` 区域填写 `Full name = Wang Wu`、`ID number = 123`，点击 `Contact mobile` 使身份证输入框失焦，确认界面显示红色提示 `Enter a valid ID number`。
4. 勾选 `Agree to booking terms`，点击 `Submit order`。
5. 观察是否阻止下单，以及跳转后订单的乘客人数与总价。

### 自动化复现命令

在仓库根目录执行（需已安装 `tools/whitebox-demo` 依赖及 Playwright Chromium）：

```powershell
node tools/whitebox-demo/cli.mjs run --app ctrip --source frontend/pages-flights.js --source backend/app.py --new-test test/team-08/white-box-03-frequent-plus-invalid-adhoc-passenger.spec.ts
```

## 5. 预期行为与实际行为

- **预期行为**：按 `REQ-3.3` 与 `REQ-3.11`，当 `Passenger details` 中已填写非法身份证号 `123` 且页面正显示 `Enter a valid ID number` 告警时，点击 `Submit order` 应阻止创建订单并停留在 `Book flight` 页面，不应进入 `Payment` 页面。
- **实际行为**：在 `Enter a valid ID number` 告警保持可见的状态下，点击 `Submit order` 跳过了 `isValidId` 校验并成功创建待支付订单、跳转至 `Payment` 页面；`Passenger details` 中填写的 `Wang Wu` 未被校验也未计入订单（订单仅包含 1 位旅客，`Passengers: 1`，`Order total: ¥530`）。

## 6. 证据

- **自动化测试脚本**：[white-box-03-frequent-plus-invalid-adhoc-passenger.spec.ts](white-box-03-frequent-plus-invalid-adhoc-passenger.spec.ts)
- **关键断言失败输出**：
  ```text
  Error: Order submission bypassed the visible invalid-ID error and opened Payment
  ```
- **实际运行截图**：
  - 提交前已勾选 `Zhang San`，下方 `Passenger details` 填写 `Wang Wu` 与非法身份证 `123` 并显示红框告警 `Enter a valid ID number`：

    ![Book flight with Zhang San checked and visible invalid ID alert](assets/wb03-booking-with-visible-id-alert.png)

  - 点击 `Submit order` 后跳过校验跳转至 `Payment` 页面生成订单（仅保留 1 位旅客）：

    ![Order submission bypassed invalid ID error to Payment page](assets/wb03-bypassed-to-payment-page.png)
