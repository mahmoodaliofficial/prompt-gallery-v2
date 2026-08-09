'use server'

import { revalidatePath } from 'next/cache'
import { writeFile, mkdir } from 'fs/promises'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import db from '@/lib/db'

export async function uploadPost(formData: FormData) {
  try {
    const file = formData.get('image') as File
    const prompt = formData.get('prompt') as string

    if (!file || !prompt) {
      return { error: 'Image and prompt are required' }
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    
    // Generate a unique file name
    const ext = path.extname(file.name) || '.png'
    const uniqueFileName = `${crypto.randomBytes(16).toString('hex')}${ext}`
    
    // Support custom upload directory for Azure (/home/data/uploads)
    // If UPLOAD_DIR is provided, we use it, otherwise fallback to public/uploads
    const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'public/uploads')
    
    if (!fs.existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true })
    }

    const filePath = path.join(uploadDir, uniqueFileName)
    
    // Write the file
    await writeFile(filePath, buffer)

    // Image URL relative to public directory (or a custom route if using external storage)
    // For simplicity, Azure App Service can map a virtual directory to the persistent storage
    const imageUrl = `/uploads/${uniqueFileName}`

    // Save to database
    const id = crypto.randomBytes(12).toString('hex')
    const stmt = db.prepare('INSERT INTO posts (id, prompt, imageUrl) VALUES (?, ?, ?)')
    stmt.run(id, prompt, imageUrl)

    // Revalidate the home page to show the new post
    revalidatePath('/')

    return { success: true }
  } catch (error) {
    console.error('Error uploading post:', error)
    return { error: 'Failed to upload post' }
  }
}

export async function getPosts() {
  try {
    const stmt = db.prepare('SELECT * FROM posts ORDER BY createdAt DESC')
    const posts = stmt.all()
    return posts as { id: string; prompt: string; imageUrl: string; createdAt: string }[]
  } catch (error) {
    console.error('Error fetching posts:', error)
    return []
  }
}
