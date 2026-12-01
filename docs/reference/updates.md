# 手册更新说明

## 2026-12-01

按 `b9db4d38d` 核对[题库能力与投放](../challenge-bank/templates.md)、[独立问卷](../competition/activities/theory.md)和 [CTF 闯关顺序](../competition/content/progression.md)。容器能力的迁移及升级验收见[部署说明](../capability-container-upgrade.md)。

## 2026-10-22

按平台 0.4.14（代码基线 `63cb5dda`）核对管理与选手操作，保留安装、参赛、题库、比赛管理、平台管理和运维的任务目录。

- 补充平台信息中的统一公开地址，以及首次安装和域名迁移时邮件、SSO、Webhook 的检查步骤。
- 更新 Runtime 强制回收的适用状态、管理员权限、原因长度及最终资源释放检查。
- 更新理论活动开始/继续入口、会话查询失败处理、答案自动保存和成绩摘要弹窗。
- 新增 [Markdown 编辑与预览](../guide/markdown.md)，覆盖代码表格、受限 HTML、图片授权和草稿保存；补充比赛配置实时刷新时的草稿保护。
- 明确 Judge 的公告管理入口，补充排行榜单元格详情、当前集成协议与受众隔离。
- 补充平台日志的安全诊断字段、数据库事务重试级别和首次启动健康检查观察方法。

本次更新验证文档构建与链接，平台功能验证仍按对应部署的安装验收执行。安装继续使用 Actions 预编译镜像及匹配配置包。

## 2026-10-14

本次按当前仓库页面、业务规则、部署模板和功能交付记录核对手册。文档更新不代表线上平台镜像已升级；部署时使用对应版本的 Actions 镜像与配置包。

- 新增理论题库、个人练习/测验、比赛组卷、选手协作答题、答卷审核与纠错五篇，覆盖版本与曝光、次数、发布后运营、交卷计分及保密边界。
- 新增 LiveSolo 本场题目池、工作人员对局工作区、历史回看；更新投放跟随/脱离、全局 CTF 转换、风险确认、开局重试、无 Runtime 准备和实际结果。
- 修正名单准备权限、可选直播、静态 Flag 获取证据开关和当前管理路由，保留五种赛制同级的目录。
- 更新 AWD/KoH 控制屏、理论分与公开事件说明；补齐 Kubernetes 多 Api 会话保持、Runner 扩容边界及媒体消费队列。
- 更新页面覆盖索引和历史资料提示，保留旧文档 URL 跳转。安装仍使用预编译镜像，独立反代网络仍为 `noctf-proxy`。

理论实现与历史验证见 [交付记录](https://github.com/D1no209/NoCTF/blob/HEAD/specs/theory-status.md)，LiveSolo 部署验收边界见 [就绪清单](../operations/live-solo-readiness.md)。本次验证文档构建与站内链接，不将历史测试结果表述为本次完整平台回归。

## 2026-10-11

### 目录归类调整

取消 LiveSolo 独立顶层导航及首页功能卡。CTF、AWD、AWDP、KoH、LiveSolo 在“选手指南 → 赛制参赛”和“比赛管理 → 赛制规则”中同级显示。

LiveSolo 参赛内容迁入 player，设置/题组/赛程/裁判/纠正/录像迁入 competition，媒体部署归入 installation，启用验收归入 operations。原 `/live-solo/` 地址保留自动跳转与备用链接，不参与搜索，避免旧链接失效。

### 功能内容更新

本次以工作区代码基线 `ceead077`、当前管理页面、题目时间编辑器及 LiveSolo 功能/验收资料核对，更新面向用户的操作手册，不修改平台业务代码或数据库。

- 新增 [LiveSolo 赛制章节](../competition/modes/live-solo/index.md)：配置/阶段规则、题组/复制、单双败/手动 Match、名单/屏幕、场内资源/受理、裁判、纠正、节目、录像、赛后题解、媒体部署和真实验收。
- 新增 [题目时间](../competition/content/timing.md)：自动开放、计分结束、提交截止，以及历史影响预览/确认和重算等待。
- 新增 [平台视频资源策略](../platform/video-policy.md)：宽高/FPS/码率单位、分段生效、三份预留和实际测量边界。
- 修正仍残留的管理员专属入口描述，按比赛资源角色和职责区分菜单；保留平台管理仅 Administrator 的边界。
- 更新 [平台日志](../platform/maintenance/logs.md)：有界 cursor 页码、20/50/100/200 条、固定历史窗口、新日志提示和查看最新。
- 补上账号/代签令牌与 [MFA](../platform/security/mfa.md)、[Passkey](../platform/security/passkeys.md)的关联限制。
- 将第五赛制入口、侧边栏、FAQ、术语和管理覆盖索引同步到当前页面。

### 能力结论

LiveSolo 已有独立页面和基础实现/局部验证。本手册不将模型、迁移、API 或合成媒体当作完整真人比赛验收；待验证范围集中于 [就绪清单](../operations/live-solo-readiness.md)。前四赛制与原安装仍按 Action 完整镜像流程执行，不因文档更新要求用户源码安装平台。
