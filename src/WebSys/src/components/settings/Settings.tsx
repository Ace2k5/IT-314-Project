import { useState } from 'react'

import { useSettingsStore } from '../../stores/useSettingsStore'
import { useUiStore } from '../../stores/useUiStore'
import { ApiSection, ApiSectionButton } from './ApiSection'
import { AppearanceSection, AppearanceSectionButton } from './AppearanceSection'
import { DeveloperSection, DeveloperSectionButton } from './DeveloperSection'
import { LoginSection, LoginSectionButton } from './LoginSection'
import { Icon } from '../Icon'
import { Modal } from '../Modal'
import type { SettingsSection } from './sections'
import './Settings.css'

export function SettingsToggleButton() {
    const isSettingsOpen = useUiStore((state) => state.isSettingsOpen)
    const openSettings = useUiStore((state) => state.openSettings)

    return (
        <button
            type="button"
            className={`nav-button${isSettingsOpen ? ' active' : ''}`}
            aria-haspopup="dialog" aria-expanded={isSettingsOpen}
            onClick={() => openSettings()}
        >
            <Icon name="settings" size={19} /> Settings
        </button>
    )
}

export function Settings() {
    const closeSettings = useUiStore((state) => state.closeSettings)
    const initialSection = useUiStore((state) => state.settingsSection)
    const [activeSection, setActiveSection] = useState<SettingsSection>(initialSection)
    const username = useSettingsStore((state) => state.username)
    const isLoggedIn = Boolean(username)

    return (
        <Modal className="settings" titleId="settings-title" onDismiss={closeSettings}>
                <header className="settings-topbar">
                    <h2 id="settings-title">Settings</h2>
                    <button
                        type="button"
                        className="exit-btn"
                        onClick={closeSettings}
                        aria-label="Close settings"
                    >
                        ×
                    </button>
                </header>

                <div className="settings-body">
                    <nav className="sidebar" aria-label="Settings sections">
                        <AppearanceSectionButton
                            activeSection={activeSection}
                            setActiveSection={setActiveSection}
                        />
                        <ApiSectionButton
                            activeSection={activeSection}
                            setActiveSection={setActiveSection}
                        />
                        <DeveloperSectionButton
                            activeSection={activeSection}
                            setActiveSection={setActiveSection}
                        />
                        <LoginSectionButton
                            activeSection={activeSection}
                            setActiveSection={setActiveSection}
                            isLoggedIn={isLoggedIn}
                            username={username}
                        />
                    </nav>

                    <div className="settings-content">
                        {activeSection === 'login' ? <LoginSection /> : null}
                        {activeSection === 'api' ? <ApiSection /> : null}
                        {activeSection === 'appearance' ? <AppearanceSection /> : null}
                        {activeSection === 'developer' ? <DeveloperSection /> : null}
                    </div>
                </div>
        </Modal>
    )
}
