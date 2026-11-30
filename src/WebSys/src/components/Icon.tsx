const glyphs = {
    shield: <><path d="M12 22s7-3.5 7-10V5l-7-3-7 3v7c0 6.5 7 10 7 10Z"/><path d="M8 13h2l1.4-3 1.8 4 1-2H16"/></>,
    overview: <><rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/></>,
    map: <><path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16"/></>,
    chat: <><path d="M20 11.5a8 8 0 0 1-8 8h-1.5L4 22l1.8-5.4A8 8 0 1 1 20 11.5Z"/><path d="M8 10h8m-8 4h5"/></>,
    settings: <><path d="M4 7h8m4 0h4M4 17h4m4 0h8"/><circle cx="14" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></>,
    pin: <><path d="M19 9c0 5-7 11-7 11S5 14 5 9a7 7 0 0 1 14 0Z"/><circle cx="12" cy="9" r="2"/></>,
    locate: <><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></>,
    shelter: <><path d="m3 11 9-7 9 7m-2-2v12H5V9m5 12v-7h4v7"/><path d="M19 4v4"/></>,
    quake: <><path d="M2 12h4l2.5-7 4.5 14 3-7h6"/></>,
    cyclone: <><path d="M4 7c3-4 10-5 14 0 4 5 1 10-3 11-4 1-7-1-7-4 0-2 2-4 4-4 3 0 4 3 3 4m5 3c-3 4-10 5-14 0"/></>,
    cloud: <><path d="M6.5 18a4.5 4.5 0 0 1 0-9c1-4.5 7.5-5.5 10-1.7A5.4 5.4 0 1 1 18 18Z"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></>,
    rain: <><path d="M6.5 15a4 4 0 0 1 0-8c1-4 7-5 9.5-1.2A4.8 4.8 0 1 1 18 15m-9 2-1 4m5-4-1 4m5-4-1 4"/></>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
    route: <><circle cx="6" cy="17" r="2"/><circle cx="18" cy="7" r="2"/><path d="M8 17h8a3 3 0 0 0 0-6H8a2 2 0 0 1 0-4h8"/></>,
    news: <><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/></>,
    snowy: <><path d="M12 2v20M3.4 7l17.2 10M3.4 17 20.6 7M9 4l3 3 3-3M9 20l3-3 3 3" /></>,
    stormy: <><path d="M6 15a4 4 0 1 1 0-8c2-5 9-5 11-1a5 5 0 0 1 1 10"/><path d="m13 12-3 5h4l-3 5"/></>,
}
export type IconName = keyof typeof glyphs

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {glyphs[name]}
    </svg>
}
