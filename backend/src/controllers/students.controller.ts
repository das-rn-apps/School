import { Request, Response } from 'express'
import { z } from 'zod'
import { Student } from '../models/Student.js'
import { env } from '../config/env.js'

type DevStudent = {
  id: string
  name: string
  rollNumber: string
  classId: string
  guardianEmail?: string
  attendance?: number
  grades?: Record<string, number>
}

const devStudents: DevStudent[] = []
let devIdSeq = 1
const isDev = () => !env.mongoUri

// ✅ Validation schema
const CreateSchema = z.object({
  name: z.string().min(2),
  rollNumber: z.string().min(1),
  classId: z.string().min(1),
  guardianEmail: z.string().email().optional(),
})

// ✅ List students
export async function list(req: Request, res: Response) {
  const { classId } = req.query
  if (isDev()) {
    let data = devStudents
    if (classId) data = data.filter((s) => s.classId === classId)
    return res.json(data)
  }
  const filter: any = {}
  if (classId) filter.classId = classId
  const students = await Student.find(filter)
    .populate('classId', 'className section')
    .sort({ createdAt: -1 })
  return res.json(students)
}

// ✅ Create new student
export async function create(req: Request, res: Response) {
  const parsed = CreateSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json(parsed.error.format())

  if (isDev()) {
    const exists = devStudents.find((s) => s.rollNumber === parsed.data.rollNumber)
    if (exists) return res.status(409).json({ message: 'Roll number already exists' })
    const student: DevStudent = {
      id: String(devIdSeq++),
      attendance: 0,
      grades: {},
      ...parsed.data,
    }
    devStudents.push(student)
    return res.status(201).json(student)
  }

  const exists = await Student.findOne({ rollNumber: parsed.data.rollNumber })
  if (exists) return res.status(409).json({ message: 'Roll number already exists' })
  const student = await Student.create(parsed.data)
  return res.status(201).json(student)
}

// ✅ Get student by ID
export async function getById(req: Request, res: Response) {
  if (isDev()) {
    const s = devStudents.find((x) => x.id === req.params.id)
    if (!s) return res.status(404).json({ message: 'Not found' })
    return res.json(s)
  }
  const s = await Student.findById(req.params.id).populate('classId', 'className section')
  if (!s) return res.status(404).json({ message: 'Not found' })
  return res.json(s)
}

// ✅ Update student
export async function update(req: Request, res: Response) {
  if (isDev()) {
    const idx = devStudents.findIndex((x) => x.id === req.params.id)
    if (idx === -1) return res.status(404).json({ message: 'Not found' })
    devStudents[idx] = { ...devStudents[idx], ...(req.body as Partial<DevStudent>) }
    return res.json(devStudents[idx])
  }
  const s = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate(
    'classId',
    'className section'
  )
  if (!s) return res.status(404).json({ message: 'Not found' })
  return res.json(s)
}

// ✅ Delete student
export async function remove(req: Request, res: Response) {
  if (isDev()) {
    const idx = devStudents.findIndex((x) => x.id === req.params.id)
    if (idx === -1) return res.status(404).json({ message: 'Not found' })
    devStudents.splice(idx, 1)
    return res.status(204).send()
  }
  const s = await Student.findByIdAndDelete(req.params.id)
  if (!s) return res.status(404).json({ message: 'Not found' })
  return res.status(204).send()
}
