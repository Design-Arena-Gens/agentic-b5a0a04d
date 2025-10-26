'use client'

import { Thread, Message } from '@/types'
import { Send, User, Bot, Copy, Check } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { getOfflineResponse, getOnlineResponse } from '@/lib/ai'
import { format } from 'date-fns'

interface ChatAreaProps {
  thread: Thread
  onAddMessage: (threadId: string, message: Message) => void
  onUpdateThread: (id: string, updates: Partial<Thread>) => void
  isOnline: boolean
  apiKey: string
}

export default function ChatArea({
  thread,
  onAddMessage,
  onUpdateThread,
  isOnline,
  apiKey
}: ChatAreaProps) {
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [thread.messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    }

    onAddMessage(thread.id, userMessage)
    setInput('')
    setIsLoading(true)

    try {
      let response
      if (isOnline) {
        const apiMessages = [...thread.messages, userMessage]
        response = await getOnlineResponse(apiMessages, apiKey)
      } else {
        response = await getOfflineResponse(userMessage.content)
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.error || response.content,
        timestamp: new Date()
      }

      onAddMessage(thread.id, assistantMessage)
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`,
        timestamp: new Date()
      }
      onAddMessage(thread.id, errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopy = (content: string, id: string) => {
    navigator.clipboard.writeText(content)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <div className="flex-1 flex flex-col">
      <div className="p-4 border-b border-gray-800 bg-nova-darker">
        <h2 className="text-xl font-semibold">{thread.title}</h2>
        <p className="text-sm text-gray-400 mt-1">
          {thread.messages.length} messages · {isOnline ? 'Online Mode (AI-Powered)' : 'Offline Mode (Basic)'}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {thread.messages.length === 0 && (
          <div className="h-full flex items-center justify-center text-center">
            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto bg-gradient-to-br from-nova-blue to-nova-purple rounded-full flex items-center justify-center">
                <Bot size={32} />
              </div>
              <h3 className="text-2xl font-bold">Welcome to Nova AI</h3>
              <p className="text-gray-400 max-w-md">
                Start a conversation! I can help you with various tasks.
                {isOnline
                  ? ' Online mode enabled for advanced AI capabilities.'
                  : ' Currently in offline mode with basic responses.'}
              </p>
            </div>
          </div>
        )}

        {thread.messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-4 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-nova-blue to-nova-purple flex items-center justify-center flex-shrink-0">
                <Bot size={18} />
              </div>
            )}

            <div
              className={`group relative max-w-3xl rounded-lg p-4 ${
                message.role === 'user'
                  ? 'bg-gradient-to-br from-nova-blue to-nova-purple'
                  : 'bg-gray-800'
              }`}
            >
              <div className="prose prose-invert max-w-none">
                <p className="whitespace-pre-wrap break-words">{message.content}</p>
              </div>
              <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
                <span>{format(message.timestamp, 'HH:mm:ss')}</span>
                <button
                  onClick={() => handleCopy(message.content, message.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-700 rounded transition-all"
                  title="Copy"
                >
                  {copiedId === message.id ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
            </div>

            {message.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0">
                <User size={18} />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-nova-blue to-nova-purple flex items-center justify-center flex-shrink-0">
              <Bot size={18} />
            </div>
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-gray-800 bg-nova-darker">
        <form onSubmit={handleSubmit} className="flex gap-3">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isOnline ? "Ask me anything..." : "Ask me something (offline mode)..."}
            className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:border-nova-blue resize-none"
            rows={1}
            style={{ maxHeight: '200px' }}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="px-6 py-3 bg-gradient-to-r from-nova-blue to-nova-purple hover:from-blue-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-all flex items-center gap-2"
          >
            <Send size={20} />
            <span className="font-medium">Send</span>
          </button>
        </form>
        <p className="text-xs text-gray-400 mt-2 text-center">
          Press Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  )
}
