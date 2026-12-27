# PackCrop 战略备忘录（STRATEGY）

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

## 二、四大核心工具矩阵

1. **热敏面单智能裁切与合并器（`/crop` 及 21 个 `/crop/[slug]` 专属预设页）**
   - 底层：`pdf-lib` `embedPage` 矢量裁切 + 全新 `MediaBox` 生成（绝非热敏驱动常忽略的 `setCropBox`）。
   - 支持自动 90° 旋转居中、多种热敏规格（`4×6"`、`4×6"` 横版、`2.25×1.25"`、`2×1"`、`A6`、保留原比例）、奇偶页过滤、多 PDF 一键合并。
2. **半张不干胶省纸排版器（`/sticker-sheet`）**
   - 支持 Avery 5160 30-up、Letter 4-up/2-up/40-up、A4 4-up/2-up/24-up/21-up。
   - 用户直接点选**第一页已用掉的贴纸格**跳过，溢出页自动从满格新纸开始排版，帮卖家省下大量贴纸耗材。
3. **Amazon FBA 30-up → 热敏单张拆分器（`/fba-splitter`）**
   - 将 A4/Letter 多宫格 FNSKU PDF 逐格精准切成热敏单张页面，可指定有效标签数量跳过末尾空白格，保持条码 100% 矢量锐利。
4. **3D 托盘/集装箱装箱优化 & 快递抛重比价器（`/box-packer`）**
   - 一屏对比 **UPS / FedEx / USPS / DHL Express / Amazon FBA** 的实重、体积重与计费重（含 USPS `> 1728 in³` 阈值判断）。
   - 内置交互式可拖拽旋转的 3D 等轴测装箱 Canvas（支持美标/欧标托盘、20GP/40GP/40HQ 集装箱及 FBA `25×25×25 in / 50 lb` 箱规上限），含逐层查看滑块与余料条带旋转补排算法。

---

## 三、程序化 SEO 与自动化扩量架构

- **单一配置源**：`src/data/presets.ts`（首期上线 **21 个**高搜索意图平台×快递预设页面）。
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
