<template>
  <div class="efi-gradient">
    <div class="efi-gradient__preview" :style="{ background: previewCss }"></div>

    <div class="efi-gradient__row">
      <label class="efi-gradient__field">
        <span>{{ i18n.t('gradient.type') }}</span>
        <select-input
          :model-value="value.type"
          :options="typeOptions"
          :disabled="disabled"
          :adapter="adapter"
          @update:modelValue="onTypeChange"
        />
      </label>
      <label v-if="value.type === 'linear'" class="efi-gradient__field">
        <span>{{ i18n.t('gradient.angle') }} ({{ value.angle }}°)</span>
        <range-input
          :model-value="value.angle"
          :min="0"
          :max="360"
          :step="1"
          :disabled="disabled"
          :adapter="adapter"
          @update:modelValue="onAngleChange"
        />
      </label>
    </div>

    <div class="efi-gradient__stops">
      <div
        v-for="(stop, i) in value.stops"
        :key="i"
        class="efi-gradient__stop"
      >
        <color-input
          class="efi-gradient__stop-color"
          :model-value="stop.color"
          :disabled="disabled"
          :adapter="adapter"
          @update:modelValue="(v) => onStopColor(v, i)"
        />
        <div class="efi-gradient__stop-pos">
          <range-input
            :model-value="stop.position"
            :min="0"
            :max="100"
            :step="1"
            :disabled="disabled"
            :adapter="adapter"
            @update:modelValue="(v) => onStopPos(v, i)"
          />
        </div>
        <span class="efi-gradient__stop-pct">{{ stop.position }}%</span>
        <button
          type="button"
          class="efi-gradient__stop-remove"
          :disabled="disabled || value.stops.length <= 2"
          :title="i18n.t('gradient.removeStop')"
          @click="removeStop(i)"
        >
          &times;
        </button>
      </div>
    </div>

    <button
      type="button"
      class="efi-gradient__add"
      :disabled="disabled || value.stops.length >= 8"
      @click="addStop"
    >
      {{ i18n.t('gradient.addStop') }}
    </button>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseInputProps } from '../../../composables/baseInput';
import { useUiI18n } from '../../../composables/useUiI18n';
import { gradientToCss, normalizeGradient, GradientValue } from './utils';
import RangeInput from '../range/index.vue';
import ColorInput from '../color/index.vue';
import SelectInput from '../select/index.vue';

export default defineComponent({
  name: 'GradientInput',

  components: { RangeInput, ColorInput, SelectInput },

  props: {
    ...baseInputProps
  },

  emits: ['update:modelValue', 'change', 'input'],

  setup() {
    return { i18n: useUiI18n() };
  },

  data() {
    return {
      value: normalizeGradient(this.modelValue) as GradientValue
    };
  },

  computed: {
    previewCss(): string {
      return gradientToCss(this.value) || '#fff';
    },
    typeOptions(): Array<{ value: string; text: string }> {
      return [
        { value: 'linear', text: (this as any).i18n.t('gradient.linear') },
        { value: 'radial', text: (this as any).i18n.t('gradient.radial') }
      ];
    }
  },

  watch: {
    modelValue: {
      immediate: false,
      handler(v: unknown) {
        const next = normalizeGradient(v);

        if (JSON.stringify(next) !== JSON.stringify(this.value)) {
          this.value = next;
        }
      }
    }
  },

  methods: {
    emitValue() {
      const out = JSON.parse(JSON.stringify(this.value));

      this.$emit('update:modelValue', out);
      this.$emit('input', out);
      this.$emit('change', out);
    },
    onTypeChange(v: string) {
      this.value.type = v as GradientValue['type'];
      this.emitValue();
    },
    onAngleChange(v: string | number) {
      this.value.angle = Number(v);
      this.emitValue();
    },
    onStopColor(v: string, i: number) {
      this.value.stops[i].color = v;
      this.emitValue();
    },
    onStopPos(v: string | number, i: number) {
      this.value.stops[i].position = Number(v);
      this.emitValue();
    },
    addStop() {
      const last = this.value.stops[this.value.stops.length - 1];
      const second = this.value.stops[this.value.stops.length - 2];
      const mid = Math.round(((second?.position ?? 0) + (last?.position ?? 100)) / 2);

      this.value.stops.push({ color: '#888888', position: mid });
      this.emitValue();
    },
    removeStop(i: number) {
      if (this.value.stops.length <= 2) {
return;
}

      this.value.stops.splice(i, 1);
      this.emitValue();
    }
  }
});
</script>

<style lang="scss">
.efi-gradient {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  &__preview {
    height: 56px;
    border-radius: 6px;
    border: 1px solid rgba(0, 0, 0, 0.15);
  }
  &__row {
    display: flex;
    gap: 0.75rem;
    align-items: flex-end;
  }
  &__field {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    flex: 1;
    font-size: 0.8rem;
    color: rgba(0, 0, 0, 0.6);
  }
  &__stops {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }
  &__stop {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  &__stop-color {
    flex-shrink: 0;
    width: 36px;
  }
  &__stop-pos {
    flex: 1;
    display: flex;
    align-items: center;
  }
  &__stop-pct {
    width: 36px;
    text-align: right;
    font-family: ui-monospace, monospace;
    font-size: 0.8rem;
    color: rgba(0, 0, 0, 0.55);
  }
  &__stop-remove {
    width: 24px;
    height: 24px;
    border: 1px solid rgba(0, 0, 0, 0.15);
    border-radius: 4px;
    background: transparent;
    cursor: pointer;
    line-height: 1;
    &:hover:not(:disabled) { background: rgba(0, 0, 0, 0.05); }
    &:disabled { opacity: 0.4; cursor: not-allowed; }
  }
  &__add {
    align-self: flex-start;
    padding: 0.3rem 0.6rem;
    font-size: 0.85rem;
    border: 1px dashed rgba(0, 0, 0, 0.25);
    border-radius: 4px;
    background: transparent;
    cursor: pointer;
    &:hover:not(:disabled) { background: rgba(0, 0, 0, 0.04); }
    &:disabled { opacity: 0.4; cursor: not-allowed; }
  }
}
</style>
