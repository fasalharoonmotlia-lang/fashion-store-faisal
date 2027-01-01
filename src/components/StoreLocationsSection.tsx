import { Clock, MapPin, Phone, Settings2 } from 'lucide-react';
import type { BrandConfig, StoreLocation } from '../types';

interface StoreLocationsSectionProps {
  brand: BrandConfig;
  stores: StoreLocation[];
  onManageInAdmin?: () => void;
}

export function StoreLocationsSection({
  brand,
  stores,
  onManageInAdmin,
}: StoreLocationsSectionProps) {
  return (
    <section className="border-t border-[#DDD3C2] bg-[#ECE5D8]/60">
      <div className="mx-auto max-w-[1400px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 border-b border-[#D2C7B4] pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.1em] text-[#856327] uppercase">
              Established {brand.establishedYear} · {brand.foundedCity}
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-[#0D0E10] sm:text-[42px]">
              Our Store Locations
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#4F555C]">
              Headquartered in {brand.headOffice} with {brand.storeCountLabel}. Individual store names, cities, and addresses below are editable placeholders until confirmed by management.
            </p>
          </div>
          {onManageInAdmin && (
            <button
              type="button"
              onClick={onManageInAdmin}
              className="inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap border border-[#0F1B2D] px-4 text-xs font-medium text-[#0F1B2D] transition-colors hover:bg-[#0F1B2D] hover:text-white"
            >
              <Settings2 className="h-3.5 w-3.5" />
              <span>Manage in Admin</span>
            </button>
          )}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 border-b border-[#D2C7B4] pb-8 sm:grid-cols-3">
          <div>
            <p className="text-xs text-[#5A6068]">Established</p>
            <p className="font-display mt-1 text-2xl font-bold tabular-nums text-[#0F1B2D]">
              Karachi, {brand.establishedYear}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5A6068]">Head Office</p>
            <p className="font-display mt-1 text-2xl font-bold text-[#0F1B2D]">
              {brand.headOffice}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5A6068]">Store Network</p>
            <p className="font-display mt-1 text-2xl font-bold text-[#0F1B2D]">
              {brand.storeCountLabel}
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {stores.map((store) => (
            <div
              key={store.id}
              className={`flex flex-col justify-between border bg-[#FFFFFF] p-6 ${
                store.isHeadOffice ? 'border-[#B89352]' : 'border-[#DDD3C2]'
              }`}
            >
              <div>
                <p className="text-[11px] font-medium text-[#856327]">
                  {store.isHeadOffice ? 'Head Office' : 'Retail Branch'}
                  {store.isPlaceholder && (
                    <>
                      <span aria-hidden="true" className="mx-1.5 text-[#B89352]">·</span>
                      Editable Placeholder
                    </>
                  )}
                </p>
                <h3 className="font-display mt-2 text-2xl font-bold text-[#0D0E10]">
                  {store.city}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#5A6068]">{store.label}</p>

                <ul className="mt-4 space-y-2.5 text-xs text-[#4F555C]">
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#856327]" />
                    <span>{store.addressPlaceholder}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#856327]" />
                    <span>{store.hoursPlaceholder}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#856327]" />
                    <span>{store.phonePlaceholder}</span>
                  </li>
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
