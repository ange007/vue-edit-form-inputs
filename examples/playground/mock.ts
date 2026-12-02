/**
 * The fake backend of the demo: async functions with latency, no network. They follow the contracts of
 * the library (`optionsSource.fetch(query, { signal })`, `upload(file, { field, onProgress, signal })`).
 */
import type { RemoteApi } from './schemas';

export interface CallLogEntry {
  at: string;
  text: string;
}

const PEOPLE = [
  'Ada Lovelace',
  'Alan Turing',
  'Grace Hopper',
  'Linus Torvalds',
  'Margaret Hamilton',
  'Dennis Ritchie',
  'Barbara Liskov',
  'Donald Knuth',
  'Katherine Johnson',
  'Tim Berners-Lee'
].map((full_name, i) => ({ id: i + 1, full_name }));

const COUNTRIES = [
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'PL', name: 'Poland' },
  { code: 'UA', name: 'Ukraine' },
  { code: 'US', name: 'United States' }
];

const abortError = () => Object.assign(new Error('aborted'), { name: 'AbortError' });

/** Resolves after `ms`; rejects with an AbortError as soon as the signal aborts. */
export function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortError());

      return;
    }

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError());
    };

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/** The mock API; every call is reported to `log` so that the page can show what the form asked for. */
export function createMockApi(log: (text: string) => void = () => undefined): RemoteApi {
  return {
    async searchPeople(query, { signal }) {
      log(`GET /people?q=${query || ''}`);
      await sleep(500, signal);

      const q = (query || '').toLowerCase();
      const rows = PEOPLE.filter(p => p.full_name.toLowerCase().includes(q));

      log(`  -> ${rows.length} rows`);

      return { result: { rows } };
    },

    async listCountries(_query, { signal }) {
      log('GET /countries');
      await sleep(700, signal);
      log(`  -> ${COUNTRIES.length} rows`);

      return { data: { items: COUNTRIES } };
    },

    async upload(file, { field, onProgress, signal }) {
      log(`UPLOAD ${field}: ${file.name} (${file.size} bytes)`);

      try {
        for (let percent = 0; percent <= 100; percent += 10) {
          onProgress(percent);
          await sleep(250, signal);
        }
      } catch (e) {
        log(`  -> ${field}: aborted`);
        throw e;
      }

      log(`  -> ${field}: done`);

      // An object URL keeps the demo offline and lets the image field preview the file.
      return { url: URL.createObjectURL(file), name: file.name };
    }
  };
}
