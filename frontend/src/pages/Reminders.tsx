import { useEffect, useState } from 'react'
import { api } from '../lib/axios'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'

type Reminder = {
  id?: string
  _id?: string
  studentId: string | { _id?: string; name?: string; rollNumber?: string }
  dueAmount: number
  dueDate: string | Date
  channel: 'email' | 'sms'
  sent: boolean
  lastSentAt?: string | Date
}

export default function Reminders() {
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({ studentId: '', dueAmount: '', dueDate: '', channel: 'email' as 'email' | 'sms' })
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'sent'>('all')

  const exportToCSV = () => {
    const rows = reminders.map((r) => ({
      id: r._id || r.id || '',
      student:
        typeof r.studentId === 'string'
          ? r.studentId
          : r.studentId?.name || r.studentId?.rollNumber || r.studentId?._id || '',
      dueAmount: r.dueAmount,
      dueDate: typeof r.dueDate === 'string' ? r.dueDate : r.dueDate?.toString() ?? '',
      channel: r.channel,
      sent: r.sent ? 'yes' : 'no',
      lastSentAt:
        r.lastSentAt &&
        (typeof r.lastSentAt === 'string' ? r.lastSentAt : r.lastSentAt.toString()),
    }))

    const header = Object.keys(rows[0] || { id: '', student: '', dueAmount: '', dueDate: '', channel: '', sent: '', lastSentAt: '' })
    const csv = [
      header.join(','),
      ...rows.map((r) =>
        header.map((h) => String((r as any)[h]).replace(/,/g, ';')).join(',')
      ),
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'reminders.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const displayStudent = (s: Reminder['studentId']) => {
    if (typeof s === 'string') return s
    return s?.name || s?.rollNumber || s?._id || ''
  }

  const fetchReminders = async () => {
    setLoading(true)
    setError(null)
    try {
      const { data } = await api.get('/reminders')
      setReminders(data)
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to load reminders')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      const payload = {
        studentId: form.studentId.trim(),
        dueAmount: Number(form.dueAmount),
        dueDate: form.dueDate.trim(),
        channel: form.channel,
      }
      const { data } = await api.post('/reminders', payload)
      setReminders((prev) => [data, ...prev])
      setForm({ studentId: '', dueAmount: '', dueDate: '', channel: 'email' })
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to add reminder')
    }
  }

  const sendReminder = async (id: string) => {
    setError(null)
    try {
      const { data } = await api.post(`/reminders/${id}/send`)
      setReminders((prev) => prev.map((r) => (r._id === id || r.id === id ? data : r)))
    } catch (e: any) {
      setError(e?.response?.data?.message || 'Failed to send reminder')
    }
  }

  useEffect(() => {
    fetchReminders()
  }, [])

  const filtered = reminders.filter((r) =>
    statusFilter === 'all' ? true : statusFilter === 'sent' ? r.sent : !r.sent
  )

  return (
    <div className="space-y-8">
      {/* --- Add Reminder Form --- */}
      <Card>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-100">Create Reminder</h2>
        </div>

        <form
          onSubmit={onSubmit}
          className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-5"
        >
          <Input
            placeholder="Student ID"
            value={form.studentId}
            onChange={(e) => setForm((f) => ({ ...f, studentId: e.target.value }))}
            required
          />
          <Input
            type="number"
            placeholder="Due Amount"
            value={form.dueAmount}
            onChange={(e) => setForm((f) => ({ ...f, dueAmount: e.target.value }))}
            required
          />
          <Input
            type="date"
            placeholder="Due Date"
            value={form.dueDate}
            onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
            required
          />
          <Select
            value={form.channel}
            onChange={(e) =>
              setForm((f) => ({ ...f, channel: e.target.value as 'email' | 'sms' }))
            }
          >
            <option value="email">Email</option>
            <option value="sms">SMS</option>
          </Select>
          <Button type="submit" className="font-medium">
            Add Reminder
          </Button>
        </form>

        {error && (
          <div className="mt-4 text-sm text-red-400 bg-red-900/20 border border-red-800 px-3 py-2 rounded-md">
            {error}
          </div>
        )}
      </Card>

      {/* --- Reminder Table --- */}
      <Card>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-gray-100">Reminder Queue</h3>
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-300">Filter:</label>
            <Select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | 'pending' | 'sent')
              }
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="sent">Sent</option>
            </Select>
            <Button variant="secondary" size="sm" onClick={exportToCSV}>
              Export CSV
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-400 animate-pulse">
            Loading reminders...
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto rounded-md border border-gray-800">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-800/60 border-b border-gray-700 text-gray-300">
                <tr>
                  <th className="px-4 py-3 text-left">Student</th>
                  <th className="px-4 py-3 text-left">Due Amount</th>
                  <th className="px-4 py-3 text-left">Due Date</th>
                  <th className="px-4 py-3 text-left">Channel</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const id = r._id || r.id || ''
                  const dueDateStr =
                    typeof r.dueDate === 'string'
                      ? r.dueDate
                      : r.dueDate?.toString() ?? ''
                  const lastSentStr =
                    r.lastSentAt &&
                    (typeof r.lastSentAt === 'string'
                      ? r.lastSentAt
                      : r.lastSentAt.toString())

                  return (
                    <tr
                      key={id}
                      className="border-b border-gray-800 hover:bg-gray-800/40 transition-colors"
                    >
                      <td className="px-4 py-3 text-gray-200">
                        {displayStudent(r.studentId)}
                      </td>
                      <td className="px-4 py-3 text-gray-200">
                        ₹{r.dueAmount.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-gray-200">
                        {dueDateStr?.slice(0, 10)}
                      </td>
                      <td className="px-4 py-3 capitalize text-gray-200">
                        {r.channel}
                      </td>
                      <td className="px-4 py-3 flex flex-col sm:flex-row items-start sm:items-center gap-1">
                        <Badge variant={r.sent ? 'success' : 'warning'}>
                          {r.sent ? 'Sent' : 'Pending'}
                        </Badge>
                        {lastSentStr && (
                          <span className="text-xs text-gray-400">
                            {lastSentStr?.slice(0, 16)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={!id || r.sent}
                          onClick={() => sendReminder(id)}
                        >
                          Send
                        </Button>
                      </td>
                    </tr>
                  )
                })}
                {filtered.length === 0 && !loading && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-gray-400"
                    >
                      No reminders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
