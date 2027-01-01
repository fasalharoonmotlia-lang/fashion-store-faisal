import { useState } from 'react';
import type { Product } from '../types';
import { formatPKR } from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: Product, size: string, color: string) => void;
  onBuyNow: (product: Product, size: string, color: string) => void;
}

export function ProductCard({
  product,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || 'M');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0]?.name || 'Standard');

  const statusText = !product.inStock
    ? 'Out of Stock'
    : product.isOnSale
    ? 'Sale'
    : product.isNewArrival
    ? 'New Arrival'
    : product.isBestSeller
    ? 'Best Seller'
    : '';

  return (
    <article className="group flex h-full flex-col bg-[#FFFFFF] transition-transform duration-200 hover:-translate-y-0.5">
      <button
        type="button"
        onClick={() => onSelectProduct(product.id)}
        aria-label={`View details for ${product.name}`}
        className="relative block aspect-[3/4] w-full overflow-hidden bg-[#ECE5D8] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#856327]"
      >
        <ResilientImage
          src={product.imageUrl}
          alt={product.name}
          objectPosition={product.imagePosition || '50% 14%'}
          fallbackTitle={product.name}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </button>

      <div className="flex flex-1 flex-col border-x border-b border-[#E3DACC] p-5">
        <div className="flex items-center justify-between gap-2 text-[12px] text-[#5A6068]">
          <span className="truncate">
            {product.categoryLabel}
            {statusText && (
              <>
                <span aria-hidden="true" className="mx-1.5 text-[#B89352]">·</span>
                <span
                  className={
                    !product.inStock
                      ? 'font-medium text-[#7B3030]'
                      : product.isOnSale
                      ? 'font-medium text-[#856327]'
                      : ''
                  }
                >
                  {statusText}
                </span>
              </>
            )}
          </span>
          <span className="shrink-0 text-[11px] tabular-nums">
            {product.inStock ? `${product.stock} left` : '0 left'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelectProduct(product.id)}
          className="mt-2 text-left focus:outline-none"
        >
          <h3 className="font-display text-[22px] font-bold leading-snug text-[#0D0E10] transition-colors group-hover:text-[#856327]">
            {product.name}
          </h3>
        </button>

        <div className="mt-1.5 flex items-baseline gap-2.5 tabular-nums">
          <span className="text-[15px] font-semibold text-[#0F1B2D]">
            {formatPKR(product.pricePkr)}
          </span>
          {product.compareAtPricePkr && product.compareAtPricePkr > product.pricePkr && (
            <span className="text-[13px] text-[#5A6068] line-through">
              {formatPKR(product.compareAtPricePkr)}
            </span>
          )}
        </div>

        <p className="mt-2.5 line-clamp-2 text-[13px] leading-relaxed text-[#5A6068]">
          {product.shortDescription}
        </p>

        {/* Color Swatches */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {product.colors.map((color) => {
            const active = selectedColor === color.name;
            return (
              <button
                key={color.name}
                type="button"
                onClick={() => setSelectedColor(color.name)}
                title={color.name}
                aria-label={`Select color ${color.name}`}
                aria-pressed={active}
                className={`h-5 w-5 rounded-full border p-[2px] transition-colors ${
                  active ? 'border-[#0F1B2D]' : 'border-[#CFC5B4] hover:border-[#856327]'
                }`}
              >
                <span
                  className="block h-full w-full rounded-full border border-black/10"
                  style={{ backgroundColor: color.hex }}
                />
              </button>
            );
          })}
          <span className="ml-1 truncate text-[12px] text-[#5A6068]">{selectedColor}</span>
        </div>

        {/* Sizes: S, M, L, XL, XXL */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {product.sizes.map((size) => {
            const active = selectedSize === size;
            return (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                aria-pressed={active}
                className={`min-h-[30px] min-w-[36px] border px-2 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'border-[#0F1B2D] bg-[#0F1B2D] text-white'
                    : 'border-[#DDD3C2] bg-[#FAF8F4] text-[#1F242A] hover:border-[#856327]'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2.5 pt-5">
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => onAddToCart(product, selectedSize, selectedColor)}
            className="min-h-[42px] border border-[#0F1B2D] bg-transparent px-3 py-2 text-[12px] font-medium whitespace-nowrap text-[#0F1B2D] transition-colors hover:bg-[#ECE5D8] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Add to Cart
          </button>
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => onBuyNow(product, selectedSize, selectedColor)}
            className="min-h-[42px] bg-[#0F1B2D] px-3 py-2 text-[12px] font-medium whitespace-nowrap text-white transition-colors hover:bg-[#856327] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Buy Now
          </button>
        </div>
      </div>
    </article>
  );
}
