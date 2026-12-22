import { execFileSync } from 'node:child_process';

let shallow: boolean | undefined;

/**
 * 判断当前构建是否处于 git 浅克隆环境。
 * 浅克隆下 git log 只能看到截断后的提交，无法得到页面真实的最近更新时间，
 * 此时应省略 lastmod / dateModified，而不是伪造日期。
 */
export function isShallowGitClone(): boolean {
  if (shallow !== undefined) return shallow;

  try {
    const out = execFileSync('git', ['rev-parse', '--is-shallow-repository'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    shallow = out.trim() === 'true';
  } catch {
    // 没有 git 环境（如源码压缩包构建）时同样视为无法确认
    shallow = true;
  }

  return shallow;
}
