import { Link, useLocation } from "wouter";
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/contexts/CartContext";

export default function CartPage() {
  const { items, removeItem, updateQuantity, total, clearCart } = useCart();
  const [, setLocation] = useLocation();

  if (items.length === 0) {
    return (
      <div className="pt-16 min-h-screen flex items-center justify-center">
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
    <div className="pt-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-light text-stone-900">Shopping Cart</h1>
          <button onClick={clearCart} className="text-xs text-stone-400 hover:text-red-500 underline transition-colors" data-testid="button-clear-cart">
            Clear cart
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Items */}
          <div className="lg:col-span-2 space-y-6">
            {items.map((item, idx) => {
              const price = item.product.discountPrice ?? item.product.price;
              return (
                <div key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}`} className="flex gap-5 border-b border-stone-100 pb-6" data-testid={`cart-item-${idx}`}>
                  {/* Image */}
                  <div className="w-24 h-32 shrink-0 overflow-hidden bg-stone-100">
                    {item.product.images[0] ? (
                      <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><ShoppingBag size={20} className="text-stone-300" /></div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-sm font-medium text-stone-900 truncate" data-testid={`text-item-name-${idx}`}>{item.product.name}</h3>
                        <p className="text-xs text-stone-400 mt-0.5">{item.product.category}</p>
                        <div className="flex gap-3 mt-1">
                          {item.selectedSize && <span className="text-xs text-stone-500">Size: {item.selectedSize}</span>}
                          {item.selectedColor && <span className="text-xs text-stone-500">Color: {item.selectedColor}</span>}
                        </div>
                      </div>
                      <button
                        onClick={() => removeItem(item.product.id, item.selectedSize, item.selectedColor)}
                        className="text-stone-300 hover:text-red-500 transition-colors ml-4"
                        data-testid={`button-remove-${idx}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-0 border border-stone-200">
                        <button onClick={() => updateQuantity(item.product.id, item.selectedSize, item.selectedColor, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center hover:bg-stone-50" data-testid={`button-qty-minus-${idx}`}>
                          <Minus size={12} />
                        </button>
                        <span className="w-8 text-center text-sm" data-testid={`text-qty-${idx}`}>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.product.id, item.selectedSize, item.selectedColor, item.quantity + 1)} className="w-8 h-8 flex items-center justify-center hover:bg-stone-50" data-testid={`button-qty-plus-${idx}`}>
                          <Plus size={12} />
                        </button>
                      </div>
                      <span className="text-sm font-medium text-stone-900" data-testid={`text-item-total-${idx}`}>
                        ₹{(price * item.quantity).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-stone-50 p-6 sticky top-24">
              <h2 className="text-sm tracking-widest uppercase text-stone-900 mb-6">Order Summary</h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm text-stone-600">
                  <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                  <span>₹{total.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-sm text-stone-600">
                  <span>Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>
                <div className="border-t border-stone-200 pt-3 flex justify-between font-medium text-stone-900">
                  <span>Total</span>
                  <span data-testid="text-cart-total">₹{total.toLocaleString("en-IN")}</span>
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
                <button className="w-full mt-3 border border-stone-200 py-3 text-xs tracking-widest uppercase text-stone-600 hover:border-stone-900 transition-colors">
                  Continue Shopping
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
