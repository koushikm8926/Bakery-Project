// Product shape used across the storefront. Live data comes from the database
// (src/lib/catalog.ts); the PRODUCTS array below is only the seed data used by
// `npm run db:setup`.
export interface ProductSize {
  label: string;
  price: number;
}

export interface Category {
  id: string;
  name: string;
  image?: string;
  count?: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  image: string;
  galleryImages: string[];
  description: string;
  shortDescription: string;
  weightOptions?: string[];
  sizes?: ProductSize[];
  flavours?: string[];
  isEggless: boolean;
  eggOption?: boolean; // customer may choose Veg (eggless) or Non-Veg (with egg)
  isBestseller?: boolean;
  isNewArrival?: boolean;
  inStock: boolean;
  ingredients?: string[];
  highlights?: string[];
  storageInstructions?: string;
  deliveryInfo?: string;
}

// Whether the shopper picks Veg (eggless) or Non-Veg (with egg) for this item.
// Set per product in the admin portal; cakes default to yes.
export function hasEggChoice(product: Product): boolean {
  return product.eggOption ?? product.category === 'cakes';
}

// Anything baked with egg costs this much more than its listed (eggless) price.
export const EGG_SURCHARGE_PERCENT = 20;

export function withEggSurcharge(price: number, isEggless: boolean): number {
  return isEggless ? price : Math.round((price * (100 + EGG_SURCHARGE_PERCENT)) / 100);
}

// Price for one unit of a product in the chosen size, including the egg
// surcharge. The egg choice only counts where the product offers one.
export function unitPrice(product: Product, size?: string, isEggless: boolean = product.isEggless): number {
  const match = product.sizes?.find((s) => s.label === size);
  return withEggSurcharge(match ? match.price : product.price, hasEggChoice(product) ? isEggless : product.isEggless);
}

// The crossed-out "was" price, with the same surcharge as the price beside it.
export function wasPrice(product: Product): number | undefined {
  return product.originalPrice && withEggSurcharge(product.originalPrice, product.isEggless);
}

export const CATEGORIES = [
  { id: 'all', name: 'All Products', icon: 'LayoutGrid', count: 68 },
  { id: 'cakes', name: 'Cakes', icon: 'Cake', count: 24, image: '/images/products/hero-cake.jpg' },
  { id: 'pastries', name: 'Pastries', icon: 'Utensils', count: 14, image: '/images/products/chocolate-pastry.jpg' },
  { id: 'cookies', name: 'Cookies', icon: 'Cookie', count: 8, image: '/images/products/choc-chip-cookies.jpg' },
  { id: 'breads', name: 'Breads', icon: 'Wheat', count: 6, image: '/images/products/bread-sourdough.jpg' },
  { id: 'muffins', name: 'Muffins', icon: 'Coffee', count: 10, image: '/images/products/blueberry-muffin.jpg' },
  { id: 'bakery-items', name: 'Bakery Items', icon: 'Sparkles', count: 10, image: '/images/products/croissants.jpg' },
  { id: 'beverages', name: 'Beverages', icon: 'CupSoda', count: 6, image: '/images/products/coffee-beverage.jpg' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'sb-1',
    name: 'Chocolate Truffle Cake',
    slug: 'chocolate-truffle-cake',
    category: 'cakes',
    price: 699,
    originalPrice: 799,
    rating: 4.8,
    reviewsCount: 128,
    image: '/images/products/chocolate-truffle.jpg',
    galleryImages: [
      '/images/products/chocolate-truffle.jpg',
      '/images/products/chocolate-truffle-slice.jpg',
      '/images/products/chocolate-truffle-detail.jpg',
      '/images/products/hero-cake.jpg',
    ],
    shortDescription: 'Rich chocolate cake with smooth truffle cream and velvety ganache.',
    description: 'A rich and indulgent chocolate cake layered with smooth truffle cream, covered in velvety chocolate ganache, and finished with decadent chocolate rosettes and truffle balls. A true delight for chocolate lovers.',
    weightOptions: ['500g', '1kg', '2kg'],
    isEggless: true,
    isBestseller: true,
    inStock: true,
    ingredients: [
      'Belgian Dark Chocolate (54%)',
      'Dutch-processed Cocoa Powder',
      'Fresh Cream & Butter',
      'Organic Flour & Pure Vanilla Extract',
      'Brown Sugar'
    ],
    highlights: [
      'Rich & creamy truffle layers',
      'Moist and soft chocolate sponge',
      'Decadent chocolate ganache finish',
      '100% handcrafted daily with premium ingredients'
    ],
    storageInstructions: 'Keep refrigerated between 4°C - 8°C. For optimal taste, let the cake rest at room temperature for 15 minutes before serving.',
    deliveryInfo: 'Fresh delivery available in Sandton & nearby zones within 2-4 hours. Comes securely packed in our signature bakery box with wooden knife and candles.'
  },
  {
    id: 'sb-2',
    name: 'Strawberry Cream Cake',
    slug: 'strawberry-cream-cake',
    category: 'cakes',
    price: 799,
    originalPrice: 899,
    rating: 4.9,
    reviewsCount: 102,
    image: '/images/products/strawberry-cake.jpg',
    galleryImages: ['/images/products/strawberry-cake.jpg'],
    shortDescription: 'Classic vanilla sponge with fresh strawberry cream and glazed berries.',
    description: 'Light, airy vanilla chiffon layered with fresh strawberry compote and whipped chantilly cream, topped with ruby-red glazed berries.',
    weightOptions: ['500g', '1kg', '2kg'],
    isEggless: true,
    isBestseller: true,
    inStock: true,
    highlights: ['Fresh seasonal strawberries', 'Light chantilly whipped cream', 'Pure Madagascar vanilla'],
  },
  {
    id: 'sb-3',
    name: 'Black Forest Cake',
    slug: 'black-forest-cake',
    category: 'cakes',
    price: 849,
    originalPrice: 949,
    rating: 4.7,
    reviewsCount: 88,
    image: '/images/products/black-forest.jpg',
    galleryImages: ['/images/products/black-forest.jpg'],
    shortDescription: 'Decadent chocolate sponge soaked in cherry syrup with whipped cream.',
    description: 'Traditional German Black Forest gateau with sour cherries, whipped cream rosettes, and rich dark chocolate shavings.',
    weightOptions: ['500g', '1kg', '2kg'],
    isEggless: false,
    isBestseller: true,
    inStock: true,
    highlights: ['Kirsch-infused cherry layers', 'Dark chocolate curls', 'Fresh whipped cream'],
  },
  {
    id: 'sb-4',
    name: 'Blueberry Cheesecake',
    slug: 'blueberry-cheesecake',
    category: 'cakes',
    price: 949,
    originalPrice: 1049,
    rating: 4.9,
    reviewsCount: 114,
    image: '/images/products/blueberry-cheesecake.jpg',
    galleryImages: ['/images/products/blueberry-cheesecake.jpg'],
    shortDescription: 'Creamy New York style cheesecake topped with whole blueberry compote.',
    description: 'Silky smooth baked cheesecake sitting atop a buttery graham cracker crust, crowned with a homemade wild blueberry glaze.',
    weightOptions: ['500g', '1kg', '2kg'],
    isEggless: true,
    isBestseller: true,
    inStock: true,
    highlights: ['New York baked style', 'Slow-cooked wild blueberry compote', 'Buttery biscuit crust'],
  },
  {
    id: 'sb-5',
    name: 'Red Velvet Cake',
    slug: 'red-velvet-cake',
    category: 'cakes',
    price: 899,
    originalPrice: 999,
    rating: 4.8,
    reviewsCount: 96,
    image: '/images/products/red-velvet.jpg',
    galleryImages: ['/images/products/red-velvet.jpg'],
    shortDescription: 'Velvety crimson sponge paired with tangy vanilla cream cheese frosting.',
    description: 'A timeless classic: vibrant, ultra-moist cocoa sponge finished with generous swirls of silky Philadelphia cream cheese frosting.',
    weightOptions: ['500g', '1kg', '2kg'],
    isEggless: true,
    isNewArrival: true,
    inStock: true,
    highlights: ['Authentic cream cheese frosting', 'Velvety tender crumb', 'Handcrafted red sponge'],
  },
  {
    id: 'sb-6',
    name: 'Mango Cake',
    slug: 'mango-cake',
    category: 'cakes',
    price: 899,
    originalPrice: 999,
    rating: 4.9,
    reviewsCount: 76,
    image: '/images/products/mango-cake.jpg',
    galleryImages: ['/images/products/mango-cake.jpg'],
    shortDescription: 'Fresh Alphonso mango pulp layered with velvety custard and sponge.',
    description: 'Sumptuous tropical layers of fresh mango slices, mango mousse, and sponge cake crafted with real mango nectar.',
    weightOptions: ['500g', '1kg', '2kg'],
    isEggless: true,
    isBestseller: false,
    inStock: true,
  },
  {
    id: 'sb-7',
    name: 'Vanilla Celebration Cake',
    slug: 'vanilla-celebration-cake',
    category: 'cakes',
    price: 799,
    originalPrice: 899,
    rating: 4.8,
    reviewsCount: 65,
    image: '/images/products/vanilla-celebration.jpg',
    galleryImages: ['/images/products/vanilla-celebration.jpg'],
    shortDescription: 'Delicate vanilla sponge adorned with festive buttercream piping.',
    description: 'A timeless birthday and celebration cake made with bourbon vanilla and delicate white chocolate curls.',
    weightOptions: ['500g', '1kg', '2kg'],
    isEggless: true,
    inStock: true,
  },
  {
    id: 'sb-8',
    name: 'Chocolate Croissant',
    slug: 'chocolate-croissant',
    category: 'pastries',
    price: 149,
    originalPrice: 179,
    rating: 4.9,
    reviewsCount: 140,
    image: '/images/products/chocolate-croissant.jpg',
    galleryImages: ['/images/products/chocolate-croissant.jpg'],
    shortDescription: 'Flaky artisanal butter pastry filled with dark Belgian chocolate batons.',
    description: 'Hand-laminated French butter croissant baked to a golden crisp with melted dark chocolate inside and drizzled on top.',
    isEggless: false,
    isBestseller: true,
    inStock: true,
  },
  {
    id: 'sb-9',
    name: 'Choc Chip Cookies (6 pcs)',
    slug: 'choc-chip-cookies',
    category: 'cookies',
    price: 149,
    originalPrice: 189,
    rating: 4.9,
    reviewsCount: 210,
    image: '/images/products/choc-chip-cookies.jpg',
    galleryImages: ['/images/products/choc-chip-cookies.jpg'],
    shortDescription: 'Crispy golden edges with chewy, gooey chocolate chip centers.',
    description: 'Freshly baked batch of 6 cookies loaded with semi-sweet chocolate morsels and Maldon sea salt sprinkles.',
    isEggless: true,
    isBestseller: true,
    inStock: true,
  },
  {
    id: 'sb-10',
    name: 'Blueberry Muffin',
    slug: 'blueberry-muffin',
    category: 'muffins',
    price: 129,
    originalPrice: 159,
    rating: 4.8,
    reviewsCount: 95,
    image: '/images/products/blueberry-muffin.jpg',
    galleryImages: ['/images/products/blueberry-muffin.jpg'],
    shortDescription: 'Fluffy golden muffin bursting with plump, sweet blueberries.',
    description: 'Oven-fresh buttermilk muffin crowned with crunchy turbinado sugar crystal topping and juicy whole blueberries.',
    isEggless: false,
    isBestseller: true,
    inStock: true,
  },
  {
    id: 'sb-11',
    name: 'Chocolate Muffin',
    slug: 'chocolate-muffin',
    category: 'muffins',
    price: 129,
    originalPrice: 159,
    rating: 4.7,
    reviewsCount: 84,
    image: '/images/products/chocolate-muffin.jpg',
    galleryImages: ['/images/products/chocolate-muffin.jpg'],
    shortDescription: 'Double chocolate muffin studded with dark chocolate chunks.',
    description: 'Rich cocoa batter infused with buttermilk and overflowing with gooey chocolate chips in every bite.',
    isEggless: true,
    inStock: true,
  },
  {
    id: 'sb-12',
    name: 'Pistachio Danish',
    slug: 'pistachio-danish',
    category: 'pastries',
    price: 189,
    originalPrice: 219,
    rating: 4.8,
    reviewsCount: 62,
    image: '/images/products/pistachio-danish.jpg',
    galleryImages: ['/images/products/pistachio-danish.jpg'],
    shortDescription: 'Golden flaky Danish filled with roasted pistachio frangipane.',
    description: 'Buttery viennoiserie layered with smooth pistachio cream, roasted nuts, and a light honey glaze.',
    isEggless: false,
    isNewArrival: true,
    inStock: true,
  },
  {
    id: 'sb-13',
    name: 'Lemon Meringue Tart',
    slug: 'lemon-meringue-tart',
    category: 'pastries',
    price: 199,
    originalPrice: 229,
    rating: 4.9,
    reviewsCount: 77,
    image: '/images/products/lemon-meringue.jpg',
    galleryImages: ['/images/products/lemon-meringue.jpg'],
    shortDescription: 'Crisp sable tart shell with zesty lemon curd and toasted meringue peaks.',
    description: 'Vibrant tangy lemon curd balanced against sweet, pillowy Italian meringue torched to golden perfection.',
    isEggless: false,
    isNewArrival: true,
    inStock: true,
  },
  {
    id: 'sb-14',
    name: 'Mixed Berry Tart',
    slug: 'mixed-berry-tart',
    category: 'pastries',
    price: 219,
    originalPrice: 249,
    rating: 4.9,
    reviewsCount: 89,
    image: '/images/products/mixed-berry-tart.jpg',
    galleryImages: ['/images/products/mixed-berry-tart.jpg'],
    shortDescription: 'Fresh raspberries, blueberries, and blackberries over vanilla bean custard.',
    description: 'Handcrafted shortcrust pastry filled with silky creme patissiere and topped with fresh orchard berries.',
    isEggless: true,
    isNewArrival: true,
    inStock: true,
  },
  {
    id: 'sb-15',
    name: 'Cinnamon Roll',
    slug: 'cinnamon-roll',
    category: 'pastries',
    price: 149,
    originalPrice: 179,
    rating: 4.8,
    reviewsCount: 112,
    image: '/images/products/cinnamon-roll.jpg',
    galleryImages: ['/images/products/cinnamon-roll.jpg'],
    shortDescription: 'Fluffy brioche swirl packed with brown sugar cinnamon and cream cheese glaze.',
    description: 'Warm, gooey cinnamon roll glazed with melted vanilla cream cheese icing.',
    isEggless: true,
    isNewArrival: true,
    inStock: true,
  },
  {
    id: 'sb-16',
    name: 'Artisanal Sourdough Loaf',
    slug: 'artisanal-sourdough-loaf',
    category: 'breads',
    price: 199,
    originalPrice: 249,
    rating: 5.0,
    reviewsCount: 156,
    image: '/images/products/bread-sourdough.jpg',
    galleryImages: ['/images/products/bread-sourdough.jpg'],
    shortDescription: '36-hour slow fermented wild yeast sourdough with blistered crackling crust.',
    description: 'Baked fresh every morning in a hearth stone oven. Airy open crumb, gentle sour tang, and caramelized crust.',
    isEggless: true,
    isBestseller: true,
    inStock: true,
  },
  {
    id: 'sb-17',
    name: 'Gourmet Bakery Gift Box',
    slug: 'gourmet-bakery-gift-box',
    category: 'bakery-items',
    price: 899,
    originalPrice: 1099,
    rating: 4.9,
    reviewsCount: 94,
    image: '/images/products/bakery-gift-box.jpg',
    galleryImages: ['/images/products/bakery-gift-box.jpg'],
    shortDescription: 'Curated luxury hamper of cookies, mini pastries, macarons & artisanal treats.',
    description: 'A lavish gift box tied with a satin crimson ribbon. Features 6 choc-chip cookies, 4 french macarons, 2 mini croissants, and gourmet tea biscuits.',
    isEggless: true,
    isBestseller: true,
    inStock: true,
  },
  {
    id: 'sb-18',
    name: 'Caramel Macchiato / Cafe Latte',
    slug: 'caramel-macchiato-latte',
    category: 'beverages',
    price: 169,
    originalPrice: 199,
    rating: 4.8,
    reviewsCount: 78,
    image: '/images/products/coffee-beverage.jpg',
    galleryImages: ['/images/products/coffee-beverage.jpg'],
    shortDescription: 'Freshly pulled double espresso with silky steamed milk and caramel.',
    description: 'Crafted by our baristas using single-origin Arabica beans roasted locally.',
    isEggless: true,
    inStock: true,
  }
];

