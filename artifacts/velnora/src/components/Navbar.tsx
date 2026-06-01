import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingBag, Menu, X, Search } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/hooks/useSettings";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { itemCount } = useCart();
  const { isAdmin } = useAuth();
  const { settings } = useSettings();

  const navLinks = [
    { label: "Shop", href: "/shop" },
    { label: "New Arrivals", href: "/shop?filter=new" },
    { label: "Best Sellers", href: "/shop?filter=best" },
    { label: "Track Order", href: "/track-order" },
  ];

  return (
    <>
      {/* Announcement Bar */}
      {settings.announcementEnabled && settings.announcementText && (
        <div className="bg-stone-900 text-white text-center py-2.5 text-[11px] tracking-widest px-4" data-testid="announcement-bar">
          {settings.announcementText}
        </div>
      )}

      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-stone-100" data-testid="navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/">
              <span className="text-2xl font-light tracking-[0.3em] text-stone-900 cursor-pointer select-none" data-testid="logo">
                VELNORA
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link key={link.href} href={link.href}>
                  <span className="text-xs tracking-widest uppercase text-stone-600 hover:text-stone-900 transition-colors cursor-pointer">
                    {link.label}
                  </span>
                </Link>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setLocation("/shop")}
                className="p-2 text-stone-600 hover:text-stone-900 transition-colors"
                data-testid="button-search"
              >
                <Search size={18} />
              </button>
              <Link href="/cart">
                <button className="relative p-2 text-stone-600 hover:text-stone-900 transition-colors" data-testid="button-cart">
                  <ShoppingBag size={18} />
                  {itemCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-stone-900 text-white text-[9px] rounded-full flex items-center justify-center font-medium">
                      {itemCount}
                    </span>
                  )}
                </button>
              </Link>
              {/* Mobile Menu */}
              <button
                className="md:hidden p-2 text-stone-600"
                onClick={() => setMenuOpen(!menuOpen)}
                data-testid="button-mobile-menu"
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden bg-white border-t border-stone-100 py-4 px-4">
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <div
                  onClick={() => setMenuOpen(false)}
                  className="py-3 text-xs tracking-widest uppercase text-stone-600 hover:text-stone-900 cursor-pointer border-b border-stone-50"
                >
                  {link.label}
                </div>
              </Link>
            ))}
          </div>
        )}
      </nav>
    </>
  );
}
