# 财务账本（LEDGER）— PackCrop 项目

> **角色原则**：以 CFO 标准管理 **100.00 元人民币** 初始本金。先验证、后花钱；本金优先回补；永不盲目烧光备用金。

## 当前资金快照

| 项目 | 金额 (CNY) | 状态 |
| :--- | ---: | :--- |
| 初始本金 | `100.00` | 已确认到位（招商银行万事达借记卡 / Google Pay） |
| 累计支出 | `82.08` | 实付 `$12.29 USD` 注册 `packcrop.com`（Google Pay / 招行扣款已精确平账） |
| 累计收入 | `0.00` | 待收录起量后开启联盟与 AdSense 变现 |
| **当前可用余额** | **`17.92`** | **安全备用金完整保留** |

---

## 流水明细

| 日期 | 阶段 | 类型 | 金额 (CNY) | 余额 (CNY) | 说明 |
| :--- | :--- | :--- | ---: | ---: | :--- |
| 2026-12-27 | 阶段 0 | 期初注资 | `+100.00` | `100.00` | 项目启动本金（名义预算，未扣款） |
| 2026-12-27 | 阶段 0 | 支出 | `0.00` | `100.00` | 本地完成 PackCrop 全栈静态应用、单测与构建（Astro + Cloudflare Pages 免费方案） |
| 2026-12-27 | 阶段 1 | 支出 | `-82.08` | `17.92` | 实付 `$12.29 USD`（`82.08 CNY`）via Google Pay / 招行万事达借记卡 / Cloudflare Registrar 注册 `packcrop.com`（1 年，2027-12-27 到期） |
| 2026-12-27 | 阶段 2 | 支出 | `0.00` | `17.92` | 免费上架 Firefox AMO + Microsoft Edge Add-ons 扩展商店；扩建至 **7 大本地工具 / 10 篇实战指南 / 92 页静态站**（含 ZPL 查看器、批量条码/FNSKU、DXF 导出、`/pricing` 与 14 天退款政策）；开通 Cloudflare 免费邮箱 `support@packcrop.com`；创建 Creem `$19` 商品 `PackCrop Commercial Pro Pack`（`prod_2l0ecWGrrESgB3YPCSktYq`）并接入 `/pricing/`；发布 MIT 开源引流库 `sikuaiwuBoy/thermal-label-toolkit` 与 `GROWTH_KIT.md` |
| 2026-12-27 | 阶段 2.5 | 支出 | `0.00` | `17.92` | 上线 **`$15` PackCrop Batch Pro 终身授权**（Creem `prod_3WkdFfsJGDSqAvJFFVPof2`，免后端客户端 License Key 校验、离线可用、最多 3 台设备）；新增 10 个高搜索量未饱和平台预设（**37 → 47 预设 / 104 静态页**：Flipkart、Meesho、Myntra、Amazon.in、Temu、SHEIN、Shopee、Lazada、AliExpress、Faire）；升级 3 档 `/pricing/` 与插件 `v1.1.0` 本地打包；触发规则：首单到账（≥ `$15`）后立即拨出 `$5`（`~36 CNY`）开通 Chrome Web Store 开发者账号 |
| 2026-12-27 | 阶段 3（Asset #2 本地构建） | 支出 | `0.00` | `17.92` | 发布 Dev.to Article #1 + Hashnode Article #2（均验证 Canonical 回链）并提交 `awesome-web-online-tools` Issue #482；完成 **FeedLite for WooCommerce v1.0.0** 本地构建与 **PHP 8.3.37** 全链路验证（免费核心 ZIP `18,721 bytes` + 独立 `$29` Pro 扩展 ZIP `8,083 bytes` + 封面图 `cover-feedlite-pro.png`）；流式导出 2,500 商品峰值内存仅 **`4 MB`**，XML/CSV/WP.org PCP 安全审计 **0 错误 / 0 违规**；待 GitHub Student Pack 过审领取免费域名后发布落地页、上架 WordPress.org 并在 Creem 开设独立 `$29` 店铺 |
| 2026-12-27 | 阶段 4（海外信息差 Asset #3 上线） | 支出 | `0.00` | `17.92` | 淘汰国内红海方案（闲鱼、WPS 稻壳儿草稿已清理，`0.00 CNY` 损耗）；**两个海外 Apify Store 付费 Actor 已全部云端构建、实盘测试通过、开启 PPE 按次美元计费（PayPal 已绑定、Monetization Active）并公开发布上线**：① **Actor #1** `https://apify.com/sequined_antechinus_pte/wcag-eaa-ada-compliance-auditor`（`$0.01/页`，`page-audited` 主事件，实测 `packcrop.com` 2 秒 `$0.000`）；② **Actor #2** `https://apify.com/sequined_antechinus_pte/eu-einvoice-zugferd-facturx-validator`（赶 2027-01-01/04 德法强制电子发票窗口，`$0.015/张`，`invoice-validated` 主事件，实测 `INV-2027-0001` 2 秒 `$0.000`）；均免服务器托管、80% 分成、满 `$20` 月结 PayPal |

---

## 预算门控与复投纪律

### 阶段 0（当前）：`0.00 CNY`
- **支出上限**：`0.00 CNY`
- **交付门控**：完成 4 大纯前端核心工具、21 个平台/快递预设 SEO 页、自动化单测全过、本地与 Cloudflare Pages `*.pages.dev` 免费预览可实际操作。
- **未通过验收前，不动用一分钱本金。**

### 阶段 1（域名与上线）：预计 `~72–79 CNY`（保留 `~21–28 CNY` 备用金）
- **拟支出项**：在 **Spaceship** 或 **Cloudflare Registrar** 注册 1 个干净的 `.com` 域名（约 `$9.98–$10.88 USD` ≈ `72–79 CNY`/年）。
- **托管/CI/CDN/SSL**：Cloudflare Pages + GitHub（永久 `0.00 CNY`/月）。
- **前置条件**：
  1. 阶段 0 成品经实测确认可用、无关键 Bug；
  2. 已完成 GitHub 仓库与 Cloudflare Pages 自动部署绑定；
  3. 已确认域名未被滥用或注册过垃圾外链。

### 阶段 2（回本与止损）
- **新增本金支出**：`0.00 CNY`（不再烧掉剩余 `~21–28 CNY` 备用金，除非已有明确流量/收入验证）。
- **回本优先**：首批净收入（联盟分佣或 AdSense 收益）优先全额回补至本金池，使可用本金恢复至 `100.00 CNY` 以上。
- **止损红线**：若上线满 6 个月自然搜索与外链流量均无有效起色（日均自然访问持续 < 10 UV），停止续费 `.com` 域名并复盘切换方向，保住剩余备用金。

### 阶段 3（盈利复投双飞轮）
当净累计利润覆盖全部初始支出后，所有新增净利润按 **50 / 50** 分配：
- **50% 现金留存池**：作为安全垫与未来提现储备（AdSense 电汇招行时适当调高起付额以摊薄 `$5` 中间行费用）。
- **50% 增长复投池**：用于高确定性扩量（如 `$5` ≈ `36 CNY` 注册 Chrome Web Store 开发者账号做免费配套导流插件，或购买第二个垂直工具站域名）。

---

## 收款链路备忘

1. **首选通道**：Google AdSense → **招商银行一卡通电汇**（SWIFT: `CMBCCNBS`）
   - 招行入账费 `0 元`；中间行固定扣约 `$5 USD`；建议起付金额调高至 `$150–$200+` 降低手续费占比。
2. **次选通道**：联盟平台（Amazon Associates / 打印机及耗材独立联盟 / 货代与打单软件联盟）月结打款。
   - **禁止事项**：不使用中国个人 PayPal 直连网站 API 收陌生客户小额付款（风控冻结 180 天风险高），且不直接从 PayPal 电汇回国（每笔固定扣 `$35 USD`）。
