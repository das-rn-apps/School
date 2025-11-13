import { Request, Response } from 'express'
import { z } from 'zod'
import { Reminder } from '../models/Reminder.js'
import { env } from '../config/env.js'

type DevReminder = {
  id: string
  studentId: string
  dueAmount: number
  dueDate: Date
  channel: 'email' | 'sms'
  sent: boolean
  lastSentAt?: Date
}

const devReminders: DevReminder[] = []
let devIdSeq = 1
const isDev = () => !env.mongoUri

const CreateSchema = z.object({
  studentId: z.string().min(1),
  dueAmount: z.number().positive(),
  // accept either Date or ISO string; normalize to Date
  dueDate: z.union([z.string(), z.date()]),
  channel: z.enum(['email', 'sms']).optional().default('email'),
})

export async function list(req: Request, res: Response) {
  if (isDev()) {
    return res.json(devReminders)
  }
  const reminders = await Reminder.find().sort({ createdAt: -1 }).populate('studentId')
  return res.json(reminders)
}

export async function create(req: Request, res: Response) {
  const parsed = CreateSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json(parsed.error.format())
  const payload = parsed.data
  if (isDev()) {
    const r: DevReminder = {
      id: String(devIdSeq++),
      studentId: payload.studentId,
      dueAmount: payload.dueAmount,
      dueDate: payload.dueDate instanceof Date ? payload.dueDate : new Date(payload.dueDate),
      channel: payload.channel ?? 'email',
      sent: false,
    }
    devReminders.unshift(r)
    return res.status(201).json(r)
  }
  const r = await Reminder.create({
    studentId: payload.studentId,
    dueAmount: payload.dueAmount,
    dueDate: payload.dueDate instanceof Date ? payload.dueDate : new Date(payload.dueDate),
    channel: payload.channel ?? 'email',
  })
  return res.status(201).json(r)
}

export async function send(req: Request, res: Response) {
  // Placeholder for email/SMS integration
  if (isDev()) {
    const idx = devReminders.findIndex((x) => x.id === req.params.id)
    if (idx === -1) return res.status(404).json({ message: 'Not found' })
    devReminders[idx] = { ...devReminders[idx], sent: true, lastSentAt: new Date() }
    return res.json(devReminders[idx])
  }
  const r = await Reminder.findByIdAndUpdate(
    req.params.id,
    { sent: true, lastSentAt: new Date() },
    { new: true }
  )
  if (!r) return res.status(404).json({ message: 'Not found' })
  console.log('Reminder sent:', r._id)
  return res.json(r)
}