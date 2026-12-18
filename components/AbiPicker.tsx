import { getReleaseSnapshot } from '@/lib/release';
import { AbiPickerClient } from '@/components/AbiPickerClient';

/**
 * 服务端入口：构建静态站点时从 GitHub / Gitee 抓取最新版本、APK 文件名与下载次数，
 * 再把纯数据交给客户端选择器。
 */
export async function AbiPicker() {
  const release = await getReleaseSnapshot();
  return <AbiPickerClient release={release} />;
}
