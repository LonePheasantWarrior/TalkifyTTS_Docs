import { Shot } from '@/components/Shot';
import { WebShot } from '@/components/WebShot';

/**
 * 手册里用到的截图位。统一在这里声明，MDX 中只写无属性标签：
 * 1) 搜索索引不会把组件属性当正文收录；
 * 2) 后续替换截图只需放文件到 public/screenshots/app/ 或 provider/，无需改文案。
 *
 * 图片统一为 WebP（应用截图宽 720px、网页截图宽 1500px），兼顾清晰度与加载速度。
 */

export function ShotHome() {
  return (
    <Shot
      src="/screenshots/app/home.webp"
      alt="Talkify 主界面：当前供应商、文本输入、默认音色与播放按钮"
      caption="主界面一览：当前供应商、输入要合成的文本、选择默认音色、播放"
      size="md"
    />
  );
}

export function ShotNotification() {
  return (
    <Shot
      src="/screenshots/app/permission-notification.webp"
      alt="Talkify 首次启动时的通知权限申请弹窗"
      caption="通知权限：朗读时在通知栏显示运行状态"
    />
  );
}

export function ShotBackground() {
  return (
    <Shot
      src="/screenshots/app/permission-background.webp"
      alt="Talkify 首次启动时的允许后台运行权限申请弹窗"
      caption="后台运行：避免电池优化中断朗读"
    />
  );
}

export function ShotSetup() {
  return (
    <Shot
      src="/screenshots/app/default-provider.webp"
      alt="Talkify 主界面顶部的「设为默认朗读引擎」提示横幅"
      caption="主界面横幅：点击后在系统文字转语音设置中选择 Talkify"
    />
  );
}

export function ShotProviders() {
  return (
    <Shot
      src="/screenshots/app/providers.webp"
      alt="Talkify 供应商选择列表：Azure、火山引擎、腾讯云、阿里云百炼、小米、MiniMax、Google、OpenAI、Fish Audio、ElevenLabs 与本地模型"
      caption="选择供应商：10 家云端服务与本地模型"
    />
  );
}

export function ShotConfigAzure() {
  return (
    <Shot
      src="/screenshots/app/config-azure.webp"
      alt="Talkify 配置编辑页：以 Azure 为例，包含默认音色、高级设置与保存配置按钮"
      caption="配置页：在「默认音色」里选声，改完点「保存配置」"
    />
  );
}

export function ShotImmersive() {
  return (
    <Shot
      src="/screenshots/app/immersive.webp"
      alt="沉浸式朗读听感页：旁白、对白、应答音色与按角色着色的试听段落"
      caption="听感：旁白、对白、应答各用各的声音"
    />
  );
}

export function ShotImmersiveAdvanced() {
  return (
    <Shot
      src="/screenshots/app/immersive-advanced.webp"
      alt="沉浸式朗读进阶设置页：用于系统朗读开关、方案名称、供应商、去供应商设置与音色分配（旁白、对白、应答音色）"
      caption="进阶设置：开启用于系统朗读，给旁白、对白、应答分配音色"
    />
  );
}

export function ShotImmersiveMore() {
  return (
    <Shot
      src="/screenshots/app/immersive-more.webp"
      alt="沉浸式朗读进阶设置下半部分：音色分配、人物配音（可选）与台词符号入口"
      caption="进阶设置下半部分：人物配音与台词符号"
    />
  );
}

export function ShotAbout() {
  return (
    <Shot
      src="/screenshots/app/about.webp"
      alt="Talkify 关于页：版本号、检查更新、用户手册、开源仓库、隐私说明、匿名使用统计开关与打赏支持"
      caption="关于页：版本、更新、用户手册、隐私与打赏入口都在这里"
    />
  );
}

/* ---------- 控制台操作示意（桌面截图） ---------- */

export function ShotKeyAliyun() {
  return (
    <WebShot
      src="/screenshots/provider/key-aliyun.webp"
      height={946}
      alt="阿里云百炼 API-KEY 管理页面，含「创建 API-KEY」按钮，账号与密钥已打码"
      caption="阿里云百炼：API-KEY 管理页创建密钥"
    />
  );
}

export function ShotKeyVolcengine() {
  return (
    <WebShot
      src="/screenshots/provider/key-volcengine.webp"
      height={880}
      alt="火山引擎语音合成体验页，右上角「API 调用」按钮与获取 API Key 入口"
      caption="火山引擎：体验页右上角「API 调用」里获取 API Key"
    />
  );
}

export function ShotKeyTencent() {
  return (
    <WebShot
      src="/screenshots/provider/key-tencent.webp"
      height={880}
      alt="腾讯云语音合成体验页，右上角「接入指引」与 SecretID、SecretKey 获取位置"
      caption="腾讯云：右上角「接入指引」获取 SecretID 与 SecretKey"
    />
  );
}

export function ShotKeyMiniMax() {
  return (
    <WebShot
      src="/screenshots/provider/key-minimax.webp"
      height={880}
      alt="MiniMax 开放平台接口密钥页面，含创建 API Key 按钮，账号与密钥已打码"
      caption="MiniMax：接口密钥页创建 API Key"
    />
  );
}

export function ShotKeyXiaomi() {
  return (
    <WebShot
      src="/screenshots/provider/key-xiaomi.webp"
      height={880}
      alt="小米 MiMo 开放平台 API Keys 页面，含创建 API Key 按钮"
      caption="小米 MiMo：API Keys 页创建密钥"
    />
  );
}

export function ShotKeyFishAudio() {
  return (
    <WebShot
      src="/screenshots/provider/key-fishaudio.webp"
      height={927}
      alt="Fish Audio API 密钥页面，含「创建 API 密钥」按钮，密钥已打码"
      caption="Fish Audio：API 密钥页创建密钥"
    />
  );
}

export function ShotKeyElevenLabs() {
  return (
    <WebShot
      src="/screenshots/provider/key-elevenlabs.webp"
      height={927}
      alt="ElevenLabs API 密钥页面，含「创建密钥」按钮，密钥已打码"
      caption="ElevenLabs：API 密钥页创建密钥"
    />
  );
}
