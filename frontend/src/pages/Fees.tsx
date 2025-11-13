import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { api } from '../lib/axios'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import { Loader2, FileDown, CheckCircle } from 'lucide-react'

type Fee = {
  id?: string
  _id?: string
  studentId: string | { _id: string; name?: string; rollNumber?: string }
  amount: number
  month: string
  status: 'paid' | 'pending'
  paidAt?: string
}

export default function Fees() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [fees, setFees] = useState<Fee[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({ studentId: '', amount: '', month: '' })
  const [filter, setFilter] = useState({ month: '', status: '' })
  const [q, setQ] = useState('')
  const [sortKey, setSortKey] = useState<'student' | 'amount' | 'month' | 'status' | 'id'>('month')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  // Fetch fees
  const fetchFees = async () => {
    try {
      setLoading(true)
      const params: any = {}
      if (filter.month) params.month = filter.month
      if (filter.status) params.status = filter.status
      const { data } = await api.get('/fees', { params })
      setFees(data)
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to load fees')
    } finally {
      setLoading(false)
    }
  }

  // Add new fee
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      const payload = {
        studentId: form.studentId.trim(),
        amount: Number(form.amount),
        month: form.month.trim(),
      }
      const { data } = await api.post('/fees', payload)
      setFees((prev) => [data, ...prev])
      setForm({ studentId: '', amount: '', month: '' })
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to add fee')
    }
  }

  // Mark paid
  const markPaid = async (id: string) => {
    try {
      const { data } = await api.post(`/fees/${id}/mark-paid`)
      setFees((prev) => prev.map((f) => (f._id === id || f.id === id ? data : f)))
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to mark paid')
    }
  }

  // Init load
  useEffect(() => {
    fetchFees()
  }, [filter.month, filter.status])

  // Initialize from URL
  useEffect(() => {
    const qParam = searchParams.get('q') || ''
    const monthParam = searchParams.get('month') || ''
    const statusParam = searchParams.get('status') || ''
    const sortParam = (searchParams.get('sort') || 'month') as typeof sortKey
    const dirParam = (searchParams.get('dir') || 'asc') as typeof sortDir
    const pageParam = parseInt(searchParams.get('page') || '1', 10)
    const sizeParam = parseInt(searchParams.get('size') || '10', 10)
    setQ(qParam)
    setFilter({ month: monthParam, status: statusParam })
    setSortKey(['student', 'amount', 'month', 'status', 'id'].includes(sortParam) ? sortParam : 'month')
    setSortDir(dirParam === 'desc' ? 'desc' : 'asc')
    setPage(Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1)
    setPageSize([10, 25, 50].includes(sizeParam) ? sizeParam : 10)
  }, [])

  // Persist to URL
  useEffect(() => {
    const params: Record<string, string> = {}
    if (q.trim()) params.q = q.trim()
    if (filter.month) params.month = filter.month
    if (filter.status) params.status = filter.status
    params.sort = sortKey
    params.dir = sortDir
    params.page = String(page)
    params.size = String(pageSize)
    setSearchParams(params, { replace: true })
  }, [q, filter.month, filter.status, sortKey, sortDir, page, pageSize, setSearchParams])

  // Display helpers
  const displayStudent = (s: Fee['studentId']) =>
    typeof s === 'string' ? s : s?.name || s?.rollNumber || s?._id || ''

  // Filters + Sorting
  const filtered = fees.filter((f) => {
    const qq = q.trim().toLowerCase()
    if (!qq) return true
    return (
      displayStudent(f.studentId).toLowerCase().includes(qq) ||
      String(f.amount).toLowerCase().includes(qq) ||
      (f.month ?? '').toLowerCase().includes(qq) ||
      (f.status ?? '').toLowerCase().includes(qq)
    )
  })

  const sorted = [...filtered].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1
    const cmp = (x = '', y = '') => x.localeCompare(y) * dir
    if (sortKey === 'student') return cmp(displayStudent(a.studentId), displayStudent(b.studentId))
    if (sortKey === 'amount') return (a.amount - b.amount) * dir
    if (sortKey === 'month') return cmp(a.month, b.month)
    if (sortKey === 'status') return cmp(a.status, b.status)
    const aid = (a._id ?? a.id ?? '') as string
    const bid = (b._id ?? b.id ?? '') as string
    return cmp(aid, bid)
  })

  // Pagination
  const total = sorted.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(page, pageCount)
  const start = (currentPage - 1) * pageSize
  const end = start + pageSize
  const rows = sorted.slice(start, end)

  const handleSort = (key: typeof sortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else {
      setSortKey(key)
      setSortDir('asc')
    }
    setPage(1)
  }

  // Export CSV
  const exportCSV = () => {
    const headers = ['Student', 'Amount', 'Month', 'Status', 'ID']
    const rowsData = [headers, ...sorted.map((f) => [
      displayStudent(f.studentId),
      String(f.amount),
      f.month ?? '',
      f.status ?? '',
      (f._id ?? f.id ?? '') as string,
    ])]
    const csv = rowsData.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'fees.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Add Fee Form */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">Add New Fee</h2>
        <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <Input placeholder="Student ID" value={form.studentId} onChange={(e) => setForm((f) => ({ ...f, studentId: e.target.value }))} required />
          <Input type="number" placeholder="Amount" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))} required />
          <Input placeholder="Month (YYYY-MM)" value={form.month} onChange={(e) => setForm((f) => ({ ...f, month: e.target.value }))} required />
          <Button type="submit" disabled={loading}>{loading ? <Loader2 className="animate-spin w-4 h-4" /> : 'Add Fee'}</Button>
        </form>
        {error && <div className="mt-3 text-sm text-red-500">{error}</div>}
      </Card>

      {/* Fees Table */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold">Fee Records</h3>
          {loading && <Loader2 className="animate-spin w-4 h-4 text-gray-400" />}
        </div>

        <div className="flex flex-wrap gap-3 mb-4">
          <Input placeholder="Filter Month" value={filter.month} onChange={(e) => setFilter((f) => ({ ...f, month: e.target.value }))} />
          <Select value={filter.status} onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))}>
            <option value="">All</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
          </Select>
          <Input placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} />
          <Button type="button" variant="secondary" onClick={exportCSV} className="flex items-center gap-1">
            <FileDown size={16} /> Export CSV
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-300">
                {['Student', 'Amount', 'Month', 'Status', 'Actions'].map((h, i) => (
                  <th key={i} className="px-3 py-2 text-left font-medium">
                    {['Student', 'Amount', 'Month', 'Status'].includes(h) ? (
                      <button onClick={() => handleSort(h.toLowerCase() as any)} className="hover:underline">
                        {h} {sortKey === h.toLowerCase() && (sortDir === 'asc' ? '▲' : '▼')}
                      </button>
                    ) : h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {rows.map((f) => {
                  const id = f._id || f.id || ''
                  return (
                    <motion.tr
                      key={id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="border-b border-gray-200 dark:border-gray-700"
                    >
                      <td className="px-3 py-2">{displayStudent(f.studentId)}</td>
                      <td className="px-3 py-2">{f.amount}</td>
                      <td className="px-3 py-2">{f.month}</td>
                      <td className="px-3 py-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${f.status === 'paid'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-200'
                          : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-200'
                          }`}>
                          {f.status}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <Button
                          size="sm"
                          disabled={!id || f.status === 'paid'}
                          onClick={() => markPaid(id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          <CheckCircle size={14} className="mr-1" /> Mark Paid
                        </Button>
                      </td>
                    </motion.tr>
                  )
                })}
              </AnimatePresence>
              {!loading && rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center text-gray-500 py-6">No fee records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-600 dark:text-gray-400">
          <div>
            Showing {Math.min(end, total)} of {total} • Page {currentPage} of {pageCount}
          </div>
          <div className="flex items-center gap-2">
            <Select
              value={pageSize}
              onChange={(e) => { const ps = Number(e.target.value); setPageSize(ps); setPage(1) }}
            >
              {[10, 25, 50].map((n) => <option key={n} value={n}>{n}</option>)}
            </Select>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
            >
              Prev
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
              disabled={currentPage >= pageCount}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
