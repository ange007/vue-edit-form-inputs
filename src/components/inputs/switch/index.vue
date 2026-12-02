<template>
  <component
    :is="adapterComponent"
    v-if="adapterComponent"
    :id="inputId"
    :aria-describedby="ariaDescribedby"
    :model-value="modelValue"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :error-message="errorMessage"
    :aria-readonly="readonly ? 'true' : undefined"
    @click.capture="onReadonlyClick"
    @update:modelValue="handleInput"
    @change="handleChange"
  />
  <div
    v-else
    :class="sc('efi-check efi-switch')"
    :aria-readonly="readonly ? 'true' : undefined"
    @click.capture="onReadonlyClick"
  >
    <input
      :id="inputId"
      :aria-describedby="ariaDescribedby"
      type="checkbox"
      :checked="checked"
      :disabled="disabled"
      :required="required"
      :class="sc('efi-check__input')"
      role="switch"
      @change="handleChange"
    />
  </div>
</template>

<script lang="ts">
import { useShellClasses } from '../../../composables/useShellClasses';
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { resolveAdapterComponent } from '../../../adapters/components';

export default defineComponent({
  name: 'SwitchInput',

  props: {
    ...baseInputProps
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],
  setup() {
    const { sc } = useShellClasses();

    return { sc };
  },

  data() {
    return {
      inputId: this.id || generateInputId()
    };
  },

  computed: {
    checked(): boolean {
      return Boolean(this.modelValue);
    },

    adapterComponent() {
      return resolveAdapterComponent('switch', this.adapter, null);
    }
  },

  methods: {
    // A readonly field keeps its value and stays focusable and announced (`aria-readonly`): the click that
    // would toggle a native control is cancelled in the capture phase, and the handlers below ignore edits
    // from controls that cannot be cancelled (a select, a third-party component).
    onReadonlyClick(event: Event) {
      if (this.readonly) {
        event.preventDefault();
      }
    },

    handleInput(value: boolean) {
      if (this.readonly) {
        return;
      }

      this.$emit('update:modelValue', value);
    },

    handleChange(eventOrValue: any) {
      if (this.readonly) {
        return;
      }

      // Native DOM event (checkbox @change) has event.target.checked.
      // Bootstrap Vue / Vuetify emit the boolean value directly.
      let checked: boolean;
      const isNativeEvent = eventOrValue && typeof eventOrValue === 'object' && eventOrValue.target;

      if (isNativeEvent) {
        checked = (eventOrValue.target as HTMLInputElement).checked;
      } else {
        checked = Boolean(eventOrValue);
      }

      // Native fallback path: emit modelValue too (no separate handleInput called).
      // Adapter path: handleInput already fired update:modelValue — only emit change here.
      if (isNativeEvent) {
        this.$emit('update:modelValue', checked);
      }

      this.$emit('change', checked);
    }
  }
});
</script>
