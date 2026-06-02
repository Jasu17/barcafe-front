import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import useAuthStore from '../../store/authStore'

function ClientLayout() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-lg font-bold text-amber-600">Barcafé</h1>

          <nav className="flex items-center gap-4">
            <NavLink
              to="/menu"
              className={({ isActive }) =>
                `text-sm transition ${isActive ? 'text-amber-600 font-medium' : 'text-gray-600 hover:text-amber-600'}`
              }
            >
              Menú
            </NavLink>
            <NavLink
              to="/my-orders"
              className={({ isActive }) =>
                `text-sm transition ${isActive ? 'text-amber-600 font-medium' : 'text-gray-600 hover:text-amber-600'}`
              }
            >
              Mis pedidos
            </NavLink>
          </nav>

          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">{user?.name}</span>
            <button
              onClick={handleLogout}
              className="text-sm text-red-500 hover:text-red-700 transition"
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}

export default ClientLayout