/**
 * Data persistence tests - verifies that the core data merging logic
 * works correctly for all critical scenarios.
 *
 * These tests simulate the actual data flow without mounting Vue components.
 */

import { describe, it, expect } from 'vitest';
import _ from 'lodash';

/**
 * Helper: simulates what Columns.onColumnUpdate does
 */
function simulateColumnUpdate(currentData: Record<string, any>, columnData: Record<string, any>): Record<string, any> {
  return _.merge({}, currentData, columnData);
}

/**
 * Helper: simulates what updateDataFromStructure does (nested mode, isStructure=true)
 */
function simulateStructureMerge(data: Record<string, any>, currentData: Record<string, any>): Record<string, any> {
  return _.merge({}, currentData, data);
}

/**
 * Helper: simulates MultiLangSection.onLanguageDataUpdate
 */
function simulateMultiLangUpdate(
  currentData: Record<string, any>,
  lang: string,
  langData: Record<string, any>
): Record<string, any> {
  const existingLangData = currentData[lang] || {};
  const mergedLangData = _.merge({}, existingLangData, langData);
  return { ...currentData, [lang]: mergedLangData };
}

/**
 * Helper: simulates MultiLangSection.emitUpdate wrapping
 */
function simulateMultiLangEmit(key: string, mlsData: Record<string, any>): Record<string, any> {
  return { [key]: { ...mlsData } };
}

/**
 * Helper: simulates MultiLangSection._syncFromParent
 */
function simulateSyncFromParent(newValue: Record<string, any>, key: string): Record<string, any> | null {
  if (key && newValue[key] && typeof newValue[key] === 'object') {
    return { ...newValue[key] };
  }
  const possibleLangs = ['en', 'uk', 'ru', 'de', 'fr', 'es', 'it', 'pl'];
  const keys = Object.keys(newValue);
  const hasLangKeys = keys.length > 0 && keys.some(k => possibleLangs.includes(k));
  if (hasLangKeys) return { ...newValue };
  return null;
}

// ============================================================================
// Columns: Data preservation between columns
// ============================================================================

describe('Columns: Data preservation', () => {
  it('should preserve col2 data when updating col1', () => {
    const initialData = {
      col1_name: 'John',
      col1_age: '30',
      col2_email: 'john@example.com',
      col2_phone: '+123456789'
    };

    const col1Update = { col1_name: 'Jane', col1_age: '28' };
    const afterUpdate = simulateColumnUpdate(initialData, col1Update);

    expect(afterUpdate.col1_name).toBe('Jane');
    expect(afterUpdate.col1_age).toBe('28');
    expect(afterUpdate.col2_email).toBe('john@example.com');
    expect(afterUpdate.col2_phone).toBe('+123456789');
  });

  it('should handle 3 columns with sequential updates', () => {
    let data = {
      col1_field: 'a',
      col2_field: 'b',
      col3_field: 'c'
    };

    // Update col1
    data = simulateColumnUpdate(data, { col1_field: 'A' });
    expect(data.col1_field).toBe('A');
    expect(data.col2_field).toBe('b');
    expect(data.col3_field).toBe('c');

    // Update col2
    data = simulateColumnUpdate(data, { col2_field: 'B' });
    expect(data.col1_field).toBe('A');
    expect(data.col2_field).toBe('B');
    expect(data.col3_field).toBe('c');

    // Update col3
    data = simulateColumnUpdate(data, { col3_field: 'C' });
    expect(data.col1_field).toBe('A');
    expect(data.col2_field).toBe('B');
    expect(data.col3_field).toBe('C');
  });

  it('should handle Columns emit to parent without data loss', () => {
    const parentData = {
      topField: 'keep',
      col1_name: 'John',
      col2_email: 'test@test.com'
    };

    // Columns internally merges all column data and emits to parent
    const columnsFullData = {
      col1_name: 'Jane',
      col2_email: 'test@test.com'
    };

    // Parent receives via updateDataFromStructure (flatten mode)
    const result = { ...parentData, ...columnsFullData };
    expect(result.topField).toBe('keep');
    expect(result.col1_name).toBe('Jane');
    expect(result.col2_email).toBe('test@test.com');
  });
});

// ============================================================================
// MultiLang: Language data integrity
// ============================================================================

describe('MultiLang: Language data integrity', () => {
  it('should preserve other languages when updating one language', () => {
    let mlsData = {
      en: { title: 'English', description: 'Desc EN' },
      uk: { title: 'Укр', description: 'Опис' },
      ru: { title: 'Рус', description: 'Описание' }
    };

    // Update only EN title
    mlsData = simulateMultiLangUpdate(mlsData, 'en', { title: 'New English' });

    expect(mlsData.en.title).toBe('New English');
    expect(mlsData.en.description).toBe('Desc EN');
    expect(mlsData.uk.title).toBe('Укр');
    expect(mlsData.uk.description).toBe('Опис');
    expect(mlsData.ru.title).toBe('Рус');
    expect(mlsData.ru.description).toBe('Описание');
  });

  it('should handle sequential language updates', () => {
    let mlsData: Record<string, any> = { en: {}, uk: {}, ru: {} };

    // Type in EN
    mlsData = simulateMultiLangUpdate(mlsData, 'en', { title: 'Hello' });
    expect(mlsData.en.title).toBe('Hello');

    // Switch to UK and type
    mlsData = simulateMultiLangUpdate(mlsData, 'uk', { title: 'Привіт' });
    expect(mlsData.uk.title).toBe('Привіт');
    expect(mlsData.en.title).toBe('Hello'); // EN preserved

    // Switch to RU and type
    mlsData = simulateMultiLangUpdate(mlsData, 'ru', { title: 'Привет' });
    expect(mlsData.ru.title).toBe('Привет');
    expect(mlsData.en.title).toBe('Hello'); // EN still preserved
    expect(mlsData.uk.title).toBe('Привіт'); // UK still preserved
  });

  it('should handle multiple fields per language', () => {
    let mlsData: Record<string, any> = { en: {}, uk: {} };

    mlsData = simulateMultiLangUpdate(mlsData, 'en', { title: 'Title' });
    mlsData = simulateMultiLangUpdate(mlsData, 'en', { description: 'Desc' });

    expect(mlsData.en.title).toBe('Title');
    expect(mlsData.en.description).toBe('Desc');
  });
});

// ============================================================================
// MultiLang: _syncFromParent (prevents recursive nesting)
// ============================================================================

describe('MultiLang: _syncFromParent', () => {
  it('should extract own slice when parent passes full form data', () => {
    const parentData = {
      input_0: { en: { title: 'Hello' }, uk: {}, ru: {} },
      other_field: 'value'
    };

    const extracted = simulateSyncFromParent(parentData, 'input_0');
    expect(extracted).toEqual({ en: { title: 'Hello' }, uk: {}, ru: {} });
  });

  it('should accept direct language data', () => {
    const langData = { en: { title: 'Hello' }, uk: {}, ru: {} };
    const extracted = simulateSyncFromParent(langData, 'input_0');
    // input_0 not found in langData, but it has lang keys
    expect(extracted).toEqual(langData);
  });

  it('should return null for unrecognized data', () => {
    const weirdData = { foo: 'bar', baz: 123 };
    const extracted = simulateSyncFromParent(weirdData, 'input_0');
    expect(extracted).toBeNull();
  });
});

// ============================================================================
// Full round-trip: MultiLangSection -> Parent -> MultiLangSection
// ============================================================================

describe('Full round-trip: MultiLang data flow', () => {
  it('should not create recursive nesting during typing', () => {
    // Initial parent data
    let parentData: Record<string, any> = {};
    // MLS internal data
    let mlsData: Record<string, any> = { en: {}, uk: {}, ru: {} };
    const mlsKey = 'input_0';

    // Simulate typing each character in 'цйцуй'
    const chars = ['ц', 'цй', 'цйц', 'цйцу', 'цйцуй'];

    for (const char of chars) {
      // 1. User types → nested EditFormInputs emits { section_title: char }
      mlsData = simulateMultiLangUpdate(mlsData, 'en', { section_title: char });

      // 2. MLS wraps and emits to parent
      const mlsEmit = simulateMultiLangEmit(mlsKey, mlsData);

      // 3. Parent merges (updateDataFromStructure with deep merge)
      parentData = simulateStructureMerge(mlsEmit, parentData);

      // 4. Parent passes full data back to MLS via prop
      const synced = simulateSyncFromParent(parentData, mlsKey);

      // CRITICAL: No recursive nesting
      expect(parentData[mlsKey]).toBeDefined();
      expect(parentData[mlsKey][mlsKey]).toBeUndefined(); // No input_0.input_0!
      expect(parentData[mlsKey].en.section_title).toBe(char);

      // 5. MLS syncs from parent
      if (synced) {
        mlsData = synced;
      }
    }

    // Final verification
    expect(parentData).toEqual({
      input_0: {
        en: { section_title: 'цйцуй' },
        uk: {},
        ru: {}
      }
    });
  });

  it('should handle multilang with other form fields', () => {
    let parentData: Record<string, any> = {
      regular_field: 'keep me',
      number_field: 42
    };
    let mlsData: Record<string, any> = { en: {}, uk: {} };
    const mlsKey = 'translations';

    // Update EN
    mlsData = simulateMultiLangUpdate(mlsData, 'en', { name: 'English Name' });
    const emit1 = simulateMultiLangEmit(mlsKey, mlsData);
    parentData = simulateStructureMerge(emit1, parentData);

    expect(parentData.regular_field).toBe('keep me');
    expect(parentData.number_field).toBe(42);
    expect(parentData.translations.en.name).toBe('English Name');

    // Update UK
    mlsData = simulateMultiLangUpdate(mlsData, 'uk', { name: 'Українська Назва' });
    const emit2 = simulateMultiLangEmit(mlsKey, mlsData);
    parentData = simulateStructureMerge(emit2, parentData);

    expect(parentData.regular_field).toBe('keep me');
    expect(parentData.number_field).toBe(42);
    expect(parentData.translations.en.name).toBe('English Name');
    expect(parentData.translations.uk.name).toBe('Українська Назва');
  });
});

// ============================================================================
// Combined: Columns + MultiLang
// ============================================================================

describe('Combined: Columns with multilang fields', () => {
  it('should preserve multilang data in columns', () => {
    let parentData: Record<string, any> = {
      col1_title: { en: 'EN Title', uk: 'UK Назва' },
      col2_email: 'test@test.com'
    };

    // Update only col1_title EN
    const columnUpdate = {
      col1_title: { en: 'New EN Title', uk: 'UK Назва' }
    };
    parentData = simulateColumnUpdate(parentData, columnUpdate);

    expect(parentData.col1_title.en).toBe('New EN Title');
    expect(parentData.col1_title.uk).toBe('UK Назва');
    expect(parentData.col2_email).toBe('test@test.com');
  });

  it('should handle sections + columns + multilang', () => {
    let parentData: Record<string, any> = {
      section1: {
        en: { title: 'Title' },
        uk: { title: 'Назва' }
      },
      col_name: 'John',
      col_email: 'john@test.com'
    };

    // Update section1 EN
    const sectionEmit = {
      section1: { en: { title: 'New Title' }, uk: { title: 'Назва' } }
    };
    parentData = simulateStructureMerge(sectionEmit, parentData);

    expect(parentData.section1.en.title).toBe('New Title');
    expect(parentData.section1.uk.title).toBe('Назва');
    expect(parentData.col_name).toBe('John');
    expect(parentData.col_email).toBe('john@test.com');
  });
});
