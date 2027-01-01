import { HERO_MEDIA } from '../data/brand';
import type { BrandConfig, PageRoute, StoreLocation } from '../types';
import { ResilientImage } from './ResilientImage';
import { StoreLocationsSection } from './StoreLocationsSection';

interface AboutViewProps {
  brand: BrandConfig;
  stores: StoreLocation[];
  onNavigate: (route: PageRoute) => void;
}

export function AboutView({ brand, stores, onNavigate }: AboutViewProps) {
  return (
    <div>
      <section className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.1em] text-[#856327] uppercase">
              About Our Brand · Est. {brand.establishedYear}
            </p>
            <h1 className="font-display mt-3 text-4xl font-bold leading-[1.08] text-[#0D0E10] sm:text-5xl lg:text-[54px]">
              Heritage Craftsmanship for the Modern Man
            </h1>

            <p className="mt-6 text-[16px] leading-[1.75] text-[#1F242A]">
              {brand.aboutParagraphOne}
            </p>
            <p className="mt-4 text-[16px] leading-[1.75] text-[#4F555C]">
              {brand.aboutParagraphTwo}
            </p>

            <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[#DDD3C2] pt-8 sm:grid-cols-3">
              <div>
                <p className="font-display text-3xl font-bold tabular-nums text-[#0F1B2D]">
                  {brand.establishedYear}
                </p>
                <p className="mt-1 text-xs text-[#5A6068]">Founded in Karachi</p>
              </div>
              <div>
                <p className="font-display text-3xl font-bold text-[#0F1B2D]">5+</p>
                <p className="mt-1 text-xs text-[#5A6068]">Stores Nationwide</p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="font-display text-3xl font-bold text-[#0F1B2D]">Malir</p>
                <p className="mt-1 text-xs text-[#5A6068]">Karachi Head Office</p>
              </div>
            </div>

            <div className="mt-10 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => onNavigate('mens')}
                className="min-h-[46px] bg-[#0F1B2D] px-7 text-xs font-semibold tracking-[0.08em] uppercase text-white transition-colors hover:bg-[#856327]"
              >
                Explore Men’s Collection
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="min-h-[46px] border border-[#0F1B2D] px-7 text-xs font-semibold tracking-[0.08em] uppercase text-[#0F1B2D] transition-colors hover:bg-[#ECE5D8]"
              >
                Contact Us
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/5] w-full overflow-hidden bg-[#ECE5D8] lg:h-full lg:min-h-[520px] lg:aspect-auto">
              <ResilientImage
                src={HERO_MEDIA.imageUrl}
                alt={HERO_MEDIA.alt}
                objectPosition="70% 16%"
                fallbackTitle={brand.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[#DDD3C2] bg-[#FFFFFF]">
        <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-12">
            <div>
              <p className="text-xs font-semibold text-[#856327]">01.</p>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#0D0E10]">
                Tailored Pakistani Fabrics
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5A6068]">
                Egyptian cotton, breathable wash-and-wear, and raw silk chosen specifically for Pakistan’s climate and festive calendar.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#856327]">02.</p>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#0D0E10]">
                Clean Contemporary Fit
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5A6068]">
                Structured band collars, balanced proportions from S through XXL, and restrained antique gold accents built for timeless confidence.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[#856327]">03.</p>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#0D0E10]">
                Serving Across Pakistan
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#5A6068]">
                From our Malir, Karachi head office to more than 5 retail locations nationwide, we pair classic hospitality with reliable COD shipping.
              </p>
            </div>
          </div>
        </div>
      </section>

      <StoreLocationsSection
        brand={brand}
        stores={stores}
        onManageInAdmin={() => onNavigate('admin')}
      />
    </div>
  );
}
