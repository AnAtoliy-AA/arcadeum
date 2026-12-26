/**
 * Audits web client calls against backend DTOs.
 *
 * The backend runs a global ValidationPipe with `forbidNonWhitelisted`, so any
 * body property the web client sends that the DTO does not declare is rejected
 * with HTTP 400 (the `usedUndo` bug on solo-scores/sync). This script finds
 * every `apiClient.post/put/patch(url, body)` call in apps/web, resolves the
 * static type of `body`, finds the matching `@Post/@Put/@Patch` route in
 * apps/be, and reports every body property the DTO does not declare.
 *
 * Usage (from repo root):
 *   pnpm audit:dto            # prints a report, exits 1 on any mismatch
 *   pnpm audit:dto --json     # machine readable
 *
 * Limits: bodies typed as `unknown`/index signatures and URLs built from
 * non-literal expressions are reported as "unchecked", never as OK.
 */
import * as path from 'node:path';
import * as ts from 'typescript';

interface DtoRoute {
  kind: 'body' | 'query';
  method: string;
  segments: string[];
  dtoName: string;
  dtoType: ts.Type;
  file: string;
}

interface Mismatch {
  file: string;
  line: number;
  route: string;
  dto: string;
  extraProps: string[];
}

const ROOT = path.resolve(__dirname, '..');
const HTTP_DECORATORS: Record<string, string> = {
  Get: 'GET',
  Post: 'POST',
  Put: 'PUT',
  Patch: 'PATCH',
};

function loadProgram(tsconfig: string): ts.Program {
  const configPath = path.resolve(ROOT, tsconfig);
  const read = ts.readConfigFile(configPath, ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(
    read.config,
    ts.sys,
    path.dirname(configPath),
  );
  return ts.createProgram(parsed.fileNames, {
    ...parsed.options,
    noEmit: true,
    incremental: false,
  });
}

function decoratorsOf(node: ts.Node): readonly ts.Decorator[] {
  return ts.canHaveDecorators(node) ? (ts.getDecorators(node) ?? []) : [];
}

function decoratorCall(
  dec: ts.Decorator,
): { name: string; arg: string } | undefined {
  const expr = dec.expression;
  if (!ts.isCallExpression(expr) || !ts.isIdentifier(expr.expression)) {
    return undefined;
  }
  const first = expr.arguments[0];
  return {
    name: expr.expression.text,
    arg: first && ts.isStringLiteralLike(first) ? first.text : '',
  };
}

function splitPath(url: string): string[] {
  return url
    .split('?')[0]
    .split('/')
    .filter(Boolean)
    .map((s) => (s.startsWith(':') ? ':' : s));
}

function collectBackendRoutes(program: ts.Program): DtoRoute[] {
  const checker = program.getTypeChecker();
  const routes: DtoRoute[] = [];
  for (const sf of program.getSourceFiles()) {
    if (!sf.fileName.endsWith('.controller.ts')) continue;
    if (sf.fileName.includes('node_modules')) continue;
    ts.forEachChild(sf, (node) => {
      if (!ts.isClassDeclaration(node)) return;
      const ctrl = decoratorsOf(node)
        .map(decoratorCall)
        .find((d) => d?.name === 'Controller');
      if (!ctrl) return;
      for (const member of node.members) {
        if (!ts.isMethodDeclaration(member)) continue;
        const http = decoratorsOf(member)
          .map(decoratorCall)
          .find((d) => d && HTTP_DECORATORS[d.name]);
        if (!http) continue;
        for (const param of member.parameters) {
          const decs = decoratorsOf(param).map(decoratorCall);
          const isBody = decs.some((d) => d?.name === 'Body');
          // `@Query() dto` (no key) binds the whole query string to a DTO.
          const isQuery = decs.some((d) => d?.name === 'Query' && d.arg === '');
          if (!param.type) continue;
          if (isBody ? http.name === 'Get' : !isQuery) continue;
          const dtoType = checker.getTypeFromTypeNode(param.type);
          routes.push({
            kind: isBody ? 'body' : 'query',
            method: HTTP_DECORATORS[http.name],
            segments: splitPath(`${ctrl.arg}/${http.arg}`),
            dtoName: param.type.getText(),
            dtoType,
            file: path.relative(ROOT, sf.fileName),
          });
        }
      }
    });
  }
  return routes;
}

function urlToSegments(arg: ts.Expression): string[] | undefined {
  if (ts.isStringLiteralLike(arg)) return splitPath(arg.text);
  if (ts.isTemplateExpression(arg)) {
    let text = arg.head.text;
    for (const span of arg.templateSpans) {
      text += `:${span.literal.text}`;
    }
    // A `${base}?x` query suffix is dropped by splitPath.
    return splitPath(text);
  }
  return undefined;
}

function matchRoute(
  routes: DtoRoute[],
  method: string,
  segments: string[],
  kind: 'body' | 'query',
): DtoRoute | undefined {
  // Prefer the route that agrees on the most literal segments, so
  // `/clans/:/role/:` is never mistaken for another `/clans/:/x/:` route.
  let best: DtoRoute | undefined;
  let bestScore = -1;
  for (const r of routes) {
    if (
      r.kind !== kind ||
      r.method !== method ||
      r.segments.length !== segments.length
    )
      continue;
    let score = 0;
    let ok = true;
    r.segments.forEach((s, i) => {
      if (s === ':' || segments[i] === ':') return;
      if (s === segments[i]) score += 1;
      else ok = false;
    });
    if (ok && score > bestScore) {
      best = r;
      bestScore = score;
    }
  }
  return best;
}

function undeclaredProps(
  clientType: ts.Type,
  dtoType: ts.Type,
  clientChecker: ts.TypeChecker,
  dtoChecker: ts.TypeChecker,
  prefix = '',
  depth = 0,
): string[] {
  if (depth > 4) return [];
  const out: string[] = [];
  const dtoProps = new Map(
    dtoChecker.getPropertiesOfType(dtoType).map((p) => [p.getName(), p]),
  );
  for (const prop of clientChecker.getPropertiesOfType(clientType)) {
    const name = prop.getName();
    const dtoProp = dtoProps.get(name);
    if (!dtoProp) {
      out.push(`${prefix}${name}`);
      continue;
    }
    const decl = prop.valueDeclaration ?? prop.declarations?.[0];
    if (!decl) continue;
    let cType = clientChecker.getTypeOfSymbolAtLocation(prop, decl);
    const dDecl = dtoProp.valueDeclaration ?? dtoProp.declarations?.[0];
    if (!dDecl) continue;
    let dType = dtoChecker.getTypeOfSymbolAtLocation(dtoProp, dDecl);
    cType = clientChecker.getNonNullableType(cType);
    dType = dtoChecker.getNonNullableType(dType);
    const cEl = clientChecker.isArrayType(cType)
      ? clientChecker.getTypeArguments(cType as ts.TypeReference)[0]
      : cType;
    const dEl = dtoChecker.isArrayType(dType)
      ? dtoChecker.getTypeArguments(dType as ts.TypeReference)[0]
      : dType;
    if (
      cEl &&
      dEl &&
      cEl.flags & ts.TypeFlags.Object &&
      dEl.flags & ts.TypeFlags.Object &&
      !clientChecker.isArrayType(cEl) &&
      // Free-form `Record<string, unknown>` DTO fields accept any keys.
      dtoChecker.getIndexInfosOfType(dEl).length === 0
    ) {
      out.push(
        ...undeclaredProps(
          cEl,
          dEl,
          clientChecker,
          dtoChecker,
          `${prefix}${name}.`,
          depth + 1,
        ),
      );
    }
  }
  return out;
}

/**
 * Query keys a web GET call sends: literal `?a=1&b=` pairs in the URL plus,
 * when the URL embeds a `URLSearchParams` variable, the keys of its
 * constructor object and every `.append/.set('key')` call in the same file
 * scope. Returns undefined when nothing can be resolved statically.
 */
function queryKeysOf(arg: ts.Expression): string[] | undefined {
  const keys = new Set<string>();
  const text = ts.isStringLiteralLike(arg)
    ? arg.text
    : ts.isTemplateExpression(arg)
      ? [arg.head.text, ...arg.templateSpans.map((s) => s.literal.text)].join(
          '\u0000',
        )
      : undefined;
  if (text === undefined) return undefined;
  for (const m of text.matchAll(/[?&]([A-Za-z0-9_]+)=/g)) keys.add(m[1]);
  if (ts.isTemplateExpression(arg)) {
    for (const span of arg.templateSpans) {
      const ident = ts.isCallExpression(span.expression)
        ? span.expression.expression
        : span.expression;
      const name = ts.isPropertyAccessExpression(ident)
        ? ident.expression.getText()
        : ident.getText();
      collectParamKeys(arg.getSourceFile(), name, keys);
    }
  }
  return [...keys];
}

function collectParamKeys(
  sf: ts.SourceFile,
  name: string,
  keys: Set<string>,
): void {
  const visit = (node: ts.Node): void => {
    if (
      ts.isVariableDeclaration(node) &&
      node.name.getText() === name &&
      node.initializer &&
      ts.isNewExpression(node.initializer) &&
      node.initializer.expression.getText() === 'URLSearchParams'
    ) {
      const init = node.initializer.arguments?.[0];
      if (init && ts.isObjectLiteralExpression(init)) {
        for (const p of init.properties) {
          if (p.name && !ts.isComputedPropertyName(p.name)) {
            keys.add(p.name.getText().replace(/['"]/g, ''));
          }
        }
      }
    }
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      ['append', 'set'].includes(node.expression.name.text) &&
      node.expression.expression.getText() === name &&
      node.arguments[0] &&
      ts.isStringLiteralLike(node.arguments[0])
    ) {
      keys.add(node.arguments[0].text);
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
}

function main(): void {
  const json = process.argv.includes('--json');
  const be = loadProgram('apps/be/tsconfig.json');
  const web = loadProgram('apps/web/tsconfig.json');
  const routes = collectBackendRoutes(be);
  const beChecker = be.getTypeChecker();
  const webChecker = web.getTypeChecker();

  const mismatches: Mismatch[] = [];
  const unchecked: string[] = [];
  let checked = 0;

  for (const sf of web.getSourceFiles()) {
    if (sf.fileName.includes('node_modules')) continue;
    if (!sf.fileName.includes(`${path.sep}apps${path.sep}web${path.sep}src`)) {
      continue;
    }
    if (/\.(test|spec)\.tsx?$/.test(sf.fileName)) continue;
    const visit = (node: ts.Node): void => {
      if (
        ts.isCallExpression(node) &&
        ts.isPropertyAccessExpression(node.expression) &&
        ['post', 'put', 'patch'].includes(node.expression.name.text) &&
        /apiClient|^api$/.test(node.expression.expression.getText())
      ) {
        const method = node.expression.name.text.toUpperCase();
        const [urlArg, bodyArg] = node.arguments;
        const where = `${path.relative(ROOT, sf.fileName)}:${
          sf.getLineAndCharacterOfPosition(node.getStart()).line + 1
        }`;
        const segments = urlArg ? urlToSegments(urlArg) : undefined;
        if (!segments || !bodyArg) {
          if (bodyArg) unchecked.push(`${where} (dynamic URL)`);
          ts.forEachChild(node, visit);
          return;
        }
        const route = matchRoute(routes, method, segments, 'body');
        if (!route) {
          unchecked.push(`${where} ${method} /${segments.join('/')} (no DTO)`);
          ts.forEachChild(node, visit);
          return;
        }
        const bodyType = webChecker.getTypeAtLocation(bodyArg);
        if (
          bodyType.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown) ||
          webChecker.getIndexInfosOfType(bodyType).length > 0
        ) {
          unchecked.push(`${where} ${method} (untyped body)`);
        } else {
          checked += 1;
          const extra = undeclaredProps(
            bodyType,
            route.dtoType,
            webChecker,
            beChecker,
          );
          if (extra.length > 0) {
            mismatches.push({
              file: path.relative(ROOT, sf.fileName),
              line: sf.getLineAndCharacterOfPosition(node.getStart()).line + 1,
              route: `${method} /${segments.join('/')}`,
              dto: `${route.dtoName} (${route.file})`,
              extraProps: extra,
            });
          }
        }
      }
      if (
        ts.isCallExpression(node) &&
        ts.isPropertyAccessExpression(node.expression) &&
        node.expression.name.text === 'get' &&
        /apiClient|^api$/.test(node.expression.expression.getText()) &&
        node.arguments[0]
      ) {
        const segments = urlToSegments(node.arguments[0]);
        const keys = queryKeysOf(node.arguments[0]);
        const route = segments
          ? matchRoute(routes, 'GET', segments, 'query')
          : undefined;
        if (route && keys && keys.length > 0) {
          checked += 1;
          const declared = new Set(
            beChecker
              .getPropertiesOfType(route.dtoType)
              .map((p) => p.getName()),
          );
          const extra = keys.filter((k) => !declared.has(k));
          if (extra.length > 0) {
            mismatches.push({
              file: path.relative(ROOT, sf.fileName),
              line: sf.getLineAndCharacterOfPosition(node.getStart()).line + 1,
              route: `GET /${(segments ?? []).join('/')} (query)`,
              dto: `${route.dtoName} (${route.file})`,
              extraProps: extra,
            });
          }
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
  }

  if (json) {
    console.log(JSON.stringify({ checked, mismatches, unchecked }, null, 2));
  } else {
    console.log(`Checked ${checked} client calls against backend DTOs.`);
    for (const m of mismatches) {
      console.log(
        `MISMATCH ${m.file}:${m.line} ${m.route} -> ${m.dto}\n  not declared by DTO: ${m.extraProps.join(', ')}`,
      );
    }
    console.log(`\n${unchecked.length} call(s) could not be checked:`);
    for (const u of unchecked) console.log(`  - ${u}`);
  }
  process.exit(mismatches.length > 0 ? 1 : 0);
}

main();
