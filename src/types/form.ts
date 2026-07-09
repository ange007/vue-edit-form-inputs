export interface FormDataState {
  basic: {
    text: string;
    number: number;
    email: string;
    password: string;
    textarea: string;
    select: string;
    radio: string;
    checkbox: boolean;
    time: string;
    date: string;
    [key: string]: string | number | boolean;
  };
  complex: {
    personal: {
      name: string;
      email: string;
      age: number;
    };
    address: {
      street: string;
      city: string;
      country: string;
    };
    preferences: {
      notifications: boolean;
      theme: string;
    };
  };
  validation: {
    username: string;
    email: string;
    age: string | number;
    password: string;
    confirmPassword: string;
  };
  special: {
    tags: string[];
    richText: string;
    map: { lat: number; lng: number };
    autocomplete: string;
    multiselect: string[];
    phone: string;
    currency: number;
    rating: number;
    color: string;
    switch: boolean;
    dateRange: { start: string; end: string };
    timeRange: { start: string; end: string };
    slider: [number, number];
    editor: string;
    fileUpload: File | null;
    imageUpload: File | null;
    repeater: Array<{ name: string; value: string }>;
  };
}

export type FormType = keyof FormDataState;

export interface FormError {
  type: 'update' | 'submit';
  formType: FormType;
  error: string;
}
