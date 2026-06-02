import { Link, useLocation } from "wouter";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Shield, RotateCcw, Truck } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useSettings } from "@/hooks/useSettings";

export default function CartPage() {
  const { items, removeItem, updateQuantity, total, clearCart } = useCart();
  const { settings } = useSettings();
  const [, setLocation] = useLocation();

  const shippingCharge = settings.freeShippingThreshold > 0 && total >= settings.freeShippingThreshold
    ? 0 : (settings.shippingFee ?? 99);
  const grandTotal = total + shippingCharge;
  const freeShippingRemaining = settings.freeShippingThreshold > 0
    ? Math.max(0, settings.freeShippingThreshold - total) : 0;

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-sm px-4">
          <ShoppingBag size={48} className="mx-auto text-stone-200 mb-6" />
          <h2 className="text-2xl font-light text-stone-900 mb-3">Your cart is empty</h2>
          <p className="text-stone-500 text-sm mb-8">Discover our curated collection of luxury fashion pieces.</p>
          <Link href="/shop">
            <button className="bg-stone-900 text-white px-10 py-3.5 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors" data-testid="button-shop-now">
              Explore Collection
            </button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-light text-stone-900">
            Shopping Cart <span className="text-stone-400 text-xl ml-2">({items.reduce((s, i) => s + i.quantity, 0)})</span>
          </h1>
          <button onClick={clearCart} className="text-xs text-stone-400 hover:text-red-500 underline transition-colors" data-testid="button-clear-cart">
            Clear cart
          </button>
        </div>

        {/* Free shipping nudge */}
        {freeShippingRemaining > 0 && (
          <div className="bg-amber-50 border border-amber-100 px-4 py-2.5 mb-6 flex items-center gap-2 text-xs text-amber-800">
            <Truck size={13} className="shrink-0" />
            Add <span className="font-semibold">₹{freeShippingRemaining.toLocaleString("en-IN")}</span> more to your cart for free shipping!
          </div>
        )}
        {freeShippingRemaining === 0 && settings.freeShippingThreshold > 0 && (
          <div className="bg-green-50 border border-green-100 px-4 py-2.5 mb-6 flex items-center gap-2 text-xs text-green-700">
            <Truck size={13} className="shrink-0" />
            You've unlocked <span className="font-semibold">free shipping</span>!
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-10">
          {/* Items */}
          <div className="lg:col-span-2 space-y-1">
            {items.map((item, idx) => {
              const price = item.product.discountPrice ?? item.product.price;
              return (
                <div key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}`}
                  className="flex gap-5 bg-white p-5 border border-stone-100" data-testid={`cart-item-${idx}`}>
                  <div className="w-24 h-32 shrink-0 overflow-hidden bg-stone-100">
                    {item.product.images[0] ? (
                      <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><ShoppingBag size={20} className="text-stone-300" /></div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-sm font-medium text-stone-900" data-testid={`text-item-name-${idx}`}>{item.product.name}</h3>
                        <p className="text-xs text-stone-400 mt-0.5">{item.product.category}</p>
                        <div className="flex gap-3 mt-1.5">
                          {item.selectedSize && <span className="text-xs text-stone-500 bg-stone-50 px-2 py-0.5">Size: {item.selectedSize}</span>}
                          {item.selectedColor && <span className="text-xs text-stone-500 bg-stone-50 px-2 py-0.5">{item.selectedColor}</span>}
                        </div>
                      </div>
                      <button
                        onClick={() => removeItem(item.product.id, item.selectedSize, item.selectedColor)}
                        className="text-stone-300 hover:text-red-500 transition-colors ml-4 p-1"
                        data-testid={`button-remove-${idx}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center border border-stone-200">
                        <button onClick={() => updateQuantity(item.product.id, item.selectedSize, item.selectedColor, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-stone-50 transition-colors" data-testid={`button-qty-minus-${idx}`}>
                          <Minus size={11} />
                        </button>
                        <span className="w-8 text-center text-sm" data-testid={`text-qty-${idx}`}>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.product.id, item.selectedSize, item.selectedColor, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-stone-50 transition-colors" data-testid={`button-qty-plus-${idx}`}>
                          <Plus size={11} />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-stone-900" data-testid={`text-item-total-${idx}`}>
                          ₹{(price * item.quantity).toLocaleString("en-IN")}
                        </p>
                        {item.quantity > 1 && (
                          <p className="text-xs text-stone-400">₹{price.toLocaleString("en-IN")} each</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div>
            <div className="bg-white p-6 sticky top-6 border border-stone-100">
              <h2 className="text-sm tracking-widest uppercase text-stone-900 mb-5">Order Summary</h2>

              <div className="space-y-2.5 mb-5">
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Subtotal</span>
                  <span className="text-stone-800">₹{total.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Shipping</span>
                  {shippingCharge === 0
                    ? <span className="text-green-600 font-medium">Free</span>
                    : <span className="text-stone-800">₹{shippingCharge.toLocaleString("en-IN")}</span>
                  }
                </div>
                {freeShippingRemaining > 0 && (
                  <p className="text-xs text-amber-700 bg-amber-50 px-2 py-1.5">
                    ₹{freeShippingRemaining.toLocaleString("en-IN")} away from free shipping
                  </p>
                )}
                <div className="border-t border-stone-100 pt-3 flex justify-between font-semibold text-stone-900 text-base">
                  <span>Total</span>
                  <span data-testid="text-cart-total">₹{grandTotal.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <button
                onClick={() => setLocation("/checkout")}
                className="w-full flex items-center justify-center gap-2 bg-stone-900 text-white py-4 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors"
                data-testid="button-checkout"
              >
                Proceed to Checkout <ArrowRight size={14} />
              </button>

              <Link href="/shop">
                <button className="w-full mt-2.5 border border-stone-200 py-3 text-xs tracking-widest uppercase text-stone-600 hover:border-stone-900 transition-colors">
                  Continue Shopping
                </button>
              </Link>

              {/* Trust badges */}
              <div className="mt-5 pt-5 border-t border-stone-100 space-y-2">
                {[
                  { icon: Shield, text: "Secure checkout" },
                  { icon: RotateCcw, text: "7-day easy returns" },
                  { icon: Truck, text: "5–7 day delivery" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-2 text-xs text-stone-400">
                    <Icon size={12} className="text-stone-300 shrink-0" /> {text}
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
