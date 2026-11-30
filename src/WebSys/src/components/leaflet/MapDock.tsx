import { useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { useMapDockActions } from '../../hooks/useMapDockActions'
import { PHONE_QUERY, useMediaQuery } from '../../hooks/useMediaQuery'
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

type DragState = {
    pointerId: number
    startX: number
    startY: number
    originX: number
    originY: number
    rect: DOMRect
}

const VIEWPORT_MARGIN = 8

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
    const isPhone = useMediaQuery(PHONE_QUERY)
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

    // The original dock floats over the map and is dragged by its title band.
    // Desktop only: on a phone the panel is a sheet, and a drag there would
    // fight the scroll gesture.
    const draggable = original && !isPhone
    const panelRef = useRef<HTMLElement | null>(null)
    const dragRef = useRef<DragState | null>(null)
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
    const [dragging, setDragging] = useState(false)
    const wasExpanded = useRef(expanded)

    // Closing and reopening returns the window to its default spot; switching
    // between layers keeps wherever the user dragged it.
    useEffect(() => {
        if (!wasExpanded.current && expanded) setDragOffset({ x: 0, y: 0 })
        wasExpanded.current = expanded
    }, [expanded])

    const handleDragStart = (event: ReactPointerEvent<HTMLElement>) => {
        if (!draggable) return
        // The close button lives in the title band; pressing it must not drag.
        if ((event.target as HTMLElement).closest('button')) return

        const rect = panelRef.current?.getBoundingClientRect()
        if (!rect) return

        event.preventDefault()
        dragRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            originX: dragOffset.x,
            originY: dragOffset.y,
            rect,
        }
        event.currentTarget.setPointerCapture(event.pointerId)
        setDragging(true)
    }

    const handleDragMove = (event: ReactPointerEvent<HTMLElement>) => {
        const drag = dragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return

        const dx = event.clientX - drag.startX
        const dy = event.clientY - drag.startY
        const maxLeft = Math.max(VIEWPORT_MARGIN, window.innerWidth - drag.rect.width - VIEWPORT_MARGIN)
        const maxTop = Math.max(VIEWPORT_MARGIN, window.innerHeight - drag.rect.height - VIEWPORT_MARGIN)
        const left = Math.min(Math.max(drag.rect.left + dx, VIEWPORT_MARGIN), maxLeft)
        const top = Math.min(Math.max(drag.rect.top + dy, VIEWPORT_MARGIN), maxTop)

        setDragOffset({
            x: drag.originX + (left - drag.rect.left),
            y: drag.originY + (top - drag.rect.top),
        })
    }

    const handleDragEnd = (event: ReactPointerEvent<HTMLElement>) => {
        if (!dragRef.current) return
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
        }
        dragRef.current = null
        setDragging(false)
    }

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
            <aside
                ref={panelRef}
                className={`map-details${dragging ? ' dragging' : ''}`}
                id="map-details"
                aria-labelledby="map-detail-title"
                hidden={!expanded}
                style={
                    draggable
                        ? { transform: `translate(calc(-50% + ${dragOffset.x}px), ${dragOffset.y}px)` }
                        : undefined
                }
            >
                {original && <button type="button" className="icon-action map-detail-close"
                    aria-label="Close map details" onClick={() => {
                        setCollapsedLayer(openPanel)
                        document.getElementById(`map-layer-${openPanel ?? 'weather'}`)?.focus()
                    }}><Icon name="close" size={18} /></button>}
                <span className="feature-icon"><Icon name={active.icon} size={23} /></span>
                <h2
                    id="map-detail-title"
                    title={draggable ? 'Drag to move' : undefined}
                    onPointerDown={handleDragStart}
                    onPointerMove={handleDragMove}
                    onPointerUp={handleDragEnd}
                    onPointerCancel={handleDragEnd}
                >{active.title}</h2>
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
