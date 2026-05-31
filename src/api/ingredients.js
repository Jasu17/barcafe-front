import api from './axios'

export const getIngredients = async () => {
  const { data } = await api.get('/ingredients')
  return data
}

export const createIngredient = async (body) => {
  const { data } = await api.post('/ingredients', body)
  return data
}

export const updateIngredient = async (id, body) => {
  const { data } = await api.put(`/ingredients/${id}`, body)
  return data
}

export const toggleIngredient = async (id) => {
  await api.patch(`/ingredients/${id}/toggle`)
}

export const deleteIngredient = async (id) => {
  await api.delete(`/ingredients/${id}`)
}