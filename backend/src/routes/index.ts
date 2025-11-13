import { Router } from 'express'
import authRoutes from './auth.routes.js'
import studentRoutes from './students.routes.js'
import teacherRoutes from './teachers.routes.js'
import feeRoutes from './fees.routes.js'
import reminderRoutes from './reminders.routes.js'
import classRoutes from './class.routes.js'
import userRoutes from './user.routes.js'

const router = Router()
router.use('/auth', authRoutes)
router.use('/students', studentRoutes)
router.use('/teachers', teacherRoutes)
router.use('/fees', feeRoutes)
router.use('/reminders', reminderRoutes)
router.use('/class', classRoutes)
router.use('/user', userRoutes)
export default router