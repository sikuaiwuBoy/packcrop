# Asset #2 Empirical Market Scorecard (`$0.00` Launch Research)

> **纪律原则**：绝不拍脑袋开新坑。本文件记录 2026-12-27 针对 **4 个 `$0` 上架候选方向** 的真实市场数据交叉验证结果（装机量、竞品定价、差评痛点、平台合规红线、抗 AI 壁垒与 Creem 收款匹配度）。**在用户通过 `.edu.cn` 领取 GitHub Student Pack 免费域名并确认方向前，绝不编写任何 Asset #2 代码。**

---

## 一、4 大候选方向实测对比矩阵

| 维度 | ① WooCommerce 轻量商品 Feed 插件（Google/Meta XML） | ② WooCommerce 4×6 热敏装箱单/拣货单插件 | ③ Edge/Firefox 离线银行流水/发票 PDF → CSV 转换器 | ④ Edge/Firefox 电商商品图白底/WebP转JPG 批量插件 |
| :--- | :--- | :--- | :--- | :--- |
| **自带搜索流量池** | WordPress.org（高意图电商商家） | WordPress.org（高意图发货仓库） | Edge + Firefox 扩展商店 | Edge + Firefox 扩展商店 |
| **头部竞品真实装机量** | **CTX Feed: 90,000+**；**Product Feed PRO (AdTribes): 80,000+** | **WP Overnight: 300,000+**（4.9–5.0★ / 1,800+ 评）；**WebToffee: 50,000+** | 独立 SaaS 为主（Docparser / BankStatementConverter），商店竞品较散 | 大量免费开源 MIT 扩展（Save Image as Type、Batch Image Processor 等） |
| **竞品商业定价** | CTX Feed Pro **`$107–$119/yr`**；AdTribes Elite **`$80–$120+/yr`** | WP Overnight Pro **`€69/yr`**（Plus **`€99/yr`**）；WebToffee Pro **`$69–$199/yr`** | Docparser **`$39–$159/mo`**；专用 SaaS **`$30–$100+/mo`** 或 `$9/200页` | **~90% 完全免费 / 开源** |
| **已验证的 1–3★ 核心差评痛点** | 大目录（1万+ SKU）触发 **504 超时/内存爆掉**；界面臃肿、**激进弹窗催升级**；变体商品价格 schema 导致 **GMC 拒审** | WebToffee **插件碎片化加购**、样式调整死板、年费续费疲劳；但 **WP Overnight 免费版口碑极强** | 多栏/换行流水**解析错位需大量手改**；按页扣费浪费空白/披露页；用户**担心上传隐私财务文件** | 有少量“透明背景变黑”和“WebP有损转JPG画质下降”，但免费工具足够解决 |
| **抗 AI 替代护城河** | **强**（必须挂在 WordPress 定时任务里直连 Woo 数据库出公网 XML URL，ChatGPT 替代不了） | **强**（直连 WooCommerce 后台订单流一键打印） | 中（高精度需适配各家银行版式，易被多模态 AI 视觉直接识别替代） | 极弱（本地免费开源工具极多，无付费护城河） |
| **技术维护 / 退款风险** | **低–中**（输出标准 XML/CSV + 分批游标防超时，协议稳定） | 中（需兼容各地税号/电子发票/多币种边角需求） | **高**（全球数百家银行账单版式各异，规则解析极易出错 → 高差评与退款风险） | 低，但无付费空间 |
| **Creem 一次性买断匹配度** | **极高**：免费核心版上 WP.org，独立 **Pro 扩展 ZIP 在 Creem 卖 `$29` 终身买断**（正面打爆 `$107–$119/yr` 年费 + 轻量化无弹窗） | **中高**：可复刻 PackCrop 品牌信任，作为 `PackCrop for WooCommerce` 矩阵扩展卖 `$19–$29` 一次性 ZIP | 中低（支持压力大、易误识别） | **极低（拒绝）** |
| **平台合规红线校验** | ⚠️ **WP.org Guideline 5 禁止插件内写死 License Key 锁功能（Trialware）** → 必须拆为「纯免费核心插件」+「Creem 独立下载的 Pro 扩展 ZIP」，**完全合规** | 同左，必须拆分为免费核心 + 独立 Pro Add-on ZIP | 需声明 100% 本地解析、无远端上传 | 免费内卷红海 |

---

## 二、综合排名与实证结论

### 🥇 #1 首选推荐：WooCommerce 零臃肿 Google Merchant / Meta XML 商品 Feed 插件
- **核心依据**：
  1. **需求极大且年费极贵**：两大头部合计 **170,000+ 活跃商家装机**，Pro 年费普遍 **`$80–$120/年`**，中小独立站对**一次性 `$29` 买断 + 无弹窗 + 防超时游标分批**有极强替代动机；
  2. **痛点非常集中且可工程化验证**：504 超时 / 内存溢出 / 变体价格 Schema 与 GTIN 报错 / UI 臃肿，这些都是靠**干净 PHP 游标流式写盘 + GMC 预检校验器**就能真实解决的工程痛点；
  3. **强抗 AI + 高复利**：Feed URL 必须 24 小时挂在商家站上被 Google/Meta 抓取，AI 对话框无法替代；
  4. **零广告费获客**：WordPress.org 官方插件目录自带极高意图的商业搜索流量，配合 `.edu.cn` 免费学生域名做官方落地页与 Creem 独立 `$29` Pro Add-on 结算，**现金成本 `$0.00`**。
- **合规架构（提前避坑 Guideline 5）**：
  - WordPress.org 免费版：完整可用的基础 XML/CSV Feed（Google Merchant / Meta 基础字段、流式分批生成防超时、零弹窗骚扰）；
  - Creem 独立 `$29` Pro Add-on ZIP（不含锁码在免费版里）：定时自动同步增强、高级属性映射/自定义条件规则、变体 GTIN/MPN 批量体检与一键修复、FTP/SFTP 推送。

### 🥈 #2 备选（与 PackCrop 强协同）：`PackCrop Thermal Slips for WooCommerce`
- **为什么排第 2 而非第 1**：WP Overnight 免费版已占 **300,000+ 装机且 5.0★ 口碑极硬**，纯基础装箱单正面抢市场阻力大；但它**可作为 PackCrop 的免费导流钩子**（专门打“纯 CSS 矢量条码 4×6 热敏拣货单 + 按 SKU 汇总 + 不依赖卡顿的 DomPDF”，并在文档中自然引流至 `packcrop.com` 与 `$15` Batch Pro）。

### ❌ 明确淘汰（不做！）
- **③ 离线银行流水 PDF → CSV 转换扩展**：银行账单跨国版式碎片化极严重，纯坐标/正则解析误识别率高、售后退款风险极大；且用户多转向多模态 AI 或专用 OCR SaaS。**淘汰。**
- **④ 电商商品图白底/WebP 转 JPG 扩展**：实测插件商店 ~90% 免费开源（甚至 MIT），付费意愿接近 0。**淘汰。**

---

## 三、启动门控与当前进度（2026-12-27 已构建完毕待上线）
- **状态**：✅ 用户已授权推进，**`FeedLite for WooCommerce v1.0.0` 已于本地以 `$0.00` 构建并通过真机 PHP 8.3.37 全链路测试**（均已写入 `.gitignore`，绝不污染 `packcrop` 仓库或泄露付费 Pro ZIP）：
  - **免费核心版（WordPress.org 合规，零锁码/零试玩）**：`feedlite-for-woocommerce/feedlite-for-woocommerce-v1.0.0.zip`（`18,721 bytes`，8 文件）
  - **独立 `$29` Pro 扩展包（Creem 私有交付）**：`feedlite-pro-bundle/feedlite-pro-for-woocommerce-v1.0.0.zip`（`8,083 bytes`，5 文件）+ `feedlite-pro-bundle/cover-feedlite-pro.png`
  - **实测结果**：10/10 PHP 文件零语法错误；**2,500 商品**（含 1,000 个变体）流式导出峰值内存仅 **`4 MB`**；Python `ElementTree` 解析 `google-merchant.xml`（2,500 项）与 `bing-merchant.xml`（1,729 项）均为 **0 XML 错误**；`meta-catalog.csv` 2,500 行完整；JSON-LD 变体价格同步（`$29.00 InStock` / `$49.00 OutOfStock`）与异常邮件告警均通过断言；WP.org PCP 安全/Guideline 5 静态审计 **0 违规**。
- **上线前置**：
  - [ ] GitHub Student Pack 过审 → 领取 2 个免费独立域名（Namecheap `.me` / Name.com `.app`）；
  - [ ] 部署 FeedLite 免费落地页（Cloudflare Pages `$0`）→ 在 Creem 新增独立 FeedLite 店铺（遵循 Creem “一网站一店铺”规则，`$29` 一次性下载）→ 提交 `feedlite-for-woocommerce-v1.0.0.zip` 至 WordPress.org 官方插件库。
