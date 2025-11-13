import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { Role } from '../types/roles.js';
import { env } from '../config/env.js';

export interface AuthPayload { id: string; role: Role; email: string }

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ message: 'Unauthorized' })
  const token = auth.slice(7)
  try {
    const payload = jwt.verify(token, env.jwtSecret) as AuthPayload
      ; (req as any).user = payload
    next()
  } catch {
    return res.status(401).json({ message: 'Invalid token' })
  }
}

export function authorize(roles: Role[] = []) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user as AuthPayload | undefined
    if (!user) return res.status(401).json({ message: 'Unauthorized' })
    if (roles.length && !roles.includes(user.role)) return res.status(403).json({ message: 'Forbidden' })
    next()
  }
}