// Vue 2/3 compatibility via vue-demi — minimal version for Vue 3
import {
  defineComponent,
  ref,
  reactive,
  computed,
  watch,
  watchEffect,
  onMounted,
  onUnmounted,
  onBeforeUnmount,
  onUpdated,
  nextTick,
  inject,
  provide,
  getCurrentInstance,
  isVue2,
  isVue3
} from 'vue-demi';

// Re-export core vue-demi functions
export {
  defineComponent,
  ref,
  reactive,
  computed,
  watch,
  watchEffect,
  onMounted,
  onUnmounted,
  onBeforeUnmount,
  onUpdated,
  nextTick,
  inject,
  provide,
  getCurrentInstance,
  isVue2,
  isVue3
};

export type VueVersion = '2' | '3'

// Detect current Vue version
export function getVueVersion(): VueVersion {
  return isVue2 ? '2' : '3';
}

export function isVue2Instance(): boolean {
  return isVue2;
}

export function isVue3Instance(): boolean {
  return isVue3;
}

// Initialize and return Vue compatibility info
export function initVueCompat() {
  return {
    version: getVueVersion(),
    isVue2: isVue2Instance(),
    isVue3: isVue3Instance()
  };
}
