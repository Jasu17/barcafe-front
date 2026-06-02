function Button({ children, loading, variant = 'primary', ...props }) {
  const base = 'px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50'
  const variants = {
    primary: 'bg-amber-500 hover:bg-amber-600 text-white',
    secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700',
    danger: 'bg-red-500 hover:bg-red-600 text-white',
  }

  return (
    <button className={`${base} ${variants[variant]}`} disabled={loading} {...props}>
      {loading ? 'Cargando...' : children}
    </button>
  )
}

export default Button