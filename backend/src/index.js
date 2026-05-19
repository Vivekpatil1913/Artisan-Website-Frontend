import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { connectDb } from './config/db.js'
import sellerProductRoutes from './routes/sellerProductRoutes.js'

const app = express()
const PORT = process.env.PORT || 5000

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  }),
)
app.use(express.json({ limit: '12mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'artisanhub-api' })
})

app.use('/api/seller/products', sellerProductRoutes)

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ message: err.message || 'Internal server error' })
})

async function start() {
  try {
    await connectDb()
    app.listen(PORT, () => {
      console.log(`[api] listening on http://localhost:${PORT}`)
    })
  } catch (err) {
    console.error('[api] failed to start:', err.message)
    process.exit(1)
  }
}

start()
