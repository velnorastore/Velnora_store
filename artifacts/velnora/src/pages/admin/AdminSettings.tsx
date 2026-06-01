import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Package, ShoppingCart, Settings, LogOut,
  Upload, Check, Bell, Tag, Plus, Trash2, Pencil, X, Image, ToggleLeft, ToggleRight, GripVertical
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings, saveSettings } from "@/hooks/useSettings";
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
  imageUrl: "",
  title: "",
  subtitle: "",
  tagline: "",
  link: "/shop",
};

export default function AdminSettings() {
  const { logout } = useAuth();
  const [, setLocation] = useLocation();
  const { settings, loading } = useSettings();
  const [form, setForm] = useState<Partial<SiteSettings>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);
  const qrRef = useRef<HTMLInputElement>(null);

  // Banner editing state
  const [bannerForm, setBannerForm] = useState<Omit<Banner, "id">>(EMPTY_BANNER);
  const [editBannerId, setEditBannerId] = useState<string | null>(null);
  const [showBannerModal, setShowBannerModal] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const bannerImgRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loading) setForm(settings);
  }, [loading, settings]);

  const update = (k: keyof SiteSettings, v: unknown) => setForm((f) => ({ ...f, [k]: v }));
  const updateBanner = (k: keyof Omit<Banner, "id">, v: string) => setBannerForm((f) => ({ ...f, [k]: v }));

  const handleQrUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingQr(true);
    try {
      const storageRef = ref(storage, `settings/upi-qr-${Date.now()}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      update("upiQrCodeUrl", url);
    } catch {
      alert("Upload failed. Check Firebase Storage permissions.");
    } finally {
      setUploadingQr(false);
    }
  };

  const handleBannerImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    try {
      const storageRef = ref(storage, `banners/banner-${Date.now()}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      updateBanner("imageUrl", url);
    } catch {
      alert("Upload failed. Check Firebase Storage permissions.");
    } finally {
      setUploadingBanner(false);
    }
  };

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
    const banners: Banner[] = form.banners ? [...(form.banners as Banner[])] : [];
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

  const handleDeleteBanner = (id: string) => {
    const banners = (form.banners as Banner[] || []).filter((b) => b.id !== id);
    update("banners", banners);
  };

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

  const handleLogout = () => { logout(); setLocation("/"); };

  const banners = (form.banners as Banner[]) || [];

  return (
    <div className="flex min-h-screen bg-stone-50">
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
          <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 w-full text-stone-400 hover:text-white text-sm">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-auto max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-light text-stone-900">Settings</h1>
            <p className="text-sm text-stone-500 mt-1">Manage store configuration</p>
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

            {/* ── Announcement Bar ── */}
            <section className="bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-sm font-medium text-stone-900">Announcement Bar</h2>
                <button
                  type="button"
                  onClick={() => update("announcementEnabled", !form.announcementEnabled)}
                  className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${form.announcementEnabled ? "text-green-700" : "text-stone-400"}`}
                >
                  {form.announcementEnabled ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                  {form.announcementEnabled ? "Enabled" : "Disabled"}
                </button>
              </div>
              <p className="text-xs text-stone-500 mb-4">Shown as a slim dark bar above the navigation — great for offers and announcements.</p>
              <div>
                <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Announcement Text</label>
                <input
                  value={form.announcementText || ""}
                  onChange={(e) => update("announcementText", e.target.value)}
                  placeholder="e.g. Free shipping on all orders above ₹999"
                  className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                />
                <p className="text-xs text-stone-400 mt-1">Keep it short — one line works best.</p>
              </div>
              {form.announcementEnabled && form.announcementText && (
                <div className="mt-4 bg-stone-900 text-white text-center py-2.5 text-[11px] tracking-widest px-4">
                  {form.announcementText}
                </div>
              )}
            </section>

            {/* ── Hero Banner Slides ── */}
            <section className="bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <h2 className="text-sm font-medium text-stone-900">Homepage Hero Banners</h2>
                <button
                  onClick={openAddBanner}
                  className="flex items-center gap-1.5 bg-stone-900 text-white px-4 py-2 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors"
                >
                  <Plus size={13} /> Add Slide
                </button>
              </div>
              <p className="text-xs text-stone-500 mb-5">These slides appear in the homepage hero slideshow. Each slide has its own image, title, subtitle, and tagline.</p>

              {banners.length === 0 ? (
                <div className="border-2 border-dashed border-stone-100 rounded p-8 text-center">
                  <Image size={28} className="mx-auto text-stone-200 mb-3" />
                  <p className="text-sm text-stone-400 mb-1">No custom banner slides</p>
                  <p className="text-xs text-stone-400 mb-4">Default slides are shown. Add your own to customise the homepage.</p>
                  <button onClick={openAddBanner} className="text-xs tracking-widest uppercase underline text-stone-500 hover:text-stone-900">
                    Add First Slide
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {banners.map((b, idx) => (
                    <div key={b.id} className="flex items-center gap-3 border border-stone-100 p-3 hover:border-stone-300 transition-colors group">
                      <GripVertical size={14} className="text-stone-300 shrink-0" />
                      <div className="w-16 h-12 shrink-0 overflow-hidden bg-stone-100">
                        {b.imageUrl
                          ? <img src={b.imageUrl} alt={b.title} className="w-full h-full object-cover" />
                          : <div className="w-full h-full flex items-center justify-center"><Image size={16} className="text-stone-300" /></div>
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-stone-900 truncate">{b.title || "Untitled slide"}</p>
                        {b.tagline && <p className="text-xs text-stone-400 font-mono">{b.tagline}</p>}
                        <p className="text-xs text-stone-400 truncate">{b.subtitle}</p>
                      </div>
                      <span className="text-xs text-stone-400 shrink-0">Slide {idx + 1}</span>
                      <div className="flex gap-1 shrink-0">
                        <button onClick={() => openEditBanner(b)} className="p-1.5 text-stone-400 hover:text-stone-900 transition-colors">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => handleDeleteBanner(b.id)} className="p-1.5 text-stone-400 hover:text-red-600 transition-colors">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* ── Order Notifications ── */}
            <section className="bg-white p-6 shadow-sm border-l-4 border-amber-400">
              <div className="flex items-center gap-2 mb-1">
                <Bell size={16} className="text-amber-600" />
                <h2 className="text-sm font-medium text-stone-900">Order Notifications</h2>
              </div>
              <p className="text-xs text-stone-500 mb-4">When a customer places an order, a WhatsApp message will be sent to this number.</p>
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

            {/* ── UPI Payment ── */}
            <section className="bg-white p-6 shadow-sm">
              <h2 className="text-sm font-medium text-stone-900 mb-4 pb-3 border-b border-stone-100">UPI Payment Settings</h2>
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

            {/* ── Contact Details ── */}
            <section className="bg-white p-6 shadow-sm">
              <h2 className="text-sm font-medium text-stone-900 mb-4 pb-3 border-b border-stone-100">Contact Details</h2>
              <div className="space-y-4">
                {[
                  { label: "Customer WhatsApp Number", key: "whatsappNumber" },
                  { label: "Support Email", key: "email" },
                  { label: "Store Address", key: "contactAddress" },
                ].map(({ label, key }) => (
                  <div key={key}>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1">{label}</label>
                    <input value={(form[key as keyof SiteSettings] as string) || ""} onChange={(e) => update(key as keyof SiteSettings, e.target.value)} className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900" />
                  </div>
                ))}
              </div>
            </section>

            {/* ── Homepage Content ── */}
            <section className="bg-white p-6 shadow-sm">
              <h2 className="text-sm font-medium text-stone-900 mb-4 pb-3 border-b border-stone-100">Homepage Content</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1">Brand Story</label>
                  <textarea value={form.brandStory || ""} onChange={(e) => update("brandStory", e.target.value)} rows={4} className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900 resize-none" />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1">Footer Text</label>
                  <input value={form.footerText || ""} onChange={(e) => update("footerText", e.target.value)} className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900" />
                </div>
              </div>
            </section>

          </div>
        )}
      </main>

      {/* ── Banner Slide Modal ── */}
      {showBannerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-stone-100 sticky top-0 bg-white">
              <h2 className="text-sm font-medium text-stone-900">{editBannerId ? "Edit Banner Slide" : "Add Banner Slide"}</h2>
              <button onClick={() => setShowBannerModal(false)} className="text-stone-400 hover:text-stone-900"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              {/* Image */}
              <div>
                <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">Slide Image</label>
                {bannerForm.imageUrl ? (
                  <div className="relative mb-2">
                    <img src={bannerForm.imageUrl} alt="Banner preview" className="w-full h-40 object-cover border border-stone-200" />
                    <button
                      onClick={() => updateBanner("imageUrl", "")}
                      className="absolute top-2 right-2 bg-white/80 hover:bg-white p-1 rounded-full text-stone-700"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="w-full h-40 border-2 border-dashed border-stone-200 flex items-center justify-center mb-2 bg-stone-50">
                    <Image size={24} className="text-stone-300" />
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() => bannerImgRef.current?.click()}
                    disabled={uploadingBanner}
                    className="flex items-center gap-2 border border-stone-200 px-4 py-2 text-xs hover:border-stone-900 transition-colors"
                  >
                    <Upload size={13} /> {uploadingBanner ? "Uploading..." : "Upload Image"}
                  </button>
                  <input ref={bannerImgRef} type="file" accept="image/*" onChange={handleBannerImageUpload} className="hidden" />
                  <span className="text-xs text-stone-400 self-center">or paste a URL below</span>
                </div>
                <input
                  value={bannerForm.imageUrl}
                  onChange={(e) => updateBanner("imageUrl", e.target.value)}
                  placeholder="https://... (paste image URL)"
                  className="w-full border border-stone-200 px-3 py-2 text-xs font-mono mt-2 focus:outline-none focus:border-stone-900"
                />
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Slide Title *</label>
                <input
                  value={bannerForm.title}
                  onChange={(e) => updateBanner("title", e.target.value)}
                  placeholder="e.g. Elevate Your Style"
                  className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                />
                <p className="text-xs text-stone-400 mt-1">Displayed as large headline text over the image.</p>
              </div>

              {/* Subtitle */}
              <div>
                <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Subtitle</label>
                <input
                  value={bannerForm.subtitle}
                  onChange={(e) => updateBanner("subtitle", e.target.value)}
                  placeholder="e.g. Discover curated luxury fashion crafted for the discerning few"
                  className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                />
              </div>

              {/* Tagline */}
              <div>
                <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Tagline <span className="text-stone-300 normal-case">(small text above title)</span></label>
                <input
                  value={bannerForm.tagline}
                  onChange={(e) => updateBanner("tagline", e.target.value)}
                  placeholder="e.g. New Collection 2024"
                  className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                />
              </div>

              {/* Link */}
              <div>
                <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Button Link</label>
                <input
                  value={bannerForm.link}
                  onChange={(e) => updateBanner("link", e.target.value)}
                  placeholder="/shop"
                  className="w-full border border-stone-200 px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-stone-900"
                />
                <p className="text-xs text-stone-400 mt-1">Where the "Shop Now" button leads. Use /shop, /shop?filter=new, etc.</p>
              </div>
            </div>
            <div className="flex gap-3 p-6 pt-0 sticky bottom-0 bg-white border-t border-stone-100">
              <button onClick={() => setShowBannerModal(false)} className="flex-1 border border-stone-200 py-3 text-xs tracking-widest uppercase hover:border-stone-900 transition-colors">
                Cancel
              </button>
              <button
                onClick={handleSaveBanner}
                disabled={!bannerForm.title.trim()}
                className="flex-1 bg-stone-900 text-white py-3 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Check size={14} /> {editBannerId ? "Update Slide" : "Add Slide"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
