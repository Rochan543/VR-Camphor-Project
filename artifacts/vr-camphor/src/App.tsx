import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ErrorBoundary } from "@/components/ErrorBoundary";

// Public Pages
import Home from "@/pages/public/Home";
import Login from "@/pages/public/Login";
import AdminLogin from "@/pages/public/AdminLogin";
import DeliveryLogin from "@/pages/public/DeliveryLogin";
import Register from "@/pages/public/Register";
import Products from "@/pages/public/Products";
import ProductDetail from "@/pages/public/ProductDetail";
import Categories from "@/pages/public/Categories";
import WholesaleApply from "@/pages/public/WholesaleApply";
import Cart from "@/pages/public/Cart";
import About from "@/pages/public/About";
import Contact from "@/pages/public/Contact";
import Checkout from "@/pages/public/Checkout";
import Terms from "@/pages/public/Terms";
import Privacy from "@/pages/public/Privacy";
import ReturnPolicy from "@/pages/public/ReturnPolicy";
import ShippingPolicy from "@/pages/public/ShippingPolicy";
import FAQ from "@/pages/public/FAQ";

// User Pages
import UserDashboard from "@/pages/user/Dashboard";
import UserProducts from "@/pages/user/Products";
import UserProductDetail from "@/pages/user/ProductDetail";
import UserCart from "@/pages/user/Cart";
import UserCheckout from "@/pages/user/Checkout";
import UserOrders from "@/pages/user/Orders";
import UserOrderDetail from "@/pages/user/OrderDetail";
import UserTracking from "@/pages/user/Tracking";
import UserInvoice from "@/pages/user/Invoice";
import UserProfile from "@/pages/user/Profile";
import UserReturns from "@/pages/user/Returns";
import UserAddresses from "@/pages/user/Addresses";
import UserWishlist from "@/pages/user/Wishlist";

// Admin Pages
import AdminDashboard from "@/pages/admin/Dashboard";
import AdminProducts from "@/pages/admin/Products";
import AdminOrders from "@/pages/admin/Orders";
import AdminOrderDetail from "@/pages/admin/OrderDetail";
import AdminUsers from "@/pages/admin/Users";
import AdminCategories from "@/pages/admin/Categories";
import AdminWholesaleApplications from "@/pages/admin/WholesaleApplications";
import AdminDeliveryPartners from "@/pages/admin/DeliveryPartners";
import AdminFlashSales from "@/pages/admin/FlashSales";
import AdminPromoCodes from "@/pages/admin/PromoCodes";
import AdminCarousels from "@/pages/admin/Carousels";
import AdminChat from "@/pages/admin/Chat";
import AdminReturns from "@/pages/admin/Returns";
import InvoicePrint from "@/pages/admin/InvoicePrint";
import ProductForm from "@/pages/admin/ProductForm";

// Wholesale Pages
import WholesaleDashboard from "@/pages/wholesale/Dashboard";
import WholesaleOrders from "@/pages/wholesale/Orders";
import WholesaleProducts from "@/pages/wholesale/Products";
import WholesaleProductDetail from "@/pages/wholesale/ProductDetail";
import WholesaleOrderDetail from "@/pages/wholesale/OrderDetail";
import WholesaleCart from "@/pages/wholesale/Cart";
import WholesaleCheckout from "@/pages/wholesale/Checkout";
import WholesaleInvoice from "@/pages/wholesale/Invoice";
import WholesaleTracking from "@/pages/wholesale/Tracking";
import WholesaleWishlist from "@/pages/wholesale/Wishlist";

// Delivery Pages
import DeliveryDashboard from "@/pages/delivery/Dashboard";
import DeliveryOrders from "@/pages/delivery/Orders";
import DeliveryHistory from "@/pages/delivery/History";
import DeliveryChat from "@/pages/delivery/Chat";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30000 },
  },
});

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/delivery/login" component={DeliveryLogin} />
      <Route path="/register" component={Register} />
      <Route path="/products" component={Products} />
      <Route path="/products/:id" component={ProductDetail} />
      <Route path="/categories" component={Categories} />
      <Route path="/categories/:id">
        {(params) => { window.location.replace(`/products?category=${params.id}`); return null; }}
      </Route>
      <Route path="/wholesale-apply" component={WholesaleApply} />
      <Route path="/cart" component={Cart} />
      <Route path="/about" component={About} />
      <Route path="/contact" component={Contact} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/terms" component={Terms} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/return-policy" component={ReturnPolicy} />
      <Route path="/shipping-policy" component={ShippingPolicy} />
      <Route path="/faq" component={FAQ} />

      {/* User Routes */}
      <Route path="/user/dashboard">
        <ProtectedRoute allowedRoles={["user"]}><UserDashboard /></ProtectedRoute>
      </Route>
      <Route path="/user/products">
        <ProtectedRoute allowedRoles={["user"]}><UserProducts /></ProtectedRoute>
      </Route>
      <Route path="/user/products/:id">
        <ProtectedRoute allowedRoles={["user"]}><UserProductDetail /></ProtectedRoute>
      </Route>
      <Route path="/user/cart">
        <ProtectedRoute allowedRoles={["user"]}><UserCart /></ProtectedRoute>
      </Route>
      <Route path="/user/checkout">
        <ProtectedRoute allowedRoles={["user"]}><UserCheckout /></ProtectedRoute>
      </Route>
      <Route path="/user/orders">
        <ProtectedRoute allowedRoles={["user"]}><UserOrders /></ProtectedRoute>
      </Route>
      <Route path="/user/orders/:id/tracking">
        <ProtectedRoute allowedRoles={["user"]}><UserTracking /></ProtectedRoute>
      </Route>
      <Route path="/user/orders/:id/invoice">
        <ProtectedRoute allowedRoles={["user"]}><UserInvoice /></ProtectedRoute>
      </Route>
      <Route path="/user/orders/:id">
        <ProtectedRoute allowedRoles={["user"]}><UserOrderDetail /></ProtectedRoute>
      </Route>
      <Route path="/user/profile">
        <ProtectedRoute allowedRoles={["user"]}><UserProfile /></ProtectedRoute>
      </Route>
      <Route path="/user/returns">
        <ProtectedRoute allowedRoles={["user"]}><UserReturns /></ProtectedRoute>
      </Route>
      <Route path="/user/addresses">
        <ProtectedRoute allowedRoles={["user"]}><UserAddresses /></ProtectedRoute>
      </Route>
      <Route path="/user/wishlist">
        <ProtectedRoute allowedRoles={["user"]}><UserWishlist /></ProtectedRoute>
      </Route>

      {/* Admin Routes */}
      <Route path="/admin/dashboard">
        <ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>
      </Route>
      <Route path="/admin/products">
        <ProtectedRoute allowedRoles={["admin"]}><AdminProducts /></ProtectedRoute>
      </Route>
      <Route path="/admin/products/new">
        <ProtectedRoute allowedRoles={["admin"]}><ProductForm /></ProtectedRoute>
      </Route>
      <Route path="/admin/products/:id/edit">
        <ProtectedRoute allowedRoles={["admin"]}><ProductForm /></ProtectedRoute>
      </Route>
      <Route path="/admin/orders">
        <ProtectedRoute allowedRoles={["admin"]}><AdminOrders /></ProtectedRoute>
      </Route>
      <Route path="/admin/orders/:id">
        <ProtectedRoute allowedRoles={["admin"]}><AdminOrderDetail /></ProtectedRoute>
      </Route>
      <Route path="/admin/orders/:orderId/invoice">
        <ProtectedRoute allowedRoles={["admin", "delivery_partner"]}><InvoicePrint /></ProtectedRoute>
      </Route>
      <Route path="/admin/users">
        <ProtectedRoute allowedRoles={["admin"]}><AdminUsers /></ProtectedRoute>
      </Route>
      <Route path="/admin/categories">
        <ProtectedRoute allowedRoles={["admin"]}><AdminCategories /></ProtectedRoute>
      </Route>
      <Route path="/admin/wholesale-applications">
        <ProtectedRoute allowedRoles={["admin"]}><AdminWholesaleApplications /></ProtectedRoute>
      </Route>
      <Route path="/admin/delivery-partners">
        <ProtectedRoute allowedRoles={["admin"]}><AdminDeliveryPartners /></ProtectedRoute>
      </Route>
      <Route path="/admin/flash-sales">
        <ProtectedRoute allowedRoles={["admin"]}><AdminFlashSales /></ProtectedRoute>
      </Route>
      <Route path="/admin/promo-codes">
        <ProtectedRoute allowedRoles={["admin"]}><AdminPromoCodes /></ProtectedRoute>
      </Route>
      <Route path="/admin/carousels">
        <ProtectedRoute allowedRoles={["admin"]}><AdminCarousels /></ProtectedRoute>
      </Route>
      <Route path="/admin/chat">
        <ProtectedRoute allowedRoles={["admin"]}><AdminChat /></ProtectedRoute>
      </Route>
      <Route path="/admin/returns">
        <ProtectedRoute allowedRoles={["admin"]}><AdminReturns /></ProtectedRoute>
      </Route>

      {/* Wholesale Routes */}
      <Route path="/wholesale/dashboard">
        <ProtectedRoute allowedRoles={["wholesale"]}><WholesaleDashboard /></ProtectedRoute>
      </Route>
      <Route path="/wholesale/products">
        <ProtectedRoute allowedRoles={["wholesale"]}><WholesaleProducts /></ProtectedRoute>
      </Route>
      <Route path="/wholesale/products/:id">
        <ProtectedRoute allowedRoles={["wholesale"]}><WholesaleProductDetail /></ProtectedRoute>
      </Route>
      <Route path="/wholesale/cart">
        <ProtectedRoute allowedRoles={["wholesale"]}><WholesaleCart /></ProtectedRoute>
      </Route>
      <Route path="/wholesale/checkout">
        <ProtectedRoute allowedRoles={["wholesale"]}><WholesaleCheckout /></ProtectedRoute>
      </Route>
      <Route path="/wholesale/orders">
        <ProtectedRoute allowedRoles={["wholesale"]}><WholesaleOrders /></ProtectedRoute>
      </Route>
      <Route path="/wholesale/orders/:id/tracking">
        <ProtectedRoute allowedRoles={["wholesale"]}><WholesaleTracking /></ProtectedRoute>
      </Route>
      <Route path="/wholesale/orders/:id/invoice">
        <ProtectedRoute allowedRoles={["wholesale"]}><WholesaleInvoice /></ProtectedRoute>
      </Route>
      <Route path="/wholesale/orders/:id">
        <ProtectedRoute allowedRoles={["wholesale"]}><WholesaleOrderDetail /></ProtectedRoute>
      </Route>
      <Route path="/wholesale/wishlist">
        <ProtectedRoute allowedRoles={["wholesale"]}><WholesaleWishlist /></ProtectedRoute>
      </Route>

      {/* Delivery Routes */}
      <Route path="/delivery/dashboard">
        <ProtectedRoute allowedRoles={["delivery_partner"]}><DeliveryDashboard /></ProtectedRoute>
      </Route>
      <Route path="/delivery/orders">
        <ProtectedRoute allowedRoles={["delivery_partner"]}><DeliveryOrders /></ProtectedRoute>
      </Route>
      <Route path="/delivery/history">
        <ProtectedRoute allowedRoles={["delivery_partner"]}><DeliveryHistory /></ProtectedRoute>
      </Route>
      <Route path="/delivery/chat">
        <ProtectedRoute allowedRoles={["delivery_partner"]}><DeliveryChat /></ProtectedRoute>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
