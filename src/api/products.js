import api from './axios'

export const getProducts = async () => {
  const { data } = await api.get('/products')
  return data
}

export const getAllProducts = async () => {
  const { data } = await api.get('/products/all')
  return data
}

export const getProductsByCategory = async (categoryId) => {
  const { data } = await api.get(`/products/category/${categoryId}`)
  return data
}

export const getProduct = async (id) => {
  const { data } = await api.get(`/products/${id}`)
  return data
}

export const createProduct = async (body) => {
  const { data } = await api.post('/products', body)
  return data
}

export const updateProduct = async (id, body) => {
  const { data } = await api.put(`/products/${id}`, body)
  return data
}

export const toggleProduct = async (id) => {
  await api.patch(`/products/${id}/toggle`)
}

export const addIngredients = async (id, ingredientIds) => {
  const { data } = await api.patch(`/products/${id}/ingredients`, ingredientIds)
  return data
}

export const deleteProduct = async (id) => {
  await api.delete(`/products/${id}`)
}