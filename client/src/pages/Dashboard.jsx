import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const TYPE_BADGES = {
  blog: 'bg-blue-900 text-blue-300 border border-blue-700',
  caption: 'bg-purple-900 text-purple-300 border border-purple-700',
  email: 'bg-emerald-900 text-emerald-300 border border-emerald-700',
}

const TYPE_LABELS = {
  blog: 'Blog Post',
  caption: 'Social Caption',
  email: 'Email',
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function Dashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [content, setContent] = useState([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    fetchContent()
  }, [])

  async function fetchContent() {
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/content', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Failed to load content')
        return
      }
      setContent(data.content)
    } catch (err) {
      toast.error('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id) {
    setDeletingId(id)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/content/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Failed to delete')
        return
      }
      setContent((prev) => prev.filter((item) => item.id !== id))
      toast.success('Content deleted')
    } catch (err) {
      toast.error('Network error. Please try again.')
    } finally {
      setDeletingId(null)
    }
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  const usagePct = user ? (user.generations_used / user.generations_limit) * 100 : 0

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Nav */}
      <nav className="bg-slate-900 border-b border-slate-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="text-white font-bold text-lg">AI Content</span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/generate"
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Generate Content
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-slate-400 hover:text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">My Content</h1>
            <p className="text-slate-400 text-sm mt-1">{user?.email}</p>
          </div>

          {/* Usage meter */}
          {user && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-5 py-3 min-w-[220px]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">Monthly Usage</span>
                <span className={`text-sm font-semibold ${
                  usagePct >= 90 ? 'text-red-400' : usagePct >= 70 ? 'text-yellow-400' : 'text-emerald-400'
                }`}>
                  {user.generations_used} / {user.generations_limit}
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    usagePct >= 90 ? 'bg-red-500' : usagePct >= 70 ? 'bg-yellow-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(usagePct, 100)}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 mt-1.5">generations used</p>
            </div>
          )}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="text-center">
              <svg className="animate-spin w-10 h-10 text-indigo-500 mx-auto mb-3" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              <p className="text-slate-400">Loading your content...</p>
            </div>
          </div>
        ) : content.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">No content yet</h3>
            <p className="text-slate-400 mb-6 max-w-sm">
              Generate your first piece of AI content and save it to your dashboard.
            </p>
            <Link
              to="/generate"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl transition"
            >
              Generate your first content
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {content.map((item) => (
              <div
                key={item.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg hover:border-slate-700 transition group flex flex-col"
              >
                {/* Top row */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${TYPE_BADGES[item.type] || 'bg-slate-800 text-slate-300'}`}>
                    {TYPE_LABELS[item.type] || item.type}
                  </span>
                  <span className="text-xs text-slate-500 shrink-0">{formatDate(item.created_at)}</span>
                </div>

                {/* Title */}
                <h3 className="text-white font-semibold text-sm mb-2 line-clamp-2">
                  {item.title || 'Untitled'}
                </h3>

                {/* Prompt */}
                {item.prompt && (
                  <p className="text-xs text-slate-500 mb-3 line-clamp-1">
                    Prompt: {item.prompt}
                  </p>
                )}

                {/* Body preview */}
                <p className="text-slate-400 text-sm line-clamp-3 flex-1 leading-relaxed">
                  {item.body}
                </p>

                {/* Delete */}
                <div className="mt-4 pt-4 border-t border-slate-800 flex justify-end">
                  <button
                    onClick={() => handleDelete(item.id)}
                    disabled={deletingId === item.id}
                    className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-400 disabled:opacity-50 transition px-2 py-1 rounded-lg hover:bg-red-950"
                  >
                    {deletingId === item.id ? (
                      <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                    ) : (
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    )}
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
