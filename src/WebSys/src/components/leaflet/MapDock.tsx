import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useMapDockActions } from '../../hooks/useMapDockActions'
import { useAppearanceStore } from '../../stores/useAppearanceStore'
import type { MapPanel } from '../../stores/useMapDockStore'
import { useShelterEntries } from '../../hooks/useShelterEntries'
import { useHazardStore } from '../../stores/useHazardStore'
import { useShelterDataStore } from '../../stores/useShelterDataStore'
import { useMapLayersStore } from '../../stores/useMapLayersStore'
import { useLocationStore } from '../../stores/useLocationStore'
import { getOverviewWeather } from '../../cache/overviewWeather'
import type { OverviewWeather } from '../../cache/overviewWeather'
import { WEATHER_LABELS } from '../weather/weatherIcons'
import { useRouteStore } from '../../stores/useRouteStore'
import type { useRoadRoute } from '../../hooks/useRoadRoute'
import { formatDistanceKm } from './shelterUtils'
import { Icon } from '../Icon'
import { eventBadge, formatEventDate } from './hazardFormat'
import { HazardShowcase } from './HazardShowcase'
import { ShelterPanel } from './ShelterPanel'

type PickableEvent = {
    eventid: number
    description: string
    initialdate?: string | null
    severitytext?: string | null
    alertlevel?: string | null
}

/** Newest events first; a missing date sorts last. */
function sortNewest<T extends { initialdate?: string | null }>(events: T[]): T[] {
    return [...events].sort((a, b) => (b.initialdate ?? '').localeCompare(a.initialdate ?? ''))
}

function EventOptions<T extends PickableEvent>({
    events,
    ready,
    selectedId,
    onSelect,
    emptyLabel,
}: {
    events: T[]
    ready: boolean
    selectedId: number | null
    onSelect: (event: T) => void
    emptyLabel: string
}) {
    if (!ready) {
        return <p className="hazard-window-note">Loading {emptyLabel}…</p>
    }
    if (events.length === 0) {
        return <p className="hazard-window-note">No {emptyLabel} found.</p>
    }

    return (
        <ul className="hazard-option-list">
            {events.map((event) => {
                const badge = eventBadge(event.severitytext, event.alertlevel)
                return (
                    <li key={event.eventid}>
                        <button
                            type="button"
                            className={event.eventid === selectedId ? 'selected' : ''}
                            onClick={() => onSelect(event)}
                        >
                            <span className="hazard-option-date">
                                {formatEventDate(event.initialdate)}
                            </span>
                            <span className="hazard-option-title">{event.description}</span>
                            {badge ? <span className="hazard-option-badge">{badge}</span> : null}
                        </button>
                    </li>
                )
            })}
        </ul>
    )
}


function WeatherDetails() {
    const coords = useLocationStore((state) => state.coords)
    const [weather, setWeather] = useState<OverviewWeather | null | undefined>(undefined)
    const showWeather = useMapLayersStore((state) => state.showWeather)
    const toggleWeather = useMapLayersStore((state) => state.toggleWeather)
    useEffect(() => {
        if (!coords) return
        let current = true
        void getOverviewWeather(coords.latitude, coords.longitude).then((data) => { if (current) setWeather(data) })
        return () => { current = false }
    }, [coords])

    return <>
        {coords && weather ? <div className="map-reading">
            <p>{weather.place ?? 'Your location'}</p><strong>{Math.round(weather.current.temperature)}{weather.current.temperatureUnit}</strong>
            <p>{WEATHER_LABELS[weather.current.weatherIcon]}</p>
        </div> : <p className="map-note">{!coords ? 'Set a location for your local reading, or select a city on the map.'
            : weather === undefined ? 'Loading your local weather…' : 'Local weather is unavailable.'}</p>}
        <label className="weather-check"><input type="checkbox" checked={showWeather} onChange={toggleWeather} /> Show city weather markers</label>
    </>
}

const layers = [
    { key: null, label: 'Weather', icon: 'rain', title: 'Local weather' },
    { key: 'earthquake', label: 'Earthquakes', icon: 'quake', title: 'Earthquake events' },
    { key: 'typhoon', label: 'Typhoons', icon: 'cyclone', title: 'Typhoon events' },
    { key: 'shelter', label: 'Shelters', icon: 'shelter', title: 'Evacuation centres' },
] as const

export function MapDock({ children, route }: { children: ReactNode; route: ReturnType<typeof useRoadRoute> }) {
    const original = useAppearanceStore((state) => state.layout === 'original')
    const clearRoute = useRouteStore((state) => state.clearTarget)
    const { openPanel, closePanel, togglePanel } = useMapDockActions()
    const hazards = useHazardStore()
    const shelters = useShelterEntries()
    const ready = useShelterDataStore((state) => state.ready)
    const coords = useLocationStore((state) => state.coords)
    const [showList, setShowList] = useState(false)
    const active = layers.find((layer) => layer.key === openPanel) ?? layers[0]
    const [collapsedLayer, setCollapsedLayer] = useState<MapPanel | null | undefined>(null)
    const expanded = !original || openPanel !== collapsedLayer

    return <div className="map-workspace">
        <div className="map-layers" role="group" aria-label="Map layers">
            {layers.map((layer) => <button key={layer.label} className="secondary-action" type="button"
                id={`map-layer-${layer.key ?? 'weather'}`}
                aria-pressed={layer.key === openPanel}
                aria-controls={original ? 'map-details' : undefined}
                aria-expanded={original ? layer.key === openPanel && expanded : undefined}
                onClick={() => {
                    if (layer.key === openPanel) {
                        if (original) setCollapsedLayer(expanded ? openPanel : undefined)
                        return
                    }
                    setCollapsedLayer(undefined)
                    setShowList(false)
                    if (layer.key) togglePanel(layer.key)
                    else closePanel()
                }}><Icon name={layer.icon} size={17} />{layer.label}</button>)}
        </div>
        <div className="map-layout">
            {children}
            <aside className="map-details" id="map-details" aria-labelledby="map-detail-title" hidden={!expanded}>
                {original && <button type="button" className="icon-action map-detail-close"
                    aria-label="Close map details" onClick={() => {
                        setCollapsedLayer(openPanel)
                        document.getElementById(`map-layer-${openPanel ?? 'weather'}`)?.focus()
                    }}><Icon name="close" size={18} /></button>}
                <span className="feature-icon"><Icon name={active.icon} size={23} /></span>
                <h2 id="map-detail-title">{active.title}</h2>
                {openPanel === 'shelter' ? <ShelterPanel shelters={shelters} ready={ready} />
                : openPanel === 'earthquake' ? (
                    hazards.selectedEarthquake && !showList ? <HazardShowcase hazard="earthquake" event={hazards.selectedEarthquake}
                        onChange={() => setShowList(true)} onClear={hazards.clearEarthquake} />
                    : <EventOptions events={sortNewest(hazards.earthquakes)} ready={hazards.earthquakesReady}
                        selectedId={hazards.selectedEarthquake?.eventid ?? null} emptyLabel="earthquake events"
                        onSelect={(event) => { hazards.selectEarthquake(event); setShowList(false) }} />
                ) : openPanel === 'typhoon' ? (
                    hazards.selectedTyphoon && !showList ? <HazardShowcase hazard="typhoon" event={hazards.selectedTyphoon}
                        onChange={() => setShowList(true)} onClear={hazards.clearTyphoon} />
                    : <EventOptions events={sortNewest(hazards.typhoons)} ready={hazards.typhoonsReady}
                        selectedId={hazards.selectedTyphoon?.eventid ?? null} emptyLabel="typhoon events"
                        onSelect={(event) => { hazards.selectTyphoon(event); setShowList(false) }} />
                ) : <WeatherDetails key={coords ? `${coords.latitude}:${coords.longitude}` : 'none'} />}
                {route.target && <div className="route-summary">
                    <strong><Icon name="route" size={18} /> Driving route</strong>
                    <p role="status">{!route.hasOrigin ? 'Set your location to calculate a route.'
                        : route.result === undefined ? 'Calculating route…'
                        : route.result === null ? 'Route unavailable. Clear it and try again.'
                        : `${formatDistanceKm(route.result.distanceM / 1000)} · About ${Math.max(1, Math.round(route.result.durationS / 60))} min`}</p>
                    <button className="secondary-action" onClick={() => clearRoute()}>Clear route</button>
                </div>}
            </aside>
        </div>
    </div>
}
