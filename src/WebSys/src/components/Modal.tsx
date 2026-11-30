import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'

/** The native dialog handles inert background content, Escape and focus restoration. */
export function Modal({ children, className, titleId, onDismiss }: {
    children: ReactNode
    className: string
    titleId: string
    onDismiss: () => void
}) {
    const ref = useRef<HTMLDialogElement>(null)
    useLayoutEffect(() => {
        const dialog = ref.current
        dialog?.showModal()
        return () => dialog?.close()
    }, [])
    return <dialog ref={ref} className={className} aria-labelledby={titleId}
        onCancel={(event) => { event.preventDefault(); onDismiss() }}>
        {children}
    </dialog>
}
