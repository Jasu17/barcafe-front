import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getProducts, getProductsByCategory } from '../../api/products'
import { getCategories } from '../../api/categories'
import { createOrder } from '../../api/orders'
import Button from '../../components/ui/Button'

function ProductCard({ product, onAdd }) {
  return (
    <div className={`bg-white rounded-xl shadow-sm p-4 flex flex-col gap-2 ${!product.available ? 'opacity-50' : ''}`}>
      <div className="flex items-start justify-between">
        <h3 className="font-semibold text-gray-800">{product.name}</h3>
        <span className={`text-xs px-2 py-1 rounded-full ${
          product.temperature === 'HOT' ? 'bg-red-100 text-red-600' :
          product.temperature === 'COLD' ? 'bg-blue-100 text-blue-600' :
          'bg-purple-100 text-purple-600'
        }`}>
          {product.temperature === 'HOT' ? ' Caliente' :
           product.temperature === 'COLD' ? ' Frío' : ' Ambos'}
        </span>
      </div>

      {product.description && (
        <p className="text-sm text-gray-500">{product.description}</p>
      )}

      <div className="flex items-center justify-between mt-auto pt-2">
        <span className="font-bold text-amber-600">${product.price}</span>
        <Button
          onClick={() => onAdd(product)}
          disabled={!product.available}
          variant={product.available ? 'primary' : 'secondary'}
        >
          {product.available ? 'Agregar' : 'No disponible'}
        </Button>
      </div>
    </div>
  )
}

function Cart({ items, onRemove, onConfirm, loading }) {
  const total = items.reduce((acc, item) => acc + item.price * item.quantity, 0)

  if (items.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 bg-white rounded-xl shadow-lg p-4 w-80 z-10">
      <h3 className="font-semibold text-gray-800 mb-3">Tu pedido</h3>
      <div className="flex flex-col gap-2 mb-3">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between text-sm">
            <span className="text-gray-700">{item.quantity}x {item.name}</span>
            <div className="flex items-center gap-2">
              <span className="text-gray-500">${item.price * item.quantity}</span>
              <button
                onClick={() => onRemove(item.id)}
                className="text-red-400 hover:text-red-600 text-xs"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-between font-bold text-gray-800 border-t pt-2 mb-3">
        <span>Total</span>
        <span>${total}</span>
      </div>
      <Button onClick={onConfirm} loading={loading} className="w-full">
        Confirmar pedido
      </Button>
    </div>
  )
}

function MenuPage() {
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [cart, setCart] = useState([])
  const [success, setSuccess] = useState(false)

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })

  const { data: products, isLoading } = useQuery({
    queryKey: ['products', selectedCategory],
    queryFn: () => selectedCategory
      ? getProductsByCategory(selectedCategory)
      : getProducts(),
  })

  const orderMutation = useMutation({
    mutationFn: (items) => createOrder(items),
    onSuccess: () => {
      setCart([])
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    },
  })

  const handleAdd = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id)
      if (existing) {
        return prev.map(i => i.id === product.id
          ? { ...i, quantity: i.quantity + 1 }
          : i
        )
      }
      return [...prev, { ...product, quantity: 1 }]
    })
  }

  const handleRemove = (productId) => {
    setCart(prev => prev.filter(i => i.id !== productId))
  }

  const handleConfirm = () => {
    const items = cart.map(i => ({ productId: i.id, quantity: i.quantity }))
    orderMutation.mutate(items)
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Menú</h2>

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 text-sm">
           Pedido creado exitosamente
        </div>
      )}

      {/* Filtro por categoría */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setSelectedCategory(null)}
          className={`px-4 py-2 rounded-full text-sm transition ${
            !selectedCategory
              ? 'bg-amber-500 text-white'
              : 'bg-white text-gray-600 hover:bg-gray-100'
          }`}
        >
          Todos
        </button>
        {categories?.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-full text-sm transition ${
              selectedCategory === cat.id
                ? 'bg-amber-500 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {isLoading && <p className="text-gray-500">Cargando productos...</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-32">
        {products?.map(product => (
          <ProductCard
            key={product.id}
            product={product}
            onAdd={handleAdd}
          />
        ))}
      </div>

      <Cart
        items={cart}
        onRemove={handleRemove}
        onConfirm={handleConfirm}
        loading={orderMutation.isPending}
      />
    </div>
  )
}

export default MenuPage