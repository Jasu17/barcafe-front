import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import useAuthStore from '../../store/authStore'

const links = [
  { to: '/admin', label: 'Dashboard', exact: true },
  { to: '/admin/categories', label: 'Categorías' },
  { to: '/admin/products', label: 'Productos' },
  { to: '/admin/ingredients', label: 'Ingredientes' },
  { to: '/admin/orders', label: 'Pedidos' },
]

function AdminLayout() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md flex flex-col">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold text-amber-600">Barcafé</h1>
          <p className="text-xs text-gray-500 mt-1">Panel de administración</p>
        </div>

        <nav className="flex-1 p-4 flex flex-col gap-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.exact}
              className={({ isActive }) =>
                `px-4 py-2 rounded-lg text-sm transition ${
                  isActive
                    ? 'bg-amber-500 text-white font-medium'
                    : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t">
          <p className="text-sm font-medium text-gray-700">{user?.name}</p>
          <p className="text-xs text-gray-400 mb-3">{user?.email}</p>
          <button
            onClick={handleLogout}
            className="w-full text-sm text-red-500 hover:text-red-700 text-left transition"
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}

export default AdminLayout