# DevKit

Chrome 侧边栏开发者工具箱。在浏览器侧边栏中完成 API 调试与日常编解码，无需离开当前页面。

基于 **Vue 3 + Vite + Manifest V3**，通过 `@crxjs/vite-plugin` 构建为 Chrome 扩展。

## 功能

| 工具 | 说明 |
| --- | --- |
| **API 请求** | 发送 HTTP 请求；支持 Auth、配置变量、Curl 导入/导出 |
| **JSON 格式化** | 美化 / 压缩；兼容 JSON5 宽松写法 |
| **Base64** | 文本编解码 |
| **URL 编解码** | 编码、解码与查询参数解析 |
| **时间戳转换** | 时间与时间戳互转 |
| **JWT 解析** | 查看 Header / Payload |
| **Hash / HMAC** | MD5、SHA 等摘要与验签计算 |
| **UUID / 随机串** | 生成 UUID 与随机字符串 |
| **正则测试** | 匹配、替换、捕获组 |
| **Diff 对比** | 两段文本差异对比 |
| **颜色转换** | HEX / RGB / HSL 互转 |

### 多语言

界面支持：简体中文、繁體中文、English、日本語、한국어、Español、Português (Brasil)、Deutsch、Français。默认跟随系统语言，可在侧边栏切换并本地持久化。

## 技术栈

- Vue 3、Vue Router、Vue I18n
- TypeScript、Vite 8
- Chrome Extension Manifest V3（Side Panel）
- `@crxjs/vite-plugin`

## 环境要求

- Node.js 18+
- [pnpm](https://pnpm.io/)（推荐）

## 快速开始

```bash
pnpm install
pnpm dev
```

开发模式下 Vite 会持续构建到 `dist/`。在 Chrome 中加载扩展：

1. 打开 `chrome://extensions`
2. 开启右上角「开发者模式」
3. 点击「加载已解压的扩展程序」
4. 选择本项目的 `dist` 目录
5. 点击工具栏图标即可打开侧边栏

修改源码后扩展会热更新；若面板未刷新，可在扩展管理页点击刷新图标。

## 脚本

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 开发模式（Vite + CRX 监听构建） |
| `pnpm build` | 类型检查并产出生产包到 `dist/` |
| `pnpm typecheck` | 仅运行 TypeScript / Vue 类型检查 |
| `pnpm preview` | 预览构建结果 |

## 目录结构

```
api_tool/
├── manifest.json          # MV3 扩展清单
├── vite.config.ts
├── public/                # 静态资源与 _locales
├── src/
│   ├── background.ts      # Service Worker（点击图标打开侧边栏）
│   ├── main.ts / App.vue
│   ├── router/            # Hash 路由（适配 chrome-extension://）
│   ├── i18n/              # 多语言文案
│   ├── components/        # 侧边栏等公共组件
│   └── views/             # 各工具页面（api / json / jwt …）
└── dist/                  # 构建产物（加载扩展时指向此目录）
```

## 权限说明

| 权限 | 用途 |
| --- | --- |
| `sidePanel` | 在侧边栏中展示工具 UI |
| `storage` | 保存语言偏好、API 配置变量等本地数据 |
| `host_permissions`（http/https） | 从扩展内发起跨域 API 请求 |

## License

Private
