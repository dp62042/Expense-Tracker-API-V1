import express from 'express'
import dotenv from 'dotenv'
import sql from './config/db.js'
import rateLimiter from './middleware/rateLimiter.js'
import transactionsRoute from './routes/transactionsRoute.js'

dotenv.config()
const app = express()

app.use(rateLimiter)
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

async function initDB() {
  try {
    await sql`CREATE TABLE IF NOT EXISTS transactions(
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        title VARCHAR(255) NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        category VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_DATE
       )`
    console.log('Table "transactions" is ready.')
  } catch (error) {
    console.error('Error creating table:', error)
    process.exit(1) // Exit the process with an error code
  }
}

app.get('/', (req, res) => {
  res.send('Expense Tracker API is running')
})

app.use('/api/transactions', transactionsRoute)

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err)
  res.status(500).json({ message: 'Internal server error' })
})

// health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK' })
})

const PORT = process.env.PORT || 5001

initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`)
  })
})
