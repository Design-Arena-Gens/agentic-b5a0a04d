'use client'

import { useState, useEffect } from 'react'
import Sidebar from '@/components/Sidebar'
import ChatArea from '@/components/ChatArea'
import { Thread, Message } from '@/types'
import { loadThreads, saveThreads } from '@/lib/storage'

export default function Home() {
  const [threads, setThreads] = useState<Thread[]>([])
  const [currentThreadId, setCurrentThreadId] = useState<string | null>(null)
  const [isOnline, setIsOnline] = useState(true)
  const [apiKey, setApiKey] = useState('')

  useEffect(() => {
    const loaded = loadThreads()
    setThreads(loaded)
    if (loaded.length > 0) {
      setCurrentThreadId(loaded[0].id)
    } else {
      createNewThread()
    }

    const stored = localStorage.getItem('nova_api_key')
    if (stored) setApiKey(stored)
  }, [])

  useEffect(() => {
    saveThreads(threads)
  }, [threads])

  const createNewThread = () => {
    const newThread: Thread = {
      id: Date.now().toString(),
      title: 'New Conversation',
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date()
    }
    setThreads(prev => [newThread, ...prev])
    setCurrentThreadId(newThread.id)
  }

  const deleteThread = (id: string) => {
    setThreads(prev => {
      const filtered = prev.filter(t => t.id !== id)
      if (currentThreadId === id && filtered.length > 0) {
        setCurrentThreadId(filtered[0].id)
      }
      return filtered
    })
  }

  const updateThread = (id: string, updates: Partial<Thread>) => {
    setThreads(prev => prev.map(t =>
      t.id === id ? { ...t, ...updates, updatedAt: new Date() } : t
    ))
  }

  const addMessage = (threadId: string, message: Message) => {
    setThreads(prev => prev.map(t => {
      if (t.id === threadId) {
        const newMessages = [...t.messages, message]
        const title = t.messages.length === 0 && message.role === 'user'
          ? message.content.substring(0, 50)
          : t.title
        return { ...t, messages: newMessages, title, updatedAt: new Date() }
      }
      return t
    }))
  }

  const currentThread = threads.find(t => t.id === currentThreadId)

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        threads={threads}
        currentThreadId={currentThreadId}
        onSelectThread={setCurrentThreadId}
        onNewThread={createNewThread}
        onDeleteThread={deleteThread}
        isOnline={isOnline}
        onToggleOnline={setIsOnline}
        apiKey={apiKey}
        onApiKeyChange={setApiKey}
      />
      {currentThread && (
        <ChatArea
          thread={currentThread}
          onAddMessage={addMessage}
          onUpdateThread={updateThread}
          isOnline={isOnline}
          apiKey={apiKey}
        />
      )}
    </div>
  )
}
