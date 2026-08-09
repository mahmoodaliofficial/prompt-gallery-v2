'use client'

import React from 'react'

export interface PostType {
  id: string;
  prompt: string;
  imageUrl: string;
  createdAt: string;
}

interface GalleryGridProps {
  posts: PostType[];
  onPostClick: (post: PostType) => void;
}

export default function GalleryGrid({ posts, onPostClick }: GalleryGridProps) {
  if (posts.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{color: 'var(--text-muted)'}}>
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
            <circle cx="8.5" cy="8.5" r="1.5"></circle>
            <polyline points="21 15 16 10 5 21"></polyline>
          </svg>
        </div>
        <h3>No prompts yet</h3>
        <p>Upload your first AI-generated image and share the prompt with the world.</p>
      </div>
    )
  }

  return (
    <div className="gallery-grid">
      {posts.map((post) => (
        <div key={post.id} className="gallery-item" onClick={() => onPostClick(post)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.imageUrl} alt={post.prompt} className="gallery-image" loading="lazy" />
          <div className="gallery-overlay">
            <p className="gallery-prompt-preview">{post.prompt}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
