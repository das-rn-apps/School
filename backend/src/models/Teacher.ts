import { Schema, model } from 'mongoose'

const teacherSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  subjects: { type: [String], default: [] },
  classes: { type: [String], default: [] },
}, { timestamps: true })

export const Teacher = model('Teacher', teacherSchema)