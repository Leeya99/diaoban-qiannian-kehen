#!/usr/bin/env bash
# 华为云部署脚本（design.md 9.3）
# 本地构建 → 上传 dist 到服务器 → 重载 Nginx → 按需重启 API
#
# 用法：
#   DEPLOY_HOST=root@<公网IP> ./scripts/deploy.sh              # 只更新前端静态文件
#   DEPLOY_HOST=root@<公网IP> ./scripts/deploy.sh --with-api   # 顺带把 server/ 上传并 pm2 重启
# 可选环境变量：
#   DEPLOY_DIR=/var/www/diaoban   服务器站点目录（默认）
#   DEPLOY_PORT=22                SSH 端口（默认 22）
#   API_DIR=/opt/diaoban/server   服务器上的后端目录（--with-api 时用）
#   SKIP_BUILD=1                  跳过本地构建（用现有 dist/）
# 说明：构建在本机完成，不在服务器上 npm install / build（2 GiB 内存约束）；server/.env 只在服务器上维护，绝不上传。
set -euo pipefail

HOST="${DEPLOY_HOST:-}"
if [ -z "$HOST" ]; then
  echo "请先设置 DEPLOY_HOST=root@<公网IP>，例如：DEPLOY_HOST=root@1.2.3.4 $0" >&2
  exit 1
fi
DIR="${DEPLOY_DIR:-/var/www/diaoban}"
PORT="${DEPLOY_PORT:-22}"
API_DIR="${API_DIR:-/opt/diaoban/server}"
WITH_API=0
for arg in "$@"; do
  [ "$arg" = "--with-api" ] && WITH_API=1
done

cd "$(dirname "$0")/.."
ROOT="$(pwd)"

if [ "${SKIP_BUILD:-0}" != "1" ]; then
  echo "== 1/4 本地检查与构建 =="
  npm run check
  rm -rf dist
  npm run build
fi
[ -d dist ] || { echo "dist/ 不存在，请先 npm run build" >&2; exit 1; }

echo "== 2/4 上传 dist/ -> ${HOST}:${DIR} =="
ssh -p "$PORT" "$HOST" "mkdir -p '$DIR'"
# 先清旧文件再上传，避免旧哈希产物堆积
ssh -p "$PORT" "$HOST" "find '$DIR' -mindepth 1 -maxdepth 1 -exec rm -rf {} +"
scp -P "$PORT" -r "$ROOT"/dist/* "$HOST:$DIR/"

echo "== 3/4 重载 Nginx =="
ssh -p "$PORT" "$HOST" "nginx -t && systemctl reload nginx"

if [ "$WITH_API" = "1" ]; then
  echo "== 4/4 上传后端并重启 pm2（server/.env 保留在服务器，不覆盖）=="
  ssh -p "$PORT" "$HOST" "mkdir -p '$API_DIR'"
  for f in index.js package.json package-lock.json ecosystem.config.cjs nginx.conf.example; do
    [ -f "$ROOT/server/$f" ] && scp -P "$PORT" "$ROOT/server/$f" "$HOST:$API_DIR/"
  done
  ssh -p "$PORT" "$HOST" "cd '$API_DIR' && npm ci --omit=dev --no-audit --no-fund && (pm2 describe diaoban-api >/dev/null 2>&1 && pm2 restart diaoban-api || pm2 start ecosystem.config.cjs) && pm2 save"
  echo "提示：首次部署需在服务器 $API_DIR/.env 写入 DEEPSEEK_API_KEY（不会从本机上传）"
else
  echo "== 4/4 跳过后端（加 --with-api 可一并更新 server/）=="
fi

echo "完成：http://${HOST#*@}/"
