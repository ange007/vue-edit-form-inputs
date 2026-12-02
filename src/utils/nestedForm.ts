import { defineAsyncComponent } from 'vue';

/**
 * The form a structure draws for its rows / sections / tabs. Async because EditFormInputs imports the structures
 * (a static import would be circular). One shared wrapper, so the outer form can start its load with the schema
 * and a nested form is registered with the parent on the same render as its structure, not a load later.
 */
export const NestedEditFormInputs = defineAsyncComponent(() =>
  import('../components/EditFormInputs.vue').then(m => m.default)
);
