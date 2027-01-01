import type {
  BrandConfig,
  CartItem,
  ContactMessageRecord,
  NewsletterSubscriber,
  OrderRecord,
  OrderStatus,
  Product,
  StoreLocation,
} from '../types';
import { formatPKR } from '../utils/format';

const EXTERNAL_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || '';

function apiUrl(routePath: string): string {
  if (EXTERNAL_BASE) {
    return `${EXTERNAL_BASE.replace(/\/$/, '')}${routePath.replace(/^\/api/, '')}`;
  }
  return routePath;
}

export interface SubmissionResult {
  submitted: boolean;
  message: string;
  orderId?: string;
  totalPkr?: number;
  shippingPkr?: number;
  subtotalPkr?: number;
}

export interface StorefrontPayload {
  brand: BrandConfig;
  products: Product[];
  stores: StoreLocation[];
}

export async function fetchStorefront(): Promise<StorefrontPayload | null> {
  try {
    const res = await fetch(apiUrl('/api/storefront'));
    if (!res.ok) return null;
    return (await res.json()) as StorefrontPayload;
  } catch {
    return null;
  }
}

export interface CheckoutPayload {
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  notes: string;
  items: CartItem[];
}

export async function submitOrder(payload: CheckoutPayload): Promise<SubmissionResult> {
  try {
    const res = await fetch(apiUrl('/api/orders'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: payload.customerName,
        phone: payload.phone,
        email: payload.email,
        address: payload.address,
        city: payload.city,
        postalCode: payload.postalCode,
        notes: payload.notes,
        items: payload.items.map((item) => ({
          productId: item.productId,
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
          quantity: item.quantity,
        })),
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      error?: string;
      orderId?: string;
      totalPkr?: number;
      shippingPkr?: number;
      subtotalPkr?: number;
      message?: string;
    };

    if (!res.ok || !data.orderId) {
      return {
        submitted: false,
        message:
          data.error ||
          'The order could not be saved because the server rejected or could not process the request.',
      };
    }

    return {
      submitted: true,
      orderId: data.orderId,
      subtotalPkr: data.subtotalPkr,
      shippingPkr: data.shippingPkr,
      totalPkr: data.totalPkr,
      message: data.message || 'Your Cash on Delivery order has been saved.',
    };
  } catch {
    return {
      submitted: false,
      message:
        'Unable to reach the order backend. Your order was NOT placed. Please try again or copy your order summary.',
    };
  }
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  phone: string;
  message: string;
}): Promise<SubmissionResult> {
  try {
    const res = await fetch(apiUrl('/api/contact'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
    if (!res.ok) {
      return { submitted: false, message: data.error || 'Could not send message.' };
    }
    return { submitted: true, message: data.message || 'Your inquiry has been saved.' };
  } catch {
    return {
      submitted: false,
      message: 'Backend server unreachable. Your message was not submitted online.',
    };
  }
}

export async function subscribeNewsletter(email: string): Promise<SubmissionResult> {
  try {
    const res = await fetch(apiUrl('/api/newsletter'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
    if (!res.ok) {
      return { submitted: false, message: data.error || 'Subscription failed.' };
    }
    return { submitted: true, message: data.message || 'Subscribed successfully.' };
  } catch {
    return {
      submitted: false,
      message: 'Unable to reach the server to save your subscription.',
    };
  }
}

export function formatOrderSummaryText(
  payload: CheckoutPayload,
  brandName: string,
  subtotalPkr: number,
  shippingPkr: number,
  totalPkr: number,
  referenceLabel = 'DRAFT'
): string {
  return [
    `${brandName} — Order Summary (${referenceLabel})`,
    '',
    `Customer: ${payload.customerName}`,
    `Mobile: ${payload.phone}`,
    `Email: ${payload.email}`,
    `City: ${payload.city} (${payload.postalCode})`,
    `Address: ${payload.address}`,
    ...(payload.notes ? [`Notes: ${payload.notes}`] : []),
    '',
    'Items:',
    ...payload.items.map(
      (i) =>
        `- ${i.name} (${i.selectedSize}, ${i.selectedColor}) x${i.quantity} — ${formatPKR(
          i.pricePkr * i.quantity
        )}`
    ),
    '',
    `Subtotal: ${formatPKR(subtotalPkr)}`,
    `Delivery: ${shippingPkr === 0 ? 'Free' : formatPKR(shippingPkr)}`,
    `Total (COD): ${formatPKR(totalPkr)}`,
  ].join('\n');
}

/* ---------- Admin Authenticated API Helpers (Bearer token kept in React memory only) ---------- */

function authHeaders(token: string): HeadersInit {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export async function getAdminAuthStatus(): Promise<{
  envConfigured: boolean;
  setupRequired: boolean;
  reachable: boolean;
}> {
  try {
    const res = await fetch(apiUrl('/api/admin/status'));
    if (!res.ok) return { envConfigured: false, setupRequired: false, reachable: false };
    const data = (await res.json()) as { envConfigured: boolean; setupRequired: boolean };
    return { ...data, reachable: true };
  } catch {
    return { envConfigured: false, setupRequired: false, reachable: false };
  }
}

export async function setupAdminPassword(
  password: string
): Promise<{ ok: boolean; token?: string; error?: string }> {
  const res = await fetch(apiUrl('/api/admin/setup'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
  if (!res.ok || !data.token) return { ok: false, error: data.error || 'Setup failed.' };
  return { ok: true, token: data.token };
}

export async function loginAdmin(
  password: string
): Promise<{ ok: boolean; token?: string; error?: string }> {
  const res = await fetch(apiUrl('/api/admin/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
  if (!res.ok || !data.token) return { ok: false, error: data.error || 'Login failed.' };
  return { ok: true, token: data.token };
}

export async function logoutAdmin(token: string): Promise<void> {
  try {
    await fetch(apiUrl('/api/admin/logout'), {
      method: 'POST',
      headers: authHeaders(token),
    });
  } catch {
    // Ignore network failures on logout
  }
}

export async function fetchAdminOrders(token: string): Promise<OrderRecord[]> {
  const res = await fetch(apiUrl('/api/admin/orders'), { headers: authHeaders(token) });
  if (!res.ok) throw new Error('Unauthorized or failed to load orders');
  const data = (await res.json()) as { orders: OrderRecord[] };
  return data.orders;
}

export async function updateAdminOrderStatus(
  token: string,
  orderId: string,
  status: OrderStatus
): Promise<OrderRecord> {
  const res = await fetch(apiUrl(`/api/admin/orders/${encodeURIComponent(orderId)}`), {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ status }),
  });
  const data = (await res.json().catch(() => ({}))) as { order?: OrderRecord; error?: string };
  if (!res.ok || !data.order) throw new Error(data.error || 'Could not update status');
  return data.order;
}

export async function fetchAdminMessages(token: string): Promise<ContactMessageRecord[]> {
  const res = await fetch(apiUrl('/api/admin/messages'), { headers: authHeaders(token) });
  if (!res.ok) throw new Error('Failed to load messages');
  const data = (await res.json()) as { messages: ContactMessageRecord[] };
  return data.messages;
}

export async function fetchAdminSubscribers(token: string): Promise<NewsletterSubscriber[]> {
  const res = await fetch(apiUrl('/api/admin/newsletter'), { headers: authHeaders(token) });
  if (!res.ok) throw new Error('Failed to load subscribers');
  const data = (await res.json()) as { subscribers: NewsletterSubscriber[] };
  return data.subscribers;
}

export async function uploadProductImage(token: string, dataUrl: string): Promise<string> {
  const res = await fetch(apiUrl('/api/admin/upload'), {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ dataUrl }),
  });
  const data = (await res.json().catch(() => ({}))) as { imageUrl?: string; error?: string };
  if (!res.ok || !data.imageUrl) throw new Error(data.error || 'Image upload failed');
  return data.imageUrl;
}

export async function createAdminProduct(
  token: string,
  product: Partial<Product>
): Promise<Product> {
  const res = await fetch(apiUrl('/api/admin/products'), {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(product),
  });
  const data = (await res.json().catch(() => ({}))) as { product?: Product; error?: string };
  if (!res.ok || !data.product) throw new Error(data.error || 'Could not add product');
  return data.product;
}

export async function updateAdminProduct(
  token: string,
  productId: string,
  patch: Partial<Product>
): Promise<Product> {
  const res = await fetch(apiUrl(`/api/admin/products/${encodeURIComponent(productId)}`), {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(patch),
  });
  const data = (await res.json().catch(() => ({}))) as { product?: Product; error?: string };
  if (!res.ok || !data.product) throw new Error(data.error || 'Could not update product');
  return data.product;
}

export async function deleteAdminProduct(token: string, productId: string): Promise<void> {
  const res = await fetch(apiUrl(`/api/admin/products/${encodeURIComponent(productId)}`), {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error || 'Could not delete product');
  }
}

export async function saveAdminBrand(token: string, brand: Partial<BrandConfig>): Promise<BrandConfig> {
  const res = await fetch(apiUrl('/api/admin/brand'), {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(brand),
  });
  const data = (await res.json().catch(() => ({}))) as { brand?: BrandConfig; error?: string };
  if (!res.ok || !data.brand) throw new Error(data.error || 'Could not save brand settings');
  return data.brand;
}

export async function saveAdminStores(
  token: string,
  stores: StoreLocation[]
): Promise<StoreLocation[]> {
  const res = await fetch(apiUrl('/api/admin/stores'), {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ stores }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    stores?: StoreLocation[];
    error?: string;
  };
  if (!res.ok || !data.stores) throw new Error(data.error || 'Could not save store locations');
  return data.stores;
}
