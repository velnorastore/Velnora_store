import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";

const POLICY_MAP: Record<string, { key: "returnPolicy" | "shippingPolicy" | "privacyPolicy"; title: string }> = {
  returns: { key: "returnPolicy", title: "Returns & Refund Policy" },
  shipping: { key: "shippingPolicy", title: "Shipping Policy" },
  privacy: { key: "privacyPolicy", title: "Privacy Policy" },
};

export default function PolicyPage() {
  const [location, setLocation] = useLocation();
  const { settings } = useSettings();

  const slug = location.split("/").pop() ?? "";
  const policy = POLICY_MAP[slug];

  if (!policy) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-stone-500 mb-4">Policy page not found.</p>
          <button onClick={() => setLocation("/")} className="text-xs tracking-widest uppercase underline">Back to Home</button>
        </div>
      </div>
    );
  }

  const text = settings[policy.key];

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <button
          onClick={() => setLocation("/")}
          className="flex items-center gap-2 text-stone-400 hover:text-stone-900 text-xs tracking-widest uppercase mb-8 transition-colors"
        >
          <ArrowLeft size={14} /> Back to Home
        </button>

        <div className="bg-white p-8 sm:p-12 shadow-sm">
          <p className="text-xs tracking-widest uppercase text-stone-400 mb-4">Legal</p>
          <h1 className="text-3xl font-light text-stone-900 mb-8">{policy.title}</h1>
          {text ? (
            <p className="text-stone-600 leading-relaxed whitespace-pre-line text-sm">{text}</p>
          ) : (
            <p className="text-stone-400 text-sm italic">This policy has not been set up yet. Please contact us directly.</p>
          )}
          <div className="mt-10 pt-6 border-t border-stone-100 text-xs text-stone-400">
            For questions about this policy, contact us at{" "}
            <a href={`mailto:${settings.email}`} className="underline hover:text-stone-900">{settings.email}</a>
          </div>
        </div>
      </div>
    </div>
  );
}
