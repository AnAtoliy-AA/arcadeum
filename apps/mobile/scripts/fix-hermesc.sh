#!/bin/sh
# Safety net: make sure the Hermes compiler binaries are executable in pnpm
# monorepo setups. Since react-native 0.83, hermesc ships in the separate
# `hermes-compiler` package (not react-native/sdks/hermesc anymore). The npm
# tarball already marks it 0755, so this is normally a no-op.

ROOT="$(pwd)"
while [ ! -f "$ROOT/pnpm-workspace.yaml" ] && [ "$ROOT" != "/" ]; do
  ROOT="$(dirname "$ROOT")"
done

for DIR in "$ROOT/node_modules/.pnpm" "$ROOT/node_modules/hermes-compiler"; do
  [ -d "$DIR" ] || continue
  find "$DIR" \
    \( -path '*/hermes-compiler/hermesc/linux64-bin/hermesc' \
    -o -path '*/hermes-compiler/hermesc/osx-bin/hermesc' \) \
    -exec chmod 755 {} + 2>/dev/null
done

exit 0
