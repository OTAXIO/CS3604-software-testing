# Team 08（好面面决定）— Ctrip 故障揭露测试用例

## 团队信息

- **团队编号**：Team 08（组名：好面面决定，组长网站用户名：`faker`）
- **分配应用**：Ctrip（`applications/ctrip`）
- **小组成员**：
  - 谭勋策（524030910091）
  - 朱耔润（524030910086）
  - 孔祥瀚（524030910096）

## 提交测试用例总览

本目录包含 12 条针对 Ctrip 的黑盒与白盒测试用例（BB-01 至 BB-07、WB-01 至 WB-05）。每条测试在各自文档中列出了对应的需求 ID、参考资料以及与 `applications/ctrip/test/baseline/` 已有测试的区别。

| 编号 | 测试文档 | 自动化脚本 | 方法 | 需求依据 | 揭露的缺陷概述 |
| --- | --- | --- | --- | --- | --- |
| BB-01 | [black-box-01.md](black-box-01.md) | [black-box-01-airport-directory-misrouting.spec.ts](black-box-01-airport-directory-misrouting.spec.ts) | 黑盒 | `REQ-9.2`, `REQ-9.3`, `REQ-9.4` | 机场指南目录路由错误：国内 `C` 组点击 `Chongqing`/`Changchun` 跳转至北京首都机场（`#/airports/beijing`）；国际目录点击 `Tokyo Narita Airport`/`Singapore Changi Airport` 跳转至香港国际机场（`#/airports/hongkong`） |
| BB-02 | [black-box-02.md](black-box-02.md) | [black-box-02-cabin-class-overwritten-on-booking.spec.ts](black-box-02-cabin-class-overwritten-on-booking.spec.ts) | 黑盒 | `REQ-2.12`（前置参考 `REQ-2.5`, `REQ-2.7`） | 搜索选择 `Business` 舱位并在结果页保留后，展开票价仅显示 `Economy fare`，点击 `Book` 后 URL 与预订页副标题均被硬编码覆写为 `Economy` |
| BB-03 | [black-box-03.md](black-box-03.md) | [black-box-03-multiple-default-contacts.spec.ts](black-box-03-multiple-default-contacts.spec.ts) | 黑盒 | `REQ-5.7` | 在已有默认联系人的账号下新增第二个勾选 `Default contact` 的联系人时，后端未清除原有 `is_default=1`，刷新后列表中同时存在多个 `Default` 联系人 |
| BB-04 | [black-box-04.md](black-box-04.md) | [black-box-04-free-registration-decline-stays-on-login.spec.ts](black-box-04-free-registration-decline-stays-on-login.spec.ts) | 黑盒 | `REQ-1.5` | 从密码登录页 `Free registration` 打开注册协议后点击 `Decline`，拒绝回调为空函数，页面停留在 `#/login`，未返回未登录首页 |
| BB-05 | [black-box-05.md](black-box-05.md) | [black-box-05-double-click-save-traveler-duplicates.spec.ts](black-box-05-double-click-save-traveler-duplicates.spec.ts) | 黑盒 | `REQ-5.3`, `REQ-5.16` | 双击 `Save traveler` 时前端未阻止重复提交、后端无去重，一次保存生成两条姓名与证件掩码相同的旅客记录 |
| BB-06 | [black-box-06.md](black-box-06.md) | [black-box-06-departure-moved-after-return.spec.ts](black-box-06-departure-moved-after-return.spec.ts) | 黑盒 | `REQ-2.3` | 往返行程选好回程后把去程改到回程之后，回程未被清除或调整，保持更早日期并显示 `-3 days` |
| BB-07 | [black-box-07.md](black-box-07.md) | [black-box-07-monthly-fares-past-date-selectable.spec.ts](black-box-07-monthly-fares-past-date-selectable.spec.ts) | 黑盒 | `REQ-2.3`, `REQ-2.8` | 航班结果页 `Monthly fares` 未限制最小日期，业务日期之前的 `2026-07-18` 仍可点击 |
| WB-01 | [white-box-01.md](white-box-01.md) | [white-box-01-newly-paid-order-missing-from-vouchers.spec.ts](white-box-01-newly-paid-order-missing-from-vouchers.spec.ts) | 白盒 | `REQ-8.2`, `REQ-8.3`, `REQ-3.8`, `REQ-3.9` | `orders.create` 与 `orders.pay` 均未写入 `voucher_status`（保持 `NULL`），而 `vouchers.list` 跳过所有 `voucher_status is None` 的记录，导致通过下单并支付的新订单不出现在报销凭证 `Pending` 中 |
| WB-02 | [white-box-02.md](white-box-02.md) | [white-box-02-sms-code-replay-after-logout.spec.ts](white-box-02-sms-code-replay-after-logout.spec.ts) | 白盒 | `REQ-1.4`, `REQ-1.8`, `REQ-1.13` | `auth.login_sms` 与 `auth.logout` 均未删除 `verify_codes` 记录且 `server.py` 复用同一 `sid` Cookie，登出后再次进入短信登录页不点击 `Send code` 即可用 `123456` 登录 |
| WB-03 | [white-box-03.md](white-box-03.md) | [white-box-03-frequent-plus-invalid-adhoc-passenger.spec.ts](white-box-03-frequent-plus-invalid-adhoc-passenger.spec.ts) | 白盒 | `REQ-3.2`, `REQ-3.3`, `REQ-3.11` | 预订页勾选常用旅客同时在 `Passenger details` 填写非法身份证 `123` 时，`if (!booking.frequent.size)` 跳过临时旅客校验，页面仍显示 `Enter a valid ID number` 告警却提交订单成功并忽略该临时旅客 |
| WB-04 | [white-box-04.md](white-box-04.md) | [white-box-04-contact-alert-outside-contact-region.spec.ts](white-box-04-contact-alert-outside-contact-region.spec.ts) | 白盒 | `REQ-3`, `REQ-3.5` | 联系人手机号非法时，提示写入底部提交卡片的 `#submit-alert-host`，`Contact information` 区域内预留的 `#contact-error-host` 从未使用，区域内无校验提示 |
| WB-05 | [white-box-05.md](white-box-05.md) | [white-box-05-guest-order-idor-by-other-account.spec.ts](white-box-05-guest-order-idor-by-other-account.spec.ts) | 白盒 | `REQ-4`, `REQ-4.1`, `REQ-4.7`, `REQ-3.8` | 访客下单写入 `owner_id=NULL` 且未绑定会话，`can_access_order` 对 `owner_id is None` 直接返回 `True`，其他已登录账号通过订单详情 URL 可查看该订单并执行取消 |

## 探索式测试

本组另做了一轮基于 Charter 的全站探索式测试，范围、发现及其与上述用例的对应关系见 [exploratory-testing.md](exploratory-testing.md)。其中 BB-05、BB-06、BB-07 由探索发现整理而来。

## 自动化复现方式

### 环境依赖

- Python 3.8+（含标准库 `sqlite3`；Ctrip 无需第三方 Python 包）
- Node.js 22.12+ 与 npm
- 已在 `tools/whitebox-demo` 安装依赖及 Playwright Chromium：
  ```powershell
  npm.cmd --prefix tools/whitebox-demo ci --include=dev --include=optional
  npm.cmd --prefix tools/whitebox-demo exec -- playwright install chromium
  ```

### 一键运行全部 12 条故障揭露测试

在仓库根目录执行（各脚本断言参考系统的预期行为，在当前 Ctrip 实现上预期均稳定复现失败并产出离线报告与覆盖率）：

```powershell
node tools/whitebox-demo/cli.mjs run --app ctrip `
  --source backend/app.py `
  --source backend/server.py `
  --source frontend/pages-core.js `
  --source frontend/pages-flights.js `
  --source frontend/pages-account.js `
  --source frontend/pages-services.js `
  --new-test test/team-08/black-box-01-airport-directory-misrouting.spec.ts `
  --new-test test/team-08/black-box-02-cabin-class-overwritten-on-booking.spec.ts `
  --new-test test/team-08/black-box-03-multiple-default-contacts.spec.ts `
  --new-test test/team-08/black-box-04-free-registration-decline-stays-on-login.spec.ts `
  --new-test test/team-08/black-box-05-double-click-save-traveler-duplicates.spec.ts `
  --new-test test/team-08/black-box-06-departure-moved-after-return.spec.ts `
  --new-test test/team-08/black-box-07-monthly-fares-past-date-selectable.spec.ts `
  --new-test test/team-08/white-box-01-newly-paid-order-missing-from-vouchers.spec.ts `
  --new-test test/team-08/white-box-02-sms-code-replay-after-logout.spec.ts `
  --new-test test/team-08/white-box-03-frequent-plus-invalid-adhoc-passenger.spec.ts `
  --new-test test/team-08/white-box-04-contact-alert-outside-contact-region.spec.ts `
  --new-test test/team-08/white-box-05-guest-order-idor-by-other-account.spec.ts
```

也可单独运行任意一条测试，单条命令见对应 Markdown 文档第 4 节；截图证据位于 [assets/](assets/) 目录。
