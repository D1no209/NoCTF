# API v1 清单

本文列出当前 v1 资源面。每个路由对应一个 StronglyTyped FastEndpoint 文件；请求/响应/Validator 放在该文件。业务码和精确 result union 依 [API 通用规范](api-conventions.md)。

路由清单与 `backend/artifacts/openapi/swagger.json` 对照，并由
`OpenApiRouteDriftTests.ExportedOpenApi_ExactlyMatchesDocumentedV1Routes` 验证。修改 Endpoint 后
重新导出 OpenAPI，同步本清单与前端 SDK；不要把历史路由作为仍可调用的兼容入口。

聚合 PATCH 使用可空 section：省略 section 不修改，出现的 section 必须提交完整字段，其中 nullable 字段可用显式 null 清空。服务端先验证所有请求 section 的权限，再以有界 flags 选择权限专属 Mapperly existing-target mapper；多 section 写入共享一个事务，任一规则失败会整体回滚并清理跟踪状态。

## Platform

### 私密账户资料（不属于公开用户协议）

```text
GET /api/v1/auth/me/profile
PATCH /api/v1/auth/me/profile
GET /api/v1/admin/platform/users/{userId}/activity
GET /api/v1/admin/competitions/{competitionId}/teams/{teamId}/members/{userId}/private-profile
```

```text
GET  /api/v1/platform/configuration
GET  /api/v1/platform/logo
```

公开平台配置的 `humanVerification.runtimeRequired` 表示玩家 Runtime 操作是否需要人机验证。管理员
聚合配置的 `humanVerification.runtimeEnabled` 可独立控制该行为，不改变登录、注册和评测保护。

公开平台配置返回名称、简介与通过 LinkGenerator 生成的 revisioned Logo 路径；未配置自定义
Logo 时 Logo 路由返回 404，前端使用随包默认品牌资源。

## Authentication

```text
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
POST /api/v1/auth/email-verification/request
POST /api/v1/auth/email-verification/verify
POST /api/v1/auth/email-verification/resend
POST /api/v1/auth/password-reset/request
POST /api/v1/auth/password-reset/complete
GET  /api/v1/auth/me
GET  /api/v1/auth/navigation-capabilities
GET  /api/v1/auth/me/profile
PATCH /api/v1/auth/me/profile
PUT  /api/v1/auth/me/avatar
GET  /api/v1/auth/me/wallpaper
PUT  /api/v1/auth/me/wallpaper
PUT  /api/v1/auth/password
POST /api/v1/auth/logout-all
GET  /api/v1/auth/sso/providers
POST /api/v1/auth/sso/login/flows
GET  /api/v1/auth/sso/callback/oidc/{providerId}
GET  /api/v1/auth/sso/callback/cas/{providerId}
GET  /api/v1/auth/sso/flows/{flowId}
POST /api/v1/auth/sso/flows/{flowId}/complete-login
GET  /api/v1/auth/me/sso-binding
POST /api/v1/auth/me/sso-binding/flows
POST /api/v1/auth/me/sso-binding/flows/{flowId}/complete
DELETE /api/v1/auth/me/sso-binding
GET  /api/v1/users/{userId}
GET  /api/v1/users/{userId}/avatar
```

Login 和 SSO 登录完成响应是 `Authenticated` / `MfaRequired` / `EnrollmentRequired` 判别联合，仅 `Authenticated` 返回 Access Token 并设置 Refresh Cookie。Refresh 返回 AccessToken 与 ExpiresAt，保留原始认证上下文，Cookie 不出现在 body。
公开用户资料默认隐藏邮箱；本人和 Administrator 始终可见，其他访问者仅在用户主动公开后可见。
密码重置请求对所有合法邮箱格式统一返回 202；完成接口成功返回 204，无效、过期或已消费 Token 返回 typed 400 `InvalidOrExpired`。完成后不会签发新 Token，并清除当前 Refresh Cookie。

`GET /auth/sso/flows/{flowId}` 的安全状态摘要包含 `providerId`，供完成页在消费前记住后续绑定引导；
不返回 Subject、授权码、票据或外部令牌。`complete-login` 会先原子消费认证结果，未找到绑定时返回
`IdentityNotLinked`，此后读取或重放同一 Flow 均失败。用户需注册或本地登录，再从账户安全输入密码并
发起新的绑定 Flow。两个 `.../{flowId}/complete*` 接口均为无正文 POST，不要求 JSON
`Content-Type`。

## Competition 与 Team

```text
GET  /api/v1/competitions
GET  /api/v1/competitions/{competitionId}
GET  /api/v1/competitions/{competitionId}/poster
GET  /api/v1/competitions/{competitionId}/leaderboard
GET  /api/v1/competitions/{competitionId}/leaderboard/trends
GET  /api/v1/competitions/{competitionId}/leaderboard/challenges
GET  /api/v1/competitions/{competitionId}/leaderboard/teams/{teamId}/challenges/{competitionChallengeId}
GET  /api/v1/competitions/{competitionId}/leaderboard/teams/{teamId}/adjustments
GET  /api/v1/competitions/{competitionId}/tracks

POST /api/v1/competitions/{competitionId}/teams
GET  /api/v1/competitions/{competitionId}/teams
GET  /api/v1/competitions/{competitionId}/teams/me
GET  /api/v1/competitions/{competitionId}/teams/{teamId}
PATCH /api/v1/competitions/{competitionId}/teams/{teamId}
DELETE /api/v1/competitions/{competitionId}/teams/{teamId}
GET  /api/v1/competitions/{competitionId}/teams/{teamId}/avatar
PUT  /api/v1/competitions/{competitionId}/teams/{teamId}/avatar
DELETE /api/v1/competitions/{competitionId}/teams/{teamId}/avatar
POST /api/v1/competitions/{competitionId}/teams/join
GET  /api/v1/competitions/{competitionId}/teams/{teamId}/invitation-token
POST /api/v1/competitions/{competitionId}/teams/{teamId}/invitation-token/rotate
DELETE /api/v1/competitions/{competitionId}/teams/me/membership
GET  /api/v1/competitions/{competitionId}/teams/me/writeup
PUT  /api/v1/competitions/{competitionId}/teams/me/writeup
GET  /api/v1/competitions/{competitionId}/teams/me/writeup/content
GET  /api/v1/competitions/{competitionId}/writeups
GET  /api/v1/competitions/{competitionId}/teams/{teamId}/writeup/content
POST /api/v1/competitions/{competitionId}/teams/{teamId}/writeup/preview
GET  /api/v1/writeup-previews/{competitionId}/{teamId}
POST /api/v1/competitions/{competitionId}/teams/{teamId}/writeup/consultations
```

Team response 使用 CaptainId 与 MemberIds 数组，不返回成员顺序。
Team PATCH 使用 Profile、Membership、Registration、Administration、Ban section；队长的 Registration 只允许 Rejected → Pending，管理端 Administration 同时提交完整 TrackKey 与 RegistrationStatus，且只允许业务状态机接受的审核变化。
Team Avatar 与 Competition Poster 都通过不可变 File 引用上传；上传/清除需要对应管理权限，读取路由不暴露通用 File 下载能力。
邀请加入使用队伍当前的 32 位 InvitationToken；队长、Owner 与 Manager 可读取当前值并轮换，普通成员与外部用户不可读取。比赛运行中仅在 `AllowTeamRegistrationWhileRunning` 开启时允许加入。
加入失败返回强类型 `TeamMembershipFailureCodeProtocol`，前端不得将阶段锁定、队伍已满或无效邀请码表现为无响应。

WriteUp 是队伍当前的一份 PDF。比赛配置以 `WriteUpSubmissionRequired` 标记是否强制要求提交；关闭时
队伍仍可自愿提交，特权人员仍可查看。`WriteUpSubmissionDeadlineHours` 设置从比赛结束时间起计算的
截止延后小时数（0 表示比赛结束时立即截止，
范围 0–8760）。任一已审核且未封禁队伍成员可在比赛过程中及赛后截止时间前提交或替换；超过截止时间后，
新提交与替换返回 typed 409，已经提交的 PDF 仍可查看和下载。服务端同时校验扩展名、MIME、
PDF 文件头和 64 MiB 上限。替换使用新的不可变 File 并异步清理旧对象。Owner、Manager、Judge、Observer
及平台 Administrator 可在线预览和下载；审核列表同时返回权威排行榜中按题目聚合的当前净得分。
每份审核项同时返回剔除全部已应用人工调分后的原始总分/同赛道排名，以及当前调整后总分/权威排名，
供工作人员直接比较裁定前后结果。
在线预览先通过 Bearer 保护接口签发 10 分钟、绑定比赛/队伍/不可变 File 的同站 HttpOnly Cookie，随后由
独立预览端点启用 HTTP Range 流式读取；短期凭据不进入 URL，浏览器无需等待完整 PDF 下载后再开始渲染。
具备 Judge 权限的调用者可复用 ManualAdjustment 对单题补分或扣分，并可从题解审核创建面向该队伍的私密咨询；
Observer 保持只读。

Competition 列表只返回调用者可见状态：匿名可见 Visible/Published/Running/Paused/Finished，Draft 仅管理者。Team 私有字段（InvitationToken、Ban 原因）只按权限返回；公开 Team DTO 永不包含 InvitationToken。

Leaderboard GET 的 `statusUrl` 指回自身。没有可用投影时返回仅含 `competitionId/state/statusUrl`
的 202，`state=Processing`、`Retry-After=2`，并请求重建；最近一次投影失败时返回 503
`LeaderboardProjectionFailed`。已经失效的旧快照不会作为正常结果返回，也不创建 ProjectionOperation。
排行榜拆分为低频题目目录和完整稀疏快照。`leaderboard/challenges` 返回题目标题等目录资料；
`leaderboard` 同时返回 `mode`、`rounds`、`challenges`、`teams` 与 `tracks`，不再单独请求列结构。
队伍的非空 `slots[]` 通过 `challenge`、可空 `round` 索引快照数组，`scoreState` 区分
`Pending`、`Provisional`、`Settled`，主响应携带净分、攻防状态、次数统计和血奖等矩阵展示数据。
earned、deducted、breakdown、actors 与事实明细通过 `teams/{teamId}/challenges/{competitionChallengeId}`
读取；AWD/AWDP 轮次格使用 `roundId` 查询参数，历史使用绑定读取范围的签名游标。
全局调分明细通过 `teams/{teamId}/adjustments` 签名游标路由读取。
CTF 的 `leaderboard/trends` 返回与当前调用者、赛道权限和冻结截止时间一致的队伍累计分值序列；
曲线由完整权威计分分配和已应用人工调分生成，最终点始终与同版本排行榜总分一致。其他模式不使用该接口。
CTF 按题目列，AWD/AWDP 按题目×轮次列，KoH 按控制结算列；AWDP 当前未结算轮次只暴露操作
状态，所有分数字段为 null，轮次结算后才进入累计分数。前端不得重算、预估或重新排序。
AWDP 队伍行额外返回完整已结算历史的 `attackScore`、`defenseScore` 和按题目的
`challengeTotals`；这些累计字段不受主快照有界轮次窗口影响，前端不得从可见 Slot 重新求和。
排行榜响应同时返回 `visibility`、`dataScope` 与 nullable `dataAsOf`。Frozen 返回截止时刻的持久化
快照；Blackout 对参赛者和 Bot 返回 `Hidden` 与空集合，但不关闭题目、Runtime、提交或本人
提交结果。比赛结束时自动恢复最终实时榜单。人工 Administrator/Owner/Manager/Judge/Observer
保持实时视图；Observer Bot 在 Blackout 中仍为 Hidden。

## Player Challenge

```text
GET  /api/v1/competitions/{competitionId}/teams/me/standing
GET  /api/v1/competitions/{competitionId}/challenges
GET  /api/v1/competitions/{competitionId}/progression
GET  /api/v1/competitions/{competitionId}/badges/{badgeId}/image
GET  /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}
GET  /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/attachments
GET  /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/attachments/{attachmentId}
GET  /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/attachment
POST /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/hints/{hintId}/unlock
```

CTF 闯关图只传节点、边、条件与本队状态，不传画布坐标；布局由客户端生成。
题目详情直接通过 GET 读取，保持只读并按最新闯关规则独立执行权限检查。
管理端闯关配置的 `allowOutOfOrderChallenges` 可解除题目前驱限制。`enabled`、`showPlayerMap` 和勋章前驱条件独立生效。
不记录队伍的节点访问历史，也不要求选手进入题目时提交地图修订；规则变化后仍开放的题目可以直接进入。
选手图不返回访问状态或首次打开时间，默认聚焦可进入且未完成的题目。

`attachments` 列表与带 Id 下载只用于 `All`；`attachment` 单数路由只用于 `RandomOnePerTeam`，抽取发生在该 GET 内且请求没有 AttachmentId。策略不匹配返回 404。KoH 详情在 Running 时对本队返回 Control Flag 与 shared Hill 的公开 urls，不返回 ControlCheckUrl；CTF PerTeamRuntime Flag 不单独返回，注入 Runtime 环境。

Hint unlock 返回 `202 Accepted`，响应只包含 `gameplayFactId`、`state` 和状态 URL；客户端通过 GameplayFact 状态与 Hint 查询获取最终结果。成功结果为 `Unlocked`，重复/拒绝使用强类型 Result/FailureCode。

玩家 Challenge 列表/详情绝不返回 FlagId、正确答案、Flag 数量、RandomOne 候选附件数量/文件名、内部 Runtime 配置或 ObjectKey。All 的列表返回 AttachmentId、显示名、MIME、字节数；RandomOne 首次单数下载请求完成原子抽取后直接 302/stream 被选文件，客户端不能选择，之后固定返回同一附件。
Blackout 不隐藏题面、附件、Runtime 或提交入口；列表与详情返回同一
`leaderboardVisibility` 与 `dataScope`，题目当前分值由模式规则和排行榜投影提供。

## Questions and announcements

```text
GET  /api/v1/competitions/{competitionId}/questions
POST /api/v1/competitions/{competitionId}/questions
GET  /api/v1/competitions/{competitionId}/questions/{threadRootId}
POST /api/v1/competitions/{competitionId}/questions/{threadRootId}/messages
PUT  /api/v1/competitions/{competitionId}/questions/{threadRootId}/status
POST /api/v1/admin/competitions/{competitionId}/announcements
GET  /api/v1/admin/competitions/{competitionId}/announcements
PATCH /api/v1/admin/competitions/{competitionId}/announcements/{announcementId}
DELETE /api/v1/admin/competitions/{competitionId}/announcements/{announcementId}
GET  /api/v1/competitions/{competitionId}/announcements
GET  /api/v1/notifications/{notificationId}/thread
GET  /api/v1/competitions/{competitionId}/events
```

咨询默认私密。Challenge 咨询绑定一个 CompetitionChallenge，由比赛
Administrator/Owner/Manager/Judge 与关联模板 Owner/Manager 处理；Platform 咨询由比赛处理者处理。
Observer 只读。只有 Running/Paused 且已批准队伍内的 Human 用户可以发起咨询，Bot 不允许使用。
Finished 后对话只读。Resolved 可由提问者通过追问重新打开，Closed 为终态。
WriteUp 审核中的快捷咨询由平台 Administrator 或比赛 Owner、Manager、Judge 发起，不受比赛生命周期限制；
初始状态为 Replied，队员收到通知后回复会转为 Pending，并继续使用同一咨询工作区。

Question 根就是 `notifications.id`；回复和状态事件使用 `ThreadRootId` 指向根，`ReplyToId` 只是
可空、非唯一回复上下文。线程按 `(sent_at,id)` 排序；读取权限在根发送者离队后仍保留。
删除 Question publication；面向全体参赛者的通用说明创建 CompetitionAnnouncement。管理员公告 Source 是发送者 UserId，
Target 是 CompetitionId，默认 TargetType=CompetitionCollaborators；面向选手必须显式选择 CompetitionParticipants。所有写操作采用 last-write-wins，发起与回复共享每用户/IP
每分钟 8 次的限流策略。

公开公告列表使用 Bearer 认证与签名 keyset cursor，只返回 Public、非 Draft 比赛中
`CompetitionParticipants` 且对应 `AnnouncementPublished` 事件为 Public 的公告 ID、标题、正文和
发布时间。它是通用只读比赛契约，不区分 Human/Bot，不返回协作者公告，也不承担外部投递。

已认证用户的 SignalR Hub `/hubs/v1/notifications` 在通知提交后向当前受众推送
`notificationChanged`（无正文、用户标识或目标 ID）。跨 API 实例经 NATS 失效信号转发；
顶栏与已打开的消息中心收到信号、连接重建或低频兜底触发后，仍通过受权限约束的
`GET /api/v1/notifications` 与通知线程接口读取事实。比赛公告的
`competitionEventChanged` 继续用于比赛内事件刷新，不替代个人通知读取。

## GameplayFact 动作

```text
POST /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/flag-submissions
POST /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/awdp-break-flag-judgement
POST /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/awdp-defense-targets
POST /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/runtimes/{runtimeInstanceId}/fixes
GET  /api/v1/competitions/{competitionId}/gameplay-facts/{gameplayFactId}
GET  /api/v1/competitions/{competitionId}/gameplay-facts/{gameplayFactId}/value
GET  /api/v1/competitions/{competitionId}/gameplay-facts
```

玩家提交列表不返回明文 Value。`value` 路由仅允许当前比赛中该 GameplayFact 所属队伍的成员
按需读取自己的 FlagAttempt/BreakAttempt 原文；跨队、其他事实类型和错误比赛统一返回 404，
成功响应禁止缓存。

Flag request：

```json
{ "flag": "flag{...}", "flags": null }
```

AWD 可二选一使用 flag 或 flags；CTF/AWDP Break 必须只用 flag。AWD flags 不限元素数、无总字节上限、
无尝试次数上限；每项仍必须为 1–4096 UTF-8 bytes 且禁止 NUL。任一项格式非法则整个请求返回
`FlagInvalid`/400 且零写入。每项创建独立 GameplayFact；数据库不保存 batch。单 flag 的 202 body 返回
GameplayFactId/state/statusUrl；flags 保持输入顺序，不返回 BatchId。

Finished 且已开启练习的 CTF 继续复用 `flag-submissions`。练习提交创建普通 FlagAttempt 并通过同一
异步状态接口返回结果；正式赛与练习的尝试/已解进度按正式截止时间分隔，练习错误次数不限。
有 Runtime 的练习题要求本队存在 Running 且未过期的 Practice Runtime，否则返回
`RuntimeNotRunning`/409。练习 Fact 保留在提交与审计记录中，但不进入正式分数、血奖或排行榜。

AWDP Break 首次正确后，普通 Flag 提交不再创建新 GameplayFact、计分、播报或改变 Runtime；只读 judgement 路由仅验证当前 Flag 正误，供赛后复现和 WP 使用。第一条 AWDP 防御路由申请一次性干净 Target，返回 RuntimeInstanceId 和状态地址。Target 为 Queued、Provisioning 或 Running 时，第二条 multipart 单文件路由即可在事务中唯一绑定 PatchUpload/Pending FixAttempt，并直接返回 PatchUploadId、GameplayFactId 与事实状态；没有独立的 Fix trigger。Target Running 后验证自动继续。归档校验失败不消费 Target，成功绑定后同一 Target 不再接受第二次上传。

## Runtime

```text
GET  /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/runtimes/current
GET  /api/v1/competitions/{competitionId}/teams/me/runtimes
POST /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/runtimes
PATCH /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/runtimes/{runtimeInstanceId}
DELETE /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/runtimes/{runtimeInstanceId}
GET  /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/targets
GET  /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/targets/{teamId}/attack-info
GET  /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/awdp-state
```

本队实例列表只向已审核、未封禁的当前队员返回活动槽位中的题目 Runtime，按
`offset/limit/total` 分页。列表不返回其他队伍、历史已停机实例或一次性防御 Target；
只有 Running 项包含可访问地址。列表中的重置、停止和续期仍调用对应题目 Runtime 命令，
保留原有权限、人机验证和状态重验。

变更返回 202、RuntimeInstanceId 与 status URL。只有 Running 返回展开后的 `accesses`。

CTF 开放四个动作；AWD 玩家 GET/Reset，Start/Stop 由平台生命周期控制且 Extend 不支持；KoH 不开放普通玩家 Runtime 动作。AWDP 的玩家 `Player/AwdpAttack` Runtime 是长期攻击靶机，可通过统一 Runtime 路由启停、重置和续期；一次性 `AwdpTarget` 防御验证环境只通过申请与 Fix 上传路由管理，不通过普通玩家 Runtime 动作暴露。路由保留统一形状，但每个 Endpoint 的 Application policy 必须按 GameMode/RuntimePurpose 拒绝不支持动作。

`awdp-state` 仅用于 AWDP 参赛队伍，返回本队攻击 Runtime、Break/Fix 生效轮次、当前逻辑轮次与最近一次防御 Target 的 TargetProvisioning/AwaitingPatch/PatchApplying/CheckerRunning/Completed 阶段；不返回动态 Flag 明文、Provider receipt、内部地址或其他队伍状态。

`targets` 只用于 AWD：加固期只返回本队 TeamId/Name/Running urls；加固期结束后返回所有 Approved、未 Ban、未删除队伍的 TeamId/Name 与其 Running `Exposure=Participants` urls，未 Running 的目标保留 Team 条目但 urls 为空。本队仍可从 Runtime GET 取得 OwnerOnly urls。排序 Team.RegisteredAt/TeamId。targets 永不返回 Flag、服务状态、Provider receipt 或内部地址；其他模式返回 404。

`targets/{teamId}/attack-info` 要求已登录且具备本比赛选手题目读取权限和合格队伍，按 `offset/limit/total` 分页返回指定合格目标队伍的公开定位信息。加固期仅能读本队，未发布/已删除题目不可读。仅返回已发行、未撤销、未过期且有 PublicLocator 的条目，包含 FlagId、生成轮次、Store、序号、发行时刻和有效窗口；不包含 Flag、私有读取上下文或 Checker 诊断。暂停与轮间间隔不消耗剩余活跃时间，接收尾窗结束后返回空集合。响应使用 `private,no-store`。

## Admin Competition

`/admin` 是管理资源命名空间，不代表只允许平台 Administrator；每个 Endpoint 按产品权限矩阵允许 Administrator 或该 Competition 的 Owner/Manager/Judge/Observer。写 Endpoint 再按动作收紧，Observer 永远只读，Judge 只执行判题/重判类写入。

```text
GET  /api/v1/admin/competitions
POST /api/v1/admin/competitions
GET  /api/v1/admin/competitions/{competitionId}
GET  /api/v1/admin/competitions/{competitionId}/directions
PUT  /api/v1/admin/competitions/{competitionId}/directions
PATCH /api/v1/admin/competitions/{competitionId}
PUT  /api/v1/admin/competitions/{competitionId}/status
DELETE /api/v1/admin/competitions/{competitionId}
POST /api/v1/admin/competitions/{competitionId}/restore
GET  /api/v1/admin/competitions/{competitionId}/hard-delete-preview
DELETE /api/v1/admin/competitions/{competitionId}/hard-delete
POST /api/v1/admin/competitions/{competitionId}/force-delete
GET  /api/v1/admin/competitions/{competitionId}/permission-candidates
PUT  /api/v1/admin/competitions/{competitionId}/poster
DELETE /api/v1/admin/competitions/{competitionId}/poster
GET  /api/v1/admin/competitions/{competitionId}/start-validation
POST /api/v1/admin/competitions/{competitionId}/flags/generate-missing
GET  /api/v1/admin/competitions/{competitionId}/events/export
POST /api/v1/admin/competitions/{competitionId}/data-export
GET  /api/v1/admin/competitions/{competitionId}/cheat-incidents
GET  /api/v1/admin/competitions/{competitionId}/cheat-incidents/{gameplayFactId}
PUT  /api/v1/admin/competitions/{competitionId}/cheat-incidents/{gameplayFactId}/status
```

`POST /admin/competitions` 和比赛响应包含 `tracksEnabled`；新比赛默认为 `false`。聚合 PATCH 的
`tracks` section 使用 `{ enabled, tracks, removedTrackReassignments[] }`。删除仍有队伍的赛道时，
每条迁移显式给出 `fromTrackKey` 与仍保留在新配置中的 `toTrackKey`；缺失或无效映射返回带稳定
失败码与 `affectedTeamCount` 的强类型 409。Running/Paused 允许更新，Finished 返回
`CompetitionFinished`。关闭赛道时服务端在同一事务将所有队伍归并到新配置的默认赛道。

每条赛道的 `requiredSsoProviderId` 可为空，或引用一个已配置的 SSO Provider UUID。管理比赛响应的
`ssoProviders` 只包含无密钥目录；公开赛道响应返回门禁 Provider 的 ID、名称、图标，以及当前查看者的
`meetsSsoRequirement`，不返回任何 Subject。赛道开启时，建队校验创建者，邀请加入校验新成员，
管理员改道校验队伍全体成员；邀请码与 SSO 门禁同时配置时必须同时满足。资格不足返回
`TrackSsoIdentityRequired`，保存不存在的 Provider 返回 `SsoProviderNotFound`。已有队伍不因新增
门禁或成员后续解绑被追溯处理；赛道关闭时忽略门禁。

Lifecycle 状态资源复用同一 Application state machine，并通过强类型 `PUT .../status` 表达目标状态。

普通删除是可恢复的软删除，恢复不会清理任何历史。物理删除是独立操作，不要求先软删除；调用方应先读取
`hard-delete-preview`。预览以稳定引用码和数量报告 Team、CompetitionChallenge、GameplayFact、Runtime、
PatchUpload、Notification、PosterFile 及永久 CompetitionEvent。任意引用都会阻止物理删除并
由 DELETE 返回同一强类型 409 预览；不存在或无权访问返回 404。CompetitionEvent 永久不可删除，存在
任何历史事件的比赛因此永远不能物理删除。

排行榜可见性 PUT 采用 last-write-wins，可立即应用 Frozen/Blackout。需要追溯的切换写入不可变
CompetitionEvent；不在 Competition 保存 revision、scheduled next-run 或排行榜 snapshot。

比赛事件使用永久、不可变的单表事实流。活动比赛的公共参与者只能读取公开事件，已审批且
未封禁队伍还能读取本队事件；其查询必须提供最长 31 天的时间窗。Administrator 与该比赛的
Owner/Manager/Judge/Observer 可以省略时间窗，通过 `offset/limit/total` 页码分页读取完整历史，比赛
软删除归档后仍保留这一只读能力；参赛者不能借归档状态继续读取或扩大可见范围。JSONL 导出仍
要求有界时间窗、最多 50,000 条，且仅 Administrator、Owner、Manager 可用。实时通知只携带事件
Id、类型、级别与发生时间，客户端收到后通过本 GET 重新读取，不通过 SignalR 传输敏感正文。

跨队 Flag 线索以触发 ForeignTeamFlagDetected 的 GameplayFactId 为身份，并结合 CompetitionEvent 处置事件推导，不新增独立业务表。
Observer 可读取不含 Flag 的列表，Judge 可显式读取完整 Flag 并驳回线索；归档后 Administrator、
Owner、Manager、Judge 仍可显式读取完整 Flag。Administrator 读取不写审计；Owner、Manager、Judge
每次成功读取都会写入审计事件。响应禁止缓存。
只有 Administrator、Owner、Manager 可确认并封禁，或纠正误判并解封。
驳回不通知参赛者；确认与纠错只发送不含 Flag 和工作人员原因的全场通用通知。误判纠错允许在
Finished 后执行，只恢复历史计分投影，不重启 Runtime。

比赛队伍封禁申诉同样只投影 `competition_events`，不新增申诉表。队长可针对当前 `TeamBanned`
事件提交一次 16–512 字符的私密申诉，全队可读取状态；受影响队伍只看到 `ManualModeration` 或
`CheatIncident` 来源类别，不读取工作人员理由和证据。Observer/Judge 只读，Administrator、Owner、
Manager 可私密维持封禁或接受申诉。接受申诉和管理员主动纠错都可在 Finished 后解除当前封禁、
发布排行榜失效事件并重投影历史事实；公开事件和通知仅包含比赛、队伍和纠错时间。

权限 snapshot 与候选用户只允许 Competition Owner 或平台 Administrator 读取。候选响应仅含
Id、UserName、Kind、Role 与 EmailVerified，不开放平台用户目录中的 Email、TokenVersion。
权限全量替换和 Owner transfer 采用 last-write-wins。Manager 必须是 Organizer/Administrator，
Judge/Observer 必须完成邮箱验证；资格或角色冲突返回 typed 409。

`start-validation` 是只读 GET，返回当前完整结构化错误数组。`flags/generate-missing` 在 Competition advisory lock 下同步只补 CTF PerTeam/KoH 缺失 Flag，成功返回 200 与 `failures` 数组；每项包含 CompetitionChallengeId、TeamId、稳定 code 和说明。响应不返回 Flag 原文、FlagId、生成/现有数量；空数组表示全部目标已满足。请求不处理 RandomOne 或 AWD Round。

## Admin Team

```text
GET  /api/v1/admin/competitions/{competitionId}/teams
GET  /api/v1/admin/competitions/{competitionId}/teams/{teamId}
GET  /api/v1/admin/competitions/{competitionId}/credential-batches
POST /api/v1/admin/competitions/{competitionId}/credential-batches/import
GET  /api/v1/admin/competitions/{competitionId}/credential-batches/import-template.csv
GET  /api/v1/admin/competitions/{competitionId}/credential-batches/{batchId}
GET  /api/v1/admin/competitions/{competitionId}/credential-batches/{batchId}/download
GET  /api/v1/admin/competitions/{competitionId}/credential-batches/{batchId}/print.pdf
POST /api/v1/admin/competitions/{competitionId}/credential-batches/{batchId}/rotate
POST /api/v1/admin/competitions/{competitionId}/credential-users/{userId}/rotate
POST /api/v1/admin/competitions/{competitionId}/teams/{teamId}/correct-ban
GET  /api/v1/admin/competitions/{competitionId}/team-ban-appeals
PUT  /api/v1/admin/competitions/{competitionId}/team-ban-appeals/{appealId}/resolution

GET  /api/v1/competitions/{competitionId}/team-ban-case
POST /api/v1/competitions/{competitionId}/team-ban-appeals
```

## Global Challenge Bank

```text
GET  /api/v1/admin/challenges
POST /api/v1/admin/challenges
GET  /api/v1/admin/challenges/{challengeId}
PATCH /api/v1/admin/challenges/{challengeId}
DELETE /api/v1/admin/challenges/{challengeId}
POST /api/v1/admin/challenges/{challengeId}/restore
GET  /api/v1/admin/challenges/{challengeId}/attachments
POST /api/v1/admin/challenges/{challengeId}/attachments
DELETE /api/v1/admin/challenges/{challengeId}/attachments/{attachmentId}
POST /api/v1/admin/challenges/{challengeId}/attachments/{attachmentId}/restore
GET  /api/v1/admin/challenges/{challengeId}/flags
POST /api/v1/admin/challenges/{challengeId}/flags
GET  /api/v1/admin/challenges/{challengeId}/flags/{flagId}
PUT  /api/v1/admin/challenges/{challengeId}/flags/{flagId}
DELETE /api/v1/admin/challenges/{challengeId}/flags/{flagId}
POST /api/v1/admin/challenges/{challengeId}/flags/{flagId}/restore
GET  /api/v1/admin/challenges/{challengeId}/test-runtimes/current
POST /api/v1/admin/challenges/{challengeId}/test-runtimes
PATCH /api/v1/admin/challenges/{challengeId}/test-runtimes/{runtimeInstanceId}
DELETE /api/v1/admin/challenges/{challengeId}/test-runtimes/{runtimeInstanceId}
```

题库模板负责人、协作者和平台管理员可为包含 Container 命名服务定义的模板创建一个活动测试
Runtime。测试实例沿用正式 Runner 的镜像拉取、资源限制、安全策略、隔离网络、动态端口和访问地址
展开；CTF/AWDP 使用环境变量注入本次测试 Flag，AWD 在实例启动后执行题目定义中的 Flag 注入命令。
测试 Flag 只由该资源的测试 Runtime 接口返回，不进入普通模板 Flag 列表。停止实例会清理容器与网络，
不会主动删除 Runner 节点的镜像缓存。

更新题目模板技术定义时，如果该模板仍有 Queued、Provisioning、Running 或 Stopping Runtime，接口返回
`409 ActiveRuntimeDefinitionConflict`。标题、题面、方向和可见性等元数据不受此限制。

## Admin Runtime

```text
GET  /api/v1/admin/competitions/{competitionId}/runtimes
GET  /api/v1/admin/runtimes/{runtimeInstanceId}
GET  /api/v1/admin/runtimes/{runtimeInstanceId}/flags
DELETE /api/v1/admin/runtimes/{runtimeInstanceId}
POST /api/v1/admin/runtimes/{runtimeInstanceId}/force-terminations
POST /api/v1/admin/competitions/{competitionId}/teams/{teamId}/challenges/{competitionChallengeId}/runtimes
PATCH /api/v1/admin/competitions/{competitionId}/teams/{teamId}/challenges/{competitionChallengeId}/runtimes/{runtimeInstanceId}
DELETE /api/v1/admin/competitions/{competitionId}/teams/{teamId}/challenges/{competitionChallengeId}/runtimes/{runtimeInstanceId}
POST /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}/runtimes
DELETE /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}/runtimes/{runtimeInstanceId}
```

列表使用 `offset/limit/total` 页码分页，可筛选 CompetitionChallengeId、TeamId、RuntimeKind、Provider、RunnerId、State、ExpiresBefore。Manager 可执行常规动作；Judge/Observer 只读；ProviderReceipt/内部错误只在管理详情返回。精确终止仅使用 RuntimeInstanceId 定位实例，并通过持久化 `Stopping -> Stopped` Provider 清理状态机；同一终态操作依赖状态和幂等资源身份收敛。仅平台 Administrator 可对已停留至少五分钟的 `Provisioning`/`Stopping` 实例执行强制终结，必须提交原因；Runner 先按实例 UUID 标签清理并确认 Provider 资源已不存在，再释放容量、写回 `Stopped` 并派发等待实例，结果记录为工作人员可见的比赛事件。该流程幂等，禁止仅修改数据库状态。带 Team 的动作服务 CTF/AWD，复用玩家 Runtime 状态机，不提供绕过额度或状态的“强制成功”。不带 Team 的三个动作只服务 KoH shared Runtime，不伪造 TeamId；KoH 没有 Extend。

## CompetitionChallenge Management

```text
GET  /api/v1/admin/competitions/{competitionId}/challenges
POST /api/v1/admin/competitions/{competitionId}/challenges
GET  /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}
PATCH /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}
DELETE /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}
POST /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}/restore
GET  /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}/hints
POST /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}/hints
GET  /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}/hints/{hintId}
PUT  /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}/hints/{hintId}
DELETE /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}/hints/{hintId}
POST /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}/hints/{hintId}/restore
GET  /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}/flags
GET  /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}/flags/{flagId}
```

CompetitionChallenge create/update/delete/restore 的业务冲突统一返回强类型
`CompetitionChallengeConflictResponse`。create/update 可携带最长 160 字符的 `customTitle`；
空白值会规范化为 null，并回退显示题库模板标题。update body 必须包含完整的 Order、
IsPublished；delete/restore 不携带 expectedRevision。删除状态方向错误返回
`LifecycleStateConflict`。restore 还会在同一事务内重验活动 Challenge
template、Competition mode 与活动唯一约束。稳定 conflict code 为 `ResourceIdConflict`、
`ChallengeOrderConflict`、`ChallengeTemplateConflict`、`LifecycleStateConflict`、
`ChallengeTemplateNotFound` 和 `ChallengeTemplateModeMismatch`。Hint 增删恢复与
CompetitionChallenge 管理写共享 Competition transaction lock，并通过 Outbox 发布排行榜失效事件。

## Admin GameplayFact 与判定

```text
GET  /api/v1/admin/competitions/{competitionId}/gameplay-facts
GET  /api/v1/admin/competitions/{competitionId}/gameplay-facts/adjudication-differences
GET  /api/v1/admin/competitions/{competitionId}/gameplay-facts/{gameplayFactId}
GET  /api/v1/admin/competitions/{competitionId}/gameplay-facts/{gameplayFactId}/adjudication-events
GET  /api/v1/admin/competitions/{competitionId}/gameplay-facts/{gameplayFactId}/patch
POST /api/v1/admin/competitions/{competitionId}/gameplay-facts/{gameplayFactId}/flag-access
POST /api/v1/admin/competitions/{competitionId}/gameplay-facts/queue-evaluation
POST /api/v1/admin/competitions/{competitionId}/gameplay-fact-rejudgements
POST /api/v1/admin/competitions/{competitionId}/gameplay-facts/manual-adjustments
```

管理 GameplayFact 列表筛选 competitionChallengeId、teamId、victimTeamId、actorUserId、kind、state、result、failureCode、occurredFrom/To、value 精确匹配、referenceKind/referenceId。顺序 OccurredAt desc/Id desc，limit 1..200，不算 total。

Patch 下载仅允许平台管理员、本场 Owner/Manager/Judge，不允许 Observer 或普通选手使用该管理接口。
校验 FixAttempt 与 PatchUpload、File 的关联，比赛、题目、队伍、提交人必须一致；不按评测状态或结果限制下载。
现有提交详情为有权限的工作人员返回 `patch`（文件名、大小、上传时间、SHA-256、文件 ID）、`patchFailure` 和 `canDownloadPatch`。
下载返回 `application/octet-stream` 附件流，禁止共享缓存，不提供内部令牌、对象路径、永久链接或在线预览。
所有成功授权并打开文件的下载，在下发字节前写入 `GameplayFactPatchDownloaded` 审计，包含管理员；审计保存失败则拒绝下发。
失败使用 ProblemDetails 与稳定 `code`：`Forbidden`、`SubmissionNotFound`、`NotFixSubmission`、`PatchNotFound`、
`InvalidAssociation`、`FileNotFound`、`StorageUnavailable`、`AuditUnavailable`。

queue-evaluation 用于 Pending/首次 PlatformFailed 集合；rejudge 选择已有 Result 的 Flag/Break 或精确 GameplayFact。两者必须指定 CompetitionChallengeId，事务写入对应 durable drain message，Worker 以 500 条 SKIP LOCKED 短事务置 Queued 并写逐项 EvaluateGameplayFact Outbox。不使用 ProcessingVersion，也不建 Batch/Rejudge 实体。

ManualAdjustment 请求为 `{ teamId, competitionChallengeId, delta: int }`，仅 Administrator/Owner/Manager 可用，零值返回 400。delta 以 canonical signed Int32 十进制写入 GameplayFact.Value，事实直接为 Completed/Applied，不增加分数字段。

AWDP v3 计分配置不兼容旧版本，平台不再提供旧版计分影响预览或自动迁移入口。

## Notifications

```text
GET /api/v1/notifications
GET /api/v1/notifications/feed
GET /api/v1/notifications/{notificationId}/thread
```

Feed 按动态受众读取：User、CompetitionCollaborators、CompetitionParticipants、TeamMembers、PlatformAdministrators；Question 根发送者及其后继线程拥有永久读取权。按 SentAt/Id keyset 分页，没有读取、标记已读、删除或计数 Endpoint。

## Platform Administration

以下只允许 `UserRole.Administrator`，Competition Owner/Manager/Judge/Observer 不因比赛权限获得访问：

```text
GET  /api/v1/admin/platform/users
GET  /api/v1/admin/platform/users/{userId}
PATCH /api/v1/admin/platform/users/{userId}
GET  /api/v1/admin/platform/users/{userId}/activity
GET  /api/v1/admin/platform/users/{userId}/deletion-preview
DELETE /api/v1/admin/platform/users/{userId}
DELETE /api/v1/admin/platform/users/{userId}/sso-binding
GET  /api/v1/admin/platform/configuration
PATCH /api/v1/admin/platform/configuration
PUT  /api/v1/admin/platform/configuration/logo
GET  /api/v1/admin/platform/information
GET  /api/v1/admin/platform/runtimes
GET  /api/v1/admin/platform/logs
GET  /api/v1/admin/platform/logs/export
GET  /api/v1/admin/platform/audit-logs
POST /api/v1/admin/platform/audit-logs/data-export
POST /api/v1/admin/platform/bots
POST /api/v1/admin/platform/users/{userId}/tokens
DELETE /api/v1/admin/platform/users/{userId}/tokens
PUT  /api/v1/admin/platform/email-verification/password
PUT  /api/v1/admin/platform/human-verification/secret
GET  /api/v1/admin/platform/human-verification/cap-workload
PUT  /api/v1/admin/platform/human-verification/cap-workload
POST /api/v1/admin/platform/email-verification/test
GET  /api/v1/admin/platform/sso
PATCH /api/v1/admin/platform/sso
POST /api/v1/admin/platform/sso/providers
PUT  /api/v1/admin/platform/sso/providers/{providerId}
PUT  /api/v1/admin/platform/sso/providers/{providerId}/secret
POST /api/v1/admin/platform/sso/providers/{providerId}/connection-tests
POST /api/v1/admin/platform/sso/providers/{providerId}/authentication-tests
```

用户列表和详情的可空 `ssoBinding` 包含 Provider UUID/名称、协议、Subject 和绑定时间。列表的
`search` 同时匹配用户名、邮箱和 SSO Subject，`ssoProviderId` 可按 Provider 筛选。管理员解除绑定
支持正常、封禁和停用的人类账户，清空全部绑定字段并递增目标用户 `TokenVersion`；审计不记录
Subject。管理员解除自己的绑定后，管理前端会清除当前会话并返回登录页。

平台 Runtime 清单只投影当前处于 Queued、Provisioning、Running 或 Stopping 状态的 Container
实例，包含比赛 Runtime 与题库模板测试 Runtime，并使用 `offset/limit/total` 页码
分页。响应带作用域、赛事或模板题目、来源队伍、Provider、Runner、端口及生命周期时间；平台级停止
与强制终结按 RuntimeInstanceId 操作两种作用域，复用同一 durable cleanup 链路。比赛 Runtime 继续写入
比赛审计事件，题库测试 Runtime 不伪造 CompetitionEvent。

Bot 创建请求只包含 UserName 和 Role，允许 User、Organizer 或 Administrator，也不接受 Email 或 Password。
服务端生成不可用的非空 dummy Email 和 PasswordHash；业务权限与 Human 一样只由角色和资源关系决定。
管理员可为任意 Active Human、Bot 或 Administrator 签发 60 秒至 1 年的普通 Access JWT，
请求只包含有效期；响应只显示一次完整 Token，不签发 Refresh Token、不保存签发事实，JWT 也不携带
impersonation 或签发者信息。平台不提供 JWT 列表和单枚吊销；DELETE collection 原子递增
User.TokenVersion，使目标账号全部 Access/Refresh JWT 失效。Web 身份切换仅保存于当前 SPA 内存。
NATS JetStream 的 consumer、重投与 dead-letter 运维由受控基础设施工具负责，不通过平台 HTTP API
暴露消息正文、异常详情或任意重投能力。比赛管理者不能操作
DLQ，只能从 Competition/GameplayFact/Runtime 领域 API 重新触发。

## Competition Webhooks

```text
GET    /api/v1/admin/competitions/{competitionId}/webhooks
GET    /api/v1/admin/competitions/{competitionId}/webhook-deliveries
POST   /api/v1/admin/competitions/{competitionId}/webhooks/{targetId}/deliveries/{eventId}/retry
GET    /api/v1/admin/competitions/{competitionId}/score-presets
POST   /api/v1/admin/competitions/{competitionId}/score-presets
PUT    /api/v1/admin/competitions/{competitionId}/score-presets/{presetId}
DELETE /api/v1/admin/competitions/{competitionId}/score-presets/{presetId}
GET    /api/v1/admin/competitions/{competitionId}/progression
PUT    /api/v1/admin/competitions/{competitionId}/progression
GET    /api/v1/admin/competitions/{competitionId}/badges
POST   /api/v1/admin/competitions/{competitionId}/badges
PUT    /api/v1/admin/competitions/{competitionId}/badges/{badgeId}
DELETE /api/v1/admin/competitions/{competitionId}/badges/{badgeId}
POST   /api/v1/admin/competitions/{competitionId}/webhooks
PUT    /api/v1/admin/competitions/{competitionId}/webhooks/{targetId}
DELETE /api/v1/admin/competitions/{competitionId}/webhooks/{targetId}
POST   /api/v1/admin/competitions/{competitionId}/webhooks/{targetId}/rotate-secret
POST   /api/v1/admin/competitions/{competitionId}/webhooks/{targetId}/test-deliveries
GET    /api/v1/admin/competitions/{competitionId}/webhooks/{targetId}/test-deliveries/{deliveryId}
```

目标列表使用 `offset/limit/total` 页码分页，不设置产品数量上限。Administrator、Owner、Manager 可写；Judge 与
Observer 只能读取名称、主机和状态；投递诊断不包含密钥或正文。创建及轮换只显示一次 HMAC 密钥。
正式事件与 Webhook Outbox 同事务提交，Worker 扫描未投递记录并向独立 NATS 队列发送首轮尝试；
目标重试与 DeadLetter 状态保存在 PostgreSQL。详细事件、签名、重试和网络限制见
[赛事 Webhook](competition-webhooks.md)。

平台运行日志经脱敏的 OpenTelemetry 批量写入私有 Loki，并通过 NATS Core 和管理员专用
SignalR Hub `/hubs/v1/admin/platform-logs` 实时推送。Loki 保留 14 天，不自动归档；旧 Redis
日志只在切换前导出为离线只读档案，不进入新查询。历史查询默认从 Warning 开始，使用
与筛选条件绑定的签名游标，支持按服务、最低级别、UTC 时间、Category、Competition、
RuntimeInstance、Team、User、CompetitionChallenge、GameplayFact 以及有界全文摘要筛选；全文
搜索不区分大小写，覆盖 Category、Event、Message 和 Exception。JSONL 导出沿用相同筛选，
范围最多 14 天且最多 50,000 条。

日志入口与读取投影都会保留结构化作用域；密码、Token、Authorization/Cookie、SMTP 凭据和
通用 Secret 与 Flag 属性必须在 OTLP 导出前脱敏。无论调用者角色，Flag 原文都不得进入普通日志层，
业务代码也不得为调试目的主动打印 Flag。Loki 文档中的 UserId 使用由现有
`RunnerScoring:SigningKey` 派生的独立用途密钥加密；管理员日志读取时解密，故 User 筛选及响应保持不变，
Grafana 原始日志不含明文 UserId。数据库异常的原始文本与 SQL 命令不导出至 Loki。
管理审计使用签名 keyset 分页，从平台管理员可见的强类型 `notifications` 及工作人员可见的
PostgreSQL `competition_events` 投影，不复制事实、不设置 TTL 或新增审计业务表。
账号生命周期、平台管理和强制删除审计保存在相应管理员通知中。
`competition_events` 默认永久、append-only，普通物理删除在存在历史事件时必须拒绝；
比赛结束、队伍解散和用户匿名化注销不会清理事件关系。唯一显式例外是平台 Administrator 的强制
级联删除：仅非 Running/Paused 且无活动或待处理 Runtime 资源的比赛可执行，并要求完整标题、原因和
二次确认。该操作删除比赛作用域事件及引用数据，但在平台管理员审计投影中永久保留独立删除事实。

删除用户前必须读取影响预览。没有任何业务引用时可物理删除；存在比赛、题目、队伍、
提交、计分、通知等引用时，只允许不可逆匿名化并停用。匿名化会清除个人
资料、认证信息和资源协作权限，使所有现有 Token 失效，但保留所有权、队伍成员关系和
历史事实。两种删除方式都要求管理员原因，并记录管理员可见的账号生命周期通知，不级联删除业务数据。

平台配置以 revision fence 更新名称、简介和对象存储 Logo；Logo 上传只接受内容签名与 MIME
一致的 PNG/JPEG/WebP。平台信息从运行中的 API 程序集读取版本，并返回已核验的仓库贡献者
ID 与头像，不把 GitHub 可用性变成管理后台的运行时依赖。

## Internal v1

```text
POST /api/internal/v1/capabilities/check-results
POST /api/internal/v1/capabilities/control-results
GET /api/internal/v1/fixes/{gameplayFactId}/archive
```

全部使用独立 JWT Scheme、精确 audience/permission 与资源 Claims。Request body 不能包含可覆盖 Claims 的 Competition/Team/GameplayFact Id。JWT 由调度该 durable Job 的可信进程签发，不提供公开“任意换 Token”接口。

- AWD callback permission=`awd:check-result:write`，绑定 RuntimeInstanceId 和独立 Checker GameplayFactId；请求只提交 typed checker status。相同 callback identity 的重投幂等命中同一事实，不覆盖其他 Checker 执行。
- AWDP callback permission=`awdp:fix-result:write`，绑定 GameplayFactId、RuntimeInstanceId 和一次性 Fix attempt identity；结果使用强类型枚举和版本化事件 Payload，相同 callback identity 重投幂等。
- Archive permission=`fix:archive:read`，只绑定一个 GameplayFactId/PatchUpload；Runner 使用它读取 archive，Checker callback Token 不含此权限。S3 可返回短时预签名地址，LocalFileSystem 可流式返回。

callback 成功返回 200。完全相同的 callback identity 重放返回相同 200；同一幂等身份携带不同规范化 body 返回稳定业务冲突。Token/claim 不符返回
401/403；资源对该 Token 不存在返回 404。过时结果可写结构化日志，但不建审计业务表。

Runner 自身通过 Wolverine 读写，不需要 HTTP callback Endpoint。

## 通用成功契约

- 创建普通资源返回 201+资源 DTO+Location；异步 GameplayFact/Runtime 返回 202+资源 Id+`statusUrl`；同步读取/更新返回 200；无 body 删除返回 204。无 Batch/Rejudge 实体的 queue-evaluation/集合 rejudge 返回 202，状态通过 GameplayFact 列表查询。
- 202 不是判定成功。客户端轮询 statusUrl 或接收 SignalR invalidation，最终仍以 GET 资源为事实源。
- 所有写入必须在返回前完成接入事务与 Outbox commit；commit 失败不得返回资源 Id。
- 可变资源写采用 last-write-wins；状态机动作在事务内校验当前状态，并用业务唯一键与 Inbox/Outbox 保证幂等。
- 每个具体 Endpoint 的 `Results<T...>` 只能声明其真实分支；不能为了省事统一声明 200/400/401/403/404/409/500 全家桶。

## Runtime WSRX 与流量捕获

```text
GET /api/v1/runtime-proxies/{runtimeInstanceId}/{bindingIndex}
GET /api/v1/admin/competitions/{competitionId}/traffic-captures
GET /api/v1/admin/competitions/{competitionId}/traffic-captures/{runtimeInstanceId}/file
POST /api/v1/admin/competitions/{competitionId}/traffic-captures/export
DELETE /api/v1/admin/competitions/{competitionId}/traffic-captures/{runtimeInstanceId}
```

探测路由返回 204/404；同一路由的 WebSocket Upgrade 由 TCP 代理中间件接管。抓包管理接口按 Runtime 聚合
PCAPNG section，观察权限可查看和下载，管理权限可删除终态 Runtime 的抓包。

## 其他扩展路由

```text
GET /api/v1/admin/competitions/{competitionId}/teams/{teamId}/invitation-token
GET /api/v1/users/{userId}/profile-cover
PUT /api/v1/auth/me/profile-cover
```

比赛方向目录由管理端独立配置；新比赛和升级后的既有比赛提供默认方向。
`PUT /admin/competitions/{competitionId}/directions` 的 `items` 按展示顺序包含 `id`、`name` 和 `icon`（Lucide 名称后缀）。名称不可重复，图标必须存在于当前包。使用中的方向（含软删除题目）不能移除。
题目 PATCH 的 `presentation.directionId` 选择本比赛目录中的方向，省略时保留当前选择。题目详情、列表和计分目录返回有效方向名称及 `directionIcon`；目录修改不改变全局题库模板。

## 平台账号 MFA

```text
GET /api/v1/auth/mfa/flow
DELETE /api/v1/auth/mfa/flow
POST /api/v1/auth/mfa/verify
POST /api/v1/auth/mfa/enrollment
POST /api/v1/auth/mfa/enrollment/confirm
POST /api/v1/auth/mfa/account/enrollment/confirm
GET /api/v1/auth/mfa/status
POST /api/v1/auth/mfa/step-up
POST /api/v1/auth/mfa/step-up/verify
POST /api/v1/auth/mfa/rebind
POST /api/v1/auth/mfa/recovery-codes/regenerate
POST /api/v1/auth/mfa/disable
POST /api/v1/auth/mfa/recovery
GET /api/v1/admin/platform/mfa
PATCH /api/v1/admin/platform/mfa-policy
PUT /api/v1/admin/platform/sso/providers/{providerId}/mfa-trust
PATCH /api/v1/admin/platform/users/{userId}/mfa-requirement
POST /api/v1/admin/platform/users/{userId}/mfa-recovery
```

流程接口使用浏览器绑定的独立 Cookie，不形成业务身份，所有写操作以及流程读取检查 Origin/Referer。账户设置确认仅返回一次性恢复码并清除旧登录态；受限登录绑定或恢复确认才签发完整登录态。敏感证明与操作和目标绑定，单次消费。MFA 策略与管理接口仅面向人类账号，Bot 与内部服务凭据机制不变。

## 平台账号 Passkey

```text
GET /api/v1/auth/passkeys/capabilities
POST /api/v1/auth/passkeys/login/options
POST /api/v1/auth/passkeys/login/complete
DELETE /api/v1/auth/passkeys/flow
GET /api/v1/auth/me/passkeys
POST /api/v1/auth/me/passkeys/options
POST /api/v1/auth/me/passkeys
PATCH /api/v1/auth/me/passkeys/{credentialId}
DELETE /api/v1/auth/me/passkeys/{credentialId}
```

Passkey 为人类账号提供主认证，仍进入现有 MFA 完成判定。创建选项状态保存在服务器关系表并加密，浏览器仅持有 HttpOnly、Secure、SameSite=Strict 绑定 Cookie。注册和断言状态具有用途、过期时间和单次消费约束。注册绑定当前账号、凭据版本和必要的本地第二因素证明；新增及撤销递增 TokenVersion。`publicKey` 是 WebAuthn 的标准协议对象，`credentialJson` 是浏览器序列化的标准凭据，不是业务设置 JSON。

## Staff Webhooks

See [the staff-only contract](staff-webhooks.md).

```text
GET /api/v1/admin/competitions/{competitionId}/staff-webhooks
POST /api/v1/admin/competitions/{competitionId}/staff-webhooks
PUT /api/v1/admin/competitions/{competitionId}/staff-webhooks/{targetId}
DELETE /api/v1/admin/competitions/{competitionId}/staff-webhooks/{targetId}
POST /api/v1/admin/competitions/{competitionId}/staff-webhooks/{targetId}/rotate-secret
POST /api/v1/admin/competitions/{competitionId}/staff-webhooks/{targetId}/test-deliveries
GET /api/v1/admin/competitions/{competitionId}/staff-webhooks/{targetId}/test-deliveries/{deliveryId}
GET /api/v1/admin/competitions/{competitionId}/staff-webhooks/{targetId}/deliveries
GET /api/v1/competitions/{competitionId}/staff-work-items
```

### Browser attachment handoff

```text
POST /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/attachments/{attachmentId}/browser-download
POST /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/attachment/browser-download
```

Browser attachment preparation returns `downloadUrl` and an encrypted, HttpOnly, SameSite=Strict cookie scoped to that exact GET path. The cookie expires after two minutes and is cleared when handed to the existing access JWT validator. It cannot authenticate other endpoints or replace an explicitly supplied Bearer header. Current account, TokenVersion and MFA validation still run before opening the file stream. Preparation never opens a file, records acquisition evidence, or assigns a random attachment variant. The native browser consumes the file response directly; no attachment Blob is constructed in the SPA.

## 单题题解

比赛开关、默认扣分比例与单题截止期限独立于整场 PDF。元数据和计分确认不返回正文；正式首次查阅需要显式 POST 解锁，版本与比例政策变化时重新确认。PDF 浏览器授权以 HttpOnly Cookie 绑定用户、版本路径和文件，文件 GET 支持原生下载。

```text
GET /api/v1/admin/competitions/{competitionId}/challenge-writeups
GET /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/writeups
GET /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/writeups/versions/{versionId}
GET /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/writeups/versions/{versionId}/file
GET /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/writeups/versions/{versionId}/quote
GET /api/v1/competitions/{competitionId}/teams/me/challenge-writeups
GET /api/v1/competitions/{competitionId}/writeup-settings
PATCH /api/v1/admin/competitions/{competitionId}/writeup-settings
POST /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/writeups/submit
POST /api/v1/competitions/{competitionId}/teams/me/writeup/browser-download
POST /api/v1/competitions/{competitionId}/teams/{teamId}/writeup/browser-download
POST /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/writeups/versions/{versionId}/browser-access
POST /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/writeups/versions/{versionId}/unlock
POST /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/writeups/{writeUpId}/review
PUT /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/writeups/draft
PUT /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/writeups/draft/pdf
```

## LiveSolo

裁判操作：`POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/adjudications`。请求提供 `ExpectedMatchStamp`、当前 `ExpectedRoundId`／`ExpectedRoundStamp`／`ExpectedTimelineRevision`、`Action` 和必填 `Reason`。没有当前 Round 时三个 Round 字段均为 null。操作为 `Pause`、`Resume`、`VoidRound`、`ForfeitMatch`；弃权还需 `ForfeitingTeamId`。Administrator、所有者、Manager、Judge 可操作，Observer 只读。旧版本返回 typed Conflict。暂停与比赛暂停按区间并集合并；作废不计胜，弃权结束 Match 并原子晋级，不生成 Flag 或虚构 Round 胜场。既有完成结果需通过后续专门纠正流程处理。

`GET` 同路径返回工作人员可读的不可修改裁定记录，包含操作前后状态、胜场、时间线版本、执行者、原因和时间。选手请求返回 NotFound，响应禁止缓存。

独立对局与媒体业务不使用普通题目计分投影；配置、上场名单、Round 与执行作用域分别鉴权。

```text
GET /api/v1/competitions/{competitionId}/live-solo/configuration
PUT /api/v1/competitions/{competitionId}/live-solo/configuration
GET /api/v1/competitions/{competitionId}/live-solo/player-policy
GET /api/v1/competitions/{competitionId}/live-solo/matches
POST /api/v1/competitions/{competitionId}/live-solo/matches
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/media
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/program
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/program/viewer
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/corrections
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/corrections/{correctionId}
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/corrections/preview
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/corrections
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/corrections/{correctionId}/resolve
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/program/playlist
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/program/segments/{segmentId}
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/recordings
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/recordings/{recordingId}/decisions
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/recordings/{recordingId}/decisions
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/recordings/{recordingId}/file
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/recordings/{recordingId}/preview
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/recordings/{recordingId}/browser-download
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/media
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/media/program
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/media/program/decisions
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/media/program/recovery
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/media/token
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/adjudications
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/adjudications
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/roster
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/ready
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/countdown
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/runtime
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/runtime
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/flag-submissions
GET /api/v1/competitions/{competitionId}/live-solo/question-groups
POST /api/v1/competitions/{competitionId}/live-solo/question-groups
POST /api/v1/admin/challenges/copies
GET /api/v1/competitions/{competitionId}/live-solo/question-pool
POST /api/v1/competitions/{competitionId}/live-solo/question-pool
POST /api/v1/competitions/{competitionId}/live-solo/question-pool/deploy
PATCH /api/v1/competitions/{competitionId}/live-solo/question-pool/{competitionChallengeId}
POST /api/v1/competitions/{competitionId}/live-solo/question-pool/{competitionChallengeId}/attachments
POST /api/v1/competitions/{competitionId}/live-solo/question-pool/{competitionChallengeId}/save-to-bank
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/workspace
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/question-groups
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/preparation
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/selection
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/review/questions
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/review/questions/{questionId}
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/review/questions/{questionId}/attachments/{attachmentId}
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/review/questions/{questionId}/attachments/{attachmentId}/browser-download
GET /api/v1/competitions/{competitionId}/live-solo/bracket
POST /api/v1/competitions/{competitionId}/live-solo/bracket
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/attachments
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/hints
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/postgame-questions
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/writeups
PUT /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/writeups/draft
PUT /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/writeups/draft/pdf
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/writeups/submit
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/writeups/{writeUpId}/review
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/writeups/versions/{versionId}
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/writeups/versions/{versionId}/file
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/writeups/versions/{versionId}/browser-access
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/attachments/{attachmentId}
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/attachments/{attachmentId}/browser-download
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/attachment
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/attachment/browser-download
```

以上是本队和工作人员即时投影，不作为观众节目接口。题目正文仅在实际开放后返回，并重查当前 Round、锁定名单、队伍及账号资格。Flag 提交要求 UUID `Idempotency-Key`，响应的 `AdmissionSequence` 是整个 Round 两方、多成员、多题共享的持久化顺序，202 不代表评测结果。准备和开赛失败以 `LiveSoloFailure` 返回；媒体服务未就绪时不得开始正式倒计时。普通题目重判不能修改独立对局结果。

对局 Runtime 的 GET／POST 使用完整 Match／Round／Question 路径，仅可访问本队已开放环境。POST 的强类型 `Action` 为 Start、Reset、Stop；Reset／Stop 必须提供 `ExpectedRuntimeInstanceId`，并携带 UUID `Idempotency-Key`。202 返回当前作用域的 `StatusUrl`，多人重置与同请求重放保持原子语义。变更在事务内重查账号、名单、队伍、当前 Round 与有效时间；旧代或其他队伍 UUID 不能停止新环境。受控环境由 Round 生命周期回收，题库 TTL 不提前终止它，因此不提供独立延长动作。未验证的隔离资格不能返回代理访问入口。

## Questionnaire 与独立活动

Questionnaire 是 Challenge 的可选能力，包含整份问卷与多个小题，内容在题库管理接口编辑。每次内容更新创建不可变版本；活动发布时固定候选版本，发卷时固定具体分配和顺序。活动只用于独立考试和练习，参与者为用户。下列接口均要求 Bearer 身份，管理和阅卷分别核验资源权限。

```text
GET /api/v1/admin/challenges/{challengeId}/questionnaire/images/{fileId}
POST /api/v1/admin/challenges/{challengeId}/questionnaire/questions/{questionId}/images
GET /api/v1/questionnaires/activities
GET /api/v1/questionnaires/activities/{activityId}/audit
GET /api/v1/questionnaires/activities/{activityId}/leaderboard
GET /api/v1/questionnaires/activities/{activityId}/management
GET /api/v1/questionnaires/activities/{activityId}/sessions/{sessionId}
GET /api/v1/questionnaires/activities/{activityId}/sessions/{sessionId}/images/{fileId}
GET /api/v1/questionnaires/activities/{activityId}/reviews
GET /api/v1/questionnaires/activities/{activityId}/reviews/{sessionId}
GET /api/v1/questionnaires/activities/{activityId}/session
POST /api/v1/questionnaires/activities
POST /api/v1/questionnaires/activities/{activityId}/check
POST /api/v1/questionnaires/activities/{activityId}/corrections
POST /api/v1/questionnaires/activities/{activityId}/corrections/preview
POST /api/v1/questionnaires/activities/{activityId}/operations
POST /api/v1/questionnaires/activities/{activityId}/sessions
POST /api/v1/questionnaires/activities/{activityId}/sessions/{sessionId}/submit
POST /api/v1/questionnaires/activities/{activityId}/reviews/{sessionId}/void
PUT /api/v1/questionnaires/activities/{activityId}/sessions/{sessionId}/answers/{itemId}
```

活动配置使用 `selectionKind=Draw` 的分类抽题规则，或 `selectionKind=Fixed` 的 Challenge 问卷清单。GET 不发卷；开卷、保存和交卷分别显式写入。重复交卷返回同一结果及首次交卷时间。每个 QuestionnaireAssignment 关联一个当前 QuestionnaireAttempt，成绩按逐题结果聚合。管理纠错需要影响预览与原因。响应禁止缓存，图片逐次检查题库或当前试卷权限。

## 题目时间影响预览

```http
POST /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}/timing-preview
```

时间 PATCH 必须单独提交，省略字段保留、null 清除。有历史行为时先调用上述预览，确认后携带 `timingPreviewToken` 保存；预览绑定当前用户、候选时间及数据版本，2 分钟有效。资料改变或到期返回 `PreviewExpired`，需重新预览。


### 时间与结果语义

- 创建请求的 `timing` 及独立时间 PATCH 支持 `autoOpenAt`、`scoringEndsAt`、`submissionDeadlineAt`。时间采用包含时区偏移的绝对时间；省略保留，显式 `null` 清除。
- 配置的时间必须满足开放 ≤ 停止计分 ≤ 提交截止；开放边界包含，提交及计分结束边界不包含。完整 AWD／AWDP 轮次的结束时间可以等于停止计分时间。
- 列表、详情的 `timing` 返回原始时间、自动开放状态、回算是否仍在执行；选手列表及详情另返回 `serverTime` 和 `phase`（`NotOpened`／`Scoring`／`JudgementOnly`／`SubmissionClosed`）。
- 正确而不计分返回 `RightButDue`。`timeEligibility=Valid` 时算完成及闯关，正式解题人数和血榜不受益；`NotOpened` 或 `SubmissionClosed` 表示历史记录按最新时间无效，不计分、不算完成、不占有效次数。错误记录仍保留 `Wrong`。
- 首次受理、迟到评测与历史回算都比较原 `OccurredAt` 和最新配置。回算不运行 Checker，不新增尝试，也不冻结旧时间规则。队伍提示费用和人工调分不受计分结束时间影响。
- 开放任务在暂停时挂起，恢复补执行；重启后从关系数据重建。LiveSolo 不使用这些字段控制 Round。

## AWD 判定、规则与公开观战

```text
GET /api/internal/v1/awd/check-task
GET /api/v1/admin/competitions/{competitionId}/awd/checks
GET /api/v1/admin/competitions/{competitionId}/awd/checks/{gameplayFactId}
GET /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}/awd/scoring-rules
GET /api/v1/competitions/{competitionId}/awd-spectator
GET /api/v1/competitions/{competitionId}/challenges/{competitionChallengeId}/awd/rules
GET /api/v1/competitions/{competitionId}/koh-spectator
POST /api/v1/admin/competitions/{competitionId}/awd/checks/{gameplayFactId}/adjudication
POST /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}/awd/scoring
POST /api/v1/admin/competitions/{competitionId}/challenges/{competitionChallengeId}/awd/scoring-preview
```

## LiveSolo 当前工作区与题库扩展

```text
DELETE /api/v1/admin/challenges/{challengeId}/attachments/{attachmentId}/permanent
GET /api/v1/admin/competitions/{competitionId}/deliveries
GET /api/v1/competitions/{competitionId}/live-solo/direction-presets
POST /api/v1/competitions/{competitionId}/live-solo/direction-presets
POST /api/v1/competitions/{competitionId}/live-solo/direction-presets/batch
DELETE /api/v1/competitions/{competitionId}/live-solo/direction-presets/{presetId}
DELETE /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/direction-pool
PUT /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/direction-pool
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/direction-pool/draw
PUT /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/question-visibility
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/rescue-requests
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rescue-requests/{requestId}/decision
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/fix-target
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/fix-target
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/questions/{questionId}/fix-targets/{runtimeInstanceId}/fixes
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/question-groups
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/review/questions
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/review/questions/{questionId}
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/review/questions/{questionId}/attachments/{attachmentId}
GET /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/workspace
GET /api/v1/competitions/{competitionId}/live-solo/question-pool
PATCH /api/v1/competitions/{competitionId}/live-solo/question-pool/{competitionChallengeId}
POST /api/v1/admin/challenges/copies
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/review/questions/{questionId}/attachments/{attachmentId}/browser-download
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/preparation
POST /api/v1/competitions/{competitionId}/live-solo/matches/{matchId}/rounds/{roundId}/selection
POST /api/v1/competitions/{competitionId}/live-solo/question-pool
POST /api/v1/competitions/{competitionId}/live-solo/question-pool/deploy
POST /api/v1/competitions/{competitionId}/live-solo/question-pool/{competitionChallengeId}/attachments
POST /api/v1/competitions/{competitionId}/live-solo/question-pool/{competitionChallengeId}/save-to-bank
```

## 题库能力测试

```http
POST /api/v1/admin/challenges/{challengeId}/break-tests
POST /api/v1/admin/challenges/{challengeId}/fix-tests
POST /api/v1/admin/challenges/{challengeId}/check-tests
POST /api/v1/admin/challenges/{challengeId}/control-tests
POST /api/v1/admin/challenges/{challengeId}/questionnaire-tests
POST /api/v1/admin/challenges/{challengeId}/fix-and-check-tests
GET /api/v1/admin/challenges/{challengeId}/capability-tests/{executionId}
```

测试只使用已保存的题目配置，并检查题库目录和管理权限。Break、Questionnaire 同步返回客观结果。Fix、Check、FixAndCheck、Control 返回 202、executionId、runtimeInstanceId 和 statusUrl；状态查询返回当前阶段、失败阶段及允许公开的证据。客户端不能指定 Flag 候选集合、目标地址、Runner、提供方或检查要求。

Fix 与 FixAndCheck 每次使用独立干净环境，资源停止与容量释放确认后结束。Check 使用指定的当前交互测试环境；独立验证不替换交互环境。上传使用 multipart file 与 requestId，同一请求重放返回相同受理结果，内容冲突返回 RequestConflict。模板测试不写入 GameplayFact，不计分，也不产生比赛通知。

Checker 回调使用 capabilities/check-results，Control 容器使用 capabilities/control-results。签名绑定执行作用范围、执行标识、Runtime UUID、Runner 和期限。Check 的必要证据由调用场景确定，题目模板不保存验证清单。Control 回传 executionState、result、controllerIdentifier、executionFailure 和 observedAt；Controlled 必须提供控制标识，Uncontrolled 不携带标识，Indeterminate 必须提供平台故障原因。

## Competition workspace reads

比赛详情的 `features` 包含比赛级 `progressionEnabled` 和 `progressionMapVisible`。列表不逐项读取这些配置。入口还须结合当前身份及队伍资格判断，隐藏选手地图时不显示闯关入口。

`GET /api/v1/competitions/{competitionId}/teams/me/standing` 是当前用户本队的私有只读概况，返回排名、总分、题解权益及投影版本与时间，不返回其他队伍或得分明细。沿用排行榜的封榜、黑榜、发布题目及赛道过滤；未知值为 null，不伪造零分。投影准备中返回 202、Retry-After 及指向该资源的 statusUrl；未具备有效本队资格返回 404。响应禁止共享缓存。

管理工作区在内存中共享完整管理比赛响应及在途读取，身份或比赛变化时隔离。事件、保存和重连刷新；暂时失败保留快照并禁用写入，401/403/404 清除访问状态。
