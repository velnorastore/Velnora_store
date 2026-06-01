import { useState } from "react";
import { Settings } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import AdminLoginModal from "@/components/AdminLoginModal";

export default function AdminButton() {
  const { isAdmin } = useAuth();
  const [showLogin, setShowLogin] = useState(false);

  return (
    <>
      <button
        onClick={() => !isAdmin && setShowLogin(true)}
        className="fixed bottom-6 left-6 z-50 group"
        data-testid="button-admin"
        title={isAdmin ? "Admin Dashboard" : "Admin Login"}
      >
        {isAdmin ? (
          <Link href="/admin">
            <div className="w-12 h-12 bg-stone-900 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-stone-700 transition-colors cursor-pointer">
              <Settings size={18} />
            </div>
          </Link>
        ) : (
          <div className="w-12 h-12 bg-stone-900/80 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-stone-900 transition-colors cursor-pointer backdrop-blur-sm">
            <Settings size={18} />
          </div>
        )}
      </button>

      {showLogin && <AdminLoginModal onClose={() => setShowLogin(false)} />}
    </>
  );
}
