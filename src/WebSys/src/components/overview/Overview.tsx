import { useEffect, useMemo, useState } from 'react'

import { getEvacuationCenters } from '../../cache/evacCenterCache'
import { getOverviewWeather } from '../../cache/overviewWeather'
import type { OverviewWeather } from '../../cache/overviewWeather'
import { useLocationStore } from '../../stores/useLocationStore'
import { useMapDockStore } from '../../stores/useMapDockStore'
import { useRouteStore } from '../../stores/useRouteStore'
import { useShelterStore } from '../../stores/useShelterStore'
import { useUiStore } from '../../stores/useUiStore'
import type { EvacuationCenters, ForecastDay, WeatherKind } from '../../types/api'
import { formatDistanceKm, toShelterEntries } from '../leaflet/shelterUtils'
import { formatAccuracy } from '../../utils/locationFormat'
import { Icon } from '../Icon'
import type { IconName } from '../Icon'
import { LocationButton, PageHeading } from '../PageHeading'
import { useAppearanceStore } from '../../stores/useAppearanceStore'
import { DisasterNews } from '../news/DisasterNews'
import { WEATHER_ICONS, WEATHER_LABELS } from '../weather/weatherIcons'
import './Overview.css'

const weatherGlyphs: Record<WeatherKind, IconName> = {
    sunny: 'sun', rainy: 'rain', cloudy: 'cloud', snowy: 'snowy', stormy: 'stormy',
}

export function OverviewToggleButton({ active }: { active: boolean }) {
    const showPanel = useUiStore((state) => state.showPanel)
    return <button type="button" className="nav-button" aria-current={active ? 'page' : undefined}
        onClick={() => showPanel('overview')}><Icon name="overview" size={19} />Overview</button>
}

function forecastLabel(day: ForecastDay, index: number): string {
    if (index === 0) return 'Today'

    const parsed = new Date(`${day.date}T12:00:00`)
    if (Number.isNaN(parsed.getTime())) return day.date
    return parsed.toLocaleDateString(undefined, { weekday: 'short' })
}

function updatedLabel(fetchedAt: number): string {
    return new Date(fetchedAt).toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
    })
}

export function Overview() {
    const original = useAppearanceStore((state) => state.layout === 'original')
    const ForecastTitle = original ? 'h1' : 'h2'
    const coords = useLocationStore((state) => state.coords)
    const locationStatus = useLocationStore((state) => state.status)
    const locationError = useLocationStore((state) => state.error)
    const locationKey = coords ? `${coords.latitude},${coords.longitude}` : ''

    const [shelters, setShelters] = useState<EvacuationCenters | null>(null)
    const [sheltersReady, setSheltersReady] = useState(false)
    const [reading, setReading] = useState<{ key: string; data: OverviewWeather | null } | null>(null)
    const weather = reading?.key === locationKey ? reading.data : null
    const weatherError = reading?.key === locationKey && !reading.data
    const [reloadToken, setReloadToken] = useState(0)

    useEffect(() => {
        if (!coords) return

        let cancelled = false
        void getOverviewWeather(coords.latitude, coords.longitude).then((data) => {
            if (cancelled) return

            setReading({ key: locationKey, data })
        })

        return () => {
            cancelled = true
        }
    }, [coords, locationKey, reloadToken])

    // The weather session TTL is three minutes; checking every minute lets the
    // observed min/max update while Overview stays open.
    useEffect(() => {
        const timer = window.setInterval(() => {
            setReloadToken((token) => token + 1)
        }, 60_000)
        return () => window.clearInterval(timer)
    }, [])

    useEffect(() => {
        let cancelled = false

        void getEvacuationCenters().then((centers) => {
            if (cancelled) return
            setShelters(centers ?? {})
            setSheltersReady(true)
        })

        return () => {
            cancelled = true
        }
    }, [])

    const nearestShelter = useMemo(() => {
        if (!coords || !shelters) return null
        return toShelterEntries(shelters, coords)[0] ?? null
    }, [coords, shelters])

    const showShelterOnMap = () => {
        if (!nearestShelter) return

        // Show the direct nearest route; turn off a radius that would hide it.
        useShelterStore.getState().setRadiusMode(false)
        useShelterStore.getState().selectShelter(nearestShelter.id)
        useRouteStore.getState().setTarget({
            id: `shelter:${nearestShelter.id}`,
            latitude: nearestShelter.center.lat,
            longitude: nearestShelter.center.lon,
        })
        useMapDockStore.getState().setPanel('shelter')
        useUiStore.getState().showPanel('map')
    }

    return (
        <main className="content-page overview-page">
            {!original && <PageHeading title="Local overview" description="Your forecast and closest evacuation centre." />}
            <div className="overview-grid">
                <section className="overview-hero" aria-labelledby="forecast-heading">
                    <div className="forecast-heading">
                        <div><p className="section-kicker">Your local forecast</p>
                            <ForecastTitle id="forecast-heading">{weather?.place ? `Near ${weather.place}` : 'Your location'}</ForecastTitle>
                        </div>
                        {coords && <span className="location-tag">
                            {coords.source === 'manual' ? 'Manual pin' : 'Device location'}
                        </span>}
                    </div>
                    {original && <LocationButton />}
                    {!coords ? (
                        <div className="forecast-empty">
                            <span className="weather-symbol"><Icon name="cloud" size={40} /></span>
                            <div><strong>{locationStatus === 'locating' ? 'Finding your location…' : 'Where would you like the forecast?'}</strong>
                                <p>{locationError || 'Choose a point on the map or use your device location.'}</p>
                            </div>
                        </div>
                    ) : weatherError ? (
                        <div className="forecast-empty" role="status"><div>
                            <strong>Forecast unavailable</strong><p>Check your connection and try again.</p>
                            <button className="secondary-action" onClick={() => setReloadToken((token) => token + 1)}>Retry forecast</button>
                        </div></div>
                    ) : !weather ? (
                        <p className="forecast-empty" role="status">Loading your local forecast…</p>
                    ) : (
                        <>
                            <div className="overview-now">
                                <span className="weather-symbol">{original
                                    ? <img src={WEATHER_ICONS[weather.current.weatherIcon]} alt="" />
                                    : <Icon name={weatherGlyphs[weather.current.weatherIcon]} size={44} />}</span>
                                <strong className="temperature">{Math.round(weather.current.temperature)}°<small>{weather.current.temperatureUnit.replace('°', '')}</small></strong>
                                <div className="reading-meta"><b>{WEATHER_LABELS[weather.current.weatherIcon]}</b>
                                    <span>Observed low {Math.round(weather.min)}° · high {Math.round(weather.max)}°</span>
                                    <span>Updated {updatedLabel(weather.fetchedAt)}</span>
                                </div>
                            </div>
                            <ol className="overview-forecast" aria-label="Five-day forecast">
                                {weather.daily.slice(0, 5).map((day, index) => (
                                    <li key={day.date}>
                                        <b>{forecastLabel(day, index)}</b>
                                        <span role="img" aria-label={WEATHER_LABELS[day.weatherIcon]}>{original
                                            ? <img src={WEATHER_ICONS[day.weatherIcon]} alt="" />
                                            : <Icon name={weatherGlyphs[day.weatherIcon]} size={21} />}</span>
                                        <span aria-label={`High ${Math.round(day.temperatureMax)}, low ${Math.round(day.temperatureMin)} degrees`}>
                                            <b>{Math.round(day.temperatureMax)}°</b> {Math.round(day.temperatureMin)}°
                                        </span>
                                    </li>
                                ))}
                            </ol>
                        </>
                    )}
                    {coords && <p className="forecast-source">{coords.latitude.toFixed(3)}, {coords.longitude.toFixed(3)}
                        {coords.source === 'auto' && ` · Accuracy ±${formatAccuracy(coords.accuracy)}`}
                        {weather && ' · Open-Meteo'}</p>}
                </section>

                <section className="overview-shelter" aria-labelledby="closest-shelter-heading">
                    <span className="feature-icon"><Icon name="shelter" size={25} /></span>
                    <p className="section-kicker">Nearest to you</p>
                    <h2 id="closest-shelter-heading">Closest shelter</h2>
                    <div className="shelter-summary">
                        {!coords ? <p>Set your location to find a nearby evacuation centre.</p>
                        : !sheltersReady ? <p role="status">Loading shelters…</p>
                        : nearestShelter ? <>
                            <strong>{nearestShelter.center.name}</strong>
                            <p>{nearestShelter.center.type} · {formatDistanceKm(nearestShelter.distanceKm)} away</p>
                            {nearestShelter.center.address && <p>{nearestShelter.center.address}</p>}
                        </> : <p>No shelters are available right now.</p>}
                    </div>
                    {nearestShelter && <button className="primary-action" onClick={showShelterOnMap}>
                        <Icon name="route" size={18} />Show on map
                    </button>}
                </section>
            </div>
            <section className={original ? 'disaster-news' : 'disaster-news overview-news'} aria-labelledby="overview-news-heading">
                {!original && <span className="feature-icon"><Icon name="news" /></span>}
                <h2 id="overview-news-heading" className={original ? 'news-heading' : undefined}>Latest disaster news</h2>
                <DisasterNews />
            </section>
        </main>
    )
}
