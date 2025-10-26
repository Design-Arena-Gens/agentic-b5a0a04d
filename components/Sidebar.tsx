'use client'

import { Thread } from '@/types'
import { MessageSquare, Plus, Trash2, Wifi, WifiOff, Settings, Download, Upload } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { useState } from 'react'

interface SidebarProps {
  threads: Thread[]
  currentThreadId: string | null
  onSelectThread: (id: string) => void
  onNewThread: () => void
  onDeleteThread: (id: string) => void
  isOnline: boolean
  onToggleOnline: (value: boolean) => void
  apiKey: string
  onApiKeyChange: (key: string) => void
}

export default function Sidebar({
  threads,
  currentThreadId,
  onSelectThread,
  onNewThread,
  onDeleteThread,
  isOnline,
  onToggleOnline,
  apiKey,
  onApiKeyChange
}: SidebarProps) {
  const [showSettings, setShowSettings] = useState(false)
  const [tempApiKey, setTempApiKey] = useState(apiKey)

  const handleSaveSettings = () => {
    localStorage.setItem('nova_api_key', tempApiKey)
    onApiKeyChange(tempApiKey)
    setShowSettings(false)
  }

  const handleExport = () => {
    const data = JSON.stringify(threads, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `nova-threads-${Date.now()}.json`
    a.click()
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string)
        localStorage.setItem('nova_threads', JSON.stringify(imported))
        window.location.reload()
      } catch (error) {
        alert('Failed to import threads. Invalid file format.')
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="w-80 bg-nova-darker border-r border-gray-800 flex flex-col">
      <div className="p-4 border-b border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-nova-blue to-nova-purple bg-clip-text text-transparent">
            Nova AI
          </h1>
          <div className="flex gap-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
              title="Settings"
            >
              <Settings size={20} />
            </button>
            <button
              onClick={() => onToggleOnline(!isOnline)}
              className={`p-2 rounded-lg transition-colors ${
                isOnline ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-700 hover:bg-gray-600'
              }`}
              title={isOnline ? 'Online Mode' : 'Offline Mode'}
            >
              {isOnline ? <Wifi size={20} /> : <WifiOff size={20} />}
            </button>
          </div>
        </div>

        {showSettings && (
          <div className="mb-4 p-4 bg-gray-800 rounded-lg space-y-3">
            <div>
              <label className="block text-sm font-medium mb-2">Anthropic API Key</label>
              <input
                type="password"
                value={tempApiKey}
                onChange={(e) => setTempApiKey(e.target.value)}
                placeholder="sk-ant-..."
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-nova-blue"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSaveSettings}
                className="flex-1 px-3 py-2 bg-nova-blue hover:bg-blue-600 rounded-lg transition-colors text-sm"
              >
                Save
              </button>
              <button
                onClick={handleExport}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                title="Export Threads"
              >
                <Download size={18} />
              </button>
              <label className="p-2 hover:bg-gray-700 rounded-lg transition-colors cursor-pointer" title="Import Threads">
                <Upload size={18} />
                <input type="file" accept=".json" onChange={handleImport} className="hidden" />
              </label>
            </div>
          </div>
        )}

        <button
          onClick={onNewThread}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-nova-blue to-nova-purple hover:from-blue-600 hover:to-purple-600 rounded-lg transition-all"
        >
          <Plus size={20} />
          <span className="font-medium">New Thread</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {threads.map((thread) => (
          <div
            key={thread.id}
            className={`group relative p-3 rounded-lg cursor-pointer transition-all ${
              currentThreadId === thread.id
                ? 'bg-gradient-to-r from-nova-blue/20 to-nova-purple/20 border border-nova-blue/50'
                : 'bg-gray-800/50 hover:bg-gray-800 border border-transparent'
            }`}
            onClick={() => onSelectThread(thread.id)}
          >
            <div className="flex items-start gap-3">
              <MessageSquare size={18} className="mt-1 flex-shrink-0 text-nova-cyan" />
              <div className="flex-1 min-w-0">
                <h3 className="font-medium truncate">{thread.title}</h3>
                <p className="text-xs text-gray-400 mt-1">
                  {thread.messages.length} messages · {formatDistanceToNow(thread.updatedAt, { addSuffix: true })}
                </p>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation()
                if (confirm('Delete this thread?')) {
                  onDeleteThread(thread.id)
                }
              }}
              className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 p-1 hover:bg-red-600 rounded transition-all"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-gray-800">
        <div className="text-xs text-gray-400 space-y-1">
          <div className="flex justify-between">
            <span>Mode:</span>
            <span className={isOnline ? 'text-green-400' : 'text-yellow-400'}>
              {isOnline ? 'Online (AI)' : 'Offline (Basic)'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Threads:</span>
            <span>{threads.length}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
