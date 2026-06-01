import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Package, ShoppingCart, Settings, LogOut,
  TrendingUp, Clock, CheckCircle, Truck, Tag
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useOrders } from "@/hooks/useOrders";
import { useProducts } from "@/hooks/useProducts";

const STATUS_COLORS: Record<string, string> = {
  pending_payment: "bg-yellow-100 text-yellow-800",
  pending_verification: "bg-blue-100 text-blue-800",
  processing: "bg-purple-100 text-purple-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  paid: "bg-green-100 text-green-800",
};

function formatStatus(s: string) {
  return s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function AdminDashboard() {
  const { logout } = useAuth();
  const [, setLocation] = useLocation();
  const { orders } = useOrders();
  const { products } = useProducts();

  const totalRevenue = orders
    .filter((o) => o.paymentStatus === "paid" || o.orderStatus === "delivered")
    .reduce((sum, o) => sum + o.total, 0);

  const pendingVerification = orders.filter((o) => o.paymentStatus === "pending_verification").length;
  const processing = orders.filter((o) => o.orderStatus === "processing").length;
  const shipped = orders.filter((o) => o.orderStatus === "shipped").length;

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="flex min-h-screen bg-stone-50">
      {/* Sidebar */}
      <aside className="w-56 bg-stone-900 text-white flex flex-col" data-testid="admin-sidebar">
        <div className="p-6 border-b border-stone-700">
          <span className="text-lg font-light tracking-[0.3em]">VELNORA</span>
          <p className="text-xs text-stone-400 mt-0.5 tracking-wider">Admin Panel</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {[
            { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
            { href: "/admin/products", label: "Products", icon: Package },
            { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
            { href: "/admin/promo-codes", label: "Promo Codes", icon: Tag },
            { href: "/admin/settings", label: "Settings", icon: Settings },
          ].map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href}>
              <div className="flex items-center gap-3 px-3 py-2.5 rounded text-stone-300 hover:bg-stone-800 hover:text-white transition-colors cursor-pointer text-sm" data-testid={`link-admin-${label.toLowerCase()}`}>
                <Icon size={16} />
                {label}
              </div>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-stone-700">
          <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 w-full text-stone-400 hover:text-white transition-colors text-sm" data-testid="button-admin-logout">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-8 overflow-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-light text-stone-900">Dashboard</h1>
          <p className="text-sm text-stone-500 mt-1">VELNORA store overview</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Revenue", value: `₹${totalRevenue.toLocaleString("en-IN")}`, icon: TrendingUp, color: "text-green-600" },
            { label: "Total Orders", value: orders.length, icon: ShoppingCart, color: "text-blue-600" },
            { label: "Pending Verification", value: pendingVerification, icon: Clock, color: "text-amber-600" },
            { label: "Total Products", value: products.length, icon: Package, color: "text-purple-600" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white p-5 shadow-sm" data-testid={`stat-${stat.label.toLowerCase().replace(/ /g, "-")}`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-stone-500 tracking-wide">{stat.label}</p>
                  <p className="text-2xl font-light text-stone-900 mt-1">{stat.value}</p>
                </div>
                <stat.icon size={20} className={stat.color} />
              </div>
            </div>
          ))}
        </div>

        {/* Order status strip */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Processing", value: processing, icon: Clock },
            { label: "Shipped", value: shipped, icon: Truck },
            { label: "Delivered", value: orders.filter(o => o.orderStatus === "delivered").length, icon: CheckCircle },
          ].map((s) => (
            <div key={s.label} className="bg-white p-4 shadow-sm flex items-center gap-3">
              <s.icon size={18} className="text-stone-400" />
              <div>
                <p className="text-xs text-stone-500">{s.label}</p>
                <p className="text-lg font-light text-stone-900">{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Orders */}
        <div className="bg-white shadow-sm">
          <div className="flex items-center justify-between p-5 border-b border-stone-100">
            <h2 className="text-sm font-medium text-stone-900">Recent Orders</h2>
            <Link href="/admin/orders">
              <span className="text-xs text-stone-500 hover:text-stone-900 cursor-pointer underline">View all</span>
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100">
                  {["Order ID", "Customer", "Total", "Payment", "Status"].map((h) => (
                    <th key={h} className="text-left px-5 py-3 text-xs text-stone-500 font-normal tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-8 text-stone-400 text-sm">No orders yet</td></tr>
                ) : recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-stone-50 hover:bg-stone-50 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs text-stone-500">{order.id.slice(0, 8)}...</td>
                    <td className="px-5 py-3 text-stone-900">{order.customerName}</td>
                    <td className="px-5 py-3 text-stone-900">₹{order.total.toLocaleString("en-IN")}</td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 text-xs rounded-full ${STATUS_COLORS[order.paymentStatus] || "bg-stone-100 text-stone-600"}`}>
                        {formatStatus(order.paymentStatus)}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 text-xs rounded-full ${STATUS_COLORS[order.orderStatus] || "bg-stone-100 text-stone-600"}`}>
                        {formatStatus(order.orderStatus)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
