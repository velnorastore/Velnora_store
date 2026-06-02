import { useState } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, Package, ShoppingCart, Settings, LogOut, Star, Trash2, Eye, EyeOff, Search, Tag, MessageSquare } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useReviews, approveReview, deleteReview } from "@/hooks/useReviews";

const SIDEBAR = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/promo-codes", label: "Promo Codes", icon: Tag },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function StarDisplay({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} size={12} fill={rating >= s ? "currentColor" : "none"} className={rating >= s ? "text-amber-400" : "text-stone-200"} />
      ))}
    </div>
  );
}

export default function AdminReviews() {
  const { logout } = useAuth();
  const [, setLocation] = useLocation();
  const { reviews, loading } = useReviews();
  const [search, setSearch] = useState("");
  const [filterRating, setFilterRating] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const filtered = reviews
    .filter((r) => {
      if (filterRating && r.rating !== filterRating) return false;
      if (search) {
        const s = search.toLowerCase();
        return r.customerName.toLowerCase().includes(s) ||
          r.comment.toLowerCase().includes(s) ||
          r.productName.toLowerCase().includes(s);
      }
      return true;
    });

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this review? This cannot be undone.")) return;
    setDeletingId(id);
    try { await deleteReview(id); }
    catch { alert("Failed to delete review."); }
    finally { setDeletingId(null); }
  };

  const handleToggleApproval = async (id: string, current: boolean) => {
    setTogglingId(id);
    try { await approveReview(id, !current); }
    catch { alert("Failed to update review."); }
    finally { setTogglingId(null); }
  };

  const stats = {
    total: reviews.length,
    approved: reviews.filter((r) => r.approved).length,
    avg: reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "—",
  };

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
              <div className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm cursor-pointer transition-colors ${href === "/admin/reviews" ? "bg-stone-700 text-white" : "text-stone-300 hover:bg-stone-800 hover:text-white"}`}>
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
      <main className="flex-1 p-8 overflow-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-light text-stone-900">Customer Reviews</h1>
          <p className="text-sm text-stone-500 mt-1">Manage and moderate product reviews</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Total Reviews", value: stats.total },
            { label: "Published", value: stats.approved },
            { label: "Avg Rating", value: stats.avg },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white p-4 shadow-sm">
              <p className="text-xs tracking-widest uppercase text-stone-400 mb-1">{label}</p>
              <p className="text-2xl font-light text-stone-900">{value}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-5">
          <div className="relative flex-1 min-w-48">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reviews, products, customers..."
              className="w-full border border-stone-200 pl-8 pr-3 py-2 text-sm focus:outline-none focus:border-stone-900 bg-white"
            />
          </div>
          <div className="flex gap-1">
            <button onClick={() => setFilterRating(null)} className={`px-3 py-2 text-xs border transition-colors ${!filterRating ? "bg-stone-900 text-white border-stone-900" : "border-stone-200 text-stone-600 hover:border-stone-900"}`}>
              All
            </button>
            {[5, 4, 3, 2, 1].map((r) => (
              <button key={r} onClick={() => setFilterRating(filterRating === r ? null : r)}
                className={`px-3 py-2 text-xs border transition-colors flex items-center gap-1 ${filterRating === r ? "bg-stone-900 text-white border-stone-900" : "border-stone-200 text-stone-600 hover:border-stone-900"}`}>
                {r}<Star size={10} fill="currentColor" />
              </button>
            ))}
          </div>
        </div>

        {/* Reviews table */}
        {loading ? (
          <div className="text-center py-20 text-stone-400">Loading reviews...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 bg-white shadow-sm">
            <MessageSquare size={36} className="mx-auto text-stone-200 mb-3" />
            <p className="text-stone-400 text-sm">{search || filterRating ? "No reviews match your filters." : "No reviews yet."}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((review) => (
              <div key={review.id} className={`bg-white shadow-sm p-5 border-l-4 ${review.approved ? "border-green-400" : "border-stone-200"}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-3 mb-1">
                      <p className="text-sm font-medium text-stone-900">{review.customerName}</p>
                      <StarDisplay rating={review.rating} />
                      <span className={`text-[10px] px-2 py-0.5 font-medium uppercase tracking-wider ${review.approved ? "bg-green-100 text-green-700" : "bg-stone-100 text-stone-500"}`}>
                        {review.approved ? "Published" : "Hidden"}
                      </span>
                    </div>
                    <p className="text-xs text-stone-400 mb-2">
                      On: <span className="text-stone-600">{review.productName}</span> ·{" "}
                      {new Date(review.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                    <p className="text-sm text-stone-600 leading-relaxed">{review.comment}</p>
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={() => handleToggleApproval(review.id, review.approved)}
                      disabled={togglingId === review.id}
                      title={review.approved ? "Hide review" : "Publish review"}
                      className="p-2 border border-stone-200 text-stone-500 hover:border-stone-900 hover:text-stone-900 transition-colors disabled:opacity-40"
                    >
                      {review.approved ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button
                      onClick={() => handleDelete(review.id)}
                      disabled={deletingId === review.id}
                      title="Delete review"
                      className="p-2 border border-stone-200 text-stone-400 hover:border-red-500 hover:text-red-600 transition-colors disabled:opacity-40"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
