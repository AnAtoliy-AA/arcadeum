# Wiki pages

These Markdown files are the source of the GitHub wiki at https://github.com/AnAtoliy-AA/arcadeum/wiki. The wiki pages are short guides that point to the long documents in [`docs/`](../README.md); do not copy long text into them.

- Links between wiki pages use the wiki syntax `[[Text|Page-Name]]`, which GitHub renders in the wiki. Links to repository files are absolute links to the `develop` branch, because relative repository paths do not resolve in the wiki.
- Page file names match wiki page names: `Home.md`, `Getting-started.md`, and so on. `_Sidebar.md` is the wiki sidebar.

## Publishing

GitHub creates the wiki git repository (`https://github.com/AnAtoliy-AA/arcadeum.wiki.git`) only after the first page is saved once in the GitHub UI. After that:

```bash
git clone https://github.com/AnAtoliy-AA/arcadeum.wiki.git /path/outside/the/repo/arcadeum.wiki
cp docs/wiki/*.md /path/outside/the/repo/arcadeum.wiki/   # then delete this README.md copy there
cd /path/outside/the/repo/arcadeum.wiki && git add -A && git commit -m "docs: sync wiki from docs/wiki" && git push
```

Edit the files in `docs/wiki` through a normal PR, then sync. Do not edit pages in the wiki UI, or the next sync overwrites them.
