# PackCrop 战略备忘录（STRATEGY）

## 〇、永久前置铁律：基础盈利证件与收款门槛（Hard Gate #0）

> 任何新方向立项前必须先核验「**仅凭中国大陆居民身份证（无护照、无海外公司、无海外银行账户）能否 100% 合法完成 KYC 并提现落袋**」。不满足者直接绕开，绝不先写代码后踩雷。

- **已实测通过并可用的合规收款底座**：
  1. **Creem（`PackCrop` 商店）**：Sumsub 中国大陆居民身份证实名已通过，大陆支付宝结算通道已激活（Live 模式，全球信用卡 / Apple Pay / Google Pay 收 USD，满 `` `$50` `` 提现）。
  2. **Google AdSense**：官方明确支持中国大陆居民身份证正反面实拍 + 邮寄 PIN + 大陆银行美元电汇（满 `` `$100` `` 提现，等自然流量起量后接入）。
- **已止损 / 冻结渠道**：
  - **Apify Store**：提现 KYC 仅接受护照或驾照，不支持中国大陆居民身份证（用户无护照）。**停止追加任何开发与投入**；已上架的两个 Actor 零成本保留作为公开技术外链/曝光入口。
  - **RapidAPI Hub**：仅走 PayPal 结算且触发风控可能要求国际证件，暂不作为主力投入。
- **当前三大大陆身份证可落袋变现支柱（`0.00 CNY` 新增现金支出）**：
  1. **PackCrop 8 大纯浏览器本地工具**（含新增欧盟电子发票校验器 `/einvoice`）+ **`$15` Batch Pro 终身许可证**（`prod_3WkdFfsJGDSqAvJFFVPof2`，一码解锁面单 SKU 批处理 + 电子发票批量校验/会计 CSV 导出）。
  2. **`$19` Commercial Box Dieline Pack**（`prod_2l0ecWGrrESgB3YPCSktYq`，32 套 1:1 mm 商业包装刀版 ZIP）。
  3. **FeedLite for WooCommerce**（WordPress.org 免费核心插件，官方主页 `https://packcrop.com/feedlite/`，0 KYC / `$0` 上架）+ **`$29` FeedLite Pro 伴生付费扩展**（直接走已过审的 Creem `PackCrop` 商店支付宝收款）。

---

## 一、核心决策：为什么选 PackCrop？

经过多轮对 Apify Store、Chrome Web Store、Shopify App Store、技术类 Web 工具以及中国大陆个人收款规则的交叉侦察，**PackCrop（100% 浏览器本地运行的电商热敏面单、FBA 不干胶排版与 3D 装箱抛重工作台）** 是当前约束条件（`100 元本金` + `高自动化` + `中国大陆个人合规收款` + `抗 AI 替代`）下的最优解：

| 对比维度 | Apify / 泛 AI 工具 | PackCrop（物理世界电商物流本地工具） |
| :--- | :--- | :--- |
| **护城河 / 抗 AI 性** | 极弱（LLM 对话框 10 秒可替代，商店超 10 万竞品） | **强**：ChatGPT 无法离线裁切 100 页含客户隐私地址的 PDF 面单，无法交互勾选半张用过的贴纸格，也无法实时 3D 预览托盘装箱 |
| **广告拦截率 (AdBlock)** | 程序员群体极高（广告 RPM 趋近于 0） | **极低**：中小电商卖家、仓库打包员、手工店主几乎不装广告拦截器，AdSense RPM 处于高价值区间 |
| **隐私刚需** | 弱 | **强**：买家姓名、电话、住址属于敏感隐私，卖家天然偏好「Zero Upload • 100% 本地运算 • 断网可用」 |
| **变现合规与顺滑度** | PayPal 提现坑多（`$35`/笔）或 Stripe 不可用 | **Day 1 联盟链接 + Google AdSense 直汇招商银行（`CMBCCNBS`，0 入账费）** |
| **固定运维成本** | 需付算力/月费 | **Cloudflare Pages 静态托管永久 `$0`/月**，仅域名约 `72–79 CNY`/年 |

---

## 二、七大核心工具矩阵（104 页全本地静态站 + 10 篇实战指南）

1. **热敏面单智能裁切与合并器（`/crop` 及 47 个 `/crop/[slug]` 专属预设页）**
   - 底层：`pdf-lib` `embedPage` 矢量裁切 + 全新 `MediaBox` 生成（绝非热敏驱动常忽略的 `setCropBox`）。
   - 支持自动 90° 旋转居中、多种热敏规格（`4×6"`、`4×6"` 横版、`2.25×1.25"`、`2×1"`、`A6`、保留原比例）、奇偶页过滤、多 PDF 一键合并。
   - **Batch Pro 仓储批处理（`$15` 终身买断，`prod_3WkdFfsJGDSqAvJFFVPof2`）**：自动跳过空白与纯发票页、提取 SKU/FNSKU/Qty/订单号、A–Z/Z–A 排序、底部预留安全区印制矢量拣货码、CSV 拣货单导出（前 3 张免费预览，基础裁切永久免费无限制）。
2. **半张不干胶省纸排版器（`/sticker-sheet` 及 8 个模板页）**
   - 支持 Avery 5160 30-up、Letter 4-up/2-up/40-up、A4 4-up/2-up/24-up/21-up。
   - 用户直接点选**第一页已用掉的贴纸格**跳过，溢出页自动从满格新纸开始排版，帮卖家省下大量贴纸耗材。
3. **Amazon FBA 30-up → 热敏单张拆分器（`/fba-splitter` 及 4 个模板页）**
   - 将 A4/Letter 多宫格 FNSKU PDF 逐格精准切成热敏单张页面，可指定有效标签数量跳过末尾空白格，保持条码 100% 矢量锐利。
4. **本地 ZPL II 查看器 & 4×6 矢量 PDF 转换器（`/zpl-viewer` 及 3 个场景页）**
   - 纯 TypeScript 解析 `^XA..^XZ` 多标签批处理、`^FO`/`^A0`/`^FR`/`^GB`/`^GC`/`^BC`/`^B3`/`^GFA`（含游程压缩），无需上传客户隐私地址到 Labelary 等远程 API。
5. **批量热敏条码 & FNSKU 生成器（`/barcode-generator` 及 3 个场景页）**
   - 完整 ISO/IEC 15417 Code 128B、Code 39、GS1 UPC-A/EAN-13（自动计算与校验位检查），支持 CSV 批量（最多 1,000 张）、热敏卷纸以及半张 Avery 5160 / A4 24-up 跳过已用格。
6. **3D 托盘/集装箱装箱优化 & 快递抛重比价器（`/box-packer` 及 10 个承运商/集装箱页）**
   - 一屏对比 **UPS / FedEx / USPS / DHL Express / Amazon FBA** 的实重、体积重与计费重（含 USPS `> 1728 in³` 阈值判断）。
7. **3D 包装刀版生成器（`/box-dieline` 及 4 个盒型页）**
   - 支持折盒、飞机盒 (0427)、平口箱 (0201)、天地盖，3D 折叠预览，免费导出 1:1 mm **SVG / PDF / AutoCAD R12 DXF**。

> **分发资产**：Firefox Add-ons (AMO) 与 Microsoft Edge Add-ons 扩展已免费提审（0 元）；开源外链仓库 `sikuaiwuBoy/thermal-label-toolkit`（MIT）直链核心工具；冷启动清单与 Creem 个人支付宝收款指南见 `GROWTH_KIT.md`。

---

## 三、程序化 SEO 与自动化扩量架构

- **单一配置源**：`src/data/presets.ts`（现已上线 **47 个**高搜索意图平台×快递预设页面，覆盖欧美、印度 Flipkart/Meesho/Myntra/Amazon.in 及东南亚 Shopee/Lazada 与跨境 Temu/SHEIN/AliExpress/Faire）。
- **每页必须包含真实交互价值**（拒绝低质水文）：
  - 预配置好的对应平台裁切框与目标纸张规格；
  - 对应平台/快递商的真实打印痛点与设置步骤；
  - 结构化 `FAQPage` + `SoftwareApplication` + `BreadcrumbList` JSON-LD；
  - 站内互链（相关平台预设 + 三大配套工具 + 权威参考指南）。
- **全自动运维飞轮**：后续只需向 `src/data/presets.ts` 增量追加长尾预设 → `git push` → Cloudflare Pages 自动构建全球发布 → `scripts/submit-indexnow.mjs` 自动推送收录。

---

## 四、变现层设计（Phase 0 安全占位，Stage 1 一行开启）

统一收口于 `src/data/monetization.ts`：
- **Day 1（无需等 AdSense 过审）**：在工具结果区附近提供克制、高相关度的实物与耗材推荐（热敏打印机、4×6 折叠标签纸、Avery 5160 标签、电子秤）。Phase 0 默认 `enabled: false`，不展示任何空占位或死链。
- **流量爬坡期**：填入 `adsensePublisherId` 即可在指定语义位置激活响应式广告位，收款直绑招商银行电汇。

---

## 五、阶段 1 一次性人工配置清单（用户仅需做这一次）

> 阶段 0 验收满意后才执行，预计耗时 30–45 分钟：

1. 在 **Spaceship** 或 **Cloudflare Registrar** 用招行万事达借记卡购买 1 个 `.com` 域名（约 `72–79 CNY`）。
2. 新建 GitHub 仓库并推送 `e:\赚钱`，在 **Cloudflare Pages** 绑定该仓库：
   - Root directory: `packcrop`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Environment variable: `SITE_URL=https://<你的域名>.com`
3. 绑定自定义域名到 Cloudflare Pages，完成 SSL 自动签发。
4. 登录 **Google Search Console** 和 **Bing Webmaster Tools**，提交 `https://<你的域名>.com/sitemap-index.xml`，并将生成的 IndexNow Key 配置给 `scripts/submit-indexnow.mjs`（当前公开 IndexNow 验证文件：`packcrop/public/e25db4410cbb3b72438054bcc2678828.txt`）。
5. （可选）注册打印机/耗材联盟获取推广链接，填入 `src/data/monetization.ts`；流量稳定后申请 Google AdSense（电汇填招商银行 `CMBCCNBS`）。
