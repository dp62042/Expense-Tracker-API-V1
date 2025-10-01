import sql from '../config/db.js'

export async function getTransactionsByUserId(req, res) {
  try {
    const { userId } = req.params
    const transactions =
      await sql`SELECT * FROM transactions WHERE user_id = ${userId} ORDER BY created_at DESC`
    res.status(200).json(transactions)
  } catch (error) {
    console.error('Error fetching transactions:', error)
    res.status(500).json({ message: 'Internal server error.' })
  }
}

export async function addTransaction(req, res) {
  try {
    const { user_id, title, amount, category } = req.body
    if (!user_id || !title || !amount || !category === undefined) {
      return res.status(400).json({ error: 'All fields are required.' })
    }

    await sql`INSERT INTO transactions (user_id, title, amount, category) VALUES (${user_id}, ${title}, ${amount}, ${category})`
    res.status(201).json({ message: 'Transaction added successfully.' })
  } catch (error) {
    console.error('Error adding transaction:', error)
    res.status(500).json({ message: 'Internal server error.' })
  }
}

export async function deleteTransaction(req, res) {
  try {
    const { id } = req.params
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid transaction ID.' })
    }
    const result = await sql`DELETE FROM transactions WHERE id = ${id}`
    if (result.count === 0) {
      return res.status(404).json({ message: 'Transaction not found.' })
    }

    res.status(200).json({ message: 'Transaction deleted successfully.' })
  } catch (error) {
    console.error('Error deleting transaction:', error)
    res.status(500).json({ message: 'Internal server error.' })
  }
}

export async function getTransactionSummary(req, res) {
  try {
    const { userId } = req.params
    const balanceResult = sql`SELECT COALESCE(SUM(amount), 0) AS balance FROM transactions WHERE user_id = ${userId}`
    const incomeResult = sql`SELECT COALESCE(SUM(amount), 0) AS income FROM transactions WHERE user_id = ${userId} AND amount > 0`
    const expenseResult = sql`SELECT COALESCE(SUM(amount), 0) AS expense FROM transactions WHERE user_id = ${userId} AND amount < 0`
    res.status(200).json({
      balance: balanceResult[0].balance,
      income: incomeResult[0].income,
      expense: Math.abs(expenseResult[0].expense),
    })
  } catch (error) {
    console.error('Error fetching summary:', error)
    res.status(500).json({ message: 'Internal server error.' })
  }
}
