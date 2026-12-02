import { useCallback, useEffect, useState } from 'react'

/** Bir elemanın genişliğini izler (ör. PDF sayfasını kaba sığdırmak için). */
export function useElementWidth<T extends HTMLElement>() {
  const [element, setElement] = useState<T | null>(null)
  const [width, setWidth] = useState(0)

  const ref = useCallback((node: T | null) => setElement(node), [])

  useEffect(() => {
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [element])

  return [ref, width] as const
}
