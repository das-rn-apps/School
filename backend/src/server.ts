import express, { Request, Response, NextFunction } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import compression from 'compression'
import rateLimit from 'express-rate-limit'
import { env } from './config/env.js'
import { connectDB, disconnectDB } from './config/db.js'
import routes from './routes/index.js'

const app = express()

// ===== MIDDLEWARES =====
app.use(express.json({ limit: '10kb' })) // prevent large payload attacks
app.use(express.urlencoded({ extended: true }))

// CORS setup
app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = [env.origin, 'https://your-production-domain.com']
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true)
      } else {
        callback(new Error('CORS not allowed'))
      }
    },
    credentials: true,
  })
)

// Security middlewares
app.use(helmet())
app.use(compression())

// Rate limiting (protects from brute force & DOS)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' },
})
app.use('/api', limiter)

// Logging (only in development)
if (env.nodeEnv === 'development') app.use(morgan('dev'))

// ===== HEALTH CHECK =====
app.get('/health', (_req, res) => res.json({ status: 'ok', uptime: process.uptime() }))

app.use('/api', routes)

app.use((req, res) => res.status(404).json({ message: 'Not Found' }))

// ===== GLOBAL ERROR HANDLER =====
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error(`[Error] ${err.message || err}`)
  if (env.nodeEnv === 'production') {
    res.status(500).json({ message: 'Internal Server Error' })
  } else {
    res.status(500).json({ message: err.message, stack: err.stack })
  }
})

// ===== START SERVER =====
connectDB()
  .then(() => {
    const server = app.listen(env.port, () => {
      console.log(`✅ Server running on http://localhost:${env.port}`)
    })

    // Graceful shutdown
    const shutdown = async () => {
      console.log('⚙️ Shutting down server...')
      server.close(async () => {
        await disconnectDB()
        console.log('🛑 Server stopped.')
        process.exit(0)
      })
    }

    process.on('SIGINT', shutdown)
    process.on('SIGTERM', shutdown)
  })
  .catch((err) => {
    console.error('❌ Failed to connect to DB:', err)
    process.exit(1)
  })
