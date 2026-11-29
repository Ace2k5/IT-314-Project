import type { SettingsSection } from '../components/settings/sections'
import { create } from 'zustand'

/** The panels that are mutually exclusive: opening one closes the other. */
export type Panel = 'overview' | 'map' | 'chat' | 'debug'

type UiState = {
    activePanel: Panel
    backgroundPanel: Exclude<Panel, 'chat'>
    settingsSection: SettingsSection
    openSettings: (section?: SettingsSection) => void
    isSettingsOpen: boolean
    isLocationPickerOpen: boolean
    togglePanel: (panel: Panel) => void
    closePanel: () => void
    toggleSettings: () => void
    closeSettings: () => void
    openLocationPicker: () => void
    closeLocationPicker: () => void
    showPanel: (panel: Panel) => void
}

/**
 * Navigation state. Closing the active tab returns to the Overview, which is
 * also the landing tab.
 */
export const useUiStore = create<UiState>((set) => ({
    activePanel: 'overview',
    backgroundPanel: 'overview',
    isSettingsOpen: false,
    settingsSection: 'appearance',
    openSettings: (settingsSection = 'appearance') => set({ isSettingsOpen: true, settingsSection }),
    isLocationPickerOpen: false,
    togglePanel: (panel) =>
        set((state) => ({
            activePanel: panel === 'chat' && state.activePanel === 'chat' ? state.backgroundPanel
                : state.activePanel === panel ? 'overview' : panel,
            backgroundPanel: panel === 'chat' && state.activePanel !== 'chat' ? state.activePanel : state.backgroundPanel,
        })),
    closePanel: () => set({ activePanel: 'overview' }),
    toggleSettings: () => set((state) => ({ isSettingsOpen: !state.isSettingsOpen })),
    closeSettings: () => set({ isSettingsOpen: false }),
    openLocationPicker: () => set({ isLocationPickerOpen: true }),
    closeLocationPicker: () => set({ isLocationPickerOpen: false }),
    showPanel: (panel) => set({ activePanel: panel }),
}))
