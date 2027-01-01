import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { BrandConfig, CartItem } from '../types';
import { formatPKR } from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  isOpen: boolean;
  brand: BrandConfig;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onCheckout: () => void;
  onContinueShopping: () => void;
}

export function CartDrawer({
  isOpen,
  brand,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  onContinueShopping,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.pricePkr * item.quantity, 0);
  const qualifiesForFreeShipping = subtotal >= brand.freeShippingThresholdPkr || subtotal === 0;
  const remainingForFreeShipping = Math.max(0, brand.freeShippingThresholdPkr - subtotal);
  const shippingFee =
    items.length === 0 || qualifiesForFreeShipping ? 0 : brand.standardShippingFeePkr;
  const total = subtotal + shippingFee;
  const progressPct = Math.min(100, Math.round((subtotal / brand.freeShippingThresholdPkr) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <button
        type="button"
        aria-label="Close shopping cart overlay"
        onClick={onClose}
        className="fixed inset-0 bg-[#0D0E10]/50 backdrop-blur-[2px]"
      />

      <aside className="animate-drawer-left relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF8F4] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#DDD3C2] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#0F1B2D]" strokeWidth={1.6} />
            <h2 className="font-display text-2xl font-bold text-[#0D0E10]">Shopping Cart</h2>
            <span className="text-xs text-[#5A6068] tabular-nums">
              ({items.reduce((n, i) => n + i.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="flex h-10 w-10 items-center justify-center text-[#0D0E10] hover:text-[#856327]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-[#DDD3C2] bg-[#FFFFFF] px-6 py-3.5">
            <p className="text-xs text-[#1F242A]">
              {qualifiesForFreeShipping ? (
                <span className="font-medium text-[#0F1B2D]">
                  Complimentary nationwide Cash on Delivery unlocked.
                </span>
              ) : (
                <>
                  Add{' '}
                  <span className="font-semibold tabular-nums text-[#856327]">
                    {formatPKR(remainingForFreeShipping)}
                  </span>{' '}
                  more for free delivery.
                </>
              )}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden bg-[#ECE5D8]">
              <div
                className="h-full bg-[#B89352] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="mb-4 h-10 w-10 text-[#B89352]/75" strokeWidth={1.3} />
              <p className="font-display text-2xl font-bold text-[#0D0E10]">Your cart is empty</p>
              <p className="mt-2 max-w-xs text-sm text-[#5A6068]">
                Explore shalwar kameez, classic kurtas, waistcoats, unstitched cotton, and luxury Eid collections.
              </p>
              <button
                type="button"
                onClick={onContinueShopping}
                className="mt-6 bg-[#0F1B2D] px-6 py-3 text-xs font-semibold tracking-[0.06em] uppercase text-white transition-colors hover:bg-[#856327]"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#DDD3C2]">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 py-4">
                  <div className="h-24 w-20 shrink-0 overflow-hidden bg-[#ECE5D8]">
                    <ResilientImage
                      src={item.imageUrl}
                      alt={item.name}
                      objectPosition={item.imagePosition || '50% 14%'}
                      fallbackTitle={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display text-lg font-bold leading-snug text-[#0D0E10]">
                          {item.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5A6068]">
                          Size: {item.selectedSize} · {item.selectedColor}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="p-1 text-[#5A6068] transition-colors hover:text-[#7B3030]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex h-8 items-center border border-[#DDD3C2] bg-[#FFFFFF]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-full w-8 items-center justify-center text-[#0D0E10] hover:bg-[#ECE5D8]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium tabular-nums text-[#0D0E10]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-full w-8 items-center justify-center text-[#0D0E10] hover:bg-[#ECE5D8]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold tabular-nums text-[#0F1B2D]">
                        {formatPKR(item.pricePkr * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#DDD3C2] bg-[#FFFFFF] px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-[#5A6068]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#0D0E10]">{formatPKR(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-[#5A6068]">
                <span>Delivery Charges</span>
                <span className="tabular-nums text-[#0D0E10]">
                  {shippingFee === 0 ? 'Free' : formatPKR(shippingFee)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#ECE5D8] pt-2.5 text-base font-semibold text-[#0F1B2D]">
                <span>Total (PKR)</span>
                <span className="tabular-nums">{formatPKR(total)}</span>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onCheckout}
                className="min-h-[46px] w-full bg-[#0F1B2D] text-xs font-semibold tracking-[0.08em] uppercase text-white transition-colors hover:bg-[#856327]"
              >
                Proceed to Checkout
              </button>
              <button
                type="button"
                onClick={onContinueShopping}
                className="min-h-[42px] w-full border border-[#DDD3C2] text-xs font-medium text-[#1F242A] transition-colors hover:border-[#0F1B2D] hover:bg-[#FAF8F4]"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
