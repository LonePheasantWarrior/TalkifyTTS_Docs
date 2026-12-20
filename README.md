# Talkify 用户手册

Talkify 的官方用户手册，基于 [Fumadocs](https://fumadocs.dev)（Next.js 静态导出）构建，发布在 GitHub Pages。

- 在线地址：`https://talkify.private-cloud.site`
- 内容源：`content/docs/`（MDX + `meta.json` 控制侧栏顺序）
- 首页：`app/(home)/page.tsx`，文档布局：`app/docs/`

## 本地开发

```bash
npm install
npm run dev        # http://localhost:3000
```

## 构建静态站点

```bash
npm run build      # 输出到 out/，可直接双击或静态托管
```

部署到 GitHub Pages 项目页（如 `https://<user>.github.io/TalkifyTTS/`）时需要带上子路径前缀：

```bash
NEXT_PUBLIC_BASE_PATH=/TalkifyTTS npm run build
```

本地 `npm run build` 不带前缀，生成的 `out/` 适合放在任意域名根目录或本地预览（`npx serve out`）。

> `public/.nojekyll` 用于让 GitHub Pages 正常提供 `_next/` 下的资源，请勿删除。

## 发布到 GitHub Pages

仓库已内置 `.github/workflows/deploy-pages.yml`，站点发布在自定义域名 `https://talkify.private-cloud.site`（域名根目录，不带子路径前缀；`public/CNAME` 指定域名）：

1. 在腾讯云 DNSPod 为 `private-cloud.site` 添加记录：主机记录 `talkify`，类型 `CNAME`，记录值 `lonepheasantwarrior.github.io`。
2. 打开仓库 **Settings → Pages → Build and deployment**，把 Source 设为 **GitHub Actions**。
3. 在 **Settings → Pages → Custom domain** 填入 `talkify.private-cloud.site` 并保存（若 DNS 已生效通常无需手动填写，`public/CNAME` 会在部署时生效）；证书签发后勾选 **Enforce HTTPS**。
4. 推送到 `main` 即自动构建并发布。首页和安装页通过 GitHub Releases 的 `/latest` 接口检查正式版，站内共享一分钟缓存。历史版本页单独请求发布列表。每 6 小时重建一次，刷新 Gitee 镜像、首页和安装页的累计下载量，并为无法访问 GitHub API 的用户提供静态快照。

本地以子路径方式预览项目页时仍可手动设置 `NEXT_PUBLIC_BASE_PATH=/TalkifyTTS_Docs npm run build`。

封面与截图资源位于 `public/screenshots/`（`app/` 为应用截图，`provider/` 为控制台截图，均为 WebP），页面中的 `<Shot>` / `<WebShot>` 组件会自动带上部署前缀。

## 目录结构

| 路径 | 作用 |
|:---|:---|
| `content/docs/index.mdx` | 手册首页 |
| `content/docs/start/` | 下载安装、首次启动、在阅读软件中朗读 |
| `content/docs/features/` | 音色试听、风格指令、沉浸式朗读（`local.mdx` 为旧地址保留的跳转说明页） |
| `content/docs/providers/` | 供应商总览与各家独立配置页（Azure、阿里云百炼、火山引擎、腾讯云、MiniMax、小米 MiMo、OpenAI、Google Gemini、Fish Audio、ElevenLabs、本地离线模型） |
| `content/docs/versions.mdx` | 历史版本：全部版本的更新内容、版本号与安装包下载（打开页面时同步，静态数据兜底） |
| `content/docs/help/` | 常见问题、故障排查 |
| `content/docs/about.mdx` | 项目、隐私、更新与反馈 |
| `components/landing/` | 首页与文档侧栏自定义组件 |
| `components/AmbientBackdrop.tsx` | 全站云母晕染背景（明暗主题自适应） |
| `components/MdxTable.tsx` | 响应式表格（桌面玻璃表格，移动端自动折叠为卡片） |
| `components/ScrollProgress.tsx` | 文档页顶部阅读进度条 |
| `components/Shot.tsx` | 手机截图框（缺图时显示占位说明） |
| `components/WebShot.tsx` | 桌面网页截图框（控制台操作示意，缺图时显示占位说明） |
| `components/AbiPicker.tsx` / `AbiPickerClient.tsx` | 文档页安装包架构选择器（服务端注入发布数据，客户端交互） |
| `components/download-guide.tsx` | 设备选项、推荐下载卡片、下载线路弹窗与首页下载引导弹窗（文档页与首页共用） |
| `components/HomeDownloadButton.tsx` | 首页「下载 APK」按钮：打开与文档页同源的下载引导 |
| `components/ReleaseHistory.tsx` / `ReleaseHistoryClient.tsx` | 历史版本时间线（服务端取数 + 客户端搜索、逐步展开、按架构/线路下载） |
| `components/RoleDemo.tsx` | 沉浸式朗读交互演示 |
| `lib/release.ts` / `lib/release-types.ts` | 构建时拉取 GitHub / Gitee Releases 数据（最新版本、APK 文件名、体积、下载次数、历史版本与更新说明）并提供纯格式化工具 |
| `lib/shared.ts` | 站点常量、链接与资源前缀 |
| `app/sitemap.ts` / `app/robots.ts` | 静态导出的站点地图与爬虫规则 |

## 截图资源

截图统一放在 `public/screenshots/`，全部使用 WebP（应用截图宽 720px、网页截图宽 1500px，单张约 20–50 KB）。替换截图时放入同名文件即可，无需改动组件；转换命令示例：

```bash
cwebp -resize 720 0 -q 78 新截图.jpg -o public/screenshots/app/home.webp
cwebp -resize 1500 0 -q 78 新截图.png -o public/screenshots/provider/key-aliyun.webp
```

### 应用截图（`public/screenshots/app/`）

| 文件名 | 截取内容 | 用在哪 |
|:---|:---|:---|
| `home.webp` | 主界面（当前供应商、文本输入、选择音色、播放） | 首页、音色试听 |
| `config-azure.webp` | Azure 配置编辑页（默认音色、高级设置、保存配置） | 供应商总览通用配置流程 |
| `default-provider.webp` | 首页顶部「设为默认朗读引擎」横幅 | 首次启动与系统接入 |
| `providers.webp` | 供应商选择弹窗（10 家云端服务与本地模型，完整一屏） | 首次启动与系统接入、供应商总览 |
| `permission-notification.webp` | 通知权限申请弹窗 | 首次启动与系统接入 |
| `permission-background.webp` | 允许后台运行权限申请弹窗 | 首次启动与系统接入 |
| `immersive.webp` | 沉浸式朗读「听感」页（旁白/对白/应答音色与试听段落） | 沉浸式朗读 |
| `immersive-advanced.webp` | 沉浸式朗读「进阶设置」页（用于系统朗读、方案、音色分配） | 沉浸式朗读 |
| `immersive-more.webp` | 进阶设置下半部分（人物配音、台词符号） | 沉浸式朗读 · 人物配音与别名 |
| `about.webp` | 关于页（版本、更新、用户手册、开源仓库、隐私与打赏） | 关于 Talkify |

> 应用截图来自真机 1220×2656 截图，统一用 `cwebp -resize 720 0 -q 78` 转为 WebP。`providers.webp`、`immersive-advanced.webp`、`immersive-more.webp`、`about.webp` 在截取时临时使用了较低的显示密度（`wm density 420`）以在一屏内展示完整内容，截完恢复 `wm density reset`。

### 控制台截图（`public/screenshots/provider/`）

宽屏桌面浏览器截图（约 16:10）。**截图前务必把用户名、密钥 ID、API Key、含工作空间标识的 Base URL 等打码**：

| 文件名 | 截取内容 | 用在哪 |
|:---|:---|:---|
| `key-aliyun.webp` | 阿里云百炼「API-KEY 管理」页，露出「创建 API-KEY」按钮与密钥列表 | 阿里云百炼 |
| `key-volcengine.webp` | 火山引擎语音合成体验页点右上角「API 调用」后的弹窗，含「获取 API Key」入口 | 火山引擎 |
| `key-tencent.webp` | 腾讯云语音合成体验页点右上角「接入指引」后的面板，含 SecretID / SecretKey 指引 | 腾讯云 |
| `key-minimax.webp` | MiniMax 开放平台「接口密钥」页，露出创建按钮与密钥列表 | MiniMax |
| `key-xiaomi.webp` | 小米 MiMo 开放平台「API Keys」页，露出创建按钮与密钥列表 | 小米 MiMo |
| `key-fishaudio.webp` | Fish Audio 「API 密钥」页，露出「创建 API 密钥」按钮与密钥列表 | Fish Audio |
| `key-elevenlabs.webp` | ElevenLabs 「API 密钥」页，露出「创建密钥」按钮与密钥列表 | ElevenLabs |

## 技术栈

- Next.js 16（`output: 'export'` 静态导出）
- Fumadocs 17（MDX、静态搜索、中文语言包 `@fumadocs/language/zh-cn`）
- Tailwind CSS v4，自定义暖米白 + 青柠橄榄绿主题
