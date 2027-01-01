import { SEED_PRODUCTS, SEED_STORES } from '../../server/seedData';
import type { Product, StoreLocation } from '../types';

export const INITIAL_PRODUCTS: Product[] = SEED_PRODUCTS as Product[];
export const INITIAL_STORES: StoreLocation[] = SEED_STORES as StoreLocation[];
