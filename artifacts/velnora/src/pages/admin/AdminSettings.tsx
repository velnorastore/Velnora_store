import { useState, useEffect, useRef } from "react";
import type { ElementType } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Package, ShoppingCart, Settings, LogOut,
  Upload, Check, Bell, Tag, Plus, Trash2, Pencil, X,
  Image as ImageIcon, ToggleLeft, ToggleRight,
  Truck, Globe, FileText, Search, Instagram, Facebook,
  Twitter, Youtube, ChevronDown, ChevronRight as ChevronRightIcon,
  Shield, RotateCcw, MessageSquare, Star,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings, saveSettings } from "@/hooks/useSettings";
import { useProducts } from "@/hooks/useProducts";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase";
import type { SiteSettings, Banner, Testimonial } from "@/types";

const SIDEBAR = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/promo-codes", label: "Promo Codes", icon: Tag },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

const EMPTY_BANNER: Omit<Banner, "id"> = {
  imageUrl: "", title: "", subtitle: "", tagline: "", link: "/shop",
};

interface SocialItem { key: keyof SiteSettings; label: string; icon: ElementType; placeholder: string }

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button type="button" onClick={onToggle}
      className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${on ? "text-green-700" : "text-stone-400"}`}>
      {on ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
      {on ? "On" : "Off"}
    </button>
  );
}

function SectionCard({ title, description, children, defaultOpen = true }: {
  title: string; description?: string; children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="bg-white shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-6 text-left hover:bg-stone-50 transition-colors"
      >
        <div>
          <h2 className="text-sm font-medium text-stone-900">{title}</h2>
          {description && <p className="text-xs text-stone-500 mt-0.5">{description}</p>}
        </div>
        {open ? <ChevronDown size={16} className="text-stone-400 shrink-0" /> : <ChevronRightIcon size={16} className="text-stone-400 shrink-0" />}
      </button>
      {open && <div className="px-6 pb-6 pt-0 border-t border-stone-50">{children}</div>}
    </section>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">{label}</label>
      {children}
      {hint && <p className="text-xs text-stone-400 mt-1">{hint}</p>}
    </div>
  );
}

export default function AdminSettings() {
  const { logout } = useAuth();
  const [, setLocation] = useLocation();
  const { settings, loading } = useSettings();
  const { products } = useProducts();

  const [form, setForm] = useState<Partial<SiteSettings>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);
  const qrRef = useRef<HTMLInputElement>(null);

  const [bannerForm, setBannerForm] = useState<Omit<Banner, "id">>(EMPTY_BANNER);
  const [editBannerId, setEditBannerId] = useState<string | null>(null);
  const [showBannerModal, setShowBannerModal] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const bannerImgRef = useRef<HTMLInputElement>(null);

  const [productSearch, setProductSearch] = useState("");

  // Testimonials CRUD
  const EMPTY_TESTIMONIAL: Omit<Testimonial, "id"> = { name: "", location: "", review: "", rating: 5 };
  const [testimonialForm, setTestimonialForm] = useState<Omit<Testimonial, "id">>(EMPTY_TESTIMONIAL);
  const [editTestimonialId, setEditTestimonialId] = useState<string | null>(null);
  const [showTestimonialModal, setShowTestimonialModal] = useState(false);

  const openAddTestimonial = () => { setEditTestimonialId(null); setTestimonialForm(EMPTY_TESTIMONIAL); setShowTestimonialModal(true); };
  const openEditTestimonial = (t: Testimonial) => {
    setEditTestimonialId(t.id);
    setTestimonialForm({ name: t.name, location: t.location, review: t.review, rating: t.rating });
    setShowTestimonialModal(true);
  };
  const handleSaveTestimonial = () => {
    if (!testimonialForm.name.trim() || !testimonialForm.review.trim()) return;
    const testimonials: Testimonial[] = [...((form.testimonials as Testimonial[]) || [])];
    if (editTestimonialId) {
      const idx = testimonials.findIndex((t) => t.id === editTestimonialId);
      if (idx !== -1) testimonials[idx] = { id: editTestimonialId, ...testimonialForm };
    } else {
      testimonials.push({ id: `t-${Date.now()}`, ...testimonialForm });
    }
    update("testimonials", testimonials);
    setShowTestimonialModal(false);
  };
  const handleDeleteTestimonial = (id: string) =>
    update("testimonials", ((form.testimonials as Testimonial[]) || []).filter((t) => t.id !== id));

  useEffect(() => { if (!loading) setForm(settings); }, [loading, settings]);

  const update = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const updateBanner = (k: keyof Omit<Banner, "id">, v: string) =>
    setBannerForm((f) => ({ ...f, [k]: v }));

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploadingQr(true);
    try {
      const r = ref(storage, `settings/upi-qr-${Date.now()}`);
      await uploadBytes(r, file);
      update("upiQrCodeUrl", await getDownloadURL(r));
    } catch { alert("Upload failed. Check Firebase Storage permissions."); }
    finally { setUploadingQr(false); }
  };

  const handleBannerImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    setUploadingBanner(true);
    try {
      const r = ref(storage, `banners/banner-${Date.now()}`);
      await uploadBytes(r, file);
      updateBanner("imageUrl", await getDownloadURL(r));
    } catch { alert("Upload failed. Check Firebase Storage permissions."); }
    finally { setUploadingBanner(false); }
  };

  const openAddBanner = () => { setEditBannerId(null); setBannerForm(EMPTY_BANNER); setShowBannerModal(true); };
  const openEditBanner = (b: Banner) => {
    setEditBannerId(b.id);
    setBannerForm({ imageUrl: b.imageUrl, title: b.title, subtitle: b.subtitle, tagline: b.tagline, link: b.link });
    setShowBannerModal(true);
  };
  const handleSaveBanner = () => {
    if (!bannerForm.title.trim()) return;
    const banners: Banner[] = [...((form.banners as Banner[]) || [])];
    if (editBannerId) {
      const idx = banners.findIndex((b) => b.id === editBannerId);
      if (idx !== -1) banners[idx] = { id: editBannerId, ...bannerForm };
    } else {
      banners.push({ id: `banner-${Date.now()}`, ...bannerForm });
    }
    update("banners", banners);
    setShowBannerModal(false);
  };
  const handleDeleteBanner = (id: string) =>
    update("banners", ((form.banners as Banner[]) || []).filter((b) => b.id !== id));

  const featuredIds: string[] = (form.featuredProductIds as string[]) || [];
  const toggleFeatured = (id: string) =>
    update("featuredProductIds", featuredIds.includes(id) ? featuredIds.filter((x) => x !== id) : [...featuredIds, id]);
  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.category.toLowerCase().includes(productSearch.toLowerCase())
  );

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveSettings(form as SiteSettings);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      console.error(err);
      alert("Save failed. Check your Firebase connection.");
    } finally { setSaving(false); }
  };

  const banners = (form.banners as Banner[]) || [];

  const SOCIAL_ITEMS: SocialItem[] = [
    { key: "socialInstagram", label: "Instagram", icon: Instagram, placeholder: "https://instagram.com/yourstore" },
    { key: "socialFacebook", label: "Facebook", icon: Facebook, placeholder: "https://facebook.com/yourstore" },
    { key: "socialTwitter", label: "Twitter / X", icon: Twitter, placeholder: "https://twitter.com/yourstore" },
    { key: "socialYoutube", label: "YouTube", icon: Youtube, placeholder: "https://youtube.com/@yourstore" },
  ];

  const inputCls = "w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors";
  const textareaCls = `${inputCls} resize-none`;

  return (
    <div className="flex min-h-screen bg-stone-50">
      {/* Sidebar */}
      <aside className="w-56 bg-stone-900 text-white flex flex-col shrink-0">
        <div className="p-6 border-b border-stone-700">
          <span className="text-lg font-light tracking-[0.3em]">VELNORA</span>
          <p className="text-xs text-stone-400 mt-0.5">Admin Panel</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {SIDEBAR.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}>
              <div className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm cursor-pointer transition-colors ${href === "/admin/settings" ? "bg-stone-700 text-white" : "text-stone-300 hover:bg-stone-800 hover:text-white"}`}>
                <Icon size={16} />{label}
              </div>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-stone-700">
          <button onClick={() => { logout(); setLocation("/"); }} className="flex items-center gap-3 px-3 py-2.5 w-full text-stone-400 hover:text-white text-sm">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        {/* Sticky save bar */}
        <div className="sticky top-0 z-20 bg-white border-b border-stone-100 px-8 py-4 flex items-center justify-between shadow-sm">
          <div>
            <h1 className="text-lg font-light text-stone-900">Store Settings</h1>
            <p className="text-xs text-stone-400 mt-0.5">All changes apply site-wide after saving</p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-stone-900 text-white px-7 py-2.5 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors disabled:opacity-50 min-w-[160px] justify-center"
            data-testid="button-save-settings"
          >
            {saved ? <><Check size={14} /> Saved!</> : saving ? "Saving..." : "Save Changes"}
          </button>
        </div>

        {loading ? (
          <div className="text-center py-24 text-stone-400">Loading settings...</div>
        ) : (
          <div className="p-8 max-w-3xl space-y-5">

            {/* ── 1. Announcement Bar ── */}
            <SectionCard title="Announcement Bar" description="Slim dark bar above the navigation.">
              <div className="pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-stone-700">Show announcement bar</span>
                  <Toggle on={!!form.announcementEnabled} onToggle={() => update("announcementEnabled", !form.announcementEnabled)} />
                </div>
                <Field label="Announcement Text">
                  <input value={form.announcementText || ""} onChange={(e) => update("announcementText", e.target.value)}
                    placeholder="e.g. Free shipping on all orders above ₹999 · Use code WELCOME10" className={inputCls} />
                </Field>
                {form.announcementEnabled && form.announcementText && (
                  <div className="bg-stone-900 text-white text-center py-2 text-[11px] tracking-widest px-4">
                    Preview: {form.announcementText}
                  </div>
                )}
              </div>
            </SectionCard>

            {/* ── 2. Hero Banners ── */}
            <SectionCard title="Homepage Hero Banners" description="Slideshow on the homepage. Edit each slide's image, title, subtitle, and tagline.">
              <div className="pt-4">
                <div className="flex gap-2 mb-4">
                  <button onClick={openAddBanner}
                    className="flex items-center gap-1.5 bg-stone-900 text-white px-4 py-2 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors">
                    <Plus size={13} /> Add Slide
                  </button>
                  <p className="text-xs text-stone-400 self-center">Click a slide to edit its image and text</p>
                </div>

                {banners.length === 0 ? (
                  <div className="border-2 border-dashed border-stone-100 p-8 text-center">
                    <ImageIcon size={28} className="mx-auto text-stone-200 mb-2" />
                    <p className="text-sm text-stone-400 mb-1">No custom slides yet — default slides are shown.</p>
                    <button onClick={openAddBanner} className="text-xs uppercase tracking-widests underline text-stone-500 hover:text-stone-900 mt-2">Add First Slide</button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {banners.map((b, idx) => (
                      <div key={b.id} className="flex items-center gap-3 border border-stone-100 p-3 hover:border-stone-300 group transition-colors">
                        <GripVertical size={14} className="text-stone-300 shrink-0" />
                        <div className="w-16 h-12 shrink-0 overflow-hidden bg-stone-100">
                          {b.imageUrl
                            ? <img src={b.imageUrl} alt={b.title} className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center"><ImageIcon size={16} className="text-stone-300" /></div>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-stone-900 truncate">{b.title || "Untitled"}</p>
                          {b.tagline && <p className="text-[10px] text-stone-400 font-mono uppercase">{b.tagline}</p>}
                          <p className="text-xs text-stone-400 truncate">{b.subtitle}</p>
                        </div>
                        <span className="text-xs text-stone-300 shrink-0">#{idx + 1}</span>
                        <div className="flex gap-1 shrink-0">
                          <button onClick={() => openEditBanner(b)} title="Edit" className="p-1.5 text-stone-400 hover:text-stone-900 transition-colors"><Pencil size={13} /></button>
                          <button onClick={() => handleDeleteBanner(b.id)} title="Delete" className="p-1.5 text-stone-400 hover:text-red-600 transition-colors"><Trash2 size={13} /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-xs text-stone-400 mt-3">Remember to click <strong>Save Changes</strong> to publish to the storefront.</p>
              </div>
            </SectionCard>

            {/* ── 3. Edit Homepage Texts ── */}
            <SectionCard title="Edit Homepage Texts" description="Edit section headings, taglines, and body copy shown across the storefront homepage.">
              <div className="pt-4 space-y-6">
                {/* Hero text */}
                <div>
                  <p className="text-[10px] tracking-widests uppercase text-stone-400 mb-3 font-medium">Hero Banner — Default Slide Texts</p>
                  <p className="text-xs text-stone-400 mb-4 bg-stone-50 px-3 py-2">
                    These control the text on the hero when no custom slides are added. To set text per-slide, use the <strong>Add Slide</strong> button above.
                  </p>
                  <div className="space-y-3">
                    <Field label="Tagline" hint='Small uppercase text above the title — e.g. "New Collection 2024"'>
                      <input value={form.heroTagline || ""} onChange={(e) => update("heroTagline", e.target.value)} placeholder="New Collection 2024" className={inputCls} />
                    </Field>
                    <Field label="Title" hint="Large headline — e.g. Elevate Your Style">
                      <input value={form.heroTitle || ""} onChange={(e) => update("heroTitle", e.target.value)} placeholder="Elevate Your Style" className={inputCls} />
                    </Field>
                    <Field label="Subtitle" hint="Smaller line below the title">
                      <input value={form.heroSubtitle || ""} onChange={(e) => update("heroSubtitle", e.target.value)} placeholder="Discover curated luxury fashion crafted for the discerning few" className={inputCls} />
                    </Field>
                    <Field label="Button Text" hint='Text on the CTA button — e.g. "Shop Now"'>
                      <input value={form.heroCta || ""} onChange={(e) => update("heroCta", e.target.value)} placeholder="Shop Now" className={inputCls} />
                    </Field>
                  </div>
                </div>

                <div className="border-t border-stone-50 pt-4">
                  <p className="text-[10px] tracking-widests uppercase text-stone-400 mb-3 font-medium">Featured Products Section</p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <Field label="Tagline (small text above)">
                      <input value={form.sectionFeaturedTagline || ""} onChange={(e) => update("sectionFeaturedTagline", e.target.value)} placeholder="Curated for You" className={inputCls} />
                    </Field>
                    <Field label="Section Heading">
                      <input value={form.sectionFeaturedTitle || ""} onChange={(e) => update("sectionFeaturedTitle", e.target.value)} placeholder="Featured Pieces" className={inputCls} />
                    </Field>
                  </div>
                </div>

                <div className="border-t border-stone-50 pt-4">
                  <p className="text-[10px] tracking-widests uppercase text-stone-400 mb-3 font-medium">New Arrivals Section</p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <Field label="Tagline">
                      <input value={form.sectionNewArrivalsTagline || ""} onChange={(e) => update("sectionNewArrivalsTagline", e.target.value)} placeholder="Just In" className={inputCls} />
                    </Field>
                    <Field label="Heading">
                      <input value={form.sectionNewArrivalsTitle || ""} onChange={(e) => update("sectionNewArrivalsTitle", e.target.value)} placeholder="New Arrivals" className={inputCls} />
                    </Field>
                  </div>
                </div>

                <div className="border-t border-stone-50 pt-4">
                  <p className="text-[10px] tracking-widests uppercase text-stone-400 mb-3 font-medium">Best Sellers Section</p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <Field label="Tagline">
                      <input value={form.sectionBestSellersTagline || ""} onChange={(e) => update("sectionBestSellersTagline", e.target.value)} placeholder="Customer Favourites" className={inputCls} />
                    </Field>
                    <Field label="Heading">
                      <input value={form.sectionBestSellersTitle || ""} onChange={(e) => update("sectionBestSellersTitle", e.target.value)} placeholder="Best Sellers" className={inputCls} />
                    </Field>
                  </div>
                </div>

                <div className="border-t border-stone-50 pt-4">
                  <p className="text-[10px] tracking-widests uppercase text-stone-400 mb-3 font-medium">Brand Story Section</p>
                  <div className="grid sm:grid-cols-2 gap-3 mb-3">
                    <Field label="Tagline">
                      <input value={form.sectionBrandTagline || ""} onChange={(e) => update("sectionBrandTagline", e.target.value)} placeholder="Our Story" className={inputCls} />
                    </Field>
                    <Field label="Heading">
                      <input value={form.sectionBrandTitle || ""} onChange={(e) => update("sectionBrandTitle", e.target.value)} placeholder="Crafted with Purpose" className={inputCls} />
                    </Field>
                  </div>
                  <Field label="Sub-heading">
                    <input value={form.sectionBrandSubtitle || ""} onChange={(e) => update("sectionBrandSubtitle", e.target.value)} placeholder="Explore the collection and find pieces that speak to your soul." className={inputCls} />
                  </Field>
                  <div className="mt-3">
                    <Field label="Brand Story Body">
                      <textarea value={form.brandStory || ""} onChange={(e) => update("brandStory", e.target.value)} rows={3} className={textareaCls} />
                    </Field>
                  </div>
                </div>

                <div className="border-t border-stone-50 pt-4">
                  <p className="text-[10px] tracking-widests uppercase text-stone-400 mb-3 font-medium">Testimonials Section</p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <Field label="Tagline">
                      <input value={form.sectionTestimonialsTagline || ""} onChange={(e) => update("sectionTestimonialsTagline", e.target.value)} placeholder="Reviews" className={inputCls} />
                    </Field>
                    <Field label="Heading">
                      <input value={form.sectionTestimonialsTitle || ""} onChange={(e) => update("sectionTestimonialsTitle", e.target.value)} placeholder="What Our Customers Say" className={inputCls} />
                    </Field>
                  </div>
                </div>

                <div className="border-t border-stone-50 pt-4">
                  <p className="text-[10px] tracking-widests uppercase text-stone-400 mb-3 font-medium">Newsletter Section</p>
                  <div className="grid sm:grid-cols-2 gap-3 mb-3">
                    <Field label="Tagline">
                      <input value={form.sectionNewsletterTagline || ""} onChange={(e) => update("sectionNewsletterTagline", e.target.value)} placeholder="Stay Connected" className={inputCls} />
                    </Field>
                    <Field label="Heading">
                      <input value={form.sectionNewsletterTitle || ""} onChange={(e) => update("sectionNewsletterTitle", e.target.value)} placeholder="Join the VELNORA Circle" className={inputCls} />
                    </Field>
                  </div>
                  <Field label="Body Text">
                    <textarea value={form.sectionNewsletterBody || ""} onChange={(e) => update("sectionNewsletterBody", e.target.value)} rows={2} className={textareaCls} />
                  </Field>
                </div>

                <div className="border-t border-stone-50 pt-4">
                  <p className="text-[10px] tracking-widests uppercase text-stone-400 mb-3 font-medium">Category Section</p>
                  <Field label="Section Heading">
                    <input value={form.sectionCategoryTitle || ""} onChange={(e) => update("sectionCategoryTitle", e.target.value)} placeholder="Shop by Category" className={inputCls} />
                  </Field>
                </div>

                <div className="border-t border-stone-50 pt-4">
                  <p className="text-[10px] tracking-widests uppercase text-stone-400 mb-3 font-medium">Footer</p>
                  <div className="space-y-3">
                    <Field label="Footer Tagline">
                      <input value={form.footerTagline || ""} onChange={(e) => update("footerTagline", e.target.value)} placeholder="Luxury fashion for the discerning few." className={inputCls} />
                    </Field>
                    <Field label="Copyright Text">
                      <input value={form.footerText || ""} onChange={(e) => update("footerText", e.target.value)} placeholder="© 2024 VELNORA. All rights reserved." className={inputCls} />
                    </Field>
                  </div>
                </div>

                {/* Trust Strip */}
                <div className="border-t border-stone-50 pt-4">
                  <p className="text-[10px] tracking-widests uppercase text-stone-400 mb-1 font-medium">Trust Strip (below hero)</p>
                  <p className="text-xs text-stone-400 mb-3 bg-stone-50 px-3 py-1.5">4 badges shown in the dark bar below the hero. The first badge is auto-generated from your free-shipping threshold.</p>
                  <div className="grid sm:grid-cols-3 gap-3">
                    <Field label="Badge 2">
                      <input value={form.trustItem2 || ""} onChange={(e) => update("trustItem2", e.target.value)} placeholder="7-Day Easy Returns" className={inputCls} />
                    </Field>
                    <Field label="Badge 3">
                      <input value={form.trustItem3 || ""} onChange={(e) => update("trustItem3", e.target.value)} placeholder="100% Authentic" className={inputCls} />
                    </Field>
                    <Field label="Badge 4">
                      <input value={form.trustItem4 || ""} onChange={(e) => update("trustItem4", e.target.value)} placeholder="Secure Payments" className={inputCls} />
                    </Field>
                  </div>
                </div>

                {/* Product page trust badges */}
                <div className="border-t border-stone-50 pt-4">
                  <p className="text-[10px] tracking-widests uppercase text-stone-400 mb-1 font-medium">Product Page Trust Badges</p>
                  <p className="text-xs text-stone-400 mb-3 bg-stone-50 px-3 py-1.5">4 short labels shown under the Add to Cart button on every product page.</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {([
                      { key: "productTrust1" as keyof SiteSettings, label: "Badge 1", icon: Truck, placeholder: "Free Delivery" },
                      { key: "productTrust2" as keyof SiteSettings, label: "Badge 2", icon: RotateCcw, placeholder: "Easy Returns" },
                      { key: "productTrust3" as keyof SiteSettings, label: "Badge 3", icon: Shield, placeholder: "Secure Payment" },
                      { key: "productTrust4" as keyof SiteSettings, label: "Badge 4", icon: Check, placeholder: "Authentic" },
                    ]).map(({ key, label, icon: Icon, placeholder }) => (
                      <Field key={key} label={label}>
                        <div className="relative">
                          <Icon size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-stone-300 pointer-events-none" />
                          <input value={(form[key] as string) || ""} onChange={(e) => update(key, e.target.value)} placeholder={placeholder} className="w-full border border-stone-200 pl-7 pr-2 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" />
                        </div>
                      </Field>
                    ))}
                  </div>
                </div>
              </div>
            </SectionCard>

            {/* ── 3b. Manage Testimonials ── */}
            <SectionCard
              title="Manage Testimonials"
              description={`Curated quotes shown in the Testimonials section on the homepage. ${((form.testimonials as Testimonial[]) || []).length > 0 ? `${((form.testimonials as Testimonial[]) || []).length} testimonials.` : "Using built-in defaults."}`}
              defaultOpen={false}
            >
              <div className="pt-4">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-xs text-stone-500">Add 3–6 testimonials for best display.</p>
                  <button onClick={openAddTestimonial} className="flex items-center gap-1.5 text-xs bg-stone-900 text-white px-3 py-2 hover:bg-stone-700 transition-colors">
                    <Plus size={13} /> Add Testimonial
                  </button>
                </div>

                {((form.testimonials as Testimonial[]) || []).length === 0 ? (
                  <div className="bg-stone-50 border border-stone-100 p-4 text-center">
                    <Star size={20} className="mx-auto text-stone-200 mb-2" />
                    <p className="text-xs text-stone-400">No custom testimonials — the built-in defaults are displayed.</p>
                    <p className="text-xs text-stone-400 mt-1">Add at least one to override them.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {((form.testimonials as Testimonial[]) || []).map((t) => (
                      <div key={t.id} className="flex items-start gap-3 bg-stone-50 p-3 border border-stone-100">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm font-medium text-stone-900">{t.name}</p>
                            {t.location && <span className="text-xs text-stone-400">· {t.location}</span>}
                            <div className="flex gap-0.5 ml-1">
                              {[1,2,3,4,5].map((s) => <Star key={s} size={10} fill={t.rating >= s ? "currentColor" : "none"} className={t.rating >= s ? "text-amber-400" : "text-stone-200"} />)}
                            </div>
                          </div>
                          <p className="text-xs text-stone-500 line-clamp-2 italic">"{t.review}"</p>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <button onClick={() => openEditTestimonial(t)} className="p-1.5 border border-stone-200 text-stone-500 hover:border-stone-900 hover:text-stone-900 transition-colors"><Pencil size={12} /></button>
                          <button onClick={() => handleDeleteTestimonial(t.id)} className="p-1.5 border border-stone-200 text-stone-400 hover:border-red-500 hover:text-red-500 transition-colors"><Trash2 size={12} /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-xs text-stone-400 mt-3 bg-amber-50 px-3 py-2">Remember to click "Save Changes" after editing testimonials.</p>
              </div>
            </SectionCard>

            {/* ── 4. Homepage Sections ── */}
            <SectionCard title="Homepage Sections" description="Show or hide sections on the storefront homepage." defaultOpen={false}>
              <div className="pt-4 divide-y divide-stone-50">
                {([
                  { key: "showFeaturedProducts", label: "Featured Products" },
                  { key: "showBrandStory", label: "Brand Story" },
                  { key: "showNewArrivals", label: "New Arrivals" },
                  { key: "showBestSellers", label: "Best Sellers" },
                  { key: "showTestimonials", label: "Testimonials" },
                  { key: "showNewsletter", label: "Newsletter Signup" },
                ] as { key: keyof SiteSettings; label: string }[]).map(({ key, label }) => (
                  <div key={key} className="flex items-center justify-between py-3">
                    <span className="text-sm text-stone-700">{label}</span>
                    <Toggle on={form[key] !== false} onToggle={() => update(key, !((form[key] as boolean) ?? true))} />
                  </div>
                ))}
              </div>
            </SectionCard>

            {/* ── 5. Featured Products Picker ── */}
            <SectionCard title="Featured Products" description={`Manually choose which products appear in the Featured section. ${featuredIds.length > 0 ? `${featuredIds.length} selected.` : "None selected — products flagged as \"featured\" are shown."}`} defaultOpen={false}>
              <div className="pt-4">
                <div className="relative mb-3">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                  <input value={productSearch} onChange={(e) => setProductSearch(e.target.value)} placeholder="Search products..." className="w-full border border-stone-200 pl-8 pr-3 py-2 text-sm focus:outline-none focus:border-stone-900" />
                </div>
                {featuredIds.length > 0 && (
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-stone-500">{featuredIds.length} selected</span>
                    <button onClick={() => update("featuredProductIds", [])} className="text-xs text-stone-400 hover:text-red-600 underline">Clear all</button>
                  </div>
                )}
                <div className="space-y-1.5 max-h-64 overflow-y-auto">
                  {filteredProducts.map((p) => {
                    const selected = featuredIds.includes(p.id);
                    return (
                      <label key={p.id} className={`flex items-center gap-3 p-2.5 border cursor-pointer transition-colors ${selected ? "border-stone-900 bg-stone-50" : "border-stone-100 hover:border-stone-300"}`}>
                        <input type="checkbox" checked={selected} onChange={() => toggleFeatured(p.id)} className="accent-stone-900" />
                        {p.images?.[0] && <img src={p.images[0]} alt={p.name} className="w-10 h-10 object-cover shrink-0" />}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-stone-900 truncate">{p.name}</p>
                          <p className="text-xs text-stone-400">₹{p.price.toLocaleString("en-IN")} · {p.category}</p>
                        </div>
                        {selected && <Check size={14} className="text-stone-900 shrink-0" />}
                      </label>
                    );
                  })}
                  {filteredProducts.length === 0 && <p className="text-sm text-stone-400 text-center py-4">No products match "{productSearch}"</p>}
                </div>
              </div>
            </SectionCard>

            {/* ── 6. Shipping ── */}
            <SectionCard title="Shipping & Delivery" defaultOpen={false}>
              <div className="pt-4">
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <Field label="Standard Shipping Fee (₹)" hint="Charged when below the free threshold.">
                    <input type="number" min={0} value={form.shippingFee ?? 99} onChange={(e) => update("shippingFee", Number(e.target.value))} className={inputCls} />
                  </Field>
                  <Field label="Free Shipping Above (₹)" hint="Set to 0 to always charge shipping.">
                    <input type="number" min={0} value={form.freeShippingThreshold ?? 999} onChange={(e) => update("freeShippingThreshold", Number(e.target.value))} className={inputCls} />
                  </Field>
                </div>
                <div className="bg-stone-50 px-4 py-3 text-xs text-stone-600">
                  Orders below ₹{(form.freeShippingThreshold ?? 999).toLocaleString("en-IN")} pay ₹{(form.shippingFee ?? 99)} shipping. Above that — free.
                </div>
              </div>
            </SectionCard>

            {/* ── 7. Order Notifications ── */}
            <SectionCard title="Order Notifications" description="WhatsApp alert sent when a new order is placed." defaultOpen={false}>
              <div className="pt-4">
                <Field label="Admin WhatsApp Number" hint="Include country code e.g. +91 98765 43210">
                  <input value={form.adminPhone || ""} onChange={(e) => update("adminPhone", e.target.value)} placeholder="+91 XXXXX XXXXX" type="tel" className={inputCls} />
                </Field>
              </div>
            </SectionCard>

            {/* ── 8. UPI ── */}
            <SectionCard title="UPI Payment Settings" defaultOpen={false}>
              <div className="pt-4 space-y-4">
                <Field label="UPI ID">
                  <input value={form.upiId || ""} onChange={(e) => update("upiId", e.target.value)} className={`${inputCls} font-mono`} />
                </Field>
                <div>
                  <label className="block text-xs tracking-widests uppercase text-stone-500 mb-2">QR Code Image</label>
                  {form.upiQrCodeUrl && <img src={form.upiQrCodeUrl} alt="QR" className="w-28 h-28 object-contain border border-stone-200 mb-2" />}
                  <button onClick={() => qrRef.current?.click()} disabled={uploadingQr} className="flex items-center gap-2 border border-stone-200 px-4 py-2 text-xs hover:border-stone-900 transition-colors">
                    <Upload size={13} /> {uploadingQr ? "Uploading..." : "Upload QR Code"}
                  </button>
                  <input ref={qrRef} type="file" accept="image/*" onChange={handleQrUpload} className="hidden" />
                </div>
                <Field label="Payment Instructions">
                  <textarea value={form.paymentInstructions || ""} onChange={(e) => update("paymentInstructions", e.target.value)} rows={3} className={textareaCls} />
                </Field>
              </div>
            </SectionCard>

            {/* ── 9. Contact ── */}
            <SectionCard title="Contact Details" defaultOpen={false}>
              <div className="pt-4 space-y-3">
                {([
                  { label: "Customer WhatsApp", key: "whatsappNumber" as keyof SiteSettings, placeholder: "+91 XXXXX XXXXX" },
                  { label: "Support Email", key: "email" as keyof SiteSettings, placeholder: "support@yourbrand.com" },
                  { label: "Store Address", key: "contactAddress" as keyof SiteSettings, placeholder: "City, State, India" },
                ]).map(({ label, key, placeholder }) => (
                  <Field key={key} label={label}>
                    <input value={(form[key] as string) || ""} onChange={(e) => update(key, e.target.value)} placeholder={placeholder} className={inputCls} />
                  </Field>
                ))}
              </div>
            </SectionCard>

            {/* ── 10. Social ── */}
            <SectionCard title="Social Media Links" description="Appear as icons in the footer. Leave blank to hide." defaultOpen={false}>
              <div className="pt-4 space-y-3">
                {SOCIAL_ITEMS.map(({ key, label, icon: Icon, placeholder }) => (
                  <div key={key} className="flex items-center gap-3">
                    <div className="w-8 h-8 flex items-center justify-center bg-stone-50 border border-stone-100 shrink-0">
                      <Icon size={15} className="text-stone-500" />
                    </div>
                    <input value={(form[key] as string) || ""} onChange={(e) => update(key, e.target.value)} placeholder={placeholder} aria-label={label} className={`flex-1 border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900`} />
                  </div>
                ))}
              </div>
            </SectionCard>

            {/* ── 11. Policies ── */}
            <SectionCard title="Store Policies" description="Shown on /policy/returns, /policy/shipping, /policy/privacy" defaultOpen={false}>
              <div className="pt-4 space-y-4">
                {([
                  { key: "returnPolicy" as keyof SiteSettings, label: "Return & Refund Policy" },
                  { key: "shippingPolicy" as keyof SiteSettings, label: "Shipping Policy" },
                  { key: "privacyPolicy" as keyof SiteSettings, label: "Privacy Policy" },
                ]).map(({ key, label }) => (
                  <Field key={key} label={label}>
                    <textarea value={(form[key] as string) || ""} onChange={(e) => update(key, e.target.value)} rows={4} className={textareaCls} />
                  </Field>
                ))}
              </div>
            </SectionCard>

            {/* ── 12. SEO ── */}
            <SectionCard title="SEO & Meta" description="Controls how your store appears in search results." defaultOpen={false}>
              <div className="pt-4 space-y-4">
                <Field label="Page Title" hint={`${(form.seoTitle || "").length}/70 chars`}>
                  <input value={form.seoTitle || ""} onChange={(e) => update("seoTitle", e.target.value)} placeholder="VELNORA — Luxury Fashion" maxLength={70} className={inputCls} />
                </Field>
                <Field label="Meta Description" hint={`${(form.seoDescription || "").length}/160 chars`}>
                  <textarea value={form.seoDescription || ""} onChange={(e) => update("seoDescription", e.target.value)} rows={3} maxLength={160} className={textareaCls} />
                </Field>
                {(form.seoTitle || form.seoDescription) && (
                  <div className="bg-stone-50 p-4 border border-stone-100">
                    <p className="text-xs text-stone-400 mb-2 tracking-widests uppercase">Google Preview</p>
                    <p className="text-blue-700 text-base font-medium truncate">{form.seoTitle}</p>
                    <p className="text-green-700 text-xs">velnora.replit.app</p>
                    <p className="text-stone-500 text-sm mt-1 line-clamp-2">{form.seoDescription}</p>
                  </div>
                )}
              </div>
            </SectionCard>

          </div>
        )}
      </main>

      {/* ── Banner Modal ── */}
      {showBannerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-lg shadow-2xl max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 shrink-0">
              <div>
                <h2 className="text-sm font-medium text-stone-900">{editBannerId ? "Edit Banner Slide" : "Add Banner Slide"}</h2>
                <p className="text-xs text-stone-500 mt-0.5">Save here, then click "Save Changes" to publish.</p>
              </div>
              <button onClick={() => setShowBannerModal(false)} className="text-stone-400 hover:text-stone-900"><X size={18} /></button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {/* Image */}
              <div>
                <label className="block text-xs tracking-widests uppercase text-stone-500 mb-2">Slide Image</label>
                {bannerForm.imageUrl ? (
                  <div className="relative mb-2">
                    <img src={bannerForm.imageUrl} alt="" className="w-full h-44 object-cover border border-stone-200" />
                    <button onClick={() => updateBanner("imageUrl", "")} className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full shadow hover:bg-white"><X size={13} /></button>
                  </div>
                ) : (
                  <div className="w-full h-44 border-2 border-dashed border-stone-200 flex flex-col items-center justify-center mb-2 bg-stone-50 gap-2">
                    <ImageIcon size={28} className="text-stone-200" />
                    <p className="text-xs text-stone-400">No image — upload or paste URL</p>
                  </div>
                )}
                <div className="flex gap-2 mb-2 flex-wrap">
                  <button onClick={() => bannerImgRef.current?.click()} disabled={uploadingBanner}
                    className="flex items-center gap-1.5 border border-stone-200 px-3 py-2 text-xs hover:border-stone-900 transition-colors">
                    <Upload size={13} /> {uploadingBanner ? "Uploading..." : "Upload"}
                  </button>
                  <input ref={bannerImgRef} type="file" accept="image/*" onChange={handleBannerImageUpload} className="hidden" />
                  <span className="text-xs text-stone-400 self-center">or paste URL:</span>
                </div>
                <input value={bannerForm.imageUrl} onChange={(e) => updateBanner("imageUrl", e.target.value)}
                  placeholder="https://images.unsplash.com/..." className="w-full border border-stone-200 px-3 py-2 text-xs font-mono focus:outline-none focus:border-stone-900" />
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs tracking-widests uppercase text-stone-500 mb-1.5">Title <span className="text-red-400">*</span></label>
                <input value={bannerForm.title} onChange={(e) => updateBanner("title", e.target.value)} placeholder="e.g. Elevate Your Style" className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900" />
                <p className="text-xs text-stone-400 mt-1">Large headline over the image.</p>
              </div>

              {/* Subtitle */}
              <div>
                <label className="block text-xs tracking-widests uppercase text-stone-500 mb-1.5">Subtitle</label>
                <input value={bannerForm.subtitle} onChange={(e) => updateBanner("subtitle", e.target.value)} placeholder="e.g. Discover curated luxury fashion..." className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900" />
              </div>

              {/* Tagline */}
              <div>
                <label className="block text-xs tracking-widests uppercase text-stone-500 mb-1.5">Tagline <span className="text-stone-400 normal-case font-normal">(small text above title)</span></label>
                <input value={bannerForm.tagline} onChange={(e) => updateBanner("tagline", e.target.value)} placeholder="e.g. New Collection 2024" className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900" />
              </div>

              {/* Link */}
              <div>
                <label className="block text-xs tracking-widests uppercase text-stone-500 mb-1.5">Button Link</label>
                <input value={bannerForm.link} onChange={(e) => updateBanner("link", e.target.value)} placeholder="/shop" className="w-full border border-stone-200 px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-stone-900" />
                <p className="text-xs text-stone-400 mt-1">Where "Shop Now" leads — e.g. /shop, /shop?filter=new</p>
              </div>
            </div>

            <div className="flex gap-3 px-6 py-4 border-t border-stone-100 shrink-0">
              <button onClick={() => setShowBannerModal(false)} className="flex-1 border border-stone-200 py-3 text-xs tracking-widests uppercase hover:border-stone-900 transition-colors">Cancel</button>
              <button onClick={handleSaveBanner} disabled={!bannerForm.title.trim()}
                className="flex-1 bg-stone-900 text-white py-3 text-xs tracking-widests uppercase hover:bg-stone-700 disabled:opacity-50 flex items-center justify-center gap-2">
                <Check size={14} /> {editBannerId ? "Update Slide" : "Add Slide"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Testimonial Modal ── */}
      {showTestimonialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
              <h2 className="text-sm font-medium text-stone-900">{editTestimonialId ? "Edit Testimonial" : "Add Testimonial"}</h2>
              <button onClick={() => setShowTestimonialModal(false)} className="text-stone-400 hover:text-stone-900"><X size={18} /></button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-xs tracking-widests uppercase text-stone-500 mb-1.5">Customer Name *</label>
                <input value={testimonialForm.name} onChange={(e) => setTestimonialForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Priya M." className={inputCls} />
              </div>
              <div>
                <label className="block text-xs tracking-widests uppercase text-stone-500 mb-1.5">Location</label>
                <input value={testimonialForm.location} onChange={(e) => setTestimonialForm((f) => ({ ...f, location: e.target.value }))} placeholder="e.g. Mumbai" className={inputCls} />
              </div>
              <div>
                <label className="block text-xs tracking-widests uppercase text-stone-500 mb-1.5">Star Rating</label>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map((s) => (
                    <button key={s} type="button" onClick={() => setTestimonialForm((f) => ({ ...f, rating: s }))} className="transition-colors">
                      <Star size={22} fill={testimonialForm.rating >= s ? "currentColor" : "none"} className={testimonialForm.rating >= s ? "text-amber-400" : "text-stone-200"} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs tracking-widests uppercase text-stone-500 mb-1.5">Review Text *</label>
                <textarea value={testimonialForm.review} onChange={(e) => setTestimonialForm((f) => ({ ...f, review: e.target.value }))} rows={3} placeholder="What the customer said about VELNORA..." className={textareaCls} />
              </div>
            </div>

            <div className="flex gap-3 px-6 py-4 border-t border-stone-100">
              <button onClick={() => setShowTestimonialModal(false)} className="flex-1 border border-stone-200 py-3 text-xs tracking-widests uppercase hover:border-stone-900 transition-colors">Cancel</button>
              <button onClick={handleSaveTestimonial} disabled={!testimonialForm.name.trim() || !testimonialForm.review.trim()}
                className="flex-1 bg-stone-900 text-white py-3 text-xs tracking-widests uppercase hover:bg-stone-700 disabled:opacity-50 flex items-center justify-center gap-2">
                <Check size={14} /> {editTestimonialId ? "Update" : "Add Testimonial"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
