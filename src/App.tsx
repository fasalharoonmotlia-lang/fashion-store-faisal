import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { AboutView } from './components/AboutView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection, type CatalogFilter } from './components/CatalogSection';
import { CheckoutView } from './components/CheckoutView';
import { ContactView } from './components/ContactView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { NewsletterSection } from './components/NewsletterSection';
import { ProductDetailView } from './components/ProductDetailView';
import { ResilientImage } from './components/ResilientImage';
import { StoreLocationsSection } from './components/StoreLocationsSection';
import { HERO_MEDIA, INITIAL_BRAND_CONFIG, PRODUCT_CATEGORIES } from './data/brand';
import { INITIAL_PRODUCTS, INITIAL_STORES } from './data/products';
import { INITIAL_TESTIMONIALS } from './data/testimonials';
import { fetchStorefront } from './services/storeBackend';
import type { BrandConfig, CartItem, PageRoute, Product, StoreLocation } from './types';

const CART_STORAGE_KEY = 'ff_mens_cart_v1';

function readCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

function parseHashRoute(): { route: PageRoute; productId: string | null } {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (!hash || hash === 'home') return { route: 'home', productId: null };
  if (hash.startsWith('product/')) {
    return { route: 'product', productId: hash.slice('product/'.length) };
  }
  const validRoutes: PageRoute[] = [
    'home',
    'new-arrivals',
    'mens',
    'casual',
    'formal',
    'traditional',
    'unstitched',
    'sale',
    'checkout',
    'about',
    'contact',
    'admin',
  ];
  if (validRoutes.includes(hash as PageRoute)) {
    return { route: hash as PageRoute, productId: null };
  }
  return { route: 'home', productId: null };
}

export default function App() {
  const [brand, setBrand] = useState<BrandConfig>(INITIAL_BRAND_CONFIG);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [stores, setStores] = useState<StoreLocation[]>(INITIAL_STORES);
  const [cart, setCart] = useState<CartItem[]>(() => readCart());

  // Admin session token lives strictly in React memory (never persisted to localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const initialRoute = useMemo(() => parseHashRoute(), []);
  const [currentRoute, setCurrentRoute] = useState<PageRoute>(initialRoute.route);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    initialRoute.productId
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<CatalogFilter>('all');
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const refreshStorefront = useCallback(async () => {
    const data = await fetchStorefront();
    if (data) {
      setBrand(data.brand);
      setProducts(data.products);
      setStores(data.stores);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart]);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute();
      setCurrentRoute(next.route);
      setSelectedProductId(next.productId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || null,
    [products, selectedProductId]
  );

  useEffect(() => {
    const titles: Record<PageRoute, string> = {
      home: `${brand.name} — Pakistani Men's Clothing Since ${brand.establishedYear}`,
      'new-arrivals': `New Arrivals — ${brand.name}`,
      mens: `Men's Collection — ${brand.name}`,
      casual: `Casual Wear — ${brand.name}`,
      formal: `Formal Wear — ${brand.name}`,
      traditional: `Traditional Wear — ${brand.name}`,
      unstitched: `Unstitched Collection — ${brand.name}`,
      sale: `Sale & Special Offers — ${brand.name}`,
      product: selectedProduct ? `${selectedProduct.name} — ${brand.name}` : brand.name,
      checkout: `Checkout — ${brand.name}`,
      about: `About Us — ${brand.name}`,
      contact: `Contact Us — ${brand.name}`,
      admin: `Admin Dashboard — ${brand.name}`,
    };
    document.title = titles[currentRoute];
  }, [currentRoute, brand, selectedProduct]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const navigateTo = (route: PageRoute, productId?: string) => {
    setCurrentRoute(route);
    setSelectedProductId(productId ?? null);
    window.location.hash = route === 'product' && productId ? `product/${productId}` : route;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addItemToCart = (product: Product, size: string, color: string, quantity = 1) => {
    const key = `${product.id}__${size}__${color}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: Math.min(product.stock || 20, item.quantity + quantity) }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          imageUrl: product.imageUrl,
          imagePosition: product.imagePosition,
          pricePkr: product.pricePkr,
          selectedSize: size,
          selectedColor: color,
          quantity,
          categoryLabel: product.categoryLabel,
        },
      ];
    });
  };

  const handleAddToCart = (product: Product, size: string, color: string, quantity = 1) => {
    addItemToCart(product, size, color, quantity);
    showToast(`Added ${product.name} (${size}) to your cart`);
    setCartOpen(true);
  };

  const handleBuyNow = (product: Product, size: string, color: string, quantity = 1) => {
    addItemToCart(product, size, color, quantity);
    setCartOpen(false);
    navigateTo('checkout');
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const featuredPortals: Array<{
    route: PageRoute;
    title: string;
    caption: string;
    imageUrl: string;
    imagePosition: string;
  }> = [
    {
      route: 'traditional',
      title: 'Shalwar Kameez & Kurtas',
      caption: 'Egyptian cotton and classic black, ivory, and sand tailoring',
      imageUrl: '/src/assets/images/mens_cotton_shalwar_kameez_1798297172334.jpg',
      imagePosition: '50% 14%',
    },
    {
      route: 'formal',
      title: 'Waistcoats & Formal Wear',
      caption: 'Structured dark navy raw silk with antique gold embroidery',
      imageUrl: '/src/assets/images/mens_embroidered_waistcoat_1798297172651.jpg',
      imagePosition: '50% 12%',
    },
    {
      route: 'new-arrivals',
      title: 'Luxury Eid Collection',
      caption: 'Champagne silk kurtas finished with dark navy shawls',
      imageUrl: '/src/assets/images/mens_luxury_eid_collection_1798297174756.jpg',
      imagePosition: '50% 14%',
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F4] text-[#1F242A]">
      <Header
        brand={brand}
        currentRoute={currentRoute}
        cartCount={cartCount}
        searchQuery={searchQuery}
        onNavigate={(r) => navigateTo(r)}
        onOpenCart={() => setCartOpen(true)}
        onSearchChange={setSearchQuery}
        onSubmitSearch={() => navigateTo('mens')}
      />

      <main className="flex-1">
        {currentRoute === 'home' && (
          <div>
            {/* 1. Split Editorial Hero Banner */}
            <section className="relative overflow-hidden border-b border-[#DDD3C2] bg-[#FAF8F4]">
              <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-stretch lg:min-h-[600px] lg:grid-cols-12">
                <div className="animate-fade-up flex flex-col justify-center px-4 py-14 sm:px-6 lg:col-span-6 lg:py-20 lg:pr-12 lg:pl-8">
                  <p className="text-xs font-semibold tracking-[0.12em] text-[#856327] uppercase">
                    Karachi, Pakistan · Est. {brand.establishedYear}
                  </p>
                  <h1 className="font-display mt-4 text-[clamp(2.5rem,4.4vw,4.15rem)] font-bold leading-[1.06] tracking-[-0.01em] text-[#0D0E10]">
                    {brand.heroTitle}
                  </h1>
                  <p className="mt-5 max-w-lg text-[16px] leading-[1.65] text-[#4F555C] sm:text-[17px]">
                    {brand.heroSubtitle}
                  </p>

                  <div className="mt-9 flex flex-wrap items-center gap-5">
                    <button
                      type="button"
                      onClick={() => navigateTo('mens')}
                      className="min-h-[48px] bg-[#0F1B2D] px-8 text-xs font-semibold tracking-[0.1em] uppercase text-white transition-colors hover:bg-[#856327]"
                    >
                      Shop Now
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('new-arrivals')}
                      className="group inline-flex min-h-[48px] items-center gap-2 border-b border-[#0F1B2D] px-1 text-xs font-semibold tracking-[0.08em] uppercase text-[#0F1B2D] transition-colors hover:border-[#856327] hover:text-[#856327]"
                    >
                      <span>New Arrivals</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>

                  <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#DDD3C2] pt-6 text-xs text-[#5A6068]">
                    <span>Head Office: {brand.headOffice}</span>
                    <span aria-hidden="true" className="text-[#B89352]">·</span>
                    <span>{brand.storeCountLabel}</span>
                    <span aria-hidden="true" className="text-[#B89352]">·</span>
                    <span>Cash on Delivery</span>
                  </div>
                </div>

                <div className="relative min-h-[420px] overflow-hidden bg-[#ECE5D8] sm:min-h-[520px] lg:col-span-6 lg:min-h-full">
                  <ResilientImage
                    src={HERO_MEDIA.imageUrl}
                    alt={HERO_MEDIA.alt}
                    objectPosition={HERO_MEDIA.imagePosition}
                    eager
                    fallbackTitle={brand.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </section>

            {/* 2. Featured Collections */}
            <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
              <div className="flex flex-col justify-between gap-4 border-b border-[#DDD3C2] pb-6 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold tracking-[0.1em] text-[#856327] uppercase">
                    Curated Menswear
                  </p>
                  <h2 className="font-display mt-1.5 text-3xl font-bold text-[#0D0E10] sm:text-[42px]">
                    Featured Collections
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('mens')}
                  className="inline-flex items-center gap-1.5 self-start text-xs font-semibold tracking-[0.06em] uppercase text-[#0F1B2D] hover:text-[#856327] sm:self-auto"
                >
                  <span>View All Categories</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
                {featuredPortals.map((col) => (
                  <button
                    key={col.title}
                    type="button"
                    onClick={() => navigateTo(col.route)}
                    className="group relative aspect-[3/4] w-full overflow-hidden bg-[#ECE5D8] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#856327]"
                  >
                    <ResilientImage
                      src={col.imageUrl}
                      alt={col.title}
                      objectPosition={col.imagePosition}
                      fallbackTitle={col.title}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0D0E10]/85 via-[#0D0E10]/25 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-7">
                      <h3 className="font-display text-3xl font-bold leading-tight">
                        {col.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#ECE5D8]/90">
                        {col.caption}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.08em] uppercase text-[#DFC48E]">
                        <span>Explore</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {/* Quick 8-Category Directory Row */}
              <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
                {PRODUCT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => {
                      setSelectedCategoryFilter(cat.slug);
                      navigateTo('mens');
                    }}
                    className="border border-[#DDD3C2] bg-[#FFFFFF] px-4 py-3.5 text-left transition-colors hover:border-[#856327]"
                  >
                    <p className="text-[13px] font-semibold text-[#0D0E10]">{cat.label}</p>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-[#5A6068]">{cat.shortDesc}</p>
                  </button>
                ))}
              </div>
            </section>

            {/* 3. New Arrivals, Best Sellers & All Categories Filterable Catalog */}
            <div className="border-t border-[#DDD3C2] bg-[#ECE5D8]/35">
              <CatalogSection
                title="New Arrivals & Best Sellers"
                subtitle="Explore shalwar kameez, classic kurtas, embroidered waistcoats, casual wear, unstitched Egyptian cotton, and luxury Eid editions. All prices in PKR."
                products={products}
                initialFilter="all"
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onSelectProduct={(id) => navigateTo('product', id)}
                onAddToCart={(p, size, color) => handleAddToCart(p, size, color, 1)}
                onBuyNow={(p, size, color) => handleBuyNow(p, size, color, 1)}
              />
            </div>

            {/* 4. Special Offers Editorial Banner */}
            <section className="bg-[#0F1B2D] text-white">
              <div className="mx-auto grid max-w-[1400px] grid-cols-1 items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
                <div className="lg:col-span-7">
                  <p className="text-xs font-semibold tracking-[0.12em] text-[#B89352] uppercase">
                    Special Offers
                  </p>
                  <h2 className="font-display mt-3 text-3xl font-bold leading-tight text-white sm:text-5xl">
                    Seasonal Savings on Classic Kurtas, Casual Wear &amp; Unstitched Suiting
                  </h2>
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#C8BEAC] sm:text-[15px]">
                    Enjoy reduced PKR pricing on selected pieces across sizes S through XXL, dispatched nationwide with Cash on Delivery.
                  </p>
                </div>
                <div className="flex flex-wrap gap-4 lg:col-span-5 lg:justify-end">
                  <button
                    type="button"
                    onClick={() => navigateTo('sale')}
                    className="min-h-[48px] bg-[#B89352] px-8 text-xs font-semibold tracking-[0.1em] uppercase text-[#0D0E10] transition-colors hover:bg-[#ECE5D8]"
                  >
                    Shop Special Offers
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('unstitched')}
                    className="min-h-[48px] border border-[#B89352]/70 px-7 text-xs font-semibold tracking-[0.1em] uppercase text-white transition-colors hover:border-white"
                  >
                    Unstitched Fabric
                  </button>
                </div>
              </div>
            </section>

            {/* 5. About Our Brand */}
            <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
              <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
                <div className="lg:col-span-5">
                  <div className="aspect-[3/4] w-full overflow-hidden bg-[#ECE5D8]">
                    <ResilientImage
                      src="/src/assets/images/mens_classic_black_kurta_1798297172364.jpg"
                      alt="Fashion & Fashion Classic Black Kurta"
                      objectPosition="58% 12%"
                      fallbackTitle={brand.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <div className="lg:col-span-7">
                  <p className="text-xs font-semibold tracking-[0.1em] text-[#856327] uppercase">
                    About Our Brand
                  </p>
                  <h2 className="font-display mt-3 text-3xl font-bold leading-tight text-[#0D0E10] sm:text-[44px]">
                    Tradition &amp; Modern Menswear Since {brand.establishedYear}
                  </h2>
                  <p className="mt-5 text-[16px] leading-[1.75] text-[#1F242A]">
                    {brand.aboutParagraphOne}
                  </p>
                  <p className="mt-4 text-[16px] leading-[1.75] text-[#4F555C]">
                    {brand.aboutParagraphTwo}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigateTo('about')}
                    className="mt-8 inline-flex min-h-[46px] items-center gap-2 border border-[#0F1B2D] px-7 text-xs font-semibold tracking-[0.08em] uppercase text-[#0F1B2D] transition-colors hover:bg-[#0F1B2D] hover:text-white"
                  >
                    <span>Read Our Story</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </section>

            {/* 6. Store Locations */}
            <StoreLocationsSection
              brand={brand}
              stores={stores}
              onManageInAdmin={() => navigateTo('admin')}
            />

            {/* 7. Customer Reviews */}
            <section className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
              <div className="max-w-xl border-b border-[#DDD3C2] pb-6">
                <p className="text-xs font-semibold tracking-[0.1em] text-[#856327] uppercase">
                  Customer Reviews
                </p>
                <h2 className="font-display mt-1.5 text-3xl font-bold text-[#0D0E10] sm:text-[40px]">
                  Trusted Across Pakistan
                </h2>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
                {INITIAL_TESTIMONIALS.map((rev) => (
                  <blockquote
                    key={rev.id}
                    className="flex flex-col justify-between border border-[#DDD3C2] bg-[#FFFFFF] p-7"
                  >
                    <p className="font-display text-[22px] italic leading-relaxed text-[#1F242A]">
                      “{rev.quote}”
                    </p>
                    <footer className="mt-6 border-t border-[#ECE5D8] pt-4 text-xs">
                      <p className="font-semibold text-[#0D0E10]">
                        {rev.customerName}
                        <span aria-hidden="true" className="mx-1.5 text-[#B89352]">·</span>
                        <span className="font-normal text-[#5A6068]">{rev.city}</span>
                      </p>
                      <p className="mt-0.5 text-[#5A6068]">Purchased: {rev.itemPurchased}</p>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </section>

            {/* 8. Newsletter */}
            <NewsletterSection />
          </div>
        )}

        {currentRoute === 'new-arrivals' && (
          <CatalogSection
            key="new-arrivals"
            title="New Arrivals"
            subtitle="The newest shalwar kameez, kurtas, embroidered waistcoats, and luxury Eid ensembles from Fashion & Fashion."
            products={products}
            initialFilter="new-arrivals"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectProduct={(id) => navigateTo('product', id)}
            onAddToCart={(p, size, color) => handleAddToCart(p, size, color, 1)}
            onBuyNow={(p, size, color) => handleBuyNow(p, size, color, 1)}
          />
        )}

        {currentRoute === 'mens' && (
          <CatalogSection
            key={`mens-${selectedCategoryFilter}`}
            title="Men’s Collection"
            subtitle="Explore all 8 categories: Shalwar Kameez, Kurta Collection, Casual Wear, Formal Wear, Waistcoats, Unstitched Fabric, Eid Collection, and Premium Collection."
            products={products}
            initialFilter={selectedCategoryFilter}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectProduct={(id) => navigateTo('product', id)}
            onAddToCart={(p, size, color) => handleAddToCart(p, size, color, 1)}
            onBuyNow={(p, size, color) => handleBuyNow(p, size, color, 1)}
          />
        )}

        {currentRoute === 'casual' && (
          <CatalogSection
            key="casual"
            title="Casual Wear"
            subtitle="Breathable everyday cotton kurtas, shalwar kameez, and smart-casual layered sets."
            products={products}
            initialFilter="casual"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectProduct={(id) => navigateTo('product', id)}
            onAddToCart={(p, size, color) => handleAddToCart(p, size, color, 1)}
            onBuyNow={(p, size, color) => handleBuyNow(p, size, color, 1)}
          />
        )}

        {currentRoute === 'formal' && (
          <CatalogSection
            key="formal"
            title="Formal Wear"
            subtitle="Tailored waistcoats, silk Eid kurtas, and evening ensembles crafted in navy, black, and champagne gold."
            products={products}
            initialFilter="formal"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectProduct={(id) => navigateTo('product', id)}
            onAddToCart={(p, size, color) => handleAddToCart(p, size, color, 1)}
            onBuyNow={(p, size, color) => handleBuyNow(p, size, color, 1)}
          />
        )}

        {currentRoute === 'traditional' && (
          <CatalogSection
            key="traditional"
            title="Traditional Wear"
            subtitle="Classic Pakistani shalwar kameez, kurtas, waistcoats, and heritage festive shawls."
            products={products}
            initialFilter="traditional"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectProduct={(id) => navigateTo('product', id)}
            onAddToCart={(p, size, color) => handleAddToCart(p, size, color, 1)}
            onBuyNow={(p, size, color) => handleBuyNow(p, size, color, 1)}
          />
        )}

        {currentRoute === 'unstitched' && (
          <CatalogSection
            key="unstitched"
            title="Unstitched Collection"
            subtitle="Generous 4.5-meter lengths of Egyptian cotton suiting ready for bespoke tailoring."
            products={products}
            initialFilter="unstitched"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectProduct={(id) => navigateTo('product', id)}
            onAddToCart={(p, size, color) => handleAddToCart(p, size, color, 1)}
            onBuyNow={(p, size, color) => handleBuyNow(p, size, color, 1)}
          />
        )}

        {currentRoute === 'sale' && (
          <CatalogSection
            key="sale"
            title="Sale & Special Offers"
            subtitle="Seasonal reductions in PKR across selected kurtas, casual ensembles, and unstitched suiting."
            products={products}
            initialFilter="sale"
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectProduct={(id) => navigateTo('product', id)}
            onAddToCart={(p, size, color) => handleAddToCart(p, size, color, 1)}
            onBuyNow={(p, size, color) => handleBuyNow(p, size, color, 1)}
          />
        )}

        {currentRoute === 'product' && selectedProduct && (
          <ProductDetailView
            brand={brand}
            product={selectedProduct}
            relatedProducts={products.filter((p) => p.id !== selectedProduct.id)}
            onBack={() => navigateTo('mens')}
            onSelectProduct={(id) => navigateTo('product', id)}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
          />
        )}

        {currentRoute === 'product' && !selectedProduct && (
          <div className="mx-auto max-w-xl px-4 py-24 text-center">
            <h1 className="font-display text-3xl font-bold text-[#0D0E10]">Piece Not Found</h1>
            <p className="mt-2 text-sm text-[#5A6068]">
              This product may have been removed or updated by the administrator.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('mens')}
              className="mt-6 bg-[#0F1B2D] px-6 py-3 text-xs font-semibold uppercase text-white"
            >
              Browse Men’s Collection
            </button>
          </div>
        )}

        {currentRoute === 'checkout' && (
          <CheckoutView
            brand={brand}
            items={cart}
            onBackToShop={() => navigateTo('mens')}
            onOrderSaved={() => {
              setCart([]);
              refreshStorefront();
            }}
            onUpdateQuantity={handleUpdateQuantity}
          />
        )}

        {currentRoute === 'about' && (
          <AboutView brand={brand} stores={stores} onNavigate={(r) => navigateTo(r)} />
        )}

        {currentRoute === 'contact' && (
          <ContactView brand={brand} onOpenAdmin={() => navigateTo('admin')} />
        )}

        {currentRoute === 'admin' && (
          <AdminDashboardView
            brand={brand}
            products={products}
            stores={stores}
            adminToken={adminToken}
            onTokenChange={setAdminToken}
            onRefreshStorefront={refreshStorefront}
            onToast={showToast}
          />
        )}
      </main>

      <Footer brand={brand} onNavigate={(r) => navigateTo(r)} />

      <CartDrawer
        isOpen={cartOpen}
        brand={brand}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setCartOpen(false);
          navigateTo('checkout');
        }}
        onContinueShopping={() => {
          setCartOpen(false);
          navigateTo('mens');
        }}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-fade-up fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 bg-[#0F1B2D] px-5 py-3 text-xs font-medium text-white shadow-xl"
        >
          <Check className="h-3.5 w-3.5 text-[#B89352]" />
          <span className="whitespace-nowrap">{toast}</span>
        </div>
      )}
    </div>
  );
}
