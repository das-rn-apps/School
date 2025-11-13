import { Request, Response } from 'express'
import { z } from 'zod'
import { ClassModel } from '../models/Class.js'
import { env } from '../config/env.js'

type DevClass = {
  id: string
  className: string
  section: string
  classTeacher?: string
  schedule?: Record<string, { subject: string; time: string }[]>
}

const devClasses: DevClass[] = []
let devIdSeq = 1
const isDev = () => !env.mongoUri

// ✅ Validation Schema
const CreateSchema = z.object({
  className: z.string().min(1),
  section: z.string().min(1),
  classTeacher: z.string().optional(),
  schedule: z
    .object({
      monday: z.array(z.object({ subject: z.string(), time: z.string() })).optional(),
      tuesday: z.array(z.object({ subject: z.string(), time: z.string() })).optional(),
      wednesday: z.array(z.object({ subject: z.string(), time: z.string() })).optional(),
      thursday: z.array(z.object({ subject: z.string(), time: z.string() })).optional(),
      friday: z.array(z.object({ subject: z.string(), time: z.string() })).optional(),
      saturday: z.array(z.object({ subject: z.string(), time: z.string() })).optional(),
    })
    .optional(),
})

// ✅ List all classes
export async function list(req: Request, res: Response) {
  const { className, section } = req.query
  if (isDev()) {
    let data = devClasses
    if (className) data = data.filter((c) => c.className === className)
    if (section) data = data.filter((c) => c.section === section)
    return res.json(data)
  }
  const filter: any = {}
  if (className) filter.className = className
  if (section) filter.section = section
  const classes = await ClassModel.find(filter)
    .populate('classTeacher', 'name email')
    .sort({ createdAt: -1 })
  return res.json(classes)
}

// ✅ Create new class
export async function create(req: Request, res: Response) {
  const parsed = CreateSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json(parsed.error.format())

  if (isDev()) {
    const exists = devClasses.find(
      (c) => c.className === parsed.data.className && c.section === parsed.data.section
    )
    if (exists) return res.status(409).json({ message: 'Class and section already exist' })
    const newClass: DevClass = { id: String(devIdSeq++), ...parsed.data }
    devClasses.push(newClass)
    return res.status(201).json(newClass)
  }

  const exists = await ClassModel.findOne({
    className: parsed.data.className,
    section: parsed.data.section,
  })
  if (exists) return res.status(409).json({ message: 'Class and section already exist' })

  const newClass = await ClassModel.create(parsed.data)
  return res.status(201).json(newClass)
}

// ✅ Get class by ID
export async function getById(req: Request, res: Response) {
  if (isDev()) {
    const c = devClasses.find((x) => x.id === req.params.id)
    if (!c) return res.status(404).json({ message: 'Not found' })
    return res.json(c)
  }
  const c = await ClassModel.findById(req.params.id).populate('classTeacher', 'name email')
  if (!c) return res.status(404).json({ message: 'Not found' })
  return res.json(c)
}

// ✅ Update class
export async function update(req: Request, res: Response) {
  if (isDev()) {
    const idx = devClasses.findIndex((x) => x.id === req.params.id)
    if (idx === -1) return res.status(404).json({ message: 'Not found' })
    devClasses[idx] = { ...devClasses[idx], ...(req.body as Partial<DevClass>) }
    return res.json(devClasses[idx])
  }
  const c = await ClassModel.findByIdAndUpdate(req.params.id, req.body, { new: true })
  if (!c) return res.status(404).json({ message: 'Not found' })
  return res.json(c)
}

// ✅ Delete class
export async function remove(req: Request, res: Response) {
  if (isDev()) {
    const idx = devClasses.findIndex((x) => x.id === req.params.id)
    if (idx === -1) return res.status(404).json({ message: 'Not found' })
    devClasses.splice(idx, 1)
    return res.status(204).send()
  }
  const c = await ClassModel.findByIdAndDelete(req.params.id)
  if (!c) return res.status(404).json({ message: 'Not found' })
  return res.status(204).send()
}
