import { useEffect, useState } from 'react'

import { backend } from '../../api/backendClient'
import { getCachedNews, loadDisasterNews } from '../../cache/newsCache'
import { useSettingsStore } from '../../stores/useSettingsStore'
import { useUiStore } from '../../stores/useUiStore'
import { NewsList } from './News'

function SearchIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
        >
            <circle cx="11" cy="11" r="6" />
            <path d="m16 16 4 4" />
        </svg>
    )
}

function NewsSkeleton() {
    return (
        <div className="news-skeleton-grid" aria-hidden="true">
            {[0, 1, 2, 3].map((index) => (
                <div key={index} className="news-skeleton">
                    <span className="skeleton-line skeleton-line-sm" />
                    <span className="skeleton-line skeleton-line-lg" />
                    <span className="skeleton-line" />
                    <span className="skeleton-line skeleton-line-md" />
                </div>
            ))}
        </div>
    )
}

/**
 * Triggers the "latest disasters" search once the endpoint and model are set
 * and some search key exists (the user's, or the server's). The result lives
 * in newsCache, so switching panels does not fire the search again.
 */
export function DisasterNews() {
    const api = useSettingsStore((state) => state.api)
    const selectedModel = useSettingsStore((state) => state.selectedModel)
    const searchKey = useSettingsStore((state) => state.searchKey)
    const isSettingsOpen = useUiStore((state) => state.isSettingsOpen)
    const openSettings = useUiStore((state) => state.openSettings)
    const [request, setRequest] = useState({ key: '', attempt: 0 })
    const [response, setResponse] = useState<{ key: string; attempt: number; failed: boolean } | null>(null)
    // The backend falls back to the server's own Tavily key, so a personal one
    // is only needed when the server has none.
    const [serverKeyAvailable, setServerKeyAvailable] = useState(false)

    useEffect(() => {
        let cancelled = false
        void backend.getConfig().then((config) => {
            if (!cancelled) setServerKeyAvailable(Boolean(config?.search_key_available))
        })
        return () => {
            cancelled = true
        }
    }, [])

    const isConfigured = Boolean(
        api.trim() && selectedModel.trim() && (searchKey.trim() || serverKeyAvailable),
    )
    const newsKey = `${api.trim()}|${selectedModel.trim()}|${searchKey.trim()}`

    const attempt = request.key === newsKey ? request.attempt : 0
    const settled = response?.key === newsKey && response.attempt === attempt
    const items = !attempt || settled ? getCachedNews(newsKey) : null
    const failed = settled && response.failed
    useEffect(() => {
        if (!isConfigured || isSettingsOpen || settled) return
        let current = true
        loadDisasterNews(newsKey, attempt > 0)
            .then(() => { if (current) setResponse({ key: newsKey, attempt, failed: false }) })
            .catch(() => { if (current) setResponse({ key: newsKey, attempt, failed: true }) })
        return () => { current = false }
    }, [isConfigured, isSettingsOpen, newsKey, attempt, settled])

    const requestNews = () => setRequest({ key: newsKey, attempt: attempt + 1 })

    if (!isConfigured) {
        return (
            <div className="news-empty">
                <span className="news-empty-icon">
                    <SearchIcon />
                </span>
                <div className="news-empty-body">
                    <p>
                        Connect a model and search provider in Settings to load headlines.
                    </p>
                    <button type="button" className="news-empty-btn" onClick={() => openSettings('api')}>
                        Open API settings
                    </button>
                </div>
            </div>
        )
    }

    if (items?.length) return <NewsList items={items} />

    if (items || failed) {
        return (
            <div className="news-empty">
                <span className="news-empty-icon">
                    <SearchIcon />
                </span>
                <div className="news-empty-body">
                    <p>{failed ? 'Headlines could not be loaded. Check your connection and try again.' : 'No disaster stories came back from the search.'}</p>
                    <button type="button" className="news-empty-btn" onClick={requestNews}>
                        Refresh
                    </button>
                </div>
            </div>
        )
    }

    return <NewsSkeleton />
}
