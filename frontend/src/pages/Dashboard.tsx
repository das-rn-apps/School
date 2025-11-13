import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { api } from '../lib/axios'
import Card from '../components/ui/Card'
import { Users, UserCheck, DollarSign, Clock } from 'lucide-react'

export default function Dashboard() {
  const [metrics, setMetrics] = useState({ students: 0, teachers: 0, feesPaid: 0, feesPending: 0 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [monthly, setMonthly] = useState<{ month: string; paid: number; pending: number }[]>([])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const [studentsRes, teachersRes, feesPaidRes, feesPendingRes] = await Promise.all([
          api.get('/students'),
          api.get('/teachers'),
          api.get('/fees', { params: { status: 'paid' } }),
          api.get('/fees', { params: { status: 'pending' } }),
        ])

        setMetrics({
          students: studentsRes.data.length || 0,
          teachers: teachersRes.data.length || 0,
          feesPaid: feesPaidRes.data.length || 0,
          feesPending: feesPendingRes.data.length || 0,
        })

        const paid: any[] = feesPaidRes.data || []
        const pending: any[] = feesPendingRes.data || []
        const allMonths = Array.from(new Set([...paid, ...pending].map((f) => f.month))).filter(Boolean) as string[]
        const sortedMonths = allMonths
          .map((m) => ({ m, d: new Date(`${m}-01`) }))
          .sort((a, b) => a.d.getTime() - b.d.getTime())
          .map((x) => x.m)
        const lastMonths = sortedMonths.slice(-6)
        const rows = lastMonths.map((m) => ({
          month: m,
          paid: paid.filter((f) => f.month === m).length,
          pending: pending.filter((f) => f.month === m).length,
        }))
        setMonthly(rows)
      } catch (e: any) {
        setError(e?.response?.data?.message || 'Failed to load metrics')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const cards = [
    { label: 'Students', value: metrics.students, icon: <Users size={22} className="text-blue-500" /> },
    { label: 'Teachers', value: metrics.teachers, icon: <UserCheck size={22} className="text-purple-500" /> },
    { label: 'Fees Paid', value: metrics.feesPaid, icon: <DollarSign size={22} className="text-green-500" /> },
    { label: 'Pending Dues', value: metrics.feesPending, icon: <Clock size={22} className="text-yellow-500" /> },
  ]

  return (
    <div className="space-y-6">
      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((c) => (
          <Card key={c.label} className="p-5 flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400">{c.label}</div>
              <div className="mt-1 text-2xl font-bold">{loading ? '...' : c.value}</div>
              {error && <div className="text-xs text-red-500 mt-1">{error}</div>}
            </div>
            <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded-lg">{c.icon}</div>
          </Card>
        ))}
      </div>

      {/* Monthly Fee Chart */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold">Fees Overview (Last 6 Months)</h3>
          {loading && <span className="text-sm text-gray-500">Loading...</span>}
        </div>

        {monthly.length === 0 && !loading && (
          <div className="text-sm text-gray-500">No monthly fee data available.</div>
        )}

        {monthly.length > 0 && (
          <div className="flex items-end justify-between gap-4 h-48">
            {(() => {
              const max = Math.max(...monthly.map((r) => r.paid + r.pending), 1)
              return monthly.map((r) => {
                const total = r.paid + r.pending
                const paidH = (r.paid / max) * 140
                const pendingH = (r.pending / max) * 140

                return (
                  <div key={r.month} className="flex flex-col items-center flex-1">
                    <div className="w-10 sm:w-12 flex flex-col justify-end rounded-md overflow-hidden bg-gray-100 dark:bg-gray-700 h-40">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: paidH }}
                        transition={{ duration: 0.6 }}
                        className="bg-green-500"
                        title={`Paid: ${r.paid}`}
                      />
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: pendingH }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="bg-yellow-400"
                        title={`Pending: ${r.pending}`}
                      />
                    </div>
                    <div className="mt-2 text-xs text-gray-600 dark:text-gray-300">{r.month}</div>
                  </div>
                )
              })
            })()}
          </div>
        )}

        <div className="mt-4 text-xs text-gray-600 dark:text-gray-400">
          <span className="inline-block w-3 h-3 bg-green-500 rounded-sm mr-1" /> Paid{' '}
          <span className="ml-3 inline-block w-3 h-3 bg-yellow-400 rounded-sm mr-1" /> Pending
        </div>
      </Card>
    </div>
  )
}
