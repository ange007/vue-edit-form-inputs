import type { Ref } from 'vue';

export function createErrorApi(errors: Ref<Record<string, string[]>>) {
  const keyOf = (input: any) => (input && input.getKey ? input.getKey() : '');

  return {
    hasErrors(input: any): boolean {
      const errs = errors.value[keyOf(input)];

      return !!(errs && errs.length > 0);
    },
    getErrorMessage(input: any): string {
      const errs = errors.value[keyOf(input)];

      return errs ? errs[0] : '';
    }
  };
}
