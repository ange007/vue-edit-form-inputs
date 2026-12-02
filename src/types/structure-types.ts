import { TBaseFormInputSchema, IEditFormInputOptions } from './interfaces';
import { DeepLevel } from './index';

export type StructureType =
  | 'tabs'
  | 'columns'
  | 'list'
  | 'compact-list'
  | 'accordion'
  | 'accordion-section'
  | 'section'
  | 'tab'
  | 'column'
  | 'switch-section'
  | 'multilang-section';

export interface TabsStructureSchema extends TBaseFormInputSchema {
  type: 'tabs';
  tabs: Array<{
    key: string;
    label: string | Record<string, string>;
    icon?: string;
    disabled?: boolean;
    closable?: boolean;
    structure: TBaseFormInputSchema[];
  }>;
  position?: 'top' | 'bottom' | 'left' | 'right';
  variant?: 'tabs' | 'pills' | 'underline';
  justified?: boolean;
  fill?: boolean;
  lazy?: boolean;
  keepAlive?: boolean;
}

export interface ColumnsStructureSchema {
  type: 'columns';
  columns: Array<{
    size?: number | string;
    offset?: number | string;
    order?: number;
    structure: TBaseFormInputSchema[];
    class?: string | string[];
    style?: Record<string, any>;
  }>;
  gutter?: number;
  align?: 'top' | 'middle' | 'bottom';
  justify?: 'start' | 'end' | 'center' | 'space-around' | 'space-between';
  responsive?: {
    xs?: any;
    sm?: any;
    md?: any;
    lg?: any;
    xl?: any;
  };
}

export interface ListStructureSchema extends TBaseFormInputSchema {
  type: 'list';
  items: TBaseFormInputSchema[];
  itemKey?: string;
  addable?: boolean;
  removable?: boolean;
  sortable?: boolean;
  draggable?: boolean;
  minItems?: number;
  maxItems?: number;
  addButtonText?: string | Record<string, string>;
  removeButtonText?: string | Record<string, string>;
  emptyText?: string | Record<string, string>;
  itemTemplate?: TBaseFormInputSchema[];
}

export interface AccordionStructureSchema extends TBaseFormInputSchema {
  type: 'accordion';
  items: Array<{
    key: string;
    title: string | Record<string, string>;
    content: TBaseFormInputSchema[];
    disabled?: boolean;
    expanded?: boolean;
  }>;
  multiple?: boolean;
  variant?: 'default' | 'flush' | 'bordered';
}

export interface SectionStructureSchema extends TBaseFormInputSchema {
  type: 'section';
  title?: string | Record<string, string>;
  description?: string | Record<string, string>;
  structure: TBaseFormInputSchema[];
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  divider?: boolean;
  spacing?: 'none' | 'small' | 'medium' | 'large';
}

export interface CompactListStructureSchema extends TBaseFormInputSchema {
  type: 'compact-list';
  itemSchema?: TBaseFormInputSchema[];
  itemOptions?: Record<string, any>;
  allowAdd?: boolean;
  allowRemove?: boolean;
  canSort?: boolean;
  minItems?: number;
  maxItems?: number;
}

export type AnyStructureSchema =
  | TabsStructureSchema
  | ColumnsStructureSchema
  | ListStructureSchema
  | AccordionStructureSchema
  | SectionStructureSchema;

export interface StructureOptions extends IEditFormInputOptions {
  animation?: boolean;
  animationDuration?: number;

  tabsOptions?: {
    lazy?: boolean;
    keepAlive?: boolean;
    scrollable?: boolean;
    closable?: boolean;
  };

  columnsOptions?: {
    responsive?: boolean;
    breakpoints?: Record<string, number>;
    gutter?: number;
  };

  listOptions?: {
    virtualized?: boolean;
    itemHeight?: number;
    maxHeight?: number;
    sortHandle?: string;
  };
}

export interface StructureState {
  activeTab?: string;
  tabHistory?: string[];

  columnSizes?: number[];

  listItems?: any[];
  selectedItems?: any[];
  sortOrder?: Array<{ field: string; direction: 'asc' | 'desc' }>;

  expandedItems?: string[];

  collapsed?: Record<string, boolean>;
  loading?: Record<string, boolean>;
  errors?: Record<string, string[]>;
}

export interface StructureEvents {
  'tab:change'?: (activeTab: string, previousTab: string) => void;
  'tab:close'?: (tabKey: string) => void;
  'tab:add'?: (tab: any) => void;

  'column:resize'?: (columnIndex: number, newSize: number) => void;

  'list:add'?: (item: any, index: number) => void;
  'list:remove'?: (item: any, index: number) => void;
  'list:sort'?: (items: any[], oldIndex: number, newIndex: number) => void;
  'list:select'?: (selectedItems: any[]) => void;

  'accordion:expand'?: (itemKey: string, expanded: boolean) => void;

  'structure:mount'?: (type: StructureType, deepLevel: DeepLevel) => void;
  'structure:unmount'?: (type: StructureType, deepLevel: DeepLevel) => void;
  'structure:update'?: (data: any) => void;
}

export interface StructureConfig {
  defaultDeepLevel?: DeepLevel;
  maxDeepLevel?: DeepLevel;

  animations?: {
    enabled?: boolean;
    duration?: number;
    easing?: string;
  };

  validation?: {
    validateOnChange?: boolean;
    validateOnBlur?: boolean;
    showErrors?: boolean;
  };

  i18n?: {
    addButtonText?: string;
    removeButtonText?: string;
    emptyText?: string;
    loadingText?: string;
    errorText?: string;
  };

  ui?: {
    showBorders?: boolean;
    showShadows?: boolean;
    spacing?: 'compact' | 'normal' | 'comfortable';
    theme?: 'light' | 'dark' | 'auto';
  };
}
