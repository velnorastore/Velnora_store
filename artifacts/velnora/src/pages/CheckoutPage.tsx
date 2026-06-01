import { useState } from "react";
import { useLocation } from "wouter";
import { Copy, Check, ExternalLink, ShoppingBag, MessageCircle } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useSettings } from "@/hooks/useSettings";
import { createOrder } from "@/hooks/useOrders";
import type { Order } from "@/types";

type Step = "details" | "payment" | "confirmation";

function sendWhatsAppNotification(adminPhone: string, orderId: string, customerName: string, total: number, paymentMethod: string, items: number) {
  const phone = adminPhone.replace(/[^0-9]/g, "");
  if (!phone) return;
  const msg = `🛍️ *New VELNORA Order!*\n\nOrder ID: ${orderId}\nCustomer: ${customerName}\nItems: ${items}\nTotal: ₹${total.toLocaleString("en-IN")}\nPayment: ${paymentMethod === "cod" ? "Cash on Delivery" : "UPI"}\n\nCheck admin panel for details.`;
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank");
}

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const { settings } = useSettings();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<Step>("details");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "upi">("upi");
  const [utrNumber, setUtrNumber] = useState("");
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState("");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    landmark: "",
    city: "",
    state: "",
    postalCode: "",
  });

  const update = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const upiLink = `upi://pay?pa=${encodeURIComponent(settings.upiId)}&pn=VELNORA&cu=INR&am=${total}`;

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(settings.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep("payment");
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const orderData: Omit<Order, "id"> = {
        customerName: form.name,
        customerPhone: form.phone,
        customerEmail: form.email,
        address: `${form.address}${form.landmark ? ", " + form.landmark : ""}`,
        city: form.city,
        state: form.state,
        postalCode: form.postalCode,
        items,
        total,
        paymentMethod,
        utrNumber: paymentMethod === "upi" ? utrNumber : undefined,
        paymentStatus: paymentMethod === "cod" ? "pending_payment" : utrNumber ? "pending_verification" : "pending_payment",
        orderStatus: "pending_payment",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const ref = await createOrder(orderData);
      const newOrderId = ref.id;
      setOrderId(newOrderId);
      clearCart();
      setStep("confirmation");

      if (settings.adminPhone) {
        sendWhatsAppNotification(settings.adminPhone, newOrderId, form.name, total, paymentMethod, items.length);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0 && step !== "confirmation") {
    return (
      <div className="pt-16 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={48} className="mx-auto text-stone-200 mb-4" />
          <p className="text-stone-500 mb-4">Your cart is empty.</p>
          <button onClick={() => setLocation("/shop")} className="text-xs tracking-widest uppercase underline">Browse Collection</button>
        </div>
      </div>
    );
  }

  if (step === "confirmation") {
    return (
      <div className="pt-16 min-h-screen flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check size={28} className="text-green-600" />
          </div>
          <h1 className="text-3xl font-light text-stone-900 mb-3">Order Placed!</h1>
          <p className="text-stone-500 text-sm mb-3">Thank you for shopping with VELNORA.</p>
          <p className="text-xs text-stone-500 mb-1">Order ID:</p>
          <p className="font-mono font-medium text-stone-900 text-sm mb-4 bg-stone-50 px-4 py-2 border border-stone-100">{orderId}</p>
          {paymentMethod === "upi" && utrNumber && (
            <p className="text-xs text-stone-500 mb-3">UTR: <span className="font-mono">{utrNumber}</span> — under verification.</p>
          )}
          {paymentMethod === "cod" && (
            <p className="text-xs text-stone-500 mb-3">Cash on Delivery — pay when your order arrives.</p>
          )}
          <p className="text-sm text-stone-600 mb-3">We'll send updates to <span className="font-medium">{form.phone}</span>.</p>
          <p className="text-xs text-stone-400 mb-8">Save your Order ID to track your order status anytime.</p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => setLocation(`/track-order?id=${orderId}&phone=${encodeURIComponent(form.phone)}`)}
              className="border border-stone-900 text-stone-900 px-8 py-3.5 text-xs tracking-widest uppercase hover:bg-stone-900 hover:text-white transition-colors"
            >
              Track Order
            </button>
            <button onClick={() => setLocation("/")} className="bg-stone-900 text-white px-8 py-3.5 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors" data-testid="button-continue-shopping">
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Steps */}
        <div className="flex items-center gap-4 mb-10">
          {(["details", "payment"] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-3">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs ${step === s || (step === "payment" && s === "details") ? "bg-stone-900 text-white" : "border border-stone-300 text-stone-400"}`}>
                {s === "details" && step === "payment" ? <Check size={12} /> : i + 1}
              </div>
              <span className={`text-xs tracking-widest uppercase ${step === s ? "text-stone-900" : "text-stone-400"}`}>
                {s === "details" ? "Delivery" : "Payment"}
              </span>
              {i < 1 && <div className="w-8 h-px bg-stone-200" />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            {/* Step 1: Details */}
            {step === "details" && (
              <form onSubmit={handleDetailsSubmit} className="space-y-5">
                <h2 className="text-lg font-medium text-stone-900 mb-6">Delivery Information</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Full Name *</label>
                    <input required value={form.name} onChange={(e) => update("name", e.target.value)} className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" data-testid="input-name" />
                  </div>
                  <div>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Phone Number *</label>
                    <input required type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 XXXXX XXXXX" className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" data-testid="input-phone" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Email Address</label>
                  <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" data-testid="input-email" />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Street Address *</label>
                  <input required value={form.address} onChange={(e) => update("address", e.target.value)} placeholder="House / Flat no., Street, Area" className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" data-testid="input-address" />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Landmark</label>
                  <input value={form.landmark} onChange={(e) => update("landmark", e.target.value)} placeholder="Near temple, school, etc. (optional)" className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" />
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">City *</label>
                    <input required value={form.city} onChange={(e) => update("city", e.target.value)} className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" data-testid="input-city" />
                  </div>
                  <div>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">State *</label>
                    <input required value={form.state} onChange={(e) => update("state", e.target.value)} className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" data-testid="input-state" />
                  </div>
                  <div>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">PIN Code *</label>
                    <input required value={form.postalCode} onChange={(e) => update("postalCode", e.target.value)} maxLength={6} className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" data-testid="input-postal" />
                  </div>
                </div>
                <button type="submit" className="w-full bg-stone-900 text-white py-4 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors mt-4" data-testid="button-next-payment">
                  Continue to Payment
                </button>
              </form>
            )}

            {/* Step 2: Payment */}
            {step === "payment" && (
              <div>
                <h2 className="text-lg font-medium text-stone-900 mb-2">Payment Method</h2>
                <p className="text-sm text-stone-500 mb-6">Delivering to: {form.address}, {form.city} — {form.postalCode}</p>

                <div className="space-y-3 mb-8">
                  <label className={`flex items-start gap-4 p-4 border-2 cursor-pointer transition-colors ${paymentMethod === "upi" ? "border-stone-900" : "border-stone-200 hover:border-stone-300"}`}>
                    <input type="radio" name="payment" value="upi" checked={paymentMethod === "upi"} onChange={() => setPaymentMethod("upi")} className="mt-0.5" data-testid="radio-upi" />
                    <div>
                      <p className="text-sm font-medium text-stone-900">UPI Payment</p>
                      <p className="text-xs text-stone-500">Pay via any UPI app — GPay, PhonePe, Paytm, etc.</p>
                    </div>
                  </label>

                  <label className={`flex items-start gap-4 p-4 border-2 cursor-pointer transition-colors ${paymentMethod === "cod" ? "border-stone-900" : "border-stone-200 hover:border-stone-300"}`}>
                    <input type="radio" name="payment" value="cod" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} className="mt-0.5" data-testid="radio-cod" />
                    <div>
                      <p className="text-sm font-medium text-stone-900">Cash on Delivery</p>
                      <p className="text-xs text-stone-500">Pay when your order arrives at your doorstep.</p>
                    </div>
                  </label>
                </div>

                {paymentMethod === "upi" && (
                  <div className="bg-stone-50 p-6 mb-6">
                    <p className="text-xs tracking-widest uppercase text-stone-500 mb-4">Complete Your UPI Payment</p>

                    {settings.paymentInstructions && (
                      <p className="text-sm text-stone-600 mb-4">{settings.paymentInstructions}</p>
                    )}

                    <div className="flex flex-col sm:flex-row gap-6 items-start mb-6">
                      {settings.upiQrCodeUrl && (
                        <div className="shrink-0">
                          <img src={settings.upiQrCodeUrl} alt="UPI QR Code" className="w-32 h-32 border border-stone-200" data-testid="img-upi-qr" />
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="text-xs text-stone-500 mb-2">UPI ID</p>
                        <div className="flex items-center gap-2 bg-white border border-stone-200 px-3 py-2 mb-4">
                          <span className="text-sm font-mono text-stone-900 flex-1" data-testid="text-upi-id">{settings.upiId}</span>
                          <button onClick={handleCopyUpi} className="text-stone-400 hover:text-stone-900 transition-colors" data-testid="button-copy-upi">
                            {copiedUpi ? <Check size={15} className="text-green-500" /> : <Copy size={15} />}
                          </button>
                        </div>
                        <a href={upiLink} className="flex items-center gap-2 w-full justify-center border border-stone-900 py-2.5 text-xs tracking-widest uppercase hover:bg-stone-900 hover:text-white transition-colors" data-testid="link-open-upi">
                          <ExternalLink size={13} /> Open UPI App
                        </a>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Enter UTR / Transaction Number</label>
                      <input
                        value={utrNumber}
                        onChange={(e) => setUtrNumber(e.target.value)}
                        placeholder="12-digit UTR number"
                        className="w-full border border-stone-200 px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-stone-900 transition-colors"
                        data-testid="input-utr"
                      />
                      <p className="text-xs text-stone-400 mt-1">Enter UTR after completing payment. Order will be verified and processed.</p>
                    </div>
                  </div>
                )}

                {paymentMethod === "cod" && settings.adminPhone && (
                  <div className="bg-amber-50 border border-amber-100 p-4 mb-6 flex items-start gap-3">
                    <MessageCircle size={16} className="text-amber-600 mt-0.5 shrink-0" />
                    <p className="text-xs text-amber-800">After placing your order, a WhatsApp notification will be sent to confirm your order. Please ensure your phone number is correct.</p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button onClick={() => setStep("details")} className="px-6 py-4 border border-stone-200 text-xs tracking-widest uppercase hover:border-stone-900 transition-colors" data-testid="button-back">
                    Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="flex-1 bg-stone-900 text-white py-4 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors disabled:opacity-50"
                    data-testid="button-place-order"
                  >
                    {loading ? "Placing Order..." : "Place Order"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-stone-50 p-6 sticky top-24">
              <h3 className="text-sm tracking-widest uppercase text-stone-900 mb-4">Your Order</h3>
              <div className="space-y-3 mb-4">
                {items.map((item, i) => {
                  const price = item.product.discountPrice ?? item.product.price;
                  return (
                    <div key={i} className="flex justify-between items-start text-sm">
                      <div className="flex-1 pr-2">
                        <p className="text-stone-800 text-xs font-medium truncate">{item.product.name}</p>
                        <p className="text-stone-400 text-xs">{item.selectedSize && `${item.selectedSize} · `}{item.selectedColor} × {item.quantity}</p>
                      </div>
                      <span className="text-stone-900 text-xs whitespace-nowrap">₹{(price * item.quantity).toLocaleString("en-IN")}</span>
                    </div>
                  );
                })}
              </div>
              <div className="border-t border-stone-200 pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>
                <div className="flex justify-between font-medium text-stone-900 mt-2">
                  <span>Total</span>
                  <span data-testid="text-checkout-total">₹{total.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
