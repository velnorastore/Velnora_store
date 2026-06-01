import { useState } from "react";
import { X, Lock } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";

interface Props {
  onClose: () => void;
}

export default function AdminLoginModal({ onClose }: Props) {
  const { signIn } = useAuth();
  const [, setLocation] = useLocation();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signIn(password);
      onClose();
      setLocation("/admin");
    } catch {
      setError("Incorrect password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-sm mx-4 p-8 relative shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-stone-400 hover:text-stone-900" data-testid="button-close-admin-modal">
          <X size={18} />
        </button>

        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-stone-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock size={18} className="text-white" />
          </div>
          <span className="text-xl font-light tracking-[0.3em] text-stone-900">VELNORA</span>
          <p className="text-xs tracking-widest uppercase text-stone-400 mt-1">Admin Access</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs tracking-widest uppercase text-stone-500 mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-stone-200 px-3 py-3 text-sm focus:outline-none focus:border-stone-900 transition-colors"
              placeholder="Enter admin password"
              required
              autoFocus
              data-testid="input-admin-password"
            />
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-stone-900 text-white py-3.5 text-xs tracking-widest uppercase hover:bg-stone-700 transition-colors disabled:opacity-50 mt-2"
            data-testid="button-admin-submit"
          >
            {loading ? "Verifying..." : "Enter Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}
