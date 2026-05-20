import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

const CONTENT_TYPES = [
  { value: 'blog', label: 'Blog Post', icon: '📝', description: '400-word blog with intro, 3 sections & conclusion' },
  { value: 'caption', label: 'Social Caption', icon: '📱', description: '3 Instagram captions with hashtags' },
  { value: 'email', label: 'Email', icon: '✉️', description: 'Professional email with subject & sign-off' },
]

export default function Generate() {
  const { user, logout, updateUser } = useAuth()
  const navigate = useNavigate()

  const [type, setType] = useState('blog')
  const [topic, setTopic] = useState('')
  const [generatedText, setGeneratedText] = useState('')
  const [editedText, setEditedText] = useState('')
  const [title, setTitle] = useState('')
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [generationsUsed, setGenerationsUsed] = useState(user?.generations_used ?? 0)
  const [generationsLimit] = useState(user?.generations_limit ?? 10)

  const usagePct = (generationsUsed / generationsLimit) * 100
  const atLimit = generationsUsed >= generationsLimit

  async function handleGenerate() {
    if (!topic.trim()) {
      toast.error('Please enter a topic')
      return
    }
    if (atLimit) {
      toast.error('Monthly generation limit reached')
      return
    }
    setGenerating(true)
    setGeneratedText('')
    setEditedText('')
    setTitle('')
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ type, topic }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Generation failed')
        return
      }
      setGeneratedText(data.text)
      setEditedText(data.text)
      setGenerationsUsed(data.generations_used)
      updateUser({ generations_used: data.generations_used })
      toast.success('Content generated!')
    } catch (err) {
      toast.error('Network error. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  async function handleSave() {
    if (!editedText.trim()) {
      toast.error('No content to save')
      return
    }
    setSaving(true)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('/api/content/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type,
          prompt: topic,
          body: editedText,
          title: title || `${CONTENT_TYPES.find(t => t.value === type)?.label} — ${topic.slice(0, 40)}`,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Failed to save')
        return
      }
      toast.success('Saved to dashboard!')
      setTopic('')
      setGeneratedText('')
      setEditedText('')
      setTitle('')
    } catch (err) {
      toast.error('Network error. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Nav */}
      <nav className="bg-slate-900 border-b border-slate-800 shadow-lg">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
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
                to="/dashboard"
                className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                </svg>
                Dashboard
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

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Generate Content</h1>
          <p className="text-slate-400 text-sm mt-1">Powered by Claude AI</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left panel — controls */}
          <div className="lg:col-span-2 space-y-5">
            {/* Usage meter */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-slate-300">Monthly Usage</span>
                <span className={`text-sm font-bold ${
                  usagePct >= 90 ? 'text-red-400' : usagePct >= 70 ? 'text-yellow-400' : 'text-emerald-400'
                }`}>
                  {generationsUsed} / {generationsLimit}
                </span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2.5 mb-2">
                <div
                  className={`h-2.5 rounded-full transition-all duration-500 ${
                    usagePct >= 90 ? 'bg-red-500' : usagePct >= 70 ? 'bg-yellow-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(usagePct, 100)}%` }}
                />
              </div>
              <p className="text-xs text-slate-500">
                {generationsLimit - generationsUsed} generation{generationsLimit - generationsUsed !== 1 ? 's' : ''} remaining
              </p>
              {atLimit && (
                <div className="mt-3 flex items-start gap-2 bg-red-950 border border-red-800 rounded-xl p-3">
                  <svg className="w-4 h-4 text-red-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <p className="text-xs text-red-300">Limit reached. Upgrade to continue generating.</p>
                </div>
              )}
            </div>

            {/* Content type */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <label className="block text-sm font-medium text-slate-300 mb-3">Content Type</label>
              <div className="space-y-2">
                {CONTENT_TYPES.map((ct) => (
                  <button
                    key={ct.value}
                    onClick={() => setType(ct.value)}
                    className={`w-full text-left px-4 py-3 rounded-xl border transition ${
                      type === ct.value
                        ? 'bg-indigo-950 border-indigo-600 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{ct.icon}</span>
                      <div>
                        <p className="text-sm font-medium">{ct.label}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{ct.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Topic */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <label className="block text-sm font-medium text-slate-300 mb-2">Topic / Prompt</label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. The benefits of remote work for productivity"
                rows={3}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition resize-none text-sm"
              />
              <button
                onClick={handleGenerate}
                disabled={generating || atLimit || !topic.trim()}
                className="mt-3 w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:cursor-not-allowed disabled:text-slate-500 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2"
              >
                {generating ? (
                  <>
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Generating...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Generate
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right panel — output */}
          <div className="lg:col-span-3">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 h-full flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-medium text-slate-300">Generated Output</h2>
                {generatedText && (
                  <span className="text-xs text-emerald-400 flex items-center gap-1">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Editable
                  </span>
                )}
              </div>

              {generating ? (
                <div className="flex-1 flex items-center justify-center py-16">
                  <div className="text-center">
                    <div className="relative w-16 h-16 mx-auto mb-4">
                      <div className="absolute inset-0 rounded-full border-4 border-indigo-900" />
                      <div className="absolute inset-0 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
                    </div>
                    <p className="text-slate-400 text-sm">Claude is writing your content...</p>
                  </div>
                </div>
              ) : generatedText ? (
                <div className="flex flex-col flex-1 gap-4">
                  {/* Title input */}
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Title (optional)</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Give this content a title..."
                      className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-sm"
                    />
                  </div>

                  {/* Editable textarea */}
                  <textarea
                    value={editedText}
                    onChange={(e) => setEditedText(e.target.value)}
                    rows={14}
                    className="flex-1 w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-sm leading-relaxed resize-none font-mono"
                  />

                  {/* Save button */}
                  <button
                    onClick={handleSave}
                    disabled={saving || !editedText.trim()}
                    className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 disabled:cursor-not-allowed disabled:text-slate-500 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <>
                        <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        Saving...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                        </svg>
                        Save to Dashboard
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center py-16">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                    <p className="text-slate-400 text-sm">Select a content type, enter a topic,</p>
                    <p className="text-slate-500 text-sm">and click Generate.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
