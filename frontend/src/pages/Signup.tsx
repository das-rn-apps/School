import { type FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/axios'
import { Lock, Mail, User } from 'lucide-react'

export default function Signup() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('teacher')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)
    try {
      await api.post('/auth/signup', { name, email, password, role })
      navigate('/login')
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-blue-100 to-indigo-200">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md backdrop-blur-xl bg-white/70 border border-white/40 shadow-2xl rounded-2xl p-8 space-y-6"
      >
        <h1 className="text-2xl font-bold text-center text-gray-800">
          Create an Account
        </h1>
        <p className="text-center text-gray-500 text-sm">
          Register to access your school dashboard
        </p>

        {error && (
          <div className="text-sm text-red-600 text-center bg-red-50 border border-red-200 p-2 rounded-md">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full Name
          </label>
          <div className="flex items-center border border-gray-300 rounded-md px-3 py-2 bg-white/60 focus-within:ring-2 focus-within:ring-blue-500">
            <User size={18} className="text-gray-400 mr-2" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-transparent outline-none text-sm text-gray-800"
              placeholder="Enter your name"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <div className="flex items-center border border-gray-300 rounded-md px-3 py-2 bg-white/60 focus-within:ring-2 focus-within:ring-blue-500">
            <Mail size={18} className="text-gray-400 mr-2" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent outline-none text-sm text-gray-800"
              placeholder="Enter your email"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <div className="flex items-center border border-gray-300 rounded-md px-3 py-2 bg-white/60 focus-within:ring-2 focus-within:ring-blue-500">
            <Lock size={18} className="text-gray-400 mr-2" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent outline-none text-sm text-gray-800"
              placeholder="Create a password"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Confirm Password
          </label>
          <div className="flex items-center border border-gray-300 rounded-md px-3 py-2 bg-white/60 focus-within:ring-2 focus-within:ring-blue-500">
            <Lock size={18} className="text-gray-400 mr-2" />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-transparent outline-none text-sm text-gray-800"
              placeholder="Confirm your password"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 bg-white/60 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="admin">Admin</option>
            <option value="teacher">Teacher</option>
            <option value="accountant">Accountant</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 transition-all text-white font-medium rounded-md py-2.5 text-sm shadow-md hover:shadow-lg disabled:opacity-60"
        >
          {loading ? 'Signing up...' : 'Sign up'}
        </button>

        <p className="text-sm text-center text-gray-600">
          Already have an account?{' '}
          <span
            onClick={() => navigate('/login')}
            className="text-blue-600 hover:underline cursor-pointer"
          >
            Login
          </span>
        </p>

        <p className="text-xs text-center text-gray-500">
          © {new Date().getFullYear()} School Admin Panel
        </p>
      </form>
    </div>
  )
}
