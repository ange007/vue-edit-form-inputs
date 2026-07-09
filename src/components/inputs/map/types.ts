export interface MapInputProps {
  modelValue?: {
    address?: string;
    coordinates?: [number, number];
  };
  placeholder?: string;
  zoom?: number;
}

export interface MapCoordinates {
  x: number;
  y: number;
}

export interface AddressResult {
  place_id: number;
  label: string;
  coordinates: [number, number];
}
