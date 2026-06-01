import { Link } from "wouter";
import { Instagram, Twitter, Facebook, Youtube, X } from "lucide-react";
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
    <footer className="bg-stone-900 text-stone-300 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 pb-12 border-b border-stone-700">
          {/* Brand */}
          <div className="md:col-span-1">
            <span className="text-2xl font-light tracking-[0.3em] text-white">VELNORA</span>
            <p className="mt-4 text-sm text-stone-400 leading-relaxed">
              Luxury fashion for the discerning few. Curated with care, crafted with purpose.
            </p>
            {socials.length > 0 ? (
              <div className="flex gap-4 mt-6">
                {socials.map(({ key, icon: Icon, label, href }) => (
                  <a key={key} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="text-stone-400 hover:text-white transition-colors">
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            ) : (
              <div className="flex gap-4 mt-6">
                <a href="#" className="text-stone-400 hover:text-white transition-colors"><Instagram size={18} /></a>
                <a href="#" className="text-stone-400 hover:text-white transition-colors"><Twitter size={18} /></a>
                <a href="#" className="text-stone-400 hover:text-white transition-colors"><Facebook size={18} /></a>
              </div>
            )}
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-xs tracking-widest uppercase text-white mb-4">Shop</h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="/shop"><span className="hover:text-white cursor-pointer transition-colors">All Products</span></Link></li>
              <li><Link href="/shop?filter=new"><span className="hover:text-white cursor-pointer transition-colors">New Arrivals</span></Link></li>
              <li><Link href="/shop?filter=best"><span className="hover:text-white cursor-pointer transition-colors">Best Sellers</span></Link></li>
              <li><Link href="/shop?filter=featured"><span className="hover:text-white cursor-pointer transition-colors">Featured</span></Link></li>
            </ul>
          </div>

          {/* Help */}
          <div>
            <h4 className="text-xs tracking-widest uppercase text-white mb-4">Help</h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="/track-order"><span className="hover:text-white cursor-pointer transition-colors">Track Order</span></Link></li>
              <li><Link href="/policy/returns"><span className="hover:text-white cursor-pointer transition-colors">Returns</span></Link></li>
              <li><Link href="/policy/shipping"><span className="hover:text-white cursor-pointer transition-colors">Shipping Info</span></Link></li>
              <li><Link href="/policy/privacy"><span className="hover:text-white cursor-pointer transition-colors">Privacy Policy</span></Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs tracking-widest uppercase text-white mb-4">Contact</h4>
            <ul className="space-y-3 text-sm">
              {settings.email && <li>{settings.email}</li>}
              {settings.whatsappNumber && (
                <li>
                  <a
                    href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    WhatsApp: {settings.whatsappNumber}
                  </a>
                </li>
              )}
              {settings.contactAddress && <li className="text-stone-400 text-xs leading-relaxed">{settings.contactAddress}</li>}
            </ul>
          </div>
        </div>

        {/* Shipping badge */}
        {settings.freeShippingThreshold > 0 && (
          <div className="pt-6 pb-4 text-center text-xs text-stone-500">
            Free shipping on orders above ₹{settings.freeShippingThreshold.toLocaleString("en-IN")} · Standard delivery ₹{settings.shippingFee}
          </div>
        )}

        <div className="pt-4 border-t border-stone-800 text-center text-xs text-stone-500 tracking-wide">
          {settings.footerText}
        </div>
      </div>
    </footer>
  );
}
