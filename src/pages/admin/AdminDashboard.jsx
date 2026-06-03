import { useQuery } from '@tanstack/react-query'
import { getCategories } from '../../api/categories'
import { getAllProducts } from '../../api/products'
import { getIngredients } from '../../api/ingredients'
import { getActiveOrders } from '../../api/orders'

function StatCard({ label, value, color }) {
  return (
    <div className={`bg-white rounded-xl shadow-sm p-6 border-l-4 ${color}`}>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-3xl font-bold text-gray-800 mt-1">{value ?? '...'}</p>
    </div>
  )
}

function AdminDashboard() {
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: getCategories })
  const { data: products } = useQuery({ queryKey: ['products-all'], queryFn: getAllProducts })
  const { data: ingredients } = useQuery({ queryKey: ['ingredients'], queryFn: getIngredients })
  const { data: orders } = useQuery({ queryKey: ['orders-active'], queryFn: getActiveOrders })

  const unavailableIngredients = ingredients?.filter(i => !i.available).length

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Categorías" value={categories?.length} color="border-amber-500" />
        <StatCard label="Productos" value={products?.length} color="border-green-500" />
        <StatCard label="Ingredientes sin stock" value={unavailableIngredients} color="border-red-500" />
        <StatCard label="Pedidos activos" value={orders?.length} color="border-blue-500" />
      </div>

      {orders?.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Pedidos activos</h3>
          <div className="flex flex-col gap-3">
            {orders.map(order => (
              <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-800">{order.customerName}</p>
                  <p className="text-xs text-gray-500">{order.details.length} productos</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  order.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                  order.status === 'IN_PREPARATION' ? 'bg-blue-100 text-blue-700' :
                  order.status === 'DONE' ? 'bg-green-100 text-green-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {order.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard