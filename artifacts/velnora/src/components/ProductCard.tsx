import { Link } from "wouter";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const displayPrice = product.discountPrice ?? product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;

  return (
    <Link href={`/product/${product.id}`}>
      <div
        className="group cursor-pointer"
        data-testid={`card-product-${product.id}`}
      >
        {/* Image */}
        <div className="relative overflow-hidden bg-stone-100 aspect-[3/4]">
          {product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              data-testid={`img-product-${product.id}`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-stone-100">
              <ShoppingBag size={32} className="text-stone-300" />
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1">
            {product.newArrival && (
              <span className="px-2 py-0.5 bg-stone-900 text-white text-[9px] tracking-widest uppercase">
                New
              </span>
            )}
            {hasDiscount && (
              <span className="px-2 py-0.5 bg-amber-700 text-white text-[9px] tracking-widest uppercase">
                Sale
              </span>
            )}
          </div>

          {/* Quick Add Overlay */}
          <div className="absolute inset-x-0 bottom-0 bg-white/90 py-3 text-center text-xs tracking-widest uppercase text-stone-900 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            View Product
          </div>
        </div>

        {/* Info */}
        <div className="mt-3 px-1">
          <p className="text-xs text-stone-400 tracking-widest uppercase">{product.category}</p>
          <h3 className="mt-1 text-sm font-medium text-stone-900 truncate" data-testid={`text-name-${product.id}`}>
            {product.name}
          </h3>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-sm text-stone-900" data-testid={`text-price-${product.id}`}>
              ₹{displayPrice.toLocaleString("en-IN")}
            </span>
            {hasDiscount && (
              <span className="text-xs text-stone-400 line-through">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
