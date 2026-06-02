export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  images: string[];
  sizes: string[];
  colors: string[];
  stockQuantity: number;
  category: string;
  createdAt: number;
  featured?: boolean;
  newArrival?: boolean;
  bestSeller?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export interface Order {
  id: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  items: CartItem[];
  subtotal?: number;
  shippingFee?: number;
  total: number;
  discountAmount?: number;
  promoCode?: string;
  paymentMethod: "cod" | "upi";
  utrNumber?: string;
  paymentStatus: "pending_payment" | "pending_verification" | "paid" | "failed";
  orderStatus:
    | "pending_payment"
    | "pending_verification"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";
  createdAt: number;
  updatedAt: number;
}

export interface PromoCode {
  id: string;
  code: string;
  description: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minOrderAmount?: number;
  usageLimit?: number;
  usageCount: number;
  active: boolean;
  createdAt: number;
}

export interface Banner {
  id: string;
  imageUrl: string;
  title: string;
  subtitle: string;
  tagline: string;
  link: string;
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  review: string;
  rating: number;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: number;
  approved: boolean;
}

export interface SiteSettings {
  // Announcement
  announcementText: string;
  announcementEnabled: boolean;

  // Hero banners
  banners: Banner[];

  // Homepage section toggles
  showFeaturedProducts: boolean;
  showNewArrivals: boolean;
  showBestSellers: boolean;
  showBrandStory: boolean;
  showTestimonials: boolean;
  showNewsletter: boolean;

  // Featured products picker
  featuredProductIds: string[];

  // Legacy single hero fields
  heroTitle: string;
  heroSubtitle: string;
  heroTagline: string;
  heroImage: string;
  heroCta: string;

  // Editable homepage section texts
  sectionFeaturedTagline: string;
  sectionFeaturedTitle: string;
  sectionNewArrivalsTagline: string;
  sectionNewArrivalsTitle: string;
  sectionBestSellersTagline: string;
  sectionBestSellersTitle: string;
  sectionBrandTagline: string;
  sectionBrandTitle: string;
  sectionBrandSubtitle: string;
  sectionTestimonialsTagline: string;
  sectionTestimonialsTitle: string;
  sectionNewsletterTagline: string;
  sectionNewsletterTitle: string;
  sectionNewsletterBody: string;
  sectionCategoryTitle: string;

  // Trust strip (homepage bar below hero)
  trustItem2: string;
  trustItem3: string;
  trustItem4: string;

  // Product page trust badges (under add-to-cart)
  productTrust1: string;
  productTrust2: string;
  productTrust3: string;
  productTrust4: string;

  // Curated testimonials (admin-managed, shown on homepage)
  testimonials: Testimonial[];

  // Shipping
  shippingFee: number;
  freeShippingThreshold: number;

  // Payment
  upiId: string;
  upiQrCodeUrl: string;
  paymentInstructions: string;

  // Contact
  whatsappNumber: string;
  adminPhone: string;
  email: string;
  contactAddress: string;

  // Social
  socialInstagram: string;
  socialFacebook: string;
  socialTwitter: string;
  socialYoutube: string;
  socialPinterest: string;

  // Policies
  returnPolicy: string;
  shippingPolicy: string;
  privacyPolicy: string;

  // SEO
  seoTitle: string;
  seoDescription: string;

  // Brand & Footer
  brandStory: string;
  footerText: string;
  footerTagline: string;
}
