import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

// Support custom DB_PATH for Azure / persistent storage
let dbPath = path.join(process.cwd(), 'prompt-gallery.db')

if (process.env.DB_PATH) {
  dbPath = process.env.DB_PATH
  // Ensure the directory exists
  const dir = path.dirname(dbPath)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

const db = new Database(dbPath)

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL')

// Create the posts table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    prompt TEXT NOT NULL,
    imageUrl TEXT NOT NULL,
    createdAt TEXT NOT NULL DEFAULT (datetime('now'))
  )
`)

export default db
