// js/products.js
const STORE_CATEGORIES = [
  { name: "Fashion", image: "https://placehold.co/320x240/f3f4f6/111827?text=Fashion" },
  { name: "Electronics", image: "https://placehold.co/320x240/f3f4f6/111827?text=Electronics" },
  { name: "Beauty", image: "https://placehold.co/320x240/f3f4f6/111827?text=Beauty" },
  { name: "Fitness", image: "https://placehold.co/320x240/f3f4f6/111827?text=Fitness" },
  { name: "Home Decor", image: "https://placehold.co/320x240/f3f4f6/111827?text=Home+Decor" },
  { name: "Accessories", image: "https://placehold.co/320x240/f3f4f6/111827?text=Accessories" }
];

const DEFAULT_PRODUCTS = [
  {
    id: "p1",
    title: "Everyday Fleece Hoodie",
    category: "Fashion",
    price: 1299,
    originalPrice: 1899,
    rating: 4.8,
    reviews: 128,
    badge: "New",
    description: "Heavyweight brushed cotton-blend fleece hoodie with relaxed drop shoulders and ribbed cuffs for all-day comfort.",
    image: "https://placehold.co/500x500/f3f4f6/111827?text=Fleece+Hoodie"
  },
  {
    id: "p2",
    title: "Aero Cushion Sneakers",
    category: "Fitness",
    price: 2199,
    originalPrice: 2999,
    rating: 4.7,
    reviews: 86,
    badge: "Sale",
    description: "Breathable knit upper paired with a shock-absorbing EVA midsole designed for daily walks, gym sessions, and casual wear.",
    image: "https://placehold.co/500x500/f3f4f6/111827?text=Aero+Sneakers"
  },
  {
    id: "p3",
    title: "Studio Wireless Headphones",
    category: "Electronics",
    price: 1599,
    originalPrice: 2199,
    rating: 4.9,
    reviews: 214,
    badge: "New",
    description: "Over-ear wireless headphones featuring 40mm dynamic drivers, 35-hour battery backup, and soft memory-foam ear cushions.",
    image: "https://placehold.co/500x500/f3f4f6/111827?text=Headphones"
  },
  {
    id: "p4",
    title: "Pulse Smart Watch",
    category: "Electronics",
    price: 1999,
    originalPrice: 2699,
    rating: 4.6,
    reviews: 94,
    badge: "Sale",
    description: "1.85-inch HD display smartwatch with heart-rate tracking, 100+ sports modes, Bluetooth calling, and IP68 water resistance.",
    image: "https://placehold.co/500x500/f3f4f6/111827?text=Smart+Watch"
  },
  {
    id: "p5",
    title: "Hydrating Glow Serum",
    category: "Beauty",
    price: 699,
    originalPrice: 999,
    rating: 4.8,
    reviews: 163,
    badge: "New",
    description: "Lightweight daily serum formulated with hyaluronic acid and niacinamide to lock in moisture and brighten dull skin.",
    image: "https://placehold.co/500x500/f3f4f6/111827?text=Glow+Serum"
  },
  {
    id: "p6",
    title: "Minimalist Ceramic Lamp",
    category: "Home Decor",
    price: 1499,
    originalPrice: 1999,
    rating: 4.7,
    reviews: 57,
    badge: "Sale",
    description: "Matte-finish handcrafted ceramic base with a warm linen shade that brings soft ambient lighting to bedside tables and desks.",
    image: "https://placehold.co/500x500/f3f4f6/111827?text=Ceramic+Lamp"
  },
  {
    id: "p7",
    title: "Classic Polarized Shades",
    category: "Accessories",
    price: 899,
    originalPrice: 1299,
    rating: 4.5,
    reviews: 72,
    badge: "Sale",
    description: "UV400 polarized lenses in a lightweight acetate frame built to cut road glare while keeping a timeless everyday silhouette.",
    image: "https://placehold.co/500x500/f3f4f6/111827?text=Sunglasses"
  },
  {
    id: "p8",
    title: "Insulated Steel Flask",
    category: "Fitness",
    price: 649,
    originalPrice: 899,
    rating: 4.9,
    reviews: 140,
    badge: "New",
    description: "Double-wall vacuum-insulated 750ml stainless steel bottle that keeps drinks icy cold for 24 hours or piping hot for 12.",
    image: "https://placehold.co/500x500/f3f4f6/111827?text=Steel+Flask"
  }
];