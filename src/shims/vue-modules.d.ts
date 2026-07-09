declare module '*.vue' {
  import type { DefineComponent } from 'vue-demi';
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>;
  export default component;
}

declare module 'bootstrap-vue-3' {
  const x: any;
  export = x
}

declare module 'bootstrap-vue-next' {
  const x: any;
  export = x
}

declare module 'vuetify/components' {
  const x: any;
  export = x
}
