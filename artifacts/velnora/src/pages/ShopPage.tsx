import { useState, useMemo } from "react";
import { useSearch } from "wouter";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useProducts } from "@/hooks/useProducts";
import ProductCard from "@/components/ProductCard";

const CATEGORIES = ["All", "Dresses", "Tops", "Bottoms", "Outerwear", "Accessories"];
const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const COLORS = ["Black", "White", "Beige", "Navy", "Brown", "Ivory", "Grey", "Sage"];
const SORT_OPTIONS = [
  { label: "Newest First", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
];

export default function ShopPage() {
  const searchStr = useSearch();
  const params = new URLSearchParams(searchStr);
  const filterParam = params.get("filter");
  const categoryParam = params.get("category");

  const { products, loading } = useProducts();

  const [searchQ, setSearchQ] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(categoryParam || "All");
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 50000]);
  const [sortBy, setSortBy] = useState("newest");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const toggleSize = (s: string) => setSelectedSizes((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  const toggleColor = (c: string) => setSelectedColors((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);

  const filtered = useMemo(() => {
    let list = [...products];

    if (filterParam === "new") list = list.filter((p) => p.newArrival);
    else if (filterParam === "best") list = list.filter((p) => p.bestSeller);
    else if (filterParam === "featured") list = list.filter((p) => p.featured);

    if (selectedCategory !== "All") list = list.filter((p) => p.category === selectedCategory);
    if (searchQ) list = list.filter((p) => p.name.toLowerCase().includes(searchQ.toLowerCase()) || p.description.toLowerCase().includes(searchQ.toLowerCase()));
    if (selectedSizes.length > 0) list = list.filter((p) => selectedSizes.some((s) => p.sizes.includes(s)));
    if (selectedColors.length > 0) list = list.filter((p) => selectedColors.some((c) => p.colors.includes(c)));
    list = list.filter((p) => {
      const price = p.discountPrice ?? p.price;
      return price >= priceRange[0] && price <= priceRange[1];
    });

    if (sortBy === "price_asc") list.sort((a, b) => (a.discountPrice ?? a.price) - (b.discountPrice ?? b.price));
    else if (sortBy === "price_desc") list.sort((a, b) => (b.discountPrice ?? b.price) - (a.discountPrice ?? a.price));
    else list.sort((a, b) => b.createdAt - a.createdAt);

    return list;
  }, [products, filterParam, selectedCategory, searchQ, selectedSizes, selectedColors, priceRange, sortBy]);

  const pageTitle = filterParam === "new" ? "New Arrivals" : filterParam === "best" ? "Best Sellers" : filterParam === "featured" ? "Featured" : "Shop All";

  return (
    <div className="pt-16 min-h-screen">
      {/* Header */}
      <div className="bg-stone-50 py-12 text-center">
        <p className="text-xs tracking-widest uppercase text-stone-400 mb-2">Explore</p>
        <h1 className="text-4xl font-light text-stone-900">{pageTitle}</h1>
        <p className="mt-2 text-sm text-stone-500">{filtered.length} pieces</p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Toolbar */}
        <div className="flex items-center gap-4 mb-8">
          {/* Search */}
          <div className="flex-1 relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="search"
              placeholder="Search products..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-stone-200 text-sm focus:outline-none focus:border-stone-900 transition-colors"
              data-testid="input-search"
            />
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border border-stone-200 px-3 py-2.5 text-xs tracking-wide focus:outline-none focus:border-stone-900 bg-white"
            data-testid="select-sort"
          >
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>

          {/* Filters toggle mobile */}
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="flex items-center gap-2 border border-stone-200 px-4 py-2.5 text-xs tracking-widest uppercase hover:border-stone-900 transition-colors lg:hidden"
            data-testid="button-filters"
          >
            <SlidersHorizontal size={14} /> Filters
          </button>
        </div>

        <div className="flex gap-8">
          {/* Filters Sidebar */}
          <aside className={`w-56 shrink-0 ${filtersOpen ? "block" : "hidden"} lg:block`}>
            {/* Categories */}
            <div className="mb-8">
              <h3 className="text-xs tracking-widest uppercase text-stone-900 mb-3">Category</h3>
              <div className="space-y-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`block text-sm w-full text-left py-1 transition-colors ${selectedCategory === cat ? "text-stone-900 font-medium" : "text-stone-500 hover:text-stone-900"}`}
                    data-testid={`button-category-${cat}`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Sizes */}
            <div className="mb-8">
              <h3 className="text-xs tracking-widest uppercase text-stone-900 mb-3">Size</h3>
              <div className="flex flex-wrap gap-2">
                {SIZES.map((s) => (
                  <button
                    key={s}
                    onClick={() => toggleSize(s)}
                    className={`w-10 h-10 text-xs border transition-colors ${selectedSizes.includes(s) ? "bg-stone-900 text-white border-stone-900" : "border-stone-200 text-stone-600 hover:border-stone-900"}`}
                    data-testid={`button-size-${s}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Colors */}
            <div className="mb-8">
              <h3 className="text-xs tracking-widest uppercase text-stone-900 mb-3">Color</h3>
              <div className="space-y-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => toggleColor(c)}
                    className={`flex items-center gap-2 text-sm w-full text-left transition-colors ${selectedColors.includes(c) ? "text-stone-900 font-medium" : "text-stone-500 hover:text-stone-900"}`}
                    data-testid={`button-color-${c}`}
                  >
                    <span className={`w-3 h-3 rounded-full border border-stone-200 ${selectedColors.includes(c) ? "ring-2 ring-stone-900 ring-offset-1" : ""}`}
                      style={{ backgroundColor: c.toLowerCase() === "beige" ? "#d4b896" : c.toLowerCase() === "ivory" ? "#fffff0" : c.toLowerCase() === "sage" ? "#9caf88" : c.toLowerCase() }}
                    />
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Price */}
            <div className="mb-8">
              <h3 className="text-xs tracking-widest uppercase text-stone-900 mb-3">Price Range</h3>
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  value={priceRange[0]}
                  onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                  className="w-24 border border-stone-200 px-2 py-1.5 text-xs focus:outline-none"
                  placeholder="Min"
                  data-testid="input-price-min"
                />
                <span className="text-stone-400 text-xs">—</span>
                <input
                  type="number"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                  className="w-24 border border-stone-200 px-2 py-1.5 text-xs focus:outline-none"
                  placeholder="Max"
                  data-testid="input-price-max"
                />
              </div>
            </div>

            {/* Clear */}
            {(selectedSizes.length > 0 || selectedColors.length > 0 || selectedCategory !== "All") && (
              <button
                onClick={() => { setSelectedCategory("All"); setSelectedSizes([]); setSelectedColors([]); setPriceRange([0, 50000]); }}
                className="flex items-center gap-1 text-xs text-stone-500 hover:text-stone-900 underline"
                data-testid="button-clear-filters"
              >
                <X size={12} /> Clear filters
              </button>
            )}
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-stone-100 aspect-[3/4]" />
                    <div className="mt-3 h-3 bg-stone-100 w-1/2" />
                    <div className="mt-2 h-3 bg-stone-100 w-3/4" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-stone-400 text-sm">No products found.</p>
                <button onClick={() => { setSearchQ(""); setSelectedCategory("All"); setSelectedSizes([]); setSelectedColors([]); }} className="mt-4 text-xs tracking-widest uppercase underline text-stone-600">
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6" data-testid="product-grid">
                {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
