'use client'

import { Send, Bot, User, Trash2, Loader2 } from 'lucide-react'
import { useEffect, useRef, useState, useCallback } from 'react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
}

export function ChatWindow() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll al fondo
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleClear = () => {
    setMessages([])
  }

  const onFormSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!inputValue.trim() || isLoading) return
    
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: inputValue.trim()
    }
    
    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    // Crear mensaje placeholder para el asistente
    const assistantId = crypto.randomUUID()
    setMessages(prev => [...prev, { id: assistantId, role: 'assistant', content: '' }])

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({
            id: m.id,
            role: m.role,
            content: m.content
          }))
        })
      })

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`)
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) {
        throw new Error('No response body')
      }

      let accumulatedContent = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        accumulatedContent += chunk

        // Actualizar el mensaje del asistente con el contenido acumulado
        setMessages(prev => 
          prev.map(m => 
            m.id === assistantId 
              ? { ...m, content: accumulatedContent }
              : m
          )
        )
      }

    } catch (error) {
      console.error('Chat error:', error)
      // Actualizar mensaje con error
      setMessages(prev => 
        prev.map(m => 
          m.id === assistantId 
            ? { ...m, content: 'Lo siento, ocurrió un error. Por favor intenta de nuevo.' }
            : m
        )
      )
    } finally {
      setIsLoading(false)
    }
  }, [inputValue, isLoading, messages])

  return (
    <div className="flex flex-col h-[calc(100vh-120px)] max-h-[900px] rounded-2xl bg-gradient-to-br from-card to-card/50 shadow-2xl shadow-primary/10 overflow-hidden border-2 border-primary/10">
      {/* Header del Chat */}
      <div className="relative flex items-center justify-between p-5 border-b border-primary/10 bg-gradient-to-r from-purple-500/5 via-blue-500/5 to-cyan-500/5 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-lg text-foreground">Asistente IA</h2>
            <p className="text-xs text-muted-foreground">Potenciado por tus notas</p>
          </div>
        </div>
        <button
          onClick={handleClear}
          className="px-3 py-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-200 text-xs font-medium flex items-center gap-1.5 hover:scale-105 cursor-pointer"
          title="Borrar historial"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Limpiar
        </button>
      </div>

      {/* Lista de Mensajes */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-b from-transparent to-primary/[0.02]">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <div className="relative mb-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500/10 via-blue-500/10 to-cyan-500/10 flex items-center justify-center">
                <Bot className="w-10 h-10 text-primary" />
              </div>
              <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 border-2 border-background flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
              </div>
            </div>
            <h3 className="font-bold text-xl mb-2 text-foreground">¿En qué puedo ayudarte?</h3>
            <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
              Pregúntame sobre tus notas, ideas guardadas o cualquier tema. Usaré inteligencia artificial para buscar en tu conocimiento.
            </p>
            <div className="mt-6 flex flex-wrap gap-2 justify-center">
              <div className="px-3 py-1.5 rounded-full bg-primary/5 border border-primary/10 text-xs text-muted-foreground">
                🧠 Búsqueda semántica
              </div>
              <div className="px-3 py-1.5 rounded-full bg-primary/5 border border-primary/10 text-xs text-muted-foreground">
                💡 Respuestas contextuales
              </div>
            </div>
          </div>
        )}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-3 animate-in slide-in-from-bottom-2 duration-300 ${
              m.role === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md ${
                m.role === 'user' 
                  ? 'bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-600 text-white' 
                  : 'bg-gradient-to-br from-card to-muted border-2 border-primary/10 text-foreground'
              }`}
            >
              {m.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>

            <div
              className={`rounded-2xl px-4 py-3 max-w-[80%] text-sm leading-relaxed whitespace-pre-wrap shadow-md ${
                m.role === 'user'
                  ? 'bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-600 text-white'
                  : 'bg-gradient-to-br from-card to-muted/50 border-2 border-primary/10 text-foreground'
              }`}
            >
              {m.content || (isLoading && m.role === 'assistant' ? '...' : '')}
            </div>
          </div>
        ))}
        
        {/* Indicador de carga mejorado */}
        {isLoading && messages[messages.length - 1]?.role === 'user' && (
           <div className="flex items-start gap-3 animate-in slide-in-from-bottom-2 duration-300">
             <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-card to-muted border-2 border-primary/10 flex items-center justify-center flex-shrink-0 shadow-md">
               <Bot className="w-5 h-5" />
             </div>
             <div className="bg-gradient-to-br from-card to-muted/50 border-2 border-primary/10 rounded-2xl px-4 py-3 text-sm flex items-center gap-2 shadow-md">
               <div className="flex gap-1">
                 <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                 <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
                 <div className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
               </div>
               <span className="text-muted-foreground">Buscando en tus notas...</span>
             </div>
           </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input mejorado */}
      <form onSubmit={onFormSubmit} className="p-5 border-t border-primary/10 bg-gradient-to-r from-purple-500/5 via-blue-500/5 to-cyan-500/5 backdrop-blur-sm">
        <div className="relative flex items-center">
          <input
            className="flex-1 min-w-0 rounded-xl border-2 border-primary/10 bg-background/80 backdrop-blur-sm px-5 py-3 pr-14 text-sm shadow-sm placeholder:text-muted-foreground transition-all duration-200 focus-visible:outline-none focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Pregunta algo sobre tus notas..."
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || inputValue.trim().length === 0}
            className="absolute right-2 p-2.5 rounded-lg bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 text-white hover:shadow-lg hover:shadow-blue-500/30 disabled:opacity-50 disabled:hover:shadow-none transition-all duration-200 hover:scale-105 disabled:hover:scale-100 cursor-pointer disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  )
}