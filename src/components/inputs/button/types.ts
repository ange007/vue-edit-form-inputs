export interface ButtonInputProps {
  modelValue?: string | boolean | Record<string, boolean>;
  type?: 'button' | 'button-toggle-group';
  variant?: string;
  buttonStyle?: 'default' | 'pill' | 'squared';
  size?: 'sm' | 'md' | 'lg';
  /** The caption of the button; the field's label when empty. */
  text?: string;
  link?: string;
  linkTarget?: string;
  icon?: string;
  items?: Array<{
    key: string;
    label: string;
    variant?: string;
    buttonStyle?: string;
    icon?: string;
  }>;
}
