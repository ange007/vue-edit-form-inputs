/**
 * `vue-edit-form-inputs/adapters/bootstrap-vue3` - bootstrap-vue-next (Vue 3).
 *
 * Import it once in the application (`import 'vue-edit-form-inputs/adapters/bootstrap-vue3'`): it registers
 * the field components of this framework, which the package root never imports. Each one is
 * loaded when a field first renders with it.
 */
import { lazyAdapter as lazy } from '../../adapters/lazyAdapter';
import { registerAdapterPack } from '../../adapters/components';
import { createBootstrapVue3Adapter } from '../../adapters/vue3/bootstrap-vue3';

/** The UI adapter object (component names, form-group wrapper) of the same framework. */
export const adapter = createBootstrapVue3Adapter();

export default registerAdapterPack({
  key: 'bootstrap3',
  components: {
    checkbox: lazy(() => import('../../components/inputs/checkbox/adapters/bootstrap-vue3.vue')),
    'checkbox-group': lazy(() => import('../../components/inputs/checkbox-group/adapters/bootstrap-vue3.vue')),
    color: lazy(() => import('../../components/inputs/color/adapters/bootstrap-vue3.vue')),
    date: lazy(() => import('../../components/inputs/date/adapters/bootstrap-vue3.vue')),
    file: lazy(() => import('../../components/inputs/file/adapters/bootstrap-vue3.vue')),
    number: lazy(() => import('../../components/inputs/number/adapters/bootstrap-vue3.vue')),
    radio: lazy(() => import('../../components/inputs/radio/adapters/bootstrap-vue3.vue')),
    range: lazy(() => import('../../components/inputs/range/adapters/bootstrap-vue3.vue')),
    select: lazy(() => import('../../components/inputs/select/adapters/bootstrap-vue3.vue')),
    'spin-number': lazy(() => import('../../components/inputs/spin-number/adapters/bootstrap-vue3.vue')),
    switch: lazy(() => import('../../components/inputs/switch/adapters/bootstrap-vue3.vue')),
    tags: lazy(() => import('../../components/inputs/tags/adapters/bootstrap-vue3.vue')),
    text: lazy(() => import('../../components/inputs/text/adapters/bootstrap-vue3.vue')),
    textarea: lazy(() => import('../../components/inputs/textarea/adapters/bootstrap-vue3.vue')),
    time: lazy(() => import('../../components/inputs/time/adapters/bootstrap-vue3.vue')),
    'structure/List': lazy(() => import('../../components/structure/List/adapters/bootstrap-vue-next.vue')),
    'structure/MultiLangSection': lazy(
      () => import('../../components/structure/MultiLangSection/adapters/bootstrap-vue-next.vue')
    ),
    'structure/Section': lazy(() => import('../../components/structure/Section/adapters/bootstrap-vue-next.vue')),
    'structure/Tabs': lazy(() => import('../../components/structure/Tabs/adapters/bootstrap-vue-next.vue'))
  }
});
