import { useState } from "react";
import { useLocation } from "wouter";
import { Copy, Check, ExternalLink, ShoppingBag, Smartphone, QrCode, Tag, X } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useSettings } from "@/hooks/useSettings";
import { createOrder } from "@/hooks/useOrders";
import { validatePromoCode, calcDiscount, incrementPromoUsage } from "@/hooks/usePromoCodes";
import type { Order, PromoCode } from "@/types";

type Step = "details" | "payment" | "confirmation";

function sendWhatsAppNotification(adminPhone: string, orderId: string, customerName: string, total: number, paymentMethod: string, itemCount: number) {
  const phone = adminPhone.replace(/[^0-9]/g, "");
  if (!phone) return;
  const msg = `🛍️ *New VELNORA Order!*\n\nOrder ID: ${orderId}\nCustomer: ${customerName}\nItems: ${itemCount}\nTotal: ₹${total.toLocaleString("en-IN")}\nPayment: ${paymentMethod === "cod" ? "Cash on Delivery" : "UPI"}\n\nCheck admin panel for details.`;
  window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, "_blank");
}

export default function CheckoutPage() {
  const { items, total: cartTotal, clearCart } = useCart();
  const { settings } = useSettings();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<Step>("details");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "upi">("upi");
  const [utrNumber, setUtrNumber] = useState("");
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [promoError, setPromoError] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);

  // ── Pricing ──
  const subtotal = cartTotal;
  const discount = appliedPromo ? calcDiscount(appliedPromo, subtotal) : 0;
  const afterDiscount = subtotal - discount;
  const shippingCharge = settings.freeShippingThreshold > 0 && subtotal >= settings.freeShippingThreshold
    ? 0
    : (settings.shippingFee ?? 99);
  const finalTotal = afterDiscount + shippingCharge;
  const freeShippingRemaining = settings.freeShippingThreshold > 0
    ? Math.max(0, settings.freeShippingThreshold - subtotal)
    : 0;

  const [form, setForm] = useState({
    name: "", phone: "", email: "", address: "", landmark: "",
    city: "", state: "", postalCode: "",
  });
  const update = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const upiLink = `upi://pay?pa=${encodeURIComponent(settings.upiId)}&pn=VELNORA&cu=INR&am=${finalTotal}`;

  const handleCopyUpi = async () => {
    await navigator.clipboard.writeText(settings.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2500);
  };

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    setPromoLoading(true);
    setPromoError("");
    try {
      const promo = await validatePromoCode(promoInput, subtotal);
      if (!promo) {
        setPromoError("Invalid or expired code. Check and try again.");
      } else {
        setAppliedPromo(promo);
      }
    } catch {
      setPromoError("Could not validate code. Please try again.");
    } finally {
      setPromoLoading(false);
    }
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoInput("");
    setPromoError("");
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
        customerEmail: form.email || undefined,
        address: `${form.address}${form.landmark ? ", " + form.landmark : ""}`,
        city: form.city,
        state: form.state,
        postalCode: form.postalCode,
        items,
        subtotal,
        shippingFee: shippingCharge,
        total: finalTotal,
        discountAmount: discount > 0 ? discount : undefined,
        promoCode: appliedPromo?.code,
        paymentMethod,
        utrNumber: paymentMethod === "upi" && utrNumber ? utrNumber : undefined,
        paymentStatus: paymentMethod === "cod"
          ? "pending_payment"
          : utrNumber ? "pending_verification" : "pending_payment",
        orderStatus: "pending_payment",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      const ref = await createOrder(orderData);
      const newOrderId = ref.id;

      if (appliedPromo) {
        await incrementPromoUsage(appliedPromo.id, appliedPromo.usageCount);
      }

      setOrderId(newOrderId);
      clearCart();
      setStep("confirmation");

      if (settings.adminPhone) {
        sendWhatsAppNotification(settings.adminPhone, newOrderId, form.name, finalTotal, paymentMethod, items.length);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Empty cart ──
  if (items.length === 0 && step !== "confirmation") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag size={48} className="mx-auto text-stone-200 mb-4" />
          <p className="text-stone-500 mb-4">Your cart is empty.</p>
          <button onClick={() => setLocation("/shop")} className="text-xs tracking-widest uppercase underline">Browse Collection</button>
        </div>
      </div>
    );
  }

  // ── Confirmation screen ──
  if (step === "confirmation") {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12">
        <div className="text-center max-w-md w-full">
          <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check size={28} className="text-green-600" />
          </div>
          <h1 className="text-3xl font-light text-stone-900 mb-2">Order Placed!</h1>
          <p className="text-stone-500 text-sm mb-6">Thank you for shopping with VELNORA.</p>

          <div className="bg-stone-50 border border-stone-100 p-5 mb-5 text-left space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-stone-500">Order ID</span>
              <span className="font-mono text-stone-900 font-medium text-xs">{orderId}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-stone-500">Subtotal</span>
              <span className="text-stone-700">₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-green-700">Discount ({appliedPromo?.code})</span>
                <span className="text-green-700 font-medium">−₹{discount.toLocaleString("en-IN")}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-stone-500">Shipping</span>
              <span className={shippingCharge === 0 ? "text-green-600" : "text-stone-700"}>
                {shippingCharge === 0 ? "Free" : `₹${shippingCharge.toLocaleString("en-IN")}`}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-stone-900 pt-2 border-t border-stone-200">
              <span>Total Paid</span>
              <span>₹{finalTotal.toLocaleString("en-IN")}</span>
            </div>
          </div>

          {paymentMethod === "upi" && utrNumber && (
            <p className="text-xs text-stone-500 mb-3 bg-blue-50 p-3">
              UTR: <span className="font-mono font-medium">{utrNumber}</span> — pending verification.
            </p>
          )}
          {paymentMethod === "cod" && (
            <p className="text-xs text-stone-500 mb-3 bg-amber-50 p-3">
              Cash on Delivery — please pay ₹{finalTotal.toLocaleString("en-IN")} when your order arrives.
            </p>
          )}

          <p className="text-sm text-stone-600 mb-1">Delivering to <span className="font-medium">{form.name}</span></p>
          <p className="text-xs text-stone-400 mb-1">{form.address}, {form.city} — {form.postalCode}</p>
          <p className="text-xs text-stone-400 mb-8">Save your Order ID to track your order.</p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => setLocation(`/track-order?id=${orderId}&phone=${encodeURIComponent(form.phone)}`)}
              className="border border-stone-900 text-stone-900 px-8 py-3.5 text-xs tracking-widest uppercase hover:bg-stone-900 hover:text-white transition-colors"
            >
              Track Order
            </button>
            <button
              onClick={() => setLocation("/")}
              className="bg-stone-900 text-white px-8 py-3.5 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors"
              data-testid="button-continue-shopping"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Main checkout ──
  return (
    <div className="min-h-screen">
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

        {/* Free shipping nudge */}
        {freeShippingRemaining > 0 && (
          <div className="bg-amber-50 border border-amber-100 px-4 py-2.5 mb-6 text-xs text-amber-800 flex items-center gap-2">
            <span>Add ₹{freeShippingRemaining.toLocaleString("en-IN")} more to get free shipping!</span>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Left: Form */}
          <div className="lg:col-span-2">

            {/* Step 1: Delivery Details */}
            {step === "details" && (
              <form onSubmit={handleDetailsSubmit} className="space-y-5">
                <h2 className="text-lg font-medium text-stone-900 mb-6">Delivery Information</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Full Name *</label>
                    <input required value={form.name} onChange={(e) => update("name", e.target.value)} className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" />
                  </div>
                  <div>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Phone Number *</label>
                    <input required type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 XXXXX XXXXX" className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Email Address</label>
                  <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Street Address *</label>
                  <input required value={form.address} onChange={(e) => update("address", e.target.value)} placeholder="House / Flat no., Street, Area" className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Landmark</label>
                  <input value={form.landmark} onChange={(e) => update("landmark", e.target.value)} placeholder="Near temple, school, etc. (optional)" className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" />
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">City *</label>
                    <input required value={form.city} onChange={(e) => update("city", e.target.value)} className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" />
                  </div>
                  <div>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">State *</label>
                    <input required value={form.state} onChange={(e) => update("state", e.target.value)} className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" />
                  </div>
                  <div>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">PIN Code *</label>
                    <input required value={form.postalCode} onChange={(e) => update("postalCode", e.target.value)} maxLength={6} className="w-full border border-stone-200 px-3 py-2.5 text-sm focus:outline-none focus:border-stone-900 transition-colors" />
                  </div>
                </div>
                <button type="submit" className="w-full bg-stone-900 text-white py-4 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors mt-4">
                  Continue to Payment
                </button>
              </form>
            )}

            {/* Step 2: Payment */}
            {step === "payment" && (
              <div>
                <h2 className="text-lg font-medium text-stone-900 mb-1">Payment Method</h2>
                <p className="text-sm text-stone-500 mb-6">
                  Delivering to: <span className="text-stone-700">{form.address}, {form.city} — {form.postalCode}</span>
                </p>

                <div className="space-y-3 mb-8">
                  <label className={`flex items-start gap-4 p-4 border-2 cursor-pointer transition-colors ${paymentMethod === "upi" ? "border-stone-900" : "border-stone-200 hover:border-stone-300"}`}>
                    <input type="radio" name="payment" value="upi" checked={paymentMethod === "upi"} onChange={() => setPaymentMethod("upi")} className="mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-stone-900">UPI Payment</p>
                      <p className="text-xs text-stone-500">GPay, PhonePe, Paytm, or any UPI app</p>
                    </div>
                  </label>
                  <label className={`flex items-start gap-4 p-4 border-2 cursor-pointer transition-colors ${paymentMethod === "cod" ? "border-stone-900" : "border-stone-200 hover:border-stone-300"}`}>
                    <input type="radio" name="payment" value="cod" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} className="mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-stone-900">Cash on Delivery</p>
                      <p className="text-xs text-stone-500">Pay when your order arrives at your doorstep.</p>
                    </div>
                  </label>
                </div>

                {/* UPI Section */}
                {paymentMethod === "upi" && (
                  <div className="mb-6 space-y-4">
                    {settings.paymentInstructions && (
                      <p className="text-sm text-stone-600">{settings.paymentInstructions}</p>
                    )}
                    <a
                      href={upiLink}
                      className="flex items-center justify-center gap-3 w-full bg-stone-900 text-white py-4 text-sm font-medium tracking-wide hover:bg-stone-700 transition-colors"
                    >
                      <Smartphone size={18} />
                      Pay ₹{finalTotal.toLocaleString("en-IN")} via UPI App
                    </a>

                    <div className="bg-stone-50 border border-stone-100 p-5">
                      <p className="text-xs tracking-widest uppercase text-stone-400 mb-4 text-center">Or pay using UPI ID / QR Code</p>
                      <div className="flex flex-col sm:flex-row items-center gap-6">
                        {settings.upiQrCodeUrl ? (
                          <div className="shrink-0 text-center">
                            <div className="flex items-center justify-center gap-1.5 text-xs text-stone-500 mb-2">
                              <QrCode size={12} /> Scan QR Code
                            </div>
                            <img src={settings.upiQrCodeUrl} alt="UPI QR Code" className="w-36 h-36 border border-stone-200 bg-white p-1 mx-auto" />
                          </div>
                        ) : (
                          <div className="shrink-0 w-36 h-36 border border-dashed border-stone-200 flex items-center justify-center">
                            <QrCode size={32} className="text-stone-200" />
                          </div>
                        )}
                        <div className="flex-1 w-full">
                          <p className="text-xs text-stone-500 mb-2 tracking-wider uppercase">UPI ID</p>
                          <div className="flex items-center border border-stone-200 bg-white mb-3 overflow-hidden">
                            <span className="flex-1 px-3 py-3 text-sm font-mono text-stone-900 select-all">{settings.upiId || "Not configured"}</span>
                            <button
                              onClick={handleCopyUpi}
                              className={`px-4 py-3 flex items-center gap-2 text-xs font-medium transition-colors border-l border-stone-200 whitespace-nowrap ${copiedUpi ? "bg-green-50 text-green-700" : "bg-stone-50 text-stone-600 hover:bg-stone-100"}`}
                            >
                              {copiedUpi ? <><Check size={13} /> Copied!</> : <><Copy size={13} /> Copy ID</>}
                            </button>
                          </div>
                          <p className="text-xs text-stone-400">After paying, enter the UTR / transaction number below to confirm your order.</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">UTR / Transaction Number</label>
                      <input
                        value={utrNumber}
                        onChange={(e) => setUtrNumber(e.target.value)}
                        placeholder="12-digit UTR number from your UPI app"
                        className="w-full border border-stone-200 px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-stone-900 transition-colors"
                      />
                      <p className="text-xs text-stone-400 mt-1">Found in your UPI app's transaction history. You can also confirm order without it.</p>
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <button onClick={() => setStep("details")} className="px-6 py-4 border border-stone-200 text-xs tracking-widest uppercase hover:border-stone-900 transition-colors">
                    Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="flex-1 bg-stone-900 text-white py-4 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors disabled:opacity-50"
                  >
                    {loading ? "Placing Order..." : paymentMethod === "upi" ? "Confirm Order" : "Place Order — Pay on Delivery"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Order Summary */}
          <div>
            <div className="bg-stone-50 p-6 sticky top-6">
              <h3 className="text-sm tracking-widest uppercase text-stone-900 mb-4">Your Order</h3>
              <div className="space-y-3 mb-4 max-h-56 overflow-y-auto">
                {items.map((item, i) => {
                  const price = item.product.discountPrice ?? item.product.price;
                  return (
                    <div key={i} className="flex justify-between items-start text-sm gap-2">
                      <div className="flex gap-2 flex-1 min-w-0">
                        {item.product.images?.[0] && (
                          <img src={item.product.images[0]} alt={item.product.name} className="w-10 h-10 object-cover shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="text-stone-800 text-xs font-medium truncate">{item.product.name}</p>
                          <p className="text-stone-400 text-xs">{item.selectedSize && `${item.selectedSize} · `}{item.selectedColor} × {item.quantity}</p>
                        </div>
                      </div>
                      <span className="text-stone-900 text-xs whitespace-nowrap">₹{(price * item.quantity).toLocaleString("en-IN")}</span>
                    </div>
                  );
                })}
              </div>

              {/* Promo Code */}
              <div className="border-t border-stone-200 pt-4 mb-4">
                {appliedPromo ? (
                  <div className="flex items-center justify-between bg-green-50 border border-green-100 px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <Tag size={13} className="text-green-700" />
                      <div>
                        <p className="text-xs font-semibold text-green-800 font-mono">{appliedPromo.code}</p>
                        <p className="text-xs text-green-600">−₹{discount.toLocaleString("en-IN")} saved</p>
                      </div>
                    </div>
                    <button onClick={handleRemovePromo} className="text-green-400 hover:text-green-700"><X size={14} /></button>
                  </div>
                ) : (
                  <div>
                    <div className="flex gap-2">
                      <input
                        value={promoInput}
                        onChange={(e) => { setPromoInput(e.target.value.toUpperCase()); setPromoError(""); }}
                        onKeyDown={(e) => e.key === "Enter" && handleApplyPromo()}
                        placeholder="Promo code"
                        className="flex-1 border border-stone-200 px-3 py-2 text-xs font-mono uppercase tracking-wider focus:outline-none focus:border-stone-900"
                      />
                      <button
                        onClick={handleApplyPromo}
                        disabled={promoLoading || !promoInput.trim()}
                        className="px-4 py-2 bg-stone-900 text-white text-xs tracking-widest uppercase hover:bg-stone-700 disabled:opacity-40"
                      >
                        {promoLoading ? "..." : "Apply"}
                      </button>
                    </div>
                    {promoError && <p className="text-xs text-red-600 mt-1.5">{promoError}</p>}
                  </div>
                )}
              </div>

              {/* Totals */}
              <div className="border-t border-stone-200 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Subtotal</span>
                  <span className="text-stone-700">₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-green-700">Promo Discount</span>
                    <span className="text-green-700 font-medium">−₹{discount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Shipping</span>
                  {shippingCharge === 0
                    ? <span className="text-green-600 font-medium">Free</span>
                    : <span className="text-stone-700">₹{shippingCharge.toLocaleString("en-IN")}</span>
                  }
                </div>
                {freeShippingRemaining > 0 && (
                  <p className="text-xs text-amber-700 bg-amber-50 px-2 py-1.5">
                    Add ₹{freeShippingRemaining.toLocaleString("en-IN")} more for free shipping
                  </p>
                )}
                <div className="flex justify-between font-semibold text-stone-900 pt-2 border-t border-stone-100 text-base">
                  <span>Total</span>
                  <span>₹{finalTotal.toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
