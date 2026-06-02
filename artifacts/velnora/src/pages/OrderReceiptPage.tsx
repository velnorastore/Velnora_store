import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ArrowLeft, Printer, CheckCircle, Package } from "lucide-react";
import type { Order } from "@/types";

function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString("en-IN", {
    day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function OrderReceiptPage() {
  const [, setLocation] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const orderId = params.get("id") ?? "";

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) { setLoading(false); return; }
    getDoc(doc(db, "orders", orderId)).then((snap) => {
      if (snap.exists()) setOrder({ id: snap.id, ...snap.data() } as Order);
      else setError("Order not found.");
    }).catch(() => setError("Could not load receipt.")).finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-stone-900 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-stone-400 text-sm">Loading receipt...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Package size={40} className="mx-auto text-stone-200 mb-3" />
          <p className="text-stone-500 mb-4">{error || "No order ID provided."}</p>
          <button onClick={() => setLocation("/track-order")} className="text-xs tracking-widest uppercase underline">Track an Order</button>
        </div>
      </div>
    );
  }

  const subtotal = order.subtotal ?? order.total;
  const shippingFee = order.shippingFee ?? 0;
  const discount = order.discountAmount ?? 0;

  return (
    <div className="min-h-screen bg-stone-50 print:bg-white">
      {/* Screen-only controls */}
      <div className="print:hidden max-w-2xl mx-auto px-4 pt-8 pb-4 flex items-center justify-between">
        <button
          onClick={() => setLocation(`/track-order?id=${order.id}`)}
          className="flex items-center gap-2 text-stone-400 hover:text-stone-900 text-xs tracking-widest uppercase transition-colors"
        >
          <ArrowLeft size={14} /> Back to Tracking
        </button>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-stone-900 text-white px-5 py-2.5 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors"
        >
          <Printer size={14} /> Print Receipt
        </button>
      </div>

      {/* Receipt */}
      <div className="max-w-2xl mx-auto px-4 pb-12 print:p-8">
        <div className="bg-white shadow-sm print:shadow-none">

          {/* Header */}
          <div className="p-8 border-b border-stone-100 flex items-start justify-between">
            <div>
              <p className="text-3xl font-light tracking-[0.3em] text-stone-900">VELNORA</p>
              <p className="text-xs text-stone-400 mt-1 tracking-wider">ORDER RECEIPT</p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 justify-end mb-1">
                <CheckCircle size={16} className="text-green-600" />
                <p className="text-sm font-medium text-green-700">Order Confirmed</p>
              </div>
              <p className="text-xs text-stone-400">{formatDate(order.createdAt)}</p>
            </div>
          </div>

          {/* Order ID */}
          <div className="px-8 py-4 bg-stone-50 border-b border-stone-100">
            <div className="flex items-center justify-between">
              <p className="text-xs tracking-widest uppercase text-stone-400">Order ID</p>
              <p className="font-mono text-sm font-semibold text-stone-900">{order.id}</p>
            </div>
          </div>

          {/* Customer & Delivery */}
          <div className="p-8 border-b border-stone-100 grid sm:grid-cols-2 gap-8">
            <div>
              <p className="text-xs tracking-widest uppercase text-stone-400 mb-3">Bill To</p>
              <p className="text-sm font-semibold text-stone-900">{order.customerName}</p>
              {order.customerEmail && <p className="text-xs text-stone-500 mt-0.5">{order.customerEmail}</p>}
              <p className="text-xs text-stone-500 mt-0.5">{order.customerPhone}</p>
            </div>
            <div>
              <p className="text-xs tracking-widest uppercase text-stone-400 mb-3">Deliver To</p>
              <p className="text-sm text-stone-700">{order.address}</p>
              <p className="text-sm text-stone-700">{order.city}, {order.state}</p>
              <p className="text-sm text-stone-700">PIN: {order.postalCode}</p>
            </div>
          </div>

          {/* Payment */}
          <div className="px-8 py-4 border-b border-stone-100 flex flex-wrap gap-8">
            <div>
              <p className="text-xs tracking-widests uppercase text-stone-400 mb-1">Payment Method</p>
              <p className="text-sm text-stone-700 font-medium">{order.paymentMethod === "cod" ? "Cash on Delivery" : "UPI"}</p>
            </div>
            <div>
              <p className="text-xs tracking-widests uppercase text-stone-400 mb-1">Status</p>
              <p className={`text-sm font-medium ${
                order.paymentStatus === "paid" ? "text-green-700" :
                order.paymentStatus === "pending_verification" ? "text-blue-700" :
                "text-amber-700"
              }`}>
                {order.paymentStatus === "paid" ? "Paid" :
                 order.paymentStatus === "pending_verification" ? "Under Verification" :
                 order.paymentMethod === "cod" ? "Pay on Delivery" : "Pending"}
              </p>
            </div>
            {order.utrNumber && (
              <div>
                <p className="text-xs tracking-widests uppercase text-stone-400 mb-1">UTR</p>
                <p className="text-sm font-mono text-stone-700">{order.utrNumber}</p>
              </div>
            )}
          </div>

          {/* Items table */}
          <div className="p-8 border-b border-stone-100">
            <p className="text-xs tracking-widests uppercase text-stone-400 mb-4">Items</p>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100">
                  <th className="text-left pb-2 text-xs tracking-widest uppercase text-stone-400 font-normal">Product</th>
                  <th className="text-center pb-2 text-xs tracking-widest uppercase text-stone-400 font-normal">Qty</th>
                  <th className="text-right pb-2 text-xs tracking-widest uppercase text-stone-400 font-normal">Amount</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, i) => {
                  const price = item.product.discountPrice ?? item.product.price;
                  return (
                    <tr key={i} className="border-b border-stone-50">
                      <td className="py-3 pr-4">
                        <p className="font-medium text-stone-900">{item.product.name}</p>
                        <p className="text-xs text-stone-400 mt-0.5">
                          {item.selectedSize && `Size: ${item.selectedSize}`}
                          {item.selectedSize && item.selectedColor && " · "}
                          {item.selectedColor}
                          {" · "}₹{price.toLocaleString("en-IN")} each
                        </p>
                      </td>
                      <td className="py-3 text-center text-stone-700">{item.quantity}</td>
                      <td className="py-3 text-right font-medium text-stone-900">₹{(price * item.quantity).toLocaleString("en-IN")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="px-8 py-6 border-b border-stone-100">
            <div className="max-w-xs ml-auto space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">Subtotal</span>
                <span className="text-stone-700">₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-green-700">Discount {order.promoCode ? `(${order.promoCode})` : ""}</span>
                  <span className="text-green-700 font-medium">−₹{discount.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">Shipping</span>
                {shippingFee === 0
                  ? <span className="text-green-600 font-medium">Free</span>
                  : <span className="text-stone-700">₹{shippingFee.toLocaleString("en-IN")}</span>
                }
              </div>
              <div className="flex justify-between font-bold text-stone-900 text-base pt-2 border-t border-stone-200">
                <span>Total</span>
                <span>₹{order.total.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          {/* Footer note */}
          <div className="p-8 text-center">
            <p className="text-xs tracking-widests uppercase text-stone-400 mb-1">Thank You for Shopping with VELNORA</p>
            <p className="text-xs text-stone-400 mt-1">
              Questions? Contact us at{" "}
              <a href="mailto:support@velnora.com" className="underline hover:text-stone-900">support@velnora.com</a>
            </p>
            <p className="text-xs text-stone-300 mt-4">
              Track your order at velnora.com/track-order
            </p>
          </div>
        </div>
      </div>

      {/* Print styles */}
      <style>{`
        @media print {
          @page { margin: 1cm; size: A4; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>
    </div>
  );
}
