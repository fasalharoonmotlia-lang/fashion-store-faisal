import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, ShieldCheck, Truck } from 'lucide-react';
import type { BrandConfig, Product } from '../types';
import { formatPKR } from '../utils/format';
import { ProductCard } from './ProductCard';
import { ResilientImage } from './ResilientImage';

interface ProductDetailViewProps {
  brand: BrandConfig;
  product: Product;
  relatedProducts: Product[];
  onBack: () => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: Product, size: string, color: string, quantity: number) => void;
  onBuyNow: (product: Product, size: string, color: string, quantity: number) => void;
}

export function ProductDetailView({
  brand,
  product,
  relatedProducts,
  onBack,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}: ProductDetailViewProps) {
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || 'M');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0]?.name || 'Standard');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedSize(product.sizes[0] || 'M');
    setSelectedColor(product.colors[0]?.name || 'Standard');
    setQuantity(1);
  }, [product]);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <button
        type="button"
        onClick={onBack}
        className="mb-8 inline-flex items-center gap-2 text-xs font-medium text-[#5A6068] transition-colors hover:text-[#0D0E10]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to collection</span>
      </button>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-6">
          <div className="lg:sticky lg:top-28">
            <div className="aspect-[3/4] w-full overflow-hidden bg-[#ECE5D8]">
              <ResilientImage
                src={product.imageUrl}
                alt={product.name}
                objectPosition={product.imagePosition || '50% 14%'}
                eager
                fallbackTitle={product.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="border-b border-[#DDD3C2] pb-6">
            <p className="text-xs text-[#5A6068]">
              {product.categoryLabel}
              <span aria-hidden="true" className="mx-2 text-[#B89352]">·</span>
              {product.collection === 'unstitched' ? 'Unstitched' : 'Ready-to-Wear'}
            </p>
            <h1 className="font-display mt-3 text-4xl font-bold leading-tight text-[#0D0E10] sm:text-5xl">
              {product.name}
            </h1>
            <div className="mt-4 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-[#0F1B2D]">
                {formatPKR(product.pricePkr)}
              </span>
              {product.compareAtPricePkr && product.compareAtPricePkr > product.pricePkr && (
                <span className="text-base text-[#5A6068] line-through">
                  {formatPKR(product.compareAtPricePkr)}
                </span>
              )}
            </div>
            <p className="mt-2 text-xs text-[#5A6068]">
              SKU: {product.sku}
              <span aria-hidden="true" className="mx-2 text-[#B89352]">·</span>
              {product.inStock ? (
                <span className="tabular-nums">{product.stock} in stock</span>
              ) : (
                <span className="font-medium text-[#7B3030]">Out of stock</span>
              )}
            </p>
          </div>

          <p className="mt-6 text-[15px] leading-relaxed text-[#1F242A]">{product.description}</p>

          <div className="mt-8">
            <p className="text-xs font-medium text-[#0D0E10]">
              Color: <span className="font-normal text-[#5A6068]">{selectedColor}</span>
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              {product.colors.map((color) => {
                const active = selectedColor === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => setSelectedColor(color.name)}
                    aria-pressed={active}
                    className={`flex min-h-[40px] items-center gap-2 border px-3 py-1.5 text-xs transition-colors ${
                      active
                        ? 'border-[#0F1B2D] bg-[#FFFFFF] font-medium text-[#0D0E10]'
                        : 'border-[#DDD3C2] bg-[#FAF8F4] text-[#5A6068] hover:border-[#856327]'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-black/15"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span>{color.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-7">
            <p className="text-xs font-medium text-[#0D0E10]">
              Size: <span className="font-normal text-[#5A6068]">{selectedSize}</span>
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {product.sizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    aria-pressed={active}
                    className={`min-h-[42px] min-w-[52px] border px-4 text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#0F1B2D] bg-[#0F1B2D] text-white'
                        : 'border-[#DDD3C2] bg-[#FFFFFF] text-[#1F242A] hover:border-[#856327]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <div className="flex h-12 shrink-0 items-center justify-between border border-[#DDD3C2] bg-[#FFFFFF] sm:w-32">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-full w-10 items-center justify-center text-[#0D0E10] hover:bg-[#ECE5D8]"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-sm font-medium tabular-nums text-[#0D0E10]">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, product.stock), 20, q + 1))
                }
                className="flex h-full w-10 items-center justify-center text-[#0D0E10] hover:bg-[#ECE5D8]"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => onAddToCart(product, selectedSize, selectedColor, quantity)}
              className="h-12 flex-1 border border-[#0F1B2D] bg-transparent px-6 text-xs font-semibold tracking-[0.06em] uppercase text-[#0F1B2D] transition-colors hover:bg-[#ECE5D8] disabled:opacity-45"
            >
              Add to Cart
            </button>

            <button
              type="button"
              disabled={!product.inStock}
              onClick={() => onBuyNow(product, selectedSize, selectedColor, quantity)}
              className="h-12 flex-1 bg-[#0F1B2D] px-6 text-xs font-semibold tracking-[0.06em] uppercase text-white transition-colors hover:bg-[#856327] disabled:opacity-45"
            >
              Buy Now
            </button>
          </div>

          <div className="mt-10 border-t border-[#DDD3C2] pt-8">
            <h2 className="font-sans text-xs font-semibold tracking-[0.1em] text-[#0D0E10] uppercase">
              Fabric &amp; Tailoring Details
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#1F242A]">
              {product.fabricDetails.map((line) => (
                <li key={line} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#856327]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-7 font-sans text-xs font-semibold tracking-[0.1em] text-[#0D0E10] uppercase">
              Care Instructions
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5A6068]">{product.careInstructions}</p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 border border-[#DDD3C2] bg-[#FFFFFF] p-5 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#856327]" />
              <div>
                <p className="text-xs font-semibold text-[#0D0E10]">Cash on Delivery Nationwide</p>
                <p className="mt-0.5 text-xs text-[#5A6068]">
                  Free shipping above {formatPKR(brand.freeShippingThresholdPkr)}.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#856327]" />
              <div>
                <p className="text-xs font-semibold text-[#0D0E10]">
                  Established {brand.establishedYear}
                </p>
                <p className="mt-0.5 text-xs text-[#5A6068]">Head office: {brand.headOffice}.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="mt-24 border-t border-[#DDD3C2] pt-16">
          <h2 className="font-display text-3xl font-bold text-[#0D0E10]">
            Complete the Wardrobe
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {relatedProducts.slice(0, 3).map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onSelectProduct={onSelectProduct}
                onAddToCart={(p, size, color) => onAddToCart(p, size, color, 1)}
                onBuyNow={(p, size, color) => onBuyNow(p, size, color, 1)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
