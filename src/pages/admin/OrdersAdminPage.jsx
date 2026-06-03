import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getActiveOrders, updateOrderStatus } from '../../api/orders'
import Button from '../../components/ui/Button'

const STATUS_LABELS = {
  PENDING: 'Pendiente',
  IN_PREPARATION: 'En preparación',
  DONE: 'Listo',
  DELIVERED: 'Entregado',
}

const STATUS_COLORS = {
  PENDING: 'bg-yellow-100 text-yellow-700',
  IN_PREPARATION: 'bg-blue-100 text-blue-700',
  DONE: 'bg-green-100 text-green-700',
  DELIVERED: 'bg-gray-100 text-gray-700',
}

const NEXT_STATUS = {
  PENDING: 'IN_PREPARATION',
  IN_PREPARATION: 'DONE',
  DONE: 'DELIVERED',
  DELIVERED: null,
}

const NEXT_LABEL = {
  PENDING: 'Iniciar preparación',
  IN_PREPARATION: 'Marcar listo',
  DONE: 'Marcar entregado',
  DELIVERED: null,
}

function OrdersAdminPage() {
  const queryClient = useQueryClient()

  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders-active'],
    queryFn: getActiveOrders,
    refetchInterval: 30000,
  })

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => updateOrderStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders-active'] }),
  })

  if (isLoading) return <p className="text-gray-500">Cargando...</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Pedidos activos</h2>
        <span className="text-sm text-gray-500">{orders?.length} pedidos</span>
      </div>

      {orders?.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm p-8 text-center text-gray-400">
          No hay pedidos activos
        </div>
      )}

      <div className="flex flex-col gap-4">
        {orders?.map((order) => (
          <div key={order.id} className="bg-white rounded-xl shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="font-semibold text-gray-800">{order.customerName}</p>
                <p className="text-xs text-gray-400">
                  {new Date(order.createdAt).toLocaleTimeString()}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[order.status]}`}>
                {STATUS_LABELS[order.status]}
              </span>
            </div>

            <div className="flex flex-col gap-1 mb-4">
              {order.details.map((detail, i) => (
                <div key={i} className="flex justify-between text-sm text-gray-600">
                  <span>{detail.quantity}x {detail.productName}</span>
                  <span>${detail.subtotal}</span>
                </div>
              ))}
              <div className="flex justify-between text-sm font-semibold text-gray-800 border-t pt-2 mt-1">
                <span>Total</span>
                <span>${order.total}</span>
              </div>
            </div>

            {NEXT_STATUS[order.status] && (
              <Button
                onClick={() => statusMutation.mutate({
                  id: order.id,
                  status: NEXT_STATUS[order.status]
                })}
                loading={statusMutation.isPending}
              >
                {NEXT_LABEL[order.status]}
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default OrdersAdminPage