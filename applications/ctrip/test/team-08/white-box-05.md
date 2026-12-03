# White-Box 05：匿名访客订单的 `owner_id=NULL` 被 `can_access_order` 直接放行，其他已登录账号可通过详情 URL 查看并取消该订单

## 1. 测试方法与设计依据

- **测试方法**：白盒测试（后端访问控制条件分支分析）。
- **源码定位与缺陷路径**：
  1. `applications/ctrip/backend/app.py` 第 524 行（`orders.create`）：未登录访客提交订单时写入 `owner_id = None`，且 `orders` 表未记录创建订单时的 `session_id`；
  2. `applications/ctrip/backend/app.py` 第 266–271 行（`can_access_order`）：
     ```python
     def can_access_order(row, user):
         if not row:
             return False
         if row["owner_id"] is None:
             return True
         return bool(user and row["owner_id"] == user["id"])
     ```
     当 `row["owner_id"] is None` 时函数直接返回 `True`，未对请求会话或已登录用户身份做归属校验；
  3. `applications/ctrip/backend/app.py` 第 505、539、552 行：`orders.get`、`orders.pay`、`orders.cancel` 均调用 `can_access_order(row, user)` 作为唯一鉴权入口；
  4. `applications/ctrip/backend/app.py` 第 297–303 行（`next_order_number`）：订单号格式为固定前缀 `CTRIP20260719` 加 3 位随机数字（100–999），编号空间很小。
- **输入设计**：先在未登录状态下提交一笔访客订单（产生 `owner_id=NULL` 的订单号 `CTRIP20260719xxx`），再登录名下无订单的账号 `profile_read`，直接访问 `#/orders/<订单号>` 并点击 `Cancel order`，覆盖 `can_access_order` 中 `row["owner_id"] is None` 分支。

## 2. 需求依据

- **`REQ-4`（Inspect and cancel orders，能力组描述）**：
  > `Order records are uniquely named Record <order number> within their list region. Record actions are scoped to that identity.`
- **`REQ-4.1`（Open account order list）**：
  > `Selecting Orders displays the heading and "Order list"(role=region), containing only orders owned by the signed-in account.`
- **`REQ-4.7`（Keep order lists scoped to the current account）**：
  > `Since profile_read owns none, its list must not borrow orders belonging to order_read or order_cancel.`
- **`REQ-3.8`（Submit passenger booking to cashier）**：允许未登录访客提交订单。
- **依据边界说明**：`REQ-4.1` 和 `REQ-4.7` 直接陈述的是订单列表的账号范围，未逐字规定订单详情页对非本人订单的访问权限。本用例结合 `REQ-4`“订单归属与操作受当前身份约束”及 `REQ-4.1`“仅包含已登录账号自有订单”的账号隔离原则推论：已登录账号访问不属于自己的访客订单详情页时，不应获得查看乘机人隐私信息及取消该订单的权限。
- **参考截图**：`applications/ctrip/requirements/reference/order1.png`（`IMG-ORDER1`）、`applications/ctrip/requirements/reference/order2.png`（`IMG-ORDER2`）。

## 3. 与已有测试的区别

- 基线测试 `test/baseline/REQ-4.7.spec.ts` 仅验证了 `profile_read` 在 `/orders` 列表页不会看到 `order_read` 或 `order_cancel` 的预置订单，未覆盖 `owner_id=NULL` 的访客订单，也未测试通过 `#/orders/<number>` 详情页直接读取并取消非本人订单的路径。
- 本用例直接命中 `backend/app.py` 第 269 行 `if row["owner_id"] is None: return True` 的访问控制分支。

## 4. 前置条件与复现步骤

### 前置条件

- 启动 Ctrip 应用（在 `applications/ctrip` 目录执行 `.\start.bat` 或 `sh start.sh`）。

### 手动复现步骤

1. 在未登录状态下打开首页，搜索 `Chengdu → Guangzhou`（`2026-07-21`），展开 `JD5162` 并点击 `Book`。
2. 填写 `Full name = Wang Wu`、`ID number = 110101199001011237`、`Contact mobile = 13800000014`，勾选 `Agree to booking terms`，点击 `Submit order`。
3. 在收银台页面记录生成的访客订单号（如 `CTRIP20260719634`）。
4. 返回首页，使用名下无订单的预置账号 `ctrip_profile_read@example.com`（密码 `Travel1234`）登录。
5. 在浏览器地址栏打开 `#/orders/<步骤 3 的访客订单号>`。
6. 观察页面是否展示该访客订单的旅客与联系信息，并点击 `Cancel order` → `Confirm cancellation`。

### 自动化复现命令

在仓库根目录执行（需已安装 `tools/whitebox-demo` 依赖及 Playwright Chromium）：

```powershell
node tools/whitebox-demo/cli.mjs run --app ctrip --source backend/app.py --source frontend/pages-account.js --new-test test/team-08/white-box-05-guest-order-idor-by-other-account.spec.ts
```

## 5. 预期行为与实际行为

- **预期行为**：依据 `REQ-4` 与 `REQ-4.1` 的账号订单隔离原则，`profile_read` 并非该访客订单的归属者，访问 `#/orders/<访客订单号>` 应返回 `Order not found` 告警，不展示乘机人信息也不提供取消或支付操作。
- **实际行为**：`profile_read` 成功打开该访客订单的 `Order details` 页面，可直接读取乘机人 `Wang Wu`、脱敏手机号 `138****0014` 及行程金额，且点击 `Cancel order` → `Confirm cancellation` 后可将他人的待支付订单变更为 `Closed`。

## 6. 证据

- **自动化测试脚本**：[white-box-05-guest-order-idor-by-other-account.spec.ts](white-box-05-guest-order-idor-by-other-account.spec.ts)
- **关键断言失败输出**：
  ```text
  Error: Unrelated signed-in account profile_read accessed and cancelled guest order CTRIP20260719634
  ```
- **实际运行截图**：
  - 其他已登录账号 `profile_read` 打开访客订单详情页，可见乘机人信息与操作按钮：

    ![Unrelated account reads guest order details](assets/wb05-other-account-reads-guest-order.png)

  - `profile_read` 执行取消后，该访客订单状态变为 `Closed`：

    ![Unrelated account cancelled guest order](assets/wb05-other-account-cancelled-guest-order.png)
