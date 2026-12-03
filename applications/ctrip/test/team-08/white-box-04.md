# White-Box 04：联系人手机号非法时，校验提示显示在 `Contact information` 区域之外

## 1. 测试方法与设计依据

- **测试方法**：白盒测试，对预订页 `submitBooking` 的校验分支做分支覆盖，并检查各分支提示写入的位置。
- **源码定位**（`applications/ctrip/frontend/pages-flights.js`）：
  1. 第 365–369 行：`Contact information` 区域（`role="region"`）内预留了 `<div id="contact-error-host"></div>`，全文件没有任何代码向它写入内容。
  2. 第 390–391 行：`<div id="submit-alert-host">` 位于底部提交卡片中，该卡片没有 `role="region"` 和名称。
  3. 第 520–524 行：身份证号非法分支把提示写入 `#id-error-host`，它位于 `Passenger details` 区域内。
  4. 第 527–529 行：联系人手机号非法分支（`!isValidPhone(booking.contact)`）调用 `topAlert(host.querySelector('#submit-alert-host'), 'Enter a valid contact mobile number')`，提示写到了提交卡片里，而不是 `Contact information` 区域。
- **输入设计**：乘客信息填写合法值（`Wang Wu` / `110101199001011237`），使执行越过姓名与身份证分支；`Contact mobile` 填 `123`（`frontend/ui.js` 第 40–42 行 `isValidPhone` 要求 `1` 开头共 11 位数字，`123` 不满足，且与国际区号等豁免规则无关）；勾选 `Agree to booking terms` 后提交，使执行进入第 527–529 行的分支。

## 2. 需求依据

- **`REQ-3` 分组说明**：
  > `Contact information is the booking contact-validation region.`
- **`REQ-3.5`（Confirm booking contact mobile）**：
  > `Replacing it with valid 13800000014 and leaving focus retains the value without a contact validation alert in "Contact information"(role=region). Contact feedback remains separate from "Passenger details"(role=region).`
  > `Contact information is the named booking contact-validation region.`
- 需求两处写明联系人校验的提示区域是 `Contact information`。`REQ-3.5` 判断"合法号码不出现告警"时，检查的也是这个区域；告警若出现在区域外，该检查就无法区分合法与非法号码。
- **参考截图**：`applications/ctrip/requirements/reference/book2.png`（`IMG-BOOK2`）。

## 3. 与已有测试的区别

- `test/baseline/REQ-3.5.spec.ts` 只验证合法号码 `13800000014` 失焦后 `Contact information` 内没有告警，没有进入非法号码分支。
- `REQ-3.11`、`REQ-3.12` 的 baseline 分别验证非法身份证、未勾选条款，联系人号码均为合法值。
- 本组 WB-03 关注的是勾选常用旅客后跳过临时旅客身份证校验，与本用例的联系人校验分支、提示位置无关。

## 4. 前置条件与复现步骤

### 前置条件

- 启动 Ctrip 应用（在 `applications/ctrip` 目录执行 `.\start.bat` 或 `sh start.sh`）。
- 使用预置账号 `user`（baseline fixture 中的密码登录账号）。

### 手动复现步骤

1. 以 `user` 账号登录，搜索 2026-07-21 成都 → 广州，在 `JD5162` 点击 `Show fares`，在 `Economy fare` 中点击 `Book`，进入 `Book flight`。
2. 在 `Passenger details` 中填写 `Full name = Wang Wu`、`ID number = 110101199001011237`。
3. 将 `Contact mobile` 改为 `123`，勾选 `Agree to booking terms`，点击 `Submit order`。
4. 观察 `Enter a valid contact mobile number` 提示出现的位置。

### 自动化复现命令

在仓库根目录执行（需已安装 `tools/whitebox-demo` 依赖及 Playwright Chromium）：

```powershell
node tools/whitebox-demo/cli.mjs run --app ctrip --source frontend/pages-flights.js --new-test test/team-08/white-box-04-contact-alert-outside-contact-region.spec.ts
```

## 5. 预期行为与实际行为

- **预期行为**：订单不被提交，`Enter a valid contact mobile number` 显示在 `Contact information` 区域内，且不出现在 `Passenger details` 中。
- **实际行为**：订单确实没有提交，页面仍为 `Book flight`，但提示显示在页面底部 `Submit order` 按钮上方的提交卡片里；`Contact information` 区域内没有任何告警。

## 6. 证据

- **自动化测试脚本**：[white-box-04-contact-alert-outside-contact-region.spec.ts](white-box-04-contact-alert-outside-contact-region.spec.ts)
- **关键断言失败输出**（第一行为业务断言；脚本先确认提示已出现在页面上，再检查其位置）：
  ```text
  Error: contact validation alert should be inside Contact information
  expect(locator).toContainText(expected) failed
  Locator: getByRole('region', { name: 'Contact information', exact: true })
  ```
- **实际运行截图**：`Contact information` 中号码为 `123` 且无告警，提示出现在底部 `Agree to booking terms` 上方：

  ![Contact alert rendered in the submit card instead of Contact information](assets/wb04-invalid-contact-alert-location.png)
