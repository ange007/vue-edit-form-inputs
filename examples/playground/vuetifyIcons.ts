/**
 * Vuetify draws its icons with an icon font (@mdi/font), which the demo does not ship. This icon set
 * renders the few icons the fields use as inline SVG instead (paths from Material Icons, Apache 2.0).
 * Vuetify hands over its default alias names (`mdi-close`, `mdi-checkbox-marked`, ...).
 */
import { defineComponent, h } from 'vue';

const PATHS: Record<string, string> = {
  'mdi-close': 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  'mdi-close-circle':
    'M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z',
  'mdi-check': 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
  'mdi-chevron-down': 'M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z',
  'mdi-chevron-up': 'M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z',
  'mdi-chevron-left': 'M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z',
  'mdi-chevron-right': 'M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z',
  'mdi-menu-down': 'M7 10l5 5 5-5z',
  'mdi-menu-up': 'M7 14l5-5 5 5z',
  'mdi-plus': 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
  'mdi-minus': 'M19 13H5v-2h14v2z',
  'mdi-checkbox-blank-outline':
    'M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z',
  'mdi-checkbox-marked':
    'M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z',
  'mdi-minus-box': 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10H7v-2h10v2z',
  'mdi-radiobox-blank':
    'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z',
  'mdi-radiobox-marked':
    'M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm0-5C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z'
};

export const InlineIcon = defineComponent({
  name: 'DemoInlineIcon',
  props: { icon: { type: String, default: '' }, tag: { type: String, default: 'i' } },
  setup(props) {
    return () =>
      h(props.tag, { class: 'v-icon__svg-wrap', 'aria-hidden': 'true', style: 'display:inline-flex' }, [
        h(
          'svg',
          { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24', class: 'v-icon__svg', fill: 'currentColor' },
          [PATHS[props.icon] ? h('path', { d: PATHS[props.icon] }) : null]
        )
      ]);
  }
});

export const iconOptions = { defaultSet: 'demo', sets: { demo: { component: InlineIcon } } };
