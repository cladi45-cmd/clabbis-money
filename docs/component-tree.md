# Clabbi's Money — 组件树

```
App
└── AppProviders (i18n + Router + DB Context)
    └── Layout
        ├── Header
        │   ├── AppTitle ("Clabbi's Money")
        │   └── QuickLangSwitch (语言快速切换图标)
        ├── MainContent (<Outlet />)
        │   ├── DashboardPage
        │   │   ├── PeriodBanner（周期日期 + 剩余天数）
        │   │   ├── BudgetProgressCard ×4
        │   │   ├── PotsSummaryRow（储蓄池 + 娱乐池）
        │   │   ├── ClosePeriodButton（提前关账）
        │   │   └── QuickAddFAB（悬浮 + 按钮 → /add-expense）
        │   │
        │   ├── AddExpensePage
        │   │   ├── AmountInput（数字键盘）
        │   │   ├── CategorySelector（4 卡片网格）
        │   │   ├── NoteInput（可选）
        │   │   ├── DatePicker（默认今天）
        │   │   └── SaveButton
        │   │
        │   ├── BudgetPage
        │   │   ├── SalaryInput
        │   │   ├── BudgetRow ×4（类别名 + 金额输入 + 滑块）
        │   │   ├── AllocationSummary（总分配 vs 月薪）
        │   │   └── SaveButton
        │   │
        │   ├── PotsPage
        │   │   ├── SavingsPotSection
        │   │   │   ├── BalanceCard
        │   │   │   └── TransactionList
        │   │   └── LeisurePotSection
        │   │       ├── BalanceCard + WithdrawButton
        │   │       └── TransactionList
        │   │
        │   ├── HistoryPage
        │   │   ├── PeriodCard ×N
        │   │   └── PeriodDetailSheet（点击展开）
        │   │
        │   └── SettingsPage
        │       ├── LanguageSelector
        │       ├── CurrencySelector
        │       ├── PayDaySelector
        │       └── ResetSection
        │
        └── BottomNav
            ├── NavItem (总览 / Dashboard)
            ├── NavItem (记账 / Add)
            ├── NavItem (预算 / Budget)
            ├── NavItem (资金池 / Pots)
            └── NavItem (设置 / Settings)
```

## 共享组件

| 组件 | 用途 | 使用场景 |
|------|------|------|
| `Card` | 白色圆角卡片容器 | 几乎所有页面 |
| `ProgressBar` | 圆角进度条 | 预算消耗显示 |
| `AmountDisplay` | 格式化金额显示 | 金额展示 |
| `ConfirmDialog` | 确认弹窗 | 关账、重置、支取确认 |
| `EmptyState` | 空状态占位 | 无数据时展示 |
| `IconButton` | 图标按钮 | 各种操作触发 |
