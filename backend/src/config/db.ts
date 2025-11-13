import mongoose from 'mongoose'
import { env } from './env.js'

let isConnected = false

export async function connectDB(): Promise<void> {
  if (!env.mongoUri) {
    console.warn('⚠️  MONGO_URI not set; skipping MongoDB connection.')
    return
  }

  if (isConnected) {
    console.log('🔄 MongoDB already connected.')
    return
  }

  try {
    await mongoose.connect(env.mongoUri, {
      autoIndex: env.nodeEnv !== 'production', // disable auto index in production
      serverSelectionTimeoutMS: 5000, // fail fast if Mongo is down
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    })

    isConnected = true
    console.log('✅ MongoDB connected successfully.')
  } catch (err) {
    console.error('❌ MongoDB connection error:', err)
    process.exit(1)
  }

  // Graceful reconnect on disconnection
  mongoose.connection.on('disconnected', () => {
    console.warn('⚠️  MongoDB disconnected.')
    isConnected = false
  })

  mongoose.connection.on('reconnected', () => {
    console.log('🔁 MongoDB reconnected.')
    isConnected = true
  })

  mongoose.connection.on('error', (err) => {
    console.error('🚨 MongoDB error:', err)
  })
}

export async function disconnectDB(): Promise<void> {
  if (!isConnected) return
  try {
    await mongoose.disconnect()
    console.log('🛑 MongoDB disconnected cleanly.')
  } catch (err) {
    console.error('❌ Error disconnecting MongoDB:', err)
  }
}
