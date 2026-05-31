import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import useAuthStore from './store/authStore'

// Auth
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

// Admin
import AdminLayout from './components/layout/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import CategoriesPage from './pages/admin/CategoriesPage'
import ProductsPage from './pages/admin/ProductsPage'
import IngredientsPage from './pages/admin/IngredientsPage'
import OrdersAdminPage from './pages/admin/OrdersAdminPage'

// Client
import ClientLayout from './components/layout/ClientLayout'
import MenuPage from './pages/client/MenuPage'
import MyOrdersPage from './pages/client/MyOrdersPage'

// Guards
import ProtectedRoute from './components/layout/ProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Client */}
        <Route element={<ProtectedRoute allowedRoles={['CLIENT', 'ADMIN', 'WORKER']} />}>
          <Route element={<ClientLayout />}>
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/my-orders" element={<MyOrdersPage />} />
          </Route>
        </Route>

        {/* Admin */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/categories" element={<CategoriesPage />} />
            <Route path="/admin/products" element={<ProductsPage />} />
            <Route path="/admin/ingredients" element={<IngredientsPage />} />
            <Route path="/admin/orders" element={<OrdersAdminPage />} />
          </Route>
        </Route>

        {/* Default */}
        <Route path="/" element={<Navigate to="/menu" />} />
        <Route path="*" element={<Navigate to="/menu" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App