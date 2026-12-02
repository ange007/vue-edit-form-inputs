import path from 'node:path';
import * as sass from 'sass';

const ENTRY = path.resolve(__dirname, '../../../src/styles/efi.scss');

let cached: string | undefined;

/**
 * The library stylesheet as the build ships it: `src/styles/efi.scss` compiled once (cached for the test file).
 * Sass drops the quotes of simple attribute selectors (`[data-theme=dark]`); they are put back so assertions can
 * read the selectors as they are written in the source.
 */
export function compiledEfiCss(): string {
  if (cached === undefined) {
    cached = sass
      .compile(ENTRY, { style: 'expanded', logger: sass.Logger.silent })
      .css.replace(/\[([\w-]+)=([\w-]+)\]/g, '[$1="$2"]');
  }

  return cached;
}

/** The compiled stylesheet without comments. */
export function compiledEfiCssNoComments(): string {
  return compiledEfiCss().replace(/\/\*[\s\S]*?\*\//g, '');
}
