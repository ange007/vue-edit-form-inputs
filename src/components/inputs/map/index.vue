<template>
  <div class="map-input-wrapper">
    <label v-if="label" class="form-label">{{ label }}</label>

    <div class="alert alert-info">
      <strong>📍 Map Input</strong>
      <p class="mb-0">
        Basic map input. For advanced features (interactive map, geocoding, search),
        use the Map Input Plugin.
      </p>
    </div>

    <div class="form-group mb-2">
      <label class="form-label">Address</label>
      <input
        v-model="address"
        type="text"
        :placeholder="placeholder"
        class="form-control"
      />
    </div>

    <div class="row">
      <div class="col-md-6 mb-2">
        <label class="form-label">Latitude</label>
        <input
          v-model.number="lat"
          type="number"
          step="0.000001"
          placeholder="50.4501"
          class="form-control"
          @change="updateCoordinates"
        />
      </div>
      <div class="col-md-6 mb-2">
        <label class="form-label">Longitude</label>
        <input
          v-model.number="lng"
          type="number"
          step="0.000001"
          placeholder="30.5234"
          class="form-control"
          @change="updateCoordinates"
        />
      </div>
    </div>

    <div v-if="coordinates && coordinates.length === 2" class="alert alert-success mt-2">
      <small>
        <strong>Coordinates:</strong>
        {{ coordinates[0].toFixed(6) }}, {{ coordinates[1].toFixed(6) }}
      </small>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { baseInputProps, generateInputId } from '../../../composables/baseInput';

export default defineComponent({
  name: 'MapInput',

  props: {
    ...baseInputProps
  },

  emits: ['update:modelValue', 'change', 'input', 'blur', 'focus', 'error'],

  data() {
    const raw = this.modelValue as any;
    const value = typeof raw === 'string'
      ? { address: raw, coordinates: undefined }
      : raw;

    return {
      inputId: this.id || generateInputId(),
      address: value?.address || '',
      lat: value?.coordinates?.[0] || null,
      lng: value?.coordinates?.[1] || null,
      coordinates: value?.coordinates,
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
        const value = typeof newValue === 'string'
          ? { address: newValue, coordinates: undefined }
          : newValue;

        if (value?.address !== this.address) {
          this.address = value?.address || '';
        }

        if (value?.coordinates) {
          this.coordinates = value.coordinates;
          this.lat = value.coordinates[0];
          this.lng = value.coordinates[1];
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

  methods: {
    updateCoordinates() {
      if (this.lat !== null && this.lng !== null) {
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
