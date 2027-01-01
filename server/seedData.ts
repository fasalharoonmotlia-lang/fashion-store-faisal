export type ProductCategorySlug =
  | 'shalwar-kameez'
  | 'kurta-collection'
  | 'casual-wear'
  | 'formal-wear'
  | 'waistcoats'
  | 'unstitched-fabric'
  | 'eid-collection'
  | 'premium-collection';

export interface SeedProduct {
  id: string;
  sku: string;
  name: string;
  category: ProductCategorySlug;
  categoryLabel: string;
  collection: 'unstitched' | 'stitched';
  tags: Array<'casual' | 'formal' | 'traditional' | 'unstitched' | 'eid' | 'premium'>;
  pricePkr: number;
  compareAtPricePkr?: number;
  imageUrl: string;
  imagePosition?: string;
  shortDescription: string;
  description: string;
  fabricDetails: string[];
  careInstructions: string;
  sizes: string[];
  colors: Array<{ name: string; hex: string }>;
  stock: number;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  isOnSale: boolean;
  inStock: boolean;
}

export interface SeedBrandConfig {
  name: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  establishedYear: string;
  foundedCity: string;
  headOffice: string;
  storeCountLabel: string;
  aboutParagraphOne: string;
  aboutParagraphTwo: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  isWhatsappPlaceholder: boolean;
  contactEmail: string;
  isEmailPlaceholder: boolean;
  businessHours: string;
  freeShippingThresholdPkr: number;
  standardShippingFeePkr: number;
  currency: 'PKR';
}

export interface SeedStoreLocation {
  id: string;
  label: string;
  city: string;
  addressPlaceholder: string;
  hoursPlaceholder: string;
  phonePlaceholder: string;
  isHeadOffice?: boolean;
  isPlaceholder: boolean;
}

export const SEED_BRAND: SeedBrandConfig = {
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

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    id: 'premium-cotton-shalwar-kameez',
    sku: 'FFM-SK-2601',
    name: 'Premium Cotton Shalwar Kameez',
    category: 'shalwar-kameez',
    categoryLabel: "Men's Shalwar Kameez",
    collection: 'stitched',
    tags: ['traditional', 'casual', 'premium'],
    pricePkr: 5850,
    imageUrl: '/src/assets/images/mens_cotton_shalwar_kameez_1798297172334.jpg',
    imagePosition: '50% 14%',
    shortDescription:
      'Breathable warm sand-beige pure cotton shalwar kameez tailored with a crisp band collar and concealed placket.',
    description:
      'Cut from long-staple Egyptian cotton engineered for year-round Pakistani comfort, our Premium Cotton Shalwar Kameez offers a structured collar, refined tonal stitching, and an effortless straight drape suited to Friday prayers, office wear, and family gatherings.',
    fabricDetails: [
      'Fabric: 100% Mercerized Long-Staple Cotton',
      'Fit: Regular Tailored Silhouette with Side Pockets',
      'Collar: Reinforced Classic Band Collar (Ban)',
      'Includes matching cotton straight-cut trouser/shalwar',
    ],
    careInstructions: 'Machine wash cold on gentle cycle with similar colors. Warm iron while slightly damp.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Sand Beige', hex: '#CBB89D' },
      { name: 'Midnight Navy', hex: '#142238' },
      { name: 'Jet Black', hex: '#181818' },
      { name: 'Ivory White', hex: '#F3F0EA' },
    ],
    stock: 28,
    isNewArrival: true,
    isBestSeller: true,
    isFeatured: true,
    isOnSale: false,
    inStock: true,
  },
  {
    id: 'classic-black-kurta',
    sku: 'FFM-KC-2602',
    name: 'Classic Black Kurta',
    category: 'kurta-collection',
    categoryLabel: "Men's Kurta Collection",
    collection: 'stitched',
    tags: ['traditional', 'formal', 'premium'],
    pricePkr: 4650,
    compareAtPricePkr: 5400,
    imageUrl: '/src/assets/images/mens_classic_black_kurta_1798297172364.jpg',
    imagePosition: '58% 12%',
    shortDescription:
      'Sharp jet-black cotton kurta accented with tonal black geometric embroidery along the collar and cuffs.',
    description:
      'A timeless wardrobe anchor reinterpreted with subtle architectural embroidery. Woven in soft jet-black cotton with rich color retention, this kurta pairs seamlessly with crisp black trousers, cream shalwar, or a dark navy waistcoat for evening occasions.',
    fabricDetails: [
      'Fabric: Finely Combed Jet-Black Cotton',
      'Embroidery: Tonal Resham Thread on Collar, Placket & Cuffs',
      'Buttons: Matte Smoked Finish Concealed Placket',
      'Available as kurta or 2-piece coordinated set',
    ],
    careInstructions: 'Gentle cold wash inside out. Do not tumble dry. Dry in shade to preserve black depth.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Jet Black', hex: '#161616' },
      { name: 'Deep Navy', hex: '#101D30' },
      { name: 'Charcoal Slate', hex: '#383C42' },
    ],
    stock: 34,
    isNewArrival: true,
    isBestSeller: true,
    isFeatured: true,
    isOnSale: true,
    inStock: true,
  },
  {
    id: 'premium-white-kurta',
    sku: 'FFM-KC-2603',
    name: 'Premium White Kurta',
    category: 'kurta-collection',
    categoryLabel: "Men's Kurta Collection",
    collection: 'stitched',
    tags: ['traditional', 'casual', 'eid'],
    pricePkr: 4250,
    imageUrl: '/src/assets/images/mens_premium_white_kurta_1798297174631.jpg',
    imagePosition: '50% 14%',
    shortDescription:
      'Minimalist ivory-white Egyptian cotton kurta with horn buttons and delicate tonal cuff stitching.',
    description:
      'Inspired by quiet coastal tailoring, the Premium White Kurta balances airy summer breathability with crisp structural poise. Finished with double-needle cuff details and subtle horn buttons for understated everyday sophistication.',
    fabricDetails: [
      'Fabric: Breathable Egyptian Cotton (Non-Sheer Weave)',
      'Details: Natural Horn Buttons & Tonal Cuff Stitching',
      'Fit: Relaxed Tailored Cut for Warm Weather',
      'Easy to pair with white shalwar or linen trousers',
    ],
    careInstructions: 'Cold machine or hand wash separately from dark fabrics. Steam or medium iron.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Ivory White', hex: '#F6F4EE' },
      { name: 'Warm Cream', hex: '#EAE0CF' },
    ],
    stock: 42,
    isNewArrival: false,
    isBestSeller: true,
    isFeatured: true,
    isOnSale: false,
    inStock: true,
  },
  {
    id: 'embroidered-waistcoat',
    sku: 'FFM-WC-2604',
    name: 'Embroidered Waistcoat',
    category: 'waistcoats',
    categoryLabel: 'Waistcoats',
    collection: 'stitched',
    tags: ['formal', 'traditional', 'eid', 'premium'],
    pricePkr: 7900,
    imageUrl: '/src/assets/images/mens_embroidered_waistcoat_1798297172651.jpg',
    imagePosition: '50% 12%',
    shortDescription:
      'Dark navy raw silk waistcoat finished with antique gold geometric embroidery along the collar and placket.',
    description:
      'Crafted to elevate crisp ivory and beige shalwar kameez for weddings, Eid dinners, and formal receptions. The tailored dark navy raw silk body features subtle antique gold geometric motifs, welt chest pocket, and smooth satin lining.',
    fabricDetails: [
      'Outer Shell: Textured Dark Navy Raw Silk',
      'Work: Subtle Antique Gold Thread Geometric Embroidery',
      'Lining: Breathable Tonal Satin Viscose Lining',
      'Pockets: 1 Welt Chest Pocket & 2 Lower Flap-Free Pockets',
    ],
    careInstructions: 'Dry clean only. Hang on a wide wooden shoulder hanger.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Navy & Antique Gold', hex: '#142238' },
      { name: 'Obsidian Black', hex: '#141414' },
      { name: 'Champagne Gold', hex: '#C4A66D' },
    ],
    stock: 16,
    isNewArrival: true,
    isBestSeller: true,
    isFeatured: true,
    isOnSale: false,
    inStock: true,
  },
  {
    id: 'mens-casual-wear-ensemble',
    sku: 'FFM-CW-2605',
    name: "Men's Casual Wear",
    category: 'casual-wear',
    categoryLabel: 'Casual Wear',
    collection: 'stitched',
    tags: ['casual', 'formal', 'traditional'],
    pricePkr: 6400,
    compareAtPricePkr: 7600,
    imageUrl: '/src/assets/images/mens_hero_campaign_1798297174102.jpg',
    imagePosition: '70% 16%',
    shortDescription:
      'Navy cotton shalwar kameez layered with a tailored beige textured waistcoat for modern smart-casual polish.',
    description:
      'Designed for men who transition effortlessly between daytime meetings and evening dinners. Deep navy breathable cotton pairs with a warm beige textured layering piece for sharp structure without sacrificing comfort.',
    fabricDetails: [
      'Base Suit: Navy Soft Cotton Wash & Wear (2-Piece)',
      'Layering Option: Warm Beige Textured Sleeveless Vest',
      'Collar: Sharp Tailored Mandarin Collar',
      'Wrinkle-resistant travel-friendly finish',
    ],
    careInstructions: 'Cold gentle wash for the cotton suit; dry clean textured waistcoat separately.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Navy & Sand Beige', hex: '#132035' },
      { name: 'Charcoal & Cream', hex: '#2B2E33' },
    ],
    stock: 22,
    isNewArrival: true,
    isBestSeller: false,
    isFeatured: true,
    isOnSale: true,
    inStock: true,
  },
  {
    id: 'luxury-eid-collection',
    sku: 'FFM-EC-2606',
    name: 'Luxury Eid Collection',
    category: 'eid-collection',
    categoryLabel: 'Eid Collection',
    collection: 'stitched',
    tags: ['eid', 'formal', 'traditional', 'premium'],
    pricePkr: 11500,
    imageUrl: '/src/assets/images/mens_luxury_eid_collection_1798297174756.jpg',
    imagePosition: '50% 14%',
    shortDescription:
      'Champagne-beige raw silk kurta with antique gold zari collar work paired with a deep navy embroidered shawl.',
    description:
      'Our signature festive edition honoring classic Pakistani heritage craft. Hand-finished champagne silk carries restrained gold zari motifs across the neckline and cuffs, completed by ivory trousers and a generously draped dark navy shawl.',
    fabricDetails: [
      'Kurta: Pure Blended Champagne Raw Silk',
      'Detailing: Antique Gold Zari Collar, Placket & Cuffs',
      'Shawl: Matching Bordered Dark Navy Festive Shawl',
      'Trouser: Crisp Tailored Ivory Raw Silk-Cotton Blend',
    ],
    careInstructions: 'Dry clean only. Store folded inside the included protective garment sleeve.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Champagne & Navy', hex: '#C7B08B' },
      { name: 'Ivory & Gold', hex: '#E9DEC8' },
    ],
    stock: 14,
    isNewArrival: true,
    isBestSeller: true,
    isFeatured: true,
    isOnSale: false,
    inStock: true,
  },
  {
    id: 'unstitched-egyptian-cotton',
    sku: 'FFM-UF-2607',
    name: 'Unstitched Egyptian Cotton Suit',
    category: 'unstitched-fabric',
    categoryLabel: 'Unstitched Fabric',
    collection: 'unstitched',
    tags: ['unstitched', 'traditional', 'casual'],
    pricePkr: 3950,
    compareAtPricePkr: 4700,
    imageUrl: '/src/assets/images/mens_cotton_shalwar_kameez_1798297172334.jpg',
    imagePosition: '50% 24%',
    shortDescription:
      '4.5 meters of premium breathable unstitched cotton suiting with branded box packaging for custom tailoring.',
    description:
      'Select your preferred collar, cuff, and fit with our signature unstitched Egyptian cotton fabric length. Woven tightly for a cool hand-feel and crisp fall through long summer days across Karachi, Lahore, and Islamabad.',
    fabricDetails: [
      'Length: 4.5 Meters Unstitched Suiting (Width 56")',
      'Weave: Fine Long-Staple Mercerized Cotton',
      'Includes matching set of 8 engraved collar & cuff buttons',
      'Suitable for tailored shalwar kameez or kurta pajama',
    ],
    careInstructions: 'Pre-soak in cool water before stitching. Cold gentle wash thereafter.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Warm Sand', hex: '#CEBC9F' },
      { name: 'Classic White', hex: '#F4F1EA' },
      { name: 'Dark Navy', hex: '#142238' },
      { name: 'Pitch Black', hex: '#161616' },
    ],
    stock: 50,
    isNewArrival: false,
    isBestSeller: true,
    isFeatured: false,
    isOnSale: true,
    inStock: true,
  },
  {
    id: 'royal-formal-bandhgala-set',
    sku: 'FFM-PC-2608',
    name: 'Premium Formal Festive Set',
    category: 'premium-collection',
    categoryLabel: 'Premium Collection',
    collection: 'stitched',
    tags: ['formal', 'premium', 'eid', 'traditional'],
    pricePkr: 13800,
    imageUrl: '/src/assets/images/mens_embroidered_waistcoat_1798297172651.jpg',
    imagePosition: '50% 22%',
    shortDescription:
      'Limited-edition navy silk embroidered waistcoat paired with tailored ivory formal shalwar kameez.',
    description:
      'Part of our flagship Premium Collection, this coordinated three-piece set unites fine navy silk tailoring with muted gold craftsmanship over crisp ivory cotton for formal dinners, engagements, and festive occasions.',
    fabricDetails: [
      '3-Piece Set: Ivory Formal Suit + Navy Embroidered Waistcoat',
      'Fabric: Raw Silk Outer Shell with Mercerized Cotton Inner Suit',
      'Stitching: Fine Single-Needle Atelier Tailoring',
      'Sizes S through XXL stocked for prompt nationwide dispatch',
    ],
    careInstructions: 'Dry clean waistcoat; gentle cool wash cotton base suit separately.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Navy Gold & Ivory', hex: '#0F1B2D' },
      { name: 'Black Gold & Cream', hex: '#1B1A19' },
    ],
    stock: 11,
    isNewArrival: true,
    isBestSeller: false,
    isFeatured: false,
    isOnSale: false,
    inStock: true,
  },
];

export const SEED_STORES: SeedStoreLocation[] = [
  {
    id: 'store-malir-hq',
    label: 'Head Office & Flagship (Editable Placeholder)',
    city: 'Malir, Karachi, Pakistan',
    addressPlaceholder: 'Add exact Malir Head Office street address & landmark',
    hoursPlaceholder: 'Mon – Sun · 11:00 AM – 9:00 PM (Editable)',
    phonePlaceholder: 'Add branch contact number',
    isHeadOffice: true,
    isPlaceholder: true,
  },
  {
    id: 'store-02',
    label: 'Store Name 02 (Editable Placeholder)',
    city: 'Karachi — Add Branch Area',
    addressPlaceholder: 'Replace with confirmed shop number, plaza & road name',
    hoursPlaceholder: 'Add branch opening hours',
    phonePlaceholder: 'Add branch phone number',
    isPlaceholder: true,
  },
  {
    id: 'store-03',
    label: 'Store Name 03 (Editable Placeholder)',
    city: 'Add City Name',
    addressPlaceholder: 'Replace with confirmed shop number, plaza & road name',
    hoursPlaceholder: 'Add branch opening hours',
    phonePlaceholder: 'Add branch phone number',
    isPlaceholder: true,
  },
  {
    id: 'store-04',
    label: 'Store Name 04 (Editable Placeholder)',
    city: 'Add City Name',
    addressPlaceholder: 'Replace with confirmed shop number, plaza & road name',
    hoursPlaceholder: 'Add branch opening hours',
    phonePlaceholder: 'Add branch phone number',
    isPlaceholder: true,
  },
  {
    id: 'store-05',
    label: 'Store Name 05 (Editable Placeholder)',
    city: 'Add City Name',
    addressPlaceholder: 'Replace with confirmed shop number, plaza & road name',
    hoursPlaceholder: 'Add branch opening hours',
    phonePlaceholder: 'Add branch phone number',
    isPlaceholder: true,
  },
];
