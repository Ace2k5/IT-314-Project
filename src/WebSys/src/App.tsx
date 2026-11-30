import { useLayoutEffect, useRef, useState } from 'react'

import { AlertView } from './components/alerts/AlertView'
import { Chat } from './components/chat/Chat'
import { ChatToggleButton } from './components/chat/ChatToggleButton'
import { Debug } from './components/debug/DebugPanel'
import { Icon } from './components/Icon'
import { MapToggleButton } from './components/leaflet/MapToggleButton'
import { LocationPicker } from './components/location/LocationPicker'
import { MapView } from './components/leaflet/MapView'
import { Overview, OverviewToggleButton } from './components/overview/Overview'
import { Settings, SettingsToggleButton } from './components/settings/Settings'
import { PHONE_QUERY, useMediaQuery } from './hooks/useMediaQuery'
import { fontStack, useAppearanceStore } from './stores/useAppearanceStore'
import { useUiStore } from './stores/useUiStore'
import './navbar.css'
import './responsive.css'
import './originalLayout.css'

function App() {
    const activePanel = useUiStore((state) => state.activePanel)
    const backgroundPanel = useUiStore((state) => state.backgroundPanel)
    const isSettingsOpen = useUiStore((state) => state.isSettingsOpen)
    const isLocationPickerOpen = useUiStore((state) => state.isLocationPickerOpen)
    const showPanel = useUiStore((state) => state.showPanel)
    const { iconPopupSpeed, fontFamily, darkMode, preset, layout } = useAppearanceStore()
    const mobile = useMediaQuery(PHONE_QUERY)
    const floatingChat = !mobile && layout === 'redesigned'
    const chatOpen = activePanel === 'chat'
    const page = chatOpen && floatingChat ? backgroundPanel : activePanel
    const launcher = useRef<HTMLButtonElement>(null)
    const [sessionId] = useState(() => crypto.randomUUID?.() ?? `chat-${Date.now()}-${Math.random()}`)

    useLayoutEffect(() => {
        const root = document.documentElement
        root.dataset.preset = preset
        root.classList.toggle('dark-mode', darkMode)
        root.style.colorScheme = darkMode ? 'dark' : 'light'
        root.style.setProperty('--font-family', fontStack(fontFamily))
        root.style.setProperty('--icon-pop-speed', `${iconPopupSpeed}s`)
    }, [darkMode, preset, fontFamily, iconPopupSpeed])

    useLayoutEffect(() => { window.scrollTo(0, 0) }, [page])

    const closeChat = () => {
        showPanel(backgroundPanel)
        requestAnimationFrame(() => launcher.current?.focus())
    }

    return (
        <div className="app-shell" data-layout={layout}>
            <header className="app-header">
                <div className="header-inner">
                    <div className="brand"><span className="brand-mark"><Icon name="shield" size={23} /></span>GeoSentinel</div>
                    <nav className="navbar" aria-label="Primary navigation">
                        <OverviewToggleButton active={page === 'overview'} />
                        <MapToggleButton active={page === 'map'} />
                        {!floatingChat && <ChatToggleButton />}
                        <SettingsToggleButton />
                    </nav>
                </div>
            </header>

            <AlertView />
            {page === 'overview' && <Overview />}
            {page === 'map' && <MapView />}
            {page === 'debug' && <Debug />}
            {chatOpen && <Chat sessionId={sessionId} onClose={floatingChat ? closeChat : undefined} />}
            {floatingChat && <ChatToggleButton launcherRef={launcher} />}
            {isSettingsOpen && <Settings />}
            {isLocationPickerOpen && <LocationPicker />}
        </div>
    )
}

export default App
