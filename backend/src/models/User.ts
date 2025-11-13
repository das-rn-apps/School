import { Schema, model } from 'mongoose'
import { Role } from '../types/roles.js'

const userSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['admin', 'teacher', 'accountant', 'driver', 'student', 'staff'], required: true },
  phone: { type: String },
  address: { type: String },
  isActive: { type: Boolean, default: true },
}, { timestamps: true })

export const User = model('User', userSchema)
export type UserDoc = {
  _id: string
  name: string
  email: string
  passwordHash: string
  role: Role
  phone?: string
  address?: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}