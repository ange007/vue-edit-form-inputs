import fs from 'node:fs';
import path from 'node:path';
import { it } from 'vitest';
import { mountShell, bootstrapClassesByField } from './shell-fixture';

it.runIf(process.env.EFI_CAPTURE)('capture', async () => {
  const wrapper = await mountShell('bootstrap-vue3');
  const map = bootstrapClassesByField(wrapper.element as Element);

  fs.writeFileSync(
    path.resolve(__dirname, '__fixtures__/bootstrap3-shell-classes.json'),
    JSON.stringify(map, null, 2) + '\n'
  );
  wrapper.unmount();
});
