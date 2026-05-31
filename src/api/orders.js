import api from './axios'

export const createOrder = async (items) => {
  const { data } = await api.post('/orders', { items })
  return data
}

export const getMyOrders = async () => {
  const { data } = await api.get('/orders/my')
  return data
}

export const getActiveOrders = async () => {
  const { data } = await api.get('/orders/active')
  return data
}

export const getOrder = async (id) => {
  const { data } = await api.get(`/orders/${id}`)
  return data
}

export const updateOrderStatus = async (id, status) => {
  const { data } = await api.patch(`/orders/${id}/status`, { status })
  return data
}