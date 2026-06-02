import { useState } from "react";
import { useLocation } from "wouter";
import { Copy, Check, ShoppingBag, Smartphone, QrCode, Tag, X, Printer, MapPin, Shield, RotateCcw, Truck } from "lucide-react";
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

  // Pricing
  const subtotal = cartTotal;
  const discount = appliedPromo ? calcDiscount(appliedPromo, subtotal) : 0;
  const afterDiscount = subtotal - discount;
  const shippingCharge = settings.freeShippingThreshold > 0 && subtotal >= settings.freeShippingThreshold
    ? 0 : (settings.shippingFee ?? 99);
  const finalTotal = afterDiscount + shippingCharge;
  const freeShippingRemaining = settings.freeShippingThreshold > 0
    ? Math.max(0, settings.freeShippingThreshold - subtotal) : 0;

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
    setPromoLoading(true); setPromoError("");
    try {
      const promo = await validatePromoCode(promoInput, subtotal);
      if (!promo) setPromoError("Invalid or expired code.");
      else setAppliedPromo(promo);
    } catch { setPromoError("Could not validate code."); }
    finally { setPromoLoading(false); }
  };

  const handleRemovePromo = () => { setAppliedPromo(null); setPromoInput(""); setPromoError(""); };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const orderData: Omit<Order, "id"> = {
        customerName: form.name,
        customerPhone: form.phone,
        customerEmail: form.email || undefined,
        address: `${form.address}${form.landmark ? ", " + form.landmark : ""}`,
        city: form.city, state: form.state, postalCode: form.postalCode,
        items, subtotal, shippingFee: shippingCharge, total: finalTotal,
        discountAmount: discount > 0 ? discount : undefined,
        promoCode: appliedPromo?.code,
        paymentMethod,
        utrNumber: paymentMethod === "upi" && utrNumber ? utrNumber : undefined,
        paymentStatus: paymentMethod === "cod" ? "pending_payment" : utrNumber ? "pending_verification" : "pending_payment",
        orderStatus: "pending_payment",
        createdAt: Date.now(), updatedAt: Date.now(),
      };
      const docRef = await createOrder(orderData);
      if (appliedPromo) await incrementPromoUsage(appliedPromo.id, appliedPromo.usageCount);
      setOrderId(docRef.id);
      clearCart();
      setStep("confirmation");
      if (settings.adminPhone) sendWhatsAppNotification(settings.adminPhone, docRef.id, form.name, finalTotal, paymentMethod, items.length);
    } catch (err) {
      console.error(err);
      alert("Failed to place order. Please try again.");
    } finally { setLoading(false); }
  };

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

  // ── Confirmation ──
  if (step === "confirmation") {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          {/* Success icon */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-5 border border-green-100">
              <Check size={32} className="text-green-600" />
            </div>
            <h1 className="text-3xl font-light text-stone-900 mb-2">Order Placed!</h1>
            <p className="text-stone-500 text-sm">Thank you for shopping with VELNORA.</p>
          </div>

          {/* Order details card */}
          <div className="bg-white shadow-sm divide-y divide-stone-100 mb-5">
            <div className="p-5">
              <p className="text-xs tracking-widest uppercase text-stone-400 mb-1">Order ID</p>
              <p className="font-mono font-semibold text-stone-900 text-sm">{orderId}</p>
              <p className="text-xs text-stone-400 mt-1">Save this to track your order</p>
            </div>

            <div className="p-5 space-y-1.5">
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
                <span className={shippingCharge === 0 ? "text-green-600 font-medium" : "text-stone-700"}>
                  {shippingCharge === 0 ? "Free" : `₹${shippingCharge.toLocaleString("en-IN")}`}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-stone-900 pt-2 border-t border-stone-50 text-base">
                <span>Total</span>
                <span>₹{finalTotal.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-start gap-3">
                <MapPin size={14} className="text-stone-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-stone-900">{form.name}</p>
                  <p className="text-xs text-stone-500">{form.address}, {form.city} — {form.postalCode}</p>
                  <p className="text-xs text-stone-400 mt-0.5">{form.phone}</p>
                </div>
              </div>
            </div>

            <div className="p-5">
              {paymentMethod === "upi" && utrNumber && (
                <p className="text-xs text-blue-700 bg-blue-50 px-3 py-2">
                  UTR <span className="font-mono">{utrNumber}</span> — under verification.
                </p>
              )}
              {paymentMethod === "upi" && !utrNumber && (
                <p className="text-xs text-amber-700 bg-amber-50 px-3 py-2">
                  No UTR entered — our team will follow up to verify payment.
                </p>
              )}
              {paymentMethod === "cod" && (
                <p className="text-xs text-stone-600 bg-stone-50 px-3 py-2">
                  Cash on Delivery — pay <span className="font-semibold">₹{finalTotal.toLocaleString("en-IN")}</span> when your order arrives.
                </p>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="space-y-2.5">
            <button
              onClick={() => setLocation(`/track-order?id=${orderId}&phone=${encodeURIComponent(form.phone)}`)}
              className="w-full border border-stone-900 text-stone-900 py-3.5 text-xs tracking-widest uppercase hover:bg-stone-900 hover:text-white transition-colors"
            >
              Track My Order
            </button>
            <button
              onClick={() => setLocation(`/order-receipt?id=${orderId}`)}
              className="w-full border border-stone-200 text-stone-600 py-3.5 text-xs tracking-widest uppercase hover:border-stone-400 transition-colors flex items-center justify-center gap-2"
            >
              <Printer size={14} /> View & Print Receipt
            </button>
            <button
              onClick={() => setLocation("/")}
              className="w-full bg-stone-900 text-white py-3.5 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors"
              data-testid="button-continue-shopping"
            >
              Continue Shopping
            </button>
          </div>

          {/* Trust row */}
          <div className="flex justify-center gap-6 mt-6 text-xs text-stone-400">
            <span className="flex items-center gap-1.5"><Shield size={12} /> Secure</span>
            <span className="flex items-center gap-1.5"><RotateCcw size={12} /> 7-day returns</span>
            <span className="flex items-center gap-1.5"><Truck size={12} /> 5-7 day delivery</span>
          </div>
        </div>
      </div>
    );
  }

  // ── Main checkout ──
  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Breadcrumb */}
        <p className="text-xs text-stone-400 mb-6">
          <span className="cursor-pointer hover:text-stone-700" onClick={() => setLocation("/cart")}>Cart</span>
          <span className="mx-2">›</span>
          <span className={step === "details" ? "text-stone-900" : "text-stone-400"}>Delivery</span>
          <span className="mx-2">›</span>
          <span className={step === "payment" ? "text-stone-900" : "text-stone-400"}>Payment</span>
        </p>

        {/* Free shipping nudge */}
        {freeShippingRemaining > 0 && (
          <div className="bg-amber-50 border border-amber-100 px-4 py-2.5 mb-6 text-xs text-amber-800 flex items-center gap-2">
            <Truck size={13} className="shrink-0" />
            Add ₹{freeShippingRemaining.toLocaleString("en-IN")} more for free shipping!
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-10">
          {/* Left: form */}
          <div className="lg:col-span-2">
            {step === "details" && (
              <form onSubmit={(e) => { e.preventDefault(); setStep("payment"); }} className="space-y-4">
                <h2 className="text-xl font-light text-stone-900 mb-5">Delivery Information</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Full Name *</label>
                    <input required value={form.name} onChange={(e) => update("name", e.target.value)} className="w-full border border-stone-200 px-3 py-3 text-sm focus:outline-none focus:border-stone-900 transition-colors bg-white" />
                  </div>
                  <div>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Phone Number *</label>
                    <input required type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+91 XXXXX XXXXX" className="w-full border border-stone-200 px-3 py-3 text-sm focus:outline-none focus:border-stone-900 transition-colors bg-white" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Email Address</label>
                  <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="optional — for updates" className="w-full border border-stone-200 px-3 py-3 text-sm focus:outline-none focus:border-stone-900 transition-colors bg-white" />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Street Address *</label>
                  <input required value={form.address} onChange={(e) => update("address", e.target.value)} placeholder="House / Flat no., Street, Area" className="w-full border border-stone-200 px-3 py-3 text-sm focus:outline-none focus:border-stone-900 transition-colors bg-white" />
                </div>
                <div>
                  <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Landmark</label>
                  <input value={form.landmark} onChange={(e) => update("landmark", e.target.value)} placeholder="Near temple, park, etc. (optional)" className="w-full border border-stone-200 px-3 py-3 text-sm focus:outline-none focus:border-stone-900 transition-colors bg-white" />
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">City *</label>
                    <input required value={form.city} onChange={(e) => update("city", e.target.value)} className="w-full border border-stone-200 px-3 py-3 text-sm focus:outline-none focus:border-stone-900 transition-colors bg-white" />
                  </div>
                  <div>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">State *</label>
                    <input required value={form.state} onChange={(e) => update("state", e.target.value)} className="w-full border border-stone-200 px-3 py-3 text-sm focus:outline-none focus:border-stone-900 transition-colors bg-white" />
                  </div>
                  <div>
                    <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">PIN Code *</label>
                    <input required value={form.postalCode} onChange={(e) => update("postalCode", e.target.value)} maxLength={6} className="w-full border border-stone-200 px-3 py-3 text-sm focus:outline-none focus:border-stone-900 transition-colors bg-white" />
                  </div>
                </div>

                {/* Trust badges */}
                <div className="grid grid-cols-3 gap-3 pt-2">
                  {[
                    { icon: Shield, label: "Secure Checkout" },
                    { icon: RotateCcw, label: "7-Day Returns" },
                    { icon: Truck, label: "Fast Delivery" },
                  ].map(({ icon: Icon, label }) => (
                    <div key={label} className="flex items-center gap-2 bg-stone-50 px-3 py-2.5 text-xs text-stone-500">
                      <Icon size={13} className="text-stone-400 shrink-0" /> {label}
                    </div>
                  ))}
                </div>

                <button type="submit" className="w-full bg-stone-900 text-white py-4 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors">
                  Continue to Payment →
                </button>
              </form>
            )}

            {step === "payment" && (
              <div>
                <h2 className="text-xl font-light text-stone-900 mb-1">Payment Method</h2>
                <p className="text-sm text-stone-500 mb-6 flex items-center gap-1.5">
                  <MapPin size={13} className="text-stone-400" />
                  {form.address}, {form.city} — {form.postalCode}
                  <button onClick={() => setStep("details")} className="text-xs underline text-stone-400 hover:text-stone-700 ml-1">Edit</button>
                </p>

                <div className="space-y-3 mb-8">
                  {[
                    { value: "upi" as const, label: "UPI Payment", sub: "GPay, PhonePe, Paytm, or any UPI app" },
                    { value: "cod" as const, label: "Cash on Delivery", sub: "Pay when your order arrives at your doorstep." },
                  ].map(({ value, label, sub }) => (
                    <label key={value} className={`flex items-start gap-4 p-4 border-2 cursor-pointer transition-colors bg-white ${paymentMethod === value ? "border-stone-900" : "border-stone-200 hover:border-stone-300"}`}>
                      <input type="radio" name="payment" value={value} checked={paymentMethod === value} onChange={() => setPaymentMethod(value)} className="mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-stone-900">{label}</p>
                        <p className="text-xs text-stone-500">{sub}</p>
                      </div>
                    </label>
                  ))}
                </div>

                {paymentMethod === "upi" && (
                  <div className="mb-6 space-y-4">
                    {settings.paymentInstructions && <p className="text-sm text-stone-600">{settings.paymentInstructions}</p>}
                    <a href={upiLink}
                      className="flex items-center justify-center gap-3 w-full bg-stone-900 text-white py-4 text-sm font-medium hover:bg-stone-700 transition-colors">
                      <Smartphone size={18} /> Pay ₹{finalTotal.toLocaleString("en-IN")} via UPI App
                    </a>
                    <div className="bg-stone-50 border border-stone-100 p-5">
                      <p className="text-xs tracking-widest uppercase text-stone-400 mb-4 text-center">Or pay using UPI ID / QR</p>
                      <div className="flex flex-col sm:flex-row items-center gap-6">
                        {settings.upiQrCodeUrl ? (
                          <div className="shrink-0 text-center">
                            <div className="flex items-center justify-center gap-1.5 text-xs text-stone-500 mb-2"><QrCode size={12} /> Scan QR</div>
                            <img src={settings.upiQrCodeUrl} alt="UPI QR" className="w-36 h-36 border border-stone-200 bg-white p-1 mx-auto" />
                          </div>
                        ) : (
                          <div className="shrink-0 w-36 h-36 border border-dashed border-stone-200 flex items-center justify-center"><QrCode size={32} className="text-stone-200" /></div>
                        )}
                        <div className="flex-1 w-full">
                          <p className="text-xs text-stone-500 mb-2 uppercase tracking-wider">UPI ID</p>
                          <div className="flex items-center border border-stone-200 bg-white mb-3 overflow-hidden">
                            <span className="flex-1 px-3 py-3 text-sm font-mono text-stone-900 select-all">{settings.upiId || "Not configured"}</span>
                            <button onClick={handleCopyUpi} className={`px-4 py-3 flex items-center gap-2 text-xs border-l border-stone-200 whitespace-nowrap transition-colors ${copiedUpi ? "bg-green-50 text-green-700" : "bg-stone-50 text-stone-600 hover:bg-stone-100"}`}>
                              {copiedUpi ? <><Check size={13} /> Copied!</> : <><Copy size={13} /> Copy</>}
                            </button>
                          </div>
                          <p className="text-xs text-stone-400">After paying, enter the UTR number below.</p>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">UTR / Transaction Number</label>
                      <input value={utrNumber} onChange={(e) => setUtrNumber(e.target.value)} placeholder="12-digit UTR from your UPI app" className="w-full border border-stone-200 px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-stone-900 transition-colors bg-white" />
                      <p className="text-xs text-stone-400 mt-1">Optional — you can still confirm the order without a UTR.</p>
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <button onClick={() => setStep("details")} className="px-6 py-4 border border-stone-200 text-xs tracking-widest uppercase hover:border-stone-900 transition-colors bg-white">← Back</button>
                  <button onClick={handlePlaceOrder} disabled={loading}
                    className="flex-1 bg-stone-900 text-white py-4 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors disabled:opacity-50">
                    {loading ? "Placing Order..." : paymentMethod === "upi" ? "Confirm Order" : "Place Order — Pay on Delivery"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: order summary */}
          <div>
            <div className="bg-white p-6 sticky top-6 shadow-sm">
              <h3 className="text-sm tracking-widests uppercase text-stone-900 mb-4">Your Order</h3>
              <div className="space-y-3 mb-4 max-h-52 overflow-y-auto">
                {items.map((item, i) => {
                  const price = item.product.discountPrice ?? item.product.price;
                  return (
                    <div key={i} className="flex items-center gap-3">
                      {item.product.images?.[0] && <img src={item.product.images[0]} alt="" className="w-12 h-12 object-cover shrink-0 border border-stone-100" />}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-stone-900 truncate">{item.product.name}</p>
                        <p className="text-xs text-stone-400">{item.selectedSize && `${item.selectedSize} · `}{item.selectedColor} × {item.quantity}</p>
                      </div>
                      <span className="text-xs text-stone-900 whitespace-nowrap">₹{(price * item.quantity).toLocaleString("en-IN")}</span>
                    </div>
                  );
                })}
              </div>

              {/* Promo */}
              <div className="border-t border-stone-100 pt-4 mb-4">
                {appliedPromo ? (
                  <div className="flex items-center justify-between bg-green-50 border border-green-100 px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <Tag size={13} className="text-green-700" />
                      <div>
                        <p className="text-xs font-semibold text-green-800 font-mono">{appliedPromo.code}</p>
                        <p className="text-xs text-green-600">−₹{discount.toLocaleString("en-IN")}</p>
                      </div>
                    </div>
                    <button onClick={handleRemovePromo}><X size={14} className="text-green-400 hover:text-green-700" /></button>
                  </div>
                ) : (
                  <div>
                    <div className="flex gap-2">
                      <input value={promoInput} onChange={(e) => { setPromoInput(e.target.value.toUpperCase()); setPromoError(""); }}
                        onKeyDown={(e) => e.key === "Enter" && handleApplyPromo()}
                        placeholder="Promo code"
                        className="flex-1 border border-stone-200 px-3 py-2 text-xs font-mono uppercase tracking-wider focus:outline-none focus:border-stone-900" />
                      <button onClick={handleApplyPromo} disabled={promoLoading || !promoInput.trim()}
                        className="px-4 py-2 bg-stone-900 text-white text-xs tracking-widests uppercase hover:bg-stone-700 disabled:opacity-40">
                        {promoLoading ? "..." : "Apply"}
                      </button>
                    </div>
                    {promoError && <p className="text-xs text-red-600 mt-1.5">{promoError}</p>}
                  </div>
                )}
              </div>

              {/* Totals */}
              <div className="border-t border-stone-100 pt-4 space-y-2">
                <div className="flex justify-between text-sm"><span className="text-stone-500">Subtotal</span><span>₹{subtotal.toLocaleString("en-IN")}</span></div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm"><span className="text-green-700">Discount</span><span className="text-green-700 font-medium">−₹{discount.toLocaleString("en-IN")}</span></div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Shipping</span>
                  {shippingCharge === 0
                    ? <span className="text-green-600 font-medium">Free</span>
                    : <span>₹{shippingCharge.toLocaleString("en-IN")}</span>}
                </div>
                {freeShippingRemaining > 0 && <p className="text-xs text-amber-700 bg-amber-50 px-2 py-1.5">Add ₹{freeShippingRemaining.toLocaleString("en-IN")} for free shipping</p>}
                <div className="flex justify-between font-semibold text-stone-900 pt-2 border-t border-stone-100 text-base">
                  <span>Total</span><span>₹{finalTotal.toLocaleString("en-IN")}</span>
                </div>
              </div>

              {/* Mini trust badges */}
              <div className="mt-4 pt-4 border-t border-stone-100 space-y-2">
                {[
                  { icon: Shield, text: "256-bit secure checkout" },
                  { icon: RotateCcw, text: "7-day hassle-free returns" },
                  { icon: Truck, text: "5–7 business day delivery" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-2 text-xs text-stone-400">
                    <Icon size={12} className="shrink-0 text-stone-300" /> {text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
