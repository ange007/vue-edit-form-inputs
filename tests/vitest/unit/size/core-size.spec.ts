import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as ts from 'typescript';

// Size ratchet for the two big core entry points and the modules split out of them:
// every file stays under MAX_FILE_LINES and no function / method / arrow body spans
// more than MAX_FUNCTION_LINES. Source files only - spec files are never measured.
const MAX_FILE_LINES = 500;
const MAX_FUNCTION_LINES = 80;

const coreDir = path.resolve(__dirname, '../../../../src/core');

function listSources(dir: string): string[] {
  if (!fs.existsSync(dir)) {
    return [];
  }

  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      return listSources(full);
    }

    return /\.ts$/.test(entry.name) && !/\.(spec|test)\.ts$/.test(entry.name) ? [full] : [];
  });
}

const files = [
  path.join(coreDir, 'InputFactory.ts'),
  path.join(coreDir, 'ValidationEngine.ts'),
  ...listSources(path.join(coreDir, 'inputs')),
  ...listSources(path.join(coreDir, 'validation'))
];

function lineCount(text: string): number {
  return text.endsWith('\n') ? text.split('\n').length - 1 : text.split('\n').length;
}

interface FunctionSpan {
  name: string;
  lines: number;
  start: number;
}

// Walks the TypeScript AST, so braces in strings, regexes and templates are never miscounted.
function findFunctionSpans(source: string): FunctionSpan[] {
  const sf = ts.createSourceFile('x.ts', source, ts.ScriptTarget.Latest, true);
  const spans: FunctionSpan[] = [];

  const nameOf = (node: ts.Node): string => {
    const named = (node as any).name;
    if (named && ts.isIdentifier(named)) {
      return named.text;
    }
    if (named && (ts.isStringLiteral(named) || ts.isNumericLiteral(named))) {
      return named.text;
    }
    if (ts.isConstructorDeclaration(node)) {
      return 'constructor';
    }
    const parent = node.parent;
    if (parent && ts.isVariableDeclaration(parent) && ts.isIdentifier(parent.name)) {
      return parent.name.text;
    }
    if (parent && ts.isPropertyAssignment(parent) && ts.isIdentifier(parent.name)) {
      return parent.name.text;
    }
    return '<anonymous>';
  };

  const visit = (node: ts.Node): void => {
    const isFn =
      ts.isFunctionDeclaration(node) ||
      ts.isFunctionExpression(node) ||
      ts.isArrowFunction(node) ||
      ts.isMethodDeclaration(node) ||
      ts.isConstructorDeclaration(node) ||
      ts.isGetAccessor(node) ||
      ts.isSetAccessor(node);

    if (isFn) {
      const start = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line;
      const end = sf.getLineAndCharacterOfPosition(node.getEnd()).line;

      spans.push({ name: nameOf(node), lines: end - start + 1, start: start + 1 });
    }

    ts.forEachChild(node, visit);
  };

  visit(sf);

  return spans;
}

describe('core size ratchet', () => {
  it('measures function spans correctly (counter fixture)', () => {
    const body = Array.from({ length: 10 }, (_, i) => `  const v${i} = '}{' + /\\}/.source\n`).join('');
    const source = [
      'function outer() {',
      body.trimEnd(),
      '  const inner = () => {',
      '    return `{${1}}`',
      '  }',
      '  return inner',
      '}',
      'class K {',
      '  method(): number {',
      '    return 1',
      '  }',
      '}',
      ''
    ].join('\n');
    const spans = findFunctionSpans(source);
    const byName = Object.fromEntries(spans.map(s => [s.name, s.lines]));

    expect(byName.outer).toBe(16);
    expect(byName.inner).toBe(3);
    expect(byName.method).toBe(3);
  });

  it('covers the entry points and the extracted modules', () => {
    const rel = files.map(f => path.relative(coreDir, f).replace(/\\/g, '/'));

    expect(rel).toContain('InputFactory.ts');
    expect(rel).toContain('ValidationEngine.ts');
    expect(rel.some(f => f.startsWith('inputs/'))).toBe(true);
    expect(rel.some(f => f.startsWith('validation/'))).toBe(true);
  });

  describe.each(files.map(f => [path.relative(coreDir, f).replace(/\\/g, '/'), f]))('%s', (_rel, file) => {
    const text = fs.readFileSync(file, 'utf8');

    it(`is under ${MAX_FILE_LINES} lines`, () => {
      expect(lineCount(text)).toBeLessThan(MAX_FILE_LINES);
    });

    it(`has no function longer than ${MAX_FUNCTION_LINES} lines`, () => {
      const tooLong = findFunctionSpans(text)
        .filter(s => s.lines > MAX_FUNCTION_LINES)
        .map(s => `${s.name} (line ${s.start}) spans ${s.lines} lines`);

      expect(tooLong).toEqual([]);
    });
  });
});
