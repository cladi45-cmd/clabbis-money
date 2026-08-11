# Clabbi's Money — 项目指引

## 项目简介

PWA 个人财务管理应用，运行在安卓手机上。用户将月薪分配到 4 个预算类别中，记录支出，周期结束时剩余资金自动归集到储蓄池和娱乐池。

## 文档体系

所有项目标准文档位于 `docs/` 文件夹，开发前请先查阅相关文档：

| 文档 | 路径 | 内容 |
|------|------|------|
| 项目需求 | [docs/requirements.md](docs/requirements.md) | 核心功能、目标用户、平台要求 |
| 技术选型 | [docs/tech-stack.md](docs/tech-stack.md) | 技术栈、浏览器兼容性 |
| 设计规范 | [docs/design-spec.md](docs/design-spec.md) | 配色方案、排版、间距、圆角、组件原则 |
| 数据库结构 | [docs/database-schema.md](docs/database-schema.md) | 5 张表的字段定义和索引 |
| 实施计划 | [docs/implementation-plan.md](docs/implementation-plan.md) | 分阶段实施步骤和开发原则 |
| 组件树 | [docs/component-tree.md](docs/component-tree.md) | 组件层级结构和共享组件清单 |

## 开发日志

每日开发日志存放在 `dev-logs/` 文件夹中，模板见 [dev-logs/template.md](dev-logs/template.md)。

每次开发会话结束后，请创建当天的日志文件（格式 `YYYY-MM-DD.md`），记录：
- 完成的事项
- 遇到的问题和解决方案
- 下一步计划

## 工作原则

1. **分步推进**：严格按照 `docs/implementation-plan.md` 中的 Phase 顺序执行，不要跳跃
2. **一步一验**：每个 Phase 完成并确认可运行后，再进入下一个
3. **稳定优先**：每一步都保持项目可构建、可运行
4. **先读文档**：写代码前先查阅对应的规范文档
5. **记录日志**：每天更新开发日志

## 技术要点

- **无后端**：全本地存储，数据存在 IndexedDB（通过 Dexie.js 操作）
- **PWA**：使用 vite-plugin-pwa，支持离线使用和安装到桌面
- **多语言**：使用 i18next，翻译文件在 `src/i18n/locales/`
- **样式**：Tailwind CSS，自定义蓝色主题配置在 `tailwind.config.js`
- **数据库**：所有 DB 操作封装在 `src/db/` 中，通过 hooks 暴露给组件

## 项目结构（规划）

```
Clabbi's Money/
├── CLAUDE.md              # 本文件 — 项目总指引
├── docs/                  # 项目标准文档
│   ├── requirements.md
│   ├── tech-stack.md
│   ├── design-spec.md
│   ├── database-schema.md
│   ├── implementation-plan.md
│   └── component-tree.md
├── dev-logs/              # 每日开发日志
│   ├── template.md
│   └── YYYY-MM-DD.md
├── public/                # 静态资源
│   └── icon.svg           # 应用图标（小猪存钱罐）
├── src/
│   ├── main.tsx           # 入口
│   ├── App.tsx            # 根组件（路由）
│   ├── db/                # 数据库层
│   │   └── db.ts          # Dexie schema 定义
│   ├── hooks/             # 自定义 hooks
│   │   ├── useSettings.ts
│   │   ├── useTransactions.ts
│   │   ├── usePeriods.ts
│   │   └── usePots.ts
│   ├── i18n/              # 多语言
│   │   ├── index.ts       # i18next 配置
│   │   └── locales/
│   │       ├── zh.json
│   │       ├── en.json
│   │       └── it.json
│   ├── components/        # 共享组件
│   │   ├── Layout.tsx
│   │   ├── Header.tsx
│   │   ├── BottomNav.tsx
│   │   ├── Card.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── AmountDisplay.tsx
│   │   ├── ConfirmDialog.tsx
│   │   └── EmptyState.tsx
│   ├── pages/             # 页面组件
│   │   ├── DashboardPage.tsx
│   │   ├── AddExpensePage.tsx
│   │   ├── BudgetPage.tsx
│   │   ├── PotsPage.tsx
│   │   ├── HistoryPage.tsx
│   │   └── SettingsPage.tsx
│   ├── utils/             # 工具函数
│   │   ├── currency.ts    # 货币格式化
│   │   └── period.ts      # 周期计算
│   └── index.css          # 全局样式 + Tailwind
├── index.html
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── vite.config.ts
```

## 启动命令

```bash
npm install          # 安装依赖
npm run dev          # 开发模式启动
npm run build        # 生产构建
npm run preview      # 预览生产构建
```
