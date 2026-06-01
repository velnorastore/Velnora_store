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

const DEFAULT_SETTINGS: SiteSettings = {
  upiId: "velnora@upi",
  upiQrCodeUrl: "",
  paymentInstructions: "Scan the QR code or use the UPI ID to complete your payment. Enter the UTR number after payment.",
  whatsappNumber: "+91 9999999999",
  adminPhone: "",
  email: "support@velnora.com",
  announcementText: "Free shipping on all orders above ₹999 · Use code WELCOME10 for 10% off your first order",
  announcementEnabled: false,
  heroTitle: "Elevate Your Style",
  heroSubtitle: "Discover curated luxury fashion crafted for the discerning few",
  heroTagline: "New Collection 2024",
  heroImage: "",
  brandStory: "VELNORA was born from a passion for timeless elegance and modern sophistication. Each piece in our collection is thoughtfully curated to reflect the highest standards of luxury fashion.",
  footerText: "© 2024 VELNORA. All rights reserved.",
  contactAddress: "Mumbai, Maharashtra, India",
  banners: [],
  featuredProductIds: [],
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
