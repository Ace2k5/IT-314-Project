import { useEffect, useState } from 'react'

import type { RouteResult } from '../api/backendClient'
import { backend } from '../api/backendClient'
import { useAlertStore } from '../stores/useAlertStore'
import { useLocationStore } from '../stores/useLocationStore'
import { useRouteStore } from '../stores/useRouteStore'

type FetchedRoute = {
    key: string
    result: RouteResult | null
}

/** Session cache so clicking the same destination again does not re-ask OSRM. */
const routeCache = new Map<string, RouteResult>()

function cacheKey(
    targetId: string,
    fromLat: number,
    fromLon: number,
    toLat: number,
    toLon: number,
): string {
    return `${targetId}:${fromLat.toFixed(5)},${fromLon.toFixed(5)}:${toLat.toFixed(5)},${toLon.toFixed(5)}`
}

/** The map line and the readable route summary use the same request and cache. */
export function useRoadRoute() {
    const coords = useLocationStore((state) => state.coords)
    const alert = useAlertStore((state) => state.alert)
    const target = useRouteStore((state) => state.target)
    // During a simulated alert without a stored location, start from the
    // simulated hazard so the demo can still draw the evacuation route.
    const origin = coords ?? alert?.origin ?? null
    const [fetched, setFetched] = useState<FetchedRoute | null>(null)

    const key =
        origin && target
            ? cacheKey(
                  target.id,
                  origin.latitude,
                  origin.longitude,
                  target.latitude,
                  target.longitude,
              )
            : null

    // Derive the visible path instead of clearing state from an effect.
    const result = key ? (routeCache.get(key) ?? (fetched?.key === key ? fetched.result : undefined)) : undefined

    useEffect(() => {
        if (!key || !origin || !target) return
        if (routeCache.has(key)) return

        let cancelled = false
        void backend
            .getRoute(origin.latitude, origin.longitude, target.latitude, target.longitude)
            .then((route) => {
                if (cancelled) return
                if (route) routeCache.set(key, route)
                setFetched({ key, result: route })
            })

        return () => {
            cancelled = true
        }
    }, [key, origin, target])

    return { target, result, hasOrigin: Boolean(origin) }
}
