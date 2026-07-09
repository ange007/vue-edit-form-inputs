/**
 * Structure Builder Utilities
 *
 * This module provides reusable functions for creating complex form structures
 * like columns, tabs, sections, and other layout components.
 */

// ==========================================
// LAYOUT STRUCTURE BUILDERS
// ==========================================

/**
 * Creates a column structure schema
 * @param {array} columns - Array of column definitions
 * @param {string} key - Structure key
 * @param {object} options - Additional options
 * @returns {object} Column structure schema
 */
export const createColumnStructure = (columns, key = 'columns', options = {}) => ({
  type: 'columns',
  key,
  inputs: columns.map((col, index) => ({
    type: 'column',
    key: col.key || `col-${index}`,
    size: col.size || 12,
    inputs: col.inputs || [],
    ...col.options
  })),
  ...options
});

/**
 * Creates a single column definition
 * @param {array} inputs - Column inputs
 * @param {number} size - Column size (1-12)
 * @param {string} key - Column key
 * @param {object} options - Additional options
 * @returns {object} Column definition
 */
export const createColumn = (inputs, size = 12, key = null, options = {}) => ({
  inputs,
  size,
  key,
  options
});

/**
 * Creates a tab structure schema
 * @param {array} tabs - Array of tab definitions
 * @param {string} key - Structure key
 * @param {object} options - Additional options
 * @returns {object} Tab structure schema
 */
export const createTabStructure = (tabs, key = 'tabs', options = {}) => ({
  type: 'tabs',
  key,
  inputs: tabs.map(tab => ({
    type: 'tab',
    label: tab.label,
    key: tab.key,
    inputs: tab.inputs || [],
    ...tab.options
  })),
  ...options
});

/**
 * Creates a single tab definition
 * @param {string} label - Tab label
 * @param {array} inputs - Tab inputs
 * @param {string} key - Tab key
 * @param {object} options - Additional options
 * @returns {object} Tab definition
 */
export const createTab = (label, inputs, key = null, options = {}) => ({
  label,
  inputs,
  key: key || label.toLowerCase().replace(/\s+/g, '-'),
  options
});

/**
 * Creates a section structure schema
 * @param {string} label - Section label
 * @param {array} inputs - Section inputs
 * @param {string} key - Section key
 * @param {object} options - Additional options
 * @returns {object} Section structure schema
 */
export const createSectionStructure = (label, inputs, key = null, options = {}) => ({
  type: 'section',
  key: key || label.toLowerCase().replace(/\s+/g, '-'),
  label,
  inputs,
  ...options
});

/**
 * Creates a list structure schema
 * @param {array} itemInputs - Template inputs for list items
 * @param {array} value - Default list values
 * @param {string} key - List key
 * @param {object} options - Additional options
 * @returns {object} List structure schema
 */
export const createListStructure = (itemInputs, value = [], key = 'list', options = {}) => ({
  type: 'list',
  key,
  inputs: itemInputs,
  value,
  options: {
    addText: 'Add Item',
    removeText: 'Remove',
    sortable: true,
    ...options
  }
});

/**
 * Creates a switch section structure schema
 * @param {string} label - Section label
 * @param {array} inputs - Section inputs
 * @param {string} switchKey - Switch input key
 * @param {string} key - Section key
 * @param {object} options - Additional options
 * @returns {object} Switch section structure schema
 */
export const createSwitchSectionStructure = (label, inputs, switchKey, key = null, options = {}) => ({
  type: 'switch-section',
  key: key || label.toLowerCase().replace(/\s+/g, '-'),
  label,
  inputs,
  options: {
    switchKey,
    ...options
  }
});

// ==========================================
// COMMON LAYOUT PATTERNS
// ==========================================

/**
 * Creates a two-column layout
 * @param {array} leftInputs - Left column inputs
 * @param {array} rightInputs - Right column inputs
 * @param {string} key - Structure key
 * @returns {object} Two-column structure
 */
export const createTwoColumnLayout = (leftInputs, rightInputs, key = 'two-columns') =>
  createColumnStructure([
    createColumn(leftInputs, 6, 'left-col'),
    createColumn(rightInputs, 6, 'right-col')
  ], key);

/**
 * Creates a three-column layout
 * @param {array} leftInputs - Left column inputs
 * @param {array} centerInputs - Center column inputs
 * @param {array} rightInputs - Right column inputs
 * @param {string} key - Structure key
 * @returns {object} Three-column structure
 */
export const createThreeColumnLayout = (leftInputs, centerInputs, rightInputs, key = 'three-columns') =>
  createColumnStructure([
    createColumn(leftInputs, 4, 'left-col'),
    createColumn(centerInputs, 4, 'center-col'),
    createColumn(rightInputs, 4, 'right-col')
  ], key);

/**
 * Creates a sidebar layout (3-9 split)
 * @param {array} sidebarInputs - Sidebar inputs
 * @param {array} mainInputs - Main content inputs
 * @param {string} key - Structure key
 * @returns {object} Sidebar layout structure
 */
export const createSidebarLayout = (sidebarInputs, mainInputs, key = 'sidebar-layout') =>
  createColumnStructure([
    createColumn(sidebarInputs, 3, 'sidebar'),
    createColumn(mainInputs, 9, 'main-content')
  ], key);

/**
 * Creates a form wizard structure with tabs
 * @param {array} steps - Array of step definitions {label, inputs}
 * @param {string} key - Structure key
 * @returns {object} Form wizard structure
 */
export const createFormWizard = (steps, key = 'form-wizard') =>
  createTabStructure(
    steps.map((step, index) =>
      createTab(step.label, step.inputs, `step-${index + 1}`)
    ),
    key,
    { variant: 'pills', justified: true }
  );

/**
 * Creates a card-based layout
 * @param {string} title - Card title
 * @param {array} inputs - Card inputs
 * @param {string} key - Card key
 * @param {object} options - Additional options
 * @returns {object} Card structure
 */
export const createCardLayout = (title, inputs, key = 'card', options = {}) => ({
  type: 'card',
  key,
  label: title,
  inputs,
  options: {
    border: true,
    shadow: true,
    ...options
  }
});

// ==========================================
// RESPONSIVE LAYOUT HELPERS
// ==========================================

/**
 * Creates responsive column sizes
 * @param {object} sizes - Size definitions {xs, sm, md, lg, xl}
 * @returns {object} Responsive size configuration
 */
export const createResponsiveSizes = sizes => ({
  xs: sizes.xs || 12,
  sm: sizes.sm || sizes.xs || 12,
  md: sizes.md || sizes.sm || sizes.xs || 12,
  lg: sizes.lg || sizes.md || sizes.sm || sizes.xs || 12,
  xl: sizes.xl || sizes.lg || sizes.md || sizes.sm || sizes.xs || 12
});

/**
 * Creates a responsive column with breakpoint-specific sizes
 * @param {array} inputs - Column inputs
 * @param {object} sizes - Responsive sizes
 * @param {string} key - Column key
 * @param {object} options - Additional options
 * @returns {object} Responsive column definition
 */
export const createResponsiveColumn = (inputs, sizes, key = null, options = {}) => ({
  inputs,
  size: createResponsiveSizes(sizes),
  key,
  options
});

// ==========================================
// NESTED STRUCTURE HELPERS
// ==========================================

/**
 * Creates nested tabs within columns
 * @param {array} columnTabs - Array of {size, tabs} definitions
 * @param {string} key - Structure key
 * @returns {object} Nested tabs in columns structure
 */
export const createNestedTabsInColumns = (columnTabs, key = 'nested-tabs-columns') =>
  createColumnStructure(
    columnTabs.map((colTab, index) =>
      createColumn([
        createTabStructure(colTab.tabs, `tabs-${index}`)
      ], colTab.size, `col-${index}`)
    ),
    key
  );

/**
 * Creates nested columns within tabs
 * @param {array} tabColumns - Array of {label, columns} definitions
 * @param {string} key - Structure key
 * @returns {object} Nested columns in tabs structure
 */
export const createNestedColumnsInTabs = (tabColumns, key = 'nested-columns-tabs') =>
  createTabStructure(
    tabColumns.map((tabCol, index) =>
      createTab(tabCol.label, [
        createColumnStructure(tabCol.columns, `columns-${index}`)
      ], `tab-${index}`)
    ),
    key
  );

// ==========================================
// COMMON STRUCTURE PATTERNS
// ==========================================

/**
 * Common patterns for frequently used structures
 */
export const STRUCTURE_PATTERNS = {
  /**
   * User profile form structure
   */
  USER_PROFILE: inputs => createTabStructure([
    createTab('Personal Info', inputs.personal || []),
    createTab('Contact', inputs.contact || []),
    createTab('Preferences', inputs.preferences || [])
  ], 'user-profile'),

  /**
   * Settings form structure
   */
  SETTINGS_FORM: inputs => createSectionStructure('Settings', [
    createSectionStructure('General', inputs.general || []),
    createSectionStructure('Security', inputs.security || []),
    createSectionStructure('Notifications', inputs.notifications || [])
  ], 'settings'),

  /**
   * Contact form structure
   */
  CONTACT_FORM: inputs => createColumnStructure([
    createColumn(inputs.left || [], 6, 'contact-left'),
    createColumn(inputs.right || [], 6, 'contact-right')
  ], 'contact-form'),

  /**
   * Registration form structure
   */
  REGISTRATION_FORM: inputs => createFormWizard([
    { label: 'Account', inputs: inputs.account || [] },
    { label: 'Profile', inputs: inputs.profile || [] },
    { label: 'Verification', inputs: inputs.verification || [] }
  ], 'registration')
};
