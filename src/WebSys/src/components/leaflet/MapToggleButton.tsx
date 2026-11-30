import { backend } from '../../api/backendClient'
import { useUiStore } from '../../stores/useUiStore'
import { Icon } from '../Icon'

export function MapToggleButton({ active }: { active: boolean }) {
    const showPanel = useUiStore((state) => state.showPanel)
    return <button type="button" className="nav-button" aria-current={active ? 'page' : undefined}
        onClick={() => { if (!active) void backend.log('[Frontend] Opening the map.'); showPanel('map') }}>
        <Icon name="map" size={19} />Map
    </button>
}
