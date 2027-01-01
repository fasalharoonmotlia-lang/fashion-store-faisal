import { useEffect, useState } from 'react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import type { BrandConfig, PageRoute } from '../types';
import { formatPKR } from '../utils/format';

interface HeaderProps {
  brand: BrandConfig;
  currentRoute: PageRoute;
  cartCount: number;
  searchQuery: string;
  onNavigate: (route: PageRoute) => void;
  onOpenCart: () => void;
  onSearchChange: (value: string) => void;
  onSubmitSearch: (value: string) => void;
}

const NAV_ITEMS: Array<{ route: PageRoute; label: string; fullLabel: string }> = [
  { route: 'home', label: 'Home', fullLabel: 'Home' },
  { route: 'new-arrivals', label: 'New Arrivals', fullLabel: 'New Arrivals' },
  { route: 'mens', label: "Men's", fullLabel: "Men's Collection" },
  { route: 'casual', label: 'Casual', fullLabel: 'Casual Wear' },
  { route: 'formal', label: 'Formal', fullLabel: 'Formal Wear' },
  { route: 'traditional', label: 'Traditional', fullLabel: 'Traditional Wear' },
  { route: 'unstitched', label: 'Unstitched', fullLabel: 'Unstitched Collection' },
  { route: 'sale', label: 'Sale', fullLabel: 'Sale' },
  { route: 'about', label: 'About Us', fullLabel: 'About Us' },
  { route: 'contact', label: 'Contact Us', fullLabel: 'Contact Us' },
];

export function Header({
  brand,
  currentRoute,
  cartCount,
  searchQuery,
  onNavigate,
  onOpenCart,
  onSearchChange,
  onSubmitSearch,
}: HeaderProps) {
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentRoute]);

  const handleLinkClick = (route: PageRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitSearch(searchQuery);
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF8F4]/95 backdrop-blur-md">
      {announcementVisible && (
        <div className="relative flex min-h-[30px] items-center justify-center bg-[#0F1B2D] px-9 py-1.5 text-center text-[11px] tracking-[0.06em] text-[#ECE5D8]">
          <p className="truncate">
            Complimentary Cash on Delivery across Pakistan above {formatPKR(brand.freeShippingThresholdPkr)} · Est. Karachi {brand.establishedYear}
          </p>
          <button
            type="button"
            onClick={() => setAnnouncementVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#ECE5D8]/75 transition-colors hover:text-[#B89352]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="border-b border-[#DDD3C2]">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:h-[72px] lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="font-display shrink-0 whitespace-nowrap text-[24px] font-bold tracking-[0.01em] text-[#0D0E10] transition-colors hover:text-[#856327] sm:text-[26px]"
          >
            {brand.name}
          </button>

          {/* Zone 2: Primary Navigation (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-4 xl:flex 2xl:gap-5"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleLinkClick(item.route)}
                  title={item.fullLabel}
                  aria-label={item.fullLabel}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative shrink-0 whitespace-nowrap py-1 text-[12.5px] font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-[#0F1B2D]'
                      : item.route === 'sale'
                      ? 'text-[#856327] hover:text-[#0F1B2D]'
                      : 'text-[#5A6068] hover:text-[#0D0E10]'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left bg-[#B89352] transition-transform duration-200 ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Search, Shopping Bag & Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Toggle product search"
              aria-expanded={searchOpen}
              className="flex h-10 w-10 items-center justify-center text-[#0D0E10] transition-colors hover:text-[#856327]"
            >
              {searchOpen ? <X className="h-[19px] w-[19px]" strokeWidth={1.6} /> : <Search className="h-[19px] w-[19px]" strokeWidth={1.6} />}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Open shopping bag with ${cartCount} item${cartCount === 1 ? '' : 's'}`}
              className="flex h-10 items-center gap-1.5 whitespace-nowrap px-2 text-[13px] font-medium text-[#0D0E10] transition-colors hover:text-[#856327]"
            >
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.6} />
              <span className="tabular-nums">{cartCount}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center text-[#0D0E10] transition-colors hover:text-[#856327] xl:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.6} />
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#DDD3C2] bg-[#FFFFFF]">
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8"
            >
              <Search className="h-4 w-4 shrink-0 text-[#5A6068]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search shalwar kameez, black kurta, white kurta, waistcoat, Eid collection..."
                autoFocus
                className="w-full bg-transparent text-sm text-[#0D0E10] placeholder:text-[#5A6068]/70 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="shrink-0 whitespace-nowrap text-xs font-medium text-[#5A6068] hover:text-[#0D0E10]"
                >
                  Clear
                </button>
              )}
              <button
                type="submit"
                className="shrink-0 whitespace-nowrap bg-[#0F1B2D] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#856327]"
              >
                Search
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile / Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex xl:hidden">
          <button
            type="button"
            aria-label="Close navigation overlay"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-[#0D0E10]/50 backdrop-blur-[2px]"
          />
          <aside className="animate-drawer-right relative z-10 flex h-full w-full max-w-xs flex-col bg-[#FAF8F4] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#DDD3C2] px-6 py-5">
              <span className="font-display text-2xl font-bold text-[#0D0E10]">{brand.name}</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center text-[#0D0E10]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="flex-1 overflow-y-auto px-6 py-5">
              <ul className="space-y-0.5">
                {NAV_ITEMS.map((item) => {
                  const isActive = currentRoute === item.route;
                  return (
                    <li key={item.route}>
                      <button
                        type="button"
                        onClick={() => handleLinkClick(item.route)}
                        className={`flex min-h-[44px] w-full items-center justify-between border-b border-[#ECE5D8] text-left text-[15px] transition-colors ${
                          isActive
                            ? 'font-semibold text-[#0F1B2D]'
                            : item.route === 'sale'
                            ? 'font-medium text-[#856327]'
                            : 'font-normal text-[#1F242A]'
                        }`}
                      >
                        <span>{item.fullLabel}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="border-t border-[#DDD3C2] bg-[#0F1B2D] px-6 py-5 text-xs text-[#ECE5D8]">
              <p className="font-semibold text-[#B89352]">Head Office</p>
              <p className="mt-1">{brand.headOffice}</p>
              <p className="mt-1 text-[#C8BEAC]">{brand.storeCountLabel}</p>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
