import { INTERNAL_PROP_NAMES } from '../utils/fieldBindings';
import { lazyComponent } from '../utils/lazyComponent';
import TextInput from './inputs/text/index.vue';
import TextareaInput from './inputs/textarea/index.vue';
import CheckboxInput from './inputs/checkbox/index.vue';
import SelectInput from './inputs/select/index.vue';
import RadioInput from './inputs/radio/index.vue';
import NumberInput from './inputs/number/index.vue';
import RangeInput from './inputs/range/index.vue';
import DateInput from './inputs/date/index.vue';
import TimeInput from './inputs/time/index.vue';
import FileInput from './inputs/file/index.vue';
import TagsInput from './inputs/tags/index.vue';
import ColorInput from './inputs/color/index.vue';
import SwitchInput from './inputs/switch/index.vue';
import ButtonInput from './inputs/button/index.vue';
import CheckboxGroupInput from './inputs/checkbox-group/index.vue';
import SpinNumberInput from './inputs/spin-number/index.vue';
import ButtonToggleGroupInput from './inputs/button-toggle-group/index.vue';
import DateTimeInput from './inputs/date-time/index.vue';
import Section from './structure/Section/index.vue';
import Columns from './structure/Columns.vue';
import SwitchSection from './structure/SwitchSection.vue';
import LanguageSelector from './common/LanguageSelector.vue';

// The heavy and rarely used inputs and structures: one chunk each, loaded when a form first draws one.
// install() registers these same wrappers, so `app.use(plugin)` does not load them either.
const lazy = (load: () => Promise<unknown>) => lazyComponent(load, INTERNAL_PROP_NAMES);

export const RichTextInput = lazy(() => import('./inputs/rich-text/index.vue'));
export const ColorPaletteInput = lazy(() => import('./inputs/color-palette/index.vue'));
export const GradientInput = lazy(() => import('./inputs/gradient/index.vue'));
export const MapInput = lazy(() => import('./inputs/map/index.vue'));
export const ImageInput = lazy(() => import('./inputs/image/index.vue'));
export const CodeInput = lazy(() => import('./inputs/code/index.vue'));
export const EditorInput = lazy(() => import('./inputs/editor/index.vue'));
export const DateRangeInput = lazy(() => import('./inputs/date-range/index.vue'));
export const ComboboxInput = lazy(() => import('./inputs/select-search/index.vue'));
export const Tabs = lazy(() => import('./structure/Tabs/index.vue'));
export const List = lazy(() => import('./structure/List/index.vue'));
export const MultiLangSection = lazy(() => import('./structure/MultiLangSection/index.vue'));
export const Accordion = lazy(() => import('./structure/Accordion/index.vue'));
export const CompactList = lazy(() => import('./structure/CompactList/index.vue'));

export const inputComponents = {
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
  SpinNumberInput,
  ButtonToggleGroupInput,
  DateTimeInput,
  DateRangeInput,
  ComboboxInput,
  Section,
  Columns,
  Tabs,
  List,
  SwitchSection,
  MultiLangSection,
  Accordion,
  CompactList,
  LanguageSelector
};
