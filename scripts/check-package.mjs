/**
 * The tarball check, run after `npm run build`:
 *
 * 1. every path the `exports` map (and `main`/`module`/`types`/`style`) promises is in the package
 *    `npm pack` would publish, and nothing else ships (no source, tests, rig files);
 * 2. the root entry, followed through every import it makes - static and lazy, ES and CommonJS -
 *    reaches no UI framework package. The framework adapters are opt-in entries
 *    (`vue-edit-form-inputs/adapters/<name>`): a bundler follows a lazy import too, so a single
 *    one left in the root makes every host install (or stub) a framework it does not use.
 *
 * A subpath whose file is missing is found by the first host that imports it, after the release.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const problems = [];

// 1. The tarball.
const stdout = execFileSync(npm, ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: root, encoding: 'utf8' });
const [report] = JSON.parse(stdout.slice(stdout.search(/^\[$/m)));
const packed = new Set(report.files.map(f => f.path));

const targets = new Map();
const collect = (subpath, value) => {
  if (typeof value === 'string') {
    targets.set(`${subpath} -> ${value}`, value);
  } else if (value && typeof value === 'object') {
    for (const [condition, inner] of Object.entries(value)) {
      collect(`${subpath} [${condition}]`, inner);
    }
  }
};

for (const [subpath, value] of Object.entries(pkg.exports ?? {})) {
  collect(subpath, value);
}

for (const field of ['main', 'module', 'types', 'style']) {
  if (pkg[field]) {
    targets.set(`"${field}" -> ${pkg[field]}`, pkg[field]);
  }
}

for (const [label, target] of targets) {
  if (!packed.has(target.replace(/^\.\//, ''))) {
    problems.push(`missing from the tarball: ${label}`);
  }
}

for (const file of packed) {
  if (!/^(dist\/|README\.md$|LICENSE$|CHANGELOG\.md$|package\.json$|schema\.json$)/.test(file)) {
    problems.push(`not meant to ship: ${file}`);
  }
}

// 2. What the root entry reaches.
const FRAMEWORK = /^(vuetify|bootstrap-vue|bootstrap-vue-next|bootstrap)(\/|$)/;
const SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)["']([^"']+)["']/g;

function reach(entry) {
  const seen = new Set();
  const bare = new Set();
  const queue = [path.join(root, entry)];

  while (queue.length) {
    const file = queue.pop();

    if (seen.has(file) || !fs.existsSync(file)) {
      continue;
    }

    seen.add(file);

    for (const [, specifier] of fs.readFileSync(file, 'utf8').matchAll(SPECIFIER)) {
      if (specifier.startsWith('.')) {
        queue.push(path.resolve(path.dirname(file), specifier));
      } else {
        bare.add(specifier);
      }
    }
  }

  return { files: seen.size, bare: [...bare].sort() };
}

// The root entry, ES module (`module`) and CommonJS (`main`).
for (const entry of [pkg.module, pkg.main].map(e => e.replace(/^\.\//, ''))) {
  const { files, bare } = reach(entry);
  const frameworks = bare.filter(s => FRAMEWORK.test(s));

  console.log(`[check-package] ${entry}: ${files} file(s) reached, packages: ${bare.join(', ')}`);

  if (frameworks.length) {
    problems.push(`${entry} reaches a UI framework (${frameworks.join(', ')}) - an adapter belongs in its own entry`);
  }
}

console.log(
  `[check-package] ${report.name}@${report.version}: ${report.entryCount} files, ${targets.size} export targets`
);

if (problems.length) {
  problems.forEach(p => console.error(`  ${p}`));
  process.exit(1);
}

console.log(
  '[check-package] every export target is in the tarball, nothing else ships, the root reaches no UI framework'
);
