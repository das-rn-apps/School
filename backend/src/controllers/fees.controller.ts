import { Request, Response } from 'express'
import { z } from 'zod'
import { Fee } from '../models/Fee.js'
import { env } from '../config/env.js'

type DevFee = {
  id: string
  studentId: string
  amount: number
  month: string
  status: 'paid' | 'pending'
  receiptNumber?: string
  paidAt?: Date
}

const devFees: DevFee[] = []
let devIdSeq = 1
const isDev = () => !env.mongoUri

const CreateSchema = z.object({ studentId: z.string(), amount: z.number().positive(), month: z.string() })

export async function list(req: Request, res: Response) {
  const { className, month, status } = req.query
  if (isDev()) {
    let data = devFees
    if (month) data = data.filter((f) => f.month === month)
    if (status) data = data.filter((f) => f.status === status)
    return res.json(data)
  }
  const filter: any = {}
  if (month) filter.month = month
  if (status) filter.status = status
  const fees = await Fee.find(filter).sort({ createdAt: -1 }).populate('studentId')
  return res.json(fees)
}

export async function create(req: Request, res: Response) {
  const parsed = CreateSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json(parsed.error.format())
  if (isDev()) {
    const fee: DevFee = { id: String(devIdSeq++), status: 'pending', ...parsed.data }
    devFees.push(fee)
    return res.status(201).json(fee)
  }
  const fee = await Fee.create(parsed.data)
  return res.status(201).json(fee)
}

export async function markPaid(req: Request, res: Response) {
  if (isDev()) {
    const idx = devFees.findIndex((x) => x.id === req.params.id)
    if (idx === -1) return res.status(404).json({ message: 'Not found' })
    devFees[idx] = { ...devFees[idx], status: 'paid', paidAt: new Date() }
    return res.json(devFees[idx])
  }
  const fee = await Fee.findByIdAndUpdate(req.params.id, { status: 'paid', paidAt: new Date() }, { new: true })
  if (!fee) return res.status(404).json({ message: 'Not found' })
  return res.json(fee)
}