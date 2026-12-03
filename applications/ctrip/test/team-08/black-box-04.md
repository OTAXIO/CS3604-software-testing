# Black-Box 04：从密码登录页 `Free registration` 打开协议后点击 `Decline`，页面停留在登录页，未返回未登录首页

## 1. 测试方法与设计依据

- **测试方法**：黑盒测试，对协议弹窗的打开入口做等价类划分。
- **等价类**：`REQ-1.5` 给出两个打开同一份注册协议的入口，一是全局导航 `Register`，二是密码登录页的 `Free registration`。两个入口对 `Decline` 的处理应一致。baseline 只从 `Register` 入口验证了 `Decline`，本用例取 `Free registration` 入口。
- **源码印证**（白盒对照，非设计主依据）：
  - `applications/ctrip/frontend/pages-core.js` 第 355–357 行：`Free registration` 调用 `agreementDialog({ onDecline: () => {}, onAgree: () => go('/register?agreed=1') })`，拒绝回调为空函数。
  - 同文件第 441–451 行：`Register` 页面打开的同一协议使用 `onDecline: () => go('/')`，拒绝后回到首页。
  - 两个入口的 `Decline` 分支行为不一致，`Free registration` 入口关闭弹窗后停留在 `#/login`。

## 2. 需求依据

- **`REQ-1.5`（Accept or decline registration agreements）**：
  > `"Free registration"(role=button) from password login opens the same agreement.`
  > `Agree and continue opens Verify mobile number ..., while Decline returns to the signed-out homepage without creating an account or displaying "My account"(role=button).`
- 需求说明 `Free registration` 打开的是"同一份协议"，`Agree and continue` 与 `Decline` 的结果在同一句中给出，没有按入口区分。
- **参考截图**：`applications/ctrip/requirements/reference/index.png`（`IMG-INDEX`，未登录首页）、`reference/login1.png`（`IMG-LOGIN1`，密码登录页）。

## 3. 与已有测试的区别

- `test/baseline/REQ-1.5.spec.ts` 中：
  - `Decline registration` 从导航 `Register` 打开协议后点击 `Decline`；
  - `Accept from login registration entry` 从 `Free registration` 打开协议后点击 `Agree and continue`。
- baseline 没有覆盖“从 `Free registration` 打开协议并点击 `Decline`”这一组合。本用例覆盖该组合。上游 Ctrip PR 与本组其他用例均未涉及注册协议的拒绝路径。

## 4. 前置条件与复现步骤

### 前置条件

- 启动 Ctrip 应用（在 `applications/ctrip` 目录执行 `.\start.bat` 或 `sh start.sh`），浏览器处于未登录状态。

### 手动复现步骤

1. 打开首页，点击全局导航中的 `Log in`，进入密码登录页。
2. 点击 `Free registration`，弹出 `Registration agreement and privacy policy` 对话框。
3. 点击对话框中的 `Decline`。
4. 观察对话框关闭后所在页面。

### 自动化复现命令

在仓库根目录执行（需已安装 `tools/whitebox-demo` 依赖及 Playwright Chromium）：

```powershell
node tools/whitebox-demo/cli.mjs run --app ctrip --source frontend/pages-core.js --new-test test/team-08/black-box-04-free-registration-decline-stays-on-login.spec.ts
```

## 5. 预期行为与实际行为

- **预期行为**：按 `REQ-1.5`，点击 `Decline` 后回到未登录首页（与 baseline 中 `Register` 入口一致：显示 `Ctrip Travel` 标题，导航有 `Log in`，没有 `My account`）。
- **实际行为**：对话框关闭，页面停留在 `#/login` 密码登录页，没有回到首页。

## 6. 证据

- **自动化测试脚本**：[black-box-04-free-registration-decline-stays-on-login.spec.ts](black-box-04-free-registration-decline-stays-on-login.spec.ts)
- **关键断言失败输出**（第一行为业务断言）：
  ```text
  Error: Decline should return to the homepage route
  expect(page).toHaveURL(expected) failed
  Expected pattern: /\/(#\/?)?$/
  Received string:  "http://127.0.0.1:<port>/#/login"
  ```
- **实际运行截图**：点击 `Decline` 后页面仍为 `Log in` 密码登录页：

  ![Still on password login after declining from Free registration](assets/bb04-after-decline-from-free-registration.png)
