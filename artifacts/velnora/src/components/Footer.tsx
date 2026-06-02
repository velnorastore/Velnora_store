import { Link } from "wouter";
import { Instagram, Twitter, Facebook, Youtube } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";

export default function Footer() {
  const { settings } = useSettings();

  const socials = [
    { key: "socialInstagram", icon: Instagram, label: "Instagram", href: settings.socialInstagram },
    { key: "socialFacebook", icon: Facebook, label: "Facebook", href: settings.socialFacebook },
    { key: "socialTwitter", icon: Twitter, label: "Twitter", href: settings.socialTwitter },
    { key: "socialYoutube", icon: Youtube, label: "YouTube", href: settings.socialYoutube },
  ].filter((s) => s.href);

  return (
    <footer className="bg-stone-900 text-stone-400">
      {/* Main grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 pb-10 border-b border-stone-800">

          {/* Brand col — full width on mobile, spans 2 on md */}
          <div className="col-span-2 md:col-span-2">
            <Link href="/">
              <span className="text-2xl font-light tracking-[0.3em] text-white cursor-pointer">VELNORA</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed max-w-xs">
              {settings.footerTagline}
            </p>

            <div className="flex gap-4 mt-6">
              {socials.length > 0 ? socials.map(({ key, icon: Icon, label, href }) => (
                <a key={key} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}
                  className="w-8 h-8 border border-stone-700 flex items-center justify-center text-stone-400 hover:text-white hover:border-stone-500 transition-colors">
                  <Icon size={14} />
                </a>
              )) : (
                <>
                  <a href="#" className="w-8 h-8 border border-stone-700 flex items-center justify-center text-stone-400 hover:text-white hover:border-stone-500 transition-colors"><Instagram size={14} /></a>
                  <a href="#" className="w-8 h-8 border border-stone-700 flex items-center justify-center text-stone-400 hover:text-white hover:border-stone-500 transition-colors"><Twitter size={14} /></a>
                  <a href="#" className="w-8 h-8 border border-stone-700 flex items-center justify-center text-stone-400 hover:text-white hover:border-stone-500 transition-colors"><Facebook size={14} /></a>
                </>
              )}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-[10px] tracking-widest uppercase text-white mb-4 font-medium">Shop</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/shop"><span className="hover:text-white cursor-pointer transition-colors">All Products</span></Link></li>
              <li><Link href="/shop?filter=new"><span className="hover:text-white cursor-pointer transition-colors">New Arrivals</span></Link></li>
              <li><Link href="/shop?filter=best"><span className="hover:text-white cursor-pointer transition-colors">Best Sellers</span></Link></li>
              <li><Link href="/shop?filter=featured"><span className="hover:text-white cursor-pointer transition-colors">Featured</span></Link></li>
              <li><Link href="/shop?category=Dresses"><span className="hover:text-white cursor-pointer transition-colors">Dresses</span></Link></li>
              <li><Link href="/shop?category=Accessories"><span className="hover:text-white cursor-pointer transition-colors">Accessories</span></Link></li>
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="text-[10px] tracking-widest uppercase text-white mb-4 font-medium">Help</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/track-order"><span className="hover:text-white cursor-pointer transition-colors">Track Order</span></Link></li>
              <li><Link href="/policy/returns"><span className="hover:text-white cursor-pointer transition-colors">Returns & Refunds</span></Link></li>
              <li><Link href="/policy/shipping"><span className="hover:text-white cursor-pointer transition-colors">Shipping Info</span></Link></li>
              <li><Link href="/policy/privacy"><span className="hover:text-white cursor-pointer transition-colors">Privacy Policy</span></Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-[10px] tracking-widests uppercase text-white mb-4 font-medium">Contact</h4>
            <ul className="space-y-2.5 text-sm">
              {settings.email && (
                <li>
                  <a href={`mailto:${settings.email}`} className="hover:text-white transition-colors">{settings.email}</a>
                </li>
              )}
              {settings.whatsappNumber && (
                <li>
                  <a
                    href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}`}
                    target="_blank" rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    WhatsApp
                  </a>
                </li>
              )}
              {settings.contactAddress && (
                <li className="text-xs leading-relaxed">{settings.contactAddress}</li>
              )}
            </ul>
          </div>
        </div>

        {/* Trust badges */}
        <div className="py-6 border-b border-stone-800 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            { icon: "🚚", label: `Free Shipping`, sub: `On orders above ₹${settings.freeShippingThreshold.toLocaleString("en-IN")}` },
            { icon: "↩", label: "Easy Returns", sub: "Within 7 days of delivery" },
            { icon: "✓", label: "100% Authentic", sub: "Curated & verified pieces" },
            { icon: "🔒", label: "Secure Checkout", sub: "UPI & COD accepted" },
          ].map((b) => (
            <div key={b.label} className="flex flex-col items-center gap-1">
              <span className="text-lg">{b.icon}</span>
              <p className="text-xs text-white font-medium tracking-wide">{b.label}</p>
              <p className="text-[10px] text-stone-500">{b.sub}</p>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <p>{settings.footerText}</p>
          <div className="flex gap-4">
            <Link href="/policy/privacy"><span className="hover:text-white cursor-pointer transition-colors">Privacy</span></Link>
            <Link href="/policy/returns"><span className="hover:text-white cursor-pointer transition-colors">Returns</span></Link>
            <Link href="/policy/shipping"><span className="hover:text-white cursor-pointer transition-colors">Shipping</span></Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
