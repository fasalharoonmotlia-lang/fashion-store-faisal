import { ArrowUpRight, Lock, MapPin, MessageCircle } from 'lucide-react';
import type { BrandConfig, PageRoute } from '../types';
import { buildWhatsAppUrl } from '../utils/format';

interface FooterProps {
  brand: BrandConfig;
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ brand, onNavigate }: FooterProps) {
  const whatsappUrl = buildWhatsAppUrl(
    brand.whatsappNumber,
    `Assalam-o-Alaikum ${brand.name}, I would like to inquire about your men's clothing collection.`
  );

  return (
    <footer className="border-t border-[#1F314D] bg-[#0F1B2D] text-[#ECE5D8]">
      <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:pr-6">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display text-3xl font-bold text-white transition-colors hover:text-[#B89352]"
            >
              {brand.name}
            </button>
            <p className="mt-4 text-sm leading-relaxed text-[#C8BEAC]">
              Pakistani men’s traditional, casual, and formal clothing. Established in {brand.foundedCity} in {brand.establishedYear}.
            </p>
            <p className="mt-4 flex items-start gap-2 text-xs text-[#C8BEAC]">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B89352]" />
              <span>Head Office: {brand.headOffice}</span>
            </p>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold tracking-[0.12em] text-[#B89352] uppercase">
              Collections
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#DED5C5]">
              <li>
                <button type="button" onClick={() => onNavigate('new-arrivals')} className="hover:text-white transition-colors">
                  New Arrivals
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('mens')} className="hover:text-white transition-colors">
                  Men’s Collection
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('casual')} className="hover:text-white transition-colors">
                  Casual Wear
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('formal')} className="hover:text-white transition-colors">
                  Formal Wear
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('traditional')} className="hover:text-white transition-colors">
                  Traditional Wear
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('unstitched')} className="hover:text-white transition-colors">
                  Unstitched Collection
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold tracking-[0.12em] text-[#B89352] uppercase">
              House Information
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#DED5C5]">
              <li>
                <button type="button" onClick={() => onNavigate('sale')} className="hover:text-white transition-colors">
                  Special Offers &amp; Sale
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-white transition-colors">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('about')} className="hover:text-white transition-colors">
                  Store Locations ({brand.storeCountLabel})
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('checkout')} className="hover:text-white transition-colors">
                  Checkout &amp; Cash on Delivery
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('contact')} className="hover:text-white transition-colors">
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-sans text-xs font-semibold tracking-[0.12em] text-[#B89352] uppercase">
              Customer Care
            </h3>
            <p className="mt-5 text-sm leading-relaxed text-[#C8BEAC]">{brand.businessHours}</p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 border border-[#B89352]/60 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:border-[#B89352] hover:bg-[#B89352]/15"
            >
              <MessageCircle className="h-4 w-4 text-[#B89352]" />
              <span>WhatsApp Support</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            {brand.isWhatsappPlaceholder && (
              <p className="mt-2 text-[11px] text-[#B0A899]">
                Placeholder WhatsApp number — update in Admin Dashboard.
              </p>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#B5AD9E] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {brand.name}. All rights reserved. Established {brand.establishedYear} · Karachi, Pakistan.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="inline-flex items-center gap-2 text-[#DED5C5] transition-colors hover:text-[#B89352]"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Admin Dashboard</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
