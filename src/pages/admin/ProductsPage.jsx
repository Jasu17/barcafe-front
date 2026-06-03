import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getAllProducts, createProduct, updateProduct, toggleProduct, deleteProduct, addIngredients } from '../../api/products'
import { getCategories } from '../../api/categories'
import { getIngredients } from '../../api/ingredients'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import api from '../../api/axios'

const TEMPERATURES = ['HOT', 'COLD', 'BOTH']

function ProductModal({ product, categories, ingredients, onClose, onSave }) {
  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || '',
    temperature: product?.temperature || 'HOT',
    categoryId: product?.categoryId || '',
    subCategoryId: product?.subCategoryId || '',
  })
  const [selectedIngredients, setSelectedIngredients] = useState([])
  const [subcategories, setSubcategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleCategoryChange = async (categoryId) => {
    setForm({ ...form, categoryId, subCategoryId: '' })
    if (categoryId) {
      const { data } = await api.get(`/subcategories/category/${categoryId}`)
      setSubcategories(data)
    } else {
      setSubcategories([])
    }
  }

  const toggleIngredient = (id) => {
    setSelectedIngredients(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await onSave(form, selectedIngredients)
      onClose()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          {product ? 'Editar producto' : 'Nuevo producto'}
        </h3>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Nombre"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label="Descripción"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <Input
            label="Precio"
            type="number"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            required
          />

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Temperatura</label>
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-500"
              value={form.temperature}
              onChange={(e) => setForm({ ...form, temperature: e.target.value })}
            >
              {TEMPERATURES.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Categoría</label>
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-500"
              value={form.categoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              required
            >
              <option value="">Seleccionar categoría</option>
              {categories?.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          {subcategories.length > 0 && (
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Subcategoría</label>
              <select
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-amber-500"
                value={form.subCategoryId}
                onChange={(e) => setForm({ ...form, subCategoryId: e.target.value })}
              >
                <option value="">Sin subcategoría</option>
                {subcategories.map(sub => (
                  <option key={sub.id} value={sub.id}>{sub.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Ingredientes</label>
            <div className="flex flex-wrap gap-2 p-3 border border-gray-300 rounded-lg">
              {ingredients?.map(ing => (
                <button
                  key={ing.id}
                  type="button"
                  onClick={() => toggleIngredient(ing.id)}
                  className={`px-3 py-1 rounded-full text-xs transition ${
                    selectedIngredients.includes(ing.id)
                      ? 'bg-amber-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {ing.name}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex gap-2 justify-end">
            <Button variant="secondary" type="button" onClick={onClose}>Cancelar</Button>
            <Button type="submit" loading={loading}>Guardar</Button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ProductsPage() {
  const queryClient = useQueryClient()
  const [modal, setModal] = useState(null)

  const { data: products, isLoading } = useQuery({
    queryKey: ['products-all'],
    queryFn: getAllProducts,
  })

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })

  const { data: ingredients } = useQuery({
    queryKey: ['ingredients'],
    queryFn: getIngredients,
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['products-all'] })

  const createMutation = useMutation({
    mutationFn: async ({ form, ingredientIds }) => {
      const product = await createProduct(form)
      if (ingredientIds.length > 0) {
        await addIngredients(product.id, ingredientIds)
      }
      return product
    },
    onSuccess: invalidate,
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, body }) => updateProduct(id, body),
    onSuccess: invalidate,
  })

  const toggleMutation = useMutation({ mutationFn: toggleProduct, onSuccess: invalidate })
  const deleteMutation = useMutation({ mutationFn: deleteProduct, onSuccess: invalidate })

  const handleSave = async (form, ingredientIds) => {
    if (modal?.product) {
      await updateMutation.mutateAsync({ id: modal.product.id, body: form })
    } else {
      await createMutation.mutateAsync({ form, ingredientIds })
    }
  }

  if (isLoading) return <p className="text-gray-500">Cargando...</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Productos</h2>
        <Button onClick={() => setModal({ type: 'create' })}>+ Nuevo producto</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3 text-left">Nombre</th>
              <th className="px-4 py-3 text-left">Categoría</th>
              <th className="px-4 py-3 text-left">Precio</th>
              <th className="px-4 py-3 text-left">Temperatura</th>
              <th className="px-4 py-3 text-left">Disponibilidad</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products?.map((prod) => (
              <tr key={prod.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{prod.name}</td>
                <td className="px-4 py-3 text-gray-500">{prod.categoryName}</td>
                <td className="px-4 py-3 text-gray-700">${prod.price}</td>
                <td className="px-4 py-3 text-gray-500">{prod.temperature}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    prod.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {prod.available ? 'Disponible' : 'No disponible'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right flex gap-2 justify-end">
                  <Button
                    variant="secondary"
                    onClick={() => setModal({ type: 'edit', product: prod })}
                  >
                    Editar
                  </Button>
                  <Button
                    variant={prod.available ? 'danger' : 'secondary'}
                    onClick={() => toggleMutation.mutate(prod.id)}
                  >
                    {prod.available ? 'Deshabilitar' : 'Habilitar'}
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => deleteMutation.mutate(prod.id)}
                  >
                    Eliminar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <ProductModal
          product={modal.product}
          categories={categories}
          ingredients={ingredients}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  )
}

export default ProductsPage