import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/brand';
import {
  createAdminProduct,
  deleteAdminProduct,
  fetchAdminMessages,
  fetchAdminOrders,
  fetchAdminSubscribers,
  getAdminAuthStatus,
  loginAdmin,
  logoutAdmin,
  saveAdminBrand,
  saveAdminStores,
  setupAdminPassword,
  updateAdminOrderStatus,
  updateAdminProduct,
  uploadProductImage,
} from '../services/storeBackend';
import type {
  BrandConfig,
  ContactMessageRecord,
  NewsletterSubscriber,
  OrderRecord,
  OrderStatus,
  Product,
  ProductCategorySlug,
  ProductColor,
  ProductTag,
  StoreLocation,
} from '../types';
import { formatPKR } from '../utils/format';

type AdminTab = 'orders' | 'products' | 'settings' | 'inbox';

interface AdminDashboardViewProps {
  brand: BrandConfig;
  products: Product[];
  stores: StoreLocation[];
  adminToken: string | null;
  onTokenChange: (token: string | null) => void;
  onRefreshStorefront: () => Promise<void>;
  onToast: (message: string) => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const ALL_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const ALL_TAGS: ProductTag[] = ['casual', 'formal', 'traditional', 'unstitched', 'eid', 'premium'];

function statusBadgeStyle(status: OrderStatus): string {
  switch (status) {
    case 'Confirmed':
      return 'text-[#0F1B2D] border-[#0F1B2D]/30 bg-[#EDF1F6]';
    case 'Shipped':
      return 'text-[#6A4C18] border-[#B89352]/50 bg-[#F4EFE4]';
    case 'Delivered':
      return 'text-[#1D5435] border-[#1D5435]/30 bg-[#ECF5EF]';
    case 'Cancelled':
      return 'text-[#7B3030] border-[#7B3030]/30 bg-[#F9EDED]';
    default:
      return 'text-[#4F555C] border-[#DDD3C2] bg-[#FAF8F4]';
  }
}

interface ProductFormState {
  id?: string;
  name: string;
  sku: string;
  category: ProductCategorySlug;
  collection: 'stitched' | 'unstitched';
  tags: ProductTag[];
  pricePkr: string;
  compareAtPricePkr: string;
  stock: string;
  imageUrl: string;
  shortDescription: string;
  description: string;
  sizes: string[];
  colors: ProductColor[];
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  sku: '',
  category: 'kurta-collection',
  collection: 'stitched',
  tags: ['traditional'],
  pricePkr: '',
  compareAtPricePkr: '',
  stock: '15',
  imageUrl: '/src/assets/images/mens_classic_black_kurta_1798297172364.jpg',
  shortDescription: '',
  description: '',
  sizes: ['S', 'M', 'L', 'XL', 'XXL'],
  colors: [
    { name: 'Dark Navy', hex: '#0F1B2D' },
    { name: 'Ivory White', hex: '#F3F0EA' },
  ],
  isNewArrival: true,
  isBestSeller: false,
  isFeatured: false,
};

export function AdminDashboardView({
  brand,
  products,
  stores,
  adminToken,
  onTokenChange,
  onRefreshStorefront,
  onToast,
}: AdminDashboardViewProps) {
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    reachable: boolean;
    setupRequired: boolean;
    envConfigured: boolean;
  }>({ loading: true, reachable: true, setupRequired: false, envConfigured: false });

  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [productForm, setProductForm] = useState<ProductFormState>(EMPTY_FORM);
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#0F1B2D');
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const [brandDraft, setBrandDraft] = useState<BrandConfig>(brand);
  const [storesDraft, setStoresDraft] = useState<StoreLocation[]>(stores);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setBrandDraft(brand);
  }, [brand]);

  useEffect(() => {
    setStoresDraft(stores);
  }, [stores]);

  useEffect(() => {
    let cancelled = false;
    getAdminAuthStatus().then((status) => {
      if (!cancelled) {
        setAuthStatus({ loading: false, ...status });
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadProtectedData = async (token: string) => {
    setDataLoading(true);
    setDataError(null);
    try {
      const [ord, msg, sub] = await Promise.all([
        fetchAdminOrders(token),
        fetchAdminMessages(token),
        fetchAdminSubscribers(token),
      ]);
      setOrders(ord);
      setMessages(msg);
      setSubscribers(sub);
    } catch {
      setDataError('Session expired or server unavailable. Please sign in again.');
      onTokenChange(null);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    if (adminToken) {
      loadProtectedData(adminToken);
    }
  }, [adminToken]);

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passwordInput.length < 8) {
      setAuthError('Choose a password with at least 8 characters.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthBusy(true);
    const res = await setupAdminPassword(passwordInput);
    setAuthBusy(false);
    if (!res.ok || !res.token) {
      setAuthError(res.error || 'Setup failed.');
      return;
    }
    setPasswordInput('');
    setConfirmPasswordInput('');
    setAuthStatus((prev) => ({ ...prev, setupRequired: false }));
    onTokenChange(res.token);
    onToast('Admin password configured and signed in');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passwordInput) {
      setAuthError('Enter the administrator password.');
      return;
    }
    setAuthBusy(true);
    const res = await loginAdmin(passwordInput);
    setAuthBusy(false);
    if (!res.ok || !res.token) {
      setAuthError(res.error || 'Invalid password.');
      return;
    }
    setPasswordInput('');
    onTokenChange(res.token);
    onToast('Signed in to Admin Dashboard');
  };

  const handleLogout = async () => {
    if (adminToken) await logoutAdmin(adminToken);
    onTokenChange(null);
    setOrders([]);
    setMessages([]);
    setSubscribers([]);
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    if (!adminToken) return;
    try {
      const updated = await updateAdminOrderStatus(adminToken, orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      onToast(`Order ${orderId} marked ${status}`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Status update failed');
    }
  };

  const openNewProductForm = () => {
    setProductForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEditProductForm = (product: Product) => {
    setProductForm({
      id: product.id,
      name: product.name,
      sku: product.sku,
      category: product.category,
      collection: product.collection,
      tags: [...product.tags],
      pricePkr: String(product.pricePkr),
      compareAtPricePkr: product.compareAtPricePkr ? String(product.compareAtPricePkr) : '',
      stock: String(product.stock),
      imageUrl: product.imageUrl,
      shortDescription: product.shortDescription,
      description: product.description,
      sizes: [...product.sizes],
      colors: [...product.colors],
      isNewArrival: product.isNewArrival,
      isBestSeller: product.isBestSeller,
      isFeatured: product.isFeatured,
    });
    setFormOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !adminToken) return;
    if (file.size > 2.5 * 1024 * 1024) {
      onToast('Image must be 2.5 MB or smaller.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setUploadingImage(true);
      try {
        const uploadedUrl = await uploadProductImage(adminToken, dataUrl);
        setProductForm((prev) => ({ ...prev, imageUrl: uploadedUrl }));
        onToast('Image uploaded successfully');
      } catch (err) {
        onToast(err instanceof Error ? err.message : 'Upload failed');
      } finally {
        setUploadingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;

    const categoryMeta = PRODUCT_CATEGORIES.find((c) => c.slug === productForm.category);
    const payload: Partial<Product> = {
      name: productForm.name.trim(),
      sku: productForm.sku.trim(),
      category: productForm.category,
      categoryLabel: categoryMeta?.label || "Men's Kurta Collection",
      collection: productForm.collection,
      tags: productForm.tags.length > 0 ? productForm.tags : ['traditional'],
      pricePkr: Number(productForm.pricePkr),
      compareAtPricePkr: productForm.compareAtPricePkr
        ? Number(productForm.compareAtPricePkr)
        : undefined,
      stock: Number(productForm.stock),
      imageUrl: productForm.imageUrl.trim(),
      shortDescription: productForm.shortDescription.trim(),
      description: productForm.description.trim() || productForm.shortDescription.trim(),
      sizes: productForm.sizes.length > 0 ? productForm.sizes : ['S', 'M', 'L', 'XL', 'XXL'],
      colors:
        productForm.colors.length > 0
          ? productForm.colors
          : [{ name: 'Dark Navy', hex: '#0F1B2D' }],
      isNewArrival: productForm.isNewArrival,
      isBestSeller: productForm.isBestSeller,
      isFeatured: productForm.isFeatured,
    };

    setSavingProduct(true);
    try {
      if (productForm.id) {
        await updateAdminProduct(adminToken, productForm.id, payload);
        onToast('Product updated');
      } else {
        await createAdminProduct(adminToken, payload);
        onToast('Product added to catalog');
      }
      await onRefreshStorefront();
      setFormOpen(false);
      setProductForm(EMPTY_FORM);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!adminToken) return;
    if (pendingDeleteId !== product.id) {
      setPendingDeleteId(product.id);
      return;
    }
    setPendingDeleteId(null);
    try {
      await deleteAdminProduct(adminToken, product.id);
      await onRefreshStorefront();
      onToast(`Deleted ${product.name}`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setSavingSettings(true);
    try {
      await saveAdminBrand(adminToken, brandDraft);
      await saveAdminStores(adminToken, storesDraft);
      await onRefreshStorefront();
      onToast('Brand & store details saved');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  };

  if (!adminToken) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 sm:px-6">
        <div className="border border-[#DDD3C2] bg-[#FFFFFF] p-8 sm:p-10">
          <div className="flex h-11 w-11 items-center justify-center bg-[#0F1B2D] text-[#B89352]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="font-display mt-5 text-3xl font-bold text-[#0D0E10]">
            {authStatus.setupRequired ? 'First-Run Admin Setup' : 'Admin Dashboard Sign In'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5A6068]">
            {authStatus.loading
              ? 'Checking server authentication status...'
              : !authStatus.reachable
              ? 'Unable to reach the backend server. Start the full-stack server (`npm run dev`) to access admin tools.'
              : authStatus.setupRequired
              ? 'No administrator password is set yet. Choose a password below to lock and protect the dashboard. You can also override this anytime via the ADMIN_PASSWORD server secret.'
              : 'Enter your administrator password to manage products, inventory, store details, and customer orders.'}
          </p>

          {!authStatus.loading && authStatus.reachable && (
            <form
              onSubmit={authStatus.setupRequired ? handleSetupSubmit : handleLoginSubmit}
              className="mt-6 space-y-4"
            >
              <div>
                <label htmlFor="admin-pass" className="block text-xs font-medium text-[#0D0E10]">
                  {authStatus.setupRequired ? 'Create Admin Password' : 'Administrator Password'}
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  autoComplete={authStatus.setupRequired ? 'new-password' : 'current-password'}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="mt-1.5 min-h-[44px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3.5 text-sm text-[#0D0E10] focus:border-[#856327] focus:bg-white focus:outline-none"
                />
              </div>

              {authStatus.setupRequired && (
                <div>
                  <label
                    htmlFor="admin-pass-confirm"
                    className="block text-xs font-medium text-[#0D0E10]"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-pass-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Re-enter password"
                    className="mt-1.5 min-h-[44px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3.5 text-sm text-[#0D0E10] focus:border-[#856327] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              {authError && (
                <div className="flex items-start gap-2 border border-[#7B3030]/30 bg-[#F9EDED] p-3 text-xs text-[#7B3030]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="min-h-[46px] w-full bg-[#0F1B2D] text-xs font-semibold tracking-[0.08em] uppercase text-white transition-colors hover:bg-[#856327] disabled:opacity-60"
              >
                {authBusy
                  ? 'Please wait...'
                  : authStatus.setupRequired
                  ? 'Set Password & Enter Dashboard'
                  : 'Sign In'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="flex flex-col justify-between gap-4 border-b border-[#DDD3C2] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.1em] text-[#856327] uppercase">
            Protected Administrator Console
          </p>
          <h1 className="font-display mt-1 text-4xl font-bold text-[#0D0E10]">
            Fashion &amp; Fashion Admin
          </h1>
          <p className="mt-1 text-xs text-[#5A6068]">
            Manage products, stock, PKR pricing, store locations, and Cash on Delivery orders.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              onRefreshStorefront();
              loadProtectedData(adminToken);
            }}
            className="inline-flex min-h-[40px] items-center gap-2 border border-[#DDD3C2] bg-white px-4 text-xs font-medium text-[#0D0E10] hover:border-[#0F1B2D]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[40px] items-center gap-2 bg-[#0F1B2D] px-4 text-xs font-medium text-white hover:bg-[#7B3030]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-1 border-b border-[#DDD3C2]">
        {(
          [
            { key: 'orders', label: `Orders (${orders.length})` },
            { key: 'products', label: `Products (${products.length})` },
            { key: 'settings', label: 'Brand & Stores' },
            { key: 'inbox', label: `Messages & Subscribers (${messages.length})` },
          ] as Array<{ key: AdminTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={`border-b-2 px-5 py-3 text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === tab.key
                ? 'border-[#0F1B2D] text-[#0F1B2D]'
                : 'border-transparent text-[#5A6068] hover:text-[#0D0E10]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {dataError && (
        <div className="mt-6 border border-[#7B3030]/30 bg-[#F9EDED] p-4 text-xs text-[#7B3030]">
          {dataError}
        </div>
      )}

      {/* ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="mt-8">
          {dataLoading ? (
            <p className="text-sm text-[#5A6068]">Loading orders...</p>
          ) : orders.length === 0 ? (
            <div className="border border-[#DDD3C2] bg-white p-12 text-center">
              <p className="font-display text-2xl font-bold text-[#0D0E10]">No orders yet</p>
              <p className="mt-2 text-sm text-[#5A6068]">
                Customer Cash on Delivery orders placed through Checkout will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="border border-[#DDD3C2] bg-white p-6">
                  <div className="flex flex-col justify-between gap-4 border-b border-[#ECE5D8] pb-4 md:flex-row md:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-display text-2xl font-bold tabular-nums text-[#0F1B2D]">
                          {order.id}
                        </span>
                        <span
                          className={`border px-2.5 py-0.5 text-[11px] font-medium ${statusBadgeStyle(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#5A6068]">
                        {new Date(order.createdAt).toLocaleString('en-PK')} · {order.paymentMethod}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <label htmlFor={`status-${order.id}`} className="text-xs text-[#5A6068]">
                        Update Status
                      </label>
                      <select
                        id={`status-${order.id}`}
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        className="min-h-[38px] border border-[#DDD3C2] bg-[#FAF8F4] px-3 text-xs font-medium text-[#0D0E10] focus:border-[#856327] focus:outline-none"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-12">
                    <div className="text-xs leading-relaxed text-[#4F555C] md:col-span-5">
                      <p className="font-semibold text-[#0D0E10]">{order.customerName}</p>
                      <p>{order.phone}</p>
                      <p>{order.email}</p>
                      <p className="mt-1.5">
                        {order.address}, {order.city} ({order.postalCode})
                      </p>
                      {order.notes && <p className="mt-1 italic">Note: {order.notes}</p>}
                    </div>

                    <div className="md:col-span-5">
                      <ul className="space-y-1.5 text-xs text-[#1F242A]">
                        {order.items.map((item, idx) => (
                          <li key={`${item.productId}-${idx}`} className="flex justify-between gap-2">
                            <span>
                              {item.name} ({item.selectedSize}, {item.selectedColor}) ×{' '}
                              {item.quantity}
                            </span>
                            <span className="shrink-0 tabular-nums font-medium">
                              {formatPKR(item.pricePkr * item.quantity)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="text-right text-xs md:col-span-2">
                      <p className="text-[#5A6068]">
                        Delivery: {order.shippingPkr === 0 ? 'Free' : formatPKR(order.shippingPkr)}
                      </p>
                      <p className="mt-1 text-base font-bold tabular-nums text-[#0F1B2D]">
                        {formatPKR(order.totalPkr)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div className="mt-8">
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-[#5A6068]">
              Add, edit, upload images, adjust PKR pricing, sizes, colors, and live stock quantities.
            </p>
            <button
              type="button"
              onClick={openNewProductForm}
              className="inline-flex min-h-[42px] items-center gap-2 bg-[#0F1B2D] px-5 text-xs font-semibold uppercase text-white hover:bg-[#856327]"
            >
              <Plus className="h-4 w-4" />
              <span>Add Product</span>
            </button>
          </div>

          {formOpen && (
            <form
              onSubmit={handleSaveProduct}
              className="mb-8 border border-[#B89352] bg-white p-6 sm:p-8"
            >
              <div className="flex items-center justify-between border-b border-[#ECE5D8] pb-4">
                <h2 className="font-display text-2xl font-bold text-[#0D0E10]">
                  {productForm.id ? 'Edit Product' : 'Add New Product'}
                </h2>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="text-xs font-medium text-[#5A6068] hover:text-[#0D0E10]"
                >
                  Cancel
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-[#0D0E10]">Product Name *</label>
                  <input
                    required
                    type="text"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="mt-1 min-h-[40px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#0D0E10]">SKU</label>
                  <input
                    type="text"
                    value={productForm.sku}
                    onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                    placeholder="FFM-NEW-01"
                    className="mt-1 min-h-[40px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#0D0E10]">Category</label>
                  <select
                    value={productForm.category}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        category: e.target.value as ProductCategorySlug,
                      })
                    }
                    className="mt-1 min-h-[40px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3 text-sm"
                  >
                    {PRODUCT_CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#0D0E10]">Price (PKR) *</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={productForm.pricePkr}
                    onChange={(e) => setProductForm({ ...productForm, pricePkr: e.target.value })}
                    className="mt-1 min-h-[40px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#0D0E10]">
                    Compare-At Sale Price (PKR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={productForm.compareAtPricePkr}
                    onChange={(e) =>
                      setProductForm({ ...productForm, compareAtPricePkr: e.target.value })
                    }
                    placeholder="Optional"
                    className="mt-1 min-h-[40px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#0D0E10]">Stock Qty *</label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={productForm.stock}
                    onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    className="mt-1 min-h-[40px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3 text-sm tabular-nums"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#0D0E10]">
                    Image URL or Upload
                  </label>
                  <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={productForm.imageUrl}
                      onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                      className="min-h-[40px] flex-1 border border-[#DDD3C2] bg-[#FAF8F4] px-3 text-xs"
                    />
                    <label className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 border border-[#0F1B2D] px-4 text-xs font-medium text-[#0F1B2D] hover:bg-[#ECE5D8]">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleFileUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#0D0E10]">Collection Type</label>
                  <select
                    value={productForm.collection}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        collection: e.target.value as 'stitched' | 'unstitched',
                      })
                    }
                    className="mt-1 min-h-[40px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3 text-sm"
                  >
                    <option value="stitched">Stitched</option>
                    <option value="unstitched">Unstitched</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-[#0D0E10]">Short Description</label>
                  <input
                    type="text"
                    value={productForm.shortDescription}
                    onChange={(e) =>
                      setProductForm({ ...productForm, shortDescription: e.target.value })
                    }
                    className="mt-1 min-h-[40px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3 text-sm"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-[#0D0E10]">Full Description</label>
                  <textarea
                    rows={3}
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm({ ...productForm, description: e.target.value })
                    }
                    className="mt-1 w-full border border-[#DDD3C2] bg-[#FAF8F4] p-3 text-sm"
                  />
                </div>

                {/* Sizes */}
                <div>
                  <p className="text-xs font-medium text-[#0D0E10]">Available Sizes</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {ALL_SIZES.map((sz) => {
                      const active = productForm.sizes.includes(sz);
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() =>
                            setProductForm((prev) => ({
                              ...prev,
                              sizes: active
                                ? prev.sizes.filter((s) => s !== sz)
                                : [...prev.sizes, sz],
                            }))
                          }
                          className={`min-h-[32px] min-w-[38px] border px-2 text-xs font-medium ${
                            active
                              ? 'border-[#0F1B2D] bg-[#0F1B2D] text-white'
                              : 'border-[#DDD3C2] bg-[#FAF8F4] text-[#4F555C]'
                          }`}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <p className="text-xs font-medium text-[#0D0E10]">Filter Tags</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {ALL_TAGS.map((tag) => {
                      const active = productForm.tags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() =>
                            setProductForm((prev) => ({
                              ...prev,
                              tags: active
                                ? prev.tags.filter((t) => t !== tag)
                                : [...prev.tags, tag],
                            }))
                          }
                          className={`min-h-[32px] border px-2.5 text-xs capitalize ${
                            active
                              ? 'border-[#856327] bg-[#F4EFE4] font-medium text-[#0D0E10]'
                              : 'border-[#DDD3C2] bg-white text-[#5A6068]'
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Colors */}
                <div>
                  <p className="text-xs font-medium text-[#0D0E10]">Colors</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {productForm.colors.map((c, idx) => (
                      <button
                        key={`${c.name}-${idx}`}
                        type="button"
                        onClick={() =>
                          setProductForm((prev) => ({
                            ...prev,
                            colors: prev.colors.filter((_, i) => i !== idx),
                          }))
                        }
                        className="inline-flex items-center gap-1.5 border border-[#DDD3C2] bg-[#FAF8F4] px-2 py-1 text-xs"
                        title="Click to remove color"
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-black/15"
                          style={{ backgroundColor: c.hex }}
                        />
                        <span>{c.name}</span>
                        <span className="text-[#7B3030]">×</span>
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={newColorName}
                      onChange={(e) => setNewColorName(e.target.value)}
                      placeholder="Color name"
                      className="min-h-[34px] flex-1 border border-[#DDD3C2] bg-[#FAF8F4] px-2 text-xs"
                    />
                    <input
                      type="color"
                      value={newColorHex}
                      onChange={(e) => setNewColorHex(e.target.value)}
                      className="h-[34px] w-10 border border-[#DDD3C2]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newColorName.trim()) return;
                        setProductForm((prev) => ({
                          ...prev,
                          colors: [
                            ...prev.colors,
                            { name: newColorName.trim(), hex: newColorHex },
                          ],
                        }));
                        setNewColorName('');
                      }}
                      className="border border-[#0F1B2D] px-3 text-xs font-medium"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-5 text-xs">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.isNewArrival}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isNewArrival: e.target.checked })
                    }
                  />
                  <span>New Arrival</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.isBestSeller}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isBestSeller: e.target.checked })
                    }
                  />
                  <span>Best Seller</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={productForm.isFeatured}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isFeatured: e.target.checked })
                    }
                  />
                  <span>Featured</span>
                </label>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="min-h-[42px] border border-[#DDD3C2] px-5 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="min-h-[42px] bg-[#0F1B2D] px-6 text-xs font-semibold uppercase text-white hover:bg-[#856327]"
                >
                  {savingProduct ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto border border-[#DDD3C2] bg-white">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-[#DDD3C2] bg-[#FAF8F4] text-xs uppercase text-[#5A6068]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Price (PKR)</th>
                  <th className="px-4 py-3 text-right">Stock</th>
                  <th className="px-4 py-3">Sizes</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE5D8]">
                {products.map((product) => (
                  <tr key={product.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-12 w-10 object-cover bg-[#ECE5D8]"
                        />
                        <div>
                          <p className="font-medium text-[#0D0E10]">{product.name}</p>
                          <p className="text-[11px] text-[#5A6068]">{product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4F555C]">{product.categoryLabel}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-medium text-[#0F1B2D]">
                      {formatPKR(product.pricePkr)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      <span className={product.stock === 0 ? 'font-medium text-[#7B3030]' : ''}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5A6068]">{product.sizes.join(', ')}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditProductForm(product)}
                          className="border border-[#DDD3C2] px-3 py-1.5 text-xs font-medium hover:border-[#0F1B2D]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(product)}
                          aria-label={
                            pendingDeleteId === product.id
                              ? `Confirm delete ${product.name}`
                              : `Delete ${product.name}`
                          }
                          className={`border px-2.5 py-1.5 text-xs transition-colors ${
                            pendingDeleteId === product.id
                              ? 'border-[#7B3030] bg-[#7B3030] font-medium text-white'
                              : 'border-[#DDD3C2] text-[#7B3030] hover:bg-[#F9EDED]'
                          }`}
                        >
                          {pendingDeleteId === product.id ? (
                            'Confirm'
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SETTINGS TAB */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="mt-8 space-y-8">
          <div className="border border-[#DDD3C2] bg-white p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#0D0E10]">
              Contact &amp; Delivery Settings
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#0D0E10]">
                  WhatsApp Number (digits with country code)
                </label>
                <input
                  type="text"
                  value={brandDraft.whatsappNumber}
                  onChange={(e) =>
                    setBrandDraft({
                      ...brandDraft,
                      whatsappNumber: e.target.value,
                      whatsappDisplay: `+${e.target.value.replace(/\D/g, '')}`,
                      isWhatsappPlaceholder: false,
                    })
                  }
                  className="mt-1 min-h-[42px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D0E10]">Contact Email</label>
                <input
                  type="email"
                  value={brandDraft.contactEmail}
                  onChange={(e) =>
                    setBrandDraft({
                      ...brandDraft,
                      contactEmail: e.target.value,
                      isEmailPlaceholder: false,
                    })
                  }
                  className="mt-1 min-h-[42px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#0D0E10]">Business Hours</label>
                <input
                  type="text"
                  value={brandDraft.businessHours}
                  onChange={(e) => setBrandDraft({ ...brandDraft, businessHours: e.target.value })}
                  className="mt-1 min-h-[42px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D0E10]">
                  Free Shipping Threshold (PKR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={brandDraft.freeShippingThresholdPkr}
                  onChange={(e) =>
                    setBrandDraft({
                      ...brandDraft,
                      freeShippingThresholdPkr: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1 min-h-[42px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#0D0E10]">
                  Standard Delivery Charge (PKR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={brandDraft.standardShippingFeePkr}
                  onChange={(e) =>
                    setBrandDraft({
                      ...brandDraft,
                      standardShippingFeePkr: Number(e.target.value) || 0,
                    })
                  }
                  className="mt-1 min-h-[42px] w-full border border-[#DDD3C2] bg-[#FAF8F4] px-3 text-sm tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="border border-[#DDD3C2] bg-white p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#0D0E10]">
              Store Locations (Editable Placeholders)
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              {storesDraft.map((store, idx) => (
                <div key={store.id} className="border border-[#ECE5D8] bg-[#FAF8F4] p-4 space-y-2.5">
                  <p className="text-[11px] font-semibold text-[#856327]">
                    {store.isHeadOffice ? 'Head Office' : `Store #${idx + 1}`}
                  </p>
                  <input
                    type="text"
                    value={store.label}
                    onChange={(e) =>
                      setStoresDraft((prev) =>
                        prev.map((s) =>
                          s.id === store.id ? { ...s, label: e.target.value, isPlaceholder: false } : s
                        )
                      )
                    }
                    placeholder="Store Name"
                    className="min-h-[38px] w-full border border-[#DDD3C2] bg-white px-3 text-xs"
                  />
                  <input
                    type="text"
                    value={store.city}
                    onChange={(e) =>
                      setStoresDraft((prev) =>
                        prev.map((s) =>
                          s.id === store.id ? { ...s, city: e.target.value, isPlaceholder: false } : s
                        )
                      )
                    }
                    placeholder="City"
                    className="min-h-[38px] w-full border border-[#DDD3C2] bg-white px-3 text-xs"
                  />
                  <input
                    type="text"
                    value={store.addressPlaceholder}
                    onChange={(e) =>
                      setStoresDraft((prev) =>
                        prev.map((s) =>
                          s.id === store.id
                            ? { ...s, addressPlaceholder: e.target.value, isPlaceholder: false }
                            : s
                        )
                      )
                    }
                    placeholder="Street Address"
                    className="min-h-[38px] w-full border border-[#DDD3C2] bg-white px-3 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={store.hoursPlaceholder}
                      onChange={(e) =>
                        setStoresDraft((prev) =>
                          prev.map((s) =>
                            s.id === store.id ? { ...s, hoursPlaceholder: e.target.value } : s
                          )
                        )
                      }
                      placeholder="Hours"
                      className="min-h-[36px] border border-[#DDD3C2] bg-white px-2.5 text-xs"
                    />
                    <input
                      type="text"
                      value={store.phonePlaceholder}
                      onChange={(e) =>
                        setStoresDraft((prev) =>
                          prev.map((s) =>
                            s.id === store.id ? { ...s, phonePlaceholder: e.target.value } : s
                          )
                        )
                      }
                      placeholder="Phone"
                      className="min-h-[36px] border border-[#DDD3C2] bg-white px-2.5 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="min-h-[46px] bg-[#0F1B2D] px-8 text-xs font-semibold tracking-[0.08em] uppercase text-white hover:bg-[#856327]"
          >
            {savingSettings ? 'Saving...' : 'Save Brand & Store Settings'}
          </button>
        </form>
      )}

      {/* INBOX TAB */}
      {activeTab === 'inbox' && (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="font-display text-2xl font-bold text-[#0D0E10]">Contact Inquiries</h2>
            {messages.length === 0 ? (
              <p className="mt-3 text-sm text-[#5A6068]">No contact messages received yet.</p>
            ) : (
              <div className="mt-4 space-y-4">
                {messages.map((m) => (
                  <div key={m.id} className="border border-[#DDD3C2] bg-white p-5">
                    <div className="flex flex-wrap justify-between gap-2 text-xs text-[#5A6068]">
                      <span className="font-semibold text-[#0D0E10]">{m.name}</span>
                      <span>{new Date(m.createdAt).toLocaleString('en-PK')}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#5A6068]">
                      {m.email}
                      {m.phone ? ` · ${m.phone}` : ''}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#1F242A]">{m.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-4">
            <h2 className="font-display text-2xl font-bold text-[#0D0E10]">
              Newsletter ({subscribers.length})
            </h2>
            {subscribers.length === 0 ? (
              <p className="mt-3 text-sm text-[#5A6068]">No subscribers yet.</p>
            ) : (
              <ul className="mt-4 divide-y divide-[#ECE5D8] border border-[#DDD3C2] bg-white">
                {subscribers.map((s) => (
                  <li key={s.email} className="px-4 py-3 text-xs">
                    <p className="font-medium text-[#0D0E10]">{s.email}</p>
                    <p className="text-[#5A6068]">
                      {new Date(s.subscribedAt).toLocaleDateString('en-PK')}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
