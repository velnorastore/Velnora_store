import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import { useSettings } from "@/hooks/useSettings";

const POLICY_MAP = {
  returns: { key: "returnPolicy" as const, title: "Returns & Refund Policy" },
  shipping: { key: "shippingPolicy" as const, title: "Shipping Policy" },
  privacy: { key: "privacyPolicy" as const, title: "Privacy Policy" },
};

export default function PolicyPage() {
  const [location, setLocation] = useLocation();
  const { settings } = useSettings();

  const slug = location.replace("/policy/", "") as keyof typeof POLICY_MAP;
  const policy = POLICY_MAP[slug];

  if (!policy) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-stone-500">Policy not found.</p>
          <button onClick={() => setLocation("/")} className="mt-4 text-xs tracking-widest uppercase underline">Back to Home</button>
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
          <div className="prose prose-stone max-w-none">
            <p className="text-stone-600 leading-relaxed whitespace-pre-line">{text}</p>
          </div>
          <p className="mt-10 text-xs text-stone-400 border-t border-stone-100 pt-6">
            For any questions regarding this policy, contact us at{" "}
            <a href={`mailto:${settings.email}`} className="underline hover:text-stone-900">{settings.email}</a>
          </p>
        </div>
      </div>
    </div>
  );
}
