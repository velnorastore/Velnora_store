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

export interface SiteSettings {
  upiId: string;
  upiQrCodeUrl: string;
  paymentInstructions: string;
  whatsappNumber: string;
  adminPhone: string;
  email: string;
  announcementText: string;
  announcementEnabled: boolean;
  heroTitle: string;
  heroSubtitle: string;
  heroTagline: string;
  heroImage: string;
  brandStory: string;
  footerText: string;
  contactAddress: string;
  banners: Banner[];
  featuredProductIds: string[];
}

export interface HomepageContent {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  heroCtaText: string;
  brandStory: string;
  testimonials: Testimonial[];
  banners: Banner[];
  featuredProductIds: string[];
}

export interface Testimonial {
  id: string;
  name: string;
  review: string;
  rating: number;
  location?: string;
}
