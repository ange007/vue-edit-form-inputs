import type { LocaleCode, MessageMap } from '../../composables/useFormI18n';
import { en } from './en';
import { uk } from './uk';
import { de } from './de';
import { fr } from './fr';

/** The messages that ship with the library, one object per locale (same keys in each). */
export const BUILTIN_MESSAGES: Record<LocaleCode, MessageMap> = { en, uk, de, fr };

export { en, uk, de, fr };
