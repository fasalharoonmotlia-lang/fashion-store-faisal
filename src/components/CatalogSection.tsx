import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { Product, ProductCategorySlug } from '../types';
import { ProductCard } from './ProductCard';

export type CatalogFilter =
  | 'all'
  | 'new-arrivals'
  | 'best-sellers'
  | 'casual'
  | 'formal'
  | 'traditional'
  | 'unstitched'
  | 'sale'
  | ProductCategorySlug;

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

interface CatalogSectionProps {
  title: string;
  subtitle: string;
  products: Product[];
  initialFilter?: CatalogFilter;
  showFilterBar?: boolean;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: Product, size: string, color: string) => void;
  onBuyNow: (product: Product, size: string, color: string) => void;
}

const FILTER_TABS: Array<{ key: CatalogFilter; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'shalwar-kameez', label: 'Shalwar Kameez' },
  { key: 'kurta-collection', label: 'Kurtas' },
  { key: 'casual-wear', label: 'Casual' },
  { key: 'formal-wear', label: 'Formal' },
  { key: 'waistcoats', label: 'Waistcoats' },
  { key: 'unstitched-fabric', label: 'Unstitched' },
  { key: 'eid-collection', label: 'Eid Collection' },
  { key: 'premium-collection', label: 'Premium' },
  { key: 'sale', label: 'Sale' },
];

export function CatalogSection({
  title,
  subtitle,
  products,
  initialFilter = 'all',
  showFilterBar = true,
  searchQuery,
  onSearchChange,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}: CatalogSectionProps) {
  const [activeFilter, setActiveFilter] = useState<CatalogFilter>(initialFilter);
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((product) => {
      if (activeFilter === 'new-arrivals' && !product.isNewArrival) return false;
      if (activeFilter === 'best-sellers' && !product.isBestSeller) return false;
      if (activeFilter === 'sale' && !product.isOnSale) return false;
      if (activeFilter === 'casual' && !product.tags.includes('casual')) return false;
      if (activeFilter === 'formal' && !product.tags.includes('formal')) return false;
      if (activeFilter === 'traditional' && !product.tags.includes('traditional')) return false;
      if (
        activeFilter === 'unstitched' &&
        product.collection !== 'unstitched' &&
        !product.tags.includes('unstitched')
      ) {
        return false;
      }

      const categorySlugs: ProductCategorySlug[] = [
        'shalwar-kameez',
        'kurta-collection',
        'casual-wear',
        'formal-wear',
        'waistcoats',
        'unstitched-fabric',
        'eid-collection',
        'premium-collection',
      ];
      if (
        categorySlugs.includes(activeFilter as ProductCategorySlug) &&
        product.category !== activeFilter
      ) {
        return false;
      }

      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.categoryLabel.toLowerCase().includes(q) ||
        product.shortDescription.toLowerCase().includes(q) ||
        product.tags.some((t) => t.toLowerCase().includes(q)) ||
        product.colors.some((c) => c.name.toLowerCase().includes(q))
      );
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.pricePkr - b.pricePkr);
    if (sortBy === 'price-desc') sorted.sort((a, b) => b.pricePkr - a.pricePkr);
    if (sortBy === 'name-asc') sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [products, activeFilter, searchQuery, sortBy]);

  return (
    <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="flex flex-col justify-between gap-6 border-b border-[#DDD3C2] pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#0D0E10] sm:text-[42px] sm:leading-[1.12]">
            {title}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[#5A6068]">{subtitle}</p>
        </div>
        <p className="shrink-0 whitespace-nowrap text-xs text-[#5A6068] tabular-nums">
          Showing {filteredProducts.length} of {products.length} pieces
        </p>
      </div>

      {showFilterBar && (
        <div className="mt-7 flex flex-col justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter men's clothing categories"
            className="flex flex-wrap items-center gap-1 bg-[#ECE5D8] p-1"
          >
            {FILTER_TABS.map((tab) => {
              const active = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(tab.key)}
                  className={`min-h-[34px] whitespace-nowrap px-3 text-[12px] font-medium transition-colors ${
                    active
                      ? 'bg-[#0F1B2D] text-white'
                      : 'text-[#4F555C] hover:bg-white/70 hover:text-[#0D0E10]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A6068]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search kurta, shalwar kameez, waistcoat..."
                aria-label="Search products"
                className="min-h-[42px] w-full border border-[#DDD3C2] bg-[#FFFFFF] pl-9 pr-8 text-[13px] text-[#0D0E10] placeholder:text-[#5A6068]/70 focus:border-[#856327] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => onSearchChange('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5A6068] hover:text-[#0D0E10]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 border border-[#DDD3C2] bg-[#FFFFFF] px-3">
              <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-[#5A6068]" />
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="min-h-[40px] bg-transparent pr-2 text-[13px] text-[#0D0E10] focus:outline-none"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A – Z</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {filteredProducts.length > 0 ? (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelectProduct={onSelectProduct}
              onAddToCart={onAddToCart}
              onBuyNow={onBuyNow}
            />
          ))}
        </div>
      ) : (
        <div className="mt-12 border border-[#DDD3C2] bg-[#FFFFFF] px-6 py-16 text-center">
          <h3 className="font-display text-2xl font-bold text-[#0D0E10]">
            No matching pieces found
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5A6068]">
            Clear your search or switch to another category to browse all Fashion &amp; Fashion menswear.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveFilter('all');
              onSearchChange('');
            }}
            className="mt-6 bg-[#0F1B2D] px-6 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#856327]"
          >
            View All Pieces
          </button>
        </div>
      )}
    </section>
  );
}
