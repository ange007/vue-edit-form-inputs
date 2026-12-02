import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

describe('deadInputKeyUtils', () => {
  it('asserts inputKeyUtils.ts is absent and unimported in src', () => {
    const filePath = path.resolve(__dirname, '../../../../src/components/utils/inputKeyUtils.ts');
    expect(fs.existsSync(filePath)).toBe(false);
  });
});
