# 页面、业务流程及需求覆盖
## 统计口径与结果
页面按可独立访问的路由及内容实体统计。共 20 种页面路由，其中机场详情访问北京、上海、广州、成都、香港 5 个真实内容实体，所以实测 24 个不同页面实例。登录模式、注册步骤、弹窗、标签和同页面数据状态不额外计数。机场错误目标链接只算对应已有页面。业务流程按相对独立的用户目标计 25 条，具体见下表。
需求以 requirements.yaml 的 97 条叶子条目为分母，每条均执行过至少一个对应行为（包含等价输入与扩展组合）。探索覆盖 97/97（100%），9/9 模块。93 条在实测条件中通过，4 条关联扩展失败。152 个场景只作参考总数，本次没有独立逐场景执行全量断言，因此不声称 152/152 场景通过。扩展失败表示标准正例可能通过，但在同一需求的边界或操作组合中存在已确认缺陷。需求外可用性问题不计入需求失败。
## 页面目录
| # | 页面 | 主要证据 |
|---:|---|---|
| 1 | 首页 | [界面截图](evidence/screenshots/initial.png) |
| 2 | 登录（密码及短信） | [界面截图](evidence/screenshots/login-password-confirmed.png) |
| 3 | 注册（协议、验证和设密） | [界面截图](evidence/screenshots/register-agreement.png) |
| 4 | 机票搜索结果 | [界面截图](evidence/screenshots/flight-results.png) |
| 5 | 机票预订 | [界面截图](evidence/screenshots/booking.png) |
| 6 | 支付及支付成功 | [界面截图](evidence/screenshots/cashier.png) |
| 7 | 订单列表 | [界面截图](evidence/screenshots/orders-seeded.png) |
| 8 | 订单详情 | [界面截图](evidence/screenshots/order-detail.png) |
| 9 | 个人中心 | [界面截图](evidence/screenshots/personal-center.png) |
| 10 | 常用旅客 | [界面截图](evidence/screenshots/travelers.png) |
| 11 | 地址列表 | [界面截图](evidence/screenshots/addresses.png) |
| 12 | 地址详情 | [界面截图](evidence/screenshots/address-detail.png) |
| 13 | 联系人 | [界面截图](evidence/screenshots/contacts.png) |
| 14 | 抬头列表 | [界面截图](evidence/screenshots/invoice-titles.png) |
| 15 | 个人资料 | [界面截图](evidence/screenshots/profile.png) |
| 16 | 安全中心 | [界面截图](evidence/screenshots/security.png) |
| 17 | 航班动态 | [界面截图](evidence/screenshots/flight-status.png) |
| 18 | 报销凭证 | [界面截图](evidence/screenshots/vouchers.png) |
| 19 | 机场目录 | [界面截图](evidence/screenshots/airport-guide.png) |
| 20 | 北京首都机场详情 | [界面截图](evidence/screenshots/airport-beijing-overview.png) |
| 21 | 上海浦东机场详情 | [界面截图](evidence/screenshots/airport-shanghai.png) |
| 22 | 广州白云机场详情 | [界面截图](evidence/screenshots/airport-guangzhou.png) |
| 23 | 成都天府机场详情 | [界面截图](evidence/screenshots/airport-chengdu.png) |
| 24 | 香港机场详情 | [界面截图](evidence/screenshots/airport-hongkong.png) |

## 业务流程（实际执行）

| # | 业务流程及探索对象 | Charter |
|---:|---|---|
| 1 | 密码登录及验证异常 | C01 |
| 2 | 短信登录、发码及验证异常 | C01 |
| 3 | 新用户协议、验证手机号、设置密码并登录 | C01 |
| 4 | 退出、重新登录及刷新 | C01 |
| 5 | 行程类型、城市、去返日期选择 | C02 |
| 6 | 普通航线查询、搜索历史、空结果恢复 | C02 |
| 7 | 结果条件更新、月历和周翻页 | C02 |
| 8 | 航班筛选与三种排序 | C02 |
| 9 | 查看票价并选择航班 | C02 |
| 10 | 常用旅客选择与手填旅客校验 | C03 |
| 11 | 附加服务费用计算与移除 | C03 |
| 12 | 提交、刷新收银台并模拟付款 | C03 |
| 13 | 订单生命周期筛选、编号搜索及账户切换 | C04 |
| 14 | 订单详情、退改、倒计时及取消确认 | C04 |
| 15 | 个人中心导航、旅客新增/搜索/编辑/删除 | C05 |
| 16 | 地址新增、详情及单删批删 | C05 |
| 17 | 联系人默认标识、搜索、添加及单删批删 | C05 |
| 18 | 抬头搜索、公司/VAT 表单、添加及单删批删 | C05 |
| 19 | 个人信息读取及编辑 | C06 |
| 20 | 修改密码及旧密码/新密码验证 | C06 |
| 21 | 手机、邮箱换绑身份验证 | C06 |
| 22 | 航班动态维度切换、查询、历史及账号隔离 | C07 |
| 23 | 报销生命周期、过去一年及账号归属 | C08 |
| 24 | 机场目录、字母索引、天气及详情服务 | C09 |
| 25 | 全局导航/搜索、回退、响应式及列表入口 | C10 |

## 需求逐条勘验

| 需求 ID | 原文标题 | 实测动作或行为限制 | 结果 | 证据（文件名简称） |
|---|---|---|---|---|
| REQ-1.1 | Enter the travel application | 首页标题、Global navigation、登录注册入口和搜索控件；桌面可见。 | 通过 | initial |
| REQ-1.2 | Open and switch login methods | 密码⇄验证码登录，字段随模式切换。 | 通过 | login-password-confirmed,login-sms |
| REQ-1.3 | Authenticate with password | 邮件、用户名、手机号正例；空账号、空密码、错误密码、不勾协议负例。 | 通过 | account-additional-checks |
| REQ-1.4 | Authenticate with SMS verification | 手机号空、验证码空/错、未勾协议、合法短信登录。 | 通过 | account-additional-checks,login-sms |
| REQ-1.5 | Accept or decline registration agreements | Register 和 Free registration；接受、拒绝。 | 通过 | register-agreement,register-mobile |
| REQ-1.6 | Verify a new mobile for registration | 新手机号发码/正确验证码进入设置密码。 | 通过 | register-mobile,register-password |
| REQ-1.7 | Create account with a valid password | 相同 10 位密码、新账号登录；确认不符及七位数字拒绝。 | 通过 | register-password,actions |
| REQ-1.8 | End authenticated session | Log out 后刷新，游客导航重新出现。 | 通过 | actions |
| REQ-1.9 | Reject registration with an incorrect sent code | 发码后 000000 被拒，仍在手机验证。 | 通过 | actions |
| REQ-1.10 | Reject a letters-only registration password | 两次输入 abcdefgh 拒绝。 | 通过 | actions |
| REQ-1.11 | Reject a numbers-only registration password | 两次输入 12345678 拒绝。 | 通过 | actions |
| REQ-1.12 | Accept an eight-character mixed registration password | Abcd1234 注册并以新账号登录。 | 通过 | actions |
| REQ-1.13 | Require a sent code before SMS authentication | 未发码提交 123456 得 Send a verification code first。 | 通过 | sms-without-send |
| REQ-1.14 | Reject a short mixed registration password | 两次输入 Abcd123 拒绝。 | 通过 | actions |
| REQ-1.15 | Reject registration without a verification code | 发码后空验证码得 Enter your verification code。 | 通过 | actions |
| REQ-2.1 | Configure trip type | 单程、往返、多城市可选，回程控件随模式变化。 | 通过 | initial,multi-city |
| REQ-2.2 | Select and exchange route cities | 交换成都广州；Popular 成都、GHIJ 广州选择。 | 通过 | actions |
| REQ-2.3 | Choose valid journey dates | 首页过去日及早回程禁用、4 days 正例；改去程后负数，结果月历仍可选过去日期。 | 扩展失败 | ISSUE-002,ISSUE-004 |
| REQ-2.4 | Execute matching or empty flight search | 07-21 三班，相同城市提示，空航线改搜。 | 通过 | flight-results,flight-empty |
| REQ-2.5 | Carry traveler and cabin preferences into search | 带儿童搜索、Economy 保留。 | 通过 | flight-results-children |
| REQ-2.6 | Reuse saved booking search | 首页历史 Chengdu - Guangzhou 恢复航线和日期。 | 通过 | actions,flight-results |
| REQ-2.7 | Update results search criteria | 结果页更新 07-22，只余 CZ3401，恢复 07-21。 | 通过 | nearby-22,actions |
| REQ-2.8 | Explore nearby and monthly fares | 日期条/More dates 07-22 ¥320，Next week 07-28；月历过去日期异常。 | 扩展失败 | flight-filter-sort-calendar,ISSUE-002 |
| REQ-2.9 | Filter flights by stops and airline | Nonstop 留两班，叠加 China Southern 留一班。 | 通过 | flight-filter-sort-calendar |
| REQ-2.10 | Sort matching flights | 三种排序与期望航班序列一致。 | 通过 | flight-filter-sort-calendar |
| REQ-2.11 | Inspect and collapse fare options | JD5162 展开/收起票价；经济舱和退改信息。 | 通过 | actions,booking |
| REQ-2.12 | Select the identified flight and fare | 由 JD5162 的 Economy fare 进入预订，航线和日期一致。 | 通过 | booking |
| REQ-2.13 | Change route criteria on flight results | 结果页改 Beihai–Mars City 07-23，确认为空。 | 通过 | flight-empty |
| REQ-2.14 | Recover from an empty flight search | Modify search 后改回成都广州 07-21 恢复三班。 | 通过 | actions,flight-results |
| REQ-2.15 | Restore flights after removing nonstop filter | 取消 Nonstop 后恢复原三班。 | 通过 | flight-filter-sort-calendar |
| REQ-2.16 | Remove airline filter while keeping nonstop preference | 取消航空公司过滤保留 Nonstop 与两个航班。 | 通过 | flight-filter-sort-calendar |
| REQ-3.1 | Read flight travel reminders | 展开提醒显示 Power banks 与 Baggage allowance。 | 通过 | booking-selection-fees |
| REQ-3.2 | Select frequent passengers and recalculate totals | 选两名常用旅客 ¥1060，人数 2。 | 通过 | booking-selection-fees |
| REQ-3.3 | Validate ad hoc passenger identity | 有效 ID 值保留，123 提示非法。 | 通过 | booking-submit-actions,actions |
| REQ-3.4 | Open new passenger entry during booking | Add passenger 对话框含姓名及证件号。 | 通过 | booking-add-passenger |
| REQ-3.5 | Confirm booking contact mobile | 联系手机改为 13800000014，失焦保留。 | 通过 | booking-submit-actions,actions |
| REQ-3.6 | Select optional services and compute fees | 保险/额外行李/送机/休息室分别计价，保险条款、免费行李额。 | 通过 | booking-selection-fees,booking-submit-actions |
| REQ-3.7 | Compose and remove optional fees | 保险 +40 与行李 +60 合计 ¥630，去保险 ¥590。 | 通过 | booking-selection-fees,booking-submit-actions |
| REQ-3.8 | Submit passenger booking to cashier | 合法旅客、手机、协议提交到 Payment；正倒计时和过期取消提醒。 | 通过 | cashier |
| REQ-3.9 | Pay a submitted order | Alipay 模拟支付成功，同单 JD5162，并在订单模块核实。 | 通过 | payment-success,orders-new |
| REQ-3.10 | Remove one selected frequent passenger | 两人移除 Li Si 剩一人和 ¥530。 | 通过 | booking-selection-fees |
| REQ-3.11 | Reject order submission with an invalid passenger ID | 证件 123 即使勾协议仍拒绝下单。 | 通过 | booking-submit-actions |
| REQ-3.12 | Require booking terms before order submission | 有效证件不勾协议被拒绝。 | 通过 | booking-submit-actions |
| REQ-3.13 | Remove purchased extra baggage | 去额外行李恢复免费 20 kg、¥530。 | 通过 | booking-submit-actions |
| REQ-3.14 | Remove airport drop-off reservation | 去送机恢复 ¥530，费用行消失。 | 通过 | booking-submit-actions |
| REQ-3.15 | Remove airport lounge service | 去休息室恢复 ¥530，费用行消失。 | 通过 | booking-submit-actions |
| REQ-4.1 | Open account order list | order_read 账号和 My account → Orders。 | 通过 | orders-seeded |
| REQ-4.2 | Filter orders by lifecycle state | 四标签分离三笔种子订单，与航班、状态、金额相符。 | 通过 | order-list-detail-checks,orders-seeded |
| REQ-4.3 | Search order by business number | 精确业务单号只返回 21001。 | 通过 | order-list-detail-checks |
| REQ-4.4 | Inspect identified order details | 详情、退改 ¥100、实时倒计时减少。 | 通过 | order-detail,order-list-detail-checks |
| REQ-4.5 | Cancel an unpaid order after confirmation | order_cancel 确认取消 21004，刷新保持 Closed。 | 通过 | order-cancel-result,actions |
| REQ-4.6 | Keep an unpaid order when cancellation is declined | order_read 21001 的 Keep order 保留 Pending payment 和 Pay now。 | 通过 | order-detail,actions |
| REQ-4.7 | Keep order lists scoped to the current account | profile_read 空订单；切换后不显示别的账号订单。 | 通过 | orders-empty |
| REQ-5.1 | Open personal center and reusable information | Personal center 与 Common information 展开/收起 4 个链接。 | 通过 | personal-center,actions |
| REQ-5.2 | Search saved travelers | Li Si 精确查询和 Nobody Example 空结果。 | 通过 | travelers,actions |
| REQ-5.3 | Save a reusable traveler | 空姓名拒绝、单击创建并刷新、掩码正确；双击创建两份。 | 扩展失败 | traveler-edited,ISSUE-001 |
| REQ-5.4 | Read saved mailing address | personal_read 查看种子地址 Zhang San。 | 通过 | addresses |
| REQ-5.5 | Save a mailing address | 创建地址，刷新并核对名称、城市区街道。 | 通过 | address-detail,actions |
| REQ-5.6 | Search notification contacts | contact_search 查 Zhang San，只有一条。 | 通过 | contacts-seeded-search |
| REQ-5.7 | Save a default notification contact | 新增默认联系人并刷新，手机号、邮箱、Default 保留。 | 通过 | actions,contacts |
| REQ-5.8 | Search invoice titles | invoice_search 查 Shanghai Example，税号正确。 | 通过 | invoices-seeded-search |
| REQ-5.9 | Save company invoice title | 公司抬头提交/刷新；缺税号阻止保存；VAT 显四字段。 | 通过 | invoice-form,invoice-vat,actions |
| REQ-5.10 | Remove saved traveler records | 单删和批删旅客，确认后才删除，刷新保留未选数据。 | 通过 | travelers-batch-confirm,actions |
| REQ-5.11 | Remove saved address records | 地址单删、批删、刷新保留张三。 | 通过 | addresses-batch-confirm,actions |
| REQ-5.12 | Remove saved contact records | 联系人单删和批删，A/B 删除、Keep 保留。 | 通过 | contact-batch-confirm,contacts-batch-result |
| REQ-5.13 | Remove saved invoice title records | 抬头单删、批删，A/B 删除、Keep 保留。 | 通过 | invoice-batch-confirm,invoices-batch-result |
| REQ-5.14 | Edit a saved traveler name | 专用账号创建 Original Traveler 改名 Updated Traveler，掩码和数量不变。 | 通过 | traveler-edited |
| REQ-5.15 | Inspect a saved mailing address detail | 打开 Dogfood Address One 详情，核对所有地址字段。 | 通过 | address-detail |
| REQ-5.16 | Find a traveler created in the current session | 精确搜索本会话新增旅客；正常单击可唯一查到；重复提交后查出两条。 | 扩展失败 | traveler-edited,ISSUE-001 |
| REQ-5.17 | Exclude nonmatching notification contacts | contact_search 搜索 Absent Contact 1203 不显示张三。 | 通过 | contacts-seeded-search,actions |
| REQ-5.18 | Exclude nonmatching invoice titles | invoice_search 搜索 Absent Invoice 1203 无记录。 | 通过 | invoices-seeded-search,actions |
| REQ-5.19 | Keep a traveler when deletion is declined | 删除弹窗 Keep traveler，刷新保留对应项和掩码。 | 通过 | travelers-keep |
| REQ-6.1 | Read masked personal profile | profile_read 显示掩码手机邮箱及预置姓名、性别、生日。 | 通过 | profile |
| REQ-6.2 | Save personal profile changes | profile_edit 改四项，刷新仍一致。 | 通过 | profile-edit,actions |
| REQ-6.3 | Inspect account security settings | 账号安全三地区，各自 Change，定期改密提示。 | 通过 | security |
| REQ-6.4 | Change login password using current password | Strong；改密 Sign in again，旧密码拒绝，新密码成功。 | 通过 | password-change-success,actions |
| REQ-6.5 | Verify identity before changing bound phone | 正确密码和新手机进入 Verify new phone，显示 Code sent。 | 通过 | phone-next |
| REQ-6.6 | Verify current email before new-email step | 当前邮箱发送验证码，123456 到 New email。 | 通过 | email-change,email-next |
| REQ-6.7 | Reject a password change with an incorrect current password | 错误当前密码提示，原密码重登成功。 | 通过 | password-change,actions |
| REQ-6.8 | Reject phone-change identity verification with wrong password | 错误登录密码拒绝，仍 Verify identity。 | 通过 | phone-change,actions |
| REQ-6.9 | Reject an incorrect current-email verification code | 发邮件码后 000000 拒绝，随后正确码可继续。 | 通过 | email-change,actions |
| REQ-7.1 | Open flight status search | Flights → Flight status，航班号和路线两种 radio。 | 通过 | flight-status |
| REQ-7.2 | Query exact flight dynamic details | JD5162、城市、Scheduled、H14-H25、B12、carousel 6。 | 通过 | flight-status-detail |
| REQ-7.3 | Query route flight status | Route 上海北京 MU5234，时刻航司；交换城市。 | 通过 | flight-status-route-result |
| REQ-7.4 | Record and reuse status searches | 查询 JD5162 后返回首页并重进，点历史恢复。 | 通过 | status-history-reused |
| REQ-7.5 | Clear recorded status history | 航班号/航线历史 Clear history 后刷新为空。 | 通过 | status-history-empty |
| REQ-7.6 | Switch flight-status query dimensions | 切换查询维度，表单和结果随模式更新。 | 通过 | flight-status,actions |
| REQ-7.7 | Record and reuse a flight-status route query | 查询上海北京并从历史重查，字段和结果恢复。 | 通过 | flight-status-route-result,actions |
| REQ-7.8 | Keep status search history private to its account | history_isolation 查询后切换 profile_read，历史为空。 | 通过 | status-history-other-account |
| REQ-8.1 | Open reimbursement service entry | More services → Reimbursement vouchers，三个标签及 Issuance rules。 | 通过 | vouchers |
| REQ-8.2 | View issued vouchers by lifecycle | 已发放账号 Completed 唯一 18004，365 日规则。 | 通过 | vouchers-completed |
| REQ-8.3 | Find voucher-eligible paid orders | pending 21005、history 514001 及 05-14、已发放账号 Pending 为空。 | 通过 | vouchers-pending,vouchers-history |
| REQ-8.4 | Keep eligible reimbursement orders scoped to account | profile_read 无凭证且不显示其他账号订单。 | 通过 | voucher-empty |
| REQ-9.1 | Open airport information service | Flights → More services → Airport guide。 | 通过 | airport-guide |
| REQ-9.2 | Browse airport indexes and weather | 三热门机场、C 字母三城、北京固定天气及 Boarding process。 | 通过 | airport-guide,airport-letter-index |
| REQ-9.3 | Read an identified airport overview and services | 北京机场 Overview、City buses Fangzhuang、Medical first aid。 | 通过 | airport-beijing-overview,airport-transport,airport-phones |
| REQ-9.4 | Enter the selected regional airport directory | 国内和国际目录进入对应选中标签及链接；扩展目录存在错误链接，见 ISSUE-003（需求外）。 | 通过 | airport-domestic,airport-international |

证据文件名简称对应 [exploration-log.md](exploration-log.md) 中的快照与操作日志索引；ISSUE 编号链接见 [bugs.md](bugs.md)。

## 覆盖边界
- 单页状态和控件均观察到可执行流程；已测试国内 A–Z 所有索引，国际目录可见的三个链接全部访问。部分目录字母没有种子数据。
- 预订后按浏览器返回从结果恢复预订页面时临时旅客表单已清空。该临时表单的回退持久化无明确需求，作为观察记录，未计缺陷。联系人有两条同时标为 Default，需求未定义唯一默认项，也留作观察。
- 列表规模为种子与 UI 创建的有限测试数据：旅客最多看到多条记录，未出现独立分页控件。可执行分页覆盖为航班日期条的 Next week，未断言未定义的长列表分页。
- REQ-2 中 Multi-city 及部分筛选细节、REQ-4 订单类型/日期范围、REQ-6 最终新邮箱绑定等超出现有具体行为定义；观察可见界面和入口，未给出其超出需求的通过断言。没有通过储存注入、修改时钟或隐藏测试建立业务状态。
