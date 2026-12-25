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
4. 推送到 `main` 即自动构建并发布。首页和安装页分别查询 GitHub 最新正式版与 Gitee 发布列表，同一页面会话内各自一分钟内只检查一次。Gitee 仅在缺少安装包大小时补查附件。历史版本页按版本号和文件名匹配两个平台的下载链接。每 6 小时重建一次，刷新累计下载量和接口不可用时的静态快照。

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
| `lib/seo.ts` | SEO 唯一事实来源：正式域名、URL 构造函数（`pageUrl` / `fileUrl`）、站点与页面 Metadata、站长平台验证变量 |
| `lib/structured-data.ts` | Schema.org JSON-LD 构造器（WebSite、SoftwareApplication、TechArticle、BreadcrumbList）与安全序列化 |
| `lib/git.ts` | 检测是否为 git 浅克隆（浅克隆时省略 lastmod / dateModified，不伪造时间） |
| `components/JsonLd.tsx` | 输出 JSON-LD `<script>` 的服务器组件 |
| `seo.config.json` | SEO 配置：正式站点地址 `siteUrl` 与 IndexNow 公钥 `indexNowKey` |
| `public/<indexNowKey>.txt` | IndexNow 站点所有权验证文件（内容与文件名均为 key，**不要重新生成或删除**） |
| `public/og/home.png` | 首页 Open Graph / Twitter Card 分享图（1200×630） |
| `app/sitemap.ts` / `app/robots.ts` | 静态导出的站点地图与爬虫规则，复用 `lib/seo.ts` 的 URL 规则 |
| `scripts/verify-seo.mjs` | 构建后 SEO 门禁：预期路由 / 实际 HTML / sitemap 三方对照、Metadata / JSON-LD / 内链 / robots / 404 校验，并生成 `.seo/manifest.json` |
| `scripts/seo-push.mjs` | 部署后变更通知：线上版本核验、差异计算、IndexNow 与百度推送、跨运行状态与失败补偿 |
| `scripts/gh-download-artifact.sh` | CI 中跨运行恢复 `seo-manifest` / `seo-state` artifact |
| `scripts/*.test.mjs` | 推送脚本离线模拟测试与 SEO 校验回归测试（`npm run test:seo`） |

## SEO 与搜索引擎收录

站点面向 Google、Bing、百度做了工程侧技术 SEO，并保持纯静态导出，不引入常驻服务。

### 已实现能力

- **统一 URL**：所有 canonical、sitemap、Open Graph url、JSON-LD 与内链都由 `lib/seo.ts` 的 `pageUrl()` 生成；页面地址统一带尾斜杠（与 `next.config.mjs` 的 `trailingSlash: true` 一致），避免 sitemap 中的地址 301 跳转。
- **页面级 Metadata**：`app/layout.tsx` 输出站点级默认值，文档页通过 `buildDocMetadata()` 覆写独立标题、描述、self-referencing canonical、完整 Open Graph（含 `og:site_name` / `og:locale`）与 Twitter Card；`<html lang="zh-CN">`。
- **关键词策略（不用 meta keywords）**：Google/Bing 已明确忽略 `<meta name="keywords">`（门禁会拦截它）。核心主题词「安卓 / Android / TTS / 朗读 / 文字转语音 / 离线朗读」通过以下元数据传递，不改动页面可见正文：
  - 首页 `<title>`：`HOME_META_TITLE`（`Talkify：安卓（Android）TTS 朗读引擎与用户手册`），文档页仍用简短的 `SITE_TITLE` 后缀；
  - 首页 `meta description` / `og:description` / `twitter:description`：`SITE_DESCRIPTION` 自然包含四个核心词；
  - Schema.org JSON-LD：`WebSite` 与 `SoftwareApplication` 的 `keywords` 字段（`SITE_KEYWORDS`），`SoftwareApplication` 的 `alternateName` 补充「Talkify 安卓TTS / 安卓朗读」。
  - 门禁会强制检查首页 `<title>`、`description` 与 JSON-LD `keywords` 覆盖核心词。注意：元数据主要解决“相关性匹配与摘要展示”，能否排进前列仍取决于站点权重与外链。
- **文档摘要必填**：`lib/source.ts` 在 Fumadocs schema 上强制 `description` 非空，漏写会让构建直接失败。
- **索引控制**：文档 frontmatter 支持 `noindex: true`（例如已迁移的旧地址 `content/docs/features/local.mdx`）：页面保留可访问、输出 `robots noindex, follow`、不进入 sitemap、不进入站内搜索、不输出结构化数据。404 页同样 `noindex` 且无 canonical。
- **Sitemap**：由首页 + 全部未 `noindex` 文档自动生成，URL 与 canonical 一一对应；`lastmod` 来自 Fumadocs 的 git 历史（CI 使用 `fetch-depth: 0`），浅克隆或无 git 时省略，不使用构建时间；不输出 `priority` / `changefreq`。
- **Robots**：`/robots.txt` 允许抓取并声明正式域名的 sitemap。
- **结构化数据**：首页输出 `WebSite` + `SoftwareApplication`（免费、MIT、Android 7.0+，不虚构评分/评论）；文档页输出 `TechArticle` + `BreadcrumbList`（按侧栏真实层级）；JSON-LD 序列化时转义 `<`。
- **分享预览**：首页使用 `public/og/home.png`，文档页使用静态导出的 `/og/docs/<path>/image.png`（1200×630，与声明尺寸一致）。
- **构建门禁**：`npm run seo:verify` 校验后才会部署，检查项包括：
  - `content/docs/**/*.mdx` + 首页的预期路由集合 vs `out/` 实际 HTML vs `sitemap.xml` 三方一致（缺失/多余/重复均报错）；
  - 每页唯一 `<title>` / `meta description` / `canonical` / `<h1>`、静态 HTML 正文可读（不依赖 JS）、内容区图片 alt；
  - Open Graph / Twitter 字段齐全，`og:url` 与 canonical 一致，OG 图片实际存在且 PNG 尺寸与声明一致；
  - JSON-LD 可解析、URL 指向真实页面或资源；
  - 站内 `<a href>` 无死链，且所有可索引页面都能从首页沿静态链接到达；
  - `robots.txt`、真实 `404.html`、`CNAME`、`.nojekyll`、IndexNow key 文件；
  - 站长平台验证环境变量与首页 `<meta>` 一致（未配置时不得输出空标签或残留标签）。
- **部署后自动通知（IndexNow + 百度可选）**：`.github/workflows/deploy-pages.yml` 的 `notify` job 在部署成功后运行 `scripts/seo-push.mjs`：
  1. 有界轮询线上首页、`sitemap.xml`、`robots.txt` 的原始字节哈希，确认本次部署已生效；
  2. 与上次成功发布基线比较，只通知新增 / 实质更新 / 移除的 URL；首次启用只建立基线，不批量补推历史页面；
  3. 逐个核实待通知 URL：更新页需线上 200 且 HTML 哈希与本地构建一致，删除页需 404/410；旧地址仍返回 200 时跳过删除通知；
  4. IndexNow 向 `https://api.indexnow.org/indexnow` 分批提交（≤10,000/批），提交前校验 key 文件；200 记为接收、202 单独记录为 key 验证待确认、400/403/422 视为配置错误、429/5xx 有限退避重试；
  5. 百度普通收录仅在配置 `BAIDU_PUSH_TOKEN` 时启用，只推送有效页面；部分成功且无法定位失败项时记为待人工核实，不猜测、不自动重放整批；日志与错误信息不输出 Token；
  6. 基线每次核验成功后推进，未成功推送的 URL 保存在各平台待补偿项中，下次自动重试；线上版本尚未一致时以退出码 3 暂缓推送且不推进基线。
- **状态持久化**：`seo-manifest`（本次构建清单，含内容指纹与原始 HTML 哈希）与 `seo-state`（发布基线 + 各平台待补偿项）作为 GitHub Actions artifacts 保存 90 天，由 `scripts/gh-download-artifact.sh` 从最近一次完成的生产运行恢复；不引入外部数据库、不新增仓库写权限。artifact 过期后下次运行会以当前线上版本重建基线，只通知有证据的变更。

### 站长平台登记与配置

以下验证值都是公开信息，统一配置在仓库 **Settings → Secrets and variables → Actions → Variables**（不是 Secrets），工作流会在构建时注入并写入首页 `<head>`：

| 平台 | 入口 | 验证方式 | 仓库 Variable | 登记后操作 |
|:---|:---|:---|:---|:---|
| Google Search Console | <https://search.google.com/search-console> | URL 前缀属性 `https://talkify.private-cloud.site/`，选 HTML 标记 | `SEO_GOOGLE_SITE_VERIFICATION`（`google-site-verification` 的 content） | 提交 `https://talkify.private-cloud.site/sitemap.xml`，可用 URL 检查请求索引 |
| Bing Webmaster Tools | <https://www.bing.com/webmasters> | 可从 Google 导入，或 HTML 标记 `msvalidate.01` | `SEO_BING_SITE_VERIFICATION` | 提交 sitemap；IndexNow 已自动推送变更 |
| 百度搜索资源平台 | <https://ziyuan.baidu.com/> | HTML 标签 `baidu-site-verification`（或把平台给出的验证文件放入 `public/`） | `SEO_BAIDU_SITE_VERIFICATION` | 提交 sitemap，按后台实际权限提交 URL |

可选：在百度平台开通普通收录 API 后，新增 Secret `BAIDU_PUSH_TOKEN`（**Secret，不要写进 Variable 或 `NEXT_PUBLIC_*`**），工作流会自动推送新增/更新页面；未配置时自动跳过，不影响部署与其他平台。

配置验证变量后需重新执行一次构建部署（push 或手动触发 workflow）才会输出 `<meta>` 标签；验证成功后保留变量，避免复验失效。验证标签会随构建固化，修改变量后需重新部署一次。本地验证可用：

```bash
SEO_GOOGLE_SITE_VERIFICATION=xxx npm run build && SEO_GOOGLE_SITE_VERIFICATION=xxx npm run seo:verify
```

### 手动补偿推送（无需重新部署）

推送失败或需要重试待补偿项时，在 GitHub Actions 手动运行 **Deploy docs to GitHub Pages**，勾选 `notify_only`：

```bash
gh workflow run "Deploy docs to GitHub Pages" -f notify_only=true
```

该模式不重新构建/部署，直接取最近一次已发布清单，重新核验线上版本并补推待补偿项。

### 本地命令

```bash
npm run build        # 静态导出到 out/
npm run test:seo     # 推送脚本模拟测试 + SEO 校验回归测试（需先 build）
npm run seo:verify   # SEO 门禁，输出 .seo/manifest.json 与 .seo/seo-report.json
npm run seo:push -- --manifest .seo/manifest.json --state .seo-state/state.json --state-out .seo-state-next/state.json
```

### 内容编辑约定

- 每篇文档 frontmatter 必须有 `title` 和独立、有信息量的 `description`（不能所有页面共用同一句兜底文案）。
- 已迁移的旧地址页面保留路径并加 `noindex: true`；不要把整站或布局改为 `noindex`。
- 不要手工编辑 `sitemap.xml` / `robots.txt` / canonical / JSON-LD，它们由代码生成并被门禁校验。
- 不新增 meta keywords、隐藏文本或批量低质页面（关键词统一维护在 `lib/seo.ts` 的 `SITE_KEYWORDS` / `HOME_META_TITLE` / `SITE_DESCRIPTION` 与 JSON-LD 中）；内链使用相对文档路径或站内绝对路径。
- 首页/版本页会在定时重建时随最新 Release 更新内容指纹，从而触发 IndexNow 对变化页面的推送，这属于预期行为。

### 故障排查

- **notify 退出码 3 / "线上版本尚未一致"**：GitHub Pages 部署或 CDN 尚未同步完成；工作流已轮询约 3 分钟，稍后手动触发 `notify_only` 即可补偿，基线不会推进。
- **IndexNow 返回 202**：变更已被接收，但 key 验证尚未完成；状态文件 `meta.indexNowKeyVerificationPending` 会置为 `true`，确认 `https://talkify.private-cloud.site/<key>.txt` 可公开访问后观察即可，不要重新生成 key。
- **IndexNow 400/403/422**：检查 `seo.config.json` 的 `siteUrl` 与 `indexNowKey`、`public/<key>.txt` 是否随站点发布；修正后手动触发 `notify_only`。
- **百度部分成功**：能定位拒收项时记录在日志并移出待办；只返回总数、无法定位时整批记入状态文件 `meta.baiduUnresolved`，需要登录百度后台人工核实，系统不会自动重放整批。
- **状态恢复**：`seo-state` artifact 保留 90 天（定时构建每 6 小时一次，通常始终有最新状态）；若全部过期，下次运行会以当前线上版本重建基线，不补推历史页面。
- **常见门禁错误**：按 `.seo/seo-report.json` 中的 `[错误]` 定位；新增文档缺 `description` 会在构建阶段失败，缺 canonical/sitemap 项/内链断裂会在 `seo:verify` 阶段失败。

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
