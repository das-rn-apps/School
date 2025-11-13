import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'
import { env } from '../config/env.js'

// Register new user
export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password, role, phone, address } = req.body
    const existing = await User.findOne({ email })
    if (existing) return res.status(400).json({ message: 'Email already registered' })

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await User.create({ name, email, passwordHash, role, phone, address })
    res.status(201).json(user)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Registration failed' })
  }
}

// Login
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email })
    if (!user) return res.status(404).json({ message: 'User not found' })

    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' })

    const token = jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, { expiresIn: '7d' })
    res.json({ token, user })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Login failed' })
  }
}

// List all users
export const list = async (_req: Request, res: Response) => {
  const users = await User.find().select('-passwordHash')
  res.json(users)
}

// Delete user
export const remove = async (req: Request, res: Response) => {
  await User.findByIdAndDelete(req.params.id)
  res.json({ message: 'User deleted' })
}
