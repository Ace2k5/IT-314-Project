import { useEffect, useRef } from 'react'

import { sendChatMessage } from '../../services/chatStream'
import { useChatStore } from '../../stores/useChatStore'
import { useNewsStore } from '../../stores/useNewsStore'
import { NewsList } from '../news/News'
import { Icon } from '../Icon'
import { useUiStore } from '../../stores/useUiStore'
import './Chat.css'

const SUGGESTIONS = [
    'What are the latest typhoons near the Philippines?',
    'Where are the nearest evacuation centres?',
    'Summarize recent earthquake activity.',
]

export function Chat({ sessionId, onClose }: { sessionId: string; onClose?: () => void }) {
    const draft = useChatStore((state) => state.draft)
    const history = useChatStore((state) => state.history)
    const streamingText = useChatStore((state) => state.streamingText)
    const isLoading = useChatStore((state) => state.isLoading)
    const error = useChatStore((state) => state.error)
    const setDraft = useChatStore((state) => state.setDraft)
    const newsItems = useNewsStore((state) => state.items)

    const openSettings = useUiStore((state) => state.openSettings)
    const logRef = useRef<HTMLDivElement>(null)
    const closeRef = useRef<HTMLButtonElement>(null)
    const followLatest = useRef(true)

    useEffect(() => { closeRef.current?.focus() }, [])
    useEffect(() => {
        const log = logRef.current
        if (log && followLatest.current) log.scrollTop = log.scrollHeight
    }, [history, streamingText, isLoading, error])

    const submit = () => {
        void sendChatMessage(draft, sessionId, { clearDraft: true })
    }

    const ask = (prompt: string) => {
        void sendChatMessage(prompt, sessionId)
    }

    const hasConversation = history.length > 0 || Boolean(streamingText)

    return (
        <div className={onClose ? "chat-page chat-floating" : "chat-page chat-mobile"}
            onKeyDown={(event) => { if (event.key === 'Escape') onClose?.() }}>
            <section className="chat-box" aria-label="LigtasBot">
                <header className="chat-header">
                    <span className="feature-icon"><Icon name="chat" /></span>
                    <div><h2>LigtasBot</h2><p>Disaster assistant</p></div>
                    {onClose && <button ref={closeRef} className="icon-action" aria-label="Close LigtasBot" onClick={onClose}><Icon name="close" /></button>}
                </header>

                <div className="display-messages" ref={logRef} onScroll={(event) => {
                    const el = event.currentTarget
                    followLatest.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48
                }}>
                    {!hasConversation && !isLoading ? (
                        <div className="chat-empty">
                            <h2>What would you like to know?</h2>
                            <p>
                                Ask about local weather, hazards or evacuation centres.
                            </p>
                            <div className="chat-suggestions">
                                {SUGGESTIONS.map((suggestion) => (
                                    <button
                                        key={suggestion}
                                        type="button"
                                        disabled={isLoading} onClick={() => ask(suggestion)}
                                    >
                                        {suggestion}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : null}

                    {history.map((message, index) => (
                        <article
                            key={`${message.role}-${index}`}
                            className={`chat-message ${message.role}`}
                        >
                            <span className="chat-role">
                                {message.role === 'user' ? 'You' : 'LigtasBot'}
                            </span>
                            <p>{message.content}</p>
                        </article>
                    ))}

                    {streamingText ? (
                        <article className="chat-message assistant">
                            <span className="chat-role">LigtasBot</span>
                            <p>
                                {streamingText}
                                <span className="typing-dots" aria-hidden="true">
                                    <span />
                                    <span />
                                    <span />
                                </span>
                            </p>
                        </article>
                    ) : null}

                    {isLoading && !streamingText ? (
                        <div className="chat-typing" aria-label="Assistant is typing">
                            <span />
                            <span />
                            <span />
                        </div>
                    ) : null}

                    {error ? (
                        <p className="chat-error" role="alert">
                            {error} <button className="secondary-action" onClick={() => openSettings('api')}>Open API settings</button>
                        </p>
                    ) : null}
                    {newsItems.length > 0 && <section className="chat-news" aria-label="Search results"><h2>Search results</h2><NewsList /></section>}
                </div>
                <div className="sr-only" role="status">{isLoading ? 'LigtasBot is responding.' : history.at(-1)?.role === 'assistant' ? 'New reply from LigtasBot.' : ''}</div>
                <label className="composer-label" htmlFor="chat-message">Message</label>
                <div className="input-field">
                    <input
                        id="chat-message" type="text"
                        value={draft}
                        disabled={isLoading}
                        placeholder="Ask about weather or shelters"
                        aria-label="Message"
                        onChange={(event) => setDraft(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') submit()
                        }}
                    />
                    <button type="button" onClick={submit} disabled={isLoading || !draft.trim()}>
                        {isLoading ? 'Sending…' : 'Send'}
                    </button>
                </div>
            </section>

        </div>
    )
}
