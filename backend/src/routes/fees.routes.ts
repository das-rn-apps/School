import { Router } from 'express'
import { authenticate, authorize } from '../middleware/auth.js'
import { list, create, markPaid } from '../controllers/fees.controller.js'

const router = Router()
router.use(authenticate)
router.get('/', authorize(['admin', 'accountant']), list)
router.post('/', authorize(['admin', 'accountant']), create)
router.post('/:id/mark-paid', authorize(['admin', 'accountant']), markPaid)
export default router