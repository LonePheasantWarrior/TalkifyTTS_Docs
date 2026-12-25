import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * verify-seo.mjs 回归测试：基于真实构建产物 out/ 的临时副本注入缺陷，
 * 断言关键 SEO 问题会以非零退出码阻止发布。
 * 运行前提：已执行 npm run build 生成 out/。
 */

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scriptPath = path.join(repoRoot, 'scripts', 'verify-seo.mjs');

function createFixture() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talkify-seo-verify-'));
  fs.cpSync(path.join(repoRoot, 'out'), path.join(dir, 'out'), { recursive: true });
  fs.cpSync(path.join(repoRoot, 'content'), path.join(dir, 'content'), { recursive: true });
  fs.copyFileSync(path.join(repoRoot, 'seo.config.json'), path.join(dir, 'seo.config.json'));
  return dir;
}

// 默认继承当前环境（与生成 out/ 的 npm run build 一致）；
// 仅在测试显式传入 overrides 时覆盖或清除指定验证码变量。
function runVerify(dir, overrides = {}) {
  const env = { ...process.env };
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined) delete env[key];
    else env[key] = value;
  }
  return spawnSync(process.execPath, [scriptPath], { cwd: dir, encoding: 'utf8', env });
}

function withMutation(mutate, overrides) {
  const dir = createFixture();
  try {
    mutate(dir);
    return runVerify(dir, overrides);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function editFile(dir, rel, transform) {
  const file = path.join(dir, rel);
  const before = fs.readFileSync(file, 'utf8');
  const after = transform(before);
  assert.notEqual(after, before, `变异未生效：${rel}`);
  fs.writeFileSync(file, after);
}

function assertFailed(result, pattern) {
  assert.notEqual(result.status, 0, '校验应失败并以非零退出');
  const output = `${result.stdout}\n${result.stderr}`;
  assert.match(output, pattern);
}

test('基线产物通过校验并生成发布清单', () => {
  const dir = createFixture();
  try {
    const result = runVerify(dir);
    assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
    assert.match(result.stdout, /0 个错误/);
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, '.seo', 'manifest.json'), 'utf8'));
    assert.ok(manifest.pages.length > 0);
    assert.ok(manifest.pages.every((page) => typeof page.htmlSha256 === 'string' && page.htmlSha256.length === 64));
    assert.equal(manifest.pages.every((page) => page.indexable || !manifest.files.sitemapSha256.includes(page.fingerprint)), true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('页面 canonical 缺失：校验失败', () => {
  const result = withMutation((dir) => {
    editFile(dir, 'out/docs/start/install/index.html', (html) =>
      html.replace(/<link rel="canonical"[^>]*\/?>/, ''),
    );
  });
  assertFailed(result, /canonical/);
});

test('sitemap 缺少尾斜杠或含非法地址：校验失败', () => {
  const noSlash = withMutation((dir) => {
    editFile(dir, 'out/sitemap.xml', (xml) =>
      xml.replace('<loc>https://talkify.private-cloud.site/docs/about/</loc>', '<loc>https://talkify.private-cloud.site/docs/about</loc>'),
    );
  });
  assertFailed(noSlash, /尾斜杠/);

  const extra = withMutation((dir) => {
    editFile(dir, 'out/sitemap.xml', (xml) =>
      xml.replace(
        '</urlset>',
        '<url><loc>https://talkify.private-cloud.site/docs/features/local/</loc></url></urlset>',
      ),
    );
  });
  assertFailed(extra, /不应收录/);
});

test('可索引页面出现 noindex：校验失败', () => {
  const result = withMutation((dir) => {
    editFile(dir, 'out/docs/help/faq/index.html', (html) =>
      html.replace('</head>', '<meta name="robots" content="noindex"/></head>'),
    );
  });
  assertFailed(result, /意外包含 noindex/);
});

test('应索引页面缺少 HTML 产物：校验失败', () => {
  const result = withMutation((dir) => {
    fs.rmSync(path.join(dir, 'out/docs/about/index.html'));
  });
  assertFailed(result, /缺少页面 HTML 产物/);
});

test('站内死链：校验失败', () => {
  const result = withMutation((dir) => {
    editFile(dir, 'out/docs/about/index.html', (html) =>
      html.replace('</body>', '<a href="/docs/not-exist/">broken</a></body>'),
    );
  });
  assertFailed(result, /站内页面链接失效/);
});

test('未配置验证码却输出验证标签：校验失败', () => {
  const result = withMutation(
    (dir) => {
      editFile(dir, 'out/index.html', (html) =>
        html.replace('</head>', '<meta name="google-site-verification" content="fake-value"/></head>'),
      );
    },
    { SEO_GOOGLE_SITE_VERIFICATION: undefined },
  );
  assertFailed(result, /未配置 google-site-verification/);
});

test('已配置验证码但首页缺少或写错标签：校验失败', () => {
  const overrides = { SEO_BAIDU_SITE_VERIFICATION: 'expected-baidu-code' };
  const missing = withMutation((dir) => {
    const file = path.join(dir, 'out/index.html');
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/<meta name="baidu-site-verification"[^>]*\/?>/g, ''));
  }, overrides);
  assertFailed(missing, /已配置 baidu-site-verification/);

  const wrong = withMutation((dir) => {
    editFile(dir, 'out/index.html', (html) =>
      html.includes('name="baidu-site-verification"')
        ? html.replace(/(<meta name="baidu-site-verification" content=")[^"]*(")/, '$1wrong-code$2')
        : html.replace('</head>', '<meta name="baidu-site-verification" content="wrong-code"/></head>'),
    );
  }, overrides);
  assertFailed(wrong, /已配置 baidu-site-verification/);
});

test('JSON-LD 非法：校验失败', () => {
  const result = withMutation((dir) => {
    editFile(dir, 'out/index.html', (html) =>
      html.replace('<script type="application/ld+json">', '<script type="application/ld+json">{invalid'),
    );
  });
  assertFailed(result, /JSON-LD 无法解析/);
});

test('首页 title 丢失核心关键词「安卓」：校验失败', () => {
  const result = withMutation((dir) => {
    editFile(dir, 'out/index.html', (html) =>
      html.replace(/(<title>[^<]*?)安卓([^<]*?<\/title>)/, '$1Android$2'),
    );
  });
  assertFailed(result, /首页标题应为|<title> 缺少核心关键词/);
});

test('首页 meta description 丢失核心关键词：校验失败', () => {
  const result = withMutation((dir) => {
    editFile(dir, 'out/index.html', (html) =>
      html.replace(/(<meta name="description" content="[^"]*?)安卓([^"]*")/, '$1Android$2'),
    );
  });
  assertFailed(result, /meta description 缺少核心关键词/);
});

test('首页 JSON-LD 缺少 keywords：校验失败', () => {
  const result = withMutation((dir) => {
    editFile(dir, 'out/index.html', (html) =>
      html.replace(/"keywords":"安卓TTS[^"]*"/, '"keywords":"无关词"'),
    );
  });
  assertFailed(result, /JSON-LD keywords 缺少核心关键词/);
});

test('输出 meta keywords：校验失败', () => {
  const result = withMutation((dir) => {
    editFile(dir, 'out/index.html', (html) =>
      html.replace('</head>', '<meta name="keywords" content="安卓,TTS"/></head>'),
    );
  });
  assertFailed(result, /不应输出 meta keywords/);
});
