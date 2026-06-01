import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { ChevronLeft, ChevronRight, ShoppingBag, Minus, Plus, Check } from "lucide-react";
import { useProduct } from "@/hooks/useProducts";
import { useCart } from "@/contexts/CartContext";
import { useProducts } from "@/hooks/useProducts";
import ProductCard from "@/components/ProductCard";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { product, loading } = useProduct(id);
  const { addItem } = useCart();
  const { products } = useProducts();

  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const related = products.filter((p) => p.id !== id && p.category === product?.category).slice(0, 4);

  if (loading) {
    return (
      <div className="pt-16 min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="animate-pulse bg-stone-100 aspect-[3/4]" />
            <div className="space-y-4 pt-8">
              <div className="h-4 bg-stone-100 w-1/4" />
              <div className="h-8 bg-stone-100 w-3/4" />
              <div className="h-6 bg-stone-100 w-1/3" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="pt-16 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-stone-500">Product not found.</p>
          <button onClick={() => setLocation("/shop")} className="mt-4 text-xs tracking-widest uppercase underline">Back to Shop</button>
        </div>
      </div>
    );
  }

  const displayPrice = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;

  const handleAddToCart = () => {
    if (!selectedSize && product.sizes.length > 0) return;
    if (!selectedColor && product.colors.length > 0) return;
    addItem(product, quantity, selectedSize, selectedColor);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (!selectedSize && product.sizes.length > 0) return;
    if (!selectedColor && product.colors.length > 0) return;
    addItem(product, quantity, selectedSize, selectedColor);
    setLocation("/checkout");
  };

  return (
    <div className="pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-stone-400 mb-8">
          <button onClick={() => setLocation("/")} className="hover:text-stone-900 transition-colors">Home</button>
          <span>/</span>
          <button onClick={() => setLocation("/shop")} className="hover:text-stone-900 transition-colors">Shop</button>
          <span>/</span>
          <span className="text-stone-600">{product.name}</span>
        </div>

        <div className="grid md:grid-cols-2 gap-12 lg:gap-16">
          {/* Images */}
          <div className="space-y-3">
            <div className="relative overflow-hidden bg-stone-100 aspect-[3/4]">
              {product.images.length > 0 ? (
                <img src={product.images[selectedImg]} alt={product.name} className="w-full h-full object-cover" data-testid="img-product-main" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ShoppingBag size={48} className="text-stone-300" />
                </div>
              )}
              {product.images.length > 1 && (
                <>
                  <button onClick={() => setSelectedImg((i) => (i - 1 + product.images.length) % product.images.length)} className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-white/80 hover:bg-white transition-colors rounded-full">
                    <ChevronLeft size={16} />
                  </button>
                  <button onClick={() => setSelectedImg((i) => (i + 1) % product.images.length)} className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-white/80 hover:bg-white transition-colors rounded-full">
                    <ChevronRight size={16} />
                  </button>
                </>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <button key={i} onClick={() => setSelectedImg(i)} className={`shrink-0 w-16 h-20 overflow-hidden border-2 transition-colors ${i === selectedImg ? "border-stone-900" : "border-transparent"}`} data-testid={`button-img-${i}`}>
                    <img src={img} alt={`View ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="py-4">
            <p className="text-xs tracking-widest uppercase text-stone-400 mb-2">{product.category}</p>
            <h1 className="text-3xl font-light text-stone-900 mb-4" data-testid="text-product-name">{product.name}</h1>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-2xl text-stone-900" data-testid="text-product-price">₹{displayPrice.toLocaleString("en-IN")}</span>
              {hasDiscount && (
                <>
                  <span className="text-stone-400 line-through">₹{product.price.toLocaleString("en-IN")}</span>
                  <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5">
                    {Math.round((1 - product.discountPrice! / product.price) * 100)}% OFF
                  </span>
                </>
              )}
            </div>

            {/* Stock */}
            <div className="flex items-center gap-2 mb-6">
              <div className={`w-2 h-2 rounded-full ${product.stockQuantity > 0 ? "bg-green-500" : "bg-red-400"}`} />
              <span className="text-xs text-stone-500" data-testid="text-stock">
                {product.stockQuantity > 0 ? `In Stock (${product.stockQuantity} available)` : "Out of Stock"}
              </span>
            </div>

            {/* Description */}
            <p className="text-stone-600 text-sm leading-relaxed mb-8">{product.description}</p>

            {/* Colors */}
            {product.colors.length > 0 && (
              <div className="mb-6">
                <p className="text-xs tracking-widest uppercase text-stone-900 mb-3">Color: <span className="font-normal text-stone-500">{selectedColor}</span></p>
                <div className="flex gap-2 flex-wrap">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => setSelectedColor(c)}
                      className={`px-3 py-1.5 text-xs border transition-colors ${selectedColor === c ? "bg-stone-900 text-white border-stone-900" : "border-stone-200 text-stone-600 hover:border-stone-900"}`}
                      data-testid={`button-color-${c}`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {product.sizes.length > 0 && (
              <div className="mb-6">
                <p className="text-xs tracking-widest uppercase text-stone-900 mb-3">Size: <span className="font-normal text-stone-500">{selectedSize}</span></p>
                <div className="flex gap-2 flex-wrap">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`w-12 h-12 text-xs border transition-colors ${selectedSize === s ? "bg-stone-900 text-white border-stone-900" : "border-stone-200 text-stone-600 hover:border-stone-900"}`}
                      data-testid={`button-size-${s}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mb-8">
              <p className="text-xs tracking-widest uppercase text-stone-900 mb-3">Quantity</p>
              <div className="flex items-center gap-0 border border-stone-200 w-fit">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="w-10 h-10 flex items-center justify-center hover:bg-stone-50 transition-colors" data-testid="button-qty-minus">
                  <Minus size={14} />
                </button>
                <span className="w-12 text-center text-sm" data-testid="text-quantity">{quantity}</span>
                <button onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))} className="w-10 h-10 flex items-center justify-center hover:bg-stone-50 transition-colors" data-testid="button-qty-plus">
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Validation */}
            {product.sizes.length > 0 && !selectedSize && <p className="text-xs text-amber-600 mb-4">Please select a size</p>}
            {product.colors.length > 0 && !selectedColor && <p className="text-xs text-amber-600 mb-4">Please select a color</p>}

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleAddToCart}
                disabled={product.stockQuantity === 0}
                className="flex-1 flex items-center justify-center gap-2 bg-white border-2 border-stone-900 text-stone-900 py-4 text-xs tracking-widest uppercase hover:bg-stone-50 transition-colors disabled:opacity-40"
                data-testid="button-add-to-cart"
              >
                {added ? <><Check size={14} /> Added</> : <><ShoppingBag size={14} /> Add to Cart</>}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={product.stockQuantity === 0}
                className="flex-1 bg-stone-900 text-white py-4 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors disabled:opacity-40"
                data-testid="button-buy-now"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-20">
            <h2 className="text-2xl font-light text-stone-900 mb-8">You May Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
