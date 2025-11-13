import { Router } from 'express'
import { authenticate, authorize } from '../middleware/auth.js'
import { list, create, getById, update, remove } from '../controllers/class.controller.js'

const router = Router()
router.use(authenticate)
router.get('/', authorize(['admin', 'teacher']), list)
router.post('/', authorize(['admin']), create)
router.get('/:id', authorize(['admin', 'teacher']), getById)
router.put('/:id', authorize(['admin']), update)
router.delete('/:id', authorize(['admin']), remove)

export default router
