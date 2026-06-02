import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { register } from '../../api/auth'
import useAuthStore from '../../store/authStore'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'

function RegisterPage() {
    const navigate = useNavigate()
    const setAuth = useAuthStore((s) => s.setAuth)

    const [form, setForm] = useState({ name: '', email: '', password: '' })
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null)
        setLoading(true)
        try {
            const data = await register(form.name, form.email, form.password)
            setAuth(data.token, { name: data.name, email: data.email, role: data.role })
            navigate('/menu')
        } catch (err) {
            setError(err.response?.data?.error || 'Error al registrarse')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-amber-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-md w-full max-w-sm p-8">
                <h1 className="text-2xl font-bold text-amber-600 mb-1">Barcafé</h1>
                <p className="text-gray-500 text-sm mb-6">Crea tu cuenta</p>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <Input
                        label="Nombre"
                        name="name"
                        type="text"
                        placeholder="Juan García"
                        value={form.name}
                        onChange={handleChange}
                        required
                    />
                    <Input
                        label="Email"
                        name="email"
                        type="email"
                        placeholder="juan@mail.com"
                        value={form.email}
                        onChange={handleChange}
                        required
                    />
                    <Input
                        label="Contraseña"
                        name="password"
                        type="password"
                        placeholder="••••••"
                        value={form.password}
                        onChange={handleChange}
                        required
                    />

                    {error && (
                        <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
                    )}

                    <Button type="submit" loading={loading}>
                        Registrarse
                    </Button>
                </form>

                <p className="text-sm text-gray-500 mt-4 text-center">
                    ¿Ya tienes cuenta?{' '}
                    <Link to="/login" className="text-amber-600 hover:underline">
                        Inicia sesión
                    </Link>
                </p>
            </div>
        </div>
    )
}

export default RegisterPage