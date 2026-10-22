const POSSIBLE_LANGS = ['en', 'uk', 'de', 'fr', 'es', 'it', 'pl'];

export interface GetInputDataCtx {
  isMultiLangMode: boolean
  currentLang: string
  getInputValue: (key: string) => any
}

import { getInputKey } from './inputRendering';

export function getInputData(input: any, index: number, ctx: GetInputDataCtx): any {
  const key = getInputKey(input, index);
  const schema = input && input.schema ? input.schema : {};
  const isMultiLang = ctx.isMultiLangMode || schema.multiLang;
  let value = ctx.getInputValue(key);

  if (value === undefined && input && input.getValue) {
    const schemaDefault = input.getValue();

    if (schemaDefault !== undefined) {
      value = schemaDefault;
    }
  }

  if (isMultiLang && value && typeof value === 'object') {
    return value;
  }

  if (!isMultiLang && value && typeof value === 'object' && !Array.isArray(value)) {
    const hasLangKeys = Object.keys(value).some(k => POSSIBLE_LANGS.includes(k));

    if (hasLangKeys) {
      return value[ctx.currentLang] || value['en'] || Object.values(value)[0] || '';
    }
  }

  return value;
}

/**
 * Unwrap DOM/CustomEvent payloads.
 * Adapters emit either:
 *   - a raw value,
 *   - a native `Event` with `target.value`,
 *   - a CustomEvent-like `{ detail: ... }`.
 */
export function normalizeInputEvent(value: any): any {
  if (value && typeof value === 'object') {
    if ('target' in value && value.target && 'value' in value.target) {
      return value.target.value;
    }

    if ('detail' in value && value.detail !== undefined) {
      return value.detail;
    }
  }

  return value;
}

/**
 * Detect a full multilang object payload (`{ en: ..., uk: ... }`).
 * Used to decide whether an emitted value replaces the whole map or only
 * the currently-selected language slot.
 */
export function isMultiLangValueObject(value: any, isMultiLang: boolean): boolean {
  if (!isMultiLang || !value || typeof value !== 'object') {
    return false;
  }

  if ('target' in value || 'detail' in value) {
    return false;
  }

  return Object.keys(value).some(k => k === 'en' || k === 'uk');
}
