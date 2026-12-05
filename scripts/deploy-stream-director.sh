#!/usr/bin/env bash
# Build and (re)start the 24/7 stream director (apps/stream-director) as a
# systemd unit on the OCI VM. Run by deploy-oci-dev.yml / deploy-oci.yml over
# SSH from an up-to-date checkout; safe to run by hand.
#
#   DEPLOY_DIR=/opt/arcadeum-dev STREAM_UNIT=arcadeum-stream-dev \
#     bash scripts/deploy-stream-director.sh
#
# Rules:
#  - The env file (/etc/<unit>/stream.env) is OWNER-MANAGED. This script never
#    creates, edits or prints it. Missing file = not set up yet: skip (exit 0).
#  - Build into dist.next first; the running service is untouched if it fails.
#  - After the restart the health endpoint must answer (STREAM_STATUS_PORT,
#    default 9477). Otherwise the previous build is restored and restarted,
#    and the deploy fails.
set -euo pipefail

DEPLOY_DIR="${DEPLOY_DIR:?DEPLOY_DIR is required}"
UNIT="${STREAM_UNIT:-arcadeum-stream}"
ENV_FILE="${STREAM_ENV_FILE:-/etc/${UNIT}/stream.env}"
SERVICE_USER="${STREAM_SERVICE_USER:-$(id -un)}"
HEALTH_TIMEOUT="${STREAM_HEALTH_TIMEOUT:-90}"
APP_DIR="$DEPLOY_DIR/apps/stream-director"
UNIT_SRC="$APP_DIR/systemd/arcadeum-stream.service"
UNIT_DST="/etc/systemd/system/${UNIT}.service"

log() { echo "==> [stream] $*"; }

if ! sudo test -f "$ENV_FILE"; then
  log "$ENV_FILE not found: the stream is not set up on this host yet, skipping."
  log "One-time setup: see apps/stream-director/README.md (Deploy section)."
  exit 0
fi

# Only the status port is read from the env file; the file is never printed.
PORT="$(sudo sed -n 's/^[[:space:]]*STREAM_STATUS_PORT=[\"'\'']*\([0-9]\{2,5\}\).*/\1/p' "$ENV_FILE" | tail -n 1)"

for bin in ffmpeg xvfb-run pulseaudio node; do
  if ! command -v "$bin" >/dev/null 2>&1; then
    echo "ERROR: $bin is not installed. Run the stream section of scripts/setup-vm.sh first."
    exit 1
  fi
done

cd "$DEPLOY_DIR"

log "Building $APP_DIR (dist.next)..."
rm -rf "$APP_DIR/dist.next"
pnpm --filter stream-director exec tsc -p tsconfig.build.json --outDir dist.next
test -f "$APP_DIR/dist.next/index.js"

# Chromium matching the installed playwright version (no-op when present).
# System libraries come from scripts/setup-vm.sh (needs sudo, done once).
log "Ensuring Playwright Chromium..."
pnpm --filter stream-director exec playwright install chromium

log "Installing/refreshing $UNIT_DST (user: $SERVICE_USER)..."
RENDERED="$(mktemp)"
trap 'rm -f "$RENDERED"' EXIT
sed \
  -e "s|^User=.*|User=${SERVICE_USER}|" \
  -e "s|^WorkingDirectory=.*|WorkingDirectory=${DEPLOY_DIR}|" \
  -e "s|^EnvironmentFile=.*|EnvironmentFile=${ENV_FILE}|" \
  -e "s|^ExecStart=.*|ExecStart=${APP_DIR}/run.sh|" \
  -e "s|/var/lib/arcadeum-stream|/var/lib/${UNIT}|g" \
  -e "s|^StateDirectory=.*|StateDirectory=${UNIT}|" \
  "$UNIT_SRC" > "$RENDERED"
if ! sudo cmp -s "$RENDERED" "$UNIT_DST"; then
  sudo install -m 0644 "$RENDERED" "$UNIT_DST"
  sudo systemctl daemon-reload
  log "Unit file updated."
fi
sudo systemctl enable "$UNIT" >/dev/null 2>&1 || true

healthy() {
  if [ -z "$PORT" ]; then
    # No STREAM_STATUS_PORT in the env file: "still active after 20 s" is the
    # best available signal (systemd restarts a crashing unit).
    sleep 20
    sudo systemctl is-active --quiet "$UNIT"
    return
  fi
  local deadline=$((SECONDS + HEALTH_TIMEOUT))
  while [ "$SECONDS" -lt "$deadline" ]; do
    if [ "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:${PORT}/" || true)" = "200" ]; then
      return 0
    fi
    sleep 3
  done
  return 1
}

log "Switching to the new build and restarting $UNIT..."
rm -rf "$APP_DIR/dist.prev"
if [ -d "$APP_DIR/dist" ]; then mv "$APP_DIR/dist" "$APP_DIR/dist.prev"; fi
mv "$APP_DIR/dist.next" "$APP_DIR/dist"
sudo systemctl restart "$UNIT"

if healthy; then
  if [ -n "$PORT" ]; then log "Healthy (localhost:$PORT)."; else log "Healthy (systemd active)."; fi
  sudo journalctl -u "$UNIT" -n 15 --no-pager -o cat || true
  exit 0
fi

echo "ERROR: $UNIT did not become healthy within ${HEALTH_TIMEOUT}s."
sudo journalctl -u "$UNIT" -n 60 --no-pager -o cat || true
if [ -d "$APP_DIR/dist.prev" ]; then
  log "Rolling back to the previous build..."
  rm -rf "$APP_DIR/dist.failed"
  mv "$APP_DIR/dist" "$APP_DIR/dist.failed"
  mv "$APP_DIR/dist.prev" "$APP_DIR/dist"
  sudo systemctl restart "$UNIT"
  if healthy; then
    log "Previous build is running again."
  else
    echo "ERROR: the previous build is not healthy either."
  fi
else
  log "No previous build to roll back to: stopping $UNIT so it does not crash-loop."
  sudo systemctl stop "$UNIT" || true
fi
exit 1
