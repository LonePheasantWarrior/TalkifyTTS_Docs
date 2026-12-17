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
4. 推送到 `main` 即自动构建并发布。

本地以子路径方式预览项目页时仍可手动设置 `NEXT_PUBLIC_BASE_PATH=/TalkifyTTS_Docs npm run build`。

封面与截图资源位于 `public/screenshots/`，页面中的 `<Shot>` 组件会自动带上部署前缀。

## 目录结构

| 路径 | 作用 |
|:---|:---|
| `content/docs/index.mdx` | 手册首页 |
| `content/docs/start/` | 下载安装、首次启动、在阅读软件中朗读 |
| `content/docs/features/` | 音色试听、风格指令、沉浸式朗读、本地模型 |
| `content/docs/providers/` | 供应商总览与各家配置 |
| `content/docs/help/` | 常见问题、故障排查 |
| `content/docs/about.mdx` | 项目、隐私、更新与反馈 |
| `components/landing/` | 首页与文档侧栏自定义组件 |
| `components/Shot.tsx` | 手机截图框（缺图时显示占位说明） |
| `components/WebShot.tsx` | 桌面网页截图框（控制台操作示意，缺图时显示占位说明） |
| `components/AbiPicker.tsx` | 安装包架构选择器 |
| `components/RoleDemo.tsx` | 沉浸式朗读交互演示 |
| `lib/shared.ts` / `lib/site.ts` | 站点常量、链接与资源前缀 |

## 待补充截图

把对应文件放进 `public/screenshots/` 即可自动替换页面中的占位框（建议竖屏截图，宽度 720–1080 px）：

| 文件名 | 截取内容 | 用在哪 |
|:---|:---|:---|
| `home.jpg` | 主界面（已有） | 首页、音色试听 |
| `setup.jpg` | 首次启动的权限引导弹窗，或主界面顶部「设为默认语音合成供应商」横幅 | 首次启动与系统接入 |
| `settings-providers.jpg` | 供应商选择弹窗（列出全部供应商） | 首次启动与系统接入 |
| `immersive.jpg` | 沉浸式朗读设置页（方案、旁白/对白音色、人物配音、台词符号、用于系统朗读开关） | 沉浸式朗读 |
| `studio.jpg` | 试听工作台（原文分段、角色颜色标注、试听此段/全文、批量配音） | 沉浸式朗读 |
| `local-model.jpg` | 本地模型配置页（选择模型、下载进度、12 个音色） | 本地离线模型 |
| `about.jpg` | 关于页整页 | 关于 Talkify |

以上为手机竖屏截图（宽度 720–1080 px）。以下为控制台操作示意，使用桌面浏览器截图（宽屏，约 16:10；**截图前请把密钥打码**）：

| 文件名 | 截取内容 | 用在哪 |
|:---|:---|:---|
| `key-aliyun.jpg` | 阿里云百炼「API-KEY 管理」页，露出「创建 API-KEY」按钮与密钥列表 | 国产云端模型（阿里云百炼） |
| `key-volcengine.jpg` | 火山引擎语音合成体验页点右上角「API 调用」后的弹窗，含「获取 API Key」入口 | 国产云端模型（火山引擎） |
| `key-tencent.jpg` | 腾讯云语音合成体验页点右上角「接入指引」后的面板，含 SecretID / SecretKey 指引 | 国产云端模型（腾讯云） |
| `key-minimax.jpg` | MiniMax 开放平台「接口密钥」页，露出创建按钮与密钥列表 | 国产云端模型（MiniMax） |
| `key-xiaomi.jpg` | 小米 MiMo 开放平台「API Keys」页，露出创建按钮与密钥列表 | 国产云端模型（小米 MiMo） |

## 技术栈

- Next.js 16（`output: 'export'` 静态导出）
- Fumadocs 17（MDX、静态搜索、中文语言包 `@fumadocs/language/zh-cn`）
- Tailwind CSS v4，自定义暖米白 + 青柠橄榄绿主题
