import { Schema, model } from 'mongoose'

const reminderSchema = new Schema({
  studentId: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
  dueAmount: { type: Number, required: true },
  dueDate: { type: Date, required: true },
  channel: { type: String, enum: ['email', 'sms'], default: 'email' },
  sent: { type: Boolean, default: false },
  lastSentAt: { type: Date },
}, { timestamps: true })

export const Reminder = model('Reminder', reminderSchema)