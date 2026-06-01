import { useState, useRef } from "react";
import { Link } from "wouter";
import { Plus, Pencil, Trash2, X, Upload, LayoutDashboard, Package, ShoppingCart, Settings, LogOut, Tag } from "lucide-react";
import { useProducts, addProduct, updateProduct, deleteProduct } from "@/hooks/useProducts";
import { useAuth } from "@/contexts/AuthContext";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "@/lib/firebase";
import type { Product } from "@/types";
import { useLocation } from "wouter";

const CATEGORIES = ["Dresses", "Tops", "Bottoms", "Outerwear", "Accessories", "Other"];
const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const COLORS = ["Black", "White", "Beige", "Navy", "Brown", "Ivory", "Grey", "Sage", "Pink", "Red"];

type ProductForm = Omit<Product, "id" | "createdAt">;

const EMPTY_FORM: ProductForm = {
  name: "",
  description: "",
  price: 0,
  discountPrice: undefined,
  images: [],
  sizes: [],
  colors: [],
  stockQuantity: 0,
  category: "Dresses",
  featured: false,
  newArrival: false,
  bestSeller: false,
};

export default function AdminProducts() {
  const { products, loading } = useProducts();
  const { logout } = useAuth();
  const [, setLocation] = useLocation();
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const update = (k: keyof ProductForm, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  const toggleArr = (key: "sizes" | "colors", val: string) => {
    setForm((f) => ({
      ...f,
      [key]: (f[key] as string[]).includes(val)
        ? (f[key] as string[]).filter((x) => x !== val)
        : [...(f[key] as string[]), val],
    }));
  };

  const openAdd = () => { setForm(EMPTY_FORM); setEditId(null); setShowForm(true); };
  const openEdit = (p: Product) => {
    setForm({ name: p.name, description: p.description, price: p.price, discountPrice: p.discountPrice, images: p.images, sizes: p.sizes, colors: p.colors, stockQuantity: p.stockQuantity, category: p.category, featured: p.featured, newArrival: p.newArrival, bestSeller: p.bestSeller });
    setEditId(p.id);
    setShowForm(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of files) {
        const storageRef = ref(storage, `products/${Date.now()}_${file.name}`);
        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);
        urls.push(url);
      }
      setForm((f) => ({ ...f, images: [...f.images, ...urls] }));
    } catch (err) {
      console.error("Upload failed", err);
      alert("Image upload failed. Check Firebase Storage rules.");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (i: number) => setForm((f) => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }));

  const handleSave = async () => {
    if (!form.name || form.price <= 0) return;
    setSaving(true);
    try {
      if (editId) {
        await updateProduct(editId, form);
      } else {
        await addProduct(form);
      }
      setShowForm(false);
    } catch (err) {
      console.error(err);
      alert("Save failed. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    await deleteProduct(id);
  };

  const handleLogout = () => { logout(); setLocation("/"); };

  return (
    <div className="flex min-h-screen bg-stone-50">
      {/* Sidebar */}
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
              <div className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm cursor-pointer transition-colors ${href === "/admin/products" ? "bg-stone-700 text-white" : "text-stone-300 hover:bg-stone-800 hover:text-white"}`}>
                <Icon size={16} />{label}
              </div>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-stone-700">
          <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 w-full text-stone-400 hover:text-white transition-colors text-sm">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-light text-stone-900">Products</h1>
            <p className="text-sm text-stone-500 mt-1">{products.length} products in store</p>
          </div>
          <button onClick={openAdd} className="flex items-center gap-2 bg-stone-900 text-white px-5 py-2.5 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors" data-testid="button-add-product">
            <Plus size={14} /> Add Product
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => <div key={i} className="animate-pulse bg-stone-100 h-60" />)}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white">
            <Package size={40} className="mx-auto text-stone-200 mb-4" />
            <p className="text-stone-400">No products yet. Add your first product!</p>
          </div>
        ) : (
          <div className="bg-white shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100">
                  {["Image", "Name", "Category", "Price", "Stock", "Tags", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs text-stone-500 font-normal tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-b border-stone-50 hover:bg-stone-50 transition-colors" data-testid={`row-product-${p.id}`}>
                    <td className="px-4 py-3">
                      <div className="w-12 h-14 overflow-hidden bg-stone-100">
                        {p.images[0] ? <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" /> : <div className="w-full h-full" />}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-stone-900 max-w-xs truncate">{p.name}</td>
                    <td className="px-4 py-3 text-stone-500 text-xs">{p.category}</td>
                    <td className="px-4 py-3 text-stone-900">
                      <div>₹{(p.discountPrice ?? p.price).toLocaleString("en-IN")}</div>
                      {p.discountPrice && <div className="text-xs text-stone-400 line-through">₹{p.price.toLocaleString("en-IN")}</div>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs ${p.stockQuantity > 0 ? "text-green-600" : "text-red-500"}`}>{p.stockQuantity}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {p.featured && <span className="text-[9px] px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded">Featured</span>}
                        {p.newArrival && <span className="text-[9px] px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded">New</span>}
                        {p.bestSeller && <span className="text-[9px] px-1.5 py-0.5 bg-purple-100 text-purple-800 rounded">Best</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(p)} className="p-1.5 text-stone-400 hover:text-stone-900 transition-colors" data-testid={`button-edit-${p.id}`}><Pencil size={14} /></button>
                        <button onClick={() => handleDelete(p.id)} className="p-1.5 text-stone-400 hover:text-red-500 transition-colors" data-testid={`button-delete-${p.id}`}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Product Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-end bg-black/40">
          <div className="bg-white w-full max-w-lg h-full overflow-y-auto shadow-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium text-stone-900">{editId ? "Edit Product" : "New Product"}</h2>
              <button onClick={() => setShowForm(false)} className="text-stone-400 hover:text-stone-900"><X size={18} /></button>
            </div>

            <div className="space-y-4">
              {/* Images */}
              <div>
                <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">Images</label>
                <div className="flex gap-2 flex-wrap mb-2">
                  {form.images.map((url, i) => (
                    <div key={i} className="relative w-16 h-20 overflow-hidden bg-stone-100">
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      <button onClick={() => removeImage(i)} className="absolute top-0.5 right-0.5 bg-black/60 text-white rounded-full p-0.5"><X size={10} /></button>
                    </div>
                  ))}
                  <button onClick={() => fileRef.current?.click()} disabled={uploading} className="w-16 h-20 border-2 border-dashed border-stone-200 flex flex-col items-center justify-center text-stone-300 hover:border-stone-400 transition-colors" data-testid="button-upload-image">
                    {uploading ? <div className="w-4 h-4 border-2 border-stone-400 border-t-transparent rounded-full animate-spin" /> : <><Upload size={14} /><span className="text-[9px] mt-1">Upload</span></>}
                  </button>
                </div>
                <input ref={fileRef} type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
              </div>

              {[
                { label: "Product Name *", key: "name", type: "text" },
                { label: "Price (₹) *", key: "price", type: "number" },
                { label: "Discount Price (₹)", key: "discountPrice", type: "number" },
                { label: "Stock Quantity *", key: "stockQuantity", type: "number" },
              ].map(({ label, key, type }) => (
                <div key={key}>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1">{label}</label>
                  <input
                    type={type}
                    value={(form[key as keyof ProductForm] as string | number) ?? ""}
                    onChange={(e) => update(key as keyof ProductForm, type === "number" ? Number(e.target.value) || undefined : e.target.value)}
                    className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900 transition-colors"
                    data-testid={`input-${key}`}
                  />
                </div>
              ))}

              <div>
                <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  rows={3}
                  className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900 transition-colors resize-none"
                  data-testid="input-description"
                />
              </div>

              <div>
                <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1">Category</label>
                <select value={form.category} onChange={(e) => update("category", e.target.value)} className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none bg-white" data-testid="select-category">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">Sizes</label>
                <div className="flex gap-2 flex-wrap">
                  {SIZES.map((s) => (
                    <button key={s} type="button" onClick={() => toggleArr("sizes", s)} className={`w-10 h-10 text-xs border transition-colors ${form.sizes.includes(s) ? "bg-stone-900 text-white border-stone-900" : "border-stone-200 text-stone-600"}`} data-testid={`toggle-size-${s}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">Colors</label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map((c) => (
                    <button key={c} type="button" onClick={() => toggleArr("colors", c)} className={`px-2 py-1 text-xs border transition-colors ${form.colors.includes(c) ? "bg-stone-900 text-white border-stone-900" : "border-stone-200 text-stone-600"}`} data-testid={`toggle-color-${c}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-xs tracking-widest uppercase text-stone-500 mb-2">Tags</label>
                <div className="flex gap-4">
                  {[
                    { key: "featured", label: "Featured" },
                    { key: "newArrival", label: "New Arrival" },
                    { key: "bestSeller", label: "Best Seller" },
                  ].map(({ key, label }) => (
                    <label key={key} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!(form[key as keyof ProductForm])}
                        onChange={(e) => update(key as keyof ProductForm, e.target.checked)}
                        data-testid={`checkbox-${key}`}
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </div>

              <button
                onClick={handleSave}
                disabled={saving || !form.name || form.price <= 0}
                className="w-full bg-stone-900 text-white py-3.5 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors disabled:opacity-50 mt-2"
                data-testid="button-save-product"
              >
                {saving ? "Saving..." : editId ? "Update Product" : "Add Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
