import type { BrandConfig, ProductCategorySlug } from '../types';

export const INITIAL_BRAND_CONFIG: BrandConfig = {
  name: 'Fashion & Fashion',
  tagline: "Pakistani Men's Clothing · Est. 2016",
  heroTitle: 'Elevate Your Style with Fashion & Fashion',
  heroSubtitle: "Redefining Pakistani Men's Fashion Since 2016.",
  establishedYear: '2016',
  foundedCity: 'Karachi, Pakistan',
  headOffice: 'Malir, Karachi, Pakistan',
  storeCountLabel: '5+ stores across Pakistan',
  aboutParagraphOne:
    "Fashion & Fashion is a Pakistani men's clothing brand established in 2016 in Karachi, Pakistan. Our mission is to provide modern men with stylish, comfortable and high-quality clothing that combines traditional Pakistani fashion with contemporary designs.",
  aboutParagraphTwo:
    'With more than 5 stores across Pakistan and our head office located in Malir, Karachi, we are committed to delivering quality, elegance and style to our customers.',
  whatsappNumber: '923000000000',
  whatsappDisplay: '+92 300 0000000 (Update in Admin)',
  isWhatsappPlaceholder: true,
  contactEmail: 'hello@fashionandfashion-placeholder.pk',
  isEmailPlaceholder: true,
  businessHours: 'Mon – Sun · 11:00 AM to 9:00 PM PKT (Editable)',
  freeShippingThresholdPkr: 7000,
  standardShippingFeePkr: 250,
  currency: 'PKR',
};

export const PRODUCT_CATEGORIES: Array<{
  slug: ProductCategorySlug;
  label: string;
  shortDesc: string;
  imageUrl: string;
  imagePosition: string;
}> = [
  {
    slug: 'shalwar-kameez',
    label: "Men's Shalwar Kameez",
    shortDesc: 'Crisp cotton & wash-and-wear classic cuts',
    imageUrl: '/src/assets/images/mens_cotton_shalwar_kameez_1798297172334.jpg',
    imagePosition: '50% 14%',
  },
  {
    slug: 'kurta-collection',
    label: "Men's Kurta Collection",
    shortDesc: 'Black, ivory & tonal embroidered kurtas',
    imageUrl: '/src/assets/images/mens_classic_black_kurta_1798297172364.jpg',
    imagePosition: '58% 12%',
  },
  {
    slug: 'casual-wear',
    label: 'Casual Wear',
    shortDesc: 'Breathable everyday tailoring with poise',
    imageUrl: '/src/assets/images/mens_hero_campaign_1798297174102.jpg',
    imagePosition: '70% 16%',
  },
  {
    slug: 'formal-wear',
    label: 'Formal Wear',
    shortDesc: 'Structured navy, black & silk ensembles',
    imageUrl: '/src/assets/images/mens_embroidered_waistcoat_1798297172651.jpg',
    imagePosition: '50% 12%',
  },
  {
    slug: 'waistcoats',
    label: 'Waistcoats',
    shortDesc: 'Raw silk & antique gold embroidered vests',
    imageUrl: '/src/assets/images/mens_embroidered_waistcoat_1798297172651.jpg',
    imagePosition: '50% 18%',
  },
  {
    slug: 'unstitched-fabric',
    label: 'Unstitched Fabric',
    shortDesc: '4.5m Egyptian cotton & seasonal suiting',
    imageUrl: '/src/assets/images/mens_premium_white_kurta_1798297174631.jpg',
    imagePosition: '50% 18%',
  },
  {
    slug: 'eid-collection',
    label: 'Eid Collection',
    shortDesc: 'Zari-trimmed silk kurtas & festive shawls',
    imageUrl: '/src/assets/images/mens_luxury_eid_collection_1798297174756.jpg',
    imagePosition: '50% 14%',
  },
  {
    slug: 'premium-collection',
    label: 'Premium Collection',
    shortDesc: 'Signature limited-run menswear tailoring',
    imageUrl: '/src/assets/images/mens_luxury_eid_collection_1798297174756.jpg',
    imagePosition: '50% 20%',
  },
];

export const PAKISTAN_CITIES: string[] = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Hyderabad',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Abbottabad',
  'Bahawalpur',
  'Sukkur',
  'Other City',
];

export const HERO_MEDIA = {
  imageUrl: '/src/assets/images/mens_hero_campaign_1798297174102.jpg',
  alt: "Pakistani man wearing a tailored dark navy shalwar kameez and beige waistcoat by Fashion & Fashion in a sunlit travertine courtyard",
  imagePosition: '70% 16%',
};
