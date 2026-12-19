import { getReleaseHistory } from '@/lib/release';
import { ReleaseHistoryClient } from '@/components/ReleaseHistoryClient';

/**
 * 历史版本页的数据入口：构建时汇总 GitHub / Gitee Releases，
 * 再把纯数据交给客户端组件处理搜索与逐步展开。
 */
export async function ReleaseHistory() {
  const history = await getReleaseHistory();
  return <ReleaseHistoryClient history={history} />;
}
