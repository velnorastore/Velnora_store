import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import { Search, Package, Truck, CheckCircle, Clock, XCircle, ArrowLeft } from "lucide-react";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Order } from "@/types";

const STATUS_STEPS = [
  { key: "pending_payment", label: "Order Placed", icon: Clock },
  { key: "pending_verification", label: "Payment Verification", icon: Clock },
  { key: "processing", label: "Processing", icon: Package },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle },
];

const STATUS_INDEX: Record<string, number> = {
  pending_payment: 0,
  pending_verification: 1,
  processing: 2,
  shipped: 3,
  delivered: 4,
  cancelled: -1,
};

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default function OrderTrackingPage() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);

  const [orderId, setOrderId] = useState(params.get("id") || "");
  const [phone, setPhone] = useState(params.get("phone") || "");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim()) return;
    setLoading(true);
    setError("");
    setOrder(null);
    setSearched(true);

    try {
      const docRef = doc(db, "orders", orderId.trim());
      const snap = await getDoc(docRef);

      if (!snap.exists()) {
        setError("Order not found. Please check your Order ID.");
        return;
      }

      const data = { id: snap.id, ...snap.data() } as Order;

      if (phone.trim()) {
        const normalizedPhone = phone.trim().replace(/\s/g, "");
        const normalizedOrderPhone = data.customerPhone.replace(/\s/g, "");
        if (!normalizedOrderPhone.endsWith(normalizedPhone.slice(-10)) && !normalizedPhone.endsWith(normalizedOrderPhone.slice(-10))) {
          setError("Phone number doesn't match this order. Please verify your details.");
          return;
        }
      }

      setOrder(data);
    } catch (err) {
      console.error(err);
      setError("Unable to fetch order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const stepIdx = order ? (STATUS_INDEX[order.orderStatus] ?? 0) : -1;
  const isCancelled = order?.orderStatus === "cancelled";

  return (
    <div className="pt-16 min-h-screen bg-stone-50">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <button onClick={() => setLocation("/")} className="flex items-center gap-2 text-stone-400 hover:text-stone-900 text-xs tracking-widest uppercase mb-8 transition-colors">
          <ArrowLeft size={14} /> Back to Home
        </button>

        <div className="mb-10">
          <h1 className="text-3xl font-light text-stone-900 mb-2">Track Your Order</h1>
          <p className="text-stone-500 text-sm">Enter your Order ID to see the current status of your delivery.</p>
        </div>

        <form onSubmit={handleSearch} className="bg-white p-6 shadow-sm mb-8">
          <div className="space-y-4">
            <div>
              <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Order ID *</label>
              <input
                required
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="Paste your Order ID here"
                className="w-full border border-stone-200 px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-stone-900 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Phone Number (optional, for verification)</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 XXXXX XXXXX"
                type="tel"
                className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-stone-900 text-white py-3.5 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Search size={14} />
              {loading ? "Searching..." : "Track Order"}
            </button>
          </div>
        </form>

        {error && (
          <div className="bg-red-50 border border-red-100 p-4 text-sm text-red-700 flex items-start gap-3 mb-6">
            <XCircle size={16} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        {order && (
          <div className="bg-white shadow-sm">
            {/* Order Header */}
            <div className="p-6 border-b border-stone-100">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-stone-400 mb-1">Order ID</p>
                  <p className="font-mono text-sm text-stone-900 font-medium">{order.id}</p>
                </div>
                <div>
                  <p className="text-xs text-stone-400 mb-1">Placed On</p>
                  <p className="text-sm text-stone-700">{formatDate(order.createdAt)}</p>
                </div>
                <div>
                  <p className="text-xs text-stone-400 mb-1">Total</p>
                  <p className="text-sm font-medium text-stone-900">₹{order.total.toLocaleString("en-IN")}</p>
                </div>
              </div>
            </div>

            {/* Status Timeline */}
            <div className="p-6 border-b border-stone-100">
              <h2 className="text-xs tracking-widest uppercase text-stone-500 mb-6">Order Status</h2>

              {isCancelled ? (
                <div className="flex items-center gap-3 text-red-600">
                  <XCircle size={20} />
                  <span className="font-medium">Order Cancelled</span>
                </div>
              ) : (
                <div className="space-y-0">
                  {STATUS_STEPS.map((step, idx) => {
                    const isCompleted = idx <= stepIdx;
                    const isCurrent = idx === stepIdx;
                    const Icon = step.icon;
                    return (
                      <div key={step.key} className="flex items-start gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isCompleted ? "bg-stone-900 text-white" : "bg-stone-100 text-stone-400"}`}>
                            <Icon size={14} />
                          </div>
                          {idx < STATUS_STEPS.length - 1 && (
                            <div className={`w-0.5 h-8 ${isCompleted && idx < stepIdx ? "bg-stone-900" : "bg-stone-100"}`} />
                          )}
                        </div>
                        <div className="pb-6">
                          <p className={`text-sm font-medium ${isCompleted ? "text-stone-900" : "text-stone-400"}`}>{step.label}</p>
                          {isCurrent && <p className="text-xs text-stone-500 mt-0.5">Current status</p>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Delivery Info */}
            <div className="p-6 border-b border-stone-100">
              <h2 className="text-xs tracking-widest uppercase text-stone-500 mb-4">Delivery Address</h2>
              <p className="text-sm text-stone-700 font-medium">{order.customerName}</p>
              <p className="text-sm text-stone-600">{order.address}</p>
              <p className="text-sm text-stone-600">{order.city}, {order.state} — {order.postalCode}</p>
              <p className="text-sm text-stone-500 mt-1">{order.customerPhone}</p>
            </div>

            {/* Payment Info */}
            <div className="p-6 border-b border-stone-100">
              <h2 className="text-xs tracking-widest uppercase text-stone-500 mb-4">Payment</h2>
              <div className="flex items-center gap-4">
                <div>
                  <p className="text-xs text-stone-400">Method</p>
                  <p className="text-sm text-stone-700">{order.paymentMethod === "cod" ? "Cash on Delivery" : "UPI"}</p>
                </div>
                <div>
                  <p className="text-xs text-stone-400">Status</p>
                  <p className={`text-sm font-medium ${order.paymentStatus === "paid" ? "text-green-700" : order.paymentStatus === "pending_verification" ? "text-blue-700" : "text-amber-700"}`}>
                    {order.paymentStatus.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
                  </p>
                </div>
                {order.utrNumber && (
                  <div>
                    <p className="text-xs text-stone-400">UTR</p>
                    <p className="text-sm font-mono text-stone-700">{order.utrNumber}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Items */}
            <div className="p-6">
              <h2 className="text-xs tracking-widest uppercase text-stone-500 mb-4">Items Ordered</h2>
              <div className="space-y-3">
                {order.items.map((item, i) => {
                  const price = item.product.discountPrice ?? item.product.price;
                  return (
                    <div key={i} className="flex items-start gap-3">
                      {item.product.images[0] && (
                        <img src={item.product.images[0]} alt={item.product.name} className="w-14 h-14 object-cover border border-stone-100 shrink-0" />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-stone-800 font-medium truncate">{item.product.name}</p>
                        <p className="text-xs text-stone-500">{item.selectedSize && `Size: ${item.selectedSize} · `}{item.selectedColor} · Qty: {item.quantity}</p>
                      </div>
                      <p className="text-sm text-stone-900 whitespace-nowrap">₹{(price * item.quantity).toLocaleString("en-IN")}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {searched && !order && !error && !loading && (
          <div className="text-center py-12 text-stone-400">
            <Package size={40} className="mx-auto mb-3 opacity-40" />
            <p className="text-sm">No order found with that ID.</p>
          </div>
        )}
      </div>
    </div>
  );
}
