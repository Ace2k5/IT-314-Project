import type { RefObject } from 'react'
import { useUiStore } from '../../stores/useUiStore'
import { Icon } from '../Icon'

export function ChatToggleButton({ launcherRef }: { launcherRef?: RefObject<HTMLButtonElement | null> }) {
    const isOpen = useUiStore((state) => state.activePanel === 'chat')
    const togglePanel = useUiStore((state) => state.togglePanel)
    return <button type="button" ref={launcherRef}
        className={launcherRef ? 'chat-launcher' : 'nav-button'}
        aria-expanded={launcherRef ? isOpen : undefined}
        aria-current={!launcherRef && isOpen ? 'page' : undefined}
        onClick={() => { if (launcherRef || !isOpen) togglePanel('chat') }}>
        <Icon name="chat" size={19} />LigtasBot
    </button>
}
