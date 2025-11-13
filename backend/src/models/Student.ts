import { Schema, model, Types } from 'mongoose'

const studentSchema = new Schema({
  name: { type: String, required: true },
  rollNumber: { type: String, required: true, unique: true },
  classId: { type: Types.ObjectId, ref: 'Class', required: true }, // Reference to Class model
  guardianEmail: { type: String },
  attendance: { type: Number, default: 0 },
  grades: { type: Map, of: Number, default: {} },
}, { timestamps: true })

export const Student = model('Student', studentSchema)
