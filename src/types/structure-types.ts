import { TBaseFormInputSchema, IEditFormInputOptions } from './interfaces';
import { DeepLevel } from './index';

// Base structure types
export type StructureType =
  | 'tabs'
  | 'columns'
  | 'list'
  | 'compact-list'
  | 'card'
  | 'group'
  | 'accordion'
  | 'accordion-section'
  | 'stepper'
  | 'grid'
  | 'panel'
  | 'section'
  | 'tab'
  | 'column'
  | 'switch-section'
  | 'multilang-section'

// Tabs structure types
export interface TabsStructureSchema extends TBaseFormInputSchema {
  type: 'tabs'
  tabs: Array<{
    key: string
    label: string | Record<string, string>
    icon?: string
    disabled?: boolean
    closable?: boolean
    structure: TBaseFormInputSchema[]
  }>
  position?: 'top' | 'bottom' | 'left' | 'right'
  variant?: 'tabs' | 'pills' | 'underline'
  justified?: boolean
  fill?: boolean
  lazy?: boolean
  keepAlive?: boolean
}

// Columns structure types
export interface ColumnsStructureSchema {
  type: 'columns'
  columns: Array<{
    size?: number | string
    offset?: number | string
    order?: number
    structure: TBaseFormInputSchema[]
    class?: string | string[]
    style?: Record<string, any>
  }>
  gutter?: number
  align?: 'top' | 'middle' | 'bottom'
  justify?: 'start' | 'end' | 'center' | 'space-around' | 'space-between'
  responsive?: {
    xs?: any
    sm?: any
    md?: any
    lg?: any
    xl?: any
  }
}

// List structure types
export interface ListStructureSchema extends TBaseFormInputSchema {
  type: 'list'
  items: TBaseFormInputSchema[]
  itemKey?: string
  addable?: boolean
  removable?: boolean
  sortable?: boolean
  draggable?: boolean
  minItems?: number
  maxItems?: number
  addButtonText?: string | Record<string, string>
  removeButtonText?: string | Record<string, string>
  emptyText?: string | Record<string, string>
  itemTemplate?: TBaseFormInputSchema[]
}

// Card structure types
export interface CardStructureSchema extends TBaseFormInputSchema {
  type: 'card'
  title?: string | Record<string, string>
  subtitle?: string | Record<string, string>
  header?: TBaseFormInputSchema[]
  body: TBaseFormInputSchema[]
  footer?: TBaseFormInputSchema[]
  collapsible?: boolean
  collapsed?: boolean
  removable?: boolean
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info'
  border?: boolean
  shadow?: boolean
}

// Group structure types
export interface GroupStructureSchema extends TBaseFormInputSchema {
  type: 'group'
  title?: string | Record<string, string>
  description?: string | Record<string, string>
  structure: TBaseFormInputSchema[]
  collapsible?: boolean
  collapsed?: boolean
  border?: boolean
  background?: boolean
  spacing?: 'none' | 'small' | 'medium' | 'large'
}

// Accordion structure types
export interface AccordionStructureSchema extends TBaseFormInputSchema {
  type: 'accordion'
  items: Array<{
    key: string
    title: string | Record<string, string>
    content: TBaseFormInputSchema[]
    disabled?: boolean
    expanded?: boolean
  }>
  multiple?: boolean
  variant?: 'default' | 'flush' | 'bordered'
}

// Stepper structure types
export interface StepperStructureSchema extends TBaseFormInputSchema {
  type: 'stepper'
  steps: Array<{
    key: string
    title: string | Record<string, string>
    description?: string | Record<string, string>
    icon?: string
    structure: TBaseFormInputSchema[]
    validation?: boolean
    optional?: boolean
  }>
  currentStep?: number
  orientation?: 'horizontal' | 'vertical'
  variant?: 'default' | 'dots' | 'progress'
  showNumbers?: boolean
  showProgress?: boolean
  allowSkip?: boolean
}

// Grid structure types
export interface GridStructureSchema extends TBaseFormInputSchema {
  type: 'grid'
  rows: Array<{
    columns: Array<{
      span?: number
      offset?: number
      structure: TBaseFormInputSchema[]
    }>
  }>
  gutter?: number | [number, number]
  align?: 'top' | 'middle' | 'bottom'
  justify?: 'start' | 'end' | 'center' | 'space-around' | 'space-between'
}

// Panel structure types
export interface PanelStructureSchema extends TBaseFormInputSchema {
  type: 'panel'
  title?: string | Record<string, string>
  structure: TBaseFormInputSchema[]
  collapsible?: boolean
  collapsed?: boolean
  closable?: boolean
  resizable?: boolean
  size?: 'small' | 'medium' | 'large'
  position?: 'left' | 'right' | 'top' | 'bottom'
}

// Section structure types
export interface SectionStructureSchema extends TBaseFormInputSchema {
  type: 'section'
  title?: string | Record<string, string>
  description?: string | Record<string, string>
  structure: TBaseFormInputSchema[]
  level?: 1 | 2 | 3 | 4 | 5 | 6
  divider?: boolean
  spacing?: 'none' | 'small' | 'medium' | 'large'
}

// CompactList structure type
export interface CompactListStructureSchema extends TBaseFormInputSchema {
  type: 'compact-list'
  itemSchema?: TBaseFormInputSchema[]
  itemOptions?: Record<string, any>
  allowAdd?: boolean
  allowRemove?: boolean
  canSort?: boolean
  minItems?: number
  maxItems?: number
}

// Union type for all structure schemas
export type AnyStructureSchema =
  | TabsStructureSchema
  | ColumnsStructureSchema
  | ListStructureSchema
  | CardStructureSchema
  | GroupStructureSchema
  | AccordionStructureSchema
  | StepperStructureSchema
  | GridStructureSchema
  | PanelStructureSchema
  | SectionStructureSchema

// Structure component options types
export interface StructureOptions extends IEditFormInputOptions {
  // General options
  animation?: boolean
  animationDuration?: number

  // Tabs options
  tabsOptions?: {
    lazy?: boolean
    keepAlive?: boolean
    scrollable?: boolean
    closable?: boolean
  }

  // Columns options
  columnsOptions?: {
    responsive?: boolean
    breakpoints?: Record<string, number>
    gutter?: number
  }

  // List options
  listOptions?: {
    virtualized?: boolean
    itemHeight?: number
    maxHeight?: number
    sortHandle?: string
  }

  // Card options
  cardOptions?: {
    hover?: boolean
    clickable?: boolean
    elevation?: number
  }
}

// Structure component state types
export interface StructureState {
  // Tabs state
  activeTab?: string
  tabHistory?: string[]

  // Columns state
  columnSizes?: number[]

  // List state
  listItems?: any[]
  selectedItems?: any[]
  sortOrder?: Array<{ field: string; direction: 'asc' | 'desc' }>

  // Accordion state
  expandedItems?: string[]

  // Stepper state
  currentStep?: number
  completedSteps?: number[]
  stepValidation?: Record<string, boolean>

  // General state
  collapsed?: Record<string, boolean>
  loading?: Record<string, boolean>
  errors?: Record<string, string[]>
}

// Structure component event types
export interface StructureEvents {
  // Tab events
  'tab:change'?: (activeTab: string, previousTab: string) => void
  'tab:close'?: (tabKey: string) => void
  'tab:add'?: (tab: any) => void

  // Column events
  'column:resize'?: (columnIndex: number, newSize: number) => void

  // List events
  'list:add'?: (item: any, index: number) => void
  'list:remove'?: (item: any, index: number) => void
  'list:sort'?: (items: any[], oldIndex: number, newIndex: number) => void
  'list:select'?: (selectedItems: any[]) => void

  // Card events
  'card:collapse'?: (collapsed: boolean) => void
  'card:remove'?: () => void

  // Accordion events
  'accordion:expand'?: (itemKey: string, expanded: boolean) => void

  // Stepper events
  'stepper:change'?: (currentStep: number, previousStep: number) => void
  'stepper:complete'?: (step: number) => void
  'stepper:validate'?: (step: number) => Promise<boolean>

  // General events
  'structure:mount'?: (type: StructureType, deepLevel: DeepLevel) => void
  'structure:unmount'?: (type: StructureType, deepLevel: DeepLevel) => void
  'structure:update'?: (data: any) => void
}

// Structure component configuration types
export interface StructureConfig {
  // Global settings
  defaultDeepLevel?: DeepLevel
  maxDeepLevel?: DeepLevel

  // Animation settings
  animations?: {
    enabled?: boolean
    duration?: number
    easing?: string
  }

  // Validation settings
  validation?: {
    validateOnChange?: boolean
    validateOnBlur?: boolean
    showErrors?: boolean
  }

  // Localization settings
  i18n?: {
    addButtonText?: string
    removeButtonText?: string
    emptyText?: string
    loadingText?: string
    errorText?: string
  }

  // UI settings
  ui?: {
    showBorders?: boolean
    showShadows?: boolean
    spacing?: 'compact' | 'normal' | 'comfortable'
    theme?: 'light' | 'dark' | 'auto'
  }
}
