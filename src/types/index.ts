export interface Unit {
  type: string;
  size: string;
  price: string;
}

export interface Property {
  id: string;
  name: string;
  type: string;
  bhk: string;
  budget: number;
  handover: string;
  location: string;
  lat: number;
  lng: number;
  landArea?: string;
  totalUnits?: string;
  towers?: string;
  status?: string;
  image?: string;
  units?: Unit[];
}
