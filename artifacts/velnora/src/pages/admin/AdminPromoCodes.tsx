import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Package, ShoppingCart, Settings, LogOut,
  Tag, Plus, Pencil, Trash2, Check, X, ToggleLeft, ToggleRight
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { usePromoCodes, addPromoCode, updatePromoCode, deletePromoCode } from "@/hooks/usePromoCodes";
import type { PromoCode } from "@/types";

const SIDEBAR = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/promo-codes", label: "Promo Codes", icon: Tag },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

const EMPTY_FORM = {
  code: "",
  description: "",
  discountType: "percentage" as "percentage" | "fixed",
  discountValue: 10,
  minOrderAmount: 0,
  usageLimit: 0,
  active: true,
};

export default function AdminPromoCodes() {
  const { logout } = useAuth();
  const [, setLocation] = useLocation();
  const { promoCodes, loading } = usePromoCodes();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const update = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  const openCreate = () => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (p: PromoCode) => {
    setEditId(p.id);
    setForm({
      code: p.code,
      description: p.description,
      discountType: p.discountType,
      discountValue: p.discountValue,
      minOrderAmount: p.minOrderAmount ?? 0,
      usageLimit: p.usageLimit ?? 0,
      active: p.active,
    });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!form.code.trim()) return;
    setSaving(true);
    try {
      const payload = {
        code: form.code.toUpperCase().trim(),
        description: form.description,
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount) || undefined,
        usageLimit: Number(form.usageLimit) || undefined,
        active: form.active,
      };
      if (editId) {
        await updatePromoCode(editId, payload);
      } else {
        await addPromoCode({ ...payload, usageCount: 0, createdAt: Date.now() });
      }
      setShowForm(false);
      setEditId(null);
    } catch {
      alert("Failed to save promo code.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    await deletePromoCode(id);
    setDeleteId(null);
  };

  const handleToggleActive = async (p: PromoCode) => {
    await updatePromoCode(p.id, { active: !p.active });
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
          {SIDEBAR.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}>
              <div className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm cursor-pointer transition-colors ${href === "/admin/promo-codes" ? "bg-stone-700 text-white" : "text-stone-300 hover:bg-stone-800 hover:text-white"}`}>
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

      <main className="flex-1 p-8 overflow-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-light text-stone-900">Promo Codes</h1>
            <p className="text-sm text-stone-500 mt-1">Create and manage discount coupons</p>
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-stone-900 text-white px-5 py-2.5 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors"
          >
            <Plus size={14} /> New Code
          </button>
        </div>

        {loading ? (
          <div className="text-center py-20 text-stone-400">Loading...</div>
        ) : promoCodes.length === 0 ? (
          <div className="bg-white shadow-sm p-16 text-center">
            <Tag size={40} className="mx-auto text-stone-200 mb-4" />
            <p className="text-stone-500 text-sm mb-2">No promo codes yet</p>
            <p className="text-stone-400 text-xs mb-6">Create your first discount code to offer customers special deals.</p>
            <button onClick={openCreate} className="bg-stone-900 text-white px-6 py-2.5 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors">
              Create First Code
            </button>
          </div>
        ) : (
          <div className="bg-white shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-stone-50 border-b border-stone-100">
                <tr>
                  {["Code", "Discount", "Min Order", "Usage", "Status", "Actions"].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs tracking-widest uppercase text-stone-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {promoCodes.map((p) => (
                  <tr key={p.id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-mono font-semibold text-stone-900 text-sm tracking-wider">{p.code}</p>
                      {p.description && <p className="text-xs text-stone-400 mt-0.5">{p.description}</p>}
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center bg-amber-50 text-amber-800 text-xs font-semibold px-2.5 py-1 rounded">
                        {p.discountType === "percentage" ? `${p.discountValue}% OFF` : `₹${p.discountValue} OFF`}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-stone-600">
                      {p.minOrderAmount ? `₹${p.minOrderAmount.toLocaleString("en-IN")}` : "—"}
                    </td>
                    <td className="px-5 py-4 text-sm text-stone-600">
                      {p.usageCount}{p.usageLimit ? ` / ${p.usageLimit}` : ""}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => handleToggleActive(p)}
                        className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${p.active ? "text-green-700" : "text-stone-400"}`}
                      >
                        {p.active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                        {p.active ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => openEdit(p)} className="p-1.5 text-stone-400 hover:text-stone-900 transition-colors">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => setDeleteId(p.id)} className="p-1.5 text-stone-400 hover:text-red-600 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Create / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-stone-100">
              <h2 className="text-sm font-medium text-stone-900 tracking-wide">{editId ? "Edit Promo Code" : "New Promo Code"}</h2>
              <button onClick={() => setShowForm(false)} className="text-stone-400 hover:text-stone-900"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Promo Code *</label>
                <input
                  value={form.code}
                  onChange={(e) => update("code", e.target.value.toUpperCase())}
                  placeholder="e.g. WELCOME20"
                  className="w-full border border-stone-200 px-3 py-2.5 text-sm font-mono uppercase tracking-wider focus:outline-none focus:border-stone-900"
                />
              </div>
              <div>
                <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Description</label>
                <input
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  placeholder="e.g. Welcome discount for new customers"
                  className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Discount Type</label>
                  <select
                    value={form.discountType}
                    onChange={(e) => update("discountType", e.target.value)}
                    className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 bg-white"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">
                    {form.discountType === "percentage" ? "Discount %" : "Discount ₹"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={form.discountType === "percentage" ? 100 : undefined}
                    value={form.discountValue}
                    onChange={(e) => update("discountValue", e.target.value)}
                    className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Min Order (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.minOrderAmount}
                    onChange={(e) => update("minOrderAmount", e.target.value)}
                    placeholder="0 = no minimum"
                    className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Usage Limit</label>
                  <input
                    type="number"
                    min={0}
                    value={form.usageLimit}
                    onChange={(e) => update("usageLimit", e.target.value)}
                    placeholder="0 = unlimited"
                    className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => update("active", !form.active)}
                  className={`relative w-10 h-5 rounded-full transition-colors ${form.active ? "bg-stone-900" : "bg-stone-200"}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${form.active ? "left-5.5" : "left-0.5"}`} />
                </button>
                <span className="text-sm text-stone-700">{form.active ? "Active — visible to customers" : "Inactive — hidden from customers"}</span>
              </div>
            </div>
            <div className="flex gap-3 p-6 pt-0">
              <button onClick={() => setShowForm(false)} className="flex-1 border border-stone-200 py-3 text-xs tracking-widest uppercase hover:border-stone-900 transition-colors">
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !form.code.trim()}
                className="flex-1 bg-stone-900 text-white py-3 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving ? "Saving..." : <><Check size={14} /> {editId ? "Update Code" : "Create Code"}</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-sm p-6 shadow-2xl">
            <h2 className="text-base font-medium text-stone-900 mb-2">Delete Promo Code?</h2>
            <p className="text-sm text-stone-500 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 border border-stone-200 py-2.5 text-xs tracking-widest uppercase">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 bg-red-600 text-white py-2.5 text-xs tracking-widest uppercase hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
