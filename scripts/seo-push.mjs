#!/usr/bin/env node
/**
 * 部署后 SEO 变更通知：Bing IndexNow + 百度普通收录（可选）。
 *
 * 流程：
 * 1. 有界轮询线上首页 / sitemap.xml / robots.txt，与本次构建清单中的哈希比对，确认部署已生效
 * 2. 与上次成功发布基线比较，得到新增 / 实质更新 / 移除的 URL，并与历史待补偿项合并（同一 URL 以最新状态为准）
 * 3. 逐个核实待通知 URL 的线上响应与内容（更新页 200 且内容一致；删除页 404/410）
 * 4. IndexNow：校验 key 文件可访问后分批提交；百度：仅配置 BAIDU_PUSH_TOKEN 时提交本次变更 URL
 * 5. 无论推送成功与否都保存基线 + 各平台待补偿项；推送失败的条目保留到下次重试
 *
 * 仅使用 Node 内置模块，CI 中无需安装依赖。
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
export const BAIDU_ENDPOINT = 'https://data.zz.baidu.com/urls';
export const MAX_INDEXNOW_BATCH = 10000;

const DEFAULT_WAIT_ATTEMPTS = 18;
const DEFAULT_WAIT_INTERVAL_MS = 10_000;
const MAX_RETRY_AFTER_MS = 60_000;
const REQUEST_TIMEOUT_MS = 15_000;

function sha256(data) {
  return createHash('sha256').update(data).digest('hex');
}

function fetchBytes(fetchImpl, url) {
  return fetchImpl(url, {
    headers: { 'Cache-Control': 'no-cache' },
    cache: 'no-store',
    redirect: 'manual',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
}

async function responseHash(response) {
  const buffer = Buffer.from(await response.arrayBuffer());
  return sha256(buffer);
}

function withCacheBust(url, stamp) {
  const target = new URL(url);
  target.searchParams.set('__seo_check', String(stamp));
  return target.href;
}

function redact(text, token) {
  let result = String(text ?? '');
  if (token) result = result.split(token).join('[REDACTED]');
  result = result.replace(/token=[^&\s"']+/gi, 'token=[REDACTED]');
  return result;
}

function describeError(error, token) {
  const message = error?.message ? `${error.message}` : String(error);
  const cause = error?.cause?.message ? ` (${error.cause.message})` : '';
  return redact(`${message}${cause}`, token).slice(0, 300);
}

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** 当前构建中所有可索引页面：url -> fingerprint */
export function currentIndexablePages(manifest) {
  const result = new Map();
  for (const page of manifest.pages) {
    if (page.indexable) result.set(page.url, page.fingerprint);
  }
  return result;
}

/** 与上次发布基线比较：新增、内容变化、移除 */
export function diffManifest(baseline, current) {
  const changes = new Map();
  for (const [url, fingerprint] of current) {
    if (!(url in baseline)) {
      changes.set(url, { op: 'upsert', fingerprint, reason: 'new' });
    } else if (baseline[url] !== fingerprint) {
      changes.set(url, { op: 'upsert', fingerprint, reason: 'updated' });
    }
  }
  for (const url of Object.keys(baseline)) {
    if (!current.has(url)) changes.set(url, { op: 'delete', reason: 'removed' });
  }
  return changes;
}

/**
 * 合并历史待补偿项与本次差异：同一 URL 以最新状态为准。
 * - 页面已不在当前可索引集合：丢弃遗留的 upsert（不再推送已删除/已 noindex 的页面）
 * - 页面仍在当前集合：丢弃遗留的 delete（页面已恢复，不应通知删除）
 */
export function mergePending(priorPending, changes, current) {
  const merged = { ...(priorPending ?? {}) };
  for (const [url, change] of changes) {
    merged[url] = change;
  }
  for (const [url, entry] of Object.entries(merged)) {
    if (entry.op === 'upsert' && !current.has(url)) delete merged[url];
    if (entry.op === 'delete' && current.has(url)) delete merged[url];
  }
  return merged;
}

export function chunk(list, size) {
  const batches = [];
  for (let i = 0; i < list.length; i += size) batches.push(list.slice(i, i + size));
  return batches;
}

/**
 * 有界轮询线上首页 / sitemap.xml / robots.txt，直到与构建清单中的哈希一致。
 * 用于确认本次部署已经生效，避免推送新旧混杂的 URL。
 */
export async function verifyDeployment({
  siteUrl,
  manifest,
  fetchImpl,
  sleep = defaultSleep,
  attempts = DEFAULT_WAIT_ATTEMPTS,
  intervalMs = DEFAULT_WAIT_INTERVAL_MS,
  log = () => {},
  now = () => Date.now(),
}) {
  const home = manifest.pages.find((page) => page.url === `${siteUrl}/`);
  if (!home) throw new Error('manifest 缺少首页记录，无法核验线上版本');

  const targets = [
    { label: '首页', url: `${siteUrl}/`, expected: home.htmlSha256 },
    { label: 'sitemap.xml', url: `${siteUrl}/sitemap.xml`, expected: manifest.files.sitemapSha256 },
    { label: 'robots.txt', url: `${siteUrl}/robots.txt`, expected: manifest.files.robotsSha256 },
  ];

  let lastProblem = '尚未核验';
  for (let attempt = 1; attempt <= Math.max(1, attempts); attempt += 1) {
    lastProblem = '';
    const stamp = `${now()}-${attempt}`;
    for (const target of targets) {
      try {
        const response = await fetchBytes(fetchImpl, withCacheBust(target.url, stamp));
        if (response.status !== 200) {
          lastProblem = `${target.label} 返回 HTTP ${response.status}`;
          break;
        }
        const actual = await responseHash(response);
        if (actual !== target.expected) {
          lastProblem = `${target.label} 内容与本次构建不一致（线上可能仍是旧版本）`;
          break;
        }
      } catch (error) {
        lastProblem = `${target.label} 请求失败：${describeError(error)}`;
        break;
      }
    }
    if (!lastProblem) return { ok: true };
    if (attempt < attempts) {
      log(`等待线上发布生效（第 ${attempt}/${attempts} 次）：${lastProblem}`);
      await sleep(intervalMs);
    }
  }
  return { ok: false, reason: lastProblem };
}

/** 核实待通知 URL 的线上真实状态 */
async function verifyTargets({ siteUrl, manifest, entries, fetchImpl, now = () => Date.now() }) {
  const pageByUrl = new Map(manifest.pages.map((page) => [page.url, page]));
  const result = new Map(); // url -> { action: 'send'|'defer'|'skip', op, reason? }

  for (const [url, entry] of Object.entries(entries)) {
    const stamp = now();
    try {
      const response = await fetchBytes(fetchImpl, withCacheBust(url, stamp));
      if (entry.op === 'upsert') {
        const local = pageByUrl.get(url);
        if (!local) {
          result.set(url, { op: entry.op, action: 'defer', reason: '当前清单中没有该页面' });
          continue;
        }
        if (response.status !== 200) {
          result.set(url, { op: entry.op, action: 'defer', reason: `线上返回 HTTP ${response.status}` });
          continue;
        }
        const actual = await responseHash(response);
        if (actual !== local.htmlSha256) {
          result.set(url, { op: entry.op, action: 'defer', reason: '线上页面内容与本次构建不一致' });
          continue;
        }
        result.set(url, { op: entry.op, action: 'send' });
      } else {
        if (response.status === 404 || response.status === 410) {
          result.set(url, { op: entry.op, action: 'send' });
        } else if (response.status === 200) {
          // 旧地址仍在返回 200：不能报删除，交由 canonical / noindex 策略处理
          result.set(url, { op: entry.op, action: 'skip', reason: '旧地址线上仍返回 200，不报删除' });
        } else {
          result.set(url, { op: entry.op, action: 'defer', reason: `线上返回 HTTP ${response.status}` });
        }
      }
    } catch (error) {
      result.set(url, { op: entry.op, action: 'defer', reason: `请求失败：${describeError(error)}` });
    }
  }
  return result;
}

function parseRetryAfter(value) {
  if (!value) return null;
  const seconds = Number(value);
  if (Number.isFinite(seconds) && seconds >= 0) return Math.min(seconds * 1000, MAX_RETRY_AFTER_MS);
  const date = Date.parse(value);
  if (!Number.isNaN(date)) return Math.max(0, Math.min(date - Date.now(), MAX_RETRY_AFTER_MS));
  return null;
}

async function postIndexNowBatch({
  urls,
  host,
  key,
  keyLocation,
  fetchImpl,
  endpoint,
  retryAttempts,
  retryDelayMs,
  sleep,
  log,
}) {
  const body = JSON.stringify({ host, key, keyLocation, urlList: urls });
  let lastError = '';

  for (let attempt = 1; attempt <= retryAttempts; attempt += 1) {
    let response;
    try {
      response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body,
        redirect: 'manual',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      lastError = describeError(error);
      if (attempt < retryAttempts) {
        await sleep(retryDelayMs * 2 ** (attempt - 1));
        continue;
      }
      return { kind: 'retryable', error: lastError };
    }

    const status = response.status;
    if (status === 200) return { kind: 'accepted', status };
    if (status === 202) return { kind: 'accepted-key-unverified', status };
    if ([400, 403, 422].includes(status)) {
      const text = await response.text().catch(() => '');
      return { kind: 'fatal', status, message: redact(text.slice(0, 200), key) };
    }
    if (status === 429 || status >= 500) {
      lastError = `HTTP ${status}`;
      if (attempt < retryAttempts) {
        const wait = parseRetryAfter(response.headers?.get?.('retry-after')) ?? retryDelayMs * 2 ** (attempt - 1);
        log(`IndexNow 返回 ${status}，${Math.ceil(wait / 1000)} 秒后重试（第 ${attempt}/${retryAttempts} 次）`);
        await sleep(wait);
        continue;
      }
      return { kind: 'retryable', status, error: lastError };
    }
    return { kind: 'fatal', status, message: `unexpected status ${status}` };
  }
  return { kind: 'retryable', error: lastError || 'retry exhausted' };
}

async function sendBaiduBatch({ token, siteUrl, urls, fetchImpl, endpoint }) {
  const requestUrl = `${endpoint}?site=${encodeURIComponent(siteUrl)}&token=${encodeURIComponent(token)}`;
  let response;
  try {
    response = await fetchImpl(requestUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: urls.join('\n'),
      redirect: 'manual',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    return { kind: 'error', status: 0, message: describeError(error, token) };
  }

  const text = await response.text().catch(() => '');
  if (response.status !== 200) {
    return { kind: 'error', status: response.status, message: redact(text.slice(0, 200), token) };
  }
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return { kind: 'error', status: 200, message: '响应不是合法 JSON' };
  }
  if (typeof body.success !== 'number') {
    return { kind: 'error', status: 200, message: redact(JSON.stringify(body).slice(0, 200), token), body };
  }
  return { kind: 'ok', status: 200, body };
}

function normalizePriorState(priorState, siteUrl) {
  if (!priorState) return null;
  if (priorState.siteUrl && priorState.siteUrl !== siteUrl) {
    throw new Error(`状态文件的站点 ${priorState.siteUrl} 与本次构建 ${siteUrl} 不一致`);
  }
  const baseline = priorState.baseline && typeof priorState.baseline === 'object' ? priorState.baseline : null;
  const pending = priorState.pending && typeof priorState.pending === 'object' ? priorState.pending : {};
  return {
    baseline,
    pending: {
      indexnow: pending.indexnow && typeof pending.indexnow === 'object' ? pending.indexnow : {},
      baidu: pending.baidu && typeof pending.baidu === 'object' ? pending.baidu : {},
    },
    meta: priorState.meta && typeof priorState.meta === 'object' ? priorState.meta : {},
  };
}

/**
 * 执行一次推送决策。
 * 返回 { exitCode, state, summary }：
 * - exitCode 0：成功 / 无变更 / 首次建立基线
 * - exitCode 3：线上版本尚未与本次构建一致（暂缓推送，基线不推进）
 * - exitCode 1：推送失败（状态中保留待补偿项）
 */
export async function runPush(options) {
  const {
    manifest,
    priorState: rawPriorState = null,
    token = process.env.BAIDU_PUSH_TOKEN?.trim() || '',
    fetchImpl = globalThis.fetch,
    sleep = defaultSleep,
    waitAttempts = DEFAULT_WAIT_ATTEMPTS,
    waitIntervalMs = DEFAULT_WAIT_INTERVAL_MS,
    retryAttempts = 3,
    retryDelayMs = 1000,
    log = () => {},
    nowDate = () => new Date(),
    nowMs = () => Date.now(),
    indexNowEndpoint = INDEXNOW_ENDPOINT,
    baiduEndpoint = BAIDU_ENDPOINT,
    maxIndexNowBatch = MAX_INDEXNOW_BATCH,
  } = options;

  const siteUrl = manifest.siteUrl.replace(/\/+$/, '');
  const host = new URL(siteUrl).host;
  const state = normalizePriorState(rawPriorState, siteUrl);
  const nowIso = () => nowDate().toISOString();

  // 1. 线上部署核验
  const deployed = await verifyDeployment({
    siteUrl,
    manifest,
    fetchImpl,
    sleep,
    attempts: waitAttempts,
    intervalMs: waitIntervalMs,
    log,
    now: nowMs,
  });
  if (!deployed.ok) {
    return {
      exitCode: 3,
      state: rawPriorState,
      summary: { status: 'deployment-pending', reason: deployed.reason },
    };
  }

  const current = currentIndexablePages(manifest);
  const isFirstBaseline = !state?.baseline;
  const baseline = state?.baseline ?? {};
  const changes = isFirstBaseline ? new Map() : diffManifest(baseline, current);

  let indexnowPending = mergePending(state?.pending.indexnow, changes, current);
  // 百度普通收录只提交仍有效且应被收录的页面，不推送已移除页面
  const baiduChanges = new Map([...changes].filter(([, change]) => change.op === 'upsert'));
  let baiduPending = token ? mergePending(state?.pending.baidu, baiduChanges, current) : { ...(state?.pending.baidu ?? {}) };

  const summary = {
    status: 'ok',
    firstBaseline: isFirstBaseline,
    changes: changes.size,
    added: [...changes.values()].filter((c) => c.reason === 'new').length,
    updated: [...changes.values()].filter((c) => c.reason === 'updated').length,
    removed: [...changes.values()].filter((c) => c.op === 'delete').length,
    indexnowSent: 0,
    indexnowStatus: null,
    baiduSent: 0,
    baiduConfigured: Boolean(token),
    skippedDeletes: [],
    deferred: [],
    errors: [],
  };

  if (isFirstBaseline && Object.keys(indexnowPending).length === 0 && Object.keys(baiduPending).length === 0) {
    const nextState = {
      version: 1,
      siteUrl,
      updatedAt: nowIso(),
      baseline: Object.fromEntries(current),
      pending: { indexnow: {}, baidu: {} },
      meta: {
        ...(state?.meta ?? {}),
        lastVerifiedAt: nowIso(),
      },
    };
    log(`首次建立发布基线：${current.size} 个可索引页面（不批量推送历史页面）`);
    return { exitCode: 0, state: nextState, summary };
  }

  // 2. 逐 URL 核实线上状态（两个平台共用同一份核实结果）
  const allPendingUrls = new Set([...Object.keys(indexnowPending), ...Object.keys(baiduPending)]);
  const verification = new Map();
  if (allPendingUrls.size > 0) {
    for (const [url, entry] of Object.entries(indexnowPending)) {
      verification.set(url, entry);
    }
    for (const [url, entry] of Object.entries(baiduPending)) {
      const existing = verification.get(url);
      if (!existing || existing.op !== 'upsert') verification.set(url, entry);
    }
  }
  const checked =
    verification.size > 0
      ? await verifyTargets({ siteUrl, manifest, entries: Object.fromEntries(verification), fetchImpl, now: nowMs })
      : new Map();

  const isSendable = (url, op) => {
    const item = checked.get(url);
    return item && item.action === 'send' && item.op === op;
  };

  // 处理明确跳过或暂缓的条目
  for (const [url, item] of checked) {
    if (item.action === 'skip' && item.op === 'delete') {
      summary.skippedDeletes.push(url);
      delete indexnowPending[url];
      delete baiduPending[url];
      log(`跳过删除通知：${url}（${item.reason}）`);
    } else if (item.action === 'defer') {
      summary.deferred.push({ url, op: item.op, reason: item.reason });
      log(`暂缓通知：${url}（${item.reason}）`);
    }
  }

  let hadFailure = false;

  // 3. IndexNow
  const indexnowSendableUrls = Object.entries(indexnowPending)
    .filter(([url, entry]) => entry.op === 'upsert' && isSendable(url, 'upsert'))
    .map(([url]) => url);
  const indexnowDeleteSendableUrls = Object.entries(indexnowPending)
    .filter(([url, entry]) => entry.op === 'delete' && isSendable(url, 'delete'))
    .map(([url]) => url);
  const indexnowTargets = [...indexnowSendableUrls, ...indexnowDeleteSendableUrls];
  const indexNowKey = manifest.indexNowKey;

  if (indexnowTargets.length > 0 && !indexNowKey) {
    hadFailure = true;
    summary.errors.push('缺少 IndexNow key 配置');
  } else if (indexnowTargets.length > 0) {
    let keyOk = false;
    const keyLocation = `${siteUrl}/${indexNowKey}.txt`;
    try {
      const keyResponse = await fetchBytes(fetchImpl, withCacheBust(keyLocation, nowMs()));
      if (keyResponse.status === 200) {
        const keyBody = (await keyResponse.text()).trim();
        keyOk = keyBody === indexNowKey;
        if (!keyOk) summary.errors.push('IndexNow key 文件内容与配置不匹配');
      } else {
        summary.errors.push(`IndexNow key 文件返回 HTTP ${keyResponse.status}`);
      }
    } catch (error) {
      summary.errors.push(`IndexNow key 文件请求失败：${describeError(error)}`);
    }

    if (keyOk) {
      let fatal = false;
      for (const batch of chunk(indexnowTargets, maxIndexNowBatch)) {
        if (fatal) break;
        const result = await postIndexNowBatch({
          urls: batch,
          host,
          key: indexNowKey,
          keyLocation,
          fetchImpl,
          endpoint: indexNowEndpoint,
          retryAttempts,
          retryDelayMs,
          sleep,
          log,
        });
        summary.indexnowStatus = result.status ?? result.kind;
        if (result.kind === 'accepted' || result.kind === 'accepted-key-unverified') {
          for (const url of batch) delete indexnowPending[url];
          summary.indexnowSent += batch.length;
          if (result.kind === 'accepted-key-unverified') {
            summary.errors.push('IndexNow 返回 202：已接收但 key 验证尚未完成，需后续在平台确认');
            log('IndexNow 返回 202：已接收但 key 验证尚未完成，单独记录待确认');
          } else {
            log(`IndexNow 已接收 ${batch.length} 个 URL`);
          }
        } else if (result.kind === 'retryable') {
          hadFailure = true;
          fatal = true;
          summary.errors.push(`IndexNow 暂时失败：${result.error ?? `HTTP ${result.status}`}，相关 URL 已保留待重试`);
        } else {
          hadFailure = true;
          fatal = true;
          summary.errors.push(`IndexNow 配置错误：HTTP ${result.status} ${result.message ?? ''}`.trim());
        }
      }
    } else {
      hadFailure = true;
      summary.indexnowStatus = 'key-invalid';
    }
  }

  // 4. 百度普通收录（仅在配置了 BAIDU_PUSH_TOKEN 时启用）
  if (token) {
    // 百度仅支持推送有效页面，丢弃删除项
    for (const [url, entry] of Object.entries(baiduPending)) {
      if (entry.op !== 'upsert') delete baiduPending[url];
    }
    const baiduSendableUrls = Object.entries(baiduPending)
      .filter(([url, entry]) => entry.op === 'upsert' && isSendable(url, 'upsert'))
      .map(([url]) => url);

    if (baiduSendableUrls.length > 0) {
      const result = await sendBaiduBatch({
        token,
        siteUrl,
        urls: baiduSendableUrls,
        fetchImpl,
        endpoint: baiduEndpoint,
      });
      if (result.kind === 'error') {
        hadFailure = true;
        summary.errors.push(`百度推送失败：${result.status ? `HTTP ${result.status} ` : ''}${result.message}`);
      } else {
        const { body } = result;
        const success = body.success;
        summary.baiduSent = success;
        if (typeof body.remain === 'number') summary.baiduRemain = body.remain;
        const rejected = new Set([...(body.not_same_site ?? []), ...(body.not_valid ?? [])]);
        if (success >= baiduSendableUrls.length) {
          for (const url of baiduSendableUrls) delete baiduPending[url];
          log(`百度已接收 ${success} 个 URL${typeof body.remain === 'number' ? `，剩余配额 ${body.remain}` : ''}`);
        } else {
          for (const url of rejected) {
            delete baiduPending[url];
          }
          const unknown = baiduSendableUrls.filter((url) => !rejected.has(url));
          if (success + rejected.size >= baiduSendableUrls.length) {
            // 拒绝项已明确（如非本站 / 无效 URL），其余视为成功
            for (const url of unknown) delete baiduPending[url];
            summary.errors.push(`百度部分成功：成功 ${success} 个，拒绝 ${rejected.size} 个（已记录拒收 URL）`);
            log(`百度部分成功：成功 ${success}，拒收 ${rejected.size}，明细已记录`);
          } else {
            // 只返回总数，无法定位失败项：不猜测、不自动重放整批
            const unresolved = unknown.map((url) => ({ url, at: nowIso() }));
            for (const url of unknown) delete baiduPending[url];
            summary.baiduUnresolved = unresolved;
            summary.errors.push(`百度返回部分成功（成功 ${success}/${baiduSendableUrls.length}），无法定位具体失败项，整批标记待人工核实，不自动重放`);
            log('百度返回部分成功且无法定位失败项：记为待人工核实，不自动重放整批');
            hadFailure = true;
          }
          if (typeof body.remain === 'number' && body.remain <= 0) summary.errors.push('百度普通收录配额已用尽');
        }
      }
    }
  } else {
    log('未配置 BAIDU_PUSH_TOKEN，跳过百度主动推送（可在站长平台提交 Sitemap）');
  }

  // 5. 保存状态：基线推进到本次已验证部署；待补偿项保留
  const previousKeyPending = Boolean(state?.meta?.indexNowKeyVerificationPending);
  let indexNowKeyVerificationPending = previousKeyPending;
  if (summary.indexnowStatus === 202) indexNowKeyVerificationPending = true;
  else if (summary.indexnowStatus === 200) indexNowKeyVerificationPending = false;

  const nextState = {
    version: 1,
    siteUrl,
    updatedAt: nowIso(),
    baseline: Object.fromEntries(current),
    pending: { indexnow: indexnowPending, baidu: baiduPending },
    meta: {
      ...(state?.meta ?? {}),
      lastVerifiedAt: nowIso(),
      lastIndexNowStatus: summary.indexnowStatus ?? state?.meta?.lastIndexNowStatus ?? null,
      indexNowKeyVerificationPending,
      ...(summary.baiduRemain !== undefined ? { baiduRemain: summary.baiduRemain } : {}),
      ...(summary.skippedDeletes.length > 0 ? { skippedDeletes: summary.skippedDeletes } : {}),
      ...(summary.baiduUnresolved ? { baiduUnresolved: [...(state?.meta?.baiduUnresolved ?? []), ...summary.baiduUnresolved] } : {}),
    },
  };

  summary.indexnowPending = Object.keys(indexnowPending).length;
  summary.baiduPending = Object.keys(baiduPending).length;
  if (summary.errors.length > 0) {
    summary.status = hadFailure ? 'failed' : 'ok';
  }

  return { exitCode: hadFailure ? 1 : 0, state: nextState, summary };
}

// ---------------- CLI ----------------

function parseArgs(argv) {
  const args = {
    manifest: '.seo/manifest.json',
    state: '.seo-state/state.json',
    stateOut: '.seo-state-next/state.json',
    waitAttempts: DEFAULT_WAIT_ATTEMPTS,
    waitIntervalMs: DEFAULT_WAIT_INTERVAL_MS,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const key = argv[i];
    const next = argv[i + 1];
    if (key === '--manifest') { args.manifest = next; i += 1; }
    else if (key === '--state') { args.state = next; i += 1; }
    else if (key === '--state-out') { args.stateOut = next; i += 1; }
    else if (key === '--wait-attempts') { args.waitAttempts = Number(next); i += 1; }
    else if (key === '--wait-interval') { args.waitIntervalMs = Number(next) * 1000; i += 1; }
    else if (key === '--help' || key === '-h') { args.help = true; }
    else { throw new Error(`未知参数：${key}`); }
  }
  return args;
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  if (args.help) {
    console.log(`用法：node scripts/seo-push.mjs [选项]
  --manifest <path>        构建清单（默认 .seo/manifest.json）
  --state <path>           上次状态（默认 .seo-state/state.json，不存在视为首次运行）
  --state-out <path>       新状态输出（默认 .seo-state-next/state.json）
  --wait-attempts <n>      线上版本核验轮询次数（默认 ${DEFAULT_WAIT_ATTEMPTS}）
  --wait-interval <sec>    轮询间隔秒数（默认 ${DEFAULT_WAIT_INTERVAL_MS / 1000}）
环境变量：
  BAIDU_PUSH_TOKEN         百度普通收录 API Token（可选，未配置时跳过百度推送）`);
    return 0;
  }

  const manifest = JSON.parse(fs.readFileSync(args.manifest, 'utf8'));
  if (!manifest.siteUrl || !Array.isArray(manifest.pages)) throw new Error('manifest 格式无效');
  const seoConfig = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'seo.config.json'), 'utf8'));
  manifest.indexNowKey = seoConfig.indexNowKey;

  let priorState = null;
  if (fs.existsSync(args.state)) {
    const raw = fs.readFileSync(args.state, 'utf8').trim();
    if (raw.length > 0) priorState = JSON.parse(raw); // 状态文件损坏时直接失败，避免丢失待补偿记录
  }

  const log = (message) => console.log(`[seo-push] ${message}`);
  const result = await runPush({
    manifest,
    priorState,
    log,
  });

  if (result.exitCode === 3) {
    log(`暂缓推送：${result.summary.reason}`);
    log('线上版本与本次构建尚未一致，发布基线保持不变；稍后重新运行即可补偿');
    return 3;
  }

  if (result.state) {
    const { state } = result;
    fs.mkdirSync(path.dirname(args.stateOut), { recursive: true });
    fs.writeFileSync(`${args.stateOut}.tmp`, `${JSON.stringify(state, null, 2)}\n`);
    fs.renameSync(`${args.stateOut}.tmp`, args.stateOut);
    log(`状态已写入 ${args.stateOut}`);
  }

  if (result.state) {
    const { summary } = result;
    log(
      `完成：差异 ${summary.changes} 项（新增 ${summary.added} / 更新 ${summary.updated} / 移除 ${summary.removed}），` +
        `IndexNow 提交 ${summary.indexnowSent}，百度提交 ${summary.baiduSent}，` +
        `待补偿 IndexNow ${summary.indexnowPending ?? 0}、百度 ${summary.baiduPending ?? 0}`,
    );
    for (const message of summary.errors) log(`问题：${message}`);
    for (const item of summary.deferred) log(`待重试：${item.url}（${item.reason}）`);
  }

  return result.exitCode;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then(
    (code) => process.exit(code),
    (error) => {
      console.error(`[seo-push] 执行失败：${error.message}`);
      process.exit(2);
    },
  );
}
