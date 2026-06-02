import { useEffect, useState } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { SiteSettings } from "@/types";

export const DEFAULT_BANNERS = [
  {
    id: "default-1",
    imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600&q=80",
    title: "Elevate Your Style",
    subtitle: "Discover curated luxury fashion crafted for the discerning few",
    tagline: "New Collection 2024",
    link: "/shop",
  },
  {
    id: "default-2",
    imageUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&q=80",
    title: "Timeless Elegance",
    subtitle: "Every piece tells a story of craftsmanship and grace",
    tagline: "Exclusively Curated",
    link: "/shop",
  },
  {
    id: "default-3",
    imageUrl: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1600&q=80",
    title: "Wear Your Story",
    subtitle: "Luxury fashion for those who dare to stand apart",
    tagline: "Limited Edition",
    link: "/shop",
  },
];

export const DEFAULT_TESTIMONIALS = [
  { id: "t1", name: "Priya M.", location: "Mumbai", review: "Absolutely stunning quality. The fabric feels incredibly luxurious and the cut is perfect.", rating: 5 },
  { id: "t2", name: "Aisha K.", location: "Delhi", review: "VELNORA has redefined my wardrobe. Every piece I've ordered has exceeded my expectations.", rating: 5 },
  { id: "t3", name: "Riya S.", location: "Bengaluru", review: "Exceptional attention to detail. This is what true luxury fashion feels like.", rating: 5 },
];

export const DEFAULT_SETTINGS: SiteSettings = {
  announcementText: "Free shipping on all orders above ₹999 · Use code WELCOME10 for 10% off",
  announcementEnabled: false,

  banners: [],

  showFeaturedProducts: true,
  showNewArrivals: true,
  showBestSellers: true,
  showBrandStory: true,
  showTestimonials: true,
  showNewsletter: true,

  featuredProductIds: [],

  heroTitle: "Elevate Your Style",
  heroSubtitle: "Discover curated luxury fashion crafted for the discerning few",
  heroTagline: "New Collection 2024",
  heroImage: "",
  heroCta: "Shop Now",

  sectionFeaturedTagline: "Curated for You",
  sectionFeaturedTitle: "Featured Pieces",
  sectionNewArrivalsTagline: "Just In",
  sectionNewArrivalsTitle: "New Arrivals",
  sectionBestSellersTagline: "Customer Favourites",
  sectionBestSellersTitle: "Best Sellers",
  sectionBrandTagline: "Our Story",
  sectionBrandTitle: "Crafted with Purpose, Worn with Pride",
  sectionBrandSubtitle: "Explore the collection and find pieces that speak to your soul.",
  sectionTestimonialsTagline: "Reviews",
  sectionTestimonialsTitle: "What Our Customers Say",
  sectionNewsletterTagline: "Stay Connected",
  sectionNewsletterTitle: "Join the VELNORA Circle",
  sectionNewsletterBody: "Be the first to know about new arrivals, exclusive offers, and style inspiration.",
  sectionCategoryTitle: "Shop by Category",

  trustItem2: "7-Day Easy Returns",
  trustItem3: "100% Authentic",
  trustItem4: "Secure Payments",

  productTrust1: "Free Delivery",
  productTrust2: "Easy Returns",
  productTrust3: "Secure Payment",
  productTrust4: "Authentic",

  testimonials: [],

  shippingFee: 99,
  freeShippingThreshold: 999,

  upiId: "velnora@upi",
  upiQrCodeUrl: "",
  paymentInstructions: "Scan the QR code or use the UPI ID to complete your payment. Enter the UTR number after payment.",

  whatsappNumber: "+91 9999999999",
  adminPhone: "",
  email: "support@velnora.com",
  contactAddress: "Mumbai, Maharashtra, India",

  socialInstagram: "",
  socialFacebook: "",
  socialTwitter: "",
  socialYoutube: "",
  socialPinterest: "",

  returnPolicy: "We accept returns within 7 days of delivery for unused items in original packaging. To initiate a return, contact our support team with your order ID.",
  shippingPolicy: "Orders are processed within 1-2 business days. Standard delivery takes 5-7 business days. Free shipping on orders above the threshold amount.",
  privacyPolicy: "We collect and use your personal information solely for processing orders and improving your experience. We never sell your data to third parties.",

  seoTitle: "VELNORA — Luxury Fashion",
  seoDescription: "Discover curated luxury fashion at VELNORA. Shop exclusive dresses, tops, and accessories crafted for the discerning few.",

  brandStory: "VELNORA was born from a passion for timeless elegance and modern sophistication. Each piece in our collection is thoughtfully curated to reflect the highest standards of luxury fashion.",
  footerText: "© 2024 VELNORA. All rights reserved.",
  footerTagline: "Luxury fashion for the discerning few. Curated with care, crafted with purpose.",
};

export function useSettings() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "settings", "global"), (d) => {
      if (d.exists()) {
        setSettings({ ...DEFAULT_SETTINGS, ...d.data() } as SiteSettings);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  return { settings, loading };
}

export async function saveSettings(data: Partial<SiteSettings>) {
  return setDoc(doc(db, "settings", "global"), data, { merge: true });
}
