import { useLocationStore } from '../stores/useLocationStore'
import { useUiStore } from '../stores/useUiStore'
import { Icon } from './Icon'

export function PageHeading({ title, description }: { title: string; description: string }) {
    const coords = useLocationStore((state) => state.coords)
    const openLocationPicker = useUiStore((state) => state.openLocationPicker)
    return <header className="page-heading">
        <div><h1>{title}</h1><p>{description}</p></div>
        <button type="button" className="secondary-action" onClick={openLocationPicker}>
            <Icon name="pin" size={17} />{coords ? 'Change location' : 'Find location'}
        </button>
    </header>
}
