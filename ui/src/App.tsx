import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext"; 

// --- BİLEŞENLER ---
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import AdminRoute from "./components/AdminRoute";

// --- SAYFALAR ---
import HomePage from "./pages/HomePage";
import ProductDetailPage from "./pages/ProductDetailPage"; 
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import CartPage from "./pages/CartPage";
import ProductsByCategoryPage from "./pages/ProductsByCategoryPage";
import OrdersPage from "./pages/OrdersPage";
import AddressesPage from "./pages/AddressesPage";
import NewArrivalsPage from "./pages/NewArrivalsPage";
import FavoritesPage from "./pages/FavoritesPage";
import PaymentResultPage from "./pages/PaymentResultPage";
import ProfilePage from "./pages/ProfilePage";

// --- ADMIN ---
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProductsPage from "./pages/admin/AdminProductsPage";
import AdminProductForm from "./pages/admin/AdminProductForm";
import CategoriesPage from "./pages/admin/CategoriesPage";
import ColorsPage from "./pages/admin/ColorsPage";
import SizesPage from "./pages/admin/SizesPage";
import AdminOrdersPage from "./pages/admin/AdminOrdersPage";
import AdminCommentsPage from "./pages/admin/AdminCommentsPage";
import AdminCouponsPage from "./pages/admin/AdminCouponsPage";


// Müşteri Layout - Navbar ve Footer ile
function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* --- MÜŞTERİ TARAFI (Navbar + Footer ile) --- */}
          <Route path="/" element={<CustomerLayout><HomePage /></CustomerLayout>} />
          <Route path="/login" element={<CustomerLayout><LoginPage /></CustomerLayout>} />
          <Route path="/register" element={<CustomerLayout><RegisterPage /></CustomerLayout>} />
          <Route path="/cart" element={<CustomerLayout><CartPage /></CustomerLayout>} />
          <Route path="/products/:id" element={<CustomerLayout><ProductDetailPage /></CustomerLayout>} />
          <Route path="/kategori/:categoryId" element={<CustomerLayout><ProductsByCategoryPage /></CustomerLayout>} />
          <Route path="/orders" element={<CustomerLayout><OrdersPage /></CustomerLayout>} />
          <Route path="/addresses" element={<CustomerLayout><AddressesPage /></CustomerLayout>} />
          <Route path="/yeni-gelenler" element={<CustomerLayout><NewArrivalsPage /></CustomerLayout>} />
          <Route path="/favorites" element={<CustomerLayout><FavoritesPage /></CustomerLayout>} />
          <Route path="/profile" element={<CustomerLayout><ProfilePage /></CustomerLayout>} />
          <Route path="/payment/result" element={<PaymentResultPage />} />

          {/* --- ADMIN TARAFI (AdminRoute ile korumalı) --- */}
          <Route path="/admin" element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="products/new" element={<AdminProductForm />} />
            <Route path="products/edit/:id" element={<AdminProductForm />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="colors" element={<ColorsPage />} />
            <Route path="sizes" element={<SizesPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="comments" element={<AdminCommentsPage />} />
            <Route path="coupons" element={<AdminCouponsPage />} />

          </Route>

          {/* Hata Yönetimi */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;