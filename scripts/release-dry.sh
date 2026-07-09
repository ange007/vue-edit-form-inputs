#!/usr/bin/env bash
# Release dry-run: build, pack, verify ESM+CJS imports in scratch dir
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LIB_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
SCRATCH_DIR="$(mktemp -d)"

cd "$LIB_DIR"
echo "==> Build"
npm run build

echo "==> Pack dry-run"
npm pack --dry-run

echo "==> Pack"
npm pack
TARBALL=$(ls -t *.tgz | head -1)
echo "Tarball: $TARBALL"

echo "==> Tarball contents"
tar -tzf "$TARBALL" | sort

echo "==> Verify in scratch dir: $SCRATCH_DIR"
cd "$SCRATCH_DIR"
npm init -y > /dev/null
npm install vue@3 > /dev/null 2>&1
npm install "$LIB_DIR/$TARBALL" > /dev/null 2>&1

echo "-- ESM import"
node --input-type=module -e "
import('vue-edit-form-inputs').then(m => {
  const keys = Object.keys(m);
  const required = ['EditFormInputs', 'InputBuilder', 'extractSchemaDefaults'];
  const missing = required.filter(k => !keys.includes(k));
  if (missing.length) throw new Error('Missing exports: ' + missing.join(', '));
  console.log('ESM OK:', keys.join(', '));
}).catch(e => { console.error('ESM FAIL:', e.message); process.exit(1); });
"

echo "-- CJS require"
node -e "
const m = require('vue-edit-form-inputs');
const keys = Object.keys(m);
const required = ['EditFormInputs', 'InputBuilder', 'extractSchemaDefaults'];
const missing = required.filter(k => !keys.includes(k));
if (missing.length) { console.error('CJS FAIL: Missing:', missing.join(', ')); process.exit(1); }
console.log('CJS OK:', keys.join(', '));
"

echo "==> Cleanup"
rm -rf "$SCRATCH_DIR"
rm -f "$LIB_DIR/$TARBALL"

echo "==> RELEASE DRY-RUN PASSED"
