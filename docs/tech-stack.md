# Clabbi's Money — 技术选型文档

## 整体架构

**PWA (Progressive Web App)** — 单页应用 (SPA)，通过浏览器安装到安卓桌面，无需应用商店。

## 技术栈

| 类型 | 选型 | 版本 | 理由 |
|------|------|------|------|
| 语言 | TypeScript | ^5.x | 类型安全，减少运行时错误 |
| 框架 | React | ^18.x | 组件化开发，生态成熟 |
| 构建工具 | Vite | ^5.x | 极速 HMR，PWA 插件支持好 |
| 路由 | React Router | ^6.x | SPA 页面导航 |
| 样式 | Tailwind CSS | ^3.x | 原子化 CSS，快速构建定制主题 |
| 本地数据库 | Dexie.js | ^4.x | IndexedDB 简洁封装 |
| 多语言 | i18next + react-i18next | latest | 国际化标准方案 |
| PWA | vite-plugin-pwa | latest | Service Worker + Manifest 一键配置 |
| 日期处理 | date-fns | ^3.x | 轻量级，tree-shaking 友好 |
| 图标 | Lucide React | latest | 开源，风格统一 |

## 不支持 / 不需要

- ❌ 后端服务器 — 全本地存储
- ❌ 用户账号系统 — 无需注册登录
- ❌ 云端同步 — 仅本地 IndexedDB
- ❌ 应用商店发布 — PWA 直接安装

## 浏览器兼容性

- Android Chrome（主要目标）
- Android Edge
- Android Firefox
- 不支持 iOS Safari（非目标平台，但理论上可工作）
