import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Package, ShoppingCart, Settings, LogOut,
  Upload, Check, Bell, Tag, Plus, Trash2, Pencil, X, Image,
  ToggleLeft, ToggleRight, GripVertical, Truck, Globe, FileText,
  Search, Instagram, Facebook, Twitter, Youtube
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings, saveSettings } from "@/hooks/useSettings";
import { useProducts } from "@/hooks/useProducts";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase";
import type { SiteSettings, Banner } from "@/types";

const SIDEBAR = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/promo-codes", label: "Promo Codes", icon: Tag },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

const EMPTY_BANNER: Omit<Banner, "id"> = {
  imageUrl: "", title: "", subtitle: "", tagline: "", link: "/shop",
};

function Toggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button type="button" onClick={onToggle} className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${on ? "text-green-700" : "text-stone-400"}`}>
      {on ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
      {on ? "On" : "Off"}
    </button>
  );
}

function SectionHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-4 pb-3 border-b border-stone-100">
      <h2 className="text-sm font-medium text-stone-900">{title}</h2>
      {description && <p className="text-xs text-stone-500 mt-0.5">{description}</p>}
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

  // Banner state
  const [bannerForm, setBannerForm] = useState<Omit<Banner, "id">>(EMPTY_BANNER);
  const [editBannerId, setEditBannerId] = useState<string | null>(null);
  const [showBannerModal, setShowBannerModal] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const bannerImgRef = useRef<HTMLInputElement>(null);

  // Featured product search
  const [productSearch, setProductSearch] = useState("");

  useEffect(() => {
    if (!loading) setForm(settings);
  }, [loading, settings]);

  const update = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const updateBanner = (k: keyof Omit<Banner, "id">, v: string) =>
    setBannerForm((f) => ({ ...f, [k]: v }));

  // ── QR Upload ──
  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingQr(true);
    try {
      const storageRef = ref(storage, `settings/upi-qr-${Date.now()}`);
      await uploadBytes(storageRef, file);
      update("upiQrCodeUrl", await getDownloadURL(storageRef));
    } catch {
      alert("Upload failed. Check Firebase Storage permissions.");
    } finally {
      setUploadingQr(false);
    }
  };

  // ── Banner Image Upload ──
  const handleBannerImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    try {
      const storageRef = ref(storage, `banners/banner-${Date.now()}`);
      await uploadBytes(storageRef, file);
      updateBanner("imageUrl", await getDownloadURL(storageRef));
    } catch {
      alert("Upload failed. Check Firebase Storage permissions.");
    } finally {
      setUploadingBanner(false);
    }
  };

  // ── Banner CRUD ──
  const openAddBanner = () => {
    setEditBannerId(null);
    setBannerForm(EMPTY_BANNER);
    setShowBannerModal(true);
  };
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
    setEditBannerId(null);
  };
  const handleDeleteBanner = (id: string) =>
    update("banners", ((form.banners as Banner[]) || []).filter((b) => b.id !== id));

  // ── Featured Products ──
  const featuredIds: string[] = (form.featuredProductIds as string[]) || [];
  const toggleFeatured = (id: string) => {
    const next = featuredIds.includes(id) ? featuredIds.filter((x) => x !== id) : [...featuredIds, id];
    update("featuredProductIds", next);
  };
  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.category.toLowerCase().includes(productSearch.toLowerCase())
  );

  // ── Save ──
  const handleSave = async () => {
    setSaving(true);
    try {
      await saveSettings(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      alert("Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const banners = (form.banners as Banner[]) || [];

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
      <main className="flex-1 p-8 overflow-auto max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-light text-stone-900">Settings</h1>
            <p className="text-sm text-stone-500 mt-1">Manage every aspect of your store</p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-stone-900 text-white px-6 py-2.5 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors disabled:opacity-50"
            data-testid="button-save-settings"
          >
            {saved ? <><Check size={14} /> Saved!</> : saving ? "Saving..." : "Save Changes"}
          </button>
        </div>

        {loading ? <div className="text-center py-20 text-stone-400">Loading...</div> : (
          <div className="space-y-8">

            {/* ── 1. Announcement Bar ── */}
            <section className="bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-sm font-medium text-stone-900">Announcement Bar</h2>
                <Toggle on={!!form.announcementEnabled} onToggle={() => update("announcementEnabled", !form.announcementEnabled)} />
              </div>
              <p className="text-xs text-stone-500 mb-4">A slim dark bar above the navigation — great for offers and announcements.</p>
              <input
                value={form.announcementText || ""}
                onChange={(e) => update("announcementText", e.target.value)}
                placeholder="e.g. Free shipping on all orders above ₹999"
                className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900"
              />
              {form.announcementEnabled && form.announcementText && (
                <div className="mt-3 bg-stone-900 text-white text-center py-2 text-[11px] tracking-widest px-4">
                  {form.announcementText}
                </div>
              )}
            </section>

            {/* ── 2. Hero Banner Slides ── */}
            <section className="bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-sm font-medium text-stone-900">Homepage Hero Banners</h2>
                <button onClick={openAddBanner} className="flex items-center gap-1.5 bg-stone-900 text-white px-4 py-2 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors">
                  <Plus size={13} /> Add Slide
                </button>
              </div>
              <p className="text-xs text-stone-500 mb-5">Slideshow slides on the homepage. Each has its own image, title, subtitle, and tagline.</p>
              {banners.length === 0 ? (
                <div className="border-2 border-dashed border-stone-100 p-8 text-center">
                  <Image size={28} className="mx-auto text-stone-200 mb-2" />
                  <p className="text-sm text-stone-400 mb-1">No custom slides yet</p>
                  <p className="text-xs text-stone-400 mb-4">Default slides are shown. Add your own to customise the hero.</p>
                  <button onClick={openAddBanner} className="text-xs tracking-widest uppercase underline text-stone-500 hover:text-stone-900">Add First Slide</button>
                </div>
              ) : (
                <div className="space-y-2">
                  {banners.map((b, idx) => (
                    <div key={b.id} className="flex items-center gap-3 border border-stone-100 p-3 hover:border-stone-300 transition-colors">
                      <GripVertical size={14} className="text-stone-300 shrink-0" />
                      <div className="w-16 h-12 shrink-0 overflow-hidden bg-stone-100">
                        {b.imageUrl ? <img src={b.imageUrl} alt={b.title} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Image size={16} className="text-stone-300" /></div>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-stone-900 truncate">{b.title || "Untitled"}</p>
                        {b.tagline && <p className="text-[10px] text-stone-400 font-mono uppercase tracking-widest">{b.tagline}</p>}
                        <p className="text-xs text-stone-400 truncate">{b.subtitle}</p>
                      </div>
                      <span className="text-xs text-stone-400 shrink-0">Slide {idx + 1}</span>
                      <div className="flex gap-1 shrink-0">
                        <button onClick={() => openEditBanner(b)} className="p-1.5 text-stone-400 hover:text-stone-900 transition-colors"><Pencil size={13} /></button>
                        <button onClick={() => handleDeleteBanner(b.id)} className="p-1.5 text-stone-400 hover:text-red-600 transition-colors"><Trash2 size={13} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* ── 3. Homepage Sections ── */}
            <section className="bg-white p-6 shadow-sm">
              <SectionHeader title="Homepage Sections" description="Show or hide each section on the storefront homepage." />
              <div className="space-y-3">
                {([
                  { key: "showFeaturedProducts", label: "Featured Products" },
                  { key: "showBrandStory", label: "Brand Story" },
                  { key: "showNewArrivals", label: "New Arrivals" },
                  { key: "showBestSellers", label: "Best Sellers" },
                  { key: "showTestimonials", label: "Testimonials" },
                  { key: "showNewsletter", label: "Newsletter Signup" },
                ] as { key: keyof SiteSettings; label: string }[]).map(({ key, label }) => (
                  <div key={key} className="flex items-center justify-between py-2 border-b border-stone-50 last:border-0">
                    <span className="text-sm text-stone-700">{label}</span>
                    <Toggle
                      on={form[key] !== false}
                      onToggle={() => update(key, !((form[key] as boolean) ?? true))}
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* ── 4. Featured Products Picker ── */}
            <section className="bg-white p-6 shadow-sm">
              <SectionHeader
                title="Featured Products"
                description={`Manually choose which products appear in the Featured Pieces section. ${featuredIds.length > 0 ? `${featuredIds.length} selected.` : "None selected — products marked \"featured\" are shown."}`}
              />
              <div className="relative mb-4">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search products..."
                  className="w-full border border-stone-200 pl-8 pr-3 py-2 text-sm focus:outline-none focus:border-stone-900"
                />
              </div>
              {featuredIds.length > 0 && (
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs text-stone-500">{featuredIds.length} products selected</span>
                  <button onClick={() => update("featuredProductIds", [])} className="text-xs text-stone-400 hover:text-red-600 underline transition-colors">Clear all</button>
                </div>
              )}
              {products.length === 0 ? (
                <p className="text-sm text-stone-400 text-center py-6">No products yet. Add products first.</p>
              ) : (
                <div className="space-y-1.5 max-h-72 overflow-y-auto">
                  {filteredProducts.map((p) => {
                    const selected = featuredIds.includes(p.id);
                    return (
                      <label key={p.id} className={`flex items-center gap-3 p-2.5 border cursor-pointer transition-colors ${selected ? "border-stone-900 bg-stone-50" : "border-stone-100 hover:border-stone-300"}`}>
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleFeatured(p.id)}
                          className="accent-stone-900"
                        />
                        {p.images?.[0] && (
                          <img src={p.images[0]} alt={p.name} className="w-10 h-10 object-cover shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-stone-900 truncate">{p.name}</p>
                          <p className="text-xs text-stone-400">₹{p.price.toLocaleString("en-IN")} · {p.category}</p>
                        </div>
                        {selected && <Check size={14} className="text-stone-900 shrink-0" />}
                      </label>
                    );
                  })}
                  {filteredProducts.length === 0 && (
                    <p className="text-sm text-stone-400 text-center py-4">No products match "{productSearch}"</p>
                  )}
                </div>
              )}
            </section>

            {/* ── 5. Shipping & Delivery ── */}
            <section className="bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-stone-100">
                <Truck size={15} className="text-stone-500" />
                <h2 className="text-sm font-medium text-stone-900">Shipping & Delivery</h2>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Standard Shipping Fee (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.shippingFee ?? 99}
                    onChange={(e) => update("shippingFee", Number(e.target.value))}
                    className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                  />
                  <p className="text-xs text-stone-400 mt-1">Charged when order is below the free shipping threshold.</p>
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Free Shipping Above (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.freeShippingThreshold ?? 999}
                    onChange={(e) => update("freeShippingThreshold", Number(e.target.value))}
                    className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                  />
                  <p className="text-xs text-stone-400 mt-1">Set to 0 to always charge shipping.</p>
                </div>
              </div>
              <div className="mt-4 bg-stone-50 px-4 py-3 text-xs text-stone-600">
                Current rule: Orders below ₹{(form.freeShippingThreshold ?? 999).toLocaleString("en-IN")} pay ₹{(form.shippingFee ?? 99).toLocaleString("en-IN")} shipping. Above that, shipping is free.
              </div>
            </section>

            {/* ── 6. Order Notifications ── */}
            <section className="bg-white p-6 shadow-sm border-l-4 border-amber-400">
              <div className="flex items-center gap-2 mb-1">
                <Bell size={16} className="text-amber-600" />
                <h2 className="text-sm font-medium text-stone-900">Order Notifications</h2>
              </div>
              <p className="text-xs text-stone-500 mb-4">When a customer places an order, a WhatsApp message is sent to this number.</p>
              <div>
                <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Admin WhatsApp Number</label>
                <input
                  value={form.adminPhone || ""}
                  onChange={(e) => update("adminPhone", e.target.value)}
                  placeholder="+91 XXXXX XXXXX"
                  type="tel"
                  className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900"
                  data-testid="input-adminPhone"
                />
                <p className="text-xs text-stone-400 mt-1">Include country code, e.g. +91 98765 43210</p>
              </div>
            </section>

            {/* ── 7. UPI Payment ── */}
            <section className="bg-white p-6 shadow-sm">
              <SectionHeader title="UPI Payment Settings" />
              <div className="space-y-4">
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1">UPI ID</label>
                  <input value={form.upiId || ""} onChange={(e) => update("upiId", e.target.value)} className="w-full border border-stone-200 px-3 py-2 text-sm font-mono focus:outline-none focus:border-stone-900" data-testid="input-upi-id" />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">QR Code Image</label>
                  {form.upiQrCodeUrl && (
                    <img src={form.upiQrCodeUrl} alt="QR Code" className="w-32 h-32 object-contain border border-stone-200 mb-2" />
                  )}
                  <button onClick={() => qrRef.current?.click()} disabled={uploadingQr} className="flex items-center gap-2 border border-stone-200 px-4 py-2 text-xs tracking-wide hover:border-stone-900 transition-colors">
                    <Upload size={13} /> {uploadingQr ? "Uploading..." : "Upload QR Code"}
                  </button>
                  <input ref={qrRef} type="file" accept="image/*" onChange={handleQrUpload} className="hidden" />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1">Payment Instructions</label>
                  <textarea value={form.paymentInstructions || ""} onChange={(e) => update("paymentInstructions", e.target.value)} rows={3} className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900 resize-none" />
                </div>
              </div>
            </section>

            {/* ── 8. Contact Details ── */}
            <section className="bg-white p-6 shadow-sm">
              <SectionHeader title="Contact Details" />
              <div className="space-y-4">
                {([
                  { label: "Customer WhatsApp Number", key: "whatsappNumber", placeholder: "+91 XXXXX XXXXX" },
                  { label: "Support Email", key: "email", placeholder: "support@yourbrand.com" },
                  { label: "Store Address", key: "contactAddress", placeholder: "City, State, India" },
                ] as { label: string; key: keyof SiteSettings; placeholder: string }[]).map(({ label, key, placeholder }) => (
                  <div key={key}>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1">{label}</label>
                    <input
                      value={(form[key] as string) || ""}
                      onChange={(e) => update(key, e.target.value)}
                      placeholder={placeholder}
                      className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* ── 9. Social Media ── */}
            <section className="bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-stone-100">
                <Globe size={15} className="text-stone-500" />
                <h2 className="text-sm font-medium text-stone-900">Social Media Links</h2>
              </div>
              <p className="text-xs text-stone-500 mb-4">These appear as icons in the website footer. Leave blank to hide.</p>
              <div className="space-y-3">
                {([
                  { key: "socialInstagram", label: "Instagram", icon: Instagram, placeholder: "https://instagram.com/yourstore" },
                  { key: "socialFacebook", label: "Facebook", icon: Facebook, placeholder: "https://facebook.com/yourstore" },
                  { key: "socialTwitter", label: "Twitter / X", icon: Twitter, placeholder: "https://twitter.com/yourstore" },
                  { key: "socialYoutube", label: "YouTube", icon: Youtube, placeholder: "https://youtube.com/@yourstore" },
                ] as { key: keyof SiteSettings; label: string; icon: React.ElementType; placeholder: string }[]).map(({ key, label, icon: Icon, placeholder }) => (
                  <div key={key} className="flex items-center gap-3">
                    <div className="w-8 h-8 flex items-center justify-center bg-stone-50 border border-stone-100 shrink-0">
                      <Icon size={15} className="text-stone-500" />
                    </div>
                    <input
                      value={(form[key] as string) || ""}
                      onChange={(e) => update(key, e.target.value)}
                      placeholder={placeholder}
                      className="flex-1 border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* ── 10. Store Policies ── */}
            <section className="bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-stone-100">
                <FileText size={15} className="text-stone-500" />
                <h2 className="text-sm font-medium text-stone-900">Store Policies</h2>
              </div>
              <p className="text-xs text-stone-500 mb-4">These are shown on the /policy/returns, /policy/shipping, and /policy/privacy pages linked in the footer.</p>
              <div className="space-y-5">
                {([
                  { key: "returnPolicy", label: "Return & Refund Policy" },
                  { key: "shippingPolicy", label: "Shipping Policy" },
                  { key: "privacyPolicy", label: "Privacy Policy" },
                ] as { key: keyof SiteSettings; label: string }[]).map(({ key, label }) => (
                  <div key={key}>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">{label}</label>
                    <textarea
                      value={(form[key] as string) || ""}
                      onChange={(e) => update(key, e.target.value)}
                      rows={4}
                      className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 resize-none"
                    />
                  </div>
                ))}
              </div>
            </section>

            {/* ── 11. SEO ── */}
            <section className="bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-stone-100">
                <Globe size={15} className="text-stone-500" />
                <h2 className="text-sm font-medium text-stone-900">SEO & Meta</h2>
              </div>
              <p className="text-xs text-stone-500 mb-4">Controls how your store appears in Google search results and when shared on social media.</p>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Page Title</label>
                  <input
                    value={form.seoTitle || ""}
                    onChange={(e) => update("seoTitle", e.target.value)}
                    placeholder="VELNORA — Luxury Fashion"
                    maxLength={70}
                    className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                  />
                  <p className="text-xs text-stone-400 mt-1">{(form.seoTitle || "").length}/70 characters — keep under 60 for best results</p>
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Meta Description</label>
                  <textarea
                    value={form.seoDescription || ""}
                    onChange={(e) => update("seoDescription", e.target.value)}
                    rows={3}
                    maxLength={160}
                    placeholder="Discover curated luxury fashion at VELNORA..."
                    className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 resize-none"
                  />
                  <p className="text-xs text-stone-400 mt-1">{(form.seoDescription || "").length}/160 characters</p>
                </div>
                {/* Preview */}
                {(form.seoTitle || form.seoDescription) && (
                  <div className="bg-stone-50 p-4 border border-stone-100">
                    <p className="text-xs text-stone-400 mb-2 tracking-widest uppercase">Google Preview</p>
                    <p className="text-blue-700 text-base font-medium truncate">{form.seoTitle || "VELNORA — Luxury Fashion"}</p>
                    <p className="text-green-700 text-xs">velnora.com</p>
                    <p className="text-stone-500 text-sm mt-1 line-clamp-2">{form.seoDescription}</p>
                  </div>
                )}
              </div>
            </section>

            {/* ── 12. Brand & Footer ── */}
            <section className="bg-white p-6 shadow-sm">
              <SectionHeader title="Brand & Footer" />
              <div className="space-y-4">
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Brand Story</label>
                  <textarea value={form.brandStory || ""} onChange={(e) => update("brandStory", e.target.value)} rows={4} className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900 resize-none" />
                  <p className="text-xs text-stone-400 mt-1">Shown in the "Our Story" section on the homepage.</p>
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1">Footer Text</label>
                  <input value={form.footerText || ""} onChange={(e) => update("footerText", e.target.value)} className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900" />
                  <p className="text-xs text-stone-400 mt-1">Copyright text shown at the bottom of every page.</p>
                </div>
              </div>
            </section>

          </div>
        )}
      </main>

      {/* ── Banner Modal ── */}
      {showBannerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-stone-100 sticky top-0 bg-white z-10">
              <h2 className="text-sm font-medium text-stone-900">{editBannerId ? "Edit Banner Slide" : "Add Banner Slide"}</h2>
              <button onClick={() => setShowBannerModal(false)}><X size={18} className="text-stone-400 hover:text-stone-900" /></button>
            </div>
            <div className="p-6 space-y-4">
              {/* Image */}
              <div>
                <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">Slide Image</label>
                {bannerForm.imageUrl ? (
                  <div className="relative mb-2">
                    <img src={bannerForm.imageUrl} alt="" className="w-full h-40 object-cover border border-stone-200" />
                    <button onClick={() => updateBanner("imageUrl", "")} className="absolute top-2 right-2 bg-white/80 hover:bg-white p-1 rounded-full"><X size={14} /></button>
                  </div>
                ) : (
                  <div className="w-full h-40 border-2 border-dashed border-stone-200 flex items-center justify-center mb-2 bg-stone-50">
                    <Image size={24} className="text-stone-300" />
                  </div>
                )}
                <div className="flex gap-2 mb-2">
                  <button onClick={() => bannerImgRef.current?.click()} disabled={uploadingBanner} className="flex items-center gap-2 border border-stone-200 px-4 py-2 text-xs hover:border-stone-900 transition-colors">
                    <Upload size={13} /> {uploadingBanner ? "Uploading..." : "Upload Image"}
                  </button>
                  <input ref={bannerImgRef} type="file" accept="image/*" onChange={handleBannerImageUpload} className="hidden" />
                  <span className="text-xs text-stone-400 self-center">or paste URL:</span>
                </div>
                <input value={bannerForm.imageUrl} onChange={(e) => updateBanner("imageUrl", e.target.value)} placeholder="https://... (image URL)" className="w-full border border-stone-200 px-3 py-2 text-xs font-mono focus:outline-none focus:border-stone-900" />
              </div>
              {/* Fields */}
              {([
                { key: "title" as const, label: "Title *", placeholder: "e.g. Elevate Your Style", hint: "Large headline over the image." },
                { key: "subtitle" as const, label: "Subtitle", placeholder: "e.g. Discover curated luxury fashion crafted for the discerning few", hint: "" },
                { key: "tagline" as const, label: "Tagline (small text above title)", placeholder: "e.g. New Collection 2024", hint: "" },
                { key: "link" as const, label: "Button Link", placeholder: "/shop", hint: "Where the Shop Now button leads." },
              ]).map(({ key, label, placeholder, hint }) => (
                <div key={key}>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">{label}</label>
                  <input value={bannerForm[key]} onChange={(e) => updateBanner(key, e.target.value)} placeholder={placeholder} className={`w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 ${key === "link" ? "font-mono" : ""}`} />
                  {hint && <p className="text-xs text-stone-400 mt-1">{hint}</p>}
                </div>
              ))}
            </div>
            <div className="flex gap-3 p-6 pt-0 sticky bottom-0 bg-white border-t border-stone-100">
              <button onClick={() => setShowBannerModal(false)} className="flex-1 border border-stone-200 py-3 text-xs tracking-widest uppercase hover:border-stone-900">Cancel</button>
              <button onClick={handleSaveBanner} disabled={!bannerForm.title.trim()} className="flex-1 bg-stone-900 text-white py-3 text-xs tracking-widest uppercase hover:bg-stone-700 disabled:opacity-50 flex items-center justify-center gap-2">
                <Check size={14} /> {editBannerId ? "Update Slide" : "Add Slide"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
