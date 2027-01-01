export type PageRoute =
  | 'home'
  | 'new-arrivals'
  | 'mens'
  | 'casual'
  | 'formal'
  | 'traditional'
  | 'unstitched'
  | 'sale'
  | 'product'
  | 'checkout'
  | 'about'
  | 'contact'
  | 'admin';

export type ProductCategorySlug =
  | 'shalwar-kameez'
  | 'kurta-collection'
  | 'casual-wear'
  | 'formal-wear'
  | 'waistcoats'
  | 'unstitched-fabric'
  | 'eid-collection'
  | 'premium-collection';

export type ProductTag = 'casual' | 'formal' | 'traditional' | 'unstitched' | 'eid' | 'premium';

export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategorySlug;
  categoryLabel: string;
  collection: 'unstitched' | 'stitched';
  tags: ProductTag[];
  pricePkr: number;
  compareAtPricePkr?: number;
  imageUrl: string;
  imagePosition?: string;
  shortDescription: string;
  description: string;
  fabricDetails: string[];
  careInstructions: string;
  sizes: string[];
  colors: ProductColor[];
  stock: number;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  isOnSale: boolean;
  inStock: boolean;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  imageUrl: string;
  imagePosition?: string;
  pricePkr: number;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
  categoryLabel: string;
}

export interface StoreLocation {
  id: string;
  label: string;
  city: string;
  addressPlaceholder: string;
  hoursPlaceholder: string;
  phonePlaceholder: string;
  isHeadOffice?: boolean;
  isPlaceholder: boolean;
}

export interface BrandConfig {
  name: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  establishedYear: string;
  foundedCity: string;
  headOffice: string;
  storeCountLabel: string;
  aboutParagraphOne: string;
  aboutParagraphTwo: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  isWhatsappPlaceholder: boolean;
  contactEmail: string;
  isEmailPlaceholder: boolean;
  businessHours: string;
  freeShippingThresholdPkr: number;
  standardShippingFeePkr: number;
  currency: 'PKR';
}

export interface Testimonial {
  id: string;
  customerName: string;
  city: string;
  itemPurchased: string;
  quote: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  pricePkr: number;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
  imageUrl: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  status: OrderStatus;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  notes: string;
  paymentMethod: 'Cash on Delivery';
  items: OrderItem[];
  subtotalPkr: number;
  shippingPkr: number;
  totalPkr: number;
}

export interface ContactMessageRecord {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  message: string;
}

export interface NewsletterSubscriber {
  email: string;
  subscribedAt: string;
}
