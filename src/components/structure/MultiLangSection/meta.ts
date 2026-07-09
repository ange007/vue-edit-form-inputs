import type { InputMeta } from '../../../core/meta/types';

const MultiLangSectionMeta: InputMeta = {
  type: 'multilang-section',
  title: 'Multi-Language Section',
  isStructure: true,
  attributes: [
    { name: 'languages', type: 'array', default: ['en', 'uk'], description: 'List of language codes' },
    { name: 'defaultLanguage', type: 'string', default: 'en', description: 'Default language to display' },
    { name: 'showLanguageLabels', type: 'boolean', default: true, description: 'Show language labels' },
    { name: 'languageLabels', type: 'object', description: 'Custom labels for languages (e.g., {en: "English", uk: "Українська"})' },
    { name: 'label', type: 'string', description: 'Section label' }
  ]
};

export default MultiLangSectionMeta;
