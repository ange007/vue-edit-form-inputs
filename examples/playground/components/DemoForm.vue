<template>
  <div :class="wrapperClass">
    <edit-form-inputs
      :key="`${adapterProp}`"
      ref="form"
      v-bind="$attrs"
      :ui-adapter="adapterProp"
      :locale="locale"
      :disabled="disabled"
      :readonly="readonly"
    >
      <template v-for="(_, name) in $slots" :key="name" #[name]="scope">
        <slot :name="name" v-bind="scope || {}" />
      </template>
    </edit-form-inputs>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue';
import EditFormInputs from '../../../src/components/EditFormInputs.vue';
import { ADAPTERS, applied } from '../adapters';
import { settings } from '../settings';
import { theme } from '../theme';

const flag = (value: unknown) => value !== undefined && value !== false;

/**
 * `EditFormInputs` with the demo's global settings applied: the adapter, the UI language and the
 * disabled / readonly switches of the header. A page can still pass its own `ui-adapter`, `locale`,
 * `disabled` or `readonly`; the form is re-mounted when the adapter changes. The inner form is exposed,
 * so a template ref on this component answers `validate()`, `submit()`, `reset()`, `fieldMeta`, ...
 */
export default defineComponent({
  components: { EditFormInputs },
  inheritAttrs: false,
  // The bridge that forwards the inner form's API: `expose` is only reachable from setup().
  setup(_props, { expose }) {
    const form = ref<any>(null);

    expose(
      new Proxy(
        {},
        {
          get: (_target, key) => (form.value ? form.value[key] : undefined),
          has: (_target, key) => !!form.value && key in form.value
        }
      )
    );

    return { form };
  },
  computed: {
    adapterProp(): string {
      return (this.own('ui-adapter', 'uiAdapter') as string | undefined) ?? ADAPTERS[applied.value].prop;
    },
    locale(): string {
      return (this.own('locale') as string | undefined) ?? settings.locale;
    },
    disabled(): boolean {
      return settings.disabled || flag(this.own('disabled'));
    },
    readonly(): boolean {
      return settings.readonly || flag(this.own('readonly'));
    },
    // Vuetify takes its colours and its text direction from classes on an ancestor (they normally come from <v-app>).
    wrapperClass(): string[] {
      return this.adapterProp === 'vuetify3'
        ? ['demo-form', `v-theme--${theme.dark ? 'dark' : 'light'}`, `v-locale--is-${theme.rtl ? 'rtl' : 'ltr'}`]
        : ['demo-form'];
    }
  },
  methods: {
    own(...names: string[]): unknown {
      return names.map(name => this.$attrs[name]).find(value => value !== undefined);
    }
  }
});
</script>
