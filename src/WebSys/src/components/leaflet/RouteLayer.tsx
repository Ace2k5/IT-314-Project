import { useEffect } from 'react'
import { Polyline, useMap } from 'react-leaflet'
import type { RouteResult } from '../../api/backendClient'

export function RouteLayer({ points }: { points?: RouteResult['coordinates'] }) {
    const map = useMap()
    useEffect(() => {
        if (!points || points.length < 2) return
        // Bring the whole path into view; at country zoom a local route is only
        // a couple of pixels long.
        map.fitBounds(points, { padding: [60, 60], maxZoom: 15 })
    }, [map, points])

    if (!points) return null

    return (
        <>
            <Polyline
                positions={points}
                pathOptions={{
                    color: 'white',
                    weight: 7,
                    opacity: 0.85,
                    interactive: false,
                    className: 'route-path route-casing',
                }}
            />
            <Polyline
                positions={points}
                pathOptions={{
                    color: '#2554a3',
                    weight: 4,
                    opacity: 0.95,
                    interactive: false,
                    className: 'route-path route-line',
                }}
            />
        </>
    )
}
