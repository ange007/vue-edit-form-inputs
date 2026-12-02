/**
 * `vue-edit-form-inputs/adapters/vuetify3` - Vuetify 3 (Vue 3).
 *
 * Import it once in the application (`import 'vue-edit-form-inputs/adapters/vuetify3'`): it registers
 * the field components of this framework, which the package root never imports. Each one is
 * loaded when a field first renders with it.
 */
import { lazyAdapter as lazy } from '../../adapters/lazyAdapter';
import { registerAdapterPack } from '../../adapters/components';
import { createVuetify3Adapter } from '../../adapters/vue3/vuetify3';

/** The UI adapter object (component names, form-group wrapper) of the same framework. */
export const adapter = createVuetify3Adapter();

export default registerAdapterPack({
  key: 'vuetify3',
  components: {
    checkbox: lazy(() => import('../../components/inputs/checkbox/adapters/vuetify3.vue')),
    'checkbox-group': lazy(() => import('../../components/inputs/checkbox-group/adapters/vuetify3.vue')),
    color: lazy(() => import('../../components/inputs/color/adapters/vuetify3.vue')),
    date: lazy(() => import('../../components/inputs/date/adapters/vuetify3.vue')),
    file: lazy(() => import('../../components/inputs/file/adapters/vuetify3.vue')),
    number: lazy(() => import('../../components/inputs/number/adapters/vuetify3.vue')),
    radio: lazy(() => import('../../components/inputs/radio/adapters/vuetify3.vue')),
    range: lazy(() => import('../../components/inputs/range/adapters/vuetify3.vue')),
    select: lazy(() => import('../../components/inputs/select/adapters/vuetify3.vue')),
    'spin-number': lazy(() => import('../../components/inputs/spin-number/adapters/vuetify3.vue')),
    switch: lazy(() => import('../../components/inputs/switch/adapters/vuetify3.vue')),
    tags: lazy(() => import('../../components/inputs/tags/adapters/vuetify3.vue')),
    text: lazy(() => import('../../components/inputs/text/adapters/vuetify3.vue')),
    textarea: lazy(() => import('../../components/inputs/textarea/adapters/vuetify3.vue')),
    time: lazy(() => import('../../components/inputs/time/adapters/vuetify3.vue')),
    'structure/List': lazy(() => import('../../components/structure/List/adapters/vuetify-3.vue')),
    'structure/MultiLangSection': lazy(
      () => import('../../components/structure/MultiLangSection/adapters/vuetify-3.vue')
    ),
    'structure/Section': lazy(() => import('../../components/structure/Section/adapters/vuetify-3.vue')),
    'structure/Tabs': lazy(() => import('../../components/structure/Tabs/adapters/vuetify-3.vue'))
  }
});
