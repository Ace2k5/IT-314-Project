import {
    BASEMAP_OPTIONS,
    THEME_PRESETS,
    FONT_OPTIONS,
    MAX_ICON_POP_SPEED,
    MIN_ICON_POP_SPEED,
    useAppearanceStore,
} from '../../stores/useAppearanceStore'
import { WEATHER_ICONS } from '../weather/weatherIcons'
import type { BasemapKey, FontKey } from '../../stores/useAppearanceStore'
import type { SettingsSection } from './sections'
import './AppearanceSection.css'

type SectionButtonProps = {
    activeSection: SettingsSection
    setActiveSection: (section: SettingsSection) => void
}

export function AppearanceSectionButton({ activeSection, setActiveSection }: SectionButtonProps) {
    return (
        <button
            type="button"
            className={`btn-sidebar${activeSection === 'appearance' ? ' active' : ''}`}
            aria-current={activeSection === 'appearance' ? 'page' : undefined}
            onClick={() => setActiveSection('appearance')}
        >
            <svg
                className="btn-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
            >
                <circle cx="12" cy="12" r="3.5" />
                <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
            </svg>
            <span>Appearance</span>
        </button>
    )
}

export function AppearanceSection() {
    const layout = useAppearanceStore((state) => state.layout)
    const setLayout = useAppearanceStore((state) => state.setLayout)
    const iconPopupSpeed = useAppearanceStore((state) => state.iconPopupSpeed)
    const setIconPopupSpeed = useAppearanceStore((state) => state.setIconPopupSpeed)
    const fontFamily = useAppearanceStore((state) => state.fontFamily)
    const setFontFamily = useAppearanceStore((state) => state.setFontFamily)
    const basemap = useAppearanceStore((state) => state.basemap)
    const setBasemap = useAppearanceStore((state) => state.setBasemap)
    const preset = useAppearanceStore((state) => state.preset)
    const setPreset = useAppearanceStore((state) => state.setPreset)
    const darkMode = useAppearanceStore((state) => state.darkMode)
    const setDarkMode = useAppearanceStore((state) => state.setDarkMode)

    return (
        <div className="appearance-section">
            <h2>Appearance</h2>
            <p className="section-description">
                Choose how GeoSentinel looks on this device.
            </p>

            <fieldset className="preset-group">
                <legend>Website layout</legend>
                <div className="layout-options">
                    <label>
                        <input type="radio" name="website-layout" checked={layout === 'original'}
                            onChange={() => setLayout('original')} />
                        <strong>Original</strong>
                        <small>Centered forecast, top tabs and full-page chat.</small>
                    </label>
                    <label>
                        <input type="radio" name="website-layout" checked={layout === 'redesigned'}
                            onChange={() => setLayout('redesigned')} />
                        <strong>Redesigned</strong>
                        <small>Dashboard with floating desktop chat and bottom tabs on mobile.</small>
                    </label>
                </div>
            </fieldset>

            <fieldset className="preset-group">
                <legend>Color preset</legend>
                <div className="preset-list">
                    {THEME_PRESETS.map((option) => (
                        <label key={option.key} className="preset-option" data-preset={option.key}>
                            <input type="radio" name="color-preset" value={option.key}
                                checked={preset === option.key} onChange={() => setPreset(option.key)} />
                            <span aria-hidden="true" className="preset-sample"><i /><i /><i /></span>
                            <span>{option.label}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            <label className="appearance-row"><span><strong>Dark mode</strong><small>Use darker surfaces with this preset.</small></span>
                <input type="checkbox" role="switch" aria-label="Dark mode" checked={darkMode}
                    onChange={(event) => setDarkMode(event.target.checked)} />
            </label>
            <label className="appearance-row"><span><strong>Typeface</strong><small>Text across the interface.</small></span>
                <select aria-label="Typeface" value={fontFamily} onChange={(event) => setFontFamily(event.target.value as FontKey)}>
                    {FONT_OPTIONS.map((font) => <option key={font.key} value={font.key}>{font.label}</option>)}
                </select>
            </label>
            <label className="appearance-row"><span><strong>Basemap</strong><small>Map underneath the hazard layers.</small></span>
                <select aria-label="Basemap" value={basemap} onChange={(event) => setBasemap(event.target.value as BasemapKey)}>
                    {BASEMAP_OPTIONS.map((map) => <option key={map.key} value={map.key}>{map.label}</option>)}
                </select>
            </label>

            <div className="appearance-group">
                <h3 className="appearance-group-title">Motion</h3>
                <div className="appearance-preview">
                    <img
                        key={iconPopupSpeed}
                        className="appearance-preview-icon"
                        src={WEATHER_ICONS.sunny}
                        alt=""
                    />
                    <span>Preview · {iconPopupSpeed.toFixed(2)} s</span>
                </div>

                <label className="appearance-control">
                    <span>
                        Marker animation duration <strong>{iconPopupSpeed.toFixed(2)} s</strong>
                    </span>
                    <input
                        className="appearance-range"
                        type="range"
                        min={MIN_ICON_POP_SPEED}
                        max={MAX_ICON_POP_SPEED}
                        step={0.05}
                        value={iconPopupSpeed}
                        onChange={(event) => setIconPopupSpeed(Number(event.target.value))}
                    />
                </label>

                <p className="appearance-note">
                    Applies to the weather, shelter, and location markers, plus the map icons.
                </p>
            </div>
        </div>
    )
}
