export interface HotspotItem {
  id: string;
  label: string;
  description: string;
  position: string; // e.g., "0.012m 0.008m -0.004m"
  normal: string;   // e.g., "0m 1m 0m"
}

export type SpecsMap = Record<string, string>;

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  institution?: string;
}

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  sku: string;
  priceCents: number;
  thumbnailUrl: string;
  quantity: number;
  stock: number;
}
