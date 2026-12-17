import { Shot } from '@/components/Shot';
import { WebShot } from '@/components/WebShot';

/**
 * 手册里用到的截图位。统一在这里声明，MDX 中只写无属性标签：
 * 1) 搜索索引不会把组件属性当正文收录；
 * 2) 后续替换截图只需放文件到 public/screenshots/，无需改文案。
 */

export function ShotHome() {
  return (
    <Shot
      src="/screenshots/home.jpg"
      alt="Talkify 主界面：当前模型、文本输入、声音选择与播放按钮"
      caption="主界面一览：当前模型、输入要合成的文本、选择声音、播放"
      size="md"
    />
  );
}

export function ShotSetup() {
  return (
    <Shot
      src="/screenshots/setup.jpg"
      alt="Talkify 首次启动权限引导与设为默认引擎横幅"
      request="首次启动的权限引导弹窗，或主界面顶部的「设为默认语音合成供应商」横幅"
      caption="首次启动引导与默认引擎横幅"
    />
  );
}

export function ShotProviders() {
  return (
    <Shot
      src="/screenshots/settings-providers.jpg"
      alt="Talkify 供应商选择与配置界面"
      request="供应商选择弹窗（列出 8 家云端模型与本地模型）"
      caption="系统接入后，在首页选择声音来源"
    />
  );
}

export function ShotImmersive() {
  return (
    <Shot
      src="/screenshots/immersive.jpg"
      alt="沉浸式朗读设置页：方案、旁白与对白音色、人物配音列表"
      request="沉浸式朗读设置页（方案名称、旁白音色、对白音色、人物配音列表、台词符号与「用于系统朗读」开关）"
      caption="沉浸式朗读设置页"
    />
  );
}

export function ShotStudio() {
  return (
    <Shot
      src="/screenshots/studio.jpg"
      alt="试听工作台：原文分段、彩色角色标注与试听按钮"
      request="点「试听全文」或「编辑原文」后的试听工作台（原文分段、角色颜色标记、试听此段/试听全文、批量配音按钮）"
      caption="试听工作台：先听效果，再保存方案"
    />
  );
}

export function ShotLocalModel() {
  return (
    <Shot
      src="/screenshots/local-model.jpg"
      alt="本地模型配置页：模型选择、下载进度与音色列表"
      request="本地模型配置页（选择模型 ZipVoice-Distill、下载按钮/进度与下方 12 个音色）"
      caption="本地模型配置页：下载后即可选择音色"
    />
  );
}

export function ShotAbout() {
  return (
    <Shot
      src="/screenshots/about.jpg"
      alt="Talkify 关于页：版本、开源仓库、QQ群、匿名统计开关与打赏入口"
      request="关于页整页截图（版本号、开源仓库、QQ群、匿名统计开关、隐私说明、打赏支持、检查更新）"
      caption="关于页：版本、更新、隐私与打赏入口都在这里"
    />
  );
}

/* ---------- 控制台操作示意（桌面截图） ---------- */

export function ShotKeyAliyun() {
  return (
    <WebShot
      src="/screenshots/key-aliyun.jpg"
      alt="阿里云百炼 API-KEY 管理页面，含「创建 API-KEY」按钮"
      request="阿里云百炼「API-KEY 管理」页面（露出「创建 API-KEY」按钮与密钥列表，密钥请打码）"
      caption="阿里云百炼：API-KEY 管理页创建密钥"
    />
  );
}

export function ShotKeyVolcengine() {
  return (
    <WebShot
      src="/screenshots/key-volcengine.jpg"
      alt="火山引擎语音合成体验页，右上角「API 调用」按钮与获取 API Key 入口"
      request="火山引擎语音合成体验页点击右上角「API 调用」后的弹窗（含「获取 API Key」入口，密钥请打码）"
      caption="火山引擎：体验页右上角「API 调用」里获取 API Key"
    />
  );
}

export function ShotKeyTencent() {
  return (
    <WebShot
      src="/screenshots/key-tencent.jpg"
      alt="腾讯云语音合成体验页，右上角「接入指引」与 SecretID、SecretKey 获取位置"
      request="腾讯云语音合成体验页点击右上角「接入指引」后的面板（含 SecretID、SecretKey 获取说明，密钥请打码）"
      caption="腾讯云：右上角「接入指引」获取 SecretID 与 SecretKey"
    />
  );
}

export function ShotKeyMiniMax() {
  return (
    <WebShot
      src="/screenshots/key-minimax.jpg"
      alt="MiniMax 开放平台接口密钥页面，含创建 API Key 按钮"
      request="MiniMax 开放平台「接口密钥」页面（露出创建 API Key 按钮与密钥列表，密钥请打码）"
      caption="MiniMax：接口密钥页创建 API Key"
    />
  );
}

export function ShotKeyXiaomi() {
  return (
    <WebShot
      src="/screenshots/key-xiaomi.jpg"
      alt="小米 MiMo 开放平台 API Keys 页面，含创建 API Key 按钮"
      request="小米 MiMo 开放平台「API Keys」页面（露出创建 API Key 按钮与密钥列表，密钥请打码）"
      caption="小米 MiMo：API Keys 页创建密钥"
    />
  );
}
