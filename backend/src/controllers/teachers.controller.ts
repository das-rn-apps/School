import { Request, Response } from 'express'
import { z } from 'zod'
import { Teacher } from '../models/Teacher.js'
import { env } from '../config/env.js'

type DevTeacher = {
  id: string
  name: string
  email: string
  subjects?: string[]
}

const devTeachers: DevTeacher[] = []
let devIdSeq = 1
const isDev = () => !env.mongoUri

const CreateSchema = z.object({ name: z.string().min(2), email: z.string().email(), subjects: z.array(z.string()).optional() })

export async function list(req: Request, res: Response) {
  if (isDev()) {
    return res.json(devTeachers)
  }
  const teachers = await Teacher.find().sort({ createdAt: -1 })
  return res.json(teachers)
}

export async function create(req: Request, res: Response) {
  const parsed = CreateSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json(parsed.error.format())
  if (isDev()) {
    const exists = devTeachers.find((t) => t.email === parsed.data.email)
    if (exists) return res.status(409).json({ message: 'Email already exists' })
    const t: DevTeacher = { id: String(devIdSeq++), ...parsed.data }
    devTeachers.push(t)
    return res.status(201).json(t)
  }
  const exists = await Teacher.findOne({ email: parsed.data.email })
  if (exists) return res.status(409).json({ message: 'Email already exists' })
  const t = await Teacher.create(parsed.data)
  return res.status(201).json(t)
}

export async function update(req: Request, res: Response) {
  if (isDev()) {
    const idx = devTeachers.findIndex((x) => x.id === req.params.id)
    if (idx === -1) return res.status(404).json({ message: 'Not found' })
    devTeachers[idx] = { ...devTeachers[idx], ...(req.body as Partial<DevTeacher>) }
    return res.json(devTeachers[idx])
  }
  const t = await Teacher.findByIdAndUpdate(req.params.id, req.body, { new: true })
  if (!t) return res.status(404).json({ message: 'Not found' })
  return res.json(t)
}

export async function remove(req: Request, res: Response) {
  if (isDev()) {
    const idx = devTeachers.findIndex((x) => x.id === req.params.id)
    if (idx === -1) return res.status(404).json({ message: 'Not found' })
    devTeachers.splice(idx, 1)
    return res.status(204).send()
  }
  const t = await Teacher.findByIdAndDelete(req.params.id)
  if (!t) return res.status(404).json({ message: 'Not found' })
  return res.status(204).send()
}