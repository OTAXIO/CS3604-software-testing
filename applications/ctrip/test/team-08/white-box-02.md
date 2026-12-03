# White-Box 02：短信验证码消费与登出后未作废且 `sid` 复用，再次登录无需点击 Send code 即可重放 `123456`

## 1. 测试方法与设计依据

- **测试方法**：白盒测试（后端认证状态机与会话 Cookie 生命周期分析）。
- **源码定位与缺陷路径**：
  1. `applications/ctrip/backend/server.py` 第 43–44 行与第 66 行：服务端读取请求中的 `sid` Cookie，每次响应均回写同一 `Set-Cookie: sid={sid}; Path=/; HttpOnly; SameSite=Lax`，在登出后不更换 `sid`；
  2. `applications/ctrip/backend/app.py` 第 341–343 行（`auth.send_code`）：将 `(session_id, phone, "123456", purpose, created_at)` 写入 `verify_codes` 表；
  3. `applications/ctrip/backend/app.py` 第 363–381 行（`auth.login_sms`）：校验 `verify_codes` 并创建 session 后，未删除已使用的验证码记录，也未检查过期时间；
  4. `applications/ctrip/backend/app.py` 第 401–403 行（`auth.logout`）：登出时仅执行 `DELETE FROM sessions WHERE sid=?`，未清理该 `sid` 在 `verify_codes` 表中的验证码记录。
- **输入设计**：在同一浏览器会话中依次执行两轮认证尝试：第一轮使用 `13800000011` 点击 `Send code` 并用 `123456` 登录，随后点击 `Log out` 退出；第二轮重新打开 `Verification code login` 表单，不点击 `Send code`，直接填入 `13800000011` 和 `123456`、勾选协议并点击 `Log in`。

## 2. 需求依据

- **`REQ-1.4`（Authenticate with SMS verification）**：
  > `Verification delivery is simulated. A verification code is valid only after being sent in the current attempt.`
  > `A code is valid only after Send code in the current verification attempt; knowing the fixed example code alone does not establish verification.`
- **`REQ-1.8`（End authenticated session）**：
  > `Activating it clears the session and replaces My account with Log in on the signed-out homepage, including after reload.`
- **`REQ-1.13`（Require a sent code before SMS authentication）**：
  > `Entering "Mobile number"(role=textbox) and the otherwise accepted 123456 in "Verification code"(role=textbox), selecting "Agree to terms"(role=checkbox), and clicking "Log in"(role=button) without sending a code in the current attempt must reject authentication. The SMS form remains and "My account"(role=button) does not appear.`
- **参考截图**：`applications/ctrip/requirements/reference/login2.png`（`IMG-LOGIN2`）。

## 3. 与已有测试的区别

- 基线测试 `test/baseline/REQ-1.13.spec.ts` 仅在全新、从未调用过 `auth.send_code` 的空白会话中验证未发码拒绝登录；`test/baseline/REQ-1.4.spec.ts` 与 `REQ-1.8.spec.ts` 分别独立运行，未串联“短信登录 → 登出 → 不点 `Send code` 发起新一轮短信登录”。
- 本用例覆盖 `auth.send_code → auth.login_sms → auth.logout → 二次 auth.login_sms` 状态序列，验证了旧验证码未随认证结束或登出失效的问题。

## 4. 前置条件与复现步骤

### 前置条件

- 启动 Ctrip 应用（在 `applications/ctrip` 目录执行 `.\start.bat` 或 `sh start.sh`）。
- 使用预置的短信登录测试手机号 `13800000011`。

### 手动复现步骤

1. 打开首页，点击 `Log in` → `Verification code login`。
2. 输入 `Mobile number = 13800000011`，点击 `Send code`（按钮变为 `Resend code`），输入 `Verification code = 123456`，勾选 `Agree to terms`，点击 `Log in`，确认登录成功并显示 `My account`。
3. 点击 `My account` → `Log out` 退出登录，确认返回未登录首页。
4. 再次点击 `Log in` → `Verification code login`，确认此时按钮仍为 `Send code`（本轮未发码）。
5. 不点击 `Send code`，直接填入 `Mobile number = 13800000011`、`Verification code = 123456`，勾选 `Agree to terms`，点击 `Log in`。
6. 观察系统是否拒绝认证。

### 自动化复现命令

在仓库根目录执行（需已安装 `tools/whitebox-demo` 依赖及 Playwright Chromium）：

```powershell
node tools/whitebox-demo/cli.mjs run --app ctrip --source backend/app.py --source backend/server.py --source frontend/pages-core.js --new-test test/team-08/white-box-02-sms-code-replay-after-logout.spec.ts
```

## 5. 预期行为与实际行为

- **预期行为**：按 `REQ-1.4` 与 `REQ-1.13`，验证码仅在当前认证尝试点击 `Send code` 后有效，消费或登出后应失效。新一轮尝试未点击 `Send code` 时，服务端应拒绝认证（返回 400 错误），页面停留在登录表单且不出现 `My account`。
- **实际行为**：未点击 `Send code` 直接提交 `123456` 后，`auth.login_sms` 命中了上一轮残留在 `verify_codes` 表中的记录并返回 HTTP 200，直接认证成功进入已登录首页（显示 `My account`）。

## 6. 证据

- **自动化测试脚本**：[white-box-02-sms-code-replay-after-logout.spec.ts](white-box-02-sms-code-replay-after-logout.spec.ts)
- **关键断言失败输出**：
  ```text
  Error: Expected auth.login_sms without Send code after logout to be rejected (HTTP 400), got HTTP 200
  ```
- **实际运行截图**：
  - 登出后重新进入短信登录页，`Send code` 尚未点击，直接输入 `123456` 准备提交：

    ![Second SMS login attempt before clicking Log in without Send code](assets/wb02-before-replay-without-send-code.png)

  - 点击 `Log in` 后绕过发码认证成功，右上角显示 `My account`：

    ![Authenticated after replaying old SMS code without Send code](assets/wb02-after-replay-logged-in.png)
