import { useState } from "react";
import { Link, useLocation } from "wouter";
import { X, LayoutDashboard, Package, ShoppingCart, Settings, LogOut, Eye, Tag } from "lucide-react";
import { useOrders, updateOrder } from "@/hooks/useOrders";
import { useAuth } from "@/contexts/AuthContext";
import type { Order } from "@/types";

const STATUS_COLORS: Record<string, string> = {
  pending_payment: "bg-yellow-100 text-yellow-800",
  pending_verification: "bg-blue-100 text-blue-800",
  processing: "bg-purple-100 text-purple-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  paid: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
};

function formatStatus(s: string) {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function AdminOrders() {
  const { orders, loading } = useOrders();
  const { logout } = useAuth();
  const [, setLocation] = useLocation();
  const [selected, setSelected] = useState<Order | null>(null);
  const [updating, setUpdating] = useState(false);

  const handleLogout = () => { logout(); setLocation("/"); };

  const handleUpdatePayment = async (id: string, status: Order["paymentStatus"]) => {
    setUpdating(true);
    await updateOrder(id, { paymentStatus: status });
    setUpdating(false);
    if (selected?.id === id) setSelected((o) => o ? { ...o, paymentStatus: status } : o);
  };

  const handleUpdateStatus = async (id: string, status: Order["orderStatus"]) => {
    setUpdating(true);
    await updateOrder(id, { orderStatus: status });
    setUpdating(false);
    if (selected?.id === id) setSelected((o) => o ? { ...o, orderStatus: status } : o);
  };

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
              <div className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm cursor-pointer transition-colors ${href === "/admin/orders" ? "bg-stone-700 text-white" : "text-stone-300 hover:bg-stone-800 hover:text-white"}`}>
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
        <div className="mb-8">
          <h1 className="text-2xl font-light text-stone-900">Orders</h1>
          <p className="text-sm text-stone-500 mt-1">{orders.length} total orders</p>
        </div>

        <div className="bg-white shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-100">
                {["Order ID", "Customer", "Items", "Total", "Payment", "Order Status", "Date", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs text-stone-500 font-normal tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="text-center py-8 text-stone-400">Loading...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-stone-400">No orders yet</td></tr>
              ) : orders.map((order) => (
                <tr key={order.id} className="border-b border-stone-50 hover:bg-stone-50 transition-colors" data-testid={`row-order-${order.id}`}>
                  <td className="px-4 py-3 font-mono text-xs text-stone-500">{order.id.slice(0, 8)}…</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-stone-900 text-xs">{order.customerName}</div>
                    <div className="text-stone-400 text-xs">{order.customerPhone}</div>
                  </td>
                  <td className="px-4 py-3 text-stone-500 text-xs">{order.items.reduce((s, i) => s + i.quantity, 0)} items</td>
                  <td className="px-4 py-3 font-medium text-stone-900">₹{order.total.toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${STATUS_COLORS[order.paymentStatus] || "bg-stone-100 text-stone-600"}`}>
                      {formatStatus(order.paymentStatus)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 text-xs rounded-full ${STATUS_COLORS[order.orderStatus] || "bg-stone-100 text-stone-600"}`}>
                      {formatStatus(order.orderStatus)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-stone-400 text-xs">{new Date(order.createdAt).toLocaleDateString("en-IN")}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => setSelected(order)} className="p-1.5 text-stone-400 hover:text-stone-900 transition-colors" data-testid={`button-view-order-${order.id}`}>
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>

      {/* Order Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-start justify-end bg-black/40">
          <div className="bg-white w-full max-w-lg h-full overflow-y-auto shadow-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium text-stone-900">Order Details</h2>
              <button onClick={() => setSelected(null)} className="text-stone-400 hover:text-stone-900"><X size={18} /></button>
            </div>

            <div className="space-y-5 text-sm">
              <div>
                <p className="text-xs text-stone-400 mb-1">Order ID</p>
                <p className="font-mono text-stone-800">{selected.id}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-stone-400 mb-1">Customer</p>
                  <p className="font-medium text-stone-900">{selected.customerName}</p>
                  <p className="text-stone-500">{selected.customerPhone}</p>
                  {selected.customerEmail && <p className="text-stone-500">{selected.customerEmail}</p>}
                </div>
                <div>
                  <p className="text-xs text-stone-400 mb-1">Delivery Address</p>
                  <p className="text-stone-700">{selected.address}, {selected.city}</p>
                  <p className="text-stone-700">{selected.state} — {selected.postalCode}</p>
                </div>
              </div>

              {/* Items */}
              <div>
                <p className="text-xs text-stone-400 mb-2">Items</p>
                <div className="space-y-2 border border-stone-100 p-3">
                  {selected.items.map((item, i) => (
                    <div key={i} className="flex justify-between text-xs">
                      <span className="text-stone-700">{item.product.name} ({item.selectedSize}/{item.selectedColor}) × {item.quantity}</span>
                      <span className="text-stone-900">₹{((item.product.discountPrice ?? item.product.price) * item.quantity).toLocaleString("en-IN")}</span>
                    </div>
                  ))}
                  <div className="border-t border-stone-100 pt-2 flex justify-between font-medium">
                    <span>Total</span>
                    <span>₹{selected.total.toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>

              {/* Payment info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-stone-400 mb-1">Payment Method</p>
                  <p className="text-stone-800 uppercase text-xs font-medium">{selected.paymentMethod}</p>
                </div>
                {selected.utrNumber && (
                  <div>
                    <p className="text-xs text-stone-400 mb-1">UTR Number</p>
                    <p className="font-mono text-stone-800 text-xs">{selected.utrNumber}</p>
                  </div>
                )}
              </div>

              {/* Update Payment Status */}
              <div>
                <p className="text-xs text-stone-400 mb-2">Update Payment Status</p>
                <div className="flex gap-2 flex-wrap">
                  {(["pending_payment", "pending_verification", "paid", "failed"] as Order["paymentStatus"][]).map((s) => (
                    <button
                      key={s}
                      onClick={() => handleUpdatePayment(selected.id, s)}
                      disabled={updating || selected.paymentStatus === s}
                      className={`px-3 py-1.5 text-xs rounded border transition-colors disabled:opacity-40 ${selected.paymentStatus === s ? "bg-stone-900 text-white border-stone-900" : "border-stone-200 text-stone-600 hover:border-stone-900"}`}
                      data-testid={`button-payment-status-${s}`}
                    >
                      {formatStatus(s)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Update Order Status */}
              <div>
                <p className="text-xs text-stone-400 mb-2">Update Order Status</p>
                <div className="flex gap-2 flex-wrap">
                  {(["pending_payment", "processing", "shipped", "delivered", "cancelled"] as Order["orderStatus"][]).map((s) => (
                    <button
                      key={s}
                      onClick={() => handleUpdateStatus(selected.id, s)}
                      disabled={updating || selected.orderStatus === s}
                      className={`px-3 py-1.5 text-xs rounded border transition-colors disabled:opacity-40 ${selected.orderStatus === s ? "bg-stone-900 text-white border-stone-900" : "border-stone-200 text-stone-600 hover:border-stone-900"}`}
                      data-testid={`button-order-status-${s}`}
                    >
                      {formatStatus(s)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
