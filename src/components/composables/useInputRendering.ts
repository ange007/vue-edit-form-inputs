/**
 * Composable for input component rendering
 */
import {
  TextInput,
  TextareaInput,
  CheckboxInput,
  SelectInput,
  RadioInput,
  NumberInput,
  RangeInput,
  DateInput,
  TimeInput,
  FileInput,
  TagsInput,
  RichTextInput,
  ColorInput,
  ColorPaletteInput,
  GradientInput,
  SwitchInput,
  ButtonInput,
  MapInput,
  ImageInput,
  CodeInput,
  EditorInput,
  CheckboxGroupInput,
  SpinNumberInput
} from '../inputs';

import Section from '../structure/Section/index.vue';
import Columns from '../structure/Columns.vue';
import Tabs from '../structure/Tabs/index.vue';
import List from '../structure/List/index.vue';
import SwitchSection from '../structure/SwitchSection.vue';
import MultiLangSection from '../structure/MultiLangSection/index.vue';

export function useInputRendering() {
  const componentMap: Record<string, any> = {
    // Text-based inputs
    'text': TextInput,
    'email': TextInput,
    'password': TextInput,
    'url': TextInput,
    'tel': TextInput,
    'search': TextInput,
    // Other simple inputs
    'textarea': TextareaInput,
    'number': NumberInput,
    'range': RangeInput,
    'date': DateInput,
    'datetime': DateInput,
    'datetime-local': DateInput,
    'time': TimeInput,
    'color': ColorInput,
    'color-palette': ColorPaletteInput,
    'gradient': GradientInput,
    'checkbox': CheckboxInput,
    'switch': SwitchInput,
    'radio': RadioInput,
    'select': SelectInput,
    'file': FileInput,
    'image': ImageInput,
    'hidden': 'input',
    // Complex inputs
    'tags': TagsInput,
    'editor': EditorInput,
    'rich-text': RichTextInput,
    'code': CodeInput,
    'map': MapInput,
    'button': ButtonInput,
    'checkbox-group': CheckboxGroupInput,
    'spin-number': SpinNumberInput,
    // Structure components
    'section': Section,
    'columns': Columns,
    'tabs': Tabs,
    'list': List,
    'switch-section': SwitchSection,
    'multilang-section': MultiLangSection
  };

  const getRenderedComponent = (input: any): any => {
    if (!input) {
      console.warn('[EditFormInputs] getRenderedComponent: Invalid input');

      return 'div';
    }

    const type = input.getType ? input.getType() : (input.schema?.type || input.type || 'text');
    const component = componentMap[type];

    if (!component) {
      console.warn(`[EditFormInputs] getRenderedComponent: Unknown input type "${type}", falling back to TextInput`);

      return TextInput;
    }

    return component;
  };

  return {
    getRenderedComponent,
    componentMap
  };
}
