# Rankly MVP — Next.js scaffold (#10 Amazon FBA 审计)

Rankly 的 MVP 骨架（Next.js App Router + TypeScript + Tailwind + Supabase + LLM）。
落地页静态站见上级目录 `../index.html`（验证解锁后建）；本目录是 "AI 改写 + 订阅 + 用量" 的产品级实现，
在流量验证门槛（≥200 审计 + ≥50 订阅）达成后替代静态站。

> 本目录为**预研/脚手架**（alternative-work rule #1）——7 站尚未跑出流量验证，故先备好，解锁即上线。

## 差异化（vs 现有 5+ 免费 graders）
- **统一 0–100 综合分**（SEO + 转化 + 完整性 + COSMO + 评论信任），而非 eBrandX/CanopyAPI/growwithba 的碎片检查。
- **COSMO AI-Search Readiness 维度（10 分）**：2026 新鲜痛点——Amazon 新 LLM 搜索引擎能否理解并推荐你的 listing。靠实体/语义 facet 覆盖（brand/useCase/audience/occasion/complement/material/format）评分。
- **合规检查**：自动标出 Amazon 敏感超级词（best/100%/#1/guaranteed/cure），扣分 + 提示，降政策风险。
- **飞轮 + 矩阵引流**：Formspree 真实捕获 + AI 改写，背靠 7 站矩阵内部流量冷启动。

## 目录结构
```
mvp/
├─ app/
│  ├─ layout.tsx          根布局 + SEO meta
│  ├─ page.tsx            落地页（英文，CTA 到审计/改写）
│  ├─ audit/page.tsx      免费 listing 审计（含 COSMO + 合规高亮）
│  ├─ generate/page.tsx   AI listing 改写（客户端表单）
│  └─ api/
│     ├─ generate/route.ts  服务端调 LLM，密钥不进浏览器
│     └─ audit-log/route.ts 匿名审计埋点（audit_logs）
├─ lib/
│  ├─ audit.ts            审计评分引擎（六维 + COSMO + 合规）
│  ├─ llm.ts              LLM 封装（OpenAI 兼容，默认 DeepSeek）
│  └─ supabase.ts         浏览器匿名客户端（受 RLS 保护）
├─ supabase/schema.sql    表结构 + RLS 策略
└─ .env.example           环境变量模板
```

## 快速开始
```bash
npm install
cp .env.example .env.local   # 填 Supabase URL/KEY + DeepSeek API key
# 初始化数据库：Supabase SQL Editor 运行 supabase/schema.sql
npm run dev                  # http://localhost:3000
```

## 评分维度（Amazon FBA listing 就绪度）
| 维度 | 权重 | 检查点 |
| --- | --- | --- |
| Title & Keywords | 20 | 主词前 5 词、<200 字符、品牌前置、无促销语 |
| Bullets & Description | 18 | 5 条齐全、benefit 开头、描述 200+ |
| Images & Media | 22 | 7+ 图、白底主图、场景/信息图 |
| Backend & Discoverability | 13 | 250 字节同义词填满、结构化属性 |
| Reviews & Trust | 17 | 100+ 评论 / 4.3+ 星；含合规扣分 |
| **COSMO AI-Search** | **10** | 实体/语义 facet 覆盖（brand/useCase/audience/occasion/complement/material/format） |

## 关键决策（假设）
- **免费审计**保留为获客钩子；COSMO 维是相对 eBrandX 等的最大差异化。
- **LLM 调用放服务端**（`/api/generate`），默认 DeepSeek（单生成 <$0.02）。
- **ASIN 实时拉取**默认关闭（Amazon ToS 风险）→ 用「用户粘贴字段」模式；可选后续接入。
- **Supabase 匿名可写** audit_logs / subscribers / listings，SELECT 受限。
- 部署：Vercel（zc 授权，见 TASK.md WAITING_FOR_USER）。

## 尚未做（留给验证后）
- 用户登录 / 付费墙（Stripe）
- ASIN 实时拉取（需 Amazon 数据源，合规前置）
- Shopify App 化 / 多平台分发
- 真实审计次数看板（接 audit_logs 统计）
