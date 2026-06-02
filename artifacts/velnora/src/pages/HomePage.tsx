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

  const defaultSlides = [
    {
      ...DEFAULT_BANNERS[0],
      tagline: settings.heroTagline || DEFAULT_BANNERS[0].tagline,
      title: settings.heroTitle || DEFAULT_BANNERS[0].title,
      subtitle: settings.heroSubtitle || DEFAULT_BANNERS[0].subtitle,
    },
    ...DEFAULT_BANNERS.slice(1),
  ];
  const slides = settings.banners && settings.banners.length > 0 ? settings.banners : defaultSlides;

  const featuredProducts =
    settings.featuredProductIds && settings.featuredProductIds.length > 0
      ? settings.featuredProductIds
          .map((id) => allProducts.find((p) => p.id === id))
          .filter(Boolean) as typeof allProducts
      : featured;

  useEffect(() => {
    const t = setInterval(() => setHeroIdx((i) => (i + 1) % slides.length), 5500);
    return () => clearInterval(t);
  }, [slides.length]);

  const currentSlide = slides[heroIdx] ?? slides[0];

  return (
    <div>
      {/* ── Hero Slideshow ── */}
      <section className="relative h-[92vh] overflow-hidden">
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1200 ${i === heroIdx ? "opacity-100" : "opacity-0"}`}
          >
            <img src={slide.imageUrl} alt={slide.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/30 to-black/50" />
          </div>
        ))}

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white z-10 px-4">
          {currentSlide.tagline && (
            <p className="text-[11px] tracking-[0.5em] uppercase mb-5 opacity-80 font-light">{currentSlide.tagline}</p>
          )}
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-light leading-tight mb-6 max-w-4xl">{currentSlide.title}</h1>
          <p className="text-base md:text-xl font-light max-w-lg opacity-85 mb-10 leading-relaxed">{currentSlide.subtitle}</p>
          <Link href={currentSlide.link || "/shop"}>
            <button className="border border-white/80 px-12 py-4 text-xs tracking-[0.3em] uppercase hover:bg-white hover:text-stone-900 transition-all duration-300 font-light">
              {settings.heroCta || "Shop Now"}
            </button>
          </Link>
        </div>

        {/* Dot indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setHeroIdx(i)}
              className={`h-px rounded-none transition-all duration-300 ${i === heroIdx ? "bg-white w-8" : "bg-white/40 w-4"}`}
            />
          ))}
        </div>

        {/* Arrows */}
        <button
          onClick={() => setHeroIdx((i) => (i - 1 + slides.length) % slides.length)}
          className="absolute left-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/10 hover:bg-white/25 backdrop-blur-sm transition-colors text-white flex items-center justify-center"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          onClick={() => setHeroIdx((i) => (i + 1) % slides.length)}
          className="absolute right-5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/10 hover:bg-white/25 backdrop-blur-sm transition-colors text-white flex items-center justify-center"
        >
          <ChevronRight size={18} />
        </button>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 right-8 z-10 hidden md:flex flex-col items-center gap-2">
          <div className="w-px h-12 bg-white/30 relative overflow-hidden">
            <div className="absolute top-0 w-full bg-white/80 animate-bounce" style={{ height: "30%" }} />
          </div>
        </div>
      </section>

      {/* ── Trust Strip ── */}
      <section className="bg-stone-900 text-white py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-8 md:gap-16 flex-wrap text-[10px] tracking-widest uppercase">
            <span className="flex items-center gap-2 opacity-80">
              <span>●</span> Free Shipping Above ₹{settings.freeShippingThreshold.toLocaleString("en-IN")}
            </span>
            <span className="flex items-center gap-2 opacity-80"><span>●</span> 7-Day Easy Returns</span>
            <span className="flex items-center gap-2 opacity-80"><span>●</span> 100% Authentic</span>
            <span className="flex items-center gap-2 opacity-80"><span>●</span> Secure Payments</span>
          </div>
        </div>
      </section>

      {/* ── Category Grid ── */}
      <section className="py-14 bg-stone-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {settings.sectionCategoryTitle && (
            <h2 className="text-center text-2xl font-light text-stone-900 mb-8">{settings.sectionCategoryTitle}</h2>
          )}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {[
              { label: "Dresses", img: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&q=80", cat: "Dresses" },
              { label: "Tops", img: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80", cat: "Tops" },
              { label: "Bottoms", img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80", cat: "Bottoms" },
              { label: "Accessories", img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80", cat: "Accessories" },
            ].map((cat) => (
              <Link key={cat.cat} href={`/shop?category=${cat.cat}`}>
                <div className="relative overflow-hidden aspect-[3/4] group cursor-pointer">
                  <img src={cat.img} alt={cat.label} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-107" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/35 transition-colors" />
                  <div className="absolute inset-0 flex items-end p-5">
                    <div>
                      <p className="text-white text-sm tracking-[0.2em] uppercase font-light">{cat.label}</p>
                      <p className="text-white/60 text-xs mt-0.5 tracking-widest">Shop →</p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Products ── */}
      {settings.showFeaturedProducts !== false && featuredProducts.length > 0 && (
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-xs tracking-widest uppercase text-stone-400 mb-2">{settings.sectionFeaturedTagline}</p>
                <h2 className="text-3xl font-light text-stone-900">{settings.sectionFeaturedTitle}</h2>
              </div>
              <Link href="/shop?filter=featured">
                <span className="flex items-center gap-2 text-xs tracking-widest uppercase text-stone-500 hover:text-stone-900 cursor-pointer transition-colors">
                  View All <ArrowRight size={13} />
                </span>
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {featuredProducts.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── Brand Story ── */}
      {settings.showBrandStory !== false && (
        <section className="py-20 bg-stone-900 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-16 items-center">
              <div>
                <p className="text-xs tracking-widest uppercase text-stone-400 mb-4">{settings.sectionBrandTagline}</p>
                <h2 className="text-3xl md:text-4xl font-light leading-relaxed mb-6">{settings.sectionBrandTitle}</h2>
                <p className="text-stone-300 leading-relaxed mb-8">{settings.brandStory}</p>
                <p className="text-stone-400 text-sm mb-8">{settings.sectionBrandSubtitle}</p>
                <Link href="/shop">
                  <button className="border border-white/60 px-8 py-3 text-xs tracking-widest uppercase hover:bg-white hover:text-stone-900 transition-all">
                    Explore Collection
                  </button>
                </Link>
              </div>
              <div className="relative h-80 md:h-[460px] overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&q=80"
                  alt="Brand Story"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/10" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── New Arrivals ── */}
      {settings.showNewArrivals !== false && newArrivals.length > 0 && (
        <section className="py-20 bg-stone-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-xs tracking-widest uppercase text-stone-400 mb-2">{settings.sectionNewArrivalsTagline}</p>
                <h2 className="text-3xl font-light text-stone-900">{settings.sectionNewArrivalsTitle}</h2>
              </div>
              <Link href="/shop?filter=new">
                <span className="flex items-center gap-2 text-xs tracking-widest uppercase text-stone-500 hover:text-stone-900 cursor-pointer transition-colors">
                  View All <ArrowRight size={13} />
                </span>
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {newArrivals.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── Best Sellers ── */}
      {settings.showBestSellers !== false && bestSellers.length > 0 && (
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-xs tracking-widest uppercase text-stone-400 mb-2">{settings.sectionBestSellersTagline}</p>
                <h2 className="text-3xl font-light text-stone-900">{settings.sectionBestSellersTitle}</h2>
              </div>
              <Link href="/shop?filter=best">
                <span className="flex items-center gap-2 text-xs tracking-widest uppercase text-stone-500 hover:text-stone-900 cursor-pointer transition-colors">
                  View All <ArrowRight size={13} />
                </span>
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {bestSellers.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── Testimonials ── */}
      {settings.showTestimonials !== false && (
        <section className="py-20 bg-stone-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <p className="text-xs tracking-widest uppercase text-stone-400 mb-2">{settings.sectionTestimonialsTagline}</p>
              <h2 className="text-3xl font-light text-stone-900">{settings.sectionTestimonialsTitle}</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((t) => (
                <div key={t.id} className="bg-white p-8 border border-stone-100 hover:border-stone-200 hover:shadow-sm transition-all">
                  <div className="flex gap-1 mb-5">
                    {[...Array(t.rating)].map((_, i) => <Star key={i} size={12} fill="currentColor" className="text-amber-400" />)}
                  </div>
                  <p className="text-stone-600 text-sm leading-relaxed mb-5 italic">"{t.review}"</p>
                  <div className="border-t border-stone-50 pt-4">
                    <p className="text-sm font-medium text-stone-900">{t.name}</p>
                    {t.location && <p className="text-xs text-stone-400 mt-0.5">{t.location}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Newsletter ── */}
      {settings.showNewsletter !== false && (
        <section className="py-20 bg-stone-900 text-white">
          <div className="max-w-xl mx-auto px-4 text-center">
            <p className="text-[11px] tracking-[0.4em] uppercase text-stone-400 mb-3">{settings.sectionNewsletterTagline}</p>
            <h2 className="text-3xl font-light mb-4">{settings.sectionNewsletterTitle}</h2>
            <p className="text-stone-400 text-sm mb-8 leading-relaxed">{settings.sectionNewsletterBody}</p>
            <form className="flex" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Your email address"
                className="flex-1 bg-stone-800 border border-stone-700 px-4 py-3.5 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-stone-500 transition-colors"
              />
              <button
                type="submit"
                className="bg-white text-stone-900 px-6 py-3.5 text-xs tracking-widests uppercase font-medium hover:bg-stone-100 transition-colors whitespace-nowrap shrink-0"
              >
                Subscribe
              </button>
            </form>
            <p className="text-xs text-stone-500 mt-3">No spam, ever. Unsubscribe at any time.</p>
          </div>
        </section>
      )}
    </div>
  );
}
