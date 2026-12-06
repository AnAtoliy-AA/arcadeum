# Node.js upgrade runbook (OCI VMs: 22 -> 26 LTS)

> **Status (December 2026):** the repository moved to Node.js 26 LTS in PR #1724 (`.nvmrc` 26.13.1, `engines.node` `26.x`, CI, Docker, EAS pins). Whether each OCI VM already runs Node 26 cannot be verified from the repo: confirm with `node -v` and `pm2 list` on the worker VM and the main VM, then record the result here. Until then treat the text below as the plan, not as done.

Target: **Node.js 26 LTS** ("Lithium", Active LTS since 2026-10-28, supported
until 2029-04-30). The repo pins it in `.nvmrc` and `engines.node` (`26.x`).
The VMs currently run Node 22 from NodeSource (`setup_22.x`, see
`scripts/setup-vm.sh`) under pm2.

Upgrade the **worker VM first** (one reserve process, low risk), then the
**main VM**. Run each step by hand and check its output before moving on.
This runbook is not automated on purpose.

## What changes between 22 and 26 that matters here

- **corepack is no longer bundled** (removed from Node 25+). Our VMs install
  pnpm with `npm install -g pnpm@10.34.9` (not corepack), so this does not
  block us. Globally installed npm packages (pnpm, pm2) normally survive the
  apt upgrade, but reinstall them anyway so they run against the new Node,
  and check `pnpm -v` afterwards.
- **EAS builds (apps/mobile)** do not use corepack either: `eas.json` pins
  `"node": "26.13.1"` and `"pnpm": "10.34.9"` in the shared `base` profile,
  so the EAS worker installs Node with nvm and pnpm with `npm -g install`.
  Keep these in sync with `.nvmrc` and `packageManager` when bumping.
- **Native addons must match the new ABI.** bcrypt 6 and sharp ship N-API
  prebuilds, but a fresh `pnpm install --frozen-lockfile` (plus
  `pnpm rebuild`) in every checkout is the safe path.
- `localStorage` exists as a global in Node 25+ and logs an
  `ExperimentalWarning` when read without `--localstorage-file`. It is
  harmless (`typeof localStorage` is still `'undefined'`) but shows up in logs.
- pm2 keeps the old Node binary path in its daemon until `pm2 update`.

## Inventory

| VM     | Checkout(s)                                                          | pm2 / systemd processes                                                                                                                                                                     | Health check                                                                                                                     |
| ------ | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Worker | `/opt/arcadeum`                                                      | `arcadeum-be-reserve`                                                                                                                                                                       | `pm2 describe arcadeum-be-reserve` online, logs                                                                                  |
| Main   | `/opt/arcadeum`, `/opt/arcadeum-dev`, `/opt/arcadeum-releases/web/*` | `arcadeum-be` (:4000), `arcadeum-web` (:3000), `arcadeum-tg-bot`, `task-bot`, `arcadeum-be-dev` (:4002), `arcadeum-tg-bot-dev`; systemd `arcadeum-stream` (if enabled); shorts-factory cron | `curl -fsS localhost:4000/health`, `curl -fsS -o /dev/null -w '%{http_code}' localhost:3000/`, `curl -fsS localhost:4002/health` |

Docker containers (Postiz, Temporal, their databases) run their own Node
inside their images and are **not affected** by the host Node version. Do not
restart them as part of this upgrade.

Confirm the inventory on each VM before starting: `pm2 list`,
`ls -d /opt/arcadeum*`, `systemctl list-units 'arcadeum*'`, `docker ps`.

## Blockers / preconditions

1. The PR that moves the repo to Node 26 (`.nvmrc`, `engines`, CI, Docker,
   `@types/node` 26) is merged and deployed, so the checkouts on the VMs
   already contain code verified on Node 26. Node 22 keeps running that code
   fine (pnpm only warns about `engines`), so there is no ordering race.
2. Free disk space for `pnpm install` (check `df -h /opt`).
3. Ubuntu release supported by NodeSource 26.x (Ubuntu 22.04+ / Debian 11+,
   arm64 and x64 are fine). Check with `lsb_release -a`.
4. No deploy workflow is running (`deploy-oci.yml`, `deploy-oci-dev.yml`,
   `deploy-web.yml`) while you upgrade. Pause merges to `main`/`develop` for
   the window.

## Step 0: record the current state (both VMs)

```bash
node -v            # expect v22.x
npm -v; pnpm -v; pm2 -v
which node pnpm pm2
pm2 list
pm2 save           # snapshot the process list
docker ps --format '{{.Names}}\t{{.Status}}'   # for the "unchanged" check later
```

Keep the output; you need the previous major (22) for rollback.

## Step 1: worker VM

```bash
# 1. Install Node 26 from NodeSource (replaces the nodejs apt package in place;
#    running processes keep the old binary in memory until restarted).
curl -fsSL https://deb.nodesource.com/setup_26.x | sudo -E bash -
sudo apt-get install -y nodejs
node -v            # expect v26.x
hash -r

# 2. Reinstall global CLIs against the new Node.
sudo npm install -g pnpm@10.34.9 pm2@latest
pnpm -v            # 10.34.9 (must match "packageManager" in package.json)

# 3. Rebuild dependencies / native modules in each checkout.
cd /opt/arcadeum
pnpm install --frozen-lockfile
pnpm rebuild
node -e "require('./apps/be/node_modules/bcrypt').hashSync('x', 4); console.log('bcrypt ok')"

# 4. Move the pm2 daemon onto the new Node, then restart the app.
pm2 update                                  # respawns the daemon, keeps the process list
pm2 restart arcadeum-be-reserve --update-env
pm2 save
```

Verify:

```bash
pm2 describe arcadeum-be-reserve | grep -E 'status|node.js version|restarts'
pm2 logs arcadeum-be-reserve --lines 50 --nostream   # no crash loop, no ABI errors
docker ps --format '{{.Names}}\t{{.Status}}'          # same containers, same uptime
```

Let it soak for at least 30 minutes before touching the main VM.

## Step 2: main VM

Do the same install steps, then restart **one app at a time** and verify each
before the next. That keeps downtime at roughly zero: the BE has the reserve
on the worker VM behind it, and each restart is a few seconds.

```bash
curl -fsSL https://deb.nodesource.com/setup_26.x | sudo -E bash -
sudo apt-get install -y nodejs
node -v; hash -r
sudo npm install -g pnpm@10.34.9 pm2@latest
pnpm -v

# Rebuild every checkout (prod, dev). Web releases are standalone Next.js
# builds without native addons; they do not need a reinstall.
for d in /opt/arcadeum /opt/arcadeum-dev; do
  [ -d "$d" ] || continue
  (cd "$d" && pnpm install --frozen-lockfile && pnpm rebuild)
done

pm2 update
```

Restart in this order, checking each one:

```bash
pm2 restart arcadeum-be --update-env
sleep 10 && curl -fsS localhost:4000/health && echo

pm2 restart arcadeum-web --update-env
sleep 10 && curl -fsS -o /dev/null -w '%{http_code}\n' localhost:3000/

pm2 restart arcadeum-tg-bot --update-env
pm2 restart task-bot --update-env
pm2 restart arcadeum-be-dev --update-env
sleep 10 && curl -fsS localhost:4002/health && echo
pm2 restart arcadeum-tg-bot-dev --update-env 2>/dev/null || true

# Stream director (systemd, only if enabled on this VM)
systemctl is-enabled arcadeum-stream 2>/dev/null && sudo systemctl restart arcadeum-stream

pm2 save
```

Then verify:

```bash
pm2 list                                    # all online, restart counters stable
pm2 jlist | node -e "for (const p of JSON.parse(require('fs').readFileSync(0))) console.log(p.name, p.pm2_env.node_version)"
docker ps --format '{{.Names}}\t{{.Status}}' # Postiz/Temporal unchanged
curl -fsS https://arcadeum.games/ -o /dev/null -w '%{http_code}\n'
```

Also run the shorts factory once by hand if a run is due soon
(`xvfb-run node scripts/shorts-factory/factory.js --help` is enough to check
that Playwright/Chromium starts on Node 26).

## Downtime estimate

- Worker VM: none for users (reserve process only).
- Main VM: near zero. Each `pm2 restart` takes 2-10 s per app and apps are
  restarted one at a time. During the `arcadeum-be` restart, open sockets
  reconnect (and requests fail over to the reserve on the worker VM if the
  proxy is configured for it). Telegram bots just reconnect. Total hands-on time is about
  20-30 minutes per VM, mostly `pnpm install`.

## Rollback

If an app fails to start or crash-loops on Node 26:

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y --allow-downgrades nodejs
node -v; hash -r
sudo npm install -g pnpm@10.34.9 pm2@latest
for d in /opt/arcadeum /opt/arcadeum-dev; do
  [ -d "$d" ] || continue
  (cd "$d" && pnpm install --frozen-lockfile && pnpm rebuild)
done
pm2 update
pm2 restart all --update-env
pm2 save
```

Then re-run the health checks above. Docker containers need nothing.
After the rollback, update `scripts/setup-vm.sh` only if the rollback is meant
to be permanent.
