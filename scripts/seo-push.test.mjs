import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { chunk, diffManifest, mergePending, runPush } from './seo-push.mjs';

const SITE = 'https://example.test';
const HOST = 'example.test';
const KEY = '0123456789abcdef0123456789abcdef';
const BAIDU_TOKEN = 'baidu-secret-token-xyz';

const sha = (data) => createHash('sha256').update(String(data)).digest('hex');

function makeManifest(entries, { sitemap = 'sitemap', robots = 'robots' } = {}) {
  const pages = entries.map((entry) => ({
    path: entry.path,
    url: `${SITE}${entry.path}`,
    indexable: entry.indexable !== false,
    title: `title ${entry.path}`,
    description: `desc ${entry.path}`,
    fingerprint: entry.fingerprint ?? sha(`fp:${entry.path}:${entry.html}`),
    htmlSha256: sha(entry.html),
  }));
  return {
    version: 1,
    siteUrl: SITE,
    indexNowKey: KEY,
    files: { sitemapSha256: sha(sitemap), robotsSha256: sha(robots) },
    pages,
  };
}

/** 构造构建清单与对应的线上站点内容 */
function createWorld(entries, { sitemap = 'sitemap', robots = 'robots', extraLive = {} } = {}) {
  const manifest = makeManifest(entries, { sitemap, robots });
  const live = new Map();
  for (const entry of entries) live.set(entry.path, { status: 200, body: entry.html });
  live.set('/sitemap.xml', { status: 200, body: sitemap });
  live.set('/robots.txt', { status: 200, body: robots });
  live.set(`/${KEY}.txt`, { status: 200, body: KEY });
  for (const [key, value] of Object.entries(extraLive)) live.set(key, value);
  return { manifest, live };
}

function createFetch({ live, indexNow = [], baidu = [] }) {
  const calls = { indexnow: [], baidu: [], gets: [] };
  const fetchImpl = async (url, init = {}) => {
    const target = new URL(url);
    if (target.host === HOST) {
      calls.gets.push(target.pathname);
      const item = live.get(target.pathname);
      if (!item) return new Response('not found', { status: 404 });
      if (item.throw) throw new Error(item.throw);
      return new Response(item.body, { status: item.status ?? 200 });
    }
    if (target.host === 'api.indexnow.org') {
      calls.indexnow.push({
        url,
        method: init.method || 'GET',
        headers: init.headers,
        body: init.body ? JSON.parse(init.body) : null,
      });
      const next = indexNow.shift() ?? { status: 200 };
      if (next.throw) throw new Error(next.throw);
      return new Response(next.body ?? '', { status: next.status ?? 200, headers: next.headers ?? {} });
    }
    if (target.host === 'data.zz.baidu.com') {
      calls.baidu.push({
        url,
        token: target.searchParams.get('token'),
        site: target.searchParams.get('site'),
        body: init.body,
      });
      const next = baidu.shift() ?? { status: 200, json: { success: 0 } };
      if (next.throw) throw new Error(next.throw);
      return new Response(next.json !== undefined ? JSON.stringify(next.json) : next.body ?? '', {
        status: next.status ?? 200,
      });
    }
    throw new Error(`unexpected request: ${target.host}`);
  };
  return { fetchImpl, calls };
}

async function runPushTest({ manifest, live, priorState = null, indexNow = [], baidu = [], token = '', extra = {} }) {
  const logs = [];
  const { fetchImpl, calls } = createFetch({ live, indexNow, baidu });
  const result = await runPush({
    manifest,
    priorState,
    token,
    fetchImpl,
    sleep: async () => {},
    waitAttempts: 1,
    waitIntervalMs: 0,
    retryAttempts: 2,
    retryDelayMs: 0,
    log: (message) => logs.push(message),
    nowDate: () => new Date('2026-12-22T00:00:00.000Z'),
    nowMs: () => 1700000000000,
    ...extra,
  });
  return { ...result, logs, calls };
}

const baseEntries = () => [
  { path: '/', html: '<html>home v1</html>' },
  { path: '/docs/a/', html: '<html>page a v1</html>' },
  { path: '/docs/old/', html: '<html>old page v1</html>' },
];

async function baselineStateFor(entries) {
  const world = createWorld(entries);
  const first = await runPushTest({ manifest: world.manifest, live: world.live, priorState: null });
  assert.equal(first.exitCode, 0);
  return { state: first.state, ...world };
}

test('首次运行：建立发布基线，不批量推送历史页面', async () => {
  const { manifest, live } = createWorld(baseEntries());
  const result = await runPushTest({ manifest, live, priorState: null });

  assert.equal(result.exitCode, 0);
  assert.equal(result.summary.firstBaseline, true);
  assert.deepEqual(
    Object.keys(result.state.baseline).sort(),
    manifest.pages.filter((p) => p.indexable).map((p) => p.url).sort(),
  );
  assert.deepEqual(result.state.pending, { indexnow: {}, baidu: {} });
  assert.equal(result.calls.indexnow.length, 0);
  assert.equal(result.calls.baidu.length, 0);
  assert.match(result.logs.join('\n'), /首次建立发布基线/);
});

test('无变更重跑：不发送任何通知请求', async () => {
  const { state, manifest, live } = await baselineStateFor(baseEntries());
  const result = await runPushTest({ manifest, live, priorState: state });

  assert.equal(result.exitCode, 0);
  assert.equal(result.summary.changes, 0);
  assert.equal(result.calls.indexnow.length, 0);
  assert.equal(result.calls.baidu.length, 0);
  assert.deepEqual(result.state.baseline, state.baseline);
});

test('内容变化：只通知新增、实质更新与移除的页面', async () => {
  const { state: baseline, live: oldLive } = await baselineStateFor(baseEntries());
  void oldLive;

  const v2Entries = [
    { path: '/', html: '<html>home v1</html>' }, // 首页未变
    { path: '/docs/a/', html: '<html>page a v2 updated</html>' }, // 更新
    { path: '/docs/new/', html: '<html>new page v2</html>' }, // 新增
  ];
  const { manifest, live } = createWorld(v2Entries); // /docs/old/ 返回 404
  const result = await runPushTest({
    manifest,
    live,
    priorState: baseline,
    indexNow: [{ status: 200 }],
  });

  assert.equal(result.exitCode, 0);
  assert.equal(result.summary.added, 1);
  assert.equal(result.summary.updated, 1);
  assert.equal(result.summary.removed, 1);
  assert.equal(result.calls.indexnow.length, 1);
  const body = result.calls.indexnow[0].body;
  assert.equal(result.calls.indexnow[0].method, 'POST');
  assert.equal(body.host, HOST);
  assert.equal(body.key, KEY);
  assert.equal(body.keyLocation, `${SITE}/${KEY}.txt`);
  assert.deepEqual(
    [...body.urlList].sort(),
    [`${SITE}/docs/a/`, `${SITE}/docs/new/`, `${SITE}/docs/old/`].sort(),
  );
  assert.deepEqual(result.state.pending, { indexnow: {}, baidu: {} });
  assert.deepEqual(
    Object.keys(result.state.baseline).sort(),
    [`${SITE}/`, `${SITE}/docs/a/`, `${SITE}/docs/new/`].sort(),
  );
});

test('旧路径从 Sitemap 消失但线上仍返回 200：不报删除', async () => {
  const { state: baseline } = await baselineStateFor(baseEntries());
  const v2Entries = [
    { path: '/', html: '<html>home v1</html>' },
    { path: '/docs/a/', html: '<html>page a v1</html>' },
    { path: '/docs/new/', html: '<html>new page v2</html>' },
  ];
  const { manifest, live } = createWorld(v2Entries, {
    extraLive: { '/docs/old/': { status: 200, body: '<html>migrated stub still online</html>' } },
  });
  const result = await runPushTest({
    manifest,
    live,
    priorState: baseline,
    indexNow: [{ status: 200 }],
  });

  assert.equal(result.exitCode, 0);
  assert.deepEqual(result.calls.indexnow[0].body.urlList, [`${SITE}/docs/new/`]);
  assert.deepEqual(result.summary.skippedDeletes, [`${SITE}/docs/old/`]);
  assert.match(result.logs.join('\n'), /跳过删除通知/);
  assert.equal(result.state.pending.indexnow[`${SITE}/docs/old/`], undefined);
});

test('IndexNow 临时失败：重试后保留待补偿，基线推进；下次只补推待办', async () => {
  const { state: baseline } = await baselineStateFor(baseEntries());
  const v2Entries = [
    { path: '/', html: '<html>home v1</html>' },
    { path: '/docs/a/', html: '<html>page a v1</html>' },
    { path: '/docs/old/', html: '<html>old page v1</html>' },
    { path: '/docs/new/', html: '<html>new page v2</html>' },
  ];
  const { manifest, live } = createWorld(v2Entries);
  const newUrl = `${SITE}/docs/new/`;

  const failed = await runPushTest({
    manifest,
    live,
    priorState: baseline,
    indexNow: [{ status: 500 }, { status: 429, headers: { 'retry-after': '1' } }],
  });

  assert.equal(failed.exitCode, 1);
  assert.equal(failed.calls.indexnow.length, 2, '5xx 与 429 应各自重试一次（共 2 次尝试）');
  assert.equal(failed.state.baseline[newUrl], manifest.pages.find((p) => p.url === newUrl).fingerprint);
  assert.deepEqual(failed.state.pending.indexnow[newUrl].op, 'upsert');
  assert.equal(failed.summary.indexnowPending, 1);

  const retried = await runPushTest({
    manifest,
    live,
    priorState: failed.state,
    indexNow: [{ status: 200 }],
  });

  assert.equal(retried.exitCode, 0);
  assert.equal(retried.summary.changes, 0, '内容未再变化');
  assert.equal(retried.calls.indexnow.length, 1);
  assert.deepEqual(retried.calls.indexnow[0].body.urlList, [newUrl]);
  assert.deepEqual(retried.state.pending.indexnow, {});
});

test('IndexNow 400/403/422：配置错误不自动重试，保留待办并失败', async () => {
  const { state: baseline } = await baselineStateFor(baseEntries());
  const entries = [...baseEntries(), { path: '/docs/new/', html: '<html>new page v2</html>' }];
  const { manifest, live } = createWorld(entries);

  const result = await runPushTest({
    manifest,
    live,
    priorState: baseline,
    indexNow: [{ status: 422, body: 'invalid key' }],
  });

  assert.equal(result.exitCode, 1);
  assert.equal(result.calls.indexnow.length, 1);
  assert.deepEqual(Object.keys(result.state.pending.indexnow), [`${SITE}/docs/new/`]);
  assert.match(result.summary.errors.join('\n'), /IndexNow 配置错误.*422/);
});

test('IndexNow 202：记录 key 验证待确认，不当作 200 通过', async () => {
  const { state: baseline } = await baselineStateFor(baseEntries());
  const entries = [...baseEntries(), { path: '/docs/new/', html: '<html>new page v2</html>' }];
  const { manifest, live } = createWorld(entries);

  const result = await runPushTest({
    manifest,
    live,
    priorState: baseline,
    indexNow: [{ status: 202 }],
  });

  assert.equal(result.exitCode, 0);
  assert.equal(result.state.meta.lastIndexNowStatus, 202);
  assert.equal(result.state.meta.indexNowKeyVerificationPending, true);
  assert.deepEqual(result.state.pending.indexnow, {});
  assert.match(result.summary.errors.join('\n'), /202/);
});

test('IndexNow key 文件不匹配：不发送请求，保留待办', async () => {
  const { state: baseline } = await baselineStateFor(baseEntries());
  const entries = [...baseEntries(), { path: '/docs/new/', html: '<html>new page v2</html>' }];
  const { manifest, live } = createWorld(entries, {
    extraLive: { [`/${KEY}.txt`]: { status: 200, body: 'some-other-key' } },
  });

  const result = await runPushTest({ manifest, live, priorState: baseline });

  assert.equal(result.exitCode, 1);
  assert.equal(result.calls.indexnow.length, 0);
  assert.deepEqual(Object.keys(result.state.pending.indexnow), [`${SITE}/docs/new/`]);
  assert.match(result.summary.errors.join('\n'), /key 文件内容与配置不匹配/);
});

test('分批与响应处理：按批量上限拆分 IndexNow 请求', async () => {
  assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);

  const { state: baseline } = await baselineStateFor(baseEntries());
  const entries = [
    ...baseEntries(),
    { path: '/docs/n1/', html: '<html>n1</html>' },
    { path: '/docs/n2/', html: '<html>n2</html>' },
    { path: '/docs/n3/', html: '<html>n3</html>' },
  ];
  const { manifest, live } = createWorld(entries);
  const result = await runPushTest({
    manifest,
    live,
    priorState: baseline,
    indexNow: [{ status: 200 }, { status: 200 }],
    extra: { maxIndexNowBatch: 2 },
  });

  assert.equal(result.exitCode, 0);
  assert.equal(result.calls.indexnow.length, 2);
  assert.deepEqual(result.calls.indexnow.map((call) => call.body.urlList.length), [2, 1]);
  assert.equal(result.summary.indexnowSent, 3);
  assert.deepEqual(result.state.pending.indexnow, {});
});

test('未配置百度 Token：跳过百度推送且不积累百度待办', async () => {
  const { state: baseline } = await baselineStateFor(baseEntries());
  const entries = [...baseEntries(), { path: '/docs/new/', html: '<html>new page v2</html>' }];
  const { manifest, live } = createWorld(entries);

  const result = await runPushTest({
    manifest,
    live,
    priorState: baseline,
    indexNow: [{ status: 200 }],
  });

  assert.equal(result.exitCode, 0);
  assert.equal(result.calls.baidu.length, 0);
  assert.deepEqual(result.state.pending.baidu, {});
  assert.match(result.logs.join('\n'), /未配置 BAIDU_PUSH_TOKEN/);
});

test('百度推送成功：只推送有效页面，不泄露 Token', async () => {
  const { state: baseline } = await baselineStateFor(baseEntries());
  const v2Entries = [
    { path: '/', html: '<html>home v1</html>' },
    { path: '/docs/a/', html: '<html>page a v2</html>' },
    { path: '/docs/new/', html: '<html>new page v2</html>' },
  ];
  const { manifest, live } = createWorld(v2Entries);
  const result = await runPushTest({
    manifest,
    live,
    priorState: baseline,
    token: BAIDU_TOKEN,
    indexNow: [{ status: 200 }],
    baidu: [{ status: 200, json: { remain: 87, success: 2 } }],
  });

  assert.equal(result.exitCode, 0);
  assert.equal(result.calls.baidu.length, 1);
  assert.equal(result.calls.baidu[0].token, BAIDU_TOKEN);
  assert.equal(result.calls.baidu[0].site, SITE);
  assert.deepEqual(
    result.calls.baidu[0].body.split('\n').sort(),
    [`${SITE}/docs/a/`, `${SITE}/docs/new/`].sort(),
    '已移除页面不进入百度普通收录推送',
  );
  assert.equal(result.summary.baiduSent, 2);
  assert.equal(result.state.meta.baiduRemain, 87);
  assert.deepEqual(result.state.pending.baidu, {});
  assert.equal(result.logs.join('\n').includes(BAIDU_TOKEN), false);
  assert.equal(JSON.stringify(result.summary).includes(BAIDU_TOKEN), false);
});

test('百度部分成功且能定位拒收项：记录明细并清理待办', async () => {
  const { state: baseline } = await baselineStateFor(baseEntries());
  const entries = [
    ...baseEntries(),
    { path: '/docs/new/', html: '<html>new page v2</html>' },
  ];
  const { manifest, live } = createWorld(entries);
  const newUrl = `${SITE}/docs/new/`;
  const result = await runPushTest({
    manifest,
    live,
    priorState: baseline,
    token: BAIDU_TOKEN,
    indexNow: [{ status: 200 }],
    baidu: [{ status: 200, json: { remain: 10, success: 0, not_valid: [newUrl] } }],
  });

  assert.equal(result.exitCode, 0);
  assert.deepEqual(result.state.pending.baidu, {});
  assert.match(result.summary.errors.join('\n'), /百度部分成功/);
});

test('百度部分成功但无法定位失败项：标记待人工核实，不自动重放整批', async () => {
  const { state: baseline } = await baselineStateFor(baseEntries());
  const entries = [
    ...baseEntries(),
    { path: '/docs/n1/', html: '<html>n1</html>' },
    { path: '/docs/n2/', html: '<html>n2</html>' },
  ];
  const { manifest, live } = createWorld(entries);
  const result = await runPushTest({
    manifest,
    live,
    priorState: baseline,
    token: BAIDU_TOKEN,
    indexNow: [{ status: 200 }],
    baidu: [{ status: 200, json: { remain: 10, success: 1 } }],
  });

  assert.equal(result.exitCode, 1);
  assert.deepEqual(result.state.pending.baidu, {});
  assert.equal(result.state.meta.baiduUnresolved.length, 2, '无法定位成功项时整批记为待核实');
  assert.match(result.summary.errors.join('\n'), /待人工核实/);
  assert.equal(result.summary.baiduSent, 1);

  const rerun = await runPushTest({
    manifest,
    live,
    priorState: result.state,
    token: BAIDU_TOKEN,
  });
  assert.equal(rerun.calls.baidu.length, 0, '未知明细的批次不得自动重放');
  assert.equal(rerun.calls.indexnow.length, 0);
});

test('百度推送失败：保留待办并脱敏错误信息，下次重试成功', async () => {
  const { state: baseline } = await baselineStateFor(baseEntries());
  const entries = [...baseEntries(), { path: '/docs/new/', html: '<html>new page v2</html>' }];
  const { manifest, live } = createWorld(entries);
  const newUrl = `${SITE}/docs/new/`;

  const failed = await runPushTest({
    manifest,
    live,
    priorState: baseline,
    token: BAIDU_TOKEN,
    indexNow: [{ status: 200 }],
    baidu: [{ throw: `connect failed token=${BAIDU_TOKEN}` }],
  });

  assert.equal(failed.exitCode, 1);
  assert.equal(failed.state.pending.baidu[newUrl].op, 'upsert');
  assert.equal(JSON.stringify(failed.summary).includes(BAIDU_TOKEN), false);
  assert.equal(failed.logs.join('\n').includes(BAIDU_TOKEN), false);

  const retried = await runPushTest({
    manifest,
    live,
    priorState: failed.state,
    token: BAIDU_TOKEN,
    baidu: [{ status: 200, json: { remain: 50, success: 1 } }],
  });
  assert.equal(retried.exitCode, 0);
  assert.equal(retried.calls.baidu.length, 1);
  assert.equal(retried.calls.baidu[0].body, newUrl);
  assert.deepEqual(retried.state.pending.baidu, {});
});

test('线上版本尚未一致：暂缓推送，不推进基线', async () => {
  const { state: baseline } = await baselineStateFor(baseEntries());
  const v2Entries = [
    { path: '/', html: '<html>home v2</html>' },
    { path: '/docs/a/', html: '<html>page a v1</html>' },
    { path: '/docs/old/', html: '<html>old page v1</html>' },
  ];
  const { manifest } = createWorld(v2Entries);
  const oldEntries = baseEntries();
  const { live: staleLive } = createWorld(oldEntries);

  const result = await runPushTest({
    manifest,
    live: staleLive,
    priorState: baseline,
    extra: { waitAttempts: 3, waitIntervalMs: 0 },
  });

  assert.equal(result.exitCode, 3);
  assert.equal(result.summary.status, 'deployment-pending');
  assert.deepEqual(result.state, baseline, '基线保持不变');
  assert.equal(result.calls.indexnow.length, 0);
  assert.equal(result.calls.baidu.length, 0);
  assert.equal(result.logs.filter((line) => line.startsWith('等待线上发布生效')).length, 2);
});

test('sitemap 尚为旧版本：同样暂缓推送', async () => {
  const { state: baseline } = await baselineStateFor(baseEntries());
  const entries = [...baseEntries(), { path: '/docs/new/', html: '<html>new page v2</html>' }];
  const { manifest, live } = createWorld(entries); // live sitemap 与 manifest 一致
  live.set('/sitemap.xml', { status: 200, body: 'old sitemap' });

  const result = await runPushTest({ manifest, live, priorState: baseline });

  assert.equal(result.exitCode, 3);
  assert.match(result.summary.reason, /sitemap\.xml/);
  assert.deepEqual(result.state, baseline);
});

test('待补偿合并：同一 URL 以最新状态为准（删除/恢复/回滚）', () => {
  const current = new Map([[`${SITE}/docs/x/`, 'fp-new']]);

  assert.deepEqual(
    mergePending({ [`${SITE}/docs/x/`]: { op: 'upsert', fingerprint: 'fp-old' } }, new Map(), current),
    { [`${SITE}/docs/x/`]: { op: 'upsert', fingerprint: 'fp-old' } },
    '未变化时保留历史待办',
  );
  assert.deepEqual(
    mergePending(
      { [`${SITE}/docs/x/`]: { op: 'upsert', fingerprint: 'fp-old' } },
      diffManifest({ [`${SITE}/docs/x/`]: 'fp-old' }, new Map()),
      new Map(),
    ),
    { [`${SITE}/docs/x/`]: { op: 'delete', reason: 'removed' } },
    '待办 upsert 后页面被移除 → 改为 delete',
  );
  assert.deepEqual(
    mergePending(
      { [`${SITE}/docs/x/`]: { op: 'delete', reason: 'removed' } },
      diffManifest({}, new Map([[`${SITE}/docs/x/`, 'fp-new']])),
      current,
    ),
    { [`${SITE}/docs/x/`]: { op: 'upsert', fingerprint: 'fp-new', reason: 'new' } },
    '待办 delete 后页面恢复 → 改为 upsert',
  );
  assert.deepEqual(
    mergePending({ [`${SITE}/docs/x/`]: { op: 'upsert', fingerprint: 'fp-old' } }, new Map(), new Map()),
    {},
    '页面已不在当前可索引集合，丢弃过期 upsert',
  );
  assert.deepEqual(
    mergePending({ [`${SITE}/docs/x/`]: { op: 'delete', reason: 'removed' } }, new Map(), current),
    {},
    '页面仍在当前集合，丢弃过期 delete',
  );
});

test('待办 upsert 期间页面被移除：下次发布改发删除通知（受控回滚）', async () => {
  const { state: baseline } = await baselineStateFor(baseEntries());
  const v2Entries = [...baseEntries(), { path: '/docs/new/', html: '<html>new page v2</html>' }];
  const newUrl = `${SITE}/docs/new/`;
  const { manifest: manifestV2, live: liveV2 } = createWorld(v2Entries);

  const failed = await runPushTest({
    manifest: manifestV2,
    live: liveV2,
    priorState: baseline,
    indexNow: [{ status: 500 }, { status: 500 }],
  });
  assert.equal(failed.exitCode, 1);
  assert.equal(failed.state.pending.indexnow[newUrl].op, 'upsert');

  // 回滚：新页面被移除，线上返回 404
  const { manifest: manifestV3, live: liveV3 } = createWorld(baseEntries());
  const rolledBack = await runPushTest({
    manifest: manifestV3,
    live: liveV3,
    priorState: failed.state,
    indexNow: [{ status: 200 }],
  });

  assert.equal(rolledBack.exitCode, 0);
  assert.equal(rolledBack.calls.indexnow.length, 1);
  assert.deepEqual(rolledBack.calls.indexnow[0].body.urlList, [newUrl]);
  assert.equal(rolledBack.state.baseline[newUrl], undefined);
  assert.deepEqual(rolledBack.state.pending.indexnow, {});
});
