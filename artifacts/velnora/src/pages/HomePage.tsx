import { useState, useEffect } from "react";
import { Link } from "wouter";
import { ArrowRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useProducts } from "@/hooks/useProducts";
import { useSettings, DEFAULT_BANNERS } from "@/hooks/useSettings";
import ProductCard from "@/components/ProductCard";

const TESTIMONIALS = [
  { id: "1", name: "Priya M.", location: "Mumbai", review: "Absolutely stunning quality. The fabric feels incredibly luxurious and the cut is perfect.", rating: 5 },
  { id: "2", name: "Aisha K.", location: "Delhi", review: "VELNORA has redefined my wardrobe. Every piece I've ordered has exceeded my expectations.", rating: 5 },
  { id: "3", name: "Riya S.", location: "Bengaluru", review: "Exceptional attention to detail. This is what true luxury fashion feels like.", rating: 5 },
];

export default function HomePage() {
  const { settings } = useSettings();
  const { products: allProducts } = useProducts();
  const { products: featured } = useProducts({ featured: true });
  const { products: newArrivals } = useProducts({ newArrival: true });
  const { products: bestSellers } = useProducts({ bestSeller: true });
  const [heroIdx, setHeroIdx] = useState(0);

  const slides = settings.banners && settings.banners.length > 0 ? settings.banners : DEFAULT_BANNERS;

  // Curated featured products from settings, fall back to flagged ones
  const featuredProducts =
    settings.featuredProductIds && settings.featuredProductIds.length > 0
      ? settings.featuredProductIds
          .map((id) => allProducts.find((p) => p.id === id))
          .filter(Boolean) as typeof allProducts
      : featured;

  useEffect(() => {
    const t = setInterval(() => setHeroIdx((i) => (i + 1) % slides.length), 5000);
    return () => clearInterval(t);
  }, [slides.length]);

  const currentSlide = slides[heroIdx] ?? slides[0];

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[90vh] overflow-hidden" data-testid="section-hero">
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ${i === heroIdx ? "opacity-100" : "opacity-0"}`}
          >
            <img src={slide.imageUrl} alt={slide.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/35" />
          </div>
        ))}

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white z-10 px-4">
          {currentSlide.tagline && (
            <p className="text-xs tracking-[0.4em] uppercase mb-4 opacity-80">{currentSlide.tagline}</p>
          )}
          <h1 className="text-5xl md:text-7xl font-light leading-tight mb-6">{currentSlide.title}</h1>
          <p className="text-lg md:text-xl font-light max-w-lg opacity-90 mb-10">{currentSlide.subtitle}</p>
          <Link href={currentSlide.link || "/shop"}>
            <button className="border border-white px-10 py-3.5 text-xs tracking-widest uppercase hover:bg-white hover:text-stone-900 transition-all duration-300" data-testid="button-hero-shop">
              Shop Now
            </button>
          </Link>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {slides.map((_, i) => (
            <button key={i} onClick={() => setHeroIdx(i)} className={`h-1.5 rounded-full transition-all ${i === heroIdx ? "bg-white w-6" : "bg-white/50 w-1.5"}`} />
          ))}
        </div>
        <button onClick={() => setHeroIdx((i) => (i - 1 + slides.length) % slides.length)} className="absolute left-4 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/20 hover:bg-white/40 transition-colors text-white rounded-full">
          <ChevronLeft size={20} />
        </button>
        <button onClick={() => setHeroIdx((i) => (i + 1) % slides.length)} className="absolute right-4 top-1/2 -translate-y-1/2 z-10 p-2 bg-white/20 hover:bg-white/40 transition-colors text-white rounded-full">
          <ChevronRight size={20} />
        </button>
      </section>

      {/* Category Strip */}
      <section className="py-12 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Dresses", img: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&q=80", cat: "Dresses" },
              { label: "Tops", img: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&q=80", cat: "Tops" },
              { label: "Bottoms", img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80", cat: "Bottoms" },
              { label: "Accessories", img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80", cat: "Accessories" },
            ].map((cat) => (
              <Link key={cat.cat} href={`/shop?category=${cat.cat}`}>
                <div className="relative overflow-hidden aspect-square group cursor-pointer" data-testid={`card-category-${cat.cat}`}>
                  <img src={cat.img} alt={cat.label} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
                  <div className="absolute inset-0 flex items-end p-4">
                    <span className="text-white text-sm tracking-widest uppercase">{cat.label}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {settings.showFeaturedProducts !== false && featuredProducts.length > 0 && (
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-xs tracking-widest uppercase text-stone-400 mb-2">Curated for You</p>
                <h2 className="text-3xl font-light text-stone-900">Featured Pieces</h2>
              </div>
              <Link href="/shop?filter=featured">
                <span className="flex items-center gap-2 text-xs tracking-widest uppercase text-stone-600 hover:text-stone-900 cursor-pointer">
                  View All <ArrowRight size={14} />
                </span>
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {featuredProducts.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* Brand Story */}
      {settings.showBrandStory !== false && (
        <section className="py-20 bg-stone-900 text-white" data-testid="section-brand">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-16 items-center">
              <div>
                <p className="text-xs tracking-widest uppercase text-stone-400 mb-4">Our Story</p>
                <h2 className="text-3xl md:text-4xl font-light leading-relaxed mb-6">Crafted with Purpose, Worn with Pride</h2>
                <p className="text-stone-300 leading-relaxed mb-8">{settings.brandStory}</p>
                <Link href="/shop">
                  <button className="border border-white px-8 py-3 text-xs tracking-widest uppercase hover:bg-white hover:text-stone-900 transition-all">
                    Explore Collection
                  </button>
                </Link>
              </div>
              <div className="relative h-80 md:h-96">
                <img
                  src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=80"
                  alt="Brand Story"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {settings.showNewArrivals !== false && newArrivals.length > 0 && (
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-xs tracking-widest uppercase text-stone-400 mb-2">Just In</p>
                <h2 className="text-3xl font-light text-stone-900">New Arrivals</h2>
              </div>
              <Link href="/shop?filter=new">
                <span className="flex items-center gap-2 text-xs tracking-widest uppercase text-stone-600 hover:text-stone-900 cursor-pointer">
                  View All <ArrowRight size={14} />
                </span>
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {newArrivals.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* Best Sellers */}
      {settings.showBestSellers !== false && bestSellers.length > 0 && (
        <section className="py-20 bg-stone-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-xs tracking-widest uppercase text-stone-400 mb-2">Customer Favourites</p>
                <h2 className="text-3xl font-light text-stone-900">Best Sellers</h2>
              </div>
              <Link href="/shop?filter=best">
                <span className="flex items-center gap-2 text-xs tracking-widest uppercase text-stone-600 hover:text-stone-900 cursor-pointer">
                  View All <ArrowRight size={14} />
                </span>
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {bestSellers.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {settings.showTestimonials !== false && (
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <p className="text-xs tracking-widest uppercase text-stone-400 mb-2">Reviews</p>
              <h2 className="text-3xl font-light text-stone-900">What Our Customers Say</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {TESTIMONIALS.map((t) => (
                <div key={t.id} className="p-8 border border-stone-100 hover:border-stone-200 transition-colors" data-testid={`card-testimonial-${t.id}`}>
                  <div className="flex gap-1 mb-4">
                    {[...Array(t.rating)].map((_, i) => <Star key={i} size={12} fill="currentColor" className="text-amber-500" />)}
                  </div>
                  <p className="text-stone-600 text-sm leading-relaxed mb-4 italic">"{t.review}"</p>
                  <div>
                    <p className="text-sm font-medium text-stone-900">{t.name}</p>
                    {t.location && <p className="text-xs text-stone-400">{t.location}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter */}
      {settings.showNewsletter !== false && (
        <section className="py-16 bg-stone-100">
          <div className="max-w-xl mx-auto px-4 text-center">
            <p className="text-xs tracking-widest uppercase text-stone-400 mb-2">Stay Connected</p>
            <h2 className="text-2xl font-light text-stone-900 mb-4">Join the VELNORA Circle</h2>
            <p className="text-sm text-stone-500 mb-8">Be the first to know about new arrivals, exclusive offers, and style inspiration.</p>
            <form className="flex gap-0" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Your email address"
                className="flex-1 border border-stone-300 px-4 py-3 text-sm focus:outline-none focus:border-stone-900 transition-colors"
                data-testid="input-newsletter-email"
              />
              <button type="submit" className="bg-stone-900 text-white px-6 py-3 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors" data-testid="button-newsletter-submit">
                Subscribe
              </button>
            </form>
          </div>
        </section>
      )}
    </div>
  );
}
