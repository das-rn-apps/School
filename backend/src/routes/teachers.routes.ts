import { Router } from 'express'
import { authenticate, authorize } from '../middleware/auth.js'
import { list, create, update, remove } from '../controllers/teachers.controller.js'

const router = Router()
router.use(authenticate)
router.get('/', authorize(['admin']), list)
router.post('/', authorize(['admin']), create)
router.put('/:id', authorize(['admin']), update)
router.delete('/:id', authorize(['admin']), remove)
export default router