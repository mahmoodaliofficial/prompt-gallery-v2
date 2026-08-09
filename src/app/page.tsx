'use client'

import React, { useState, useEffect } from 'react'
import { getPosts, uploadPost } from './actions'

interface Post {
  id: string
  prompt: string
  imageUrl: string
  createdAt: string
}

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [showUpload, setShowUpload] = useState(false)
  const [viewPost, setViewPost] = useState<Post | null>(null)
  const [theme, setTheme] = useState('dark')

  useEffect(() => {
    const saved = localStorage.getItem('theme') || 'dark'
    setTheme(saved)
    document.documentElement.setAttribute('data-theme', saved)
  }, [])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    localStorage.setItem('theme', next)
    document.documentElement.setAttribute('data-theme', next)
  }

  const load = async () => {
    setLoading(true)
    const data = await getPosts()
    setPosts(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  return (
    <div className="site-wrapper">
      <div className="bg-blob bg-blob-1" />
      <div className="bg-blob bg-blob-2" />
      
      {/* HEADER */}
      <header className="site-header">
        <div className="container">
          <a href="/" className="site-logo">
            <span className="site-logo-mark">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
            </span>
            PromptGallery
          </a>
          
          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-ghost" onClick={toggleTheme} style={{ padding: '8px', borderRadius: '50%' }} title="Toggle Theme">
              {theme === 'dark' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
              )}
            </button>
            
            <button className="btn btn-accent" onClick={() => setShowUpload(true)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Submit Prompt
            </button>
          </div>
        </div>
      </header>

      {/* GALLERY */}
      <section className="gallery-section">
        <div className="container">
          {loading ? (
            <div className="loading-state">
              <div className="loader" />
            </div>
          ) : posts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </div>
              <h3>No prompts discovered yet.</h3>
              <p>Be the first to share an AI-generated masterpiece and its prompt.</p>
            </div>
          ) : (
            <div className="gallery-grid">
              {posts.map(post => (
                <div key={post.id} className="gallery-card" onClick={() => setViewPost(post)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={post.imageUrl} alt="" loading="lazy" />
                  <div className="gallery-card-overlay">
                    <p>{post.prompt}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* UPLOAD MODAL */}
      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onDone={() => { setShowUpload(false); load() }}
        />
      )}

      {/* DETAIL MODAL */}
      {viewPost && (
        <DetailModal post={viewPost} onClose={() => setViewPost(null)} />
      )}
    </div>
  )
}

/* ============================== */
/* UPLOAD MODAL COMPONENT         */
/* ============================== */
function UploadModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [prompt, setPrompt] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [drag, setDrag] = useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return setErr('Please select an image.')
    if (!prompt.trim()) return setErr('Please enter the prompt.')
    setBusy(true)
    setErr('')
    const fd = new FormData()
    fd.append('image', file)
    fd.append('prompt', prompt)
    const res = await uploadPost(fd)
    setBusy(false)
    if (res.error) return setErr(res.error)
    onDone()
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Submit a Prompt</h2>
          <button className="close-btn" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div className="modal-body">
          <form onSubmit={submit}>
            {err && <div className="error-banner">{err}</div>}

            <div className="field">
              <label className="field-label">Image Artifact</label>
              <div
                className={`drop-zone${drag ? ' active' : ''}`}
                onClick={() => inputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDrag(true) }}
                onDragLeave={() => setDrag(false)}
                onDrop={e => {
                  e.preventDefault(); setDrag(false)
                  const f = e.dataTransfer.files[0]
                  if (f?.type.startsWith('image/')) { setFile(f); setErr('') }
                }}
              >
                <input ref={inputRef} type="file" accept="image/*" hidden onChange={e => {
                  if (e.target.files?.[0]) { setFile(e.target.files[0]); setErr('') }
                }} />
                {file ? (
                  <>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                    <div className="drop-zone-file">{file.name}</div>
                  </>
                ) : (
                  <>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <div className="drop-zone-text">Drop an image here or browse</div>
                  </>
                )}
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="prompt-input">Prompt Data</label>
              <textarea
                id="prompt-input"
                className="field-input"
                placeholder="Write the exact prompt used..."
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
              />
            </div>

            <div className="form-footer">
              <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-accent" disabled={busy}>
                {busy ? <><span className="spin-inline" /> Uploading</> : 'Publish'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

/* ============================== */
/* DETAIL MODAL COMPONENT         */
/* ============================== */
function DetailModal({ post, onClose }: { post: Post; onClose: () => void }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(post.prompt)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal detail-modal" onClick={e => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, zIndex: 10 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>

        <div className="detail-img-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.imageUrl} alt="" />
        </div>

        <div className="detail-body">
          <h2>Prompt Configuration</h2>
          <span className="detail-date">
            {new Date(post.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
          <div className="detail-prompt">{post.prompt}</div>
          <div className="detail-actions">
            <button className="btn btn-accent" onClick={copy}>
              {copied ? (
                <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg> Copied to clipboard</>
              ) : (
                <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg> Copy Prompt</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
