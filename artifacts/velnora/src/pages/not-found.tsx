import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 px-4">
      <p className="text-[120px] font-light text-stone-100 leading-none select-none">404</p>
      <div className="text-center -mt-6">
        <p className="text-xs tracking-[0.4em] uppercase text-stone-400 mb-3">Page Not Found</p>
        <h1 className="text-3xl font-light text-stone-900 mb-4">This page doesn't exist</h1>
        <p className="text-stone-500 text-sm mb-8 max-w-sm">
          The page you're looking for may have been moved, deleted, or never existed.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => setLocation("/")}
            className="bg-stone-900 text-white px-8 py-3.5 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors"
          >
            Go Home
          </button>
          <button
            onClick={() => setLocation("/shop")}
            className="border border-stone-200 text-stone-700 px-8 py-3.5 text-xs tracking-widest uppercase hover:border-stone-900 transition-colors"
          >
            Browse Shop
          </button>
        </div>
      </div>
      <div className="mt-16">
        <p className="text-xs tracking-[0.3em] uppercase text-stone-300">VELNORA</p>
      </div>
    </div>
  );
}
