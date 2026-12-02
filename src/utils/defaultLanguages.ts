export const DEFAULT_LANGUAGES: string[] = ['en', 'uk'];

export function defaultLanguages(langList?: string[]): string[] {
  return langList ?? DEFAULT_LANGUAGES;
}
