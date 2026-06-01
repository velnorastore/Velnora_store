import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, Package, ShoppingCart, Settings, LogOut, Upload, Check, Bell, Tag } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings, saveSettings } from "@/hooks/useSettings";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase";
import type { SiteSettings } from "@/types";

export default function AdminSettings() {
  const { logout } = useAuth();
  const [, setLocation] = useLocation();
  const { settings, loading } = useSettings();
  const [form, setForm] = useState<Partial<SiteSettings>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);
  const qrRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loading) setForm(settings);
  }, [loading, settings]);

  const update = (k: keyof SiteSettings, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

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

  return (
    <div className="flex min-h-screen bg-stone-50">
      <aside className="w-56 bg-stone-900 text-white flex flex-col shrink-0">
        <div className="p-6 border-b border-stone-700">
          <span className="text-lg font-light tracking-[0.3em]">VELNORA</span>
          <p className="text-xs text-stone-400 mt-0.5">Admin Panel</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {[
            { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
            { href: "/admin/products", label: "Products", icon: Package },
            { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
            { href: "/admin/promo-codes", label: "Promo Codes", icon: Tag },
            { href: "/admin/settings", label: "Settings", icon: Settings },
          ].map(({ href, label, icon: Icon }) => (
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
            {saved ? <><Check size={14} /> Saved!</> : saving ? "Saving..." : "Save Settings"}
          </button>
        </div>

        {loading ? <div className="text-center py-20 text-stone-400">Loading...</div> : (
          <div className="space-y-8">
            {/* Order Notifications */}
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

            {/* UPI Payment */}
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
                    <img src={form.upiQrCodeUrl} alt="QR Code" className="w-32 h-32 object-contain border border-stone-200 mb-2" data-testid="img-upi-qr-preview" />
                  )}
                  <button onClick={() => qrRef.current?.click()} disabled={uploadingQr} className="flex items-center gap-2 border border-stone-200 px-4 py-2 text-xs tracking-wide hover:border-stone-900 transition-colors" data-testid="button-upload-qr">
                    <Upload size={13} /> {uploadingQr ? "Uploading..." : "Upload QR Code"}
                  </button>
                  <input ref={qrRef} type="file" accept="image/*" onChange={handleQrUpload} className="hidden" />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1">Payment Instructions</label>
                  <textarea value={form.paymentInstructions || ""} onChange={(e) => update("paymentInstructions", e.target.value)} rows={3} className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900 resize-none" data-testid="input-payment-instructions" />
                </div>
              </div>
            </section>

            {/* Contact */}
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
                    <input value={(form[key as keyof SiteSettings] as string) || ""} onChange={(e) => update(key as keyof SiteSettings, e.target.value)} className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900" data-testid={`input-${key}`} />
                  </div>
                ))}
              </div>
            </section>

            {/* Homepage */}
            <section className="bg-white p-6 shadow-sm">
              <h2 className="text-sm font-medium text-stone-900 mb-4 pb-3 border-b border-stone-100">Homepage Content</h2>
              <div className="space-y-4">
                {[
                  { label: "Hero Title", key: "heroTitle" },
                  { label: "Hero Subtitle", key: "heroSubtitle" },
                ].map(({ label, key }) => (
                  <div key={key}>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1">{label}</label>
                    <input value={(form[key as keyof SiteSettings] as string) || ""} onChange={(e) => update(key as keyof SiteSettings, e.target.value)} className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900" data-testid={`input-${key}`} />
                  </div>
                ))}
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1">Brand Story</label>
                  <textarea value={form.brandStory || ""} onChange={(e) => update("brandStory", e.target.value)} rows={4} className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900 resize-none" data-testid="input-brandStory" />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1">Footer Text</label>
                  <input value={form.footerText || ""} onChange={(e) => update("footerText", e.target.value)} className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900" data-testid="input-footerText" />
                </div>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
