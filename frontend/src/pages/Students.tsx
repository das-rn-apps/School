import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../lib/axios'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { Search, FileDown, UsersRound } from 'lucide-react'

type Student = {
  id?: string
  _id?: string
  name: string
  rollNumber: string
  className: string
  section?: string
  guardianEmail?: string
}

export default function Students() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState<Partial<Student>>({ name: '', rollNumber: '', className: '', section: '' })
  const [filter, setFilter] = useState<{ className: string; section: string }>({ className: '', section: '' })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<Partial<Student>>({ name: '', rollNumber: '', className: '', section: '' })
  const [q, setQ] = useState('')
  const [sortKey, setSortKey] = useState<'name' | 'rollNumber' | 'className' | 'section' | 'id'>('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  async function load() {
    setLoading(true)
    setError(null)
    try {
      const params: any = {}
      if (filter.className) params.className = filter.className
      if (filter.section) params.section = filter.section
      const { data } = await api.get('/students', { params })
      setStudents(data)
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to load students')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [filter.className, filter.section])

  // Initialize state from URL
  useEffect(() => {
    const qParam = searchParams.get('q') || ''
    const classParam = searchParams.get('class') || ''
    const sectionParam = searchParams.get('section') || ''
    const sortParam = (searchParams.get('sort') || 'name') as 'name' | 'rollNumber' | 'className' | 'section' | 'id'
    const dirParam = (searchParams.get('dir') || 'asc') as 'asc' | 'desc'
    const pageParam = parseInt(searchParams.get('page') || '1', 10)
    const sizeParam = parseInt(searchParams.get('size') || '10', 10)
    setQ(qParam)
    setFilter({ className: classParam, section: sectionParam })
    setSortKey(['name', 'rollNumber', 'className', 'section', 'id'].includes(sortParam) ? sortParam : 'name')
    setSortDir(dirParam === 'desc' ? 'desc' : 'asc')
    setPage(Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1)
    setPageSize([10, 25, 50].includes(sizeParam) ? sizeParam : 10)
  }, [])

  // Persist to URL on changes
  useEffect(() => {
    const params: Record<string, string> = {}
    if (q.trim()) params.q = q.trim()
    if (filter.className) params.class = filter.className
    if (filter.section) params.section = filter.section
    params.sort = sortKey
    params.dir = sortDir
    params.page = String(page)
    params.size = String(pageSize)
    setSearchParams(params, { replace: true })
  }, [q, filter.className, filter.section, sortKey, sortDir, page, pageSize, setSearchParams])

  // Client-side filtering and sorting
  const filtered = students.filter((s) => {
    const qq = q.trim().toLowerCase()
    if (!qq) return true
    return (
      (s.name ?? '').toLowerCase().includes(qq) ||
      (s.rollNumber ?? '').toLowerCase().includes(qq) ||
      (s.className ?? '').toLowerCase().includes(qq) ||
      (s.section ?? '').toLowerCase().includes(qq)
    )
  })

  const sorted = [...filtered].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1
    const cmp = (x: string = '', y: string = '') => x.localeCompare(y) * dir
    if (sortKey === 'name') return cmp(a.name, b.name)
    if (sortKey === 'rollNumber') return cmp(a.rollNumber, b.rollNumber)
    if (sortKey === 'className') return cmp(a.className, b.className)
    if (sortKey === 'section') return cmp(a.section ?? '', b.section ?? '')
    const aid = (a._id ?? a.id ?? '') as string
    const bid = (b._id ?? b.id ?? '') as string
    return cmp(aid, bid)
  })

  const total = sorted.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * pageSize
  const end = start + pageSize
  const rows = sorted.slice(start, end)

  const handleSort = (key: typeof sortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
    setPage(1)
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      const { data } = await api.post('/students', form)
      setStudents((prev) => [data, ...prev])
      setForm({ name: '', rollNumber: '', className: '', section: '' })
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to add student')
    }
  }

  function exportCSV() {
    const headers = ['Name', 'Roll', 'Class', 'Section', 'ID']
    const lines = sorted.map((s) => [
      s.name ?? '',
      s.rollNumber ?? '',
      s.className ?? '',
      s.section ?? '',
      (s._id ?? s.id ?? '') as string,
    ])
    const csv = [headers, ...lines]
      .map((row) => row.map((f) => `"${String(f).replace(/"/g, '""')}"`).join(','))
      .join('\r\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'students.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Add Student Form */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold flex items-center gap-2 text-gray-100">
            <UsersRound className="w-5 h-5 text-blue-400" />
            Manage Students
          </h2>
        </div>

        <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <Input placeholder="Name" value={form.name ?? ''} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          <Input placeholder="Roll Number" value={form.rollNumber ?? ''} onChange={(e) => setForm((f) => ({ ...f, rollNumber: e.target.value }))} />
          <Input placeholder="Class" value={form.className ?? ''} onChange={(e) => setForm((f) => ({ ...f, className: e.target.value }))} />
          <Input placeholder="Section" value={form.section ?? ''} onChange={(e) => setForm((f) => ({ ...f, section: e.target.value }))} />
          <div className="sm:col-span-4">
            <Button type="submit" className="w-full sm:w-auto">Add Student</Button>
          </div>
        </form>

        {error && <div className="mt-3 text-sm text-red-500">{error}</div>}
      </Card>

      {/* Student Table */}
      <Card>
        {loading ? (
          <div className="text-gray-400 text-sm">Loading students...</div>
        ) : (
          <div className="overflow-x-auto">
            <div className="mb-4 flex flex-wrap items-center gap-3 justify-between">
              <div className="flex items-center gap-2">
                <Search className="text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search students..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className="w-56"
                />
              </div>

              <div className="flex items-center gap-2">
                <Input
                  placeholder="Filter by Class"
                  value={filter.className}
                  onChange={(e) => setFilter((f) => ({ ...f, className: e.target.value }))}
                />
                <Input
                  placeholder="Section"
                  value={filter.section}
                  onChange={(e) => setFilter((f) => ({ ...f, section: e.target.value }))}
                />
                <Button variant="secondary" onClick={exportCSV} className="flex items-center gap-1">
                  <FileDown className="w-4 h-4" /> Export
                </Button>
              </div>
            </div>

            <table className="min-w-full text-sm border-t border-gray-700">
              <thead className="bg-gray-800/60 text-gray-300">
                <tr>
                  {['Name', 'Roll', 'Class', 'Section'].map((col) => (
                    <th
                      key={col}
                      className="px-3 py-2 cursor-pointer select-none hover:text-blue-400 transition"
                      onClick={() => handleSort(col.toLowerCase() as any)}
                    >
                      {col}
                    </th>
                  ))}
                  <th className="px-3 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => {
                  const id = (s._id ?? s.id) as string
                  const isEditing = editingId === id
                  return (
                    <tr key={id} className="border-t border-gray-700 hover:bg-gray-800/50 transition">
                      <td className="px-3 py-2">{isEditing ? (
                        <Input value={editForm.name ?? ''} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} />
                      ) : s.name}</td>
                      <td className="px-3 py-2">{isEditing ? (
                        <Input value={editForm.rollNumber ?? ''} onChange={(e) => setEditForm((f) => ({ ...f, rollNumber: e.target.value }))} />
                      ) : s.rollNumber}</td>
                      <td className="px-3 py-2">{isEditing ? (
                        <Input value={editForm.className ?? ''} onChange={(e) => setEditForm((f) => ({ ...f, className: e.target.value }))} />
                      ) : s.className}</td>
                      <td className="px-3 py-2">{isEditing ? (
                        <Input value={editForm.section ?? ''} onChange={(e) => setEditForm((f) => ({ ...f, section: e.target.value }))} />
                      ) : s.section}</td>
                      <td className="px-3 py-2 text-right space-x-2">
                        {isEditing ? (
                          <>
                            <Button size="sm" onClick={async () => {
                              try {
                                await api.put(`/students/${id}`, editForm)
                                setStudents((prev) => prev.map((x) => ((x._id ?? x.id) === id ? { ...x, ...editForm } : x)))
                                setEditingId(null)
                              } catch (e: any) {
                                setError(e?.response?.data?.message || 'Failed to update')
                              }
                            }}>Save</Button>
                            <Button variant="secondary" size="sm" onClick={() => setEditingId(null)}>Cancel</Button>
                          </>
                        ) : (
                          <>
                            <Button size="sm" onClick={() => {
                              setEditingId(id)
                              setEditForm(s)
                            }}>Edit</Button>
                            <Button variant="danger" size="sm" onClick={async () => {
                              try {
                                await api.delete(`/students/${id}`)
                                setStudents((prev) => prev.filter((x) => (x._id ?? x.id) !== id))
                              } catch (e: any) {
                                setError(e?.response?.data?.message || 'Failed to delete')
                              }
                            }}>Delete</Button>
                          </>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            <div className="flex items-center justify-between text-xs text-gray-400 mt-3">
              <span>
                Showing {Math.min(end, total)} of {total} • Page {currentPage}/{pageCount}
              </span>
              <div className="space-x-2">
                <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</Button>
                <Button size="sm" variant="secondary" disabled={page >= pageCount} onClick={() => setPage(page + 1)}>Next</Button>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
