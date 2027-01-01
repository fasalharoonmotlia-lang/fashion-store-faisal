import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
} from 'lucide-react';
import { PAKISTAN_CITIES } from '../data/brand';
import {
  formatOrderSummaryText,
  submitOrder,
  type CheckoutPayload,
  type SubmissionResult,
} from '../services/storeBackend';
import type { BrandConfig, CartItem } from '../types';
import {
  buildWhatsAppUrl,
  formatPKR,
  isValidEmail,
  isValidPakistanPhone,
} from '../utils/format';
import { ResilientImage } from './ResilientImage';

interface CheckoutViewProps {
  brand: BrandConfig;
  items: CartItem[];
  onBackToShop: () => void;
  onOrderSaved: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
}

interface FormErrors {
  customerName?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  postalCode?: string;
}

export function CheckoutView({
  brand,
  items,
  onBackToShop,
  onOrderSaved,
  onUpdateQuantity,
}: CheckoutViewProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Karachi');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [lastPayload, setLastPayload] = useState<CheckoutPayload | null>(null);
  const [copied, setCopied] = useState(false);

  const subtotalPkr = items.reduce((sum, item) => sum + item.pricePkr * item.quantity, 0);
  const shippingPkr =
    items.length === 0 || subtotalPkr >= brand.freeShippingThresholdPkr
      ? 0
      : brand.standardShippingFeePkr;
  const totalPkr = subtotalPkr + shippingPkr;

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (customerName.trim().length < 2) next.customerName = 'Please enter your full name.';
    if (!isValidPakistanPhone(phone)) {
      next.phone = 'Enter a valid Pakistani mobile number (e.g. 0300-1234567).';
    }
    if (!isValidEmail(email)) next.email = 'Please enter a valid email address.';
    if (address.trim().length < 8) {
      next.address = 'Please enter your complete delivery address.';
    }
    if (!city.trim()) next.city = 'Please select your city.';
    if (!/^[a-zA-Z0-9\s-]{3,12}$/.test(postalCode.trim())) {
      next.postalCode = 'Enter a valid postal code (e.g. 75050).';
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const payload: CheckoutPayload = {
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      city,
      postalCode: postalCode.trim(),
      notes: notes.trim(),
      items: [...items],
    };

    setIsSubmitting(true);
    const res = await submitOrder(payload);
    setIsSubmitting(false);
    setLastPayload(payload);
    setResult(res);

    if (res.submitted) {
      onOrderSaved();
    }
  };

  const handleCopySummary = async () => {
    if (!lastPayload) return;
    const text = formatOrderSummaryText(
      lastPayload,
      brand.name,
      result?.subtotalPkr ?? subtotalPkr,
      result?.shippingPkr ?? shippingPkr,
      result?.totalPkr ?? totalPkr,
      result?.orderId || 'DRAFT'
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  if (result?.submitted && result.orderId && lastPayload) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <CheckCircle2 className="mx-auto h-12 w-12 text-[#856327]" strokeWidth={1.4} />
        <p className="mt-4 text-xs font-semibold tracking-[0.1em] text-[#856327] uppercase">
          Order Saved on Server
        </p>
        <h1 className="font-display mt-2 text-4xl font-bold text-[#0D0E10]">
          Thank You, {lastPayload.customerName}
        </h1>
        <p className="mt-3 text-sm text-[#5A6068]">
          Order Reference:{' '}
          <span className="font-semibold tabular-nums text-[#0F1B2D]">{result.orderId}</span>
        </p>
        <p className="mt-2 text-[15px] leading-relaxed text-[#1F242A]">
          Your Cash on Delivery order totaling{' '}
          <span className="font-semibold tabular-nums">
            {formatPKR(result.totalPkr ?? totalPkr)}
          </span>{' '}
          has been recorded and is now visible in the Admin Dashboard under Pending status.
        </p>

        <div className="mx-auto mt-8 max-w-md border border-[#DDD3C2] bg-[#FFFFFF] p-5 text-left text-xs text-[#4F555C]">
          <p className="font-semibold text-[#0D0E10]">Delivery Details</p>
          <p className="mt-1">
            {lastPayload.address}, {lastPayload.city} ({lastPayload.postalCode})
          </p>
          <p className="mt-1">Mobile: {lastPayload.phone}</p>
          <p className="mt-1">Email: {lastPayload.email}</p>
          <p className="mt-1">Payment: Cash on Delivery (COD)</p>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex min-h-[44px] items-center gap-2 border border-[#0F1B2D] px-5 text-xs font-medium text-[#0F1B2D] hover:bg-[#ECE5D8]"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'Receipt Copied' : 'Copy Order Receipt'}</span>
          </button>
          <button
            type="button"
            onClick={onBackToShop}
            className="min-h-[44px] bg-[#0F1B2D] px-7 text-xs font-semibold tracking-[0.08em] uppercase text-white transition-colors hover:bg-[#856327]"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <button
        type="button"
        onClick={onBackToShop}
        className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-[#5A6068] hover:text-[#0D0E10]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Continue Shopping</span>
      </button>

      <div className="border-b border-[#DDD3C2] pb-6">
        <h1 className="font-display text-4xl font-bold text-[#0D0E10] sm:text-5xl">
          Checkout
        </h1>
        <p className="mt-2 text-sm text-[#5A6068]">
          Complete your delivery details below. Orders are verified against live inventory and saved to the server with Cash on Delivery.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="mt-12 border border-[#DDD3C2] bg-[#FFFFFF] px-6 py-16 text-center">
          <h2 className="font-display text-2xl font-bold text-[#0D0E10]">
            Your shopping cart is empty
          </h2>
          <p className="mt-2 text-sm text-[#5A6068]">
            Select at least one piece from our collection before checking out.
          </p>
          <button
            type="button"
            onClick={onBackToShop}
            className="mt-6 bg-[#0F1B2D] px-6 py-3 text-xs font-semibold tracking-[0.06em] uppercase text-white hover:bg-[#856327]"
          >
            Browse Men’s Collection
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <form onSubmit={handleSubmit} noValidate className="space-y-6 lg:col-span-7">
            <div className="border border-[#DDD3C2] bg-[#FFFFFF] p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold text-[#0D0E10]">
                Customer &amp; Delivery Information
              </h2>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="checkout-name" className="block text-xs font-medium text-[#0D0E10]">
                    Full Name <span className="text-[#856327]">*</span>
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Bilal Ahmed"
                    className="mt-1.5 min-h-[44px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3.5 text-sm text-[#0D0E10] focus:border-[#856327] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs text-[#856327]">{errors.customerName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="block text-xs font-medium text-[#0D0E10]">
                    Mobile Number <span className="text-[#856327]">*</span>
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0300-1234567"
                    className="mt-1.5 min-h-[44px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3.5 text-sm text-[#0D0E10] focus:border-[#856327] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-[#856327]">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-email" className="block text-xs font-medium text-[#0D0E10]">
                    Email Address <span className="text-[#856327]">*</span>
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 min-h-[44px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3.5 text-sm text-[#0D0E10] focus:border-[#856327] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-[#856327]">{errors.email}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="checkout-address" className="block text-xs font-medium text-[#0D0E10]">
                    Complete Delivery Address <span className="text-[#856327]">*</span>
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={3}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Flat number, street, block, area or nearby landmark"
                    className="mt-1.5 w-full border border-[#DDD3C2] bg-[#FAF8F4] p-3.5 text-sm text-[#0D0E10] focus:border-[#856327] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                  {errors.address && (
                    <p className="mt-1 text-xs text-[#856327]">{errors.address}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-city" className="block text-xs font-medium text-[#0D0E10]">
                    City <span className="text-[#856327]">*</span>
                  </label>
                  <select
                    id="checkout-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3 text-sm text-[#0D0E10] focus:border-[#856327] focus:bg-[#FFFFFF] focus:outline-none"
                  >
                    {PAKISTAN_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  {errors.city && (
                    <p className="mt-1 text-xs text-[#856327]">{errors.city}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-postal" className="block text-xs font-medium text-[#0D0E10]">
                    Postal Code <span className="text-[#856327]">*</span>
                  </label>
                  <input
                    id="checkout-postal"
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="e.g. 75050"
                    className="mt-1.5 min-h-[44px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3.5 text-sm tabular-nums text-[#0D0E10] focus:border-[#856327] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                  {errors.postalCode && (
                    <p className="mt-1 text-xs text-[#856327]">{errors.postalCode}</p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="checkout-notes" className="block text-xs font-medium text-[#0D0E10]">
                    Order Notes (Optional)
                  </label>
                  <input
                    id="checkout-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred delivery window or fitting notes"
                    className="mt-1.5 min-h-[44px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3.5 text-sm text-[#0D0E10] focus:border-[#856327] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="border border-[#DDD3C2] bg-[#FFFFFF] p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold text-[#0D0E10]">Payment Method</h2>
              <label className="mt-4 flex cursor-pointer items-start gap-3 border border-[#0F1B2D] bg-[#FAF8F4] p-4">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked
                  readOnly
                  className="mt-1 h-4 w-4 accent-[#0F1B2D]"
                />
                <div>
                  <p className="text-sm font-semibold text-[#0D0E10]">Cash on Delivery (COD)</p>
                  <p className="mt-0.5 text-xs text-[#5A6068]">
                    Pay{' '}
                    <span className="font-semibold tabular-nums text-[#0F1B2D]">
                      {formatPKR(totalPkr)}
                    </span>{' '}
                    in cash to the courier upon delivery anywhere in Pakistan.
                  </p>
                </div>
              </label>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-6 min-h-[48px] w-full bg-[#0F1B2D] px-6 text-xs font-semibold tracking-[0.08em] uppercase text-white transition-colors hover:bg-[#856327] disabled:opacity-60"
              >
                {isSubmitting ? 'Saving Order...' : 'Place Order'}
              </button>
            </div>

            {result && !result.submitted && lastPayload && (
              <div className="border border-[#B89352] bg-[#F4EFE4] p-6">
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#856327]" />
                  <div>
                    <h3 className="font-display text-2xl font-bold text-[#0D0E10]">
                      Order Was Not Placed
                    </h3>
                    <p className="mt-1 text-sm text-[#4F473A]">{result.message}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex min-h-[40px] items-center gap-2 border border-[#0F1B2D] bg-white px-4 text-xs font-medium text-[#0F1B2D] hover:bg-[#ECE5D8]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? 'Summary Copied' : 'Copy Order Summary'}</span>
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      brand.whatsappNumber,
                      formatOrderSummaryText(
                        lastPayload,
                        brand.name,
                        subtotalPkr,
                        shippingPkr,
                        totalPkr
                      )
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-2 bg-[#0F1B2D] px-4 text-xs font-medium text-white hover:bg-[#856327]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Send via WhatsApp</span>
                  </a>
                </div>
              </div>
            )}
          </form>

          <aside className="lg:col-span-5">
            <div className="border border-[#DDD3C2] bg-[#FFFFFF] p-6 sm:p-8 lg:sticky lg:top-28">
              <h2 className="font-display text-2xl font-bold text-[#0D0E10]">Order Summary</h2>

              <ul className="mt-5 divide-y divide-[#ECE5D8]">
                {items.map((item) => (
                  <li key={item.key} className="flex gap-3.5 py-4">
                    <div className="h-20 w-16 shrink-0 overflow-hidden bg-[#ECE5D8]">
                      <ResilientImage
                        src={item.imageUrl}
                        alt={item.name}
                        objectPosition={item.imagePosition || '50% 14%'}
                        fallbackTitle={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <p className="font-display text-base font-bold text-[#0D0E10]">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#5A6068]">
                          Size: {item.selectedSize} · {item.selectedColor}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-2 text-xs text-[#5A6068]">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            className="h-6 w-6 border border-[#DDD3C2] text-center hover:bg-[#ECE5D8]"
                            aria-label={`Decrease quantity for ${item.name}`}
                          >
                            −
                          </button>
                          <span className="tabular-nums text-[#0D0E10]">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, 1)}
                            className="h-6 w-6 border border-[#DDD3C2] text-center hover:bg-[#ECE5D8]"
                            aria-label={`Increase quantity for ${item.name}`}
                          >
                            +
                          </button>
                        </div>
                        <span className="text-sm font-medium tabular-nums text-[#0F1B2D]">
                          {formatPKR(item.pricePkr * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5 space-y-2.5 border-t border-[#DDD3C2] pt-5 text-sm">
                <div className="flex justify-between text-[#5A6068]">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#0D0E10]">{formatPKR(subtotalPkr)}</span>
                </div>
                <div className="flex justify-between text-[#5A6068]">
                  <span>Delivery Charges</span>
                  <span className="tabular-nums text-[#0D0E10]">
                    {shippingPkr === 0 ? 'Free' : formatPKR(shippingPkr)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#ECE5D8] pt-3 text-base font-semibold text-[#0F1B2D]">
                  <span>Total (PKR)</span>
                  <span className="tabular-nums">{formatPKR(totalPkr)}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
