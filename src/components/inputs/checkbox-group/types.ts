export interface CheckboxGroupInputProps {
  modelValue?: string[];
  options?: Array<{
    value: string;
    text: string;
  }>;
  inline?: boolean;
  checkAll?: boolean;
}
