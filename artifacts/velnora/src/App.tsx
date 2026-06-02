import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AdminButton from "@/components/AdminButton";
import BackToTop from "@/components/BackToTop";
import ProtectedRoute from "@/components/ProtectedRoute";
import HomePage from "@/pages/HomePage";
import ShopPage from "@/pages/ShopPage";
import ProductPage from "@/pages/ProductPage";
import CartPage from "@/pages/CartPage";
import CheckoutPage from "@/pages/CheckoutPage";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminProducts from "@/pages/admin/AdminProducts";
import AdminOrders from "@/pages/admin/AdminOrders";
import AdminSettings from "@/pages/admin/AdminSettings";
import AdminPromoCodes from "@/pages/admin/AdminPromoCodes";
import AdminReviews from "@/pages/admin/AdminReviews";
import OrderTrackingPage from "@/pages/OrderTrackingPage";
import OrderReceiptPage from "@/pages/OrderReceiptPage";
import PolicyPage from "@/pages/PolicyPage";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <AdminButton />
      <BackToTop />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <StoreLayout><HomePage /></StoreLayout>} />
      <Route path="/shop" component={() => <StoreLayout><ShopPage /></StoreLayout>} />
      <Route path="/product/:id" component={() => <StoreLayout><ProductPage /></StoreLayout>} />
      <Route path="/cart" component={() => <StoreLayout><CartPage /></StoreLayout>} />
      <Route path="/checkout" component={() => <StoreLayout><CheckoutPage /></StoreLayout>} />
      <Route path="/track-order" component={() => <StoreLayout><OrderTrackingPage /></StoreLayout>} />
      <Route path="/order-receipt" component={() => <StoreLayout><OrderReceiptPage /></StoreLayout>} />
      <Route path="/policy/:slug" component={() => <StoreLayout><PolicyPage /></StoreLayout>} />
      <Route path="/admin" component={() => <ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/products" component={() => <ProtectedRoute><AdminProducts /></ProtectedRoute>} />
      <Route path="/admin/orders" component={() => <ProtectedRoute><AdminOrders /></ProtectedRoute>} />
      <Route path="/admin/promo-codes" component={() => <ProtectedRoute><AdminPromoCodes /></ProtectedRoute>} />
      <Route path="/admin/reviews" component={() => <ProtectedRoute><AdminReviews /></ProtectedRoute>} />
      <Route path="/admin/settings" component={() => <ProtectedRoute><AdminSettings /></ProtectedRoute>} />
      <Route component={() => <StoreLayout><NotFound /></StoreLayout>} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CartProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </CartProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
