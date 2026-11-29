import { backend } from '../api/backendClient'
import { useChatStore } from '../stores/useChatStore'
import { useNewsStore } from '../stores/useNewsStore'
import { useSettingsStore } from '../stores/useSettingsStore'
import type { ChatMessage, NewsItem } from '../types/api'

/** One frame of the SSE stream the backend forwards, plus our two own events. */
type StreamFrame = {
    error?: string
    type?: 'news_data' | 'reset'
    payload?: NewsItem[]
    choices?: { delta?: { content?: string } }[]
}

/** The headline feed and the open chat can stream independent model requests. */
export async function readModelReply(
    history: ChatMessage[],
    sessionId: string,
    onText?: (text: string) => void,
    onNews?: (items: NewsItem[]) => void,
) {
    const { api, apiKey, searchKey, selectedModel } = useSettingsStore.getState()
    if (!api || !selectedModel) throw new Error('Pick an endpoint and a model in Settings first.')
    const response = await backend.chatCompletions({ api, apiKey, searchKey, selectedModel, history, sessionId })
    if (!response) throw new Error('Could not reach GeoSentinel. Check your connection and try again.')
    if (!response.ok || !response.body) throw new Error(`The model endpoint answered with ${response.status}.`)

    let assistantText = ''
    let news: NewsItem[] = []
    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    for (;;) {
        const { value, done } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        // SSE frames are separated by a blank line.
        const frames = buffer.split('\n\n')
        buffer = frames.pop() ?? ''

        for (const frame of frames) {
            const line = frame.trim()
            if (!line.startsWith('data:')) continue

            const data = line.slice('data:'.length).trim()
            if (data === '[DONE]') continue

            let parsed: StreamFrame
            try {
                parsed = JSON.parse(data) as StreamFrame
            } catch {
                console.warn('[chat] Skipped a frame that was not valid JSON.')
                continue
            }

            if (parsed.error) {
                throw new Error(parsed.error)
            }
            if (parsed.type === 'news_data' && parsed.payload) {
                news = parsed.payload
                onNews?.(parsed.payload)
                continue
            }
            if (parsed.type === 'reset') {
                assistantText = ''
                onText?.('')
                continue
            }

            const token = parsed.choices?.[0]?.delta?.content
            if (token) {
                assistantText += token
                onText?.(assistantText)
            }
        }
    }

    return { assistantText, news }
}

export async function sendChatMessage(input: string, sessionId: string, { clearDraft = false } = {}) {
    const chat = useChatStore.getState()
    const text = input.trim()
    if (!text || chat.isLoading) return
    const { api, selectedModel } = useSettingsStore.getState()
    if (!api || !selectedModel) {
        chat.setError('Pick an endpoint and a model in Settings first.')
        return
    }

    chat.appendMessage({ role: 'user', content: text })
    if (clearDraft) chat.setDraft('')
    chat.setError(null)
    chat.setLoading(true)
    chat.setStreamingText('')
    useNewsStore.getState().clearNews()
    try {
        const reply = await readModelReply(useChatStore.getState().history, sessionId, chat.setStreamingText, useNewsStore.getState().setNews)
        if (reply.assistantText) chat.appendMessage({ role: 'assistant', content: reply.assistantText })
    } catch (error) {
        const partial = useChatStore.getState().streamingText
        if (partial) chat.appendMessage({ role: 'assistant', content: partial })
        chat.setError(error instanceof Error ? error.message : 'The connection dropped. Please try again.')
    } finally {
        chat.setStreamingText('')
        chat.setLoading(false)
    }
}
