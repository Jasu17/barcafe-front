import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getIngredients, createIngredient, updateIngredient, toggleIngredient, deleteIngredient } from '../../api/ingredients'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

function IngredientModal({ ingredient, onClose, onSave }) {
  const [form, setForm] = useState({
    name: ingredient?.name || '',
    description: ingredient?.description || '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await onSave(form)
      onClose()
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          {ingredient ? 'Editar ingrediente' : 'Nuevo ingrediente'}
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

function IngredientsPage() {
  const queryClient = useQueryClient()
  const [modal, setModal] = useState(null)

  const { data: ingredients, isLoading } = useQuery({
    queryKey: ['ingredients'],
    queryFn: getIngredients,
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['ingredients'] })

  const createMutation = useMutation({ mutationFn: createIngredient, onSuccess: invalidate })
  const updateMutation = useMutation({ mutationFn: ({ id, body }) => updateIngredient(id, body), onSuccess: invalidate })
  const toggleMutation = useMutation({ mutationFn: toggleIngredient, onSuccess: invalidate })
  const deleteMutation = useMutation({ mutationFn: deleteIngredient, onSuccess: invalidate })

  const handleSave = async (form) => {
    if (modal?.ingredient) {
      await updateMutation.mutateAsync({ id: modal.ingredient.id, body: form })
    } else {
      await createMutation.mutateAsync(form)
    }
  }

  if (isLoading) return <p className="text-gray-500">Cargando...</p>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Ingredientes</h2>
        <Button onClick={() => setModal({ type: 'create' })}>+ Nuevo ingrediente</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              <th className="px-4 py-3 text-left">Nombre</th>
              <th className="px-4 py-3 text-left">Descripción</th>
              <th className="px-4 py-3 text-left">Disponibilidad</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {ingredients?.map((ing) => (
              <tr key={ing.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-800">{ing.name}</td>
                <td className="px-4 py-3 text-gray-500">{ing.description || '—'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    ing.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {ing.available ? 'Disponible' : 'Sin stock'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right flex gap-2 justify-end">
                  <Button
                    variant="secondary"
                    onClick={() => setModal({ type: 'edit', ingredient: ing })}
                  >
                    Editar
                  </Button>
                  <Button
                    variant={ing.available ? 'danger' : 'secondary'}
                    onClick={() => toggleMutation.mutate(ing.id)}
                  >
                    {ing.available ? 'Deshabilitar' : 'Habilitar'}
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => deleteMutation.mutate(ing.id)}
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
        <IngredientModal
          ingredient={modal.ingredient}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  )
}

export default IngredientsPage