<template>
  <component :is="tag">
    <template v-for="(part, i) in parts" :key="i"
      ><code v-if="part.code">{{ part.text }}</code
      ><template v-else>{{ part.text }}</template></template
    >
  </component>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue';
import { t, type ChromeKey } from '../i18n';

// A chrome text where `backticks` mark code: `<T k="..." />` renders the text with <code> spans.
export default defineComponent({
  props: {
    k: { type: String as PropType<ChromeKey>, required: true },
    tag: { type: String, default: 'span' },
    vars: { type: Object as PropType<Record<string, string | number>>, default: () => ({}) }
  },
  computed: {
    parts(): { text: string; code: boolean }[] {
      return t(this.k, this.vars)
        .split('`')
        .map((text, i) => ({ text, code: i % 2 === 1 }));
    }
  }
});
</script>
