import { useQuery } from '@tanstack/react-query'
import { getMyOrders } from '../../api/orders'

const STATUS_LABELS = {
  PENDING: 'Pendiente',
  IN_PREPARATION: 'En preparación',
  DONE: 'Listo para entregar',
  DELIVERED: 'Entregado',
}

const STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  IN_PREPARATION: 'bg-blue-100 text-blue-700',
  DONE: 'bg-green-100 text-green-700',
  DELIVERED: 'bg-gray-100 text-gray-600',
}

const STATUS_STEPS = ['PENDING', 'IN_PREPARATION', 'DONE', 'DELIVERED']

function StatusBar({ status }) {
  const currentIndex = STATUS_STEPS.indexOf(status)

  return (
    <div className="flex items-center gap-1 mt-3">
      {STATUS_STEPS.map((step, i) => (
        <div key={step} className="flex items-center flex-1">
          <div className={`h-2 rounded-full w-full transition-all ${
            i <= currentIndex ? 'bg-amber-500' : 'bg-gray-200'
          }`} />
        </div>
      ))}
    </div>
  )
}

function OrderCard({ order }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-5">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-gray-400">
          {new Date(order.createdAt).toLocaleDateString('es-CO', {
            day: '2-digit',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[order.status]}`}>
          {STATUS_LABELS[order.status]}
        </span>
      </div>

      <StatusBar status={order.status} />

      <div className="flex flex-col gap-1 mt-4">
        {order.details.map((detail, i) => (
          <div key={i} className="flex justify-between text-sm text-gray-600">
            <span>{detail.quantity}x {detail.productName}</span>
            <span>${detail.subtotal}</span>
          </div>
        ))}
        <div className="flex justify-between text-sm font-bold text-gray-800 border-t pt-2 mt-1">
          <span>Total</span>
          <span>${order.total}</span>
        </div>
      </div>
    </div>
  )
}

function MyOrdersPage() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: getMyOrders,
    refetchInterval: 15000,
  })

  if (isLoading) return <p className="text-gray-500">Cargando pedidos...</p>

  const active = orders?.filter(o => o.status !== 'DELIVERED') || []
  const delivered = orders?.filter(o => o.status === 'DELIVERED') || []

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Mis pedidos</h2>

      {orders?.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center text-gray-400">
          No tienes pedidos aún
        </div>
      )}

      {active.length > 0 && (
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">
            En curso ({active.length})
          </h3>
          <div className="flex flex-col gap-4">
            {active.map(order => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        </div>
      )}

      {delivered.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">
            Historial ({delivered.length})
          </h3>
          <div className="flex flex-col gap-4">
            {delivered.map(order => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default MyOrdersPage