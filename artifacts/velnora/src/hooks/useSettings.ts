import { useEffect, useState } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { SiteSettings } from "@/types";

const DEFAULT_SETTINGS: SiteSettings = {
  upiId: "velnora@upi",
  upiQrCodeUrl: "",
  paymentInstructions: "Scan the QR code or use the UPI ID to complete your payment. Enter the UTR number after payment.",
  whatsappNumber: "+91 9999999999",
  adminPhone: "",
  email: "support@velnora.com",
  heroTitle: "Elevate Your Style",
  heroSubtitle: "Discover curated luxury fashion crafted for the discerning few",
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
