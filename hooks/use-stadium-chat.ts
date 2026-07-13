import { useState, useCallback, useRef } from 'react'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface UseStadiumChatOptions {
  stadiumId?: number
}

export function useStadiumChat({ stadiumId }: UseStadiumChatOptions = {}) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        "Hi! I'm your FIFA 2026 Stadium AI Assistant. I can help you with navigation, crowd information, facilities, and more. What would you like to know?",
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const sendMessage = useCallback(
    async (userMessage: string) => {
      if (!userMessage.trim()) return

      try {
        setError(null)
        setInput('')

        // Add user message to chat
        const newUserMessage: Message = { role: 'user', content: userMessage }
        setMessages((prev) => [...prev, newUserMessage])

        // Send to API
        setIsLoading(true)
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [...messages, newUserMessage],
            stadiumId,
            stream: false,
          }),
        })

        if (!response.ok) {
          throw new Error('Failed to get response from chatbot')
        }

        const data = await response.json()

        // Add assistant response
        const assistantMessage: Message = {
          role: 'assistant',
          content: data.message || 'Sorry, I could not generate a response.',
        }
        setMessages((prev) => [...prev, assistantMessage])
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An error occurred'
        setError(errorMessage)
        console.error('Chat error:', err)
      } finally {
        setIsLoading(false)
      }
    },
    [messages, stadiumId]
  )

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  return {
    messages,
    input,
    setInput,
    isLoading,
    error,
    sendMessage,
    messagesEndRef,
    scrollToBottom,
  }
}
