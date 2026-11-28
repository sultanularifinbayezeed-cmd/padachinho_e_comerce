export interface Product {
  id: string;
  name: string;
  slug: string;
  category: "High Tops" | "Low Tops" | "Slip-ons" | "Canvas Sneakers" | "Urban Street";
  gender: "Unisex" | "Men" | "Women";
  price: number;
  originalPrice: number;
  discountPercent: number;
  rating: number;
  reviewCount: number;
  image: string;
  images: string[];
  colors: { name: string; hex: string; image?: string }[];
  sizes: string[];
  description: string;
  features: string[];
  inStock: boolean;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isFlashDeal?: boolean;
  sku: string;
  material: string;
  soleType: string;
}

export const PRODUCTS: Product[] = [
  {
    id: "PDC-88380",
    name: "pankaz",
    slug: "pankaz",
    category: "High Tops",
    gender: "Unisex",
    price: 150,
    originalPrice: 1990,
    discountPercent: 92,
    rating: 4.8,
    reviewCount: 0,
    image: "/uploads/product_1792212583260_4e43d5b45f1653a6.jpg",
    images: [
      "/uploads/product_1792212583260_4e43d5b45f1653a6.jpg",
      "/shosewhitehigh.png",
    ],
    colors: [
      {
        name: "Stealth Black",
        hex: "#111111",
        image: "/uploads/product_1792212583260_4e43d5b45f1653a6.jpg",
      },
    ],
    sizes: ["38", "39", "40", "41", "42", "43", "44"],
    description:
      "Premium canvas footwear handcrafted with breathable weave and vulcanized sole.",
    features: [
      "12oz heavy-duty canvas",
      "Memory foam insole",
      "Anti-skid vulcanized rubber",
    ],
    inStock: true,
    isFeatured: true,
    isNewArrival: true,
    isBestSeller: false,
    isFlashDeal: false,
    sku: "PDC-HI-8379",
    material: "100% Breathable Cotton Canvas",
    soleType: "Vulcanized Anti-Skid Rubber",
  },
  {
    id: "1",
    name: "Classic Canvas High Top",
    slug: "classic-canvas-high-top",
    category: "High Tops",
    gender: "Unisex",
    price: 1590,
    originalPrice: 1990,
    discountPercent: 20,
    rating: 4.9,
    reviewCount: 48,
    image: "/shosewhitehigh.png",
    images: [
      "/shosewhitehigh.png",
      "/shose4.png",
      "/meroonhigh.jpg",
      "/shoseblacklow.jpg",
    ],
    colors: [
      { name: "Pristine White", hex: "#FFFFFF", image: "/shosewhitehigh.png" },
      { name: "Stealth Black", hex: "#1A1A1A", image: "/shose4.png" },
      { name: "Vintage Maroon", hex: "#800020", image: "/meroonhigh.jpg" },
    ],
    sizes: ["38", "39", "40", "41", "42", "43", "44"],
    description:
      "The flagship Padachinho Classic Canvas High Top blends timeless street silhouette with modern day-long comfort. Built with 12oz premium breathable cotton canvas, reinforced heel stitching, and a signature vulcanized rubber outsole engineered for grip on city pavements.",
    features: [
      "12oz heavy-duty premium breathable cotton canvas",
      "Ergonomic dual-density cushioned memory foam insole",
      "Non-slip vulcanized rubber waffle outsole",
      "Nickel-free brass metal eyelets with durable wax-coated laces",
      "Reinforced heel cap for superior ankle support and stability",
    ],
    inStock: true,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    isFlashDeal: true,
    sku: "PDC-HT-001",
    material: "100% Breathable Cotton Canvas",
    soleType: "Vulcanized Anti-Skid Rubber",
  },
  {
    id: "2",
    name: "Air Style Low Top - Pitch Black",
    slug: "air-style-low-top-pitch-black",
    category: "Low Tops",
    gender: "Unisex",
    price: 1590,
    originalPrice: 1850,
    discountPercent: 14,
    rating: 4.8,
    reviewCount: 36,
    image: "/fullblacklow.jpg",
    images: [
      "/fullblacklow.jpg",
      "/shoseblacklow.jpg",
      "/shosewhitehigh.png",
    ],
    colors: [
      { name: "Pitch Black", hex: "#111111", image: "/fullblacklow.jpg" },
      { name: "Black & White", hex: "#222222", image: "/shoseblacklow.jpg" },
    ],
    sizes: ["38", "39", "40", "41", "42", "43"],
    description:
      "Minimalist, versatile, and effortlessly sleek. The Air Style Low Top in Pitch Black is your go-to shoe for casual university days, office Fridays, and evening hangouts across Dhaka. Low-cut collar allows natural ankle mobility with zero pinch.",
    features: [
      "Streamlined low-profile silhouette with clean stitching",
      "Soft padded collar to prevent heel abrasion",
      "Shock-absorbing EVA midsole cushion",
      "Monochrome black vulcanized sole for an understated edge",
      "Lightweight construction (under 380g per shoe)",
    ],
    inStock: true,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    isFlashDeal: false,
    sku: "PDC-LT-002",
    material: "Treated Canvas & Microfiber Accents",
    soleType: "Full Black Rubber Outsole",
  },
  {
    id: "3",
    name: "Urban Street Low Canvas",
    slug: "urban-street-low-canvas",
    category: "Low Tops",
    gender: "Unisex",
    price: 1490,
    originalPrice: 1750,
    discountPercent: 15,
    rating: 4.7,
    reviewCount: 52,
    image: "/shoseblacklow.jpg",
    images: [
      "/shoseblacklow.jpg",
      "/fullblacklow.jpg",
      "/shose4.png",
    ],
    colors: [
      { name: "Classic Tux Black", hex: "#232323", image: "/shoseblacklow.jpg" },
      { name: "Pure White", hex: "#F5F5F5", image: "/shosewhitehigh.png" },
    ],
    sizes: ["37", "38", "39", "40", "41", "42", "43", "44"],
    description:
      "The quintessential everyday sneaker. Featuring a bold contrasting white vulcanized foxing with black canvas upper. Durable enough for daily rickshaw hops and university commutes, stylish enough for casual weekend vibes.",
    features: [
      "Signature contrasting foxing stripe",
      "Heavy duty canvas upper with double-needle stitch lines",
      "Removable washable ortholite-grade insole",
      "High abrasion rubber toe cap",
      "Breathable canvas lining prevents odor in humid weather",
    ],
    inStock: true,
    isFeatured: true,
    isBestSeller: false,
    isNewArrival: true,
    isFlashDeal: true,
    sku: "PDC-LT-003",
    material: "Reinforced 10oz Canvas",
    soleType: "Flexible Vulcanized Gum Rubber",
  },
  {
    id: "4",
    name: "Midnight Stealth High Top",
    slug: "midnight-stealth-high-top",
    category: "High Tops",
    gender: "Men",
    price: 1690,
    originalPrice: 2100,
    discountPercent: 20,
    rating: 4.9,
    reviewCount: 29,
    image: "/shose4.png",
    images: [
      "/shose4.png",
      "/fullblacklow.jpg",
      "/meroonhigh.jpg",
    ],
    colors: [
      { name: "Triple Black", hex: "#0A0A0A", image: "/shose4.png" },
      { name: "Crimson Maroon", hex: "#631023", image: "/meroonhigh.jpg" },
    ],
    sizes: ["39", "40", "41", "42", "43", "44"],
    description:
      "Dressed in total darkness, the Midnight Stealth High Top is designed for bold urban style. Built with high-top ankle padding and durable canvas weave, it delivers unmatched presence and durability for Dhaka city streets.",
    features: [
      "All-black tactical look with tonal eyelets and laces",
      "Padded ankle collar for snug support",
      "Durable non-marking grooved rubber sole",
      "Reinforced toe bumper for extra protection",
      "Moisture-wicking mesh inner lining",
    ],
    inStock: true,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: true,
    isFlashDeal: false,
    sku: "PDC-HT-004",
    material: "Double-Weave High-Density Canvas",
    soleType: "Reinforced Anti-Slip Carbon Rubber",
  },
  {
    id: "5",
    name: "Heritage Maroon Canvas High",
    slug: "heritage-maroon-canvas-high",
    category: "High Tops",
    gender: "Unisex",
    price: 1590,
    originalPrice: 1950,
    discountPercent: 18,
    rating: 4.8,
    reviewCount: 41,
    image: "/meroonhigh.jpg",
    images: [
      "/meroonhigh.jpg",
      "/shosewhitehigh.png",
      "/shose4.png",
    ],
    colors: [
      { name: "Burgundy Maroon", hex: "#721c24", image: "/meroonhigh.jpg" },
      { name: "Chalk White", hex: "#ECECEC", image: "/shosewhitehigh.png" },
    ],
    sizes: ["38", "39", "40", "41", "42", "43"],
    description:
      "A rich jewel tone for those who like to stand out. The Heritage Maroon High Top matches perfectly with denim, chinos, and casual streetwear. Treated canvas keeps the deep burgundy hue vibrant through regular wear.",
    features: [
      "Rich deep maroon canvas with fade-resistant dye",
      "Contrasting off-white vulcanized sole & toe cap",
      "High-rebound latex insole for all-day comfort",
      "Metal grommets with breathable side vent holes",
      "Classic heritage silhouette",
    ],
    inStock: true,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    isFlashDeal: true,
    sku: "PDC-HT-005",
    material: "Vibrant Dyed 12oz Canvas",
    soleType: "Vulcanized White Rubber",
  },
  {
    id: "6",
    name: "Daily Comfort Canvas Slip-On",
    slug: "daily-comfort-canvas-slip-on",
    category: "Slip-ons",
    gender: "Unisex",
    price: 1390,
    originalPrice: 1650,
    discountPercent: 16,
    rating: 4.6,
    reviewCount: 23,
    image: "/shoseblacklow.jpg",
    images: [
      "/shoseblacklow.jpg",
      "/fullblacklow.jpg",
    ],
    colors: [
      { name: "Onyx Black", hex: "#1A1A1A" },
      { name: "Pure White", hex: "#FFFFFF" },
    ],
    sizes: ["38", "39", "40", "41", "42", "43", "44"],
    description:
      "Effortless slip-on design for people on the move. Elastic side gores make sliding in and out instantaneous without dealing with laces, while the cushioned insole ensures soft landing with every stride.",
    features: [
      "Dual elastic side gores for easy on/off wear",
      "Ultra-cushioned footbed with arch support",
      "Flexible rubber outsole engineered for natural foot flexion",
      "Low profile clean aesthetic",
      "Padded collar for comfort around ankle",
    ],
    inStock: true,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: false,
    isFlashDeal: false,
    sku: "PDC-SO-006",
    material: "Stretch-Treated Cotton Canvas",
    soleType: "Flexible Lightweight Rubber",
  },
  {
    id: "7",
    name: "Urban Cruiser High Canvas",
    slug: "urban-cruiser-high-canvas",
    category: "High Tops",
    gender: "Men",
    price: 1650,
    originalPrice: 2000,
    discountPercent: 18,
    rating: 4.9,
    reviewCount: 31,
    image: "/shosewhitehigh.png",
    images: [
      "/shosewhitehigh.png",
      "/shose4.png",
    ],
    colors: [
      { name: "Arctic White", hex: "#F8F9FA", image: "/shosewhitehigh.png" },
      { name: "Dark Shadow", hex: "#2B2D42", image: "/shose4.png" },
    ],
    sizes: ["39", "40", "41", "42", "43", "44"],
    description:
      "Built for daily city commuting. Premium high-top ankle stability, dual-stitch panels, and an all-weather vulcanized rubber rim make the Urban Cruiser a reliable companion in any weather.",
    features: [
      "Water-repellent treated canvas upper",
      "Heavy duty metal D-ring upper eyelets",
      "Thickened sole for superior shock dampening",
      "Reinforced heel counter",
      "High density foam insole",
    ],
    inStock: true,
    isFeatured: true,
    isBestSeller: true,
    isNewArrival: false,
    isFlashDeal: false,
    sku: "PDC-HT-007",
    material: "Treated Canvas with Water-Resistant Finish",
    soleType: "Vulcanized City-Grip Sole",
  },
  {
    id: "8",
    name: "Metro Low Profile Sneaker",
    slug: "metro-low-profile-sneaker",
    category: "Low Tops",
    gender: "Unisex",
    price: 1450,
    originalPrice: 1750,
    discountPercent: 17,
    rating: 4.7,
    reviewCount: 27,
    image: "/fullblacklow.jpg",
    images: [
      "/fullblacklow.jpg",
      "/meroonhigh.jpg",
    ],
    colors: [
      { name: "Matte Black", hex: "#1C1C1E", image: "/fullblacklow.jpg" },
      { name: "Crimson Red", hex: "#7A1C2B", image: "/meroonhigh.jpg" },
    ],
    sizes: ["37", "38", "39", "40", "41", "42"],
    description:
      "A sleek silhouette tailored for warm Bangladeshi afternoons. Lightweight breathable build, minimal branding, and soft lining make this low top sneaker a wardrobe staple for university and leisure.",
    features: [
      "Ultra-breathable weave for maximum air circulation",
      "Smooth microfiber heel lining",
      "Low drag flexible rubber sole",
      "Reinforced eyelet facings",
      "Removable odor-fighting insole",
    ],
    inStock: true,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: true,
    isFlashDeal: true,
    sku: "PDC-LT-008",
    material: "Lightweight Breathable Canvas",
    soleType: "Direct Injection Rubber",
  },
];

export function getAllProducts(): Product[] {
  return PRODUCTS;
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getFeaturedProducts(): Product[] {
  return PRODUCTS.filter((p) => p.isFeatured);
}

export function getNewArrivals(): Product[] {
  return PRODUCTS.filter((p) => p.isNewArrival);
}

export function getBestSellers(): Product[] {
  return PRODUCTS.filter((p) => p.isBestSeller);
}

export function getFlashDeals(): Product[] {
  return PRODUCTS.filter((p) => p.isFlashDeal);
}

export function getRelatedProducts(currentId: string, category?: string): Product[] {
  return PRODUCTS.filter((p) => p.id !== currentId && (!category || p.category === category)).slice(0, 4);
}
