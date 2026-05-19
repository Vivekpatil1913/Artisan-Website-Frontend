import { Router } from 'express'
import { sellerAuth } from '../middleware/sellerAuth.js'
import {
  createSellerProduct,
  deleteSellerProduct,
  getSellerProduct,
  listSellerProducts,
  updateSellerProduct,
} from '../controllers/sellerProductController.js'

const router = Router()

router.use(sellerAuth)

router.get('/', listSellerProducts)
router.get('/:id', getSellerProduct)
router.post('/', createSellerProduct)
router.put('/:id', updateSellerProduct)
router.delete('/:id', deleteSellerProduct)

export default router
