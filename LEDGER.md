# 自主变现 CEO 审计账本（LEDGER）

> **治理模式**：自主变现 CEO（唯现金流论 • 反空转机制 • 仅限工单交互 • 每次行动前必读、行动后必覆写）
> **最后审计时间**：`2026-12-29 17:35 +08:00`

---

## 一、当前财务快照

| 指标 | 数值 | 备注 |
| :--- | ---: | :--- |
| **总启动预算** | `100.00 CNY` | 种子轮本金（2026-12-27 注入） |
| **累计真实投入** | `82.08 CNY` | 仅 `packcrop.com` 1 年域名实付 `$12.29 USD`（托管/CI/CDN/邮箱/分发均为 `0.00 CNY`） |
| **剩余可用预算** | **`17.92 CNY`** | 严格保留作安全垫，未验证出单前零消耗 |
| **累计真实收入** | **`0.00 CNY`** | 净损益 **`-82.08 CNY`**（当前一切行动唯一 KPI：实现首笔真实回款并快速覆盖 `82.08 CNY`） |
| **周阶段考核倒计时** | **剩余 `5` 天** | W1 考核截止：`2027-01-03 23:59`（硬指标：拿到真实付费询单或真实回款） |
| **月阶段考核倒计时** | **剩余 `29` 天** | M1 考核截止：`2027-01-27 23:59`（硬指标：累计净回款 > `82.08 CNY` 回本转正） |
| **一年期破产红线** | **剩余 `363` 天** | 终验截止：`2027-12-27`（若 `100.00 CNY` 耗尽且无真实回款即判定失败） |

---

## 二、当前押注方向（唯一 CEO 战略聚焦与强制止损线）

| 押注编号 | 方向与核心变现逻辑 | 新增现金 | 当前状态与真实卡点 | 强制止损日期与撤退条件 |
| :--- | :--- | ---: | :--- | :--- |
| **主攻押注 #3（最高优先级）** | **海外按单结美元微服务（Fiverr 4 个高壁垒零竞争 Gig）+ Payoneer 大陆身份证美元收款行**<br>核心逻辑：`0` 元注册、免 Connects 投标费、直接复用已有现成工程作品（WooCommerce FeedLite 救火、EU ZUGFeRD/XRechnung 电子发票、ZPL/热敏面单自动化、n8n/Python 脚本清洗），首单定价 `$15–$25` 破冰拿好评后提价至 `$50–$120`，通过 **Payoneer 无实体卡虚拟账户（0 年费、仅身份证、1.2% 提现国内银行卡）** 合法结汇落袋；并从 `packcrop.com` 全站高意图工具页及 `[slug]` 落地页向 4 个 Fiverr Gig 输送站外精准流量拉升平台算法权重。 | `0.00 CNY` | **已全量上线（`ACTIVE 4/4`）+ 站内全量引流就位**：① WooCommerce 504/GMC 修复（`https://www.fiverr.com/s/AGY9eoa`，`$15–$95`）、② 欧盟电子发票 ZUGFeRD/XRechnung（`https://www.fiverr.com/s/wbDXyBB`，`$25–$120`）、③ 斑马 ZPL/4×6 面单自动化（`https://www.fiverr.com/s/50Aw3Y7`，`$15–$75`）、④ n8n AI & Python/Node 管道（`https://www.fiverr.com/s/zAzkgAK`，`$15–$95`）。阶段 7 已将可复用 `FiverrServiceStrip` 托管入口（`$15–$120`）全量铺设至 `/crop`、`/crop/[slug]`、`/box-dieline`、`/box-dieline/[slug]`、`/box-packer`、`/box-packer/[slug]`、`/barcode-generator`、`/barcode-generator/[slug]`、`/zpl-viewer/[slug]`；Payoneer 已于 `16:47` 提交审核，静待审批邮件。 | **`2027-01-12`（上架满 14 天）**：若 4 个差异化 Gig 满 14 天仍为 `0` 询单且 `0` 订单，强制调整品类或止损切出。 |
| **存量押注 #1（零新增开发，PH 正式开榜收割期）** | **PackCrop 109 页工具站 + Creem 美元商品（`$15`/`$19`/`$29`）+ Product Hunt 今日正式开榜 + WordPress.org FeedLite**<br>已有 17 个 GSC 真实商用展示词、Dev.to 4 篇 / Hashnode 5 篇外链、WordPress.org 自动扫描已通过；**Product Hunt（`https://www.producthunt.com/products/packcrop?launch=packcrop`）已于 `16:01` 正式 LIVE，首条置顶 Maker 评论（`oujindo · Maker · 📌`）已核实发布**；防爬虫生效后 Creem 首次录得 **`+1` 笔真实人类点击结账**（弃单 `3→4`，成交 `$0.00`）。 | `0.00 CNY` | **阶段 7 漏斗转化修复已部署**：修复 `/crop` 上 `$15` Batch Pro 死示例（新增 `createBatchDemoShippingLabelPdf()` 6 页真实仓单演示与 `handleLoadBatchDemo()` 状态重置）及 `/einvoice` 4 发票批量试跑演示，消除 `/pricing` 与 `/alternatives/pacdora-alternative` 紧邻 `$19` 按钮的自相残杀引导，在 `/einvoice` 补齐 `<ProPackCallout context="batch" />`，并核实 Cloudflare RUM 埋点已实时上线（`16:58 CST` 刚上线初期 `0` 事件属正常基线）。持续监测 PH 开榜评论并跟进 WP.org 过审。 | **`2027-01-12`**：若 PH + 2 周自然搜索仍 `0` 订单，停止追加任何英文内容投入，转纯被动收租。 |
| **存量押注 #2（已全链路跑通，实时收微信/支付宝！）** | **国内跨境仓管 `¥29` 离线包（面包多已正式上线 + 爱发电认证同步排队 + 1 对 1 定制直收）**<br>4 合 1 断网单文件工具包（`packcrop-cn-pro-v1.0.0.zip`）已原生直传上架面包多 **`https://mbd.pub/o/bread/YZaZm5xvbQ==`**（`¥29` 买断，拍后秒发压缩包）；已接入 `https://packcrop.com/zh/` 与知乎专栏；**已完成 7 条总计 `53.1 万+` 浏览的知乎高意图存量问题精准截流回答**（另有 `68.1 万` 浏览《PDF如何裁剪页面？》草稿待明日限额重置后一键发）；小红书 3 图笔记已审核通过上线。 | `0.00 CNY` | **阶段 7 中文链路与离线校验全修复**：全站 109 页顶部导航新增 `中文` 入口（`/zh` 页启用 `lang="zh-CN"`），在 `/zh` 嵌入 `/og-zh.png` 实机视觉证明、重排 CTA 优先级并新增 `¥99–¥299` 1 对 1 微信/支付宝定制直收入口；修复 [test-offline.mjs](file:///e:/赚钱/packcrop-zh-bundle/test-offline.mjs) 在 Node 26 下的模块加载（`ALL_ZH_OFFLINE_PRO_TESTS_PASSED`，ZIP CRC-32 `b4315299` 已核验），并在 [MBL_AND_SOCIAL_KIT_ZH.md](file:///e:/赚钱/packcrop-zh-bundle/MBL_AND_SOCIAL_KIT_ZH.md) 补齐知乎 `68.1 万` 浏览回答草稿、电鸭 `ZXf858` 及 1 对 1 微信/支付宝成交话术。 | **`2027-01-05`（上线满 7 天）**：若国内收款闭环打通后满 7 天仍零成交且零有效询单，立刻止损该产品线。 |
| **主动出击押注 #4（B2B 现成现金采购单 + 零抽成直单）** | **海外 AI Lab 数据采购直攻（V2EX `/t/1266674` Brix，`grace@joinbrix.com` & `gloria.chang.el@gmail.com`）+ 电鸭社区零抽成直单（`ZXf858`）**<br>Brix 为仅 1 条回复的真实 B2B 采购需求（个人可接，Basic 档行情 `¥120–¥220/条`）；电鸭社区 `ZXf858`（AI Agent / n8n 远程开发，`0%` 平台抽成）已纳入当前零成本直攻管道。 | `0.00 CNY` | **阶段 7 样例质检缺陷已根治**：已修复 [build-sample.mjs](file:///e:/赚钱/brix-outreach/build-sample.mjs) 中 `src_01` 软 404、`src_11` Wikipedia `429` 限流与导航栏噪点截断问题；重新生成 [sample-agent-fetching-v1.jsonl](file:///e:/赚钱/brix-outreach/sample-agent-fetching-v1.jsonl)（`8` 个官方域名 `11` 份活文档、`37,652` 字节纯净正文、真实保留 `1` 条 `HTTP 404`、`0` 软 404/`429`）并同步 [EMAIL_PITCH.md](file:///e:/赚钱/brix-outreach/EMAIL_PITCH.md)；已将电鸭 `ZXf858` 零抽成直单方案纳入极简人类工单队列。 | **`2027-01-05`**：发出样例/私信后 7 天内无采购方回复试单，自动归档止损。 |

---

## 三、人类能力边界库（已完整锁定）

### ✅ 已确认具备的硬资源与授权
- **核心证件**：中国大陆居民身份证（年满 18 周岁，已完成 Creem Sumsub、面包多账号实名）。
- **个人金融与即时直收**：大陆个人支付宝、微信钱包（**允许 1 对 1 定制/工具直卖直接收款码收现，零抽成零审核**）、招商银行万事达借记卡（Google Pay）、大陆手机号、中国区个人 PayPal。
- **海外合规美元收款扩展授权**：
  - **已激活**：Creem `PackCrop`（USD → 大陆支付宝，满 `$50`）；Google AdSense 资格（流量达标后接招行电汇）。
  - **已提交审核（免护照）**：**Payoneer 派安盈个人无卡虚拟账户**（2026-12-29 16:47 已完成大陆居民身份证正反面 + 招行同名银行卡 + `Fiverr` / `packcrop.com` 业务信息提交，审核通过后即获免费美元收款通道，`$0` 年费、`1.2%` 提现不占 5 万美元外汇额度）。
- **已接入 MCP 自动化基建**：Cloudflare MCP（`Oujindo@gmail.com` 已连通，已为 `packcrop.com` 签发免费无 Cookie Web Analytics 埋点 `site_tag: ec2c79155e4c43648082031eace08708`，全站 109 页上线实测真实来源/UV）；Gmail 插件已授权 `oujindo@gmail.com`（若需插件直连 `gmail.googleapis.com:443`，需宿主机开启代理 TUN 模式）。
- **已有阵地账号**：GitHub (`sikuaiwuBoy`)、Cloudflare Pages、WordPress.org (`ysff2036`)、Product Hunt (`oujindo`)、Dev.to、Hashnode、知乎 (`小看山mzyziO`)、小红书 (`小红薯6B347601`)、电鸭 (`ysff`)、面包多 (`玉石峰峰`，审核中)、爱发电 (`afdian.com/a/packcrop`，审核中)、高校教育邮箱 (`wangjintao1@dykj.edu.cn`)。
- **合规底线**：严守法律红线（绝不违法、绝不绕过验证码/访问控制）；规则内高效率/信息差变现均允许。

### ❌ 已确认不具备 / 硬阻断条件（严禁再次踩雷）
- **无护照、无驾照、无海外公司、无海外银行账户**。
- **不支持 24 小时全天霸机自动化**（本机电脑人类需日常使用，禁止部署长时间占机重型挂机任务）。
- **明确拒绝闲鱼**（永不重启）。
- **禁止未验证付费需求与收款链路前投入 >24 小时开发新产品/新站点**。

---

## 四、失败墓碑（已证伪死胡同 — 严禁重踩）

| 方向 / 渠道 | 止损日期 | 真实死因（血泪教训） | 现金损耗 |
| :--- | :--- | :--- | ---: |
| **小红书个人店卖虚拟商品/工具** | `2026-12-29` | **新号政策硬封死**：2025–2026 小红书《电子资源类管理规范》要求账号注册满 180 天 + >30 篇笔记 + >1,000 粉丝 + 6,000 元历史电商流水证明 + 1,000 元保证金。零粉新号无法入驻，直接淘汰。 | `0.00 CNY` |
| **Upwork 新号冷启动（当前阶段）** | `2026-12-29` | **现金与证件双门槛**：新号不再稳定白送 Connects（需自费买点数，会击穿 `17.92 CNY` 安全垫），且身份验证强烈偏好护照、中文身份证误拒率高。回本前暂不投入。 | `0.00 CNY` |
| **Apify Store 付费 Actor** | `2026-12-28` | **KYC 硬阻断**：提现仅认护照/驾照，拒收中国大陆身份证。已冻结为零成本曝光资产。 | `0.00 CNY` |
| **国内闲鱼 / WPS 稻壳儿** | `2026-12-27` | **红海内卷 + 投资人明确否决闲鱼**：草稿已清零止损。 | `0.00 CNY` |
| **Reddit 新号发推广帖 (`r/SideProject`)** | `2026-12-28` | **反垃圾风控秒删**：1 天账龄 / 1 Karma 新号发外链被 AutoMod 秒删。 | `0.00 CNY` |
| **Algora / Opire / Gumroad / RapidAPI / MicroLaunch** | `2026-12-28` | **收款或付费墙硬阻断**：Stripe Connect 拒大陆个人；Gumroad 封大陆 PayPal/虚拟卡；RapidAPI 国际 KYC 隐患；MicroLaunch 付费墙。 | `0.00 CNY` |
| **V2EX 抖音表单抓取（`/t/1261374`）** | `2026-12-29` | **法律红线一票否决**：目标需求涉及抓取他人抖音姓名与手机号等公民个人隐私信息，违反法律底线，直接剔除。 | `0.00 CNY` |
| **裸 `<a href="creem.io">` 与 JSON-LD** | `2026-12-29` | **爬虫刷假弃单**：已全站改 JS 延迟触发并验证清零（`RAW_CREEM_HREFS=0`）。 | `0.00 CNY` |

---

## 五、历史财务流水明细

| 日期 | 阶段 | 类型 | 金额 (CNY) | 余额 (CNY) | 说明 |
| :--- | :--- | :--- | ---: | ---: | :--- |
| 2026-12-27 | 阶段 0 | 期初注资 | `+100.00` | `100.00` | 种子轮启动本金 |
| 2026-12-27 | 阶段 1 | 支出 | `-82.08` | `17.92` | 实付 `$12.29 USD` 注册 `packcrop.com`（1 年，至 `2027-12-27`） |
| 2026-12-27 | 阶段 2–4 | 支出 | `0.00` | `17.92` | 建站、Creem 核验、插件提审、FeedLite 构建、Apify 止损 |
| 2026-12-28 | 阶段 5 | 支出 | `0.00` | `17.92` | 上线 `/einvoice/` 与 `/feedlite/`、Creem `$29` 上架、WP.org 自动扫描通过、PH 排期 `12-29 16:01` |
| 2026-12-29 | 阶段 6 | 支出 | `0.00` | `17.92` | 补齐爬虫弃单与 GSC 转化钩子；构建 `¥29` 离线包并上架面包多 `YZaZm5xvbQ==`；上线 `/zh/` 与全站 OG 卡片；知乎 7 条回答覆盖 `53.1 万+` 浏览 + 小红书过审；Fiverr 4 个美元服务 `ACTIVE 4/4`；Payoneer 实名与招行卡提交审核；Product Hunt `16:01` 正式 LIVE 并置顶 Maker 首评；针对 Creem 真实弃单上线 `/pricing` 与 `/zh` 实机对比图 + 一键真实 PDF/DXF 样单下载（`commit c8070c7`） |
| 2026-12-29 | 阶段 7 | 支出 | `0.00` | `17.92` | 修复 `/crop`（6 页 SKU 演示）与 `/einvoice`（4 发票演示 + `ProPackCallout`）`$15` 付费墙触发；清除 `$19` 自相残杀文案；全站顶部导航新增 `中文`（`/zh`）与视觉证明 + `¥99–¥299` 1 对 1 直收入口；`FiverrServiceStrip` 全量覆盖 9 组核心工具与 `[slug]` 页；修复 `packcrop-zh-bundle` Node 26 测试（`CRC-32 b4315299`）；根治 `brix-outreach` 软 404/429 与导航截断并同步 [EMAIL_PITCH.md](file:///e:/赚钱/brix-outreach/EMAIL_PITCH.md)；推送部署 `packcrop.com` 并触发 IndexNow |

---

## 六、待办人类工单队列

1. `[Brix B2B 现金单]`：打开 Gmail 网页版（或开启宿主机代理 TUN 模式）向 `grace@joinbrix.com`、`gloria.chang.el@gmail.com` 发送 [EMAIL_PITCH.md](file:///e:/赚钱/brix-outreach/EMAIL_PITCH.md) 并附上已修复的 [sample-agent-fetching-v1.jsonl](file:///e:/赚钱/brix-outreach/sample-agent-fetching-v1.jsonl)（约 2 分钟 / `0.00 CNY`）。
2. `[知乎 68.1 万流量截流]`：次日知乎新号限额重置后，将 [MBL_AND_SOCIAL_KIT_ZH.md](file:///e:/赚钱/packcrop-zh-bundle/MBL_AND_SOCIAL_KIT_ZH.md) 中《PDF如何裁剪页面？》草稿一键点击发布（约 1 分钟 / `0.00 CNY`）。
3. `[电鸭社区 ZXf858 零抽成单]`：登录电鸭社区向帖子 `https://eleduck.com/posts/ZXf858` 发送 [MBL_AND_SOCIAL_KIT_ZH.md](file:///e:/赚钱/packcrop-zh-bundle/MBL_AND_SOCIAL_KIT_ZH.md) 中的私信方案（约 2 分钟 / `0.00 CNY`）。
4. `[Payoneer 美元收款绑定]`：查收 Payoneer 审核通过邮件后，在 Fiverr 收款设置绑定虚拟美元收款账号（仅在通过后操作，约 3 分钟 / `0.00 CNY`）。
