import {
  TextInput, TextareaInput, CheckboxInput, SelectInput, RadioInput,
  NumberInput, RangeInput, DateInput, TimeInput, FileInput, TagsInput,
  RichTextInput, ColorInput, ColorPaletteInput, GradientInput,
  SwitchInput, ButtonInput, MapInput,
  ImageInput, CodeInput, EditorInput, CheckboxGroupInput, SpinNumberInput,
  ButtonToggleGroupInput, DateTimeInput, DateRangeInput, ComboboxInput
} from './inputs';
import Section from './structure/Section/index.vue';
import Columns from './structure/Columns.vue';
import Tabs from './structure/Tabs/index.vue';
import List from './structure/List/index.vue';
import SwitchSection from './structure/SwitchSection.vue';
import MultiLangSection from './structure/MultiLangSection/index.vue';
import Accordion from './structure/Accordion/index.vue';
import CompactList from './structure/CompactList/index.vue';
import LanguageSelector from './common/LanguageSelector.vue';

export const inputComponents = {
  TextInput, TextareaInput, CheckboxInput, SelectInput, RadioInput,
  NumberInput, RangeInput, DateInput, TimeInput, FileInput, TagsInput,
  RichTextInput, ColorInput, ColorPaletteInput, GradientInput,
  SwitchInput, ButtonInput, MapInput,
  ImageInput, CodeInput, EditorInput, CheckboxGroupInput, SpinNumberInput,
  ButtonToggleGroupInput, DateTimeInput, DateRangeInput, ComboboxInput,
  Section, Columns, Tabs, List, SwitchSection, MultiLangSection, Accordion,
  CompactList, LanguageSelector
};
