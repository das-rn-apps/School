import { Router } from 'express'
import { register, login, list, remove } from '../controllers/user.controller.js'
import { authenticate, authorize } from '../middleware/auth.js'

const router = Router()

// Public
router.post('/register', register)
router.post('/login', login)

// Protected
router.use(authenticate)
router.get('/', authorize(['admin']), list)
router.delete('/:id', authorize(['admin']), remove)

export default router
