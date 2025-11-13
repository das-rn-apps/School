import { Router } from 'express'
import { authenticate, authorize } from '../middleware/auth.js'
import { list, create, send } from '../controllers/reminders.controller.js'

const router = Router()
router.use(authenticate)
router.get('/', authorize(['admin', 'accountant']), list)
router.post('/', authorize(['admin', 'accountant']), create)
router.post('/:id/send', authorize(['admin', 'accountant']), send)
export default router