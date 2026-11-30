import { useLocationStore } from '../stores/useLocationStore'
import { useUiStore } from '../stores/useUiStore'
import { Icon } from './Icon'

export function LocationButton() {
    const coords = useLocationStore((state) => state.coords)
    const openLocationPicker = useUiStore((state) => state.openLocationPicker)
    return <button type="button" className="secondary-action" onClick={openLocationPicker}>
        <Icon name="pin" size={17} />{coords ? 'Change location' : 'Find location'}
    </button>
}

export function PageHeading({ title, description }: { title: string; description: string }) {
    return <header className="page-heading">
        <div><h1>{title}</h1><p>{description}</p></div>
        <LocationButton />
    </header>
}
