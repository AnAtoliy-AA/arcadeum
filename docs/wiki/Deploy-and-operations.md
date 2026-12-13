# Deploy and operations

- Branch flow: `develop` (integration), `staging` (PR title `demo: ...`), `main` (PR title `release: ...`). [Release checklist](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/releases/RELEASE_CHECKLIST.md)
- Web on the OCI VMs: immutable releases with automatic rollback and a manual rollback command: [web releases](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/deploy/web-releases.md)
- Node.js 26 on the VMs: [upgrade runbook and status](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/docs/deploy/node-upgrade.md)
- Backend, bots and stream director: GitHub Actions deploy to the OCI VMs (`deploy-oci.yml`, `deploy-oci-dev.yml`). Stream: [stream director](https://github.com/AnAtoliy-AA/arcadeum/blob/develop/apps/stream-director/README.md)
- Mobile: Expo EAS builds (`deploy-mobile.yml`)

Never put server addresses, keys or tokens in docs or the wiki.
