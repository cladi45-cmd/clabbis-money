# Clabbi's Money — 实施计划

## Phase 1: 项目脚手架（预计 1 步）
- [ ] 初始化 Vite + React + TypeScript 项目
- [ ] 安装全部依赖（Tailwind、Dexie、i18next、React Router、Lucide、date-fns、vite-plugin-pwa）
- [ ] 配置 Tailwind CSS（含自定义蓝色主题）
- [ ] 配置 vite-plugin-pwa（manifest + service worker）
- [ ] 配置 i18next（中/英/意三语）
- [ ] 搭建基础 Layout（Header + 底部导航 + 路由出口）

## Phase 2: 数据层 + 多语言（预计 1 步）
- [ ] 实现 Dexie 数据库 schema（db.ts）
- [ ] 封装数据操作 hooks（useSettings, useTransactions, usePeriods, usePots）
- [ ] 编写三套翻译文件（zh.json, en.json, it.json）

## Phase 3: 核心页面（预计 3 步，每步一个页面）
- [ ] 3a: Dashboard 仪表盘页面
  - 当前周期信息横幅
  - 4 个预算进度卡片
  - 资金池余额摘要
  - 快速记账悬浮按钮
  - 提前关账按钮
- [ ] 3b: 记账页面（Add Expense）
  - 金额输入
  - 4 类别选择
  - 备注输入
  - 日期选择
- [ ] 3c: 预算管理页面
  - 月薪输入
  - 4 个类别预算滑块/输入
  - 分配比例显示
  - 剩余未分配提示

## Phase 4: 资金池 + 历史（预计 2 步）
- [ ] 4a: 资金池页面
  - 储蓄池余额 + 历史
  - 娱乐池余额 + 支取按钮 + 历史
- [ ] 4b: 历史记录页面 + 周期结算逻辑
  - 已结算周期列表
  - 周期详情展开
  - 自动关账检测逻辑
  - 手动提前关账逻辑

## Phase 5: 设置 + PWA 收尾（预计 2 步）
- [ ] 5a: 设置页面
  - 语言选择器
  - 货币选择器
  - 发薪日设置
  - 完全重置按钮
- [ ] 5b: PWA 图标 + Service Worker + 离线支持

## Phase 6: 测试与打磨（预计 1 步）
- [ ] 在安卓设备上测试
- [ ] 多语言文案校对
- [ ] UI 细节调整
- [ ] 构建生产版本

---

## 开发原则

1. **一步一步来** — 每个 Phase 完成并验证后再进入下一个
2. **每步确认** — 关键功能实现后请用户确认
3. **稳定优先** — 保持每一步都是可运行的状态
4. **记录日志** — 每天更新 dev-logs 文件夹中的开发日志
