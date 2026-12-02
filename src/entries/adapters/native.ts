/**
 * `vue-edit-form-inputs/adapters/native` - plain HTML controls, no component framework.
 *
 * The native field components are part of the package root (they are every field's fallback), so
 * there is nothing to register: this entry exists so that every adapter has the same import, and it
 * gives the native UI adapter object.
 */
import { NativeAdapter } from '../../adapters/base/native';
import type { AdapterPack } from '../../adapters/components';

/** The UI adapter object (component names, form-group wrapper) of plain HTML. */
export const adapter = NativeAdapter;

const pack: AdapterPack = { key: 'native', components: {} };

export default pack;
