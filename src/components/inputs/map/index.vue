<template>
  <div class="map-input-wrapper">
    <label v-if="label" :class="sc('efi-label')">{{ label }}</label>

    <!-- A map engine (registerMapEngine) mounts here; without one the fields below are the whole input. -->
    <div v-show="engineActive" ref="host" class="map-engine"></div>

    <div :class="sc('efi-field-group efi-mb-2')">
      <label :class="sc('efi-label')">{{ i18n.t('map.address') }}</label>
      <input
        v-model="address"
        type="text"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :aria-describedby="ariaDescribedby"
        :class="sc('efi-control')"
      />
    </div>

    <div :class="sc('efi-row')">
      <div :class="sc('efi-col-half efi-mb-2')">
        <label :class="sc('efi-label')">{{ i18n.t('map.latitude') }}</label>
        <input
          v-model.number="lat"
          type="number"
          step="0.000001"
          min="-90"
          max="90"
          inputmode="decimal"
          :disabled="disabled"
          :readonly="readonly"
          :aria-describedby="ariaDescribedby"
          :class="sc('efi-control')"
          @change="updateCoordinates"
        />
      </div>
      <div :class="sc('efi-col-half efi-mb-2')">
        <label :class="sc('efi-label')">{{ i18n.t('map.longitude') }}</label>
        <input
          v-model.number="lng"
          type="number"
          step="0.000001"
          min="-180"
          max="180"
          inputmode="decimal"
          :disabled="disabled"
          :readonly="readonly"
          :aria-describedby="ariaDescribedby"
          :class="sc('efi-control')"
          @change="updateCoordinates"
        />
      </div>
    </div>

    <div v-if="coordinates && coordinates.length === 2" :class="sc('efi-alert efi-alert--success efi-mt-2')">
      <small>
        <strong>{{ i18n.t('map.coordinates') }}</strong>
        {{ Number(coordinates[0]).toFixed(6) }}, {{ Number(coordinates[1]).toFixed(6) }}
      </small>
    </div>
  </div>
</template>

<script lang="ts">
import { useShellClasses } from '../../../composables/useShellClasses';
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';
import { useUiI18n } from '../../../composables/useUiI18n';
import { DEFAULT_ENGINE } from '../../../composables/useTextEngine';
import { warnOnceInDev } from '../../../utils/devWarnings';
import { getMapEngine, type MapEngineInstance } from '../../../core/engines/map';

export default defineComponent({
  name: 'MapInput',

  props: {
    ...baseInputProps,
    // Name of a registered map engine (registerMapEngine); '' = the 'default' engine, if any.
    engine: { type: String, default: '' },
    engineOptions: { type: Object, default: () => ({}) }
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  setup() {
    const { sc } = useShellClasses();

    return { sc, i18n: useUiI18n() };
  },

  data() {
    const raw = this.modelValue as any;
    const value = typeof raw === 'string' ? { address: raw, coordinates: undefined } : raw;

    return {
      inputId: this.id || generateInputId(),
      address: value?.address || '',
      lat: value?.coordinates?.[0] ?? null,
      lng: value?.coordinates?.[1] ?? null,
      coordinates: value?.coordinates,
      engineActive: false,
      engineInstance: null as MapEngineInstance | null,
      availableAdapters: {
        native: null
      }
    };
  },

  computed: {
    adapterComponent() {
      return null;
    }
  },

  watch: {
    modelValue: {
      handler(newValue) {
        const value = typeof newValue === 'string' ? { address: newValue, coordinates: undefined } : newValue;

        if (value?.address !== this.address) {
          this.address = value?.address || '';
        }

        if (value?.coordinates) {
          this.coordinates = value.coordinates;
          this.lat = value.coordinates[0];
          this.lng = value.coordinates[1];

          if (this.engineInstance) {
            this.engineInstance.setValue({ lat: value.coordinates[0], lng: value.coordinates[1] });
          }
        }
      }
    },
    address() {
      const value = {
        address: this.address,
        coordinates: this.coordinates
      };

      this.$emit('update:modelValue', value);
      this.$emit('change', value);
    }
  },

  mounted() {
    this.mountEngine();
  },

  beforeUnmount() {
    if (this.engineInstance) {
      this.engineInstance.destroy();
      this.engineInstance = null;
      this.engineActive = false;
    }
  },

  methods: {
    // A registered map engine (registerMapEngine) draws the map; the fields stay as the accessible, typed input.
    mountEngine() {
      const name = this.engine || DEFAULT_ENGINE;
      const engine = getMapEngine(name);
      const host = this.$refs.host as HTMLElement | undefined;

      if (!engine || !host) {
        warnOnceInDev(
          `map:${name}`,
          this.engine
            ? `map: the map engine "${this.engine}" is not registered, so the field renders latitude/longitude inputs. Call registerMapEngine('${this.engine}', engine) before the form mounts.`
            : `map: no map engine is registered, so the field renders latitude/longitude inputs. Register one with registerMapEngine('${DEFAULT_ENGINE}', engine) or name it per field with options.engine.`
        );

        return;
      }

      const hasPoint = Number.isFinite(this.lat) && Number.isFinite(this.lng);

      this.engineInstance = engine.mount(
        host,
        hasPoint ? { lat: this.lat as number, lng: this.lng as number } : null,
        { ...(this.engineOptions || {}), readonly: this.readonly, disabled: this.disabled },
        (point: { lat: number; lng: number }) => {
          this.lat = point.lat;
          this.lng = point.lng;
          this.updateCoordinates();
        }
      );
      this.engineActive = true;
    },

    updateCoordinates() {
      if (Number.isFinite(this.lat) && Number.isFinite(this.lng)) {
        this.coordinates = [this.lat, this.lng];
        const value = {
          address: this.address,
          coordinates: this.coordinates
        };

        this.$emit('update:modelValue', value);
        this.$emit('change', value);
      }
    }
  }
});
</script>

<style scoped>
.map-input-wrapper {
  width: 100%;
}
</style>
