#!/usr/bin/env bash
# 在最近的生产工作流运行中查找并下载指定 artifact（排除当前运行）。
# 用于跨运行恢复 SEO 清单与推送状态；artifact 过期或不存在时正常退出。
#
# 用法: scripts/gh-download-artifact.sh <artifact-name> <dest-dir>
set -euo pipefail

artifact="${1:?artifact name required}"
dest="${2:?dest dir required}"
repo="${GITHUB_REPOSITORY:?GITHUB_REPOSITORY required}"
current_run="${GITHUB_RUN_ID:-0}"
workflow_file="deploy-pages.yml"

run_ids=$(gh api "repos/${repo}/actions/workflows/${workflow_file}/runs?branch=main&per_page=30" \
  --jq ".workflow_runs[] | select(.id != ${current_run}) | select(.status == \"completed\") | .id")

for run_id in $run_ids; do
  artifact_id=$(gh api "repos/${repo}/actions/runs/${run_id}/artifacts?per_page=100" \
    --jq ".artifacts[] | select(.name == \"${artifact}\" and .expired == false) | .id" | head -n1 || true)
  if [ -n "$artifact_id" ]; then
    rm -rf "$dest"
    mkdir -p "$dest"
    gh run download "$run_id" -n "$artifact" -D "$dest" --repo "$repo"
    echo "已从运行 #${run_id} 下载 artifact: ${artifact} -> ${dest}"
    exit 0
  fi
done

echo "未找到可用的 artifact: ${artifact}（首次运行或已过期），继续执行"
exit 0
