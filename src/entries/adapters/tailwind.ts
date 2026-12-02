/**
 * `vue-edit-form-inputs/adapters/tailwind` - Tailwind CSS classes, no component framework.
 *
 * Import it once in the application (`import 'vue-edit-form-inputs/adapters/tailwind'`): it registers
 * the field components of this framework, which the package root never imports. Each one is
 * loaded when a field first renders with it.
 */
import { lazyAdapter as lazy } from '../../adapters/lazyAdapter';
import { registerAdapterPack } from '../../adapters/components';
import { createTailwind3Adapter } from '../../adapters/vue3/tailwind3';

/** The UI adapter object (component names, form-group wrapper) of the same framework. */
export const adapter = createTailwind3Adapter();

export default registerAdapterPack({
  key: 'tailwind',
  components: {
    checkbox: lazy(() => import('../../components/inputs/checkbox/adapters/tailwind.vue')),
    'checkbox-group': lazy(() => import('../../components/inputs/checkbox-group/adapters/tailwind.vue')),
    color: lazy(() => import('../../components/inputs/color/adapters/tailwind.vue')),
    date: lazy(() => import('../../components/inputs/date/adapters/tailwind.vue')),
    file: lazy(() => import('../../components/inputs/file/adapters/tailwind.vue')),
    number: lazy(() => import('../../components/inputs/number/adapters/tailwind.vue')),
    radio: lazy(() => import('../../components/inputs/radio/adapters/tailwind.vue')),
    range: lazy(() => import('../../components/inputs/range/adapters/tailwind.vue')),
    select: lazy(() => import('../../components/inputs/select/adapters/tailwind.vue')),
    'spin-number': lazy(() => import('../../components/inputs/spin-number/adapters/tailwind.vue')),
    switch: lazy(() => import('../../components/inputs/switch/adapters/tailwind.vue')),
    tags: lazy(() => import('../../components/inputs/tags/adapters/tailwind.vue')),
    text: lazy(() => import('../../components/inputs/text/adapters/tailwind.vue')),
    textarea: lazy(() => import('../../components/inputs/textarea/adapters/tailwind.vue')),
    time: lazy(() => import('../../components/inputs/time/adapters/tailwind.vue')),
    'structure/List': lazy(() => import('../../components/structure/List/adapters/tailwind.vue')),
    'structure/MultiLangSection': lazy(
      () => import('../../components/structure/MultiLangSection/adapters/tailwind.vue')
    ),
    'structure/Section': lazy(() => import('../../components/structure/Section/adapters/tailwind.vue')),
    'structure/Tabs': lazy(() => import('../../components/structure/Tabs/adapters/tailwind.vue'))
  }
});
