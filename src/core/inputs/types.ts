import type { IBaseEditFormInput, TBaseFormInputSchema } from '../../types/interfaces';

export type InputConstructor = new (schema: TBaseFormInputSchema, options?: any) => IBaseEditFormInput;

export type VueComponent = any;

export interface InputTypeRegistration {
  constructor: InputConstructor;
  component: VueComponent;
  defaultProps?: Record<string, any>;
  validator?: (schema: TBaseFormInputSchema) => boolean;
}
