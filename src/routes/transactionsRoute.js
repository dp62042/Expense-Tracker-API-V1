import express from 'express'
const router = express.Router()
import {
  getTransactionSummary,
  getTransactionsByUserId,
  deleteTransaction,
  addTransaction,
} from '../controllers/transactionsController.js'
router.get('/:userId', getTransactionsByUserId)

router.post('/', addTransaction)

router.delete('/:id', deleteTransaction)

router.get('/summary/:userId', getTransactionSummary)

export default router
