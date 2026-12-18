import { useEffect, useRef } from 'react'

export default function Dialog({ open, onClose, className, children, ...rest }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} onClose={onClose} className={className} {...rest}>
      {children}
    </dialog>
  )
}
