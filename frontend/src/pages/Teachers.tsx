import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../lib/axios'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import { Plus, Search, Download, Edit2, Trash2, Save, X } from 'lucide-react'

type Teacher = {
  id?: string
  _id?: string
  name: string
  email: string
  subjects?: string[]
}

export default function Teachers() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', email: '', subjects: '' })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({ name: '', email: '', subjects: '' })
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [query, setQuery] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('')
  const [sortKey, setSortKey] = useState<'name' | 'email' | 'subjects' | 'id'>('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const fetchTeachers = async () => {
    try {
      setLoading(true)
      const { data } = await api.get('/teachers')
      setTeachers(data)
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to load teachers')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setMessage(null)
    try {
      const name = form.name.trim()
      const email = form.email.trim()
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!name) return setError('Name is required')
      if (!email || !emailRegex.test(email)) return setError('Please enter a valid email')

      const payload = {
        name,
        email,
        subjects: form.subjects
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }

      const { data } = await api.post('/teachers', payload)
      setTeachers((prev) => [data, ...prev])
      setForm({ name: '', email: '', subjects: '' })
      setMessage({ type: 'success', text: 'Teacher added successfully' })
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to add teacher')
      setMessage({ type: 'error', text: 'Failed to add teacher' })
    }
  }

  const startEdit = (t: Teacher) => {
    const id = (t._id ?? t.id) as string
    setEditingId(id)
    setEditForm({
      name: t.name ?? '',
      email: t.email ?? '',
      subjects: (t.subjects ?? []).join(', '),
    })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditForm({ name: '', email: '', subjects: '' })
  }

  const saveEdit = async (id: string) => {
    setError(null)
    setMessage(null)
    try {
      const name = editForm.name.trim()
      const email = editForm.email.trim()
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!name) return setError('Name is required')
      if (!email || !emailRegex.test(email)) return setError('Please enter a valid email')

      const payload = {
        name,
        email,
        subjects: editForm.subjects
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }

      const prevTeachers = teachers
      setTeachers((prev) =>
        prev.map((t) => ((t._id || t.id) === id ? { ...t, ...payload } : t))
      )
      const { data } = await api.put(`/teachers/${id}`, payload)
      setTeachers((prev) =>
        prev.map((t) => ((t._id || t.id) === id ? data : t))
      )
      setMessage({ type: 'success', text: 'Teacher updated successfully' })
      cancelEdit()
    } catch (e: any) {
      setTeachers(() => teachers)
      setError(e?.response?.data?.message || 'Failed to update teacher')
      setMessage({ type: 'error', text: 'Failed to update teacher' })
    }
  }

  const deleteTeacher = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this teacher?')) return
    const prevTeachers = teachers
    setTeachers((prev) => prev.filter((t) => (t._id || t.id) !== id))
    try {
      await api.delete(`/teachers/${id}`)
      setMessage({ type: 'success', text: 'Teacher deleted successfully' })
    } catch (e: any) {
      setTeachers(prevTeachers)
      setError(e?.response?.data?.message || 'Failed to delete teacher')
      setMessage({ type: 'error', text: 'Failed to delete teacher' })
    }
  }

  useEffect(() => {
    fetchTeachers()
  }, [])

  // hide message after 3s
  useEffect(() => {
    if (!message) return
    const t = setTimeout(() => setMessage(null), 3000)
    return () => clearTimeout(t)
  }, [message])

  const subjects = Array.from(new Set(teachers.flatMap((t) => t.subjects ?? [])))
  const filteredTeachers = teachers.filter((t) => {
    const q = query.trim().toLowerCase()
    const matchesQuery = q
      ? (t.name ?? '').toLowerCase().includes(q) ||
      (t.email ?? '').toLowerCase().includes(q) ||
      (t.subjects ?? []).some((s) => s.toLowerCase().includes(q))
      : true
    const matchesSubject = subjectFilter ? (t.subjects ?? []).includes(subjectFilter) : true
    return matchesQuery && matchesSubject
  })

  const sortedTeachers = [...filteredTeachers].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1
    if (sortKey === 'name') return ((a.name ?? '').localeCompare(b.name ?? '')) * dir
    if (sortKey === 'email') return ((a.email ?? '').localeCompare(b.email ?? '')) * dir
    if (sortKey === 'subjects')
      return (((a.subjects ?? []).join(',').localeCompare((b.subjects ?? []).join(',')))) * dir
    return 0
  })

  const total = sortedTeachers.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * pageSize
  const end = start + pageSize
  const paginatedTeachers = sortedTeachers.slice(start, end)

  return (
    <div className="space-y-6">
      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-100">Teacher Management</h2>
          <div className="text-sm text-gray-400">Add, Edit & Manage Teacher Records</div>
        </div>

        {message && (
          <div
            className={`mt-4 rounded-md px-3 py-2 text-sm ${message.type === 'success'
              ? 'bg-emerald-900/20 text-emerald-300 border border-emerald-800'
              : 'bg-red-900/20 text-red-300 border border-red-800'
              }`}
          >
            {message.text}
          </div>
        )}

        <form
          onSubmit={onSubmit}
          className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-4"
        >
          <Input placeholder="Full Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
          <Input type="email" placeholder="Email Address" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required />
          <Input placeholder="Subjects (comma separated)" value={form.subjects} onChange={(e) => setForm((f) => ({ ...f, subjects: e.target.value }))} />
          <Button type="submit" className="flex items-center justify-center gap-2">
            <Plus size={16} /> Add
          </Button>
        </form>
        {error && <div className="mt-3 text-sm text-red-400">{error}</div>}
      </Card>

      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <Search size={16} className="text-gray-400" />
            <Input
              placeholder="Search by name, email, or subject"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <Select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
              <option value="">All Subjects</option>
              {subjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </Select>
            <Button
              type="button"
              variant="secondary"
              className="flex items-center gap-2"
              onClick={() => {
                const rows = [
                  ['Name', 'Email', 'Subjects'],
                  ...sortedTeachers.map((t) => [
                    t.name ?? '',
                    t.email ?? '',
                    (t.subjects ?? []).join('; '),
                  ]),
                ]
                const csv = rows.map((r) => r.join(',')).join('\n')
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = 'teachers.csv'
                a.click()
                URL.revokeObjectURL(url)
              }}
            >
              <Download size={16} /> Export CSV
            </Button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto rounded-lg border border-gray-800/60">
          <table className="min-w-full text-sm text-gray-200">
            <thead className="bg-gray-800/70 text-gray-400">
              <tr>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left">Subjects</th>
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700/60">
              {paginatedTeachers.map((t) => {
                const id = (t._id ?? t.id) as string
                const isEditing = editingId === id
                return (
                  <tr key={id} className="hover:bg-gray-800/30 transition">
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <Input value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} />
                      ) : (
                        t.name
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <Input type="email" value={editForm.email} onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))} />
                      ) : (
                        t.email
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isEditing ? (
                        <Input value={editForm.subjects} onChange={(e) => setEditForm((f) => ({ ...f, subjects: e.target.value }))} />
                      ) : (
                        (t.subjects || []).join(', ')
                      )}
                    </td>
                    <td className="px-4 py-3 text-center space-x-2">
                      {isEditing ? (
                        <>
                          <Button size="sm" onClick={() => saveEdit(id)} className="inline-flex gap-1">
                            <Save size={14} /> Save
                          </Button>
                          <Button variant="secondary" size="sm" onClick={cancelEdit} className="inline-flex gap-1">
                            <X size={14} /> Cancel
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button size="sm" onClick={() => startEdit(t)} className="inline-flex gap-1">
                            <Edit2 size={14} /> Edit
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => deleteTeacher(id)} className="inline-flex gap-1">
                            <Trash2 size={14} /> Delete
                          </Button>
                        </>
                      )}
                    </td>
                  </tr>
                )
              })}
              {!loading && filteredTeachers.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                    No teachers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
