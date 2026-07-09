import { registerMany } from './InputMetaRegistry';

// Meta files are no longer used - they've been replaced with direct component definitions
// All input components now include their metadata directly

// Legacy import stubs (commented out - .meta files no longer exist)
/*
import TextMeta from '../../components/inputs/meta/TextInput.meta'
import TextareaMeta from '../../components/inputs/meta/Textarea.meta'
import EditorMeta from '../../components/inputs/meta/Editor.meta'
import MapMeta from '../../components/inputs/meta/Map.meta'
import SelectMeta, { SelectSearchMeta } from '../../components/inputs/meta/Select.meta'
import CheckBoxMeta from '../../components/inputs/meta/CheckBox.meta'
import NumberMeta from '../../components/inputs/meta/Number.meta'
import RangeMeta from '../../components/inputs/meta/Range.meta'
import DateMeta from '../../components/inputs/meta/Date.meta'
import TimeMeta from '../../components/inputs/meta/Time.meta'
import DateTimeMeta from '../../components/inputs/meta/DateTime.meta'
import ButtonMeta from '../../components/inputs/meta/Button.meta'
import CodeMeta from '../../components/inputs/meta/Code.meta'
import ImageMeta from '../../components/inputs/meta/Image.meta'
import CheckBoxGroupMeta from '../../components/inputs/meta/CheckBoxGroup.meta'
import SpinNumberMeta from '../../components/inputs/meta/SpinNumber.meta'
import EmailMeta from '../../components/inputs/meta/Email.meta'
import PasswordMeta from '../../components/inputs/meta/Password.meta'
import UrlMeta from '../../components/inputs/meta/Url.meta'
*/

// Structure metas (stay in their directory) - ALSO COMMENTED OUT
/*
import TabsMeta from '../../components/structure/meta/Tabs.meta'
import TabMeta from '../../components/structure/meta/Tab.meta'
import ColumnsMeta from '../../components/structure/meta/Columns.meta'
import ColumnMeta from '../../components/structure/meta/Column.meta'
import ListMeta from '../../components/structure/meta/List.meta'
import SectionMeta from '../../components/structure/meta/Section.meta'
import SwitchSectionMeta from '../../components/structure/meta/SwitchSection.meta'
*/

export function initializeDefaultInputMeta() {
  try {
    // Legacy meta registration - disabled as .meta files no longer exist
    registerMany([
      // All meta registration has been moved to individual components
    ]);
  } catch (e) {
    // Non-fatal: meta registration is best-effort
    // eslint-disable-next-line no-console
    console.warn('[EFI] Failed to register default input meta:', e);
  }
}
