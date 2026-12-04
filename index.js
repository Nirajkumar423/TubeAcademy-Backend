import dotenv from 'dotenv'
import dns from 'dns'
import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import userRoutes from './Routes/userRoutes.js'

dotenv.config({
  path: './.env'
})

const app = express()
const port = process.env.PORT || 3000

app.use(express.json({ limit: "16kb" }))

app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true
}))

app.use(express.urlencoded({ extended: true, limit: "16kb" }))
app.use(cookieParser())

app.get('/', function (req, res) {
  res.send("Server Running");
});

app.use('/', userRoutes);

const FALLBACK_DNS_SERVERS = ['8.8.8.8', '1.1.1.1'];

async function connectMongoDB() {
  const servers = dns.getServers();
  const isLoopbackOnly =
    servers.length === 0 || servers.every((s) => s === '127.0.0.1' || s === '::1');

  // Node's c-ares resolver can default to 127.0.0.1 on Windows, causing querySrv ECONNREFUSED.
  if (isLoopbackOnly) {
    dns.setServers(FALLBACK_DNS_SERVERS);
  }

  try {
    return await mongoose.connect(process.env.MONGODB_URI);
  } catch (err) {
    const canFallback =
      !isLoopbackOnly &&
      err?.syscall === 'querySrv' &&
      err?.code === 'ECONNREFUSED';
    if (!canFallback) {
      throw err;
    }
    dns.setServers(FALLBACK_DNS_SERVERS);
    return await mongoose.connect(process.env.MONGODB_URI);
  }
}

(async () => {
  try {
    const c = await connectMongoDB();
    console.log(`Database connected to ${c.connection.host}`);
  } catch (err) {
    console.error("Error connecting to MongoDB:", err);
  }
})();

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`)
})