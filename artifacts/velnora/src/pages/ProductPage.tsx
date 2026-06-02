import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { ChevronLeft, ChevronRight, ShoppingBag, Minus, Plus, Check, Star, Send, Shield, RotateCcw, Truck, Package } from "lucide-react";
import { useProduct, useProducts } from "@/hooks/useProducts";
import { useCart } from "@/contexts/CartContext";
import { useSettings } from "@/hooks/useSettings";
import { useReviews, submitReview } from "@/hooks/useReviews";
import ProductCard from "@/components/ProductCard";

type Tab = "description" | "reviews" | "delivery";

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          onMouseEnter={() => setHover(s)}
          onMouseLeave={() => setHover(0)}
          className="transition-colors"
        >
          <Star
            size={22}
            fill={(hover || value) >= s ? "currentColor" : "none"}
            className={(hover || value) >= s ? "text-amber-400" : "text-stone-300"}
          />
        </button>
      ))}
    </div>
  );
}

function RatingBar({ label, count, total }: { label: string; count: number; total: number }) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  return (
    <div className="flex items-center gap-3 text-xs">
      <span className="text-stone-500 w-3">{label}</span>
      <div className="flex-1 h-1.5 bg-stone-100 rounded-full overflow-hidden">
        <div className="h-full bg-amber-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-stone-400 w-4 text-right">{count}</span>
    </div>
  );
}

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { product, loading } = useProduct(id);
  const { addItem } = useCart();
  const { settings } = useSettings();
  const { products } = useProducts();
  const { reviews, loading: reviewsLoading } = useReviews(id);

  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("description");

  // Review form
  const [reviewName, setReviewName] = useState("");
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const related = products.filter((p) => p.id !== id && p.category === product?.category).slice(0, 4);

  if (loading) {
    return (
      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="animate-pulse bg-stone-100 aspect-[3/4]" />
            <div className="space-y-4 pt-8">
              <div className="h-3 bg-stone-100 w-1/4 animate-pulse" />
              <div className="h-8 bg-stone-100 w-3/4 animate-pulse" />
              <div className="h-6 bg-stone-100 w-1/3 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Package size={40} className="mx-auto text-stone-200 mb-4" />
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

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewRating || !reviewName.trim() || !reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      await submitReview({
        productId: id,
        productName: product.name,
        customerName: reviewName.trim(),
        rating: reviewRating,
        comment: reviewComment.trim(),
        createdAt: Date.now(),
        approved: true,
      });
      setReviewSubmitted(true);
      setReviewName(""); setReviewRating(0); setReviewComment("");
    } catch {
      alert("Failed to submit review. Please try again.");
    } finally {
      setSubmittingReview(false);
    }
  };

  // Review stats
  const avgRating = reviews.length > 0 ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  const ratingCounts = [5, 4, 3, 2, 1].map((r) => ({ r, count: reviews.filter((rv) => rv.rating === r).length }));

  const trustItems = [
    settings.productTrust1 || "Free Delivery",
    settings.productTrust2 || "Easy Returns",
    settings.productTrust3 || "Secure Payment",
    settings.productTrust4 || "Authentic",
  ];
  const trustIcons = [Truck, RotateCcw, Shield, Check];

  const TABS: { key: Tab; label: string }[] = [
    { key: "description", label: "Description" },
    { key: "reviews", label: `Reviews${reviews.length > 0 ? ` (${reviews.length})` : ""}` },
    { key: "delivery", label: "Delivery & Returns" },
  ];

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-stone-400 mb-8">
          <button onClick={() => setLocation("/")} className="hover:text-stone-900 transition-colors">Home</button>
          <span>/</span>
          <button onClick={() => setLocation("/shop")} className="hover:text-stone-900 transition-colors">Shop</button>
          <span>/</span>
          <button onClick={() => setLocation(`/shop?category=${product.category}`)} className="hover:text-stone-900 transition-colors">{product.category}</button>
          <span>/</span>
          <span className="text-stone-600 truncate max-w-[200px]">{product.name}</span>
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
              {hasDiscount && (
                <div className="absolute top-4 left-4 bg-amber-500 text-white text-xs px-2 py-1 font-medium">
                  {Math.round((1 - product.discountPrice! / product.price) * 100)}% OFF
                </div>
              )}
              {product.images.length > 1 && (
                <>
                  <button onClick={() => setSelectedImg((i) => (i - 1 + product.images.length) % product.images.length)} className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-white/80 hover:bg-white transition-colors">
                    <ChevronLeft size={16} />
                  </button>
                  <button onClick={() => setSelectedImg((i) => (i + 1) % product.images.length)} className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-white/80 hover:bg-white transition-colors">
                    <ChevronRight size={16} />
                  </button>
                </>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <button key={i} onClick={() => setSelectedImg(i)}
                    className={`shrink-0 w-16 h-20 overflow-hidden border-2 transition-colors ${i === selectedImg ? "border-stone-900" : "border-transparent opacity-60 hover:opacity-100"}`}
                    data-testid={`button-img-${i}`}>
                    <img src={img} alt={`View ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="py-2">
            <p className="text-xs tracking-widest uppercase text-stone-400 mb-2">{product.category}</p>
            <h1 className="text-3xl font-light text-stone-900 mb-4" data-testid="text-product-name">{product.name}</h1>

            {/* Rating summary */}
            {reviews.length > 0 && (
              <button onClick={() => setActiveTab("reviews")} className="flex items-center gap-2 mb-4 group">
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={13} fill={avgRating >= s ? "currentColor" : "none"} className={avgRating >= s ? "text-amber-400" : "text-stone-300"} />
                  ))}
                </div>
                <span className="text-xs text-stone-500 group-hover:text-stone-900 transition-colors">{avgRating.toFixed(1)} · {reviews.length} review{reviews.length !== 1 ? "s" : ""}</span>
              </button>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-2xl text-stone-900" data-testid="text-product-price">₹{displayPrice.toLocaleString("en-IN")}</span>
              {hasDiscount && (
                <span className="text-stone-400 line-through">₹{product.price.toLocaleString("en-IN")}</span>
              )}
            </div>

            {/* Stock */}
            <div className="flex items-center gap-2 mb-6">
              <div className={`w-2 h-2 rounded-full ${product.stockQuantity > 0 ? "bg-green-500" : "bg-red-400"}`} />
              <span className="text-xs text-stone-500" data-testid="text-stock">
                {product.stockQuantity > 10 ? "In Stock" : product.stockQuantity > 0 ? `Only ${product.stockQuantity} left` : "Out of Stock"}
              </span>
            </div>

            {/* Colors */}
            {product.colors.length > 0 && (
              <div className="mb-5">
                <p className="text-xs tracking-widest uppercase text-stone-900 mb-3">
                  Color: <span className="font-normal text-stone-500 normal-case tracking-normal">{selectedColor}</span>
                </p>
                <div className="flex gap-2 flex-wrap">
                  {product.colors.map((c) => (
                    <button key={c} onClick={() => setSelectedColor(c)}
                      className={`px-4 py-1.5 text-xs border transition-colors ${selectedColor === c ? "bg-stone-900 text-white border-stone-900" : "border-stone-200 text-stone-600 hover:border-stone-900"}`}
                      data-testid={`button-color-${c}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {product.sizes.length > 0 && (
              <div className="mb-5">
                <p className="text-xs tracking-widest uppercase text-stone-900 mb-3">
                  Size: <span className="font-normal text-stone-500 normal-case tracking-normal">{selectedSize}</span>
                </p>
                <div className="flex gap-2 flex-wrap">
                  {product.sizes.map((s) => (
                    <button key={s} onClick={() => setSelectedSize(s)}
                      className={`w-12 h-12 text-xs border transition-colors ${selectedSize === s ? "bg-stone-900 text-white border-stone-900" : "border-stone-200 text-stone-600 hover:border-stone-900"}`}
                      data-testid={`button-size-${s}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="mb-6">
              <p className="text-xs tracking-widest uppercase text-stone-900 mb-3">Quantity</p>
              <div className="flex items-center border border-stone-200 w-fit">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="w-10 h-10 flex items-center justify-center hover:bg-stone-50 transition-colors" data-testid="button-qty-minus">
                  <Minus size={14} />
                </button>
                <span className="w-12 text-center text-sm" data-testid="text-quantity">{quantity}</span>
                <button onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))} className="w-10 h-10 flex items-center justify-center hover:bg-stone-50 transition-colors" data-testid="button-qty-plus">
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Validation hints */}
            {product.sizes.length > 0 && !selectedSize && <p className="text-xs text-amber-600 mb-3 flex items-center gap-1">↑ Please select a size to continue</p>}
            {product.colors.length > 0 && !selectedColor && <p className="text-xs text-amber-600 mb-3 flex items-center gap-1">↑ Please select a color to continue</p>}

            {/* CTA buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6">
              <button onClick={handleAddToCart} disabled={product.stockQuantity === 0}
                className="flex-1 flex items-center justify-center gap-2 bg-white border-2 border-stone-900 text-stone-900 py-4 text-xs tracking-widest uppercase hover:bg-stone-50 transition-colors disabled:opacity-40"
                data-testid="button-add-to-cart">
                {added ? <><Check size={14} /> Added!</> : <><ShoppingBag size={14} /> Add to Cart</>}
              </button>
              <button onClick={handleBuyNow} disabled={product.stockQuantity === 0}
                className="flex-1 bg-stone-900 text-white py-4 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors disabled:opacity-40"
                data-testid="button-buy-now">
                Buy Now
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-4 gap-2 py-4 border-t border-stone-100">
              {trustItems.map((text, i) => {
                const Icon = trustIcons[i];
                return (
                  <div key={text} className="flex flex-col items-center gap-1.5 text-center">
                    <Icon size={16} className="text-stone-400" />
                    <span className="text-[10px] text-stone-500 leading-tight">{text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="mt-16">
          <div className="flex border-b border-stone-200">
            {TABS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`px-6 py-3.5 text-xs tracking-widest uppercase transition-colors -mb-px border-b-2 ${activeTab === key ? "border-stone-900 text-stone-900" : "border-transparent text-stone-400 hover:text-stone-700"}`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Description Tab */}
          {activeTab === "description" && (
            <div className="py-8 max-w-2xl">
              <p className="text-stone-600 leading-relaxed text-sm">{product.description}</p>
              {(product.sizes.length > 0 || product.colors.length > 0) && (
                <div className="mt-8 space-y-4">
                  <h3 className="text-xs tracking-widest uppercase text-stone-900">Product Details</h3>
                  <dl className="space-y-2 text-sm">
                    <div className="flex gap-4">
                      <dt className="text-stone-400 w-28 shrink-0">Category</dt>
                      <dd className="text-stone-700">{product.category}</dd>
                    </div>
                    {product.sizes.length > 0 && (
                      <div className="flex gap-4">
                        <dt className="text-stone-400 w-28 shrink-0">Available Sizes</dt>
                        <dd className="text-stone-700">{product.sizes.join(", ")}</dd>
                      </div>
                    )}
                    {product.colors.length > 0 && (
                      <div className="flex gap-4">
                        <dt className="text-stone-400 w-28 shrink-0">Available Colors</dt>
                        <dd className="text-stone-700">{product.colors.join(", ")}</dd>
                      </div>
                    )}
                    <div className="flex gap-4">
                      <dt className="text-stone-400 w-28 shrink-0">SKU</dt>
                      <dd className="text-stone-700 font-mono text-xs">{product.id.slice(0, 8).toUpperCase()}</dd>
                    </div>
                  </dl>
                </div>
              )}
            </div>
          )}

          {/* Reviews Tab */}
          {activeTab === "reviews" && (
            <div className="py-8">
              {reviewsLoading ? (
                <div className="py-8 text-center text-stone-400 text-sm">Loading reviews...</div>
              ) : (
                <div className="grid lg:grid-cols-3 gap-12">
                  {/* Rating summary */}
                  <div>
                    {reviews.length > 0 ? (
                      <div className="bg-stone-50 p-6">
                        <div className="text-center mb-5">
                          <p className="text-5xl font-light text-stone-900">{avgRating.toFixed(1)}</p>
                          <div className="flex justify-center gap-0.5 mt-2">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star key={s} size={14} fill={avgRating >= s ? "currentColor" : "none"} className={avgRating >= s ? "text-amber-400" : "text-stone-200"} />
                            ))}
                          </div>
                          <p className="text-xs text-stone-400 mt-1">{reviews.length} review{reviews.length !== 1 ? "s" : ""}</p>
                        </div>
                        <div className="space-y-2">
                          {ratingCounts.map(({ r, count }) => (
                            <RatingBar key={r} label={String(r)} count={count} total={reviews.length} />
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="bg-stone-50 p-6 text-center">
                        <Star size={28} className="mx-auto text-stone-200 mb-2" />
                        <p className="text-sm text-stone-400">No reviews yet.</p>
                        <p className="text-xs text-stone-400 mt-1">Be the first to share your experience!</p>
                      </div>
                    )}

                    {/* Write review form */}
                    <div className="mt-6">
                      <h3 className="text-sm font-medium text-stone-900 mb-4">Write a Review</h3>
                      {reviewSubmitted ? (
                        <div className="bg-green-50 border border-green-100 p-4 text-center">
                          <Check size={20} className="mx-auto text-green-600 mb-2" />
                          <p className="text-sm text-green-700 font-medium">Thank you for your review!</p>
                          <button onClick={() => setReviewSubmitted(false)} className="text-xs text-green-600 underline mt-2">Write another</button>
                        </div>
                      ) : (
                        <form onSubmit={handleSubmitReview} className="space-y-3">
                          <div>
                            <label className="block text-xs text-stone-500 mb-1.5">Your Rating *</label>
                            <StarPicker value={reviewRating} onChange={setReviewRating} />
                          </div>
                          <div>
                            <label className="block text-xs text-stone-500 mb-1.5">Your Name *</label>
                            <input required value={reviewName} onChange={(e) => setReviewName(e.target.value)} placeholder="First name or initials" className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900 transition-colors" />
                          </div>
                          <div>
                            <label className="block text-xs text-stone-500 mb-1.5">Your Review *</label>
                            <textarea required value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} rows={3} placeholder="Share your experience with this product..." className="w-full border border-stone-200 px-3 py-2 text-sm focus:outline-none focus:border-stone-900 transition-colors resize-none" />
                          </div>
                          <button type="submit" disabled={submittingReview || !reviewRating || !reviewName.trim() || !reviewComment.trim()}
                            className="w-full flex items-center justify-center gap-2 bg-stone-900 text-white py-3 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors disabled:opacity-40">
                            <Send size={12} />
                            {submittingReview ? "Submitting..." : "Submit Review"}
                          </button>
                        </form>
                      )}
                    </div>
                  </div>

                  {/* Review list */}
                  <div className="lg:col-span-2">
                    {reviews.length === 0 ? (
                      <div className="py-8 text-center text-stone-400">
                        <p className="text-sm">No reviews yet — yours could be first!</p>
                      </div>
                    ) : (
                      <div className="space-y-5">
                        {reviews.map((r) => (
                          <div key={r.id} className="border-b border-stone-100 pb-5">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <p className="text-sm font-medium text-stone-900">{r.customerName}</p>
                                <p className="text-xs text-stone-400">{new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                              </div>
                              <div className="flex gap-0.5">
                                {[1, 2, 3, 4, 5].map((s) => (
                                  <Star key={s} size={12} fill={r.rating >= s ? "currentColor" : "none"} className={r.rating >= s ? "text-amber-400" : "text-stone-200"} />
                                ))}
                              </div>
                            </div>
                            <p className="text-sm text-stone-600 leading-relaxed">{r.comment}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Delivery & Returns Tab */}
          {activeTab === "delivery" && (
            <div className="py-8 max-w-2xl">
              <div className="space-y-8">
                <div className="flex gap-5">
                  <Truck size={20} className="text-stone-400 mt-0.5 shrink-0" />
                  <div>
                    <h3 className="text-sm font-medium text-stone-900 mb-2">Delivery</h3>
                    <p className="text-sm text-stone-600 leading-relaxed">{settings.shippingPolicy}</p>
                    <p className="text-xs text-stone-500 mt-2 bg-stone-50 px-3 py-2">
                      {settings.freeShippingThreshold > 0
                        ? `Free shipping on orders above ₹${settings.freeShippingThreshold.toLocaleString("en-IN")}. Standard shipping: ₹${settings.shippingFee}.`
                        : `Standard shipping: ₹${settings.shippingFee} per order.`}
                    </p>
                  </div>
                </div>
                <div className="flex gap-5">
                  <RotateCcw size={20} className="text-stone-400 mt-0.5 shrink-0" />
                  <div>
                    <h3 className="text-sm font-medium text-stone-900 mb-2">Returns & Exchanges</h3>
                    <p className="text-sm text-stone-600 leading-relaxed">{settings.returnPolicy}</p>
                  </div>
                </div>
                <div className="flex gap-5">
                  <Shield size={20} className="text-stone-400 mt-0.5 shrink-0" />
                  <div>
                    <h3 className="text-sm font-medium text-stone-900 mb-2">Authenticity Guarantee</h3>
                    <p className="text-sm text-stone-600 leading-relaxed">Every VELNORA piece is curated and verified for authenticity. We guarantee 100% genuine products.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-20 pt-12 border-t border-stone-100">
            <h2 className="text-2xl font-light text-stone-900 mb-8">You May Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
