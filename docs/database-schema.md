# Clabbi's Money — 数据库 Schema

所有数据存储在浏览器 IndexedDB 中，使用 Dexie.js 操作。

---

## 表 1: settings（应用设置 — 单例记录）

| 字段 | 类型 | 默认值 | 说明 |
|------|------|------|------|
| id | number | 1 (固定) | 主键，始终为 1 |
| monthlySalary | number | 0 | 月薪总额 |
| budgetEmergencies | number | 0 | 紧急预备金预算 |
| budgetFoodHome | number | 0 | 餐饮与居家预算 |
| budgetVacations | number | 0 | 度假旅游预算 |
| budgetMiscellaneous | number | 0 | 杂项开销预算 |
| payDay | number (1-31) | 1 | 每月发薪日 |
| language | 'en' \| 'it' \| 'zh' | 'zh' | 当前语言 |
| currency | 'CNY' \| 'USD' \| 'EUR' | 'CNY' | 当前货币代码 |

### 货币符号映射
| currency | symbol |
|----------|--------|
| CNY | ¥ |
| USD | $ |
| EUR | € |

---

## 表 2: transactions（支出记录）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | auto-increment | 主键 |
| amount | number | 支出金额 |
| category | string | 'emergencies' \| 'foodHome' \| 'vacations' \| 'miscellaneous' |
| note | string | 备注（可空） |
| date | Date | 支出日期 |
| periodId | string | 所属周期 ID，如 "2026-08" |
| createdAt | Date | 记录创建时间 |

---

## 表 3: periods（结算周期）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string (主键) | 如 "2026-08" 或 "2026-08-custom-1" |
| startDate | Date | 周期开始日期 |
| endDate | Date | 周期结束日期 |
| status | 'active' \| 'closed' | 周期状态 |
| closedAt | Date? | 关账时间 |
| savingsTransfer | number | 转入储蓄池的金额 |
| leisureTransfer | number | 转入娱乐池的金额 |

---

## 表 4: pots（资金池余额）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | 'savings' \| 'leisure' (主键) | 资金池 ID |
| balance | number | 当前余额 |

---

## 表 5: potTransactions（资金池流水）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | auto-increment | 主键 |
| potId | 'savings' \| 'leisure' | 所属资金池 |
| amount | number | 金额（正=存入，负=取出） |
| type | 'settlement' \| 'withdrawal' | 交易类型 |
| date | Date | 交易日期 |
| note | string | 备注说明 |

---

## 索引

| 表 | 索引字段 | 说明 |
|------|------|------|
| transactions | periodId | 按周期查询 |
| transactions | category | 按类别查询 |
| transactions | date | 按日期排序 |
| potTransactions | potId | 按资金池查询 |
| potTransactions | date | 按日期排序 |
